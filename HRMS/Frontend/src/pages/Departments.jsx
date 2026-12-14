import { useEffect, useState } from "react";
import API from "../api";

const initialForm = {
    departmentId: "",
    name: "",
    description: "",
    manager: ""
};

function Departments() {
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [team, setTeam] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState("");
    const [form, setForm] = useState(initialForm);
    const [editing, setEditing] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchData = async () => {
        try {
            const [deptRes, empRes] = await Promise.all([
                API.get("/departments"),
                API.get("/employees")
            ]);

            setDepartments(deptRes.data.departments);
            setEmployees(empRes.data.employees);
        }
        catch (error) {
            setError("Unable to load departments");
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Create or update department
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            if (editing) {
                await API.put(
                    `/departments/${encodeURIComponent(editing)}`,
                    form
                );

                setMessage("Department updated successfully");
            }
            else {
                await API.post("/departments", form);

                setMessage("Department created successfully");
            }

            setForm(initialForm);
            setEditing(null);
            setSelectedDepartment("");
            setTeam([]);
            await fetchData();
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Operation failed"
            );
        }
    };

    // Edit department
    const handleEdit = (dept) => {
        setEditing(dept.departmentId);

        setForm({
            departmentId: dept.departmentId,
            name: dept.name,
            description: dept.description || "",
            manager: dept.manager?.employeeId || ""
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // View department employees
    const viewEmployees = async (dept) => {
        setError("");
        setSelectedDepartment("");
        setTeam([]);

        try {
            const res = await API.get(
                `/departments/${encodeURIComponent(dept.departmentId)}/employees`
            );

            setTeam(res.data.employees);
            setSelectedDepartment(dept.name);
        }
        catch (error) {
            setError("Unable to fetch department employees");
        }
    };

    return (
        <div>
            <h2 className="fw-bold">Department Management</h2>

            <p className="text-muted">
                Manage departments and assign managers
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

            {/* Department Form */}

            <div className="card border-0 shadow-sm p-4 mb-4">

                <h5 className="mb-3">
                    {editing ? "Edit Department" : "Add Department"}
                </h5>

                <form onSubmit={handleSubmit}>

                    <div className="row g-3">

                        <div className="col-md-6">
                            <label className="form-label">
                                Department ID
                            </label>

                            <input
                                className="form-control"
                                name="departmentId"
                                value={form.departmentId}
                                onChange={handleChange}
                                placeholder="DEP101"
                                disabled={editing !== null}
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                Department Name
                            </label>

                            <input
                                className="form-control"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="IT"
                                required
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                Description
                            </label>

                            <textarea
                                className="form-control"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="col-md-6">
                            <label className="form-label">
                                Department Manager
                            </label>

                            <select
                                className="form-select"
                                name="manager"
                                value={form.manager}
                                onChange={handleChange}
                            >
                                <option value="">
                                    Select Manager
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

                    </div>

                    <button className="btn btn-primary mt-3">
                        {editing
                            ? "Update Department"
                            : "Add Department"}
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

            {/* Department Records */}

            <div className="card border-0 shadow-sm p-3 mb-4">

                <h5>Department Records</h5>

                <div className="table-responsive">
                    <table className="table table-hover align-middle">

                        <thead className="table-dark">
                            <tr>
                                <th>ID</th>
                                <th>Department</th>
                                <th>Description</th>
                                <th>Manager</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {departments.map(dept => (
                                <tr key={dept._id}>

                                    <td>{dept.departmentId}</td>
                                    <td>{dept.name}</td>
                                    <td>{dept.description}</td>

                                    <td>
                                        {dept.manager?.name || "Unassigned"}
                                    </td>

                                    <td>
                                        <button
                                            className="btn btn-warning btn-sm me-2"
                                            onClick={() => handleEdit(dept)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => viewEmployees(dept)}
                                        >
                                            View Employees
                                        </button>
                                    </td>

                                </tr>
                            ))}

                            {departments.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center">
                                        No departments found
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </div>

            {/* Department-wise Employees */}

            {selectedDepartment && (
                <div className="card border-0 shadow-sm p-3">

                    <h5>{selectedDepartment} — Employees</h5>

                    <div className="table-responsive">
                        <table className="table table-hover">

                            <thead className="table-dark">
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Name</th>
                                    <th>Designation</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {team.map(emp => (
                                    <tr key={emp._id}>
                                        <td>{emp.employeeId}</td>
                                        <td>{emp.name}</td>
                                        <td>{emp.designation}</td>
                                        <td>{emp.status}</td>
                                    </tr>
                                ))}

                                {team.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center">
                                            No employees in this department
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>
                    </div>

                </div>
            )}

        </div>
    );
}

export default Departments;