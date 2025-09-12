import React, { useState } from "react";
import { VideoData } from "../../Types/userInterface";
import moment from "moment";
import { subscribersformatNumber } from "../Services/channel";
import { FaPlayCircle, FaRegEye } from "react-icons/fa";
import VideoPlayer from "../CreateChanne/VideoPlayer";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Services/AuthContext";

interface PostProps {
  data: VideoData[];
  handleContent?: (content: VideoData) => void;
  showEditContent?: boolean;
  getData?: () => void;
}

const ActivietisCard: React.FC<PostProps> = ({
  data,
  handleContent,

}) => {
  const [selectedContent, setSelectedContent] = useState<VideoData | null>(
    null
  );
 const navigate = useNavigate()
 const {user}  = useAuth()
  const convertToDate = (customDate: any): Date => {
    return new Date(customDate._seconds * 1000); // Convert seconds to milliseconds
  };

  const formatTimeAgo = (customDate: any): string => {
    const date = convertToDate(customDate);
    return moment(date).fromNow();
  };
  const handleCardClick = (content: VideoData) => {
  
    setSelectedContent(content);
    if (handleContent) {
      handleContent(content);
    }

    navigate(
      `/channel/${user?.id}/${content.id}/${content.selectedCategory}/${content.type}`
    );
  };
  return (
    <div className="p-4 bg-white">
      {data.map((content, index) => {
        const images: string[] = Array.isArray(content.video)
          ? content.video
          : []; // assuming you have an `images` array in your data
        
        return (
          <div className=" max-w-[800px] m-auto bg-slate-200 p-3 rounded-xl mb-3"  key={index} onClick={() =>handleCardClick(content as VideoData)}>
            {/* Header */}
            <div className="flex items-center mb-4">
              <img
                src={content.channelpaload?.channelLogo[0]}
                alt={content.channelpaload?.channelName}
                className="w-10 h-10 rounded-full"
              />
              <div className="ml-3">
                <p className="text-lg font-semibold">
                  {content.channelpaload?.channelName}
                </p>
                <p className="text-sm text-gray-500">{content.title}</p>
              </div>
            </div>

            {/* Image Grid with Fixed Height */}
            {content.contentType === "video" && (
              <>
                <div className="relative w-full h-[60vh] bg-black rounded-lg shadow-md cursor-pointer">
                  {/* Video element overlay */}
                  <video
                    className="absolute inset-0 w-full h-full object-cover rounded-lg opacity-50 pointer-events-none"
                    src={content.video[0]}
                    muted
                    loop
                    playsInline
                    disablePictureInPicture
                    controls={false}
            
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-lg">
                    <FaPlayCircle className="text-white text-6xl" />
                  </div>
                </div>
              </>
            )}
            {content.contentType === "image" && (
              <div
                className={`grid w-full mb-4 overflow-hidden gap-1 ${
                  images.length === 1
                    ? "grid-cols-1"
                    : images.length === 2
                    ? "grid-cols-2"
                    : images.length === 3
                    ? "grid-cols-3"
                    : images.length === 4
                    ? "grid-cols-2"
                    : images.length === 4
                    ? "grid-cols-2"
                    : ""
                }`}
              >
                {images.slice(0, 5).map((image: string, idx: number) => (
                  <div
                    key={idx}
                    className={`relative h-full ${
                      idx === 0 && images.length > 4
                        ? "col-span-1 row-span-2 w-full"
                        : ""
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Post ${idx + 1}`}
                      className="w-full h-[60vh] object-cover rounded-lg"
                    />
                    {idx === 4 && images.length > 4 && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white text-lg font-semibold">
                        +{images.length - 4}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between px-4 text-gray-500">
              <div className="flex items-center space-x-2">
                <span className="text-sm">
                  {content.created ? formatTimeAgo(content.created) : ""}
                </span>
                <span className="text-sm">{content.views} Views</span>
              </div>
              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-1">
                  <FaRegEye />
                  <span>{subscribersformatNumber(content.views)}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ActivietisCard;
