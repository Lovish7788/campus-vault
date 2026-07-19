import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    type: { 
      type: String, 
      enum: ['notes', 'paper', 'syllabus', 'recorded_lecture, note'], 
      required: true 
    },
    fileUrl: { type: String, required: true }, // Cloudinary or mock upload URL
    uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
    course: { type: String, required: true }, // e.g. "B.Tech CSE"
    department: { type: String, required: true }, // e.g. "Computer Science"
    semester: { type: Number, required: true },
    price: { type: Number, default: 0 }, // 0 means free sharing, >0 means paid
    isOfficial: { type: Boolean, default: false }, // true if uploaded by University Admin
    status: { 
      type: String, 
      enum: ['pending', 'approved', 'rejected'], 
      default: 'pending' 
    },
    downloadsCount: { type: Number, default: 0 },
    ratings: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, required: true, min: 1, max: 5 },
        review: { type: String },
        createdAt: { type: Date, default: Date.now }
      }
    ],
    averageRating: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// Method to calculate average rating automatically
resourceSchema.methods.calculateAverageRating = function() {
  if (this.ratings.length === 0) {
    this.averageRating = 0;
  } else {
    const sum = this.ratings.reduce((acc, curr) => acc + curr.rating, 0);
    this.averageRating = Number((sum / this.ratings.length).toFixed(1));
  }
  return this.averageRating;
};

const Resource = mongoose.model('Resource', resourceSchema);
export default Resource;