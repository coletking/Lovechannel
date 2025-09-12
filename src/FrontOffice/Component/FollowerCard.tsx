// src/components/FollowerCard.tsx
import moment from "moment";
import React from "react";
import { useNavigate } from "react-router-dom";

type FollowerCardProps = {
  channelName: string;
  profileImage: string;
  isFollowed: boolean;
  channel_Id: string;
  createdAt: any;
};

const FollowerCard: React.FC<FollowerCardProps> = ({
  channelName,
  profileImage,
  isFollowed,
  channel_Id,
  createdAt,
}) => {
  const navigate = useNavigate();

  const handleRoute = () => {
    navigate(`/main/channel/${channel_Id}/main`);
  };

  return (
    <div className="flex items-center justify-between bg-purple-50 rounded-xl p-4 w-full max-w-sm shadow-md relative">
      <img
        src={profileImage}
        alt={channelName}
        className="w-12 h-12 rounded-full object-cover"
      />
      <div className="ml-4 flex-1">
        <h3 className="text-lg font-semibold">{channelName}</h3>

        <div className="flex items-center mt-2 justify-between">
          <button
            className={`flex items-center bg-blue-600 text-white text-[0.7rem] md:text-[1rem] px-3 py-1 rounded-lg ${
              isFollowed ? "" : "bg-opacity-50"
            }`}
          >
            <span className="mr-2">👍</span>
            {isFollowed ? "Followed" : "Follow"}
          </button>

          <div className="text-[0.7rem] md:text-[1rem]">
            {createdAt ? moment(createdAt).fromNow() : ""}
          </div>
        </div>
      </div>
      <div
        className="absolute top-2 right-2 cursor-pointer"
        onClick={handleRoute}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="w-5 h-5 text-gray-400"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 12c2.25-7.5 15.75-7.5 18 0-2.25 7.5-15.75 7.5-18 0z"
          />
        </svg>
      </div>
    </div>
  );
};

export default FollowerCard;
