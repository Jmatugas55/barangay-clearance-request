import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/residents";

const ResidentsProfile = () => {
  const storedUserId = localStorage.getItem("user_id");
  const [formData, setFormData] = useState({
    user_id: storedUserId || null,
    first_name: "",
    middle_name: "",
    last_name: "",
    gender: "Male",
    birthdate: "",
    civil_status: "Single",
    national_id_no: "",
    address: "",
    contact_number: "",
    email: "",
  });

  const [profilePic, setProfilePic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [hasProfile, setHasProfile] = useState(false);

  // Modals
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultSuccess, setResultSuccess] = useState(true);

  // 🔎 Fetch profile
  const fetchProfile = async () => {
    try {
      const res = await axios.get(`${API}?user_id=${storedUserId}`);
      if (res.data.length > 0) {
        setFormData(res.data[0]);
        if (res.data[0].profile_picture) {
          setPreview(`http://localhost:5000${res.data[0].profile_picture}`);
        }
        setHasProfile(true);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  useEffect(() => {
    if (storedUserId) fetchProfile();
  }, [storedUserId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setProfilePic(file);
    setPreview(URL.createObjectURL(file));
  };

  // Open confirmation modal
  const handleSubmit = (e) => {
    e.preventDefault();
    setShowConfirmModal(true);
  };

  // Confirm save/update
  const handleConfirmSubmit = async () => {
    setShowConfirmModal(false);

    try {
      const formDataObj = new FormData();
      Object.entries(formData).forEach(([key, value]) =>
        formDataObj.append(key, value)
      );
      if (profilePic) {
        formDataObj.append("profile_picture", profilePic);
      }

      await axios.post(API, formDataObj, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResultMessage(hasProfile ? "✅ Profile updated!" : "✅ Profile created!");
      setResultSuccess(true);
      setShowResultModal(true);
      fetchProfile();
    } catch (err) {
      console.error("Error saving profile:", err);
      setResultMessage("❌ Failed to save profile");
      setResultSuccess(false);
      setShowResultModal(true);
    }
  };

  return (
    <div className="p-8 bg-white shadow-xl rounded-lg max-w-5xl mx-auto relative">
      <h2 className="text-3xl font-bold mb-6 text-center text-blue-700">
        My Profile
      </h2>

      {/* Profile Picture Preview */}
      <div className="flex flex-col items-center mb-6">
        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-600 shadow-md">
          {preview ? (
            <img
              src={preview}
              alt="Profile Preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              No Photo
            </div>
          )}
        </div>
        <label className="mt-3 cursor-pointer bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          Upload Photo
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-2 gap-6 text-gray-950"
      >
        {/* First Name */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">First Name</label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
            required
          />
        </div>

        {/* Middle Name */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">Middle Name</label>
          <input
            type="text"
            name="middle_name"
            value={formData.middle_name}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
          />
        </div>

        {/* Last Name */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">Last Name</label>
          <input
            type="text"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
            required
          />
        </div>

        {/* Gender */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
          >
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        {/* Birthdate */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">Birthdate</label>
          <input
            type="date"
            name="birthdate"
            value={formData.birthdate?.split("T")[0] || ""}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
            required
          />
        </div>

        {/* Civil Status */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">Civil Status</label>
          <select
            name="civil_status"
            value={formData.civil_status}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
          >
            <option>Single</option>
            <option>Married</option>
            <option>Widowed</option>
            <option>Separated</option>
          </select>
        </div>

        {/* National ID */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">National ID No</label>
          <input
            type="text"
            name="national_id_no"
            value={formData.national_id_no}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
          />
        </div>

        {/* Address */}
        <div className="flex flex-col col-span-2">
          <label className="mb-1 font-medium">Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
            required
          />
        </div>

        {/* Contact Number */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">Contact Number</label>
          <input
            type="text"
            name="contact_number"
            value={formData.contact_number}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
          />
        </div>

        {/* Email */}
        <div className="flex flex-col">
          <label className="mb-1 font-medium">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="p-3 border rounded-lg focus:ring focus:ring-blue-300"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="col-span-2 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
        >
          {hasProfile ? "Update Profile" : "Save Profile"}
        </button>
      </form>

      {/* Confirm Modal */}
      {showConfirmModal && (
        <Modal
          title="Confirm Changes"
          onClose={() => setShowConfirmModal(false)}
        >
          <p>Are you sure you want to save changes to your profile?</p>
          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={() => setShowConfirmModal(false)}
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmSubmit}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Yes
            </button>
          </div>
        </Modal>
      )}

      {/* Result Modal */}
      {showResultModal && (
        <Modal
          title={resultSuccess ? "Success" : "Failed"}
          onClose={() => setShowResultModal(false)}
        >
          <p>{resultMessage}</p>
          <div className="flex justify-end mt-4">
            <button
              onClick={() => setShowResultModal(false)}
              className={`px-4 py-2 rounded text-white ${
                resultSuccess
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-red-600 hover:bg-red-700"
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

// Animated Modal
const Modal = ({ title, children }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
    <div className="bg-white w-1/3 p-6 rounded-xl shadow-xl border border-gray-200 transform scale-95 opacity-0 animate-fade-in-up">
      <h3 className="text-lg font-bold text-blue-700 mb-4">{title}</h3>
      {children}
    </div>
    <style>
      {`
        @keyframes fadeInUp {
          0% { opacity: 0; transform: translateY(20px) scale(0.95);}
          100% { opacity: 1; transform: translateY(0) scale(1);}
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
        }
      `}
    </style>
  </div>
);

export default ResidentsProfile;
