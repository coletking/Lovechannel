import React, { useEffect, useState } from "react";
import Sidebar from "./Component/Sidebar";
import MainContent from "./Component/LandingPageContent";
import Navbar from "./Component/Navbar";
import { getloginUser } from "./Services/getUser";
import { userModel } from "../Types/userInterface";
import SplashScreen from "./Component/LoadingScreen";
import TagSelectionModal from "./Component/TagSelectionModal";
import { useNavigate } from "react-router-dom";
import UserLog from "../BackOffice/UserLog";
import { useAuth } from "./Services/AuthContext";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import SelectionScreen from "./Component/SelectionScreen";

function HomePage() {
  const [isOpen, setIsOpen] = useState(false);
  const [isFixed, setIsFixed] = useState(false);
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { user, loading } = useAuth();

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // Monitor screen height to decide when to fix the Navbar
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

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div>
      {loading && <SplashScreen />}
      {!loading && (
        <>
          {user && !user.istagSelected && (
            <TagSelectionModal
              user={user as userModel}
              isOpen={isModalOpen}
              onClose={closeModal}
            />
          )}

          {/* Navbar Wrapper */}
          <div className={isFixed ? "fixed top-0 left-0 w-full z-50" : ""}>
            <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
          </div>

          {/* Content Wrapper */}
          <div className={`pt-${isFixed ? "16" : "0"}`}>
            <div className="flex">
              <div className="w-full overflow-hidden overflow-y-auto">
                {!user && <SelectionScreen />}
                {user?.accountType === "user" && <SelectionScreen />}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default HomePage;
