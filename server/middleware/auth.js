import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
    try {
        let token;

        console.log("🔐 Auth middleware - Checking authorization...");
        console.log("📋 Headers:", req.headers);

        // Check Authorization header
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
            console.log("✅ Token found in header");
        }

        // If token not found
        if (!token) {
            console.log("❌ No token found");
            return res.status(401).json({
                success: false,
                message: 'Not authorized, no token'
            });
        }

        // Verify token
        console.log("🔍 Verifying token...");
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("✅ Token verified - userId:", decoded.userId);

        // Get user from database
        req.user = await User.findById(decoded.userId).select('-password');

        if (!req.user) {
            console.log("❌ User not found in database - userId:", decoded.userId);
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }

        console.log("✅ User authenticated:", req.user.email);
        next();

    } catch (error) {
        console.error('❌ Auth middleware error:', error.message);

        res.status(401).json({
            success: false,
            message: 'Not authorized, token failed'
        });
    }
};