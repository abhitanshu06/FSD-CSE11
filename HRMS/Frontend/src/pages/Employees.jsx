import { useEffect, useState, useCallback } from "react";
import API from "../api";

const initialForm = {
    employeeId: "",
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    joiningDate: "",
    salary: "",
    status: "Active"
};

const fields = [
    ["employeeId", "Employee ID", "text"],
    ["name", "Full Name", "text"],
    ["email", "Email", "email"],
    ["phone", "Phone Number", "tel"],
    ["department", "Department", "text"],
    ["designation", "Designation", "text"],
    ["joiningDate", "Joining Date", "date"],
    ["salary", "Salary", "number"]
];

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("");
    const [status, setStatus] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch employees
    const fetchEmployees = useCallback(async (params = {}) => {
        try {
            const res = await API.get("/employees", { params });
            setEmployees(res.data.employees);
        }
        catch (error) {
            setError("Unable to fetch employees");
        }
    }, []);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    const refresh = () => {
        return fetchEmployees({
            search,
            department: department || undefined,
            status: status || undefined
        });
    };

    // Handle input
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Add or update employee
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            const data = {
                ...form,
                joiningDate: form.joiningDate || null,
                salary: form.salary === ""
                    ? null : Number(form.salary)
            };

            if (editing) {
                await API.put(
                    `/employees/${encodeURIComponent(editing)}`,
                    data
                );

                setMessage("Employee updated successfully");
            }
            else {
                await API.post("/employees", data);
                setMessage("Employee added successfully");
            }

            setForm(initialForm);
            setEditing(null);
            await refresh();
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Operation failed"
            );
        }
    };

    // Edit employee
    const handleEdit = (emp) => {
        setEditing(emp.employeeId);

        setForm({
            employeeId: emp.employeeId,
            name: emp.name,
            email: emp.email,
            phone: emp.phone || "",
            department: emp.department || "",
            designation: emp.designation || "",
            joiningDate: emp.joiningDate
                ? emp.joiningDate.slice(0, 10) : "",
            salary: emp.salary ?? "",
            status: emp.status || "Active"
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Delete employee
    const handleDelete = async (id) => {
        if (!window.confirm("Delete this employee?"))
            return;

        setError("");
        setMessage("");

        try {
            await API.delete(
                `/employees/${encodeURIComponent(id)}`
            );

            if (editing === id) {
                setEditing(null);
                setForm(initialForm);
            }

            setMessage("Employee deleted successfully");
            await refresh();
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete employee"
            );
        }
    };

    return (
        <div>
            <h2 className="fw-bold">Employee Management</h2>
            <p className="text-muted">
                Manage employee information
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

            {/* Employee Form */}

            <div className="card border-0 shadow-sm p-4 mb-4">

                <h5 className="mb-3">
                    {editing ? "Edit Employee" : "Add Employee"}
                </h5>

                <form onSubmit={handleSubmit}>

                    <div className="row g-3">

                        {fields.map(([name, label, type]) => (
                            <div className="col-md-4" key={name}>

                                <label className="form-label">
                                    {label}
                                </label>

                                <input
                                    className="form-control"
                                    type={type}
                                    name={name}
                                    value={form[name]}
                                    onChange={handleChange}
                                    required={[
                                        "employeeId",
                                        "name",
                                        "email"
                                    ].includes(name)}
                                    disabled={
                                        name === "employeeId" &&
                                        editing !== null
                                    }
                                    min={type === "number" ? 0 : undefined}
                                    step={type === "number" ? "0.01" : undefined}
                                />

                            </div>
                        ))}

                        <div className="col-md-4">

                            <label className="form-label">
                                Status
                            </label>

                            <select
                                className="form-select"
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option>Active</option>
                                <option>Inactive</option>
                            </select>

                        </div>

                    </div>

                    <button className="btn btn-primary mt-3">
                        {editing ? "Update Employee" : "Add Employee"}
                    </button>

                    {editing && (
                        <button
                            type="button"
                            className="btn btn-secondary mt-3 ms-2"
                            onClick={() => {
                                setEditing(null);
                                setForm(initialForm);
                            }}
                        >
                            Cancel
                        </button>
                    )}

                </form>
            </div>

            {/* Search and Filter */}

            <div className="card border-0 shadow-sm p-3 mb-4">

                <form
                    className="row g-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        refresh();
                    }}
                >

                    <div className="col-md-4">
                        <input
                            className="form-control"
                            placeholder="Search by name"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="col-md-3">
                        <input
                            className="form-control"
                            placeholder="Department"
                            value={department}
                            onChange={e => setDepartment(e.target.value)}
                        />
                    </div>

                    <div className="col-md-3">
                        <select
                            className="form-select"
                            value={status}
                            onChange={e => setStatus(e.target.value)}
                        >
                            <option value="">All Status</option>
                            <option>Active</option>
                            <option>Inactive</option>
                        </select>
                    </div>

                    <div className="col-md-2">
                        <button className="btn btn-primary w-100">
                            Search
                        </button>
                    </div>

                </form>
            </div>

            {/* Employee Table */}

            <div className="card border-0 shadow-sm p-3">

                <h5>Employee Records</h5>

                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Designation</th>
                                <th>Salary</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {employees.map(emp => (
                                <tr key={emp._id}>

                                    <td>{emp.employeeId}</td>
                                    <td>{emp.name}</td>
                                    <td>{emp.email}</td>
                                    <td>{emp.department}</td>
                                    <td>{emp.designation}</td>
                                    <td>
                                        ₹{emp.salary?.toLocaleString("en-IN") ?? "—"}
                                    </td>

                                    <td>
                                        <span className={`badge ${
                                            emp.status === "Active"
                                                ? "bg-success"
                                                : "bg-secondary"
                                        }`}>
                                            {emp.status}
                                        </span>
                                    </td>

                                    <td>
                                        <button
                                            className="btn btn-warning btn-sm me-2"
                                            onClick={() => handleEdit(emp)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() =>
                                                handleDelete(emp.employeeId)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>
                            ))}

                            {employees.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="text-center">
                                        No employees found
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default Employees;