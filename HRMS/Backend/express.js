//employee info, departments, attendance, leave req, and payroll.
//employee management system, department management system, attendance management system, leave management system, payroll management system 

import express from "express";
import cors from "cors";
import connectDB from "./db.js";
import dotenv from "dotenv";
import employee from "./Employee/employee.js";

connectDB();
dotenv.config();
const port=3200;
const app=express();

app.use(express.json());
app.use(cors());

app.get("/",(req,res)=>{
    res.status(200).json({
        message:"Welcome to HRMS"
    });
});

app.get("/api/employees",async (req,res)=>{
    try{
        const employees=await employee.find();
        res.status(200).json({
            employees:employees
        });
    }
    catch(error){
        res.status(404).json({
            message:error.message
        });
    }
});

app.get("/api/employee/:id",async (req,res)=>{
    try{
        const employees=await employee.findOne({
            employeeId:req.params.id
        });
        if(employees){
            return res.status(200).json({
                message: "Employee data:",
                employees:employees
            });
        }
        else{
            return res.status(404).json({
                message:"Employee not found"
            });
        }
    }
    catch(error){
        res.status(404).json({
            message:error.message
        });
    }
});

app.post("/api/employees",async (req,res)=>{
    try{
        const {
            employeeId,name,department,attendance,leaveRequests,payroll
        }=req.body;

        const newemp = await employee.create({
            employeeId,name,department,attendance,leaveRequests,payroll
        });

        res.status(200).json({
            message:"Employee created successfully",
            employee:newemp
        });
    }
    catch(error){
        res.status(404).json({
            message:error.message
        });
    }
});

app.put("/api/employee/:id",async (req,res)=>{
    try{ 
        const updatedemp = await employee.findOneAndUpdate({
            employeeId:req.params.id
        },
        {
            employeeId:req.params.id,
            name:req.body.name,
            department:req.body.department,
            attendance:req.body.attendance,
            leaveRequests:req.body.leaveRequests,
            payroll:req.body.payroll
        });
        if(updatedemp){
            res.status(200).json({
                message:"Employee updated successfully",
                employee:updatedemp
            });
        }
        else{
            res.status(404).json({
                message:"Employee not found"
            });
        }
    }
    catch(error){
        res.status(404).json({
            message:error.message
        });
    }
});

app.delete("/api/employee/:id",async (req,res)=>{
    try{
        const deletedemp = await employee.findOneAndDelete({
            employeeId:req.params.id
        });
        if(deletedemp){
            res.status(200).json({
                message:"Employee deleted successfully",
                employee:deletedemp
            });
        }
        else{
            res.status(404).json({
                message:"Employee not found"
            });
        }
    }
    catch(error){
        res.status(404).json({
            message:error.message
        });
    }
});

app.get("/api/departments")

app.listen(port,()=>{
    console.log('Server is running on port 3200');
});

