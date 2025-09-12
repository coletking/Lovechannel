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
import TagContentHome from "./Component/TagContentHome";
import ViewTagesCOntane from "./Component/ViewTagesCOntane";
import TagGrid from "./Component/TagGrid";
function Trendingcontent() {
  const { tag } = useParams<string>();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  const [isModalOpen, setIsModalOpen] = useState(true);
  const closeModal = () => {
    setIsModalOpen(false);
  };
  const { user, loading } = useAuth();

  return (
    <div>
      {loading && <SplashScreen />}
      {!loading && (
        <>
          {user && (
            <TagSelectionModal
              user={user as userModel}
              isOpen={isModalOpen}
              onClose={closeModal}
            />
          )}
          <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen}/>
          <button
            onClick={toggleSidebar}
            className="p-2 text-[0.9rem] md:text-[1rem] focus:outline-none text-black"
          >
            {isOpen ? (
              <>
                <IoHomeOutline />
              </>
            ) : (
              <>
                <MdMenu />
              </>
            )}
          </button>
          <div className="flex">
            <div>
              <Sidebar
                isOpen={isOpen}
                user={user}
                toggleSidebar={toggleSidebar}
              />
            </div>
            <div className="w-full">
              {/* <div className="">
                <TagGrid />
                <div className="flex-grow px-2 md:px-6 h-[100vh] overflow-y-auto scroll-smooth scrollbar-hide mb-7">
                  <ViewTagesCOntane tags={tag as string}/>
                </div>
              </div> */}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Trendingcontent;
