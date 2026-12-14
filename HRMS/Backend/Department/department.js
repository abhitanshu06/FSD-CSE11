import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema({
    departmentId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: String,
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee"
    }
}, { timestamps: true });

const Department = mongoose.model(
    "Department", departmentSchema
);

export default Department;