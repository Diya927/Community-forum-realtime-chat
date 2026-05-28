 const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    // Look for the token inside the incoming HTTP request headers
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ message: "Access Denied. No authorization token provided." });
    }

    try {
        // Remove "Bearer " prefix if it is attached to the token string
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
        
        // Verify token authenticity against our secret key
        const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);
        req.user = verified; // Append user details to the request object
        next(); // Safely move forward to the API endpoint logic
    } catch (error) {
        res.status(400).json({ message: "Invalid token validation status." });
    }
};
