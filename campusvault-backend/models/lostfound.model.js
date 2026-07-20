import mongoose from 'mongoose';

const lostFoundSchema = new mongoose.Schema(
  {
    title: { type: String, required: true }, // e.g., "Found car keys near cafeteria"
    description: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['lost', 'found'], 
      required: true 
    },
    category: { 
      type: String, 
      enum: ['electronics', 'documents', 'keys', 'wallets', 'clothing', 'other'], 
      required: true 
    },
    itemImage: { type: String }, // Optional Cloudinary URL of the item photo
    dateReported: { type: Date, default: Date.now },
    location: { type: String, required: true }, // e.g., "Main Library 2nd Floor"
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
    isOfficial: { type: Boolean, default: false }, // true if posted/verified by University Admin
    status: { 
      type: String, 
      enum: ['open', 'resolved', 'closed'], 
      default: 'open' 
    }
  },
  { timestamps: true }
);

const LostFound = mongoose.model('LostFound', lostFoundSchema);
export default LostFound;