import React, { useEffect, useState } from "react";
import axios from "axios";

const ClearanceRequestList = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); // <-- search term
  const [selectedRequest, setSelectedRequest] = useState(null);

  // Modal states
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showClearanceModal, setShowClearanceModal] = useState(false);
  const [showConfirmApprove, setShowConfirmApprove] = useState(false);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [showConfirmDecline, setShowConfirmDecline] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successInfo, setSuccessInfo] = useState("");
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateInfo, setDuplicateInfo] = useState("");

  const [declineReason, setDeclineReason] = useState("");
  const [clearanceData, setClearanceData] = useState({
    reference_no: "",
    valid_until: "",
    remarks: "",
  });

  const fetchRequests = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/clearance-requests");
      setRequests(res.data);
      setFilteredRequests(res.data); // initialize filtered list
      if (selectedRequest) {
        const updated = res.data.find((r) => r.request_id === selectedRequest.request_id);
        if (updated) setSelectedRequest(updated);
      }
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Filter requests based on searchTerm
  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = requests.filter(
      (req) =>
        (req.full_name || "").toLowerCase().includes(lowerSearch) ||
        (req.document_type || "").toLowerCase().includes(lowerSearch) ||
        (req.purpose || "").toLowerCase().includes(lowerSearch) ||
        (req.status || "").toLowerCase().includes(lowerSearch)
    );
    setFilteredRequests(filtered);
  }, [searchTerm, requests]);

  // ================= APPROVE CLEARANCE =================
  const openClearanceModal = (request) => {
    setSelectedRequest(request);
    const now = new Date();
    const refNo = `CLR-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
      now.getDate()
    ).padStart(2, "0")}-${Math.floor(Math.random() * 1000)}`;
    setClearanceData({
      reference_no: refNo,
      valid_until: "",
      remarks: "",
    });
    setShowClearanceModal(true);
  };

  const handleApproveConfirm = () => setShowConfirmApprove(true);

  const handleClearanceSubmit = async () => {
    if (!clearanceData.valid_until) return alert("Valid Until is required");
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/clearances",
        {
          request_id: selectedRequest.request_id,
          valid_until: clearanceData.valid_until,
          remarks: clearanceData.remarks,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowConfirmApprove(false);
      setShowClearanceModal(false);
      setSuccessInfo(`Clearance issued successfully!\nReference No: ${res.data.reference_no}`);
      setShowSuccessModal(true);
      setClearanceData({ reference_no: "", valid_until: "", remarks: "" });
      fetchRequests();
    } catch (err) {
      if (err.response?.status === 409) {
        setDuplicateInfo(`Duplicate Entry! Reference No: ${err.response.data.clearance.reference_no}`);
        setShowDuplicateModal(true);
      } else {
        console.error("Error issuing clearance:", err);
      }
    }
  };

  // ================= DECLINE CLEARANCE =================
  const handleDeclineSubmit = async () => {
    if (!declineReason) return;
    setShowDeclineModal(false);
    setShowConfirmDecline(true);
  };

  const confirmDecline = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/clearance-requests/${selectedRequest.request_id}/status`,
        { status: "Declined", reason_for_decline: declineReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowConfirmDecline(false);
      setSuccessInfo("Request declined successfully!");
      setShowSuccessModal(true);
      setDeclineReason("");
      fetchRequests();
    } catch (err) {
      console.error("Error declining request:", err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-green-800">Clearance Requests</h2>

      {/* Search Bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by resident, type, purpose, status..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full border rounded px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none"
        />
      </div>

      <table className="w-full border-collapse text-gray-700">
        <thead>
          <tr className="bg-green-100 text-green-800 text-left">
            {[
              "Request ID",
              "Resident",
              "Document Type",
              "Purpose",
              "Status",
              "Payment",
              "Processed By",
              "Date",
              "Actions",
            ].map((th) => (
              <th key={th} className="p-3 border-b">{th}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredRequests.length > 0 ? (
            filteredRequests.map((req) => (
              <tr key={req.request_id} className="hover:bg-green-50">
                <td className="p-3 border-b">{req.request_id}</td>
                <td className="p-3 border-b">{req.full_name}</td>
                <td className="p-3 border-b">{req.document_type}</td>
                <td className="p-3 border-b">{req.purpose}</td>
                <td className="p-3 border-b">
                  <span
                    className={`px-2 py-1 rounded-full text-white font-semibold text-sm ${
                      req.status === "Approved"
                        ? "bg-green-600"
                        : req.status === "Pending"
                        ? "bg-yellow-500"
                        : "bg-red-600"
                    }`}
                  >
                    {req.status}
                  </span>
                </td>
                <td className="p-3 border-b">{req.payment_status}</td>
                <td className="p-3 border-b">{req.processed_by || "N/A"}</td>
                <td className="p-3 border-b">{new Date(req.requested_at).toLocaleDateString()}</td>
                <td className="p-3 border-b">
                  <button
                    onClick={() => setShowDetailsModal(true) || setSelectedRequest(req)}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="9" className="p-3 text-center text-gray-500">
                No clearance requests found.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ================= DETAILS MODAL ================= */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50 animate-fadeIn">
          <div className="bg-white w-3/5 max-w-3xl p-6 rounded-2xl shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h3 className="text-xl font-bold text-green-800">Request Details</h3>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700 font-bold text-xl"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-gray-700">
              <p>
                <span className="font-semibold">Request ID:</span> {selectedRequest.request_id}
              </p>
              <p>
                <span className="font-semibold">Resident:</span> {selectedRequest.full_name}
              </p>
              <p>
                <span className="font-semibold">Document Type:</span> {selectedRequest.document_type}
              </p>
              <p>
                <span className="font-semibold">Purpose:</span> {selectedRequest.purpose}
              </p>
              <p>
                <span className="font-semibold">Status:</span>{" "}
                <span
                  className={`px-2 py-1 rounded-full text-white text-sm font-semibold ${
                    selectedRequest.status === "Approved"
                      ? "bg-green-600"
                      : selectedRequest.status === "Pending"
                      ? "bg-yellow-500"
                      : "bg-red-600"
                  }`}
                >
                  {selectedRequest.status}
                </span>
              </p>
              <p>
                <span className="font-semibold">Payment Status:</span> {selectedRequest.payment_status}
              </p>
              <p>
                <span className="font-semibold">Processed By:</span> {selectedRequest.processed_by || "N/A"}
              </p>
              <p>
                <span className="font-semibold">Requested At:</span>{" "}
                {new Date(selectedRequest.requested_at).toLocaleString()}
              </p>
              {selectedRequest.reason_for_decline && (
                <p className="col-span-2">
                  <span className="font-semibold">Decline Reason:</span> {selectedRequest.reason_for_decline}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => openClearanceModal(selectedRequest)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Approve
              </button>
              <button
                onClick={() => setShowDeclineModal(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CLEARANCE MODAL ================= */}
      {showClearanceModal && selectedRequest && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 animate-fadeIn">
          <div className="bg-white w-1/3 p-6 rounded-xl shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-green-800 mb-4">Issue Clearance</h3>
            <p className="mb-2">
              <strong>Request ID:</strong> {selectedRequest.request_id}
            </p>
            <p className="mb-4">
              <strong>Resident:</strong> {selectedRequest.full_name}
            </p>

            <input
              type="text"
              value={clearanceData.reference_no}
              disabled
              className="w-full border rounded p-2 mb-3"
            />
            <input
              type="date"
              placeholder="Valid Until"
              value={clearanceData.valid_until}
              onChange={(e) => setClearanceData({ ...clearanceData, valid_until: e.target.value })}
              className="w-full border rounded p-2 mb-3"
            />
            <textarea
              placeholder="Remarks"
              value={clearanceData.remarks}
              onChange={(e) => setClearanceData({ ...clearanceData, remarks: e.target.value })}
              className="w-full border rounded p-2 mb-3"
              rows={3}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowClearanceModal(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleApproveConfirm}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Issue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CONFIRM APPROVE MODAL ================= */}
      {showConfirmApprove && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 animate-fadeIn">
          <div className="bg-white w-1/3 p-6 rounded-xl shadow-xl border border-green-400">
            <h3 className="text-lg font-bold text-green-700 mb-4">Confirm Approval</h3>
            <p>Are you sure you want to approve this clearance?</p>
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowConfirmApprove(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleClearanceSubmit}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DECLINE MODAL ================= */}
      {showDeclineModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 animate-fadeIn">
          <div className="bg-white w-1/3 p-6 rounded-xl shadow-xl border border-red-400">
            <h3 className="text-lg font-bold text-red-600 mb-4">Decline Request</h3>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2 mb-4 focus:outline-none focus:ring-2 focus:ring-red-400"
              placeholder="Enter reason for decline"
              rows={4}
            />
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeclineModal(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={handleDeclineSubmit}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CONFIRM DECLINE MODAL ================= */}
      {showConfirmDecline && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 animate-fadeIn">
          <div className="bg-white w-1/3 p-6 rounded-xl shadow-xl border border-red-400">
            <h3 className="text-lg font-bold text-red-600 mb-4">Confirm Decline</h3>
            <p>Are you sure you want to decline this request?</p>
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowConfirmDecline(false)}
                className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={confirmDecline}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUCCESS MODAL ================= */}
      {showSuccessModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 animate-fadeIn">
          <div className="bg-white w-1/3 p-6 rounded-xl shadow-2xl border border-green-400">
            <div className="flex flex-col items-center text-center">
              <svg
                className="w-12 h-12 text-green-600 mb-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <h3 className="text-lg font-bold text-green-700 mb-2">Success</h3>
              <p className="text-gray-700 mb-4 whitespace-pre-line">{successInfo}</p>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= DUPLICATE MODAL ================= */}
      {showDuplicateModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 animate-fadeIn">
          <div className="bg-white w-1/3 p-6 rounded-xl shadow-2xl border border-red-400">
            <h3 className="text-lg font-bold text-red-600 mb-4">Duplicate Clearance Entry</h3>
            <p className="text-gray-700 mb-4">{duplicateInfo}</p>
            <div className="flex justify-end">
              <button
                onClick={() => setShowDuplicateModal(false)}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClearanceRequestList;
