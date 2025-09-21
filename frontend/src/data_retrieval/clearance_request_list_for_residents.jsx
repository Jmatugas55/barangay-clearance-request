import React, { useEffect, useState } from "react";
import axios from "axios";

const ClearanceRequestListForResidents = () => {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);

    const fetchRequests = async () => {
    try {
        const token = localStorage.getItem("token"); // resident's token
        const res = await axios.get("http://localhost:5000/api/clearance-requests-for-user", {
            headers: { Authorization: `Bearer ${token}` },
       });
        setRequests(res.data);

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




  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-green-800">Clearance Requests</h2>

      <table className="w-full border-collapse text-gray-700">
        <thead>
          <tr className="bg-green-100 text-green-800 text-left">
            {[ "Resident", "Document Type", "Purpose", "Status", "Payment", "Date"].map((th) => (
              <th key={th} className="p-3 border-b">{th}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {requests.length > 0 ? (
            requests.map((req) => (
              <tr key={req.request_id} className="hover:bg-green-50">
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
                <td className="p-3 border-b">{new Date(req.requested_at).toLocaleDateString()}</td>
             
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
    </div>
    
  );
};

export default ClearanceRequestListForResidents;
