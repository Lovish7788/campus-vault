import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['notice', 'event'], 
      default: 'notice', 
      required: true 
    },
    eventDate: { type: Date }, // Optional: Only used if type is 'event'
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // The admin user
    attachmentUrl: { type: String }, // Optional Cloudinary URL for a PDF circular or flyer
  },
  { timestamps: true }
);

const Notice = mongoose.model('Notice', noticeSchema);
export default Notice;