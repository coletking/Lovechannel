import React from 'react';
import { userModel } from '../../Types/userInterface';

interface UserProps {
  userdata: userModel
}

const UserAvatar: React.FC<UserProps> = ({ userdata }) => {

  return (
    <>
      {userdata && userdata.image ? (
        <img
          src={userdata.image}
          alt="User"
          className="w-8 h-8 md:w-12 md:h-12 rounded-full border border-gray-300 cursor-pointer"
          title="Hover for options"
        />
      ) : (
        <div className="w-8 h-8 md:w-12 md:h-12 rounded-full border text-[1rem] md:text-[1.5rem] uppercase font-extrabold border-gray-300 bg-primary flex items-center justify-center text-white cursor-pointer">
          {userdata &&
            `${userdata.first_name.charAt(0)}${userdata.last_name.slice(-1)}`}
        </div>
      )}
    </>
  );
};

export default UserAvatar;
