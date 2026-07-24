import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import dbConnect from './config/dbConnect.config.js';
import authRouter from './routes/auth.routes.js';
import universityRouter from './routes/university.routes.js';
import resourceRouter from './routes/resource.routes.js';
import marketplaceRouter from './routes/marketPlace.routes.js';
import lostfoundRouter from './routes/lostfound.routes.js';
import noticeRouter from './routes/notice.routes.js';
import paymentRouter from './routes/payment.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';
import connectCloudinary from './config/cloudinary.config.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
dbConnect();
connectCloudinary()
app.use(cors(

));
// Routes
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/university', universityRouter);
app.use('/api/resource', resourceRouter);
app.use('/api/resources', resourceRouter); // Support plural
app.use('/api/marketplace', marketplaceRouter);
app.use('/api/marketplaces', marketplaceRouter); // Support plural
app.use('/api/lostfound', lostfoundRouter);
app.use('/api/notice', noticeRouter);
app.use('/api/notices', noticeRouter); // Support plural
app.use('/api/payment', paymentRouter);
app.use('/api/payments', paymentRouter); // Support plural
app.use('/api/dashboard', dashboardRouter);
// root route
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: "Welcome to CampusVault Backend"
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});