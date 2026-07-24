import Notice from "../models/notice.model.js";
import { uploadToCloudinary } from "../utils/cloudinary.utils.js";

// cretae a notice 
export const createNotice = async (req, res) => {
    try {

        const { title, content, type, eventDate } = req.body
        if (!title || !content || !type) {
            return res.status(400).json({
                success: false,
                message: 'Please fill out all required fields'
            })
        }


        if (type === 'event' && !eventDate) {
            return res.status(400).json({
                success: false,
                message: 'Please specify the event date'
            })
        }

        let attachmentUrl = '';

        // upload the attachment
        if (req.file) {
            const response = await uploadToCloudinary(req.file.path, 'campusvault/notices');
            if (response) {
                attachmentUrl = response.secure_url;
            }
        }

        // create the notice

        const newNotice = await Notice.create({
            title,
            content,
            type,
            eventDate: type === 'event' ? new Date(eventDate) : undefined,
            university: req.user.university._id,
            postedBy: req.user._id,
            attachmentUrl: attachmentUrl || undefined,
        });
        return res.status(201).json({
            success: true,
            data: newNotice,
            message: type === 'event' ? 'Official campus event published successfully!' : 'Official notice posted successfully!',
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        })
    }
}

// fecth active notice and events

export const getNotice = async (req, res) => {
    try {

        const { type, search } = req.query
        // filter by user universty 
        const query = {
            university: req.user.university._id,
        }
        // FILTERS

        if (type) query.type = type
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
            ];
        }

        const notice = await Notice.find(query).populate('postedBy', 'name email')
            .sort({ createdAt: -1 })

       return res.status(200).json({
            success: true,
            count: notice.length,
            data: notice,
            message: 'Notice fetched successfully'
        })


    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        })
    }
}

// Delete the notice
export const deleteNotice = async(req,res)=>{
    try {
        const {noticeId} = req.params;
        const notice = await Notice.findById(noticeId)
        if(!notice){
            return res.status(404).json({success: false,message:'Notice not found'})

        }
        // make sure admin belong to same uni]

        const adminUniId = req.user.university._id || req.user.university;
        if(notice.university.toString()!==adminUniId.toString()){
             return res.status(403).json({ success: false, message: 'Not authorized to delete this notice' });
        }

        await notice.deleteOne();
        return   res.status(200).json({
      success: true,
      message: 'Notice/Event deleted successfully!',
    });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}