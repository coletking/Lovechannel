import React, { useEffect, useState } from 'react';
import { FaEye, FaThumbsUp } from 'react-icons/fa'; // Removed unused icons
import { Link } from 'react-router-dom';
import { useAuth } from '../Services/AuthContext';
import { ContentDetails } from '../../Types/userInterface';
import axios from 'axios';
import { baseURL } from '../../firebase';
import { getCookies } from '../Services/getUser';
import { subscribersformatNumber } from '../Services/channel';

// Function to convert HTML content to plain text
const stripHtml = (html: string) => {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = html;
  return tempDiv.textContent || tempDiv.innerText || "";
};

interface BlogCardProps {
  data: ContentDetails;
}

const BlogCard: React.FC<BlogCardProps> = ({ data }) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState();
  useEffect(() => {
    getLikeCount()
  }, [])
  

  const getLikeCount = async () => {
    try {
      const response = await axios.get(
        `${baseURL}v1/blog/likes/${data.id}?user_id=${user?.id}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );

      const {likes} = response.data;
      setIsLiked(likes.length);
  
      // Optionally, you might also want to use isLiked and isDisliked
    } catch (error) {
      console.error("Error fetching like and dislike counts:", error);
    }
  };

  return (
    <div className="max-w-sm rounded overflow-hidden shadow-lg bg-white">
      <img className="w-full h-48 object-cover" src={data.image[0]} alt={data.title} />
      <div className="px-2 py-4">
        <div className="font-bold text-xl mb-2">{data.title}</div>
        <p className="text-gray-700 text-base">
          {stripHtml(data.content).length > 200
            ? stripHtml(data.content).substring(0, 200) + '...'
            : stripHtml(data.content)}
        </p>
        <Link
          to={`/post/content/${user?.id}/${data.id}`}
          className="text-indigo-500 hover:text-indigo-700 mt-2 inline-block"
        >
          Read More
        </Link>
      </div>

      {/* Icons Section */}
      <div className="px-6 pt-4 pb-2 flex justify-center space-x-6 text-gray-700">
        {/* Views */}
        <div className="flex items-center">
          <FaEye className="w-5 h-5 mr-1" />
          {data.views ? subscribersformatNumber(data.views) : 0}
        </div>

        {/* Likes */}
        <div className="flex items-center">
          <FaThumbsUp className="w-5 h-5 mr-1" />
          {isLiked ? subscribersformatNumber(isLiked) : 0}
        </div>
      </div>
    </div>
  );
};

export default BlogCard;
