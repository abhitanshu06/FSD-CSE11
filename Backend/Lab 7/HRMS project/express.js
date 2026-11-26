import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./db.js";
import Employee from "./models/employee.js";

dotenv.config();

const port = process.env.PORT || 3000;
const app = express();

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to HRMS"
    });
});

// Get all employees
app.get("/employee", async (req, res) => {
    try {
        const employees = await Employee.find();

        res.status(200).json({
            employees: employees
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get employee by Employee ID
app.get("/employee/:id", async (req, res) => {
    try {
        const employee = await Employee.findOne({
            empId: req.params.id
        });

        if (employee) {
            return res.status(200).json({
                message: "Employee data received",
                employee: employee
            });
        }

        res.status(404).json({
            message: "Employee not found"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Create new employee
app.post("/create", async (req, res) => {
    try {
        const {
            empId,
            name,
            department,
            salary,
            phoneNo,
            designation,
            role,
            doj
        } = req.body;

        const newEmployee = await Employee.create({
            empId,
            name,
            department,
            salary,
            phoneNo,
            designation,
            role,
            doj
        });

        res.status(201).json({
            message: "Employee created successfully",
            employee: newEmployee
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Update employee
app.put("/edit/:id", async (req, res) => {
    try {
        const employee = await Employee.findOneAndUpdate(
            { empId: req.params.id },
            req.body,
            { new: true, runValidators: true }
        );

        if (employee) {
            return res.status(200).json({
                message: "Employee updated successfully",
                employee: employee
            });
        }

        res.status(404).json({
            message: "Employee not found"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Delete employee
app.delete("/delete/:id", async (req, res) => {
    try {
        const employee = await Employee.findOneAndDelete({
            empId: req.params.id
        });

        if (employee) {
            return res.status(200).json({
                message: "Employee deleted successfully"
            });
        }

        res.status(404).json({
            message: "Employee not found"
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
};

startServer();