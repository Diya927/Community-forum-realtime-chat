 const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const auth = require('../middleware/auth'); // Import our custom JWT Gatekeeper middleware

// Map out feed operations
router.post('/', auth, commentController.addComment);                     // Protected: Must login to comment
router.get('/:discussionId', commentController.getCommentsByDiscussion); // Public: View forum room commentary

module.exports = router;
