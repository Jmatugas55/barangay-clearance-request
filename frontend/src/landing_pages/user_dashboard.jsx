import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  ClipboardList,
  FileText,
  User,
  LogOut,
  X
} from "lucide-react";
import ResidentsProfile from "../components/residents_profile";
import ClearanceRequestForm from "../components/clearance_request_form";
import ClearanceRequestListForResidents from "../data_retrieval/clearance_request_list_for_residents";

const ResidentDashboard = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [, setRequests] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, Declined: 0 });
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [profile, setProfile] = useState({ full_name: "", profile_pic: "" });

  // Fetch requests & compute stats
  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return console.error("No token found");

        const res = await axios.get(
          "http://localhost:5000/api/clearance-requests-for-user",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setRequests(res.data);

        // Compute stats
        const total = res.data.length;
        const pending = res.data.filter((r) => r.status === "Pending").length;
        const approved = res.data.filter((r) => r.status === "Approved").length;
        const Declined = res.data.filter((r) => r.status === "Declined").length;
        setStats({ total, pending, approved, Declined });
      } catch (error) {
        console.error("Error fetching my requests:", error);
      }
    };

    if (activeTab === "myRequests" || activeTab === "dashboard") {
      fetchMyRequests();
    }
  }, [activeTab]);

  // Fetch resident profile info
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await axios.get("http://localhost:5000/api/resident-profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setProfile(res.data); // { full_name, profile_pic }
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/"; 
  };

  const menuItems = [
      { id: "dashboard", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
      { id: "profile", icon: <User size={20} />, label: "Profile" },
    { id: "myRequests", icon: <ClipboardList size={20} />, label: "My Requests" },
    { id: "apply", icon: <FileText size={20} />, label: "Request Clearance" },
  ];

  return (
    <div className="flex bg-gradient-to-b from-green-50 to-white font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-green-700 text-white flex flex-col shadow-lg sticky top-0 h-screen">
        {/* Resident Info */}
        <div className="p-6 border-b border-green-600 flex flex-col items-center">
          {profile.profile_pic && (
         <img
            src={
                profile.profile_pic
                ? `http://localhost:5000${profile.profile_pic}` // prepend backend URL
                : "/default-avatar.png" // fallback if no picture
            }
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover border-2 border-green-500 mb-2"
            />
          )}
          <h2 className="text-lg font-bold text-white text-center">
            {profile.full_name || "Resident"}
          </h2>
        </div>

        {/* Sidebar Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto mt-4">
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

        {/* Logout */}
        <div className="p-4 border-t border-green-600">
          <button
            onClick={() => setShowLogoutModal(true)}
            className="flex items-center w-full px-4 py-3 rounded-lg hover:bg-red-600 transition"
          >
            <LogOut size={20} className="mr-3" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto min-h-screen">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-extrabold text-green-800 capitalize">
            {activeTab}
          </h2>
          <p className="text-gray-600 font-medium">Welcome, {profile.full_name || "Resident"}!</p>
        </header>

        {/* Dashboard Stats */}
        {activeTab === "dashboard" && (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Total Requests</h3>
              <p className="text-3xl font-extrabold text-green-700">{stats.total}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Pending</h3>
              <p className="text-3xl font-extrabold text-green-700">{stats.pending}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Approved</h3>
              <p className="text-3xl font-extrabold text-green-700">{stats.approved}</p>
            </div>
            <div className="bg-green-50 p-6 rounded-2xl shadow border border-green-100">
              <h3 className="text-lg font-bold text-green-800 mb-2">Declined</h3>
              <p className="text-3xl font-extrabold text-green-700">{stats.Declined}</p>
            </div>
          </div>
        )}

        {activeTab === "myRequests" && <ClearanceRequestListForResidents />}
        {activeTab === "apply" && <ClearanceRequestForm />}
        {activeTab === "profile" && <ResidentsProfile />}
      </main>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 shadow-lg relative">
            <button
              onClick={() => setShowLogoutModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-green-800 mb-4">Confirm Logout</h2>
            <p className="mb-6 text-gray-700">Are you sure you want to log out?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResidentDashboard;
