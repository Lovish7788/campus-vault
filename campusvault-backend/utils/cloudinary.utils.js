import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs'
import path from 'path'

export const uploadToCloudinary = async (localFilePath, folder = 'campusvault/resources') => {
    try {
        if (!localFilePath) return null;

        const ext = path.extname(localFilePath).toLowerCase();
        const baseName = path.basename(localFilePath, path.extname(localFilePath));

        // Dynamically choose resource_type to ensure proper browser rendering headers
        let resourceType = 'raw';
        if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'].includes(ext)) {
            resourceType = 'image'; // PDFs uploaded as image are served with Content-Type: application/pdf
        } else if (['.mp4', '.mkv', '.mov', '.avi'].includes(ext)) {
            resourceType = 'video';
        }

        const response = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_large(localFilePath, {
                resource_type: resourceType,
                folder: folder,
                chunk_size: 6000000, // 6MB chunk size (fits under free tier 10MB chunk limit)
                public_id: `${baseName}${ext}` // Explicitly preserve extension in the Cloudinary URL path
            }, (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        });

        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        
        return response;

    } catch (error) {
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        throw error;
    }
}