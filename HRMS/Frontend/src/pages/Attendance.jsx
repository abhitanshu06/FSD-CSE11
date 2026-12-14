import { useEffect, useState } from "react";
import API from "../api";

function Attendance() {
    const [employees, setEmployees] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [employeeId, setEmployeeId] = useState("");
    const [filter, setFilter] = useState("");
    const [month, setMonth] = useState(
        new Intl.DateTimeFormat("sv-SE", {
            timeZone: "Asia/Kolkata"
        }).format(new Date()).slice(0, 7)
    );

    const [report, setReport] = useState([]);
    const [reportMonth, setReportMonth] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Load employees and attendance
    useEffect(() => {
        Promise.all([
            API.get("/employees"),
            API.get("/attendance")
        ])
            .then(([empRes, attRes]) => {
                setEmployees(empRes.data.employees);
                setAttendance(attRes.data.attendance);
            })
            .catch(() => {
                setError("Unable to load attendance");
            });
    }, []);

    // Fetch attendance history
    const fetchAttendance = async (id = filter) => {
        try {
            const res = await API.get("/attendance", {
                params: {
                    employeeId: id || undefined
                }
            });

            setAttendance(res.data.attendance);
        }
        catch (error) {
            setError("Unable to fetch attendance");
        }
    };

    // Check-in and check-out
    const markAttendance = async (type) => {
        setMessage("");
        setError("");

        if (!employeeId) {
            setError("Please select an employee");
            return;
        }

        try {
            const res = await API.post(
                `/attendance/${type}`,
                { employeeId }
            );

            setMessage(res.data.message);
            await fetchAttendance();

            setReportMonth("");
            setReport([]);
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Attendance operation failed"
            );
        }
    };

    // Generate monthly report
    const generateReport = async () => {
        setError("");
        setMessage("");

        if (!month) {
            setError("Please select a month");
            return;
        }

        try {
            const res = await API.get("/attendance/report", {
                params: { month }
            });

            setReport(res.data.report);
            setReportMonth(res.data.month);
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to generate report"
            );
        }
    };

    const formatTime = (date) => {
        return date
            ? new Date(date).toLocaleTimeString("en-IN", {
                timeZone: "Asia/Kolkata"
            })
            : "—";
    };

    return (
        <div>
            <h2 className="fw-bold">Attendance Management</h2>

            <p className="text-muted">
                Track employee attendance and working hours
            </p>

            {message && (
                <div className="alert alert-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Mark Attendance */}

            <div className="card border-0 shadow-sm p-4 mb-4">

                <h5 className="mb-3">Mark Attendance</h5>

                <label className="form-label">
                    Select Employee
                </label>

                <select
                    className="form-select mb-3"
                    value={employeeId}
                    onChange={e => setEmployeeId(e.target.value)}
                >
                    <option value="">Select Employee</option>

                    {employees.map(emp => (
                        <option
                            key={emp._id}
                            value={emp.employeeId}
                        >
                            {emp.name} ({emp.employeeId})
                        </option>
                    ))}
                </select>

                <div className="d-flex gap-2">

                    <button
                        className="btn btn-success"
                        onClick={() => markAttendance("checkin")}
                    >
                        Check In
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={() => markAttendance("checkout")}
                    >
                        Check Out
                    </button>

                </div>
            </div>

            {/* Attendance History */}

            <div className="card border-0 shadow-sm p-3 mb-4">

                <h5 className="mb-3">Attendance History</h5>

                <select
                    className="form-select mb-3"
                    value={filter}
                    onChange={e => {
                        setFilter(e.target.value);
                        fetchAttendance(e.target.value);
                    }}
                >
                    <option value="">All Employees</option>

                    {employees.map(emp => (
                        <option
                            key={emp._id}
                            value={emp.employeeId}
                        >
                            {emp.name} ({emp.employeeId})
                        </option>
                    ))}
                </select>

                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead className="table-dark">
                            <tr>
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Date</th>
                                <th>Check In</th>
                                <th>Check Out</th>
                                <th>Working Hours</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {attendance.map(item => (
                                <tr key={item._id}>

                                    <td>{item.employee?.employeeId}</td>
                                    <td>{item.employee?.name}</td>
                                    <td>{item.date}</td>
                                    <td>{formatTime(item.checkIn)}</td>
                                    <td>{formatTime(item.checkOut)}</td>
                                    <td>{item.workingHours} hrs</td>

                                    <td>
                                        <span className={`badge ${
                                            item.status === "Present"
                                                ? "bg-success"
                                                : "bg-danger"
                                        }`}>
                                            {item.status}
                                        </span>
                                    </td>

                                </tr>
                            ))}

                            {attendance.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center">
                                        No attendance records found
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>
                </div>
            </div>

            {/* Monthly Attendance Report */}

            <div className="card border-0 shadow-sm p-4">

                <h5 className="mb-3">
                    Monthly Attendance Report
                </h5>

                <div className="row g-3 mb-3">

                    <div className="col-md-6">
                        <input
                            type="month"
                            className="form-control"
                            value={month}
                            onChange={e => setMonth(e.target.value)}
                        />
                    </div>

                    <div className="col-md-6">
                        <button
                            className="btn btn-primary"
                            onClick={generateReport}
                        >
                            Generate Report
                        </button>
                    </div>

                </div>

                {reportMonth && (
                    <div className="table-responsive">

                        <h6>Report: {reportMonth}</h6>

                        <table className="table table-hover">

                            <thead className="table-dark">
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Name</th>
                                    <th>Present Days</th>
                                    <th>Total Working Hours</th>
                                </tr>
                            </thead>

                            <tbody>

                                {report.map(item => (
                                    <tr key={item.employeeId}>
                                        <td>{item.employeeId}</td>
                                        <td>{item.name}</td>
                                        <td>{item.presentDays}</td>
                                        <td>{item.totalWorkingHours} hrs</td>
                                    </tr>
                                ))}

                                {report.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center">
                                            No records found
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default Attendance;