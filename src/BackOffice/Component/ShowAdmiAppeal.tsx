import { useNavigate, useParams } from "react-router-dom";
import { Appeal, channel, ContentDetails } from "../../Types/userInterface";
import { useEffect, useState } from "react";
import { getBlog, getAppealById, getChannal } from "../../FrontOffice/Services/channel";
import { TimestampDate } from "timestamp-date";
import Navbar from "./AdminNavbar";
import BlogCommentSection from "../../FrontOffice/Component/BlogComment";
import Button from "../../utils/Button";
import { toast } from "react-toastify";
import { baseURL } from "../../firebase";
import axios from "axios";
import { getCookies } from "../../FrontOffice/Services/getUser";
import Modal from "../../FrontOffice/Component/Modal";

interface contentPayload {
  ContentData: ContentDetails;
  channel: channel;
}

const ShowAdminApprealcontent: React.FC = () => {
  const { user_id, id } = useParams();
  const [content, setContent] = useState<contentPayload>();
  const [appeal, setAppeal] = useState<Appeal | null>(null);
  const [loading, setLoading] = useState(false);
  const [decisionModal, setDecisionModal] = useState(false); // For modal
  const [selectedDecision, setSelectedDecision] = useState(""); // Track admin decision
  const timestampDate = new TimestampDate();
  const navigate = useNavigate();

  // Fetch content and appeal data
  const getData = async () => {
    const appealData = await getAppealById(id as string, user_id as string); // Assuming this service fetches appeal by ID
    setAppeal(timestampDate.parseTimestampToDate(appealData));
  };

  useEffect(() => {
    getData();
  }, []);

  const handleRoute = () => {
    navigate(`/dashboard/users/${appeal?.userId}/profile`);
  };

  const handleroute = async()=>{
    if(appeal?.isClosed){
      return toast.error("Appeal closed")
    }
    const channel:channel  = await getChannal(user_id as string)
    if(channel.isActive){
      toast.info("Channel is active")
      return
    }

    if(channel.contentLead_type === "Blog"){
      navigate(`/dashboard/${channel.content_Lead}/${channel.id}/blog`)
      return
    }

    if(channel.contentLead_type !== "Blog"){
      navigate(`/dashboard/${channel.id}/${channel.id}/content/${channel.contentLead_type}`)
      return
    }

  }

  const handleDecision = async () => {
    setLoading(true);
    try {
      let apiUrl = `${baseURL}v1/channel/admin/decision`;
      const response = await axios.post(apiUrl, {
        decision: selectedDecision,
        appeal_id:appeal?.id,
        channel_Id:appeal?.channel.id
      }, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });

      toast.success(response.data.message);
      getData();
    } catch (error: any) {
      toast.error(error.message);
    }
    setLoading(false);
    setDecisionModal(false);
  };

  return (
    <div>
      <Navbar />

      <div className="w-full h-[80vh] overflow-y-auto scrollbar-hide">
        {/* Appeal Information */}
        <div className="bg-gray-100 p-4">
          <h2 className="text-lg font-semibold">Appeal Details</h2>
          <p><strong>Subject:</strong> {appeal?.subject}</p>
          <p><strong>Status:</strong> {appeal?.status}</p>
          <p><strong>Appeal Text:</strong> {appeal?.appealText}</p>
          <div className="mt-4">
            {appeal?.imageUrl && (
              <Button text="View Supporting Document" onClick={() => window.open(appeal.imageUrl, "_blank")}/>
            )}
          </div>
        </div>

        {/* Channel Information */}
        <div className="px-4 py-4 cursor-pointer" onClick={handleRoute}>
          <h2>Channel: {appeal?.channel.name}</h2>
          <h2>Subscribers: {appeal?.channel.subscribers}</h2>
        </div>

        {/* Content leading to block */}
        <div className="px-4 py-4">
          <Button text=" View Content that Led to Block" onClick={handleroute}/>
        </div>

        {/* Admin Decision */}
        <div className="px-4 py-4">
          <Button text="Admin Decision" onClick={() => setDecisionModal(true)}/>
        </div>


        {/* Decision Modal */}
       
          <Modal isOpen={decisionModal} title="Admin Decision" onClose={() => setDecisionModal(false)}>
            <div>
              <label>
                <input
                  type="radio"
                  name="decision"
                  value="reopen"
                  onChange={(e) => setSelectedDecision(e.target.value)}
                />
                 Reopen Channel
              </label>
            <br />
              <br />
              <label>
                <input
                  type="radio"
                  name="decision"
                  value="reject"
                  onChange={(e) => setSelectedDecision(e.target.value)}
                /> 
                 Reject Appeal
              </label>
              <br />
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
              <br />
            </div>
            <br />
            <Button onClick={handleDecision} disable={loading} text="Submit Decision" isLoading={loading}/>
          </Modal>
    
      </div>
    </div>
  );
};

export default ShowAdminApprealcontent;
