import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

import {
  Appeal,
  channel,
  ContentDetails,
  reportData,
  ServiceItem,
  VideoData,
} from "../Types/userInterface";

import {
  getBlog,
  getChannal,
  getContentByID,
  getEmarketByID,
  getReportByID,
} from "../FrontOffice/Services/channel";

import { baseURL } from "../firebase";
import { getCookies } from "../FrontOffice/Services/getUser";

import Navbar from "./Component/AdminNavbar";
import Button from "../utils/Button";
import Modal from "../FrontOffice/Component/Modal";
import EmarketImfor from "./Component/EmarketImfor";
import BlogReportContent from "./Component/BlogReportContent";
import ContentVVideo from "./Component/ContentReportView";

const ReportDecision: React.FC = () => {
  const { user_id, id } = useParams();
  const navigate = useNavigate();

  const [appeal, setAppeal] = useState<reportData | null>(null);
  const [channel, setChannel] = useState<channel | null>(null);
  const [content, setContent] = useState<
    ServiceItem | ContentDetails | VideoData | null
  >(null);
  const [decisionModal, setDecisionModal] = useState(false);
  const [selectedDecision, setSelectedDecision] = useState("");
  const [loading, setLoading] = useState(false);
  const [count, setcount] = useState<number>(0);

  // Fetch report data
  const getData = async () => {
    try {
      const appealData = await getReportByID(id as string, user_id as string);
      setAppeal(appealData.report || null);
      setChannel(appealData.channel || null);
      setcount(appealData.reportCount)
    } catch (error: any) {
      toast.error("Failed to fetch report data. Please try again.");
    }
  };

  useEffect(() => {
    getData();
  }, []);

  const handleRoute = () => {
    if (appeal?.userId) {
      navigate(`/dashboard/users/${appeal.userId}/profile`);
    } else {
      toast.error("User profile not found.");
    }
  };

  const handleroute = async () => {
    if (appeal?.isClosed) {
      toast.error("Appeal is closed.");
      return;
    }

    try {
      if (appeal?.type === "e-market") {
        const emarket = await getEmarketByID(appeal.content_id);
        setContent(emarket as ServiceItem);
      } else if (appeal?.type === "content") {
        const contentData = await getContentByID(appeal.content_id);
        setContent(contentData as VideoData);
      } else if (appeal?.type === "blog") {
        const blogData = await getBlog(appeal.content_id, appeal.userId);
        setContent(blogData.ContentData as ContentDetails);
      }
    } catch (error: any) {
      toast.error("Failed to fetch content. Please try again.");
    }
  };

  const handleDecision = async () => {
    if (!selectedDecision) {
      toast.error("Please select a decision.");
      return;
    }

    setLoading(true);
    try {
      const apiUrl = `${baseURL}v1/channel/report/decision`;
      const response = await axios.post(
        apiUrl,
        {
          decision: selectedDecision,
          appeal_id: appeal?.id,
          channel_Id:appeal?.userId
        },
        {
          headers: { 
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );

      toast.success(response.data.message);
      getData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit decision.");
    } finally {
      setLoading(false);
      setDecisionModal(false);
    }
  };

  return (
    <div>
      <Navbar />

      <div className="w-full h-[80vh] overflow-y-auto scrollbar-hide">
        {/* Appeal Information */}
        <div className="bg-gray-100 p-4">
          <h2 className="text-lg font-semibold">Report Details</h2>
          <p>
            <strong>Status:</strong> {appeal?.status || "N/A"}
          </p>
          <p>
            <strong>Report Message:</strong> {appeal?.newMessage || "N/A"}
          </p>
          <p>
            <strong>Channel Name:</strong> {channel?.name || "N/A"}
          </p>
          <p>
            <strong>This content have </strong> {count + ` report already, Please be advise`|| "N/A"} 
          </p>
        </div>

        {/* Content leading to block */}
        <div className="px-4 py-4">
          <Button text="Click View Content" onClick={handleroute} />
        </div>

        {/* Admin Decision */}
        <div className="px-4 py-4">
          <Button text="Admin Decision" onClick={() => setDecisionModal(true)} />
        </div>

        {/* Content Display */}
        <div>
          {content && appeal?.type === "e-market" && (
            <EmarketImfor service={content as ServiceItem} />
          )}
          { content && appeal?.type === "blog" && (
            <BlogReportContent  content={content as ContentDetails} />
          )}
          {content && appeal?.type === "content" && (
            <ContentVVideo content={content as VideoData} />
          )}
        </div>

        {/* Decision Modal */}
        <Modal
          isOpen={decisionModal}
          title="Admin Decision"
          onClose={() => setDecisionModal(false)}
        >
          <div>
           <label>
              <input
                type="radio"
                name="decision"
                value="Block"
                onChange={(e) => setSelectedDecision(e.target.value)}
              />
              Block Channel
            </label>
            <br />
            <label>
              <input
                type="radio"
                name="decision"
                value="reject"
                onChange={(e) => setSelectedDecision(e.target.value)}
              />
              Reject Report
            </label>
            <br />
            <label>
              <input
                type="radio"
                name="decision"
                value="request_verification"
                onChange={(e) => setSelectedDecision(e.target.value)}
              />
              Request Verification
            </label>
          </div>
          <Button
            onClick={handleDecision}
            disable={loading}
            text="Submit Decision"
            isLoading={loading}
          />
        </Modal>
      </div>
    </div>
  );
};

export default ReportDecision;
