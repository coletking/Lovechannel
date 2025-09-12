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
import { TimestampDate } from "timestamp-date";

const E_marketAdmindetailsPage: React.FC = () => {
  const { user_id, id } = useParams();
  
  const timestampDate = new TimestampDate();
  const navigate = useNavigate();
  const [content, setContent] = useState<ServiceItem | null
  >(null);
  const [loading, setLoading] = useState(false);

  // Fetch report data
  const getData = async () => {
    try {
      const appealData = await getEmarketByID(id as string);
      setContent(appealData);
    } catch (error: any) {
      toast.error("Failed to fetch report data. Please try again.");
    }
  };

  useEffect(() => {
    getData();
  }, []);




  const handleApproved = async () => {
    setLoading(true);
    try {
      const apiUrl = `${baseURL}v1/emarket/approved-contents/${content?.id}`;

      const response = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      getData()
      toast.info(response.data.message);
    } catch (error: any) {
      toast.error(error.message);
    }
    setLoading(false);
  };

  const handledisApproved = async () => {

    setLoading(true);
    try {
      const apiUrl = `${baseURL}v1/emarket/disapproved-contents/${content?.id}/:${content?.channel_id}`;

      const response = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      getData()
      toast.info(response.data.message);
    } catch (error: any) {
      toast.error(error.message);
    }
    setLoading(false);
  };
  return (
    <div>
      <Navbar />

      <div className="w-full  overflow-y-auto scrollbar-hide">
     
      {content?.isAdminApproved && (
        <div className="p-3 w-full bg-red-600 text-white">
          <p>Are you sure you want to block this content</p>
          <Button
            onClick={() => navigate(-1)}
            text="Back"
            disable={loading}
            isLoading={loading}
            className="bg-black"
          />
          <Button
            onClick={handledisApproved}
            text="Block Service"
            disable={loading}
            isLoading={loading}
            className="ml-5"
          />
        </div>
      )}

      {!content?.isAdminApproved && (
        <div className="p-3 w-full bg-primary-light text-white">
          <p>Please Review this content before approval</p>
          <Button
            onClick={() => navigate(-1)}
            text="Back"
            disable={loading}
            isLoading={loading}
            className="bg-red-600"
          />

          <Button
            onClick={handleApproved}
            text="Approve"
            disable={loading}
            isLoading={loading}
            className="ml-5"
          />
        </div>
      )}
        <div>
         
            <EmarketImfor service={content as ServiceItem} />
        
        </div>

       
      </div>
    </div>
  );
};

export default E_marketAdmindetailsPage;
