import Resource from "../models/resource.model.js"; // Fixed: Added explicit .js extension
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

        const isUniversityAdmin = req.user.role === 'university';

        // Create the resource
        const newResource = await Resource.create({
            title,
            description,
            type,
            fileUrl: cloudinaryResponse.secure_url,
            uploader: req.user._id, // Fixed: Standardized to _id
            university: req.user.university, // Fixed: Directly reference the attached university value
            course,
            department,
            semester,
            price: price ? Number(price) : 0,
            isOfficial: isUniversityAdmin,
            status: isUniversityAdmin ? 'approved' : 'pending' // Admins auto-approved, students go to moderation queue[cite: 1]
        });
        console.log(newResource);


        return res.status(201).json({
            success: true,
            message: isUniversityAdmin ? 'Official resource uploaded successfully!' : 'Resource uploaded and pending moderation approval.',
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
            university: req.user.university, // Fixed: Direct reference match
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
            university: req.user.university, // Fixed: Direct reference match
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
        if (resource.university.toString() !== req.user.university.toString()) {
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

