import React, { useState } from "react";

import { useAuth } from "../Services/AuthContext";
import Navbar from "../Component/Navbar";

import { useNavigate } from "react-router-dom";
import CreateE_market_product from "../Component/CreateE_market_product";
import { userModel } from "../../Types/userInterface";
const SelectUploadType: React.FC = () => {
  const { user, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();


  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  return (
    <div>
      {!loading && (
        <>
         <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen}/>

          <div className="flex w-full  ">
            <CreateE_market_product user={user as userModel}/>
          </div>
        </>
      )}
    </div>
  );
};

export default SelectUploadType;
