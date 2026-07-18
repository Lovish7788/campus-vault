import mongoose from 'mongoose';

const universitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    logo: { type: String }, // Cloudinary or image URL
    courses: [{ type: String }], // e.g., ["B.Tech CSE", "MBA", "B.Sc"]
    departments: [{ type: String }], // e.g., ["Computer Science", "Management", "Electrical"]
    semesters: { type: Number, default: 8 }
  },
  { timestamps: true }
);

const University = mongoose.model('University', universitySchema);
export default University;