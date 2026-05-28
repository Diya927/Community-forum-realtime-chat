 const Message = require('../models/Message');

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log(`🔌 New WebSocket client handshake active: ${socket.id}`);

        // Event 1: User joins a specific discussion room channel
        socket.on('join_room', (discussionId) => {
            socket.join(discussionId);
            console.log(`👥 User ${socket.id} joined room: ${discussionId}`);
        });

        // Event 2: User transmits a live real-time message
        socket.on('send_message', async (data) => {
            try {
                const { discussionId, senderId, text } = data;

                // Persist the message payload into MongoDB records
                const newMessage = new Message({
                    discussion: discussionId,
                    sender: senderId,
                    text
                });
                await newMessage.save();

                // Fetch sender name details to display clearly on the frontend chat stream
                const populatedMessage = await newMessage.populate('sender', 'username');

                // Broadcast the instant message to everyone sitting in that specific room
                io.to(discussionId).emit('receive_message', populatedMessage);
            } catch (error) {
                console.error("❌ Error broadcasting real-time socket message:", error);
            }
        });

        // Event 3: User disconnects from the platform gateway
        socket.on('disconnect', () => {
            console.log(`🔌 Client websocket line closed: ${socket.id}`);
        });
    });
};
