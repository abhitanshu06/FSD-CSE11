import { useEffect, useState } from "react";
import API from "../api";

const initialForm = {
    employeeId: "",
    leaveType: "Casual",
    startDate: "",
    endDate: "",
    reason: ""
};

function Leaves() {
    const [employees, setEmployees] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [filter, setFilter] = useState("");
    const [balanceId, setBalanceId] = useState("");
    const [balance, setBalance] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Load employees and leave requests
    useEffect(() => {
        Promise.all([
            API.get("/employees"),
            API.get("/leaves")
        ])
            .then(([empRes, leaveRes]) => {
                setEmployees(empRes.data.employees);
                setLeaves(leaveRes.data.leaves);
            })
            .catch(() => {
                setError("Unable to load leave records");
            });
    }, []);

    const fetchLeaves = async (status = filter) => {
        try {
            const res = await API.get("/leaves", {
                params: {
                    status: status || undefined
                }
            });

            setLeaves(res.data.leaves);
        }
        catch (error) {
            setError("Unable to fetch leaves");
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Apply for leave
    const applyLeave = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            const res = await API.post("/leaves", form);

            setMessage(res.data.message);
            setForm(initialForm);
            await fetchLeaves();
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to apply for leave"
            );
        }
    };

    // Approve or reject leave
    const updateStatus = async (id, status) => {
        setMessage("");
        setError("");

        try {
            const res = await API.put(
                `/leaves/${id}/status`,
                { status }
            );

            setMessage(res.data.message);
            await fetchLeaves();
            setBalance(null);
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update leave status"
            );
        }
    };

    // Check leave balance
    const checkBalance = async () => {
        setError("");
        setBalance(null);

        if (!balanceId) {
            setError("Please select an employee");
            return;
        }

        try {
            const res = await API.get(
                `/leaves/balance/${encodeURIComponent(balanceId)}`
            );

            setBalance(res.data);
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to fetch leave balance"
            );
        }
    };

    return (
        <div>
            <h2 className="fw-bold">Leave Management</h2>

            <p className="text-muted">
                Manage employee leave requests and balances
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

            {/* Leave Application */}

            <div className="card border-0 shadow-sm p-4 mb-4">

                <h5 className="mb-3">Apply for Leave</h5>

                <form onSubmit={applyLeave}>

                    <div className="row g-3">

                        <div className="col-md-6">
                            <label className="form-label">
                                Employee
                            </label>

                            <select
                                className="form-select"
                                name="employeeId"
                                value={form.employeeId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">
                                    Select Employee
                                </option>

                                {employees
                                    .filter(emp => emp.status === "Active")
                                    .map(emp => (
                                        <option
                                            key={emp._id}
                                            value={emp.employeeId}
                                        >
                                            {emp.name} ({emp.employeeId})
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                Leave Type
                            </label>

                            <select
                                className="form-select"
                                name="leaveType"
                                value={form.leaveType}
                                onChange={handleChange}
                            >
                                <option>Casual</option>
                                <option>Sick</option>
                                <option>Earned</option>
                            </select>
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                Start Date
                            </label>

                            <input
                                type="date"
                                className="form-control"
                                name="startDate"
                                value={form.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                End Date
                            </label>

                            <input
                                type="date"
                                className="form-control"
                                name="endDate"
                                value={form.endDate}
                                min={form.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-12">
                            <label className="form-label">
                                Reason
                            </label>

                            <textarea
                                className="form-control"
                                name="reason"
                                value={form.reason}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>

                    <button className="btn btn-primary mt-3">
                        Apply for Leave
                    </button>

                </form>
            </div>

            {/* Leave History */}

            <div className="card border-0 shadow-sm p-3 mb-4">

                <h5 className="mb-3">Leave Requests</h5>

                <select
                    className="form-select mb-3"
                    value={filter}
                    onChange={e => {
                        setFilter(e.target.value);
                        fetchLeaves(e.target.value);
                    }}
                >
                    <option value="">All Requests</option>
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                </select>

                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead className="table-dark">
                            <tr>
                                <th>Employee</th>
                                <th>Leave Type</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Days</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {leaves.map(leave => (
                                <tr key={leave._id}>

                                    <td>{leave.employee?.name || "Deleted employee"}</td>
                                    <td>{leave.leaveType}</td>
                                    <td>{leave.startDate.slice(0, 10)}</td>
                                    <td>{leave.endDate.slice(0, 10)}</td>
                                    <td>{leave.totalDays}</td>
                                    <td>{leave.reason}</td>

                                    <td>
                                        <span className={`badge ${
                                            leave.status === "Approved"
                                                ? "bg-success"
                                                : leave.status === "Rejected"
                                                ? "bg-danger"
                                                : "bg-warning text-dark"
                                        }`}>
                                            {leave.status}
                                        </span>
                                    </td>

                                    <td>
                                        {leave.status === "Pending" ? (
                                            <div className="d-flex gap-2">

                                                <button
                                                    className="btn btn-success btn-sm"
                                                    onClick={() =>
                                                        updateStatus(
                                                            leave._id,
                                                            "Approved"
                                                        )
                                                    }
                                                >
                                                    Approve
                                                </button>

                                                <button
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() =>
                                                        updateStatus(
                                                            leave._id,
                                                            "Rejected"
                                                        )
                                                    }
                                                >
                                                    Reject
                                                </button>

                                            </div>
                                        ) : "Processed"}
                                    </td>

                                </tr>
                            ))}

                            {leaves.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="text-center">
                                        No leave requests found
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>
                </div>
            </div>

            {/* Leave Balance */}

            <div className="card border-0 shadow-sm p-4">

                <h5 className="mb-3">Leave Balance</h5>

                <div className="row g-3 mb-3">

                    <div className="col-md-8">
                        <select
                            className="form-select"
                            value={balanceId}
                            onChange={e => {
                                setBalanceId(e.target.value);
                                setBalance(null);
                            }}
                        >
                            <option value="">
                                Select Employee
                            </option>

                            {employees.map(emp => (
                                <option
                                    key={emp._id}
                                    value={emp.employeeId}
                                >
                                    {emp.name} ({emp.employeeId})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-4">
                        <button
                            className="btn btn-primary"
                            onClick={checkBalance}
                        >
                            Check Balance
                        </button>
                    </div>

                </div>

                {balance && (
                    <div>
                        <h6>Year: {balance.year}</h6>

                        <div className="row g-3">

                            {Object.entries(balance.balance).map(
                                ([type, data]) => (
                                    <div className="col-md-4" key={type}>

                                        <div className="card p-3 bg-light">

                                            <h5>{type} Leave</h5>

                                            <p>Total: {data.total} days</p>
                                            <p>Used: {data.used} days</p>

                                            <h4 className="text-success">
                                                {data.remaining} Remaining
                                            </h4>

                                        </div>
                                    </div>
                                )
                            )}

                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}

export default Leaves;