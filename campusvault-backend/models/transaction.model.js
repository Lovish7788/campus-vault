import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true }, // Razorpay Order ID
    paymentId: { type: String }, // Razorpay Payment ID (populated after success)
    signature: { type: String }, // Razorpay Signature (populated after success)
    amount: { type: Number, required: true }, // Amount in INR
    currency: { type: String, default: 'INR' },
    status: { 
      type: String, 
      enum: ['created', 'success', 'failed'], 
      default: 'created' 
    },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemType: { type: String, enum: ['resource', 'subscription'], required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true }, // ID of the note/resource or plan
    university: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true }
  },
  { timestamps: true }
);

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;