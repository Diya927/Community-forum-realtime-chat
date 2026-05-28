 const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Map clean URL targets to our registration/login logic blocks
router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;
