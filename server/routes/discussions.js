 const express = require('express');
const router = express.Router();
const discussionController = require('../controllers/discussionController');
const auth = require('../middleware/auth'); // Import our custom JWT Gatekeeper middleware

// Map paths out to endpoint utilities
router.post('/', auth, discussionController.createDiscussion); // Protected: Must be logged in to create
router.get('/', discussionController.getAllDiscussions);        // Public: Anyone can read forum listing
router.get('/:id', discussionController.getDiscussionById);    // Public: Anyone can read a thread details

module.exports = router;
