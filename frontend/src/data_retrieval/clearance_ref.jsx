import React, { useEffect, useState } from "react";
import axios from "axios";

const ClearanceGenerated = () => {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [clearance, setClearance] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showClearanceModal, setShowClearanceModal] = useState(false);
  const token = localStorage.getItem("token");
  const API = "http://localhost:5000/api";

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    const res = await axios.get(`${API}/clearance-requests`, { headers: { Authorization: `Bearer ${token}` } });
    setRequests(res.data);
  };

  const updateRequestStatus = async (requestId, status, reason) => {
    await axios.put(`${API}/clearance-requests/${requestId}/status`, { status, reason_for_decline: reason }, { headers: { Authorization: `Bearer ${token}` } });
    fetchRequests();
    setShowRequestModal(false);
    if (status === "Approved") fetchClearance(requestId);
  };

  const fetchClearance = async (requestId) => {
    const res = await axios.get(`${API}/clearances/${requestId}`, { headers: { Authorization: `Bearer ${token}` } });
    setClearance(res.data);
    setShowClearanceModal(true);
  };

  const updateClearance = async () => {
    await axios.put(`${API}/clearances/${clearance.clearance_id}`, clearance, { headers: { Authorization: `Bearer ${token}` } });
    alert("Clearance updated successfully");
    setShowClearanceModal(false);
    fetchRequests();
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-green-800">Clearance Requests</h2>

      <table className="w-full text-gray-700 border-collapse">
        <thead>
          <tr className="bg-green-100 text-green-800">
            {["ID", "Resident", "Document", "Purpose", "Status", "Payment", "Processed By", "Date", "Actions"].map(th => <th key={th} className="p-2">{th}</th>)}
          </tr>
        </thead>
        <tbody>
          {requests.map(req => (
            <tr key={req.request_id} className="hover:bg-green-50">
              <td className="p-2">{req.request_id}</td>
              <td className="p-2">{req.full_name}</td>
              <td className="p-2">{req.document_type}</td>
              <td className="p-2">{req.purpose}</td>
              <td className="p-2">{req.status}</td>
              <td className="p-2">{req.payment_status}</td>
              <td className="p-2">{req.processed_by || "N/A"}</td>
              <td className="p-2">{new Date(req.requested_at).toLocaleDateString()}</td>
              <td className="p-2">
                <button onClick={() => { setSelectedRequest(req); setShowRequestModal(true); }} className="px-2 py-1 bg-blue-500 text-white rounded">View</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Request Modal */}
      {showRequestModal && selectedRequest && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-2xl w-2/5">
            <h3 className="text-lg font-bold text-green-800 mb-4">Request Details</h3>
            <p><strong>ID:</strong> {selectedRequest.request_id}</p>
            <p><strong>Resident:</strong> {selectedRequest.full_name}</p>
            <p><strong>Document:</strong> {selectedRequest.document_type}</p>
            <p><strong>Purpose:</strong> {selectedRequest.purpose}</p>
            <p><strong>Status:</strong> {selectedRequest.status}</p>

            <div className="mt-4 flex gap-2 justify-end">
              <button onClick={() => updateRequestStatus(selectedRequest.request_id, "Approved")} className="px-3 py-1 bg-green-600 text-white rounded">Approve</button>
              <button onClick={() => {
                const reason = prompt("Reason for decline:");
                if (!reason) return;
                updateRequestStatus(selectedRequest.request_id, "Declined", reason);
              }} className="px-3 py-1 bg-red-600 text-white rounded">Decline</button>
              {selectedRequest.status === "Approved" && <button onClick={() => fetchClearance(selectedRequest.request_id)} className="px-3 py-1 bg-blue-600 text-white rounded">View Clearance</button>}
            </div>
          </div>
        </div>
      )}

      {/* Clearance Modal */}
      {showClearanceModal && clearance && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-2xl w-2/5">
            <h3 className="text-lg font-bold text-green-800 mb-4">Clearance Details</h3>
            <input className="w-full border p-1 mb-2" value={clearance.reference_no} onChange={e => setClearance({...clearance, reference_no: e.target.value})} />
            <input type="date" className="w-full border p-1 mb-2" value={clearance.valid_until?.split("T")[0] || ""} onChange={e => setClearance({...clearance, valid_until: e.target.value})} />
            <textarea className="w-full border p-1 mb-2" value={clearance.remarks || ""} onChange={e => setClearance({...clearance, remarks: e.target.value})} />
            <p><strong>Issued By:</strong> {clearance.issued_by_name}</p>

            <div className="mt-4 flex justify-end gap-2">
              <button onClick={updateClearance} className="px-3 py-1 bg-green-600 text-white rounded">Save</button>
              <button onClick={() => setShowClearanceModal(false)} className="px-3 py-1 bg-gray-400 text-white rounded">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClearanceGenerated;
