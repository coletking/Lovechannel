import React, { useEffect, useState } from 'react'
import CreatChannel from '../CreateChanne/CreateChannel'
import Navbar from '../Component/Navbar'
import { useAuth } from '../Services/AuthContext';

function AccountSuspended() {
const [isFixed, setIsFixed] = useState(false);
const [isOpen, setIsOpen] = useState(false);
    const { user } = useAuth();
      useEffect(() => {
    
        const handleResize = () => {
          setIsFixed(window.innerHeight >= (110 * window.innerHeight) / 100);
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

      const toggleSidebar = () => {
        setIsOpen(!isOpen);
      };
  return (
    <div>
       <div className={isFixed ? "fixed top-0 left-0 w-full z-50" : ""}>
        <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
      </div>
      <CreatChannel/>
    </div>
  )
}

export default AccountSuspended