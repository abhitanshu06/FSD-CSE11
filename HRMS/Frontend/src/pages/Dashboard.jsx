import { useEffect, useState } from "react";
import API from "../api";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Tooltip,
    Legend
);

function Dashboard() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        API.get("/dashboard")
            .then(res => setData(res.data))
            .catch(() => setError("Unable to load dashboard"));
    }, []);

    if (error) return <p className="text-danger">{error}</p>;
    if (!data) return <h4>Loading...</h4>;

    const cards = [
        ["Total Employees", data.totalEmployees, "primary"],
        ["Active Employees", data.activeEmployees, "success"],
        ["Inactive Employees", data.inactiveEmployees, "secondary"],
        ["Present Today", data.presentEmployees, "info"],
        ["Absent / Not Checked In", data.absentEmployees, "danger"],
        ["Pending Leaves", data.pendingLeaves, "warning"],
        ["Monthly Payroll",
            "₹" + data.monthlyPayroll.toLocaleString("en-IN"),
            "dark"]
    ];

    const departmentChart = {
        labels: data.departmentStats.map(
            item => item._id || "Unassigned"
        ),
        datasets: [{
            label: "Employees",
            data: data.departmentStats.map(item => item.count),
            backgroundColor: "#2563eb",
            borderRadius: 5
        }]
    };

    const attendanceChart = {
        labels: data.attendanceStats.map(item => item._id),
        datasets: [{
            label: "Present Employees",
            data: data.attendanceStats.map(item => item.present),
            backgroundColor: "#10b981",
            borderRadius: 5
        }]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                ticks: { precision: 0 }
            }
        }
    };

    return (
        <div>
            <h2 className="fw-bold">Dashboard</h2>
            <p className="text-muted">
                Human Resource Management Overview
            </p>

            <div className="row g-3 mb-4">
                {cards.map(([title, value, color]) => (
                    <div className="col-12 col-sm-6 col-xl-3"
                        key={title}>

                        <div className={`card border-0 shadow-sm
                            border-start border-4 border-${color}`}>

                            <div className="card-body">
                                <p className="text-muted">{title}</p>
                                <h3 className={`fw-bold text-${color}`}>
                                    {value}
                                </h3>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="row g-3">
                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm p-3">
                        <h5>Department-wise Employees</h5>

                        <div style={{ height: "300px" }}>
                            <Bar data={departmentChart}
                                options={chartOptions} />
                        </div>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="card border-0 shadow-sm p-3">
                        <h5>Monthly Attendance</h5>

                        <div style={{ height: "300px" }}>
                            <Bar data={attendanceChart}
                                options={chartOptions} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;