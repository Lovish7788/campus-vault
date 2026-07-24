import Resource from "../models/resource.model.js"; // Fixed: Added explicit .js extension
import User from "../models/user.model.js";
import { uploadToCloudinary } from "../utils/cloudinary.utils.js"; // Fixed: Added explicit .js extension

// 1. UPLOAD RESOURCE (NOTES , PAPER , SYLLABUS , RECORDED LECTURE)
export const uploadResource = async (req, res) => {
    try {
        const { title, description, type, course, department, semester, price } = req.body;

        // Fixed: Swapped res.file to req.file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload the file'
            });
        }

        if (!title || !type || !course || !department || !semester) {
            return res.status(400).json({ success: false, message: "All fields are required" });
        }

        // Upload file to cloudinary
        const cloudinaryResponse = await uploadToCloudinary(req.file.path, 'campusvault/resources');

        if (!cloudinaryResponse) {
            return res.status(500).json({
                success: false,
                message: 'Failed to upload to Cloudinary'
            });
        }
        if (!req.user.university) {
            return res.status(400).json({
                success: false,
                message: "Your user account does not have a valid university association. Please register a new account or log out and log back in."
            });
        }

        const isUniversityAdmin = req.user.role === 'university';

        // Create the resource
        const newResource = await Resource.create({
            title,
            description,
            type,
            fileUrl: cloudinaryResponse.secure_url,
            uploader: req.user._id, // Fixed: Standardized to _id
            university: req.user.university._id || req.user.university, // Fixed: Safely extract ID if populated or fallback
            course,
            department,
            semester,
            price: price ? Number(price) : 0,
            isOfficial: isUniversityAdmin,
            status: isUniversityAdmin ? 'approved' : 'pending' // Admins auto-approved, students go to moderation queue[cite: 1]
        });
        console.log(newResource);

        // Gamification: Award 10 VaultCoins to uploader
        const uploaderUser = await User.findById(req.user._id);
        if (uploaderUser) {
            uploaderUser.coins = (uploaderUser.coins || 0) + 10;
            await uploaderUser.save();
            req.user.coins = uploaderUser.coins;
        }

        return res.status(201).json({
            success: true,
            message: isUniversityAdmin ? 'Official resource uploaded successfully!' : 'Resource uploaded and pending moderation approval.',
            updatedCoins: req.user.coins,
            data: newResource
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 2. GET APPROVED RESOURCES FOR STUDENT FEED (WITH SEARCH AND FILTER)
export const getApprovedResources = async (req, res) => {
    try {
        const { search, type, department, course, semester, minPrice, maxPrice } = req.query;

        const query = {
            university: req.user.university._id || req.user.university,
            status: 'approved'
        };

        // Text search 
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        if (type) query.type = type;
        if (department) query.department = department;
        if (course) query.course = course;
        if (semester) query.semester = Number(semester);

        // Price Range Filter
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        const resources = await Resource.find(query)
            .sort({ createdAt: -1 })
            .populate("uploader", 'name role');

        return res.status(200).json({
            success: true,
            count: resources.length,
            data: resources
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 3. GET PENDING RESOURCES (ADMIN ONLY)
export const getPendingResources = async (req, res) => {
    try {
        const resources = await Resource.find({
            university: req.user.university._id || req.user.university,
            status: 'pending'
        }).populate("uploader", "name email");

        return res.status(200).json({
            success: true,
            count: resources.length,
            data: resources
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 4. MODERATE RESOURCE 
export const moderateResource = async (req, res) => {
    try {
        const { resourceId } = req.params;
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid moderation status' });
        }

        const resource = await Resource.findById(resourceId);
        if (!resource) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }

        // Validate admin belongs to the same university as the resource
        const adminUniId = req.user.university._id || req.user.university;
        if (resource.university.toString() !== adminUniId.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to moderate this resource' });
        }

        resource.status = status;
        await resource.save();

        return res.status(200).json({
            success: true,
            message: `Resource has been successfully ${status}.`,
            data: resource
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// 5. RATINGS AND REVIEWS
export const addReview = async (req, res) => {
    try {
        const { resourceId } = req.params;
        const { rating, review } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
        }

        const resource = await Resource.findById(resourceId);
        if (!resource) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }

        // Check if the user already reviewed it
        const alreadyReviewed = resource.ratings.find(
            (item) => item.user.toString() === req.user._id.toString()
        );

        if (alreadyReviewed) {
            return res.status(400).json({ success: false, message: 'You have already reviewed this resource' });
        }

        // Push review parameters
        resource.ratings.push({
            user: req.user._id,
            rating: Number(rating),
            review: review || ''
        });

        // Dynamic schema calculations (Make sure this helper instance method exists on resource.model.js)
        if (typeof resource.calculateAverageRating === 'function') {
            resource.calculateAverageRating();
        }

        await resource.save();

        return res.status(200).json({
            success: true,
            message: 'Review added successfully!',
            data: resource
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const downloadResource = async (req, res) => {
    try {
        const { resourceId } = req.params;
        const resource = await Resource.findById(resourceId);
        if (!resource) {
            return res.status(404).json({ success: false, message: 'Resource not found' });
        }

        // Increment downloads count
        resource.downloadsCount = (resource.downloadsCount || 0) + 1;
        await resource.save();

        // Award 10 VaultCoins to the creator if it's downloaded by a classmate
        if (resource.uploader.toString() !== req.user._id.toString()) {
            const uploaderUser = await User.findById(resource.uploader);
            if (uploaderUser) {
                uploaderUser.coins = (uploaderUser.coins || 0) + 10;
                await uploaderUser.save();
            }
        }

        return res.status(200).json({
            success: true,
            downloadsCount: resource.downloadsCount,
            message: "Download recorded!"
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

