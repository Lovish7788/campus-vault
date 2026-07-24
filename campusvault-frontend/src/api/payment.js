import api from "./axios";

// POST /api/payment/order   { amount, itemId, itemType }
// POST /api/payment/verify  { razorpay_order_id, razorpay_payment_id, razorpay_signature }

export const createPaymentOrder = (payload) => {
  return api.post("/payment/order", payload);
};

export const verifyPaymentSignature = (payload) => {
  return api.post("/payment/verify", payload);
};
