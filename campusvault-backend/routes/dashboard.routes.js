import express from 'express'
import { protect, restrictTo } from '../middleware/auth.middleware.js'
import { getAdminAnalytics,getStudentAnalytics } from '../controllers/dashboard.controller.js'

const dashboardRouter = express.Router();

dashboardRouter.get('/admin',protect,restrictTo('university'),getAdminAnalytics)
dashboardRouter.get('/student',protect,getStudentAnalytics)

export default dashboardRouter;