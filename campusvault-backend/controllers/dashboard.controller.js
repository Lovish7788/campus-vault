import User from "../models/user.model.js";
import Resource from "../models/resource.model.js";
import MarketplaceListing from "../models/marketplace.model.js";
import Transaction from "../models/transaction.model.js";

export const getAdminAnalytics = async (req, res) => {
    try {
        const universityId = req.ser.university._id;

        const totalStudents = await User.countDocuments({
            university: universityId,
            role: 'student'

        })

        const totalResources = await Resource.countDocuments({
            university: universityId,
        })

        const pendingResource = await Resource.countDocuments({
            university: universityId,
            status: 'pending'
        })
        const approvedResource = await Resource.countDocuments({
            university: universityId,
            status: 'approved'
        })

        const totalListings = await MarketplaceListing.countDocuments({
            university: universityId,
            status: "active"
        })

        // get top 5 most doenloaded notes/paper

        const topDownloaded = await Resource.find({
            university: universityId,
            status: 'approved'
        })
            .sort({ downloadCount: -1 })
            .limit(5)
            .select('Title downloadCount type course');

        // group resource by type to show popular categorues in chats 

        const categoryGroup = await Resource.aggregate([

            { $match: { university: universityId, status: 'approved' } },
            { $group: { _id: '$type', count: { $sum: 1 } } }
        ]);

        // fromat aggregate response

        const categories = {
            note: 0,
            paper: 0,
            ayllabus: 0,
            recorded_lecture: 0
        };

        categoryGroup.forEach(group => {
            if (categories.hasOwnProperty(group._id)) {
                categories[group._id] = group.count
            }
        });

        return res.status(200).json({
            success: true,
            data: {
                totalStudents,
                totalResources,
                pendingResources,
                approvedResources,
                totalListings,
                topDownloaded,
                categories
            }
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


// get personal student Dashboard

export const getStudentAnalytics = async (req, res) => {
    try {

        const userId = req.user_id

        // total resource uploaded by student
        const totalUploads = await Resource.countDocuments({ uploader: userId });

        // active maketplace items currently listed by the student

        const activeListing = await MarketplaceListing.countDocuments({
            seller: userId,
            status: 'active'
        });

        // sum of downloads
        const studentResources = await Resource.find({ uploader: userId });
        const totalDownloadsReceived = studentResources.reduce((acc, curr) => acc + curr.downloadsCount, 0);

        // number of paid material/suscription bought 

        const totalPurchases = await Transaction.countDocuments({
            buyer: userId,
            status: 'success'
        });

        return res.status(200).json({
            success: true,
            data: {
                coins: req.user.coins,
                totalUploads,
                activeListings,
                totalDownloadsReceived,
                totalPurchases
            }
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}