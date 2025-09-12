import React, { useState } from 'react';
import { FaBell } from 'react-icons/fa';
import UserAvatar from '../../FrontOffice/Component/UserAvater';
import { useAuth } from '../../FrontOffice/Services/AuthContext';
import { userModel } from '../../Types/userInterface';
import { Link } from 'react-router-dom';

const Navbar: React.FC = () => {
  const [notifications, setNotifications] = useState<string[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const {user, logout} =  useAuth()

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };


  return (
    <nav className="bg-gray-800 text-white p-4 flex justify-between items-center">
      {/* Logo Section */}
      <div className="text-2xl font-bold">
        <Link to={`/admin/dashboard/${user?.id}/`}>Admin Panel</Link>
      </div>

      {/* Right Section: Notification Icon, Profile, and Logout */}
      <div className="flex items-center space-x-6">
        {/* Notification Icon with Badge */}
        <div className="relative">
          <button onClick={toggleDropdown} className="focus:outline-none relative">
            <FaBell className="text-2xl" />
            {notifications.length > 0 && (
              <span className="absolute top-0 right-0 rounded-full bg-red-600 text-white text-xs px-1.5 py-0.5">
                {notifications.length}
              </span>
            )}
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white text-black rounded-lg shadow-lg">
              <div className="p-3">
                {notifications.length > 0 ? (
                  notifications.map((notification, index) => (
                    <div key={index} className="p-2 border-b last:border-none">
                      {notification}
                    </div>
                  ))
                ) : (
                  <div className="p-2 text-center">No notifications</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Image */}
        <div className="relative">
          <UserAvatar userdata={user as userModel}/>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
