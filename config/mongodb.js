require('dotenv').config();
const mongoose = require('mongoose');

const mongoURI = process.env.MONGO_URI;

async function checkDbConnection() {
    try {
        await mongoose.connect(mongoURI);
        console.log('[🟢] MongoDB Connected');
    } catch (error) {
        console.error("[🔴] DB not connected.");
        console.log(error.message);
    }
}

// Returns all docs in a collection, or [] when MongoDB isn't connected
// (e.g. running locally with placeholder credentials).
async function findAll(collectionName, filter = {}) {
    if (mongoose.connection.readyState !== 1) return [];
    return mongoose.connection.collection(collectionName).find(filter).toArray();
}

module.exports = { mongoose, checkDbConnection, findAll };