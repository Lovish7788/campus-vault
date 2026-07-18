import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import dbConnect from './config/dbConnect.config.js';
import authRouter from './routes/auth.routes.js';
import universityRouter from './routes/university.routes.js';
import connectCloudinary from './config/cloudinary.config.js';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
dbConnect();
connectCloudinary()
app.use(cors(
    
));
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/university', universityRouter);
// Routes
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: "Welcome to CampusVault Backend"
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});