import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import User from "../models/user.model.js";
import University from "../models/universty.model.js"; // Note: Ensure this file spelling matches exactly
import validator from "validator";

// Fixed: Argument variable name matched correctly
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId }, 
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } // Fallback if not specified in .env
    );
};

// API to register user
const registerUser = async (req, res) => {
    try {
        // Fixed: Corrected 'rote' to 'role'
        const { name, email, password, role, universityName, universityId } = req.body;

        // Fixed: Conditional checking. Students need universityId, University admins need universityName
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Name, email, and password are required" });
        }

        if (role === 'university' && !universityName) {
            return res.status(400).json({ success: false, message: "University name is required for university role" });
        }

        if ((!role || role === 'student') && !universityId) {
            return res.status(400).json({ success: false, message: "University selection is required for students" });
        }

        // Validate email
        if (!validator.isEmail(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email format' });
        }

        // Check if user already exists
        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
        }

        // Resolve or create University Link
        let linkUniversityId = universityId;

        if (role === 'university') {
            let university = await University.findOne({ name: universityName });
            if (!university) {
                // Creates a new campus instance if it doesn't exist yet
                university = await University.create({ name: universityName });
            }
            linkUniversityId = university._id;
        }

        // Password Hashing
        const salt = await bcrypt.genSalt(12);
        const hashpassword = await bcrypt.hash(password, salt);

        // User Creation
        const newUser = await User.create({
            name,
            email,
            password: hashpassword,
            role: role || 'student',
            university: linkUniversityId
        });

        // Token generation
        const token = generateToken(newUser._id);
    
        return res.status(201).json({
            success: true,
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                university: newUser.university,
                coins: newUser.coins
            }
        });
        
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// api for login

const loginUser = async (req,res)=>{

    try {
        
        const {email , password} = req.body;

        if(!email || !password){
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            })
        }
        // validate email
        if(!validator.isEmail(email)){
            return res.status(400).json({
                success: false,
                message: "Invalid email format"
            })

        
        }
    // now find user 
    const user = await User.findOne({email}).populate('university')
    if(!user){
        return res.status(400).json({
            success: false,
            message: 'User Not found'
        })
    } 
    // now match the password

    const isMatch = await bcrypt.compare(password, user.password)
    if(!isMatch){
        return res.status(400).json({
            success: false,
            message: 'Password dont match'
        })

    }   
    // generate JWT token
    const token = generateToken(user._id);
    
    return res.status(200).json({
        success: true,
        token,
        user:{
            id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                university: user.university,
                coins: user.coins,
        }
    });
   

        


    } catch (error) {
                return res.status(500).json({ success: false, message: error.message });

    }
}


const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('university');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                university: user.university,
                coins: user.coins
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export { registerUser ,loginUser, getMe};