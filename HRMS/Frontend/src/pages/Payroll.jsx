import { useEffect, useState } from "react";
import API from "../api";

const initialForm = {
    employeeId: "",
    month: "",
    allowances: 0,
    deductions: 0
};

function Payroll() {
    const [employees, setEmployees] = useState([]);
    const [payroll, setPayroll] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [filterMonth, setFilterMonth] = useState("");
    const [filterEmployee, setFilterEmployee] = useState("");
    const [slip, setSlip] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([
            API.get("/employees"),
            API.get("/payroll")
        ])
            .then(([empRes, payRes]) => {
                setEmployees(empRes.data.employees);
                setPayroll(payRes.data.payroll);
            })
            .catch(() => setError("Unable to load payroll"));
    }, []);

    const fetchPayroll = async () => {
        try {
            const res = await API.get("/payroll", {
                params: {
                    month: filterMonth || undefined,
                    employeeId: filterEmployee || undefined
                }
            });

            setPayroll(res.data.payroll);
        }
        catch (error) {
            setError("Unable to fetch payroll");
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const selectedEmployee = employees.find(
        emp => emp.employeeId === form.employeeId
    );

    const basicSalary = selectedEmployee?.salary ?? 0;

    const netSalary =
        basicSalary +
        Number(form.allowances) -
        Number(form.deductions);

    // Generate payroll
    const generatePayroll = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            const res = await API.post("/payroll", {
                ...form,
                allowances: Number(form.allowances),
                deductions: Number(form.deductions)
            });

            setMessage(res.data.message);
            setForm(initialForm);
            setSlip(null);
            await fetchPayroll();
        }
        catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to generate payroll"
            );
        }
    };

    // View salary slip
    const viewSlip = async (id) => {
        setError("");
        setSlip(null);

        try {
            const res = await API.get(`/payroll/${id}`);
            setSlip(res.data.payroll);
        }
        catch (error) {
            setError("Unable to load salary slip");
        }
    };

    const currency = (value) => {
        return Number(value ?? 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });
    };

    return (
        <div>
            <h2 className="fw-bold">Payroll Management</h2>

            <p className="text-muted">
                Manage employee salaries and payroll records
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

            {/* Generate Payroll */}

            <div className="card border-0 shadow-sm p-4 mb-4">

                <h5 className="mb-3">Generate Monthly Payroll</h5>

                <form onSubmit={generatePayroll}>

                    <div className="row g-3">

                        <div className="col-md-6">
                            <label className="form-label">Employee</label>

                            <select
                                className="form-select"
                                name="employeeId"
                                value={form.employeeId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Employee</option>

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
                            <label className="form-label">Month</label>

                            <input
                                type="month"
                                className="form-control"
                                name="month"
                                value={form.month}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-md-4">
                            <label className="form-label">Basic Salary</label>

                            <input
                                className="form-control"
                                value={basicSalary}
                                readOnly
                            />
                        </div>

                        <div className="col-md-4">
                            <label className="form-label">Allowances</label>

                            <input
                                type="number"
                                className="form-control"
                                name="allowances"
                                value={form.allowances}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>

                        <div className="col-md-4">
                            <label className="form-label">Deductions</label>

                            <input
                                type="number"
                                className="form-control"
                                name="deductions"
                                value={form.deductions}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>

                    </div>

                    <div className="alert alert-info mt-3">
                        Net Salary: {currency(netSalary)}
                    </div>

                    <button
                        className="btn btn-primary"
                        disabled={netSalary < 0}
                    >
                        Generate Payroll
                    </button>

                </form>
            </div>

            {/* Payroll History */}

            <div className="card border-0 shadow-sm p-3 mb-4">

                <h5 className="mb-3">Payroll History</h5>

                <div className="row g-3 mb-3">

                    <div className="col-md-5">
                        <select
                            className="form-select"
                            value={filterEmployee}
                            onChange={e => setFilterEmployee(e.target.value)}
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
                    </div>

                    <div className="col-md-4">
                        <input
                            type="month"
                            className="form-control"
                            value={filterMonth}
                            onChange={e => setFilterMonth(e.target.value)}
                        />
                    </div>

                    <div className="col-md-3">
                        <button
                            className="btn btn-primary w-100"
                            onClick={fetchPayroll}
                        >
                            Filter
                        </button>
                    </div>

                </div>

                <div className="table-responsive">

                    <table className="table table-hover align-middle">

                        <thead className="table-dark">
                            <tr>
                                <th>Employee</th>
                                <th>Month</th>
                                <th>Basic Salary</th>
                                <th>Allowances</th>
                                <th>Deductions</th>
                                <th>Net Salary</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {payroll.map(item => (
                                <tr key={item._id}>

                                    <td>{item.employee?.name || "Deleted employee"}</td>
                                    <td>{item.month}</td>
                                    <td>{currency(item.basicSalary)}</td>
                                    <td>{currency(item.allowances)}</td>
                                    <td>{currency(item.deductions)}</td>
                                    <td>{currency(item.netSalary)}</td>

                                    <td>
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => viewSlip(item._id)}
                                        >
                                            Salary Slip
                                        </button>
                                    </td>

                                </tr>
                            ))}

                            {payroll.length === 0 && (
                                <tr>
                                    <td colSpan="7" className="text-center">
                                        No payroll records found
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>
                </div>
            </div>

            {/* Salary Slip */}

            {slip && (
                <div className="card border-0 shadow-sm p-4">

                    <h3 className="text-center">HRMS Salary Slip</h3>

                    <hr />

                    <p>Employee ID: {slip.employee?.employeeId}</p>
                    <p>Employee Name: {slip.employee?.name}</p>
                    <p>Department: {slip.employee?.department}</p>
                    <p>Designation: {slip.employee?.designation}</p>
                    <p>Salary Month: {slip.month}</p>

                    <hr />

                    <table className="table table-bordered">
                        <tbody>
                            <tr>
                                <td>Basic Salary</td>
                                <td>{currency(slip.basicSalary)}</td>
                            </tr>

                            <tr>
                                <td>Allowances</td>
                                <td>{currency(slip.allowances)}</td>
                            </tr>

                            <tr>
                                <td>Deductions</td>
                                <td>{currency(slip.deductions)}</td>
                            </tr>

                            <tr className="table-success fw-bold">
                                <td>Net Salary</td>
                                <td>{currency(slip.netSalary)}</td>
                            </tr>
                        </tbody>
                    </table>

                    <button
                        className="btn btn-secondary"
                        onClick={() => setSlip(null)}
                    >
                        Close Salary Slip
                    </button>

                </div>
            )}

        </div>
    );
}

export default Payroll;