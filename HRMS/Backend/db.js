import mongoose from "mongoose";

const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.Mongo_url);
        console.log("connected successfully");
    }
    catch(error){
        return { message: error.message };
        process.exit(1);
    }
}