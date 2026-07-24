import express from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import upload from '../middleware/multer.middleware.js';
import {
    uploadResource,
    getApprovedResources,
    getPendingResources,
    moderateResource,
    addReview,
    downloadResource
} from '../controllers/resource.controller.js';

const resourceRouter = express.Router();

// 1. Upload resource (Requires login + parses single file in field 'file')
resourceRouter.post('/upload', protect, upload.single('file'), uploadResource);

// 2. Get approved resources for student feed
resourceRouter.get('/approved', protect, getApprovedResources);

// 3. Get pending resources (admin only)
resourceRouter.get('/pending', protect, restrictTo('university'), getPendingResources);

// 4. Moderate: Approve or Reject a resource (admin only)
resourceRouter.put('/moderate/:resourceId', protect, restrictTo('university'), moderateResource);

// 5. Review
resourceRouter.post('/review/:resourceId', protect, addReview);

// 6. Download (Record stats + award uploader coins)
resourceRouter.post('/download/:resourceId', protect, downloadResource);

export default resourceRouter;