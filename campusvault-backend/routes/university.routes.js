import express from 'express'
import { getAllUniversities } from '../controllers/university.controller.js'

const universityRouter = express.Router()

universityRouter.get('/', getAllUniversities)


export default universityRouter;
