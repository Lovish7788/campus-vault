import MarketplaceListing from '../models/marketplace.model.js'
import { uploadToCloudinary } from '../utils/cloudinary.utils.js'

// create a Market Place Listing

export const createListing = async (req, res) => {
    try {

        const { title, description, category, price, condition, location } = req.body

        if (!title || !description || !category || !condition || !location) {
            return res.status(400).json({
                success: false,
                message: 'Please fill out all required fields'
            })
        }

        const imageUrls = []

        // check if file were uploaded 
        if (req.files && req.files.length > 0) {
            for (const file of req.files) {
                const response = await uploadToCloudinary(file.path, 'campusvault/marketplace');
                if (response) {
                    imageUrls.push(response.secure_url);
                }
            }
        }

        const newListing = await MarketplaceListing.create({
            title,
            description,
            category,
            price: price ? Number(price) : 0,
            condition,
            images: imageUrls,
            seller: req.user._id,
            university: req.user.university._id,
            location,

        });

        return res.status(201).json({
            success: true,
            message: 'Listing created successfully',
            listing: newListing
        })

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
}


// Fetch active listing

export const getActiveListing = async (req, res) => {
    try {
        const { search, category, condition, minPrice, maxPrice } = req.query
        // Filter by student's university and only show active items
        const query = {
            university: req.user.university._id,
            status: 'active',
        };
        // text search
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (category) query.category = category;
        if (condition) query.condition = condition

        // price range filter
        if (minPrice || maxPrice) {
            query.price = {}
            if (minPrice) query.price.$gte = Number(minPrice)
            if (maxPrice) query.price.$lte = Number(maxPrice)
        }

        const listing = await MarketplaceListing.find(query).populate('seller', 'name email').sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: listing.length, data: listing });





    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message
        })
    }
}

// fetch single listing
export const getListingDetails = async (req, res) => {
    try {
        const { listingId } = req.params

        const listing = await MarketplaceListing.findById(listingId)
            .populate('seller', 'name email')
            .populate('university', 'name');

        if (!listing) {
            return res.status(400).json({
                success: false,
                message: 'Item listed not found'
            })
        }

        return res.status(200).json({
            success: true,
            data: listing
        })


    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message
        })
    }
}


export const updateListingStatus = async (req, res) => {
    try {

        const { listingId } = req.params
        const { status } = req.body

        if (!['active', 'sold', 'removed'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid listing status' })
        }

        const listing = await MarketplaceListing.findById(listingId);

        if (!listing) {
            return res.status(400).json({
                success: false,
                message: 'Item listed not found'
            })
        }
        if (listing.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to modify this listing'
            })
        }

        listing.status = status
        await listing.save();
        res.status(200).json({
            success: true,
            message: `Item marked as ${status} successfully!`,
            data: listing,
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        })
    }
}

