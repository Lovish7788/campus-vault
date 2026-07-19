import University from "../models/universty.model.js";

//  get all restired universities

export const getAllUniversities = async (req,res)=>{

    try{
        const universities = await University.find({}, 'name _id');
        if(!universities){
            return res.status(400).json({
                success: false,
                message: "No Universities Found"
            })
        }
        return res.status(200).json({
            success: true,
            data: universities,
            message: "Universities Fetched Successfully",
        })
    }
    catch(error){
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

