import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

import { TimestampDate } from "timestamp-date";
import { baseURL } from "../../firebase";
import { getCookies } from "../../FrontOffice/Services/getUser";
import Navbar from "./AdminNavbar";
import Button from "../../utils/Button";
import Modal from "../../FrontOffice/Component/Modal";

// Advert interface based on your data structure
interface Advert {
  id: string;
  title: string;
  description: string;
  advertCategory: string;
  content: string[];
  fileType: "image" | "video";
  customer: string;
  days: number;
  startDate: string;
  endDate: string;
  status: "In-Review" | "Approved" | "Declined";
  isClosed: boolean;
  loveCoin: number;
  nairaAmount: number;
  usd_amount: number;
  user_id: string;
  provider: string;
  type: string;
  created: any;
  approvedAt:any
declinedAt:string
declineReason:string
declineFullName:string
approvalFullName:string
}

const AdvertManagementPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [advert, setAdvert] = useState<Advert | null>(null);
  const [loading, setLoading] = useState(false);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  // Fetch advert data
  const getAdvertData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${baseURL}v1/admin/advert/${id}`, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      
      if (response.data.status) {
        setAdvert(response.data.advert);
      } else {
        toast.error("Failed to fetch advert data");
      }
    } catch (error: any) {
      toast.error("Failed to fetch advert data. Please try again.");
      console.error("Error fetching advert:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      getAdvertData();
    }
  }, [id]);

  const handleApprove = async () => {
    if (!advert) return;
    
    setLoading(true);
    try {
      const response = await axios.post(
        `${baseURL}v1/admin/advert/${advert.id}/approve`,
        {},
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      
      if (response.data.status) {
        toast.success(response.data.message);
        getAdvertData(); // Refresh data
      } else {
        toast.error(response.data.error || "Failed to approve advert");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to approve advert");
    } finally {
      setLoading(false);
    }
  };

  const handleDecline = async () => {
    if (!advert) return;
    
    setLoading(true);
    try {
      const response = await axios.post(
        `${baseURL}v1/admin/advert/${advert.id}/decline`,
        { reason: declineReason },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      
      if (response.data.status) {
        toast.success(response.data.message);
        setShowDeclineModal(false);
        setDeclineReason("");
        getAdvertData(); // Refresh data
      } else {
        toast.error(response.data.error || "Failed to decline advert");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to decline advert");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Approved": return "text-green-600 bg-green-100";
      case "Declined": return "text-red-600 bg-red-100";
      case "In-Review": return "text-yellow-600 bg-yellow-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  if (loading && !advert) {
    return (
      <div>
        <Navbar />
        <div className="flex justify-center items-center h-64">
          <div className="text-lg">Loading advert data...</div>
        </div>
      </div>
    );
  }

  if (!advert) {
    return (
      <div>
        <Navbar />
        <div className="p-4">
          <div className="text-center text-red-600">
            Advert not found or failed to load.
          </div>
          <Button
            onClick={() => navigate(-1)}
            text="Go Back"
            className="mt-4"
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      
      <div className="w-full overflow-y-auto scrollbar-hide">
        <button className="m-3 underline" onClick={()=>navigate(-1)}>Back</button>
        {/* Status and Action Bar */}
        {advert.status === "In-Review" && (
          <div className="p-4 w-full bg-yellow-50 border-b border-yellow-200">
            <p className="text-yellow-800 mb-3">
              Please review this advert before making a decision
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={() => navigate(-1)}
                text="Back"
                disable={loading}
                className="bg-gray-600 hover:bg-gray-700"
              />
              <Button
                onClick={handleApprove}
                text="Approve Advert"
                disable={loading}
                isLoading={loading}
                className="bg-green-600 hover:bg-green-700"
              />
              <Button
                onClick={() => setShowDeclineModal(true)}
                text="Decline Advert"
                disable={loading}
                className="bg-red-600 hover:bg-red-700"
              />
            </div>
          </div>
        )}

  {advert.status === "Approved" && (
  <div className="bg-green-50 p-4 rounded-lg mt-6">
    <h3 className="font-semibold text-green-900">Approval Information</h3>
    <p className="text-green-700">
      Approved by: {advert.approvalFullName}
    </p>
    <p className="text-green-700">
      On: {advert.approvedAt ? new Date(advert.approvedAt).toLocaleString() : "N/A"}
    </p>
  </div>
)}

{advert.status === "Declined" && (
  <div className="bg-red-50 p-4 rounded-lg mt-6">
    <h3 className="font-semibold text-red-900">Decline Information</h3>
    <p className="text-red-700">
      Declined by: {advert.declineFullName}
    </p>
    <p className="text-red-700">
      On: {advert.declinedAt ? new Date(advert.declinedAt).toLocaleString() : "N/A"}
    </p>
    <p className="text-red-700">
      Reason: {advert.declineReason}
    </p>
  </div>
)}
        {/* Advert Details */}
        <div className="p-6 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-gray-50 px-6 py-4 border-b">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{advert.title}</h1>
                  <p className="text-gray-600 mt-1">Customer: {advert.customer}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(advert.status)}`}>
                  {advert.status}
                </span>
              </div>
            </div>

            {/* Content Display */}
            <div className="p-6">
              {advert.fileType === "image" && advert.content.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Advert Content (Images)</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {advert.content.map((url, index) => (
                      <div key={index} className="relative">
                        <img
                          src={url}
                          alt={`Advert content ${index + 1}`}
                          className="w-full h-[70vh] object-cover rounded-lg border"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/placeholder-image.png";
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {advert.fileType === "video" && advert.content.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Advert Content (Videos)</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {advert.content.map((url, index) => (
                      <div key={index} className="relative">
                        <video
                          controls
                          className="w-full h-[70vh] rounded-lg border"
                          poster="/video-placeholder.png"
                        >
                          <source src={url} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{advert.description}</p>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900">Category</h4>
                  <p className="text-blue-700">{advert.advertCategory}</p>
                </div>

                
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900">Duration</h4>
                  <p className="text-green-700">{advert.days} days</p>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900">File Type</h4>
                  <p className="text-purple-700 capitalize">{advert.fileType}</p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-yellow-900">Start Date</h4>
                  <p className="text-yellow-700">{formatDate(advert.startDate)}</p>
                </div>
                
                <div className="bg-red-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-red-900">End Date</h4>
                  <p className="text-red-700">{formatDate(advert.endDate)}</p>
                </div>
                
                <div className="bg-indigo-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-indigo-900">Status</h4>
                  <p className="text-indigo-700">{advert.isClosed ? 'Closed' : 'Open'}</p>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="text-lg font-semibold mb-3">Payment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Naira Amount</p>
                    <p className="text-lg font-semibold">₦{advert.nairaAmount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Love Coin</p>
                    <p className="text-lg font-semibold">{advert.loveCoin.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">USD Amount</p>
                    <p className="text-lg font-semibold">${advert.usd_amount}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Decline Modal */}
      {showDeclineModal && (
        <Modal title="Decline Advert" isOpen={showDeclineModal} onClose={() => setShowDeclineModal(false)}>
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4">Decline Advert</h2>
            <p className="text-gray-600 mb-4">
              Please provide a reason for declining this advert:
            </p>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg resize-none h-32"
              placeholder="Enter reason for declining..."
            />
            <div className="flex justify-end gap-3 mt-4">
              <Button
                onClick={() => setShowDeclineModal(false)}
                text="Cancel"
                disable={loading}
                className="bg-gray-500 hover:bg-gray-600"
              />
              <Button
                onClick={handleDecline}
                text="Decline Advert"
                disable={loading}
                isLoading={loading}
                className="bg-red-600 hover:bg-red-700"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdvertManagementPage;