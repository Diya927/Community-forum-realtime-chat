 const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // Establishes connection using database connection string
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ MongoDB Connected Successfully: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ Database Connection Failure: ${error.message}`);
        // Exit process immediately with failure code (1)
        process.exit(1);
    }
};

module.exports = connectDB;
