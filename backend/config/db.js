
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const MONGO_URI = process.env.MONGO_URI;

        if (!MONGO_URI) {
            throw new Error("MongoDB connection string is missing.");
        }

        await mongoose.connect(MONGO_URI);

        console.log("MongoDB Connected Successfully!");

    } catch (error) {
        console.log("MongoDB Connection Failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
