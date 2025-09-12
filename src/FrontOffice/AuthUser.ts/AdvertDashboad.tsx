import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  formatNumber,
  getChannal,
} from "../Services/channel";
import {
  subscribers,
  userModel,
} from "../../Types/userInterface";
import Navbar from "../Component/Navbar";
import { useAuth } from "../Services/AuthContext";
import LoadingSkeleton from "../Component/LoadingSkeleton";
import Button from "../../utils/Button";
import TermsModal from "./TermsMoadl";
import AdvertHistrory from "../Component/AdvertHistrory";


interface userid {
  userid:userModel
}

const DashboardAdvert: React.FC<userid> = ({userid}) => {
  const { user_id } = useParams();
  const [content, setContent] = useState<subscribers[]>();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal visibility



  const getData = async () => {
    const channel = await getChannal(userid.id as string);
    setContent(channel.subscribers);
  };

  useEffect(() => {
    getData();
  }, []);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleCreateAds = () => {
    setIsModalOpen(true); // Open the modal when the button is clicked
  };

  const handleCloseModal = () => {
    setIsModalOpen(false); // Close the modal
  };

  return (
    <div>
     
      {!content && (
        <>
          <LoadingSkeleton />
        </>
      )}

      <div className="p-4">
        <div className="my-4">
          <Button text="Create New Ads" onClick={handleCreateAds} />
        </div>

        <div className="">
          <AdvertHistrory/>
        </div>
      </div>

      {/* Show the terms and conditions modal */}
      <TermsModal isOpen={isModalOpen} onClose={handleCloseModal} />
    </div>
  );
};

export default DashboardAdvert;
