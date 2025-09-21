import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; // <-- import useNavigate

const UserList = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState(""); // <-- search term
  const [filteredUsers, setFilteredUsers] = useState([]);

  // Edit Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editData, setEditData] = useState({ username: "", role: "", password: "" });

  // Add Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addData, setAddData] = useState({ username: "", password: "", role: "resident" });

  // Confirm / Result Modals
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(""); // "add" or "edit"
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultSuccess, setResultSuccess] = useState(true);

  // Delete
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);

  const API = "http://localhost:5000/api";

  // Fetch users
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API}/users`, { headers: { Authorization: `Bearer ${token}` } });
      setUsers(res.data);
       setFilteredUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

    useEffect(() => {
    fetchUsers();
    }, []); 

    useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = users.filter(
        (user) =>
        user.username.toLowerCase().includes(lowerSearch) ||
        user.role.toLowerCase().includes(lowerSearch)
    );
    setFilteredUsers(filtered);
    }, [searchTerm, users]); 


  // Login as a user
  const handleLogin = (user) => {
    localStorage.setItem("token", user.token || "demo-token");
    localStorage.setItem("role", user.role);
    if (user.role === "admin") navigate("/admin_dashboard");
    else navigate("/user_dashboard");
  };

  // Edit handlers
  const openEditModal = (user) => {
    setSelectedUser(user);
    setEditData({ username: user.username, role: user.role, password: "" });
    setShowEditModal(true);
  };

  const handleConfirmEdit = () => {
    setConfirmAction("edit");
    setShowConfirmModal(true);
  };

  const handleEditSubmit = async () => {
    try {
      const token = localStorage.getItem("token");
      const payload = { username: editData.username, role: editData.role };
      if (editData.password) payload.password = editData.password;
      await axios.put(`${API}/users/${selectedUser.user_id}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShowEditModal(false);
      setShowConfirmModal(false);
      setResultMessage("✅ User updated successfully!");
      setResultSuccess(true);
      setShowResultModal(true);
      fetchUsers();
    } catch {
      setShowResultModal(true);
      setResultMessage("❌ Failed to update user.");
      setResultSuccess(false);
    }
  };

  // Add handlers
  const handleConfirmAdd = () => {
    if (!addData.username || !addData.password || !addData.role) {
      setResultMessage("❌ All fields are required.");
      setResultSuccess(false);
      setShowResultModal(true);
      return;
    }
    setConfirmAction("add");
    setShowConfirmModal(true);
  };

  const handleAddSubmit = async () => {
    try {
      await axios.post(`${API}/register`, addData);
      setShowAddModal(false);
      setShowConfirmModal(false);
      setResultMessage("✅ User added successfully!");
      setResultSuccess(true);
      setShowResultModal(true);
      setAddData({ username: "", password: "", role: "resident" });
      fetchUsers();
    } catch {
      setShowResultModal(true);
      setResultMessage("❌ Failed to add user.");
      setResultSuccess(false);
    }
  };

  // Delete handlers
  const confirmDelete = (userId) => {
    setDeleteUserId(userId);
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API}/users/${deleteUserId}`, { headers: { Authorization: `Bearer ${token}` } });
      setShowDeleteConfirm(false);
      setResultMessage("✅ User deleted successfully!");
      setResultSuccess(true);
      setShowResultModal(true);
      fetchUsers();
    } catch {
      setShowResultModal(true);
      setResultMessage("❌ Failed to delete user.");
      setResultSuccess(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-green-800">User List</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          + Add User
        </button>
      </div>
      {/* Search Bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by username or role..."
          className="w-full border rounded px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <table className="w-full border-collapse text-gray-700">
        <thead>
          <tr className="bg-green-100 text-green-800 text-left">
            {["ID", "Username", "Role", "Created At", "Actions"].map((th) => (
              <th key={th} className="p-3 border-b">{th}</th>
            ))}
          </tr>
        </thead>
       <tbody>
        {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
            <tr key={user.user_id} className="hover:bg-green-50">
                <td className="p-3 border-b">{user.user_id}</td>
                <td className="p-3 border-b">{user.username}</td>
                <td className="p-3 border-b capitalize">{user.role}</td>
                <td className="p-3 border-b">{new Date(user.created_at).toLocaleString()}</td>
                <td className="p-3 border-b flex gap-2">
                <button
                    onClick={() => openEditModal(user)}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                    Edit
                </button>
                <button
                    onClick={() => confirmDelete(user.user_id)}
                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                >
                    Delete
                </button>
                <button
                    onClick={() => handleLogin(user)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                >
                    Login
                </button>
                </td>
            </tr>
            ))
        ) : (
            <tr>
            <td colSpan="5" className="p-3 text-center text-gray-500">
                No users found.
            </td>
            </tr>
        )}
        </tbody>

      </table>

      {/* Add User Modal */}
      {showAddModal && (
        <Modal title="Add User" onClose={() => setShowAddModal(false)}>
          <input
            type="text"
            placeholder="Username"
            className="w-full border rounded p-2 mb-3"
            value={addData.username}
            onChange={(e) => setAddData({ ...addData, username: e.target.value })}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full border rounded p-2 mb-3"
            value={addData.password}
            onChange={(e) => setAddData({ ...addData, password: e.target.value })}
          />
          <select
            className="w-full border rounded p-2 mb-3"
            value={addData.role}
            onChange={(e) => setAddData({ ...addData, role: e.target.value })}
          >
            <option value="resident">Resident</option>
            <option value="admin">Admin</option>
          </select>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmAdd}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Add
            </button>
          </div>
        </Modal>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <Modal title="Edit User" onClose={() => setShowEditModal(false)}>
          <input
            type="text"
            placeholder="Username"
            className="w-full border rounded p-2 mb-3"
            value={editData.username}
            onChange={(e) => setEditData({ ...editData, username: e.target.value })}
          />
          <input
            type="text"
            placeholder="Role"
            className="w-full border rounded p-2 mb-3"
            value={editData.role}
            onChange={(e) => setEditData({ ...editData, role: e.target.value })}
          />
          <input
            type="password"
            placeholder="New Password (optional)"
            className="w-full border rounded p-2 mb-3"
            value={editData.password}
            onChange={(e) => setEditData({ ...editData, password: e.target.value })}
          />
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowEditModal(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmEdit}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Save
            </button>
          </div>
        </Modal>
      )}

      {/* Confirm Modal */}
      {showConfirmModal && (
        <Modal title="Confirm Action" onClose={() => setShowConfirmModal(false)}>
          <p>
            Are you sure you want to {confirmAction === "add" ? "add" : "save changes for"}{" "}
            {confirmAction === "add" ? addData.username : selectedUser.username}?
          </p>
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setShowConfirmModal(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={confirmAction === "add" ? handleAddSubmit : handleEditSubmit}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Yes
            </button>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <Modal title="Confirm Delete" onClose={() => setShowDeleteConfirm(false)}>
          <p>Are you sure you want to delete this user?</p>
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setShowDeleteConfirm(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}

      {/* Result Modal */}
      {showResultModal && (
        <Modal title={resultSuccess ? "Success" : "Failed"} onClose={() => setShowResultModal(false)}>
          <p>{resultMessage}</p>
          <div className="flex justify-end mt-4">
            <button
              onClick={() => setShowResultModal(false)}
              className={`px-4 py-2 rounded text-white ${
                resultSuccess ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
              }`}
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// Reusable Modal
const Modal = ({ title, children }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
    <div className="bg-white w-1/3 p-6 rounded-xl shadow-xl border border-gray-200">
      <h3 className="text-lg font-bold text-green-800 mb-4">{title}</h3>
      {children}
    </div>
  </div>
);

export default UserList;
