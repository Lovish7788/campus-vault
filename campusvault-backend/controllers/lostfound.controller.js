import LostFound from "../models/lostfound.model.js";
import { uploadToCloudinary } from "../utils/cloudinary.utils.js";

// create lost found report

export const createReport = async (req, res) => {
    try {
        const { title, description, type, category, location } = req.body

        if (!title || !description || !type || !category || !location) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        // uplaod image if provided
        let imageUrl = '';

        // if an image is uploaded sned it to cloudinary

        if (req.file) {
            const response = await uploadToCloudinary(req.file.path,
                'campusvault/lostfound'
            )

            if (response) {
                imageUrl = response.secure_url;
            }
        }


        // create a lost n found report

        const isUniverstyAdmin = req.user.role === 'university'

        // create the report

        const newReport = await LostFound.create({
            title,
            description,
            type,
            category,
            itemImage: imageUrl || undefined,
            location,
            reportedBy: req.user._id,
            university: req.user.university._id,
            isOfficial: isUniverstyAdmin

        })

        return res.status(201).json({
            success: true,
            message: type === 'lost' ? 'Lost item reported successfully!' : 'Found item reported successfully!',
            data: newReport,
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}

//  fetch open reports

export const getReports = async (req, res) => {
    try {
        const { search, type, category } = req.query

        // filter by student uni and only show open and unresolved listings 

        const query = {
            university: req.user.university._id,
            status: 'open'
        }

        // text search
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ]
        }

        //category filter
        if (category) { query.category = category }

        if (type) query.type = type

        const reports = await LostFound.find(query).populate('reportedBy', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: reports.length,
            data: reports
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        })
    }
}

export const updateReportStatus = async (req, res) => {
    try {
        const { reportId } = req.params
        const { status } = req.body

        if (!['open', 'closed', 'resolved'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid report status' });
        }
        const report = await LostFound.findById(reportId)
        if (!report) {
            return res.status(404).json({ success: false, message: 'Lost & found report not found' });
        }
        const isOrignalReporter = report.reportedBy.toString() === req.user._id.toString()

        const isUniversityAdmin = req.user.role === 'university'

        // Security check: Only the original reporter or university admin can change the status
        if (!isOrignalReporter && !isUniversityAdmin) {
            return res.status(403).json({ success: false, message: 'Not authorized to modify this report' });
        }
        report.status = status
        await report.save()
        res.status(200).json({
            success: true,
            message: `Report status updated to ${status} successfully!`,
            data: report,
        });


    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}