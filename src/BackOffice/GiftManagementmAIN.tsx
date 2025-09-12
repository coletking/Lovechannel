import{ useEffect, useState } from "react";
import { userModel } from "../Types/userInterface";

import { useAuth } from "../FrontOffice/Services/AuthContext";
import GfitManagemernt from "./GfitManagemernt";
import Navbar from "./Component/AdminNavbar";

function GiftManagementmAIN() {
  const {user} = useAuth()
  const [isOpen, setIsOpen] = useState(false);
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  const [loginUser, setLoginUser] = useState<userModel>()


  useEffect(() => {
  
  }, [])
  


  return (
    <div>
        <>
        <Navbar/>
  
          <div className="flex w ">
    
            <div className="w-full">
              <GfitManagemernt/>
            </div>
          </div>
        </>
   
    </div>
  );
}

export default GiftManagementmAIN;
