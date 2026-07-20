import express from 'express'
import { createListing, getActiveListing, getListingDetails, updateListingStatus } from '../controllers/marketplace.controller.js'
import upload from '../middleware/multer.middleware.js'
import { protect } from '../middleware/auth.middleware.js'

const marketplaceRouter = express.Router()

// create listing
marketplaceRouter.post('/create', protect , upload.array('images',5),createListing)

// get active listing

marketplaceRouter.get('/active', protect, getActiveListing)

// get single listing details

marketplaceRouter.get('/details/:listingId',protect,getListingDetails)

// update listibng status

marketplaceRouter.put('/status/:listingId',protect,updateListingStatus)


export default  marketplaceRouter;

