import jwt from 'jsonwebtoken'
import User from '../models/user.model.js';

const protect = async (req, res, next) => {

    let token;
    // check if token exists in header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {

        try {
            // extract token from bearer token
            token = req.headers.authorization.split(' ')[1]

            // decode jwt
            const decode = jwt.verify(token, process.env.JWT_SECRET)
            req.user = await User.findById(decode.id).select('-password').populate('university');

            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'User Not Found'
                })
                next();
            }
        } catch (error) {
            res.status(401).json({
                success: false,
                message: 'Not Authorized'
            })
        }
    }
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not Authorized - No Token'
        })

    }

const restrictTo = (...roles) => {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(500).json({
                    success: false,
                    message: 'AuthUser Context Missing'
                })
            }
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: `Role (${req.user.role}) is not authorized to access this resource`
                })
            }
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: `Role (${req.user.role}) is not authorized to access this resource`
                });
            }
            next();

        }
    }



}
export { protect, restrictTo };
