import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.Mongo_url, {
    serverSelectionTimeoutMS: 10000
});
        console.log("Connected successfully");
    }
    catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

export default connectDB;