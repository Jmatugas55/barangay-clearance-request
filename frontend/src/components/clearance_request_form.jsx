import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const ClearanceRequestForm = () => {
  const [formData, setFormData] = useState({
    document_type: "Clearance",
    purpose: "",
    status: "Pending",
    reason_for_decline: "",
    payment_status: "Unpaid",
    processed_by: null,
  });

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // Check if user has a resident profile
  useEffect(() => {
    const checkProfile = async () => {
      try {
        const res = await axios.get(`${API}/residents`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        // backend might send an object with data instead of array
        const profileExists = Array.isArray(res.data)
          ? res.data.length > 0
          : !!res.data.resident_id;
        if (!profileExists) {
          setHasProfile(false);
          setShowProfileModal(true);
        } else {
          setHasProfile(true);
        }
      } catch (err) {
        console.error("Error checking resident profile:", err);
        setHasProfile(false);
        setShowProfileModal(true);
      } finally {
        setLoading(false);
      }
    };
    checkProfile();
  }, [token]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasProfile) {
      setShowProfileModal(true);
      return;
    }

    try {
      const res = await axios.post(`${API}/clearance-requests`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(res.data.message);
      setFormData({
        document_type: "Clearance",
        purpose: "",
        status: "Pending",
        reason_for_decline: "",
        payment_status: "Unpaid",
        processed_by: null,
      });
    } catch (error) {
      console.error("Error submitting clearance request:", error);
      alert(error.response?.data?.error || "Failed to submit request");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 border border-green-200 max-w-lg mx-auto">
      <h2 className="text-xl font-bold text-green-800 mb-4">Apply for Clearance</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-700 font-medium mb-1">Document Type</label>
          <select
            name="document_type"
            value={formData.document_type}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
          >
            <option value="Clearance">Clearance</option>
            <option value="Certificate of Indigency">Certificate of Indigency</option>
            <option value="Residency">Residency</option>
          </select>
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-1">Purpose</label>
          <input
            type="text"
            name="purpose"
            value={formData.purpose}
            onChange={handleChange}
            required
            placeholder="Enter purpose"
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-medium mb-1">Payment Status</label>
          <select
            name="payment_status"
            value={formData.payment_status}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
          >
            <option value="Unpaid">Unpaid</option>
            <option value="Paid">Paid</option>
          </select>
        </div>

        <button
          type="submit"
          className="bg-yellow-400 text-green-900 px-6 py-2 rounded-lg font-semibold hover:bg-yellow-300 transition w-full"
          disabled={!hasProfile}
        >
          Submit Request
        </button>
      </form>

      {showProfileModal && (
        <Modal onClose={() => setShowProfileModal(false)}>
          <p className="text-center text-red-600 font-semibold mb-4">
            You must create your resident profile before requesting a clearance.
          </p>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => navigate("/profile")}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Go to Profile
            </button>
            <button
              onClick={() => setShowProfileModal(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Close
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// Fixed Modal with onClose prop
const Modal = ({ children, onClose }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
    <div className="bg-white w-96 p-6 rounded-xl shadow-xl border border-gray-200">
      {children}
    </div>
  </div>
);

export default ClearanceRequestForm;
