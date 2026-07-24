import Razorpay from 'razorpay'
import crypto from 'crypto'
import Transaction from '../models/transaction.model.js'
import Resource from '../models/resource.model.js'
import User from '../models/user.model.js'


// initilize razor pay instance
const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY,
    key_secret: process.env.RAZORPAY_SECRET,
})

// create razorpay order
export const createOrder = async (req, res) => {
    try {
        const { amount, itemId, itemType } = req.body;

        if (!amount || !itemId || !itemType) {
            return res.status(400).json({
                success: false,
                message: 'Missing required parameters in payment'
            });
        }

        // razor pay exceps amount in paise 1rs = 100paise
        const options = {
            amount: amount * 100,
            currency: 'INR',
            receipt: `receipt_${Date.now()}`
        };
        const order = await razorpayInstance.orders.create(options)
        // create pending transaction record in db 
        await Transaction.create({
            orderId: order.id,
            amount: amount,
            buyer: req.user._id,
            itemType,
            itemId,
            university: req.user.university._id,
            status: 'created'

        });
        return res.status(201).json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency
        });




    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message,
        })
    }



}

// verify razorpay payment signature

export const verifyPayment = async (req, res) => {
    try {

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, message: 'Payment verification details missing' });
        }
        // verify signature

        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET);
        hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
        const generatedSignature = hmac.digest('hex');

        if (generatedSignature !== razorpay_signature) {
            await Transaction.findOneAndUpdate({ orderId: razorpay_order_id }, { status: 'failed' });
            return res.status(400).json({ success: false, message: 'Invalid payment signature' });
        }
        const transaction = await Transaction.findOneAndUpdate(
            { orderId: razorpay_order_id },
            {
                status: 'success',
                paymentId: razorpay_payment_id,
                signature: razorpay_signature
            },
            { new: true }

        );
        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaction record not found' });
        }

        // gamification
        // 1. Award 50 vault coins to the buyer for support
        const buyerUser = await User.findById(req.user._id);
        if (buyerUser) {
            buyerUser.coins += 50;
            await buyerUser.save();
        }

        //2. if it is a note / resource purchase 
        if (transaction.itemType === 'resource') {
            const resource = await Resource.findById(transaction.itemId);
            if (resource) {
                resource.downloadsCount += 1;
                await resource.save();

                // award 100 vault coin to uploader and seller
                const sellerUser = await User.findById(resource.uploader);
                if (sellerUser) {
                    sellerUser.coins += 100;
                    await sellerUser.save();
                }
            }
        }

        res.status(200).json({
            success: true,
            message: 'Payment verified and transaction recorded successfully!',
            coinsAwarded: 50,
            updatedCoins: buyerUser ? buyerUser.coins : req.user.coins,
            transaction
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}