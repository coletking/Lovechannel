import{ useEffect, useState } from "react";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import { userModel } from "../Types/userInterface";
import Sidebar from "../FrontOffice/Component/Sidebar";
import Register from "./Component/CreateStaff";
import AllCategory from "./Component/AllCategory";
import { getloginUser } from "../FrontOffice/Services/getUser";
import { useAuth } from "../FrontOffice/Services/AuthContext";
import Navbar from "./Component/AdminNavbar";

function CategioryMain() {
  const [isOpen, setIsOpen] = useState(false);
  const {user} = useAuth()
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  const [loginUser, setLoginUser] = useState<userModel>()

  const getUser = async()=>{
    const logingUser  =  await getloginUser()
    setLoginUser(logingUser as userModel)
  }

  useEffect(() => {
    getUser()
  }, [])
  

  return (
    <div>
        <>
        <Navbar/>
    
          <div className="flex mt-2 ">
      
            <div className="w-full">
              <AllCategory/>
            </div>
          </div>
        </>
   
    </div>
  );
}

export default CategioryMain;
