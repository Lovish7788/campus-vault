import express from 'express'
import { protect } from '../middleware/auth.middleware.js'
import upload from '../middleware/multer.middleware.js'
import { createReport, getReports, updateReportStatus } from '../controllers/lostfound.controller.js'

const lostfoundRouter = express.Router();

lostfoundRouter.post('/create', protect, upload.single('file'), createReport)

lostfoundRouter.get('/active', protect, getReports)

lostfoundRouter.put('/status/:reportId',protect,updateReportStatus)

export default lostfoundRouter;