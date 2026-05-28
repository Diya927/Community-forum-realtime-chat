 const Comment = require('../models/Comment');

// 1. Post a new Comment text block into an active Discussion Room
exports.addComment = async (req, res) => {
    try {
        const { content, discussionId } = req.body;

        const newComment = new Comment({
            content,
            discussion: discussionId,
            author: req.user.id // Extracted securely out of current JWT user profile pass
        });

        const savedComment = await newComment.save();
        
        // Fetch fresh object records with author names populated to present cleanly to the frontend UI
        const populatedComment = await savedComment.populate('author', 'username');

        res.status(201).json(populatedComment);
    } catch (error) {
        res.status(500).json({ message: "Failed to post comment to the discussion thread feed." });
    }
};

// 2. Read and Fetch all Comments hooked up to a targeted Discussion Room ID
exports.getCommentsByDiscussion = async (req, res) => {
    try {
        const comments = await Comment.find({ discussion: req.params.discussionId })
            .populate('author', 'username')
            .sort({ createdAt: 1 }); // Show oldest comments first (standard chronological reading view)

        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json({ message: "Failed to compile the comments feed list." });
    }
};
