import{ useEffect, useState } from "react";
import AllTags from "./Component/AllTags";
import { useAuth } from "../FrontOffice/Services/AuthContext";
import Navbar from "./Component/AdminNavbar";

function TagsMain() {
  const {user} = useAuth()
  const [isOpen, setIsOpen] = useState(false);
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  


  return (
    <div>
        <>
        <Navbar/>
  
          <div className="flex w ">
        
            <div className="w-full">
              <AllTags/>
            </div>
          </div>
        </>
   
    </div>
  );
}

export default TagsMain;
