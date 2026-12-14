import {
    BrowserRouter,
    Routes,
    Route,
    NavLink,
    Navigate
} from "react-router-dom";

import "./App.css";
import Dashboard from "./pages/Dashboard.jsx";
import Employees from "./pages/Employees.jsx";
import Departments from "./pages/Departments.jsx";
import Attendance from "./pages/Attendance.jsx";
import Leaves from "./pages/Leaves.jsx";
import Payroll from "./pages/Payroll.jsx";

function App() {
    return (
        <BrowserRouter>
            <div className="layout">

                <aside className="sidebar">
                    <h2>HRMS</h2>
                    <p>Management System</p>

                    <NavLink to="/dashboard">Dashboard</NavLink>
                    <NavLink to="/employees">Employees</NavLink>
                    <NavLink to="/departments">Departments</NavLink>
                    <NavLink to="/attendance">Attendance</NavLink>
                    <NavLink to="/leaves">Leave Requests</NavLink>
                    <NavLink to="/payroll">Payroll</NavLink>
                </aside>

                <main className="content">
                    <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/employees" element={<Employees />} />
    <Route path="/departments" element={<Departments />} />
    <Route path="/attendance" element={<Attendance />} />
    <Route path="/leaves" element={<Leaves />} />
    <Route path="/payroll" element={<Payroll />} />
</Routes>
                </main>

            </div>
        </BrowserRouter>
    );
}

export default App;