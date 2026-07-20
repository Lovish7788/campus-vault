import mongoose from 'mongoose';

const marketplaceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { 
      type: String, 
      enum: ['textbook', 'electronics', 'furniture', 'clothing', 'other'], 
      required: true 
    },
    price: { type: Number, required: true, default: 0 }, // 0 means free sharing
    condition: { 
      type: String, 
      enum: ['new', 'like_new', 'good', 'fair'], 
      required: true 
    },
    images: [{ type: String }], // Array of Cloudinary URLs
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
    location: { type: String, required: true }, // e.g., "Hostel 4, Room 102", "Library Area"
    status: { 
      type: String, 
      enum: ['active', 'sold', 'removed'], 
      default: 'active' 
    }
  },
  { timestamps: true }
);

const MarketplaceListing = mongoose.model('MarketplaceListing', marketplaceSchema);
export default MarketplaceListing;