import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaHome } from "react-icons/fa";

const ResidentList = () => {
  const [residents, setResidents] = useState([]);
  const [filteredResidents, setFilteredResidents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [selectedResident, setSelectedResident] = useState(null);
  const [editData, setEditData] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const fetchResidents = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:5000/api/residents");
      setResidents(res.data);
      setFilteredResidents(res.data);
    } catch (err) {
      console.error("Error fetching residents:", err);
      setError("Failed to fetch residents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResidents();
  }, []);

  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = residents.filter(
      (res) =>
        `${res.first_name} ${res.middle_name} ${res.last_name}`
          .toLowerCase()
          .includes(lowerSearch) ||
        res.gender?.toLowerCase().includes(lowerSearch) ||
        res.civil_status?.toLowerCase().includes(lowerSearch) ||
        res.address?.toLowerCase().includes(lowerSearch) ||
        res.contact_number?.toLowerCase().includes(lowerSearch) ||
        res.email?.toLowerCase().includes(lowerSearch)
    );
    setFilteredResidents(filtered);
  }, [searchTerm, residents]);

  // Open edit confirmation modal
  const openEditModal = (resident) => {
    setSelectedResident(resident);
    setEditData({ ...resident });
    setShowEditModal(true);
  };

  const handleEditSubmit = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/residents/${selectedResident.resident_id}`,
        editData
      );
      setShowEditModal(false);
      setSuccessMessage("Resident updated successfully!");
      setShowSuccessModal(true);
      fetchResidents();
    } catch (err) {
      console.error("Error updating resident:", err);
    }
  };

  // Open delete confirmation modal
  const openDeleteModal = (resident) => {
    setSelectedResident(resident);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(
        `http://localhost:5000/api/residents/${selectedResident.resident_id}`
      );
      setShowDeleteModal(false);
      setSuccessMessage("Resident deleted successfully!");
      setShowSuccessModal(true);
      fetchResidents();
    } catch (err) {
      console.error("Error deleting resident:", err);
    }
  };

  if (loading) return <p className="text-center mt-10">Loading residents...</p>;
  if (error) return <p className="text-center mt-10 text-red-600">{error}</p>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-bold text-green-800 mb-6 text-center">
        Residents
      </h2>

      {/* Search Bar */}
      <div className="mb-6 flex justify-center">
        <input
          type="text"
          placeholder="Search by name, gender, status, address, email..."
          className="w-full max-w-md border rounded px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Residents Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredResidents.length > 0 ? (
          filteredResidents.map((res) => (
            <div
              key={res.resident_id}
              className="bg-white p-5 rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 relative"
            >
              <div className="flex items-center mb-4">
                {res.profile_picture ? (
                  <img
                    src={`http://localhost:5000${res.profile_picture}`}
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover mr-4 border-2 border-green-500"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-300 mr-4 flex items-center justify-center text-gray-600">
                    N/A
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-green-800">
                    {res.first_name} {res.middle_name} {res.last_name}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {res.gender} | {res.civil_status}
                  </p>
                  <p className="text-gray-500 text-sm">{res.birthdate}</p>
                </div>
              </div>
              <div className="text-gray-700 text-sm space-y-1">
                <p>
                  <span className="font-semibold">National ID:</span>{" "}
                  {res.national_id_no}
                </p>
                <p>
                  <span className="font-semibold">Address:</span> {res.address}
                </p>
                <p>
                  <span className="font-semibold">Contact:</span>{" "}
                  {res.contact_number}
                </p>
                <p>
                  <span className="font-semibold">Email:</span> {res.email}
                </p>
                <p>
                  <span className="font-semibold">User ID:</span> {res.user_id}
                </p>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => openEditModal(res)}
                  className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
                >
                  Edit
                </button>
                <button
                  onClick={() => openDeleteModal(res)}
                  className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-3 text-center text-gray-500">
            No residents found.
          </p>
        )}
      </div>

      {/* Edit Modal */}
     {showEditModal && selectedResident && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
            <div className="bg-white w-2/5 max-h-[80vh] p-6 rounded-xl shadow-xl border border-gray-200 overflow-y-auto animate-fadeIn relative">
            
            {/* Header with Back Button and Title */}
            <div className="flex items-center mb-4">
                <button
                onClick={() => setShowEditModal(false)}
                className="mr-3 p-2 rounded-full hover:bg-gray-200 transition"
                >
                <FaHome className="w-6 h-6 text-gray-600" />
                </button>
                <h3 className="text-lg font-bold text-green-800">Edit Resident</h3>
            </div>

            {/* Inputs */}
            {Object.keys(editData).map((key) => {
                if (key === "resident_id" || key === "profile_picture") return null;
                return (
                <input
                    key={key}
                    type="text"
                    value={editData[key] || ""}
                    onChange={(e) =>
                    setEditData({ ...editData, [key]: e.target.value })
                    }
                    placeholder={key.replace("_", " ")}
                    className="w-full border rounded p-2 mb-3 focus:outline-none focus:ring-2 focus:ring-green-400"
                />
                );
            })}

            {/* Footer Buttons */}
            <div className="flex justify-end gap-3 mt-4">
                <button
                onClick={() => setShowEditModal(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                >
                Cancel
                </button>
                <button
                onClick={handleEditSubmit}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                Save
                </button>
            </div>
            </div>
        </div>
        )}


      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedResident && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200 w-96 text-center animate-fadeIn">
            <h3 className="text-lg font-bold text-red-600 mb-3">
              Confirm Delete
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete {selectedResident.first_name}{" "}
              {selectedResident.last_name}?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200 w-96 text-center animate-fadeIn">
            <h3 className="text-lg font-bold text-green-600 mb-3">Success</h3>
            <p className="text-gray-700 mb-6">{successMessage}</p>
            <button
              onClick={() => setShowSuccessModal(false)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResidentList;
