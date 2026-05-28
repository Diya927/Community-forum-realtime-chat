const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. User Account Registration Logic
exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user already exists in the database
        let userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: "User account email already registered." });

        // Scramble and secure the password text using bcrypt
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save fresh new profile to our database cloud cluster
        const newUser = new User({ username, email, password: hashedPassword });
        await newUser.save();

        res.status(201).json({ message: "User profile created successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Server encountered an operational failure during signup." });
    }
};

// 2. User Account Login Verification Logic
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Verify if account email profile is registered
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Invalid email credentials entered." });

        // Evaluate incoming text password against database hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid password credentials entered." });

        // Create secure session access token that expires in 1 day
        const token = jwt.sign({ id: user._id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.status(200).json({
            token,
            user: { id: user._id, username: user.username, email: user.email }
        });
    } catch (error) {
        res.status(500).json({ message: "Server encountered an operational failure during sign-in." });
    }
};
