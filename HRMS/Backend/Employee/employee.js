import mongoose from "mongoose";

const employeeschema = new mongoose.Schema({
    employeeId: {type:Number, unique:true},
    name: String,
    department: String,
    attendance: String,
    leaveRequests: String,
    payroll: Number
});

const Employee = mongoose.model("Employee", employeeschema);

export default Employee;
