import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { 
      type: String, 
      enum: ['student', 'university'], 
      default: 'student', 
      required: true 
    },
    // Links the student/admin to their university
    university: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'University' 
    },
    coins: { type: Number, default: 0 },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }]
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;