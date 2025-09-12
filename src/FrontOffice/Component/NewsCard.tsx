import React from 'react';
import { useAuth } from '../Services/AuthContext';
import { useNavigate } from 'react-router-dom';

type CardProps = {
  title: string;
  timeAgo: string;
  imageSrc: string;
  id:string
};

const NewsCard: React.FC<CardProps> = ({ title, timeAgo, imageSrc, id}) => {
  const {user} = useAuth()
  const navigate = useNavigate()
  return (
    <div className="flex  border-b border-gray-300 pb-2 mb-2" onClick={()=>navigate(`/post/content/${user?.id}/${id}`)}>
      <img
        src={imageSrc}
        alt="news-thumbnail"
        className="w-[150px] h-[150px]  mr-4 object-cover"
      />
      <div className="flex-1">
        <h3 className="text-blue-700 font-bold text-md mb-1">{title}</h3>
        <div className="flex items-center text-sm text-gray-500">
          <svg
            className="w-4 h-4 mr-1 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 8v4l3 3m6-9a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <span>{timeAgo}</span>
        </div>
      </div>
    </div>
  );
};

export default NewsCard;
