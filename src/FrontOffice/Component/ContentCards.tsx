import React, { useState } from "react";
import { VideoData } from "../../Types/userInterface";
import {
  MdAccessTime,
  MdOutlineRemoveRedEye,
  MdMoreVert,
} from "react-icons/md";
import PerformaceModal from "./PerformaceModal";
import { getCookies } from "../Services/getUser";
import { baseURL } from "../../firebase";
import axios from "axios";
import { connect } from "net";
import { toast } from "react-toastify";
import moment from "moment";
import { subscribersformatNumber } from "../Services/channel";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Services/AuthContext";
import Button from "../../utils/Button";

interface ContentCardsProps {
  data: VideoData[];
  handleContent?: (content: VideoData) => void;
  showEditContent?: boolean;
  getData?:()=>void
}

const ContentCards: React.FC<ContentCardsProps> = ({
  data,
  handleContent,
  showEditContent,
  getData
}) => {
  const [dropdownIndex, setDropdownIndex] = useState<number | null>(null);
  const [openPerformace, setOpenPerformace] = useState(false);
  const [selectedContent, setSelectedContent] = useState<VideoData | null>(
    null
  );
 const navigate = useNavigate()
  const [loading, setloading] = useState(false)
  const {user} =  useAuth()

  const handleCardClick = (content: VideoData) => {
  
    setSelectedContent(content);
    if (handleContent) {
      handleContent(content);
    }

    navigate(
      `/channel/${user?.id}/${content.id}/${content.selectedCategory}/${content.type}`
    );
  };

  const toggleDropdown = (index: number) => {
    setDropdownIndex(dropdownIndex === index ? null : index);
  };

  const handlePerformanceClick = (content: VideoData) => {
    setSelectedContent(content);
    setOpenPerformace(true);
  };

  const handleClose = () => {
    setOpenPerformace(false);
  };

  const handleDelete = async (content:VideoData) => {
    setloading(false)
    const token = getCookies(); // Assuming getCookies is a function that returns the token
    const apiUrl = `${baseURL}v1/channel/delete`;
    
    const response = await axios.post(
      apiUrl,
      {
        content:content,
      }, // Payload
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (getData) {
      getData();
    }
    
    toast.info(response.data.message)
    setloading(false)

  };


console.log(data)
  return (
    <div className="w-full">
      {selectedContent && openPerformace && selectedContent.userid === user?.id && (
        <PerformaceModal
          isOpen={openPerformace}
          onClose={handleClose}
          content={selectedContent}
        />
      )}

  <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 nestHub:grid-cols-3 3xl:lg:grid-cols-5 gap-4">
        {data && data.map((content, index) => (
          <div
            key={index}
            className="bg-white shadow-md rounded-lg overflow-hidden group relative cursor-pointer"
          >
            {!loading && showEditContent && content.userid === user?.id && (
              <div className="absolute top-1 right-2 z-10">
                <button
                  className="text-gray-700 hover:text-gray-900 focus:outline-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleDropdown(index);
                  }}
                >
                  <MdMoreVert size={24} />
                </button>
                {dropdownIndex === index && (
                  <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md">
                    <button
                      onClick={() => handlePerformanceClick(content)}
                      className="block px-4 py-2 text-start text-gray-800 w-full hover:bg-slate-100 hover:rounded-md"
                    >
                      Performance
                    </button>
                    <button
                      onClick={() => handlePerformanceClick(content)}
                      className="block px-4 py-2 text-start text-gray-800 w-full hover:bg-slate-100 hover:rounded-md"
                    >
                      Comment
                    </button>
                    <button
                      onClick={() =>handleDelete(content)}
                      className="block px-4 py-2 text-gray-800 w-full text-start hover:bg-slate-100 hover:rounded-md"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
            <div className="relative" onClick={() => handleCardClick(content)}>
              <img
                src={content?.thumbnails[0]}
                alt="thumbnail"
                className="w-full h-[35vh] transition-opacity duration-300 opacity-100 "
              />
              {content?.thumbnails[1] && (
                <img
                  src={content?.thumbnails[1]}
                  alt="thumbnail on hover"
                  className="absolute top-0 left-0 w-full h-[35vh] transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                />
              )}
            </div>
            <div className="md:flex justify-start items-start w-full p-2">
              {/* <div className="mr-4 mb-2">
                <img
                  src={content.channelpaload?.channelLogo[0]}
                  loading="lazy"
                  alt="channel user"
                  className="h-[2.5rem] w-[3rem] rounded-full"
                />
              </div> */}
              <div className="w-full">
                <div className="text-purple-800 text-base font-semibold font-['Poppins'] leading-normal mb-2">
                  {content.title}
                </div>
                <div className="text-black/opacity-70 text-sm font-normal font-['Poppins'] leading-tight mb-2">
                  {content.channel?.channelName}
                </div>
                <div className="md:flex flex-row justify-between items-center w-[100%]">
                  <div className="flex flex-row items-center justify-start">
                    <div className="pr-2 text-[0.7rem]">
                      <MdAccessTime />
                    </div>
                    <div className="text-[0.7rem]">{content.created? moment(content.created).fromNow() : ""}</div>
                  </div>
                  <div className="flex flex-row items-center justify-start">
                    <div className="text-purple-800 font-bold pr-2 text-[0.7rem]">
                      <MdOutlineRemoveRedEye />
                    </div>
                    <div className="text-purple-800 font-bold text-[0.7rem]">
                      {content.views < 1 ? 0 : subscribersformatNumber(content.views)} views
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContentCards;
