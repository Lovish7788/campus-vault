import express from 'express'
import { protect, restrictTo } from '../middleware/auth.middleware.js'
import upload from '../middleware/multer.middleware.js'
import {
    createNotice,
    getNotice,
    deleteNotice
} from '../controllers/notice.controller.js'

const noticeRouter = express.Router();

// router to create notice
noticeRouter.post('/create', protect, restrictTo('university', upload.single('file'), createNotice))

// router to get active notice
noticeRouter.get('/active', protect, getNotice)

// dlelete notice

noticeRouter.delete('/delete/:noticeId', protect, restrictTo('university', deleteNotice))

export default noticeRouter;