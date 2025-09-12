import React, { useState } from "react";
import Modal from "./Modal";
import { channel, userModel } from "../../Types/userInterface";
import { toast } from "react-toastify";
import {subscribersformatNumber } from "../Services/channel";
import moment from "moment";
import { baseURL } from "../../firebase";
import axios from "axios";
import { getCookies } from "../Services/getUser";
import {
  FiGlobe,
  FiUsers,
  FiVideo,
  FiEye,
  FiCalendar,
  FiMapPin,
  FiShare2,
  FiFlag,
} from "react-icons/fi";
import {
  FaWhatsapp,
  FaFacebook,
  FaInstagram,
  FaTelegram,
} from "react-icons/fa";

const ShowMoreModal: React.FC<{
  isOpen: boolean;
  chanel?: channel;
  user: userModel;
  getData: () => void;
  setEditModal: (isOpen: boolean) => void;
}> = ({ isOpen, setEditModal, chanel, getData, user }) => {
  const [showMore, setShowMore] = useState(false);


  const formattedDate = moment(chanel?.created).format("[Joined] MMM DD, YYYY");
  const handleShare = (platform: string) => {
    let shareUrl = "";

    switch (platform) {
      case "whatsapp":
        shareUrl = `https://api.whatsapp.com/send?text=Check%20out%20this%20channel!%20${chanel?.watappLink}`;
        break;
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${chanel?.facebookLink}`;
        break;
      case "instagram":
        // Instagram does not have a direct share URL, usually requires a copy-paste in the app
        alert("Please copy the link and share it on Instagram.");
        return;
      case "telegram":
        shareUrl = `https://t.me/share/url?url=${chanel?.telegramLink}&text=Check%20out%20this%20channel!`;
        break;
      default:
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => setEditModal(!isOpen)} title="">
      <div className="container mx-auto p-0 md:p-4 flex justify-center flex-col items-center w-full ">
        <div className="bg-white p-4 rounded-lg shadow-md  w-full">
          <div className="font-extrabold text-[1.5rem]"> About</div>
          <div className="mb-4">
            <p className="text-gray-700">{chanel?.describe}</p>
          </div>

          {/* Channel Details Section */}
          <div className="space-y-2">
            <div className="flex items-center text-[1.2rem] py-2">
              <FiGlobe className="text-gray-600" />
              <a
                href={chanel?.websiteLink}
                className="ml-2 text-blue-500 underline"
              >
                {chanel?.websiteLink}
              </a>
            </div>
            <div className="flex items-center text-[1.2rem] py-2">
              <FiUsers className="text-gray-600" />
              <p className="ml-2">
                {chanel?.subscribers
                  ? subscribersformatNumber(chanel?.subscribers)
                  : 0}{" "}
                subscribers
              </p>
            </div>
            <div className="flex items-center text-[1.2rem] py-2">
              <FiVideo className="text-gray-600" />
              <p className="ml-2">
                {chanel?.count ? chanel?.subscribers : 0} videos
              </p>
            </div>
            <div className="flex items-center text-[1.2rem] py-2">
              <FiEye className="text-gray-600" />
              <p className="ml-2"> views</p>
            </div>
            <div className="flex items-center text-[1.2rem] py-2">
              <FiCalendar className="text-gray-600" />
              <p className="ml-2">{formattedDate ? formattedDate : ""}</p>
            </div>
            <div className="flex items-center text-[1.2rem] py-3">
              <FiMapPin className="text-gray-600" />
              <p className="ml-2">
                {user.country} / {user.state}
              </p>
            </div>
          </div>

          {/* Social Media Links */}
        {showMore && <div className="">
        <div className="font-extrabold text-[1.5rem] pt-10">
            {" "}
            Share social media links
          </div>
          <div className="mt-4 flex justify-start gap-4">
            {chanel?.watappLink && (
              <button
                onClick={() => handleShare("whatsapp")}
                className="text-green-500 text-xl"
              >
                <FaWhatsapp />
              </button>
            )}
            {chanel?.facebookLink && (
              <button
                onClick={() => handleShare("facebook")}
                className="text-blue-600 text-xl"
              >
                <FaFacebook />
              </button>
            )}
            {chanel?.InstergranLink && (
              <button
                onClick={() => handleShare("instagram")}
                className="text-pink-500 text-xl"
              >
                <FaInstagram />
              </button>
            )}
            {chanel?.telegramLink && (
              <button
                onClick={() => handleShare("telegram")}
                className="text-blue-500 text-xl"
              >
                <FaTelegram />
              </button>
            )}
          </div>
        </div>}

          {/* Actions */}
          <div className="mt-4 flex space-x-4">
            <button onClick={()=>setShowMore(!showMore)} className="flex items-center bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
              <FiShare2 className="mr-2" />
              Share channel
            </button>
           {chanel?.id !== user.id &&  <button className="flex items-center bg-gray-200 px-4 py-2 rounded hover:bg-gray-300">
              <FiFlag className="mr-2" />
              Report user
            </button>}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ShowMoreModal;
