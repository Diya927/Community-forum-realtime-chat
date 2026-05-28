 const Discussion = require('../models/Discussion');

// 1. Create a brand new Discussion Topic Thread
exports.createDiscussion = async (req, res) => {
    try {
        const { title, content } = req.body;
        
        // Build a fresh thread mapping the creator property directly to the logged-in User ID
        const newDiscussion = new Discussion({
            title,
            content,
            creator: req.user.id // Extracted directly out of verified JWT session payload
        });

        const savedDiscussion = await newDiscussion.save();
        res.status(201).json(savedDiscussion);
    } catch (error) {
        res.status(500).json({ message: "Failed to create new discussion topic thread." });
    }
};

// 2. Read and Fetch all registered Discussion Topics
exports.getAllDiscussions = async (req, res) => {
    try {
        // Fetch threads and populate the creator details while hiding their secure password string
        const discussions = await Discussion.find()
            .populate('creator', 'username email')
            .sort({ createdAt: -1 }); // Show newest discussion topics first
            
        res.status(200).json(discussions);
    } catch (error) {
        res.status(500).json({ message: "Server failed to retrieve discussion categories." });
    }
};

// 3. Read and Fetch details of a single unique Discussion Topic
exports.getDiscussionById = async (req, res) => {
    try {
        const discussion = await Discussion.findById(req.params.id)
            .populate('creator', 'username email');
            
        if (!discussion) {
            return res.status(404).json({ message: "The requested discussion topic does not exist." });
        }
        res.status(200).json(discussion);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving the specified discussion thread details." });
    }
};
