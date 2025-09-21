import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

const ClearancesList = () => {
  const [clearances, setClearances] = useState([]);
  const [filteredClearances, setFilteredClearances] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Edit modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedClearance, setSelectedClearance] = useState(null);
  const [editData, setEditData] = useState({ valid_until: "", remarks: "" });

  // Delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Confirm / Result
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultSuccess, setResultSuccess] = useState(true);

  const fetchClearances = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API}/clearances`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClearances(res.data);
      setFilteredClearances(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching clearances:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClearances();
  }, []);

  // Filter clearances based on searchTerm
  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = clearances.filter(
      (c) =>
        (c.reference_no || "").toLowerCase().includes(lowerSearch) ||
        (c.resident_name || "").toLowerCase().includes(lowerSearch) ||
        (c.document_type || "").toLowerCase().includes(lowerSearch) ||
        (c.purpose || "").toLowerCase().includes(lowerSearch) ||
        (c.request_status || "").toLowerCase().includes(lowerSearch)
    );
    setFilteredClearances(filtered);
  }, [searchTerm, clearances]);

  const openEditModal = (clearance) => {
    setSelectedClearance(clearance);
    setEditData({
      valid_until: clearance.valid_until?.split("T")[0] || "",
      remarks: clearance.remarks || "",
    });
    setShowEditModal(true);
  };

  const handleConfirmEdit = () => {
    setShowConfirmModal(true);
  };

  const handleEditSubmit = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/clearances/${selectedClearance.clearance_id}`, editData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShowEditModal(false);
      setShowConfirmModal(false);
      setResultMessage("✅ Clearance updated successfully!");
      setResultSuccess(true);
      setShowResultModal(true);
      fetchClearances();
    } catch (err) {
      console.error("Error updating clearance:", err);
      setShowResultModal(true);
      setResultMessage("❌ Failed to update clearance.");
      setResultSuccess(false);
    }
  };

  const openDeleteModal = (clearance) => {
    setSelectedClearance(clearance);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API}/clearances/${selectedClearance.clearance_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShowDeleteModal(false);
      setResultMessage("✅ Clearance deleted successfully!");
      setResultSuccess(true);
      setShowResultModal(true);
      fetchClearances();
    } catch (err) {
      console.error("Error deleting clearance:", err);
      setShowDeleteModal(false);
      setResultMessage("❌ Failed to delete clearance.");
      setResultSuccess(false);
      setShowResultModal(true);
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold text-green-800 mb-6">Issued Clearances</h2>

      {/* Search Bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by reference, resident, type, purpose, status..."
          className="w-full border rounded px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : filteredClearances.length === 0 ? (
        <p className="text-gray-500">No clearances found.</p>
      ) : (
        <table className="w-full border-collapse text-gray-700">
          <thead>
            <tr className="bg-green-100 text-green-800 text-left">
              {[
                "ID",
                "Reference No",
                "Resident",
                "Document Type",
                "Purpose",
                "Valid Until",
                "Remarks",
                "Status",
                "Actions",
              ].map((th) => (
                <th key={th} className="p-3 border-b">
                  {th}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredClearances.map((c) => (
              <tr key={c.clearance_id} className="hover:bg-green-50">
                <td className="p-3 border-b">{c.clearance_id}</td>
                <td className="p-3 border-b">{c.reference_no}</td>
                <td className="p-3 border-b">{c.resident_name || "-"}</td>
                <td className="p-3 border-b">{c.document_type || "-"}</td>
                <td className="p-3 border-b">{c.purpose || "-"}</td>
                <td className="p-3 border-b">
                  {c.valid_until ? new Date(c.valid_until).toLocaleDateString() : "-"}
                </td>
                <td className="p-3 border-b">{c.remarks || "-"}</td>
                <td className="p-3 border-b capitalize">{c.request_status || "-"}</td>
                <td className="p-3 border-b space-x-2">
                  <button
                    onClick={() => openEditModal(c)}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => openDeleteModal(c)}
                    className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedClearance && (
        <Modal title="Edit Clearance" onClose={() => setShowEditModal(false)}>
          <div className="flex flex-col gap-3">
            <label>Valid Until</label>
            <input
              type="date"
              value={editData.valid_until}
              onChange={(e) => setEditData({ ...editData, valid_until: e.target.value })}
              className="p-2 border rounded"
            />
            <label>Remarks</label>
            <textarea
              value={editData.remarks}
              onChange={(e) => setEditData({ ...editData, remarks: e.target.value })}
              className="p-2 border rounded"
            />
            <div className="flex justify-end gap-3 mt-4">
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
          </div>
        </Modal>
      )}

      {/* Confirm Modal */}
      {showConfirmModal && (
        <Modal title="Confirm Edit" onClose={() => setShowConfirmModal(false)}>
          <p>Are you sure you want to update this clearance?</p>
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setShowConfirmModal(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={handleEditSubmit}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Yes
            </button>
          </div>
        </Modal>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selectedClearance && (
        <Modal title="Confirm Delete" onClose={() => setShowDeleteModal(false)}>
          <p>Are you sure you want to delete clearance #{selectedClearance.clearance_id}?</p>
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setShowDeleteModal(false)}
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
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 animate-fadeIn">
    <div className="bg-white w-1/3 p-6 rounded-xl shadow-xl border border-gray-200 animate-slideUp">
      <h3 className="text-lg font-bold text-green-800 mb-4">{title}</h3>
      {children}
    </div>
  </div>
);

export default ClearancesList;
