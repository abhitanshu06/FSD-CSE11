import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
    empId: String,
    name: String,
    department: String,
    salary: Number,
    phoneNo: String,
    designation: String,
    role: String,
    doj: Date
});

const Employee = mongoose.model("Employee", employeeSchema);

export default Employee;