import React, { useEffect, useState } from "react";
import Sidebar from "./Component/Sidebar";
import MainContent from "./Component/LandingPageContent";

import Navbar from "./Component/Navbar";
import { getloginUser } from "./Services/getUser";
import { userModel } from "../Types/userInterface";
import SplashScreen from "./Component/LoadingScreen";
import TagSelectionModal from "./Component/TagSelectionModal";
import { useNavigate, useParams } from "react-router-dom";
import UserLog from "../BackOffice/UserLog";
import { useAuth } from "./Services/AuthContext";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import SelectionScreen from "./Component/SelectionScreen";
import SubCategoryselection from "./Component/SubCategoryselection";
function SubHome() {
  const {user_id,category} = useParams()
  const [isOpen, setIsOpen] = useState(false);
  const [isFixed, setIsFixed] = useState(false);
  const navigate =  useNavigate()
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  const [isModalOpen, setIsModalOpen] = useState(true);
  const closeModal = () => {
    setIsModalOpen(false);
  };
  const { user, loading} = useAuth();
  
  useEffect(() => {
    const handleResize = () => {
      setIsFixed(window.innerHeight >= 110 * window.innerHeight / 100);
    };
    
    // Initial check
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div>
      {loading && <SplashScreen/>}
      {!loading && 
      <>
      {/* {user &&  <TagSelectionModal user={user as userModel} isOpen={isModalOpen} onClose={closeModal} />} */}
      <div className={isFixed ? "fixed top-0 left-0 w-full z-50" : ""}>
            <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
          </div>

      <div className="">
    
      <div className="flex">
       
      <div className={`pt-${isFixed ? "16" : "0"} w-full`}>
      {!user && <SubCategoryselection category={category as string} userid={user_id as string}/> }
       {user?.accountType === 'user' && <><SubCategoryselection category={category as string} userid={user_id as string}/></>}
       {(user?.accountType === 'admin' || user?.accountType === "super_admin") && <> <UserLog/></>}
      </div>
      </div>
      </div>
     </>}
    </div>
  );
}

export default SubHome;
