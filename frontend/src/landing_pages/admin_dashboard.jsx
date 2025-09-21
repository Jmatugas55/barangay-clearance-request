import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  FileText,
  LogOut,
  Settings,
} from "lucide-react";
import { FaUsers } from "react-icons/fa";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

import UserList from "../data_retrieval/userList";
import ResidentList from "../data_retrieval/residentList";
import ClearanceRequestList from "../data_retrieval/clearance_request_list";
import ClearancesList from "../data_retrieval/clearanceList";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false); // For logout confirmation

  const API = "http://localhost:5000/api";

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return console.error("No token found");

      const res = await axios.get(`${API}/clearance-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setRequests(res.data);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API}/users`, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRequests();
  }, []);

  // Prepare data for the Pie Chart
  const statusCounts = requests.reduce(
    (acc, req) => {
      if (req.status === "Pending") acc.Pending += 1;
      else if (req.status === "Approved") acc.Approved += 1;
      else if (req.status === "Declined") acc.Declined += 1;
      return acc;
    },
    { Pending: 0, Approved: 0, Declined: 0 }
  );

  const chartData = [
    { name: "Pending", value: statusCounts.Pending, color: "#FACC15" },
    { name: "Approved", value: statusCounts.Approved, color: "#16A34A" },
    { name: "Declined", value: statusCounts.Declined, color: "#DC2626" },
  ];

  const menuItems = [
    { id: "dashboard", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { id: "users", icon: <FaUsers size={20} />, label: "User List" },
    { id: "requests", icon: <ClipboardList size={20} />, label: "Requests" },
    { id: "residents", icon: <Users size={20} />, label: "Residents" },
    { id: "clearances", icon: <FileText size={20} />, label: "Clearances" },
    { id: "settings", icon: <Settings size={20} />, label: "Settings" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token"); 
    window.location.href = "/"; 
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-green-50 to-white font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-green-700 text-white flex flex-col shadow-lg">
        <div className="p-6 border-b border-green-600">
          <h1 className="text-2xl font-extrabold tracking-wide">Barangay Admin</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center w-full px-4 py-3 rounded-lg text-left transition ${
                activeTab === item.id
                  ? "bg-yellow-400 text-green-900 font-semibold shadow"
                  : "hover:bg-green-600"
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-green-600">
          <button
            className="flex items-center w-full px-4 py-3 rounded-lg hover:bg-red-600 transition"
            onClick={() => setShowLogoutModal(true)} // Show modal
          >
            <LogOut size={20} className="mr-3" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-extrabold text-green-800 capitalize">{activeTab}</h2>
          <p className="text-gray-600">Welcome, Admin!</p>
        </header>

        {activeTab === "dashboard" && (
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Registered Users</h3>
              <p className="text-3xl font-extrabold text-green-700">{users.length}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Pending Requests</h3>
              <p className="text-3xl font-extrabold text-green-700">{statusCounts.Pending}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Approved Requests</h3>
              <p className="text-3xl font-extrabold text-green-700">{statusCounts.Approved}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Declined Requests</h3>
              <p className="text-3xl font-extrabold text-green-700">{statusCounts.Declined}</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow border border-green-100 col-span-4 md:col-span-4">
              <h3 className="text-lg font-bold text-green-800 mb-4">Request Status Overview</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === "users" && <UserList />}
        {activeTab === "requests" && <ClearanceRequestList />}
        {activeTab === "residents" && <ResidentList />}
        {activeTab === "clearances" && <ClearancesList />}

        {activeTab === "settings" && (
          <div className="bg-white rounded-2xl shadow p-6 border border-green-100">
            <h3 className="text-xl font-bold text-green-800 mb-4">Settings</h3>
            <p className="text-gray-600">Update system preferences and security.</p>
          </div>
        )}
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-80 text-center">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Confirm Logout</h3>
            <p className="text-gray-600 mb-6">Are you sure you want to logout?</p>
            <div className="flex justify-center gap-4">
              <button
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                onClick={handleLogout}
              >
                 Logout
              </button>
              <button
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
