const mongoose = require("mongoose");
require("dotenv").config();

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/Chat");
        console.log("Connection successful");
    } catch (err) {
        console.log("MongoDB connection warning:", err.message);
    }
}

module.exports = connectDB;