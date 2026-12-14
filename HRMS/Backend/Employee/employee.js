import mongoose from "mongoose";

const employeeschema = new mongoose.Schema({
    employeeId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phone: String,
    department: String,
    designation: String,
    joiningDate: Date,
    salary: {
        type: Number,
        min: 0
    },
    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }
}, { timestamps: true });

const Employee = mongoose.model("Employee", employeeschema);

export default Employee;