import{ useState } from "react";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import { userModel } from "../Types/userInterface";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../FrontOffice/Component/Sidebar";
import Register from "./Component/CreateStaff";
import { useAuth } from "../FrontOffice/Services/AuthContext";
import Navbar from "./Component/AdminNavbar";
function CreateStaff() {
  const [isOpen, setIsOpen] = useState(false);
  const {user} = useAuth();
  const navigate = useNavigate();
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };



  return (
    <div>
    
 
        <>
          <Navbar/>
          <div className="flex w ">
            <div
              className={
                isOpen
                  ? "z-20 absolute top-[12rem] md:top-[7rem] lg:top-0 bottom-0 left-0 right-0 lg:z-0 lg:relative "
                  : "hidden"
              }
            >
              <Sidebar isOpen={isOpen} user={user} toggleSidebar={toggleSidebar}/>
            </div>
            <div className="w-full">
              <Register/>
            </div>
          </div>
        </>
   
    </div>
  );
}

export default CreateStaff;
