import mongoose from 'mongoose';

let cachedConnection = null;

const connectDB = async () => {
    // 1 = connected
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    // 2 = connecting
    if (mongoose.connection.readyState === 2 && cachedConnection) {
        return cachedConnection;
    }

    try {
        cachedConnection = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 15000,
        });
        console.log("MongoDB connected");
        return cachedConnection;
    } catch (err) {
        cachedConnection = null;
        console.error("Error connecting to MongoDB:", err.message);
        throw err;
    }
};

export { connectDB };