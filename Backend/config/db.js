const mongoose = require("mongoose");
const dns = require("node:dns");
require("dotenv").config();

async function connectDB() {
    // Use public DNS resolvers for reliable MongoDB SRV (_mongodb._tcp) lookup.
    dns.setServers(["1.1.1.1", "8.8.8.8"]);

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing in .env");
    }

    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log("MongoDB connection successful");
    } catch (err) {
        console.error("MongoDB connection failed:", err.message);
        throw err;
    }
}

module.exports = connectDB;