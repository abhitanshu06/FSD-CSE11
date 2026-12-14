import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./db.js";
import Employee from "./Employee/employee.js";
import Department from "./Department/department.js";
import Attendance from "./Attendance/attendance.js";
import Leave from "./Leave/leave.js";
import Payroll from "./Payroll/payroll.js";

dotenv.config();
await connectDB();

const app = express();
const port = 3200;

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to HRMS"
    });
});

// Get all employees + search and filter
app.get("/api/employees", async (req, res) => {
    try {
        const { search, department, status } = req.query;
        const filter = {};

        if (typeof search === "string") {
            const value = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.name = { $regex: value, $options: "i" };
        }

        if (typeof department === "string")
            filter.department = department;

        if (typeof status === "string")
            filter.status = status;

        const employees = await Employee.find(filter);
        res.status(200).json({ employees });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get single employee
app.get("/api/employees/:id", async (req, res) => {
    try {
        const employee = await Employee.findOne({
            employeeId: req.params.id
        });

        if (!employee)
            return res.status(404).json({
                message: "Employee not found"
            });

        res.status(200).json({ employee });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add employee
app.post("/api/employees", async (req, res) => {
    try {
        const {
            employeeId, name, email, phone,
            department, designation, joiningDate,
            salary, status
        } = req.body;

        const newemp = await Employee.create({
            employeeId, name, email, phone,
            department, designation, joiningDate,
            salary, status
        });

        res.status(201).json({
            message: "Employee created successfully",
            employee: newemp
        });
    }
    catch (error) {
        res.status(error.code === 11000 ? 409 : 400)
            .json({ message: error.message });
    }
});

// Update employee
app.put("/api/employees/:id", async (req, res) => {
    try {
        const {
            name, email, phone, department,
            designation, joiningDate, salary, status
        } = req.body;

        const updatedemp = await Employee.findOneAndUpdate(
            { employeeId: req.params.id },
            {
                name, email, phone, department,
                designation, joiningDate, salary, status
            },
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedemp)
            return res.status(404).json({
                message: "Employee not found"
            });

        res.status(200).json({
            message: "Employee updated successfully",
            employee: updatedemp
        });
    }
    catch (error) {
        res.status(error.code === 11000 ? 409 : 400)
            .json({ message: error.message });
    }
});

// Delete employee
app.delete("/api/employees/:id", async (req, res) => {
    try {
        const deletedemp = await Employee.findOneAndDelete({
            employeeId: req.params.id
        });

        if (!deletedemp)
            return res.status(404).json({
                message: "Employee not found"
            });

        res.status(200).json({
            message: "Employee deleted successfully"
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get all departments
app.get("/api/departments", async (req, res) => {
    try {
        const departments = await Department.find()
            .populate("manager", "employeeId name designation");

        res.status(200).json({ departments });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create department
app.post("/api/departments", async (req, res) => {
    try {
        const {
            departmentId, name, description, manager
        } = req.body;

        let managerId = null;

        if (manager) {
            const emp = await Employee.findOne({
                employeeId: manager
            });

            if (!emp)
                return res.status(404).json({
                    message: "Manager not found"
                });

            managerId = emp._id;
        }

        const department = await Department.create({
            departmentId,
            name,
            description,
            manager: managerId
        });

        res.status(201).json({
            message: "Department created successfully",
            department
        });
    }
    catch (error) {
        res.status(error.code === 11000 ? 409 : 400)
            .json({ message: error.message });
    }
});

// Update department
app.put("/api/departments/:id", async (req, res) => {
    try {
        const { name, description, manager } = req.body;

        const department = await Department.findOne({
            departmentId: req.params.id
        });

        if (!department)
            return res.status(404).json({
                message: "Department not found"
            });

        const oldName = department.name;

        if (name !== undefined)
            department.name = name;

        if (description !== undefined)
            department.description = description;

        if (manager !== undefined) {
            if (manager === null || manager === "") {
                department.manager = null;
            }
            else {
                const emp = await Employee.findOne({
                    employeeId: manager
                });

                if (!emp)
                    return res.status(404).json({
                        message: "Manager not found"
                    });

                department.manager = emp._id;
            }
        }

        await department.save();

        if (oldName !== department.name) {
            await Employee.updateMany(
                { department: oldName },
                { department: department.name }
            );
        }

        res.status(200).json({
            message: "Department updated successfully",
            department
        });
    }
    catch (error) {
        res.status(error.code === 11000 ? 409 : 400)
            .json({ message: error.message });
    }
});

// Get department-wise employees
app.get("/api/departments/:id/employees", async (req, res) => {
    try {
        const department = await Department.findOne({
            departmentId: req.params.id
        });

        if (!department)
            return res.status(404).json({
                message: "Department not found"
            });

        const employees = await Employee.find({
            department: department.name
        });

        res.status(200).json({ employees });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get current date in Indian time
const getDate = () => {
    return new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Asia/Kolkata"
    }).format(new Date());
};

// Employee Check-in
app.post("/api/attendance/checkin", async (req, res) => {
    try {
        const { employeeId } = req.body;

        if (!employeeId || typeof employeeId !== "string")
            return res.status(400).json({
                message: "Employee ID is required"
            });

        const employee = await Employee.findOne({
            employeeId,
            status: "Active"
        });

        if (!employee)
            return res.status(404).json({
                message: "Active employee not found"
            });

        const attendance = await Attendance.create({
            employee: employee._id,
            date: getDate(),
            checkIn: new Date(),
            status: "Present"
        });

        res.status(201).json({
            message: "Check-in successful",
            attendance
        });
    }
    catch (error) {
        if (error.code === 11000)
            return res.status(409).json({
                message: "Already checked in today"
            });

        res.status(500).json({ message: error.message });
    }
});

// Employee Check-out
app.post("/api/attendance/checkout", async (req, res) => {
    try {
        const { employeeId } = req.body;

        if (!employeeId || typeof employeeId !== "string")
            return res.status(400).json({
                message: "Employee ID is required"
            });

        const employee = await Employee.findOne({
            employeeId
        });

        if (!employee)
            return res.status(404).json({
                message: "Employee not found"
            });

        const attendance = await Attendance.findOne({
            employee: employee._id,
            date: getDate(),
            checkOut: null
        });

        if (!attendance)
            return res.status(400).json({
                message: "No pending check-in found"
            });

        const checkOut = new Date();

        const workingHours = Number((
            (checkOut - attendance.checkIn) / 3600000
        ).toFixed(2));

        const updated = await Attendance.findOneAndUpdate(
            { _id: attendance._id, checkOut: null },
            { checkOut, workingHours },
            { returnDocument: "after" }
        );

        if (!updated)
            return res.status(409).json({
                message: "Already checked out"
            });

        res.status(200).json({
            message: "Check-out successful",
            attendance: updated
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Attendance History
app.get("/api/attendance", async (req, res) => {
    try {
        const filter = {};

        if (typeof req.query.employeeId === "string") {
            const employee = await Employee.findOne({
                employeeId: req.query.employeeId
            });

            if (!employee)
                return res.status(404).json({
                    message: "Employee not found"
                });

            filter.employee = employee._id;
        }

        const attendance = await Attendance.find(filter)
            .populate("employee", "employeeId name department")
            .sort({ date: -1 });

        res.status(200).json({ attendance });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Monthly Attendance Report
app.get("/api/attendance/report", async (req, res) => {
    try {
        const month = req.query.month || getDate().slice(0, 7);

        if (typeof month !== "string" ||
            !/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
            return res.status(400).json({
                message: "Use YYYY-MM format"
            });

        const records = await Attendance.find({
            date: {
                $gte: month + "-01",
                $lte: month + "-31"
            }
        });

        const employees = await Employee.find()
            .select("employeeId name");

        const report = employees.map(emp => {
            const empRecords = records.filter(
                record => String(record.employee) === String(emp._id)
            );

            return {
                employeeId: emp.employeeId,
                name: emp.name,
                presentDays: empRecords.filter(
                    record => record.status === "Present"
                ).length,
                totalWorkingHours: Number(
                    empRecords.reduce(
                        (sum, record) => sum + record.workingHours, 0
                    ).toFixed(2)
                )
            };
        });

        res.status(200).json({ month, report });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

const leaveLimits = {
    Casual: 12,
    Sick: 10,
    Earned: 15
};

// Calculate used leaves
const getUsedLeaves = async (employee, leaveType, year) => {
    const leaves = await Leave.find({
        employee,
        leaveType,
        status: "Approved",
        startDate: {
            $gte: new Date(`${year}-01-01`),
            $lt: new Date(`${year + 1}-01-01`)
        }
    });

    return leaves.reduce(
        (sum, leave) => sum + leave.totalDays, 0
    );
};

// Apply for leave
app.post("/api/leaves", async (req, res) => {
    try {
        const {
            employeeId, leaveType,
            startDate, endDate, reason
        } = req.body;

        if (
            typeof employeeId !== "string" ||
            !Object.hasOwn(leaveLimits, leaveType) ||
            typeof reason !== "string" || !reason.trim() ||
            typeof startDate !== "string" ||
            typeof endDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(startDate) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(endDate)
        )
            return res.status(400).json({
                message: "Invalid leave details"
            });

        const employee = await Employee.findOne({
            employeeId,
            status: "Active"
        });

        if (!employee)
            return res.status(404).json({
                message: "Active employee not found"
            });

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (
            isNaN(start.getTime()) ||
            isNaN(end.getTime()) ||
            start.toISOString().slice(0, 10) !== startDate ||
            end.toISOString().slice(0, 10) !== endDate ||
            end < start ||
            start.getUTCFullYear() !== end.getUTCFullYear()
        )
            return res.status(400).json({
                message: "Invalid leave date range"
            });

        const totalDays = (end - start) / 86400000 + 1;

        const used = await getUsedLeaves(
            employee._id, leaveType, start.getUTCFullYear()
        );

        if (used + totalDays > leaveLimits[leaveType])
            return res.status(400).json({
                message: "Insufficient leave balance"
            });

        const existing = await Leave.findOne({
            employee: employee._id,
            status: { $in: ["Pending", "Approved"] },
            startDate: { $lte: end },
            endDate: { $gte: start }
        });

        if (existing)
            return res.status(409).json({
                message: "Leave dates overlap"
            });

        const leave = await Leave.create({
            employee: employee._id,
            leaveType,
            startDate: start,
            endDate: end,
            reason,
            totalDays
        });

        res.status(201).json({
            message: "Leave applied successfully",
            leave
        });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get leave history
app.get("/api/leaves", async (req, res) => {
    try {
        const filter = {};

        if (typeof req.query.employeeId === "string") {
            const employee = await Employee.findOne({
                employeeId: req.query.employeeId
            });

            if (!employee)
                return res.status(404).json({
                    message: "Employee not found"
                });

            filter.employee = employee._id;
        }

        if (typeof req.query.status === "string")
            filter.status = req.query.status;

        const leaves = await Leave.find(filter)
            .populate("employee", "employeeId name department")
            .sort({ createdAt: -1 });

        res.status(200).json({ leaves });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Approve or reject leave
app.put("/api/leaves/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status))
            return res.status(400).json({
                message: "Invalid status"
            });

        if (!/^[a-fA-F0-9]{24}$/.test(req.params.id))
            return res.status(400).json({
                message: "Invalid leave ID"
            });

        const leave = await Leave.findById(req.params.id);

        if (!leave)
            return res.status(404).json({
                message: "Leave request not found"
            });

        if (leave.status !== "Pending")
            return res.status(400).json({
                message: "Leave already processed"
            });

        if (status === "Approved") {
            const used = await getUsedLeaves(
                leave.employee,
                leave.leaveType,
                leave.startDate.getUTCFullYear()
            );

            if (used + leave.totalDays > leaveLimits[leave.leaveType])
                return res.status(400).json({
                    message: "Insufficient leave balance"
                });
        }

        const updatedLeave = await Leave.findOneAndUpdate(
            { _id: leave._id, status: "Pending" },
            { status },
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedLeave)
            return res.status(409).json({
                message: "Leave already processed"
            });

        res.status(200).json({
            message: `Leave ${status} successfully`,
            leave: updatedLeave
        });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get leave balance
app.get("/api/leaves/balance/:id", async (req, res) => {
    try {
        const employee = await Employee.findOne({
            employeeId: req.params.id
        });

        if (!employee)
            return res.status(404).json({
                message: "Employee not found"
            });

        const year = Number(getDate().slice(0, 4));
        const balance = {};

        for (const type of Object.keys(leaveLimits)) {
            const used = await getUsedLeaves(
                employee._id, type, year
            );

            balance[type] = {
                total: leaveLimits[type],
                used,
                remaining: leaveLimits[type] - used
            };
        }

        res.status(200).json({
            employeeId: employee.employeeId,
            year,
            balance
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Generate monthly payroll
app.post("/api/payroll", async (req, res) => {
    try {
        const {
            employeeId, month,
            allowances = 0, deductions = 0
        } = req.body;

        if (
            typeof employeeId !== "string" ||
            typeof month !== "string" ||
            !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
        )
            return res.status(400).json({
                message: "Invalid employee ID or month"
            });

        const employee = await Employee.findOne({
            employeeId,
            status: "Active"
        });

        if (!employee)
            return res.status(404).json({
                message: "Active employee not found"
            });

        if (
            !Number.isFinite(employee.salary) ||
            !Number.isFinite(allowances) ||
            !Number.isFinite(deductions) ||
            allowances < 0 || deductions < 0
        )
            return res.status(400).json({
                message: "Invalid salary details"
            });

        const basicSalary = employee.salary;

        const netSalary = Number(
            (basicSalary + allowances - deductions).toFixed(2)
        );

        if (netSalary < 0)
            return res.status(400).json({
                message: "Net salary cannot be negative"
            });

        const payroll = await Payroll.create({
            employee: employee._id,
            month,
            basicSalary,
            allowances,
            deductions,
            netSalary
        });

        res.status(201).json({
            message: "Payroll generated successfully",
            payroll
        });
    }
    catch (error) {
        if (error.code === 11000)
            return res.status(409).json({
                message: "Payroll already generated for this month"
            });

        res.status(400).json({ message: error.message });
    }
});

// Get payroll history
app.get("/api/payroll", async (req, res) => {
    try {
        const filter = {};

        if (typeof req.query.employeeId === "string") {
            const employee = await Employee.findOne({
                employeeId: req.query.employeeId
            });

            if (!employee)
                return res.status(404).json({
                    message: "Employee not found"
                });

            filter.employee = employee._id;
        }

        if (typeof req.query.month === "string")
            filter.month = req.query.month;

        const payroll = await Payroll.find(filter)
            .populate("employee", "employeeId name department designation")
            .sort({ month: -1 });

        res.status(200).json({ payroll });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get individual salary slip
app.get("/api/payroll/:id", async (req, res) => {
    try {
        if (!/^[a-fA-F0-9]{24}$/.test(req.params.id))
            return res.status(400).json({
                message: "Invalid payroll ID"
            });

        const payroll = await Payroll.findById(req.params.id)
            .populate("employee", "employeeId name department designation");

        if (!payroll)
            return res.status(404).json({
                message: "Payroll record not found"
            });

        res.status(200).json({
            message: "Salary slip",
            payroll
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.get("/api/dashboard", async (req, res) => {
    try {
        const today = getDate();
        const month = today.slice(0, 7);

        const employees = await Employee.find();

        const activeEmployees = employees.filter(
            emp => emp.status === "Active"
        );

        const attendance = await Attendance.find({
            date: today,
            status: "Present"
        });

        const presentIds = new Set(
            attendance.map(record => String(record.employee))
        );

        const present = activeEmployees.filter(
            emp => presentIds.has(String(emp._id))
        ).length;

        const pendingLeaves = await Leave.countDocuments({
            status: "Pending"
        });

        const payroll = await Payroll.find({ month });

        const totalPayroll = payroll.reduce(
            (sum, record) => sum + record.netSalary, 0
        );

        const departmentStats = await Employee.aggregate([
            {
                $group: {
                    _id: "$department",
                    count: { $sum: 1 }
                }
            }
        ]);

        const attendanceStats = await Attendance.aggregate([
            {
                $match: {
                    date: {
                        $gte: month + "-01",
                        $lte: today
                    },
                    status: "Present"
                }
            },
            {
                $group: {
                    _id: "$date",
                    present: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        res.status(200).json({
            totalEmployees: employees.length,
            activeEmployees: activeEmployees.length,
            inactiveEmployees:
                employees.length - activeEmployees.length,
            presentEmployees: present,
            absentEmployees: activeEmployees.length - present,
            pendingLeaves,
            monthlyPayroll: Number(totalPayroll.toFixed(2)),
            departmentStats,
            attendanceStats
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

app.listen(port, "127.0.0.1", () => {
    console.log("Server is running on port 3200");
});