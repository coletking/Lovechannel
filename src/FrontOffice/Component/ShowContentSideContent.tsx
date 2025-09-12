import React from 'react';
import { FaClock, FaEye } from 'react-icons/fa';

interface VideoItemProps {
  thumbnail: string;
  title: string;
  timeAgo: string;
  views: number;
}

const ShowContentSideContent: React.FC<VideoItemProps> = ({ thumbnail, title, timeAgo, views }) => {
  return (
    <div className="flex items-start flex-wrap p-4 border-b border-gray-200">
      <img src={thumbnail} alt={title} className="w-full h-20 object-cover rounded-lg" />
      <div className="ml-4 flex-1">
        <h3 className="font-semibold text-lg mb-3">{title}</h3>
        <div className="flex items-center text-gray-500 text-sm mt-1 mb-2">
          <span className="flex items-center mr-4">
            <FaClock className="w-4 h-4 mr-1" />
            {timeAgo}
          </span>
        </div>
        <div className="flex items-center text-gray-500 text-sm mt-1">
          <span className="flex items-center">
            <FaEye className="w-4 h-4 mr-1" />
            {views}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ShowContentSideContent;
