const jwt = require('jsonwebtoken');
const db = require('../config/db');  // Apne database connection ka sahi path dena

// Middleware to verify JWT token and validate user from DB
exports.verifyToken = async (req, res, next) => {
    try {
        // Authorization header se token nikalna (format: "Bearer <token>")
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
        }
        const token = authHeader.split(' ')[1];

        // Token verify karna (secret key .env file se)
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // User ko database se validate karna
        const [users] = await db.query(
            'SELECT user_id, name, email, role, is_active FROM users WHERE user_id = ?',
            [decoded.userId]
        );

        // Agar user exist nahi karta ya account deactivate hai to error bhejo
        if (users.length === 0 || !users[0].is_active) {
            return res.status(401).json({ success: false, message: 'Invalid token or user deactivated.' });
        }

        // User info request object me daal do, taaki baaki code use kar sake
        req.user = users[0];
        next();  // Next middleware ya route handler call karo
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Invalid token.', error: error.message });
    }
};

// Middleware for owner or admin role check
exports.isOwner = (req, res, next) => {
    if (req.user.role !== 'owner' && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied. Only owners or admins can perform this action.' });
    }
    next();
};

// Middleware for admin-only access
exports.isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
    }
    next();
};
