import React, { useRef, useState } from "react";
import { channel, userModel } from "../../Types/userInterface";
import { CiEdit } from "react-icons/ci";
import { IoIosShareAlt } from "react-icons/io";
import { followersformatNumber } from "../Services/channel";
import EditBannerModal from "./EditChannelBanner";
import EditLogoModal from "./EditChannelLogo";
import EditChannelModal from "./EditChannel";
import ShowMoreModal from "./ShowMoreModal";
import { useAuth } from "../Services/AuthContext";

interface ChannelHeaderProps {
  channel?: channel;
  loading: boolean;
  getData: () => void;
}

const ChannelHeader: React.FC<ChannelHeaderProps> = ({
  channel,
  loading,
  getData,
}) => {
  const [showEditModal, setEditModal] = useState(false);
  const [showLogoEditModal, setshowLogoEditModal] = useState(false);
  const [showEditChannel, setEditChannel] = useState(false)
  const [showMore, setShowMore] = useState(false)
  const { user } = useAuth()
  const truncateDescription = (description: string, maxLength: number) => {
    return description.length > maxLength
      ? `${description.substring(0, maxLength)}...`
      : description;
  };

  const handleEditBanner = () => {
    setEditModal(!showEditModal);
  };

  const handleImageClick = () => {
    setshowLogoEditModal(!showLogoEditModal);
  };


  const handleEditChannel = () => {
    setEditChannel(!showEditChannel)
  }


  const handleShowMore = () => {
    setShowMore(!showMore)
  }
  if (loading) {
    return (
      <div className="w-full">
        {/* Header Image Skeleton */}
        <div className="relative bg-gray-300 animate-pulse w-full h-64"></div>

        {/* Profile Info Skeleton */}
        <div className="flex items-center p-4">
          <div className="w-16 h-16 rounded-full bg-gray-300 animate-pulse"></div>
          <div className="ml-4">
            <div className="h-6 bg-gray-300 animate-pulse w-32 mb-2"></div>
            <div className="h-4 bg-gray-300 animate-pulse w-48"></div>
          </div>
          <div className="ml-auto bg-gray-300 animate-pulse h-10 w-32 rounded"></div>
        </div>
      </div>
    );
  }

  const mediaURL = channel?.logo ? channel?.logo : channel?.logo?.[0]

  return (
    <div className="w-full">
      <EditBannerModal
        chanel={channel as channel}
        isOpen={showEditModal}
        setEditModal={setEditModal} // Ensure you pass the correct type for setEditModal
        getData={getData} // Add this line to pass the getData function
      />

      <EditLogoModal
        chanel={channel as channel}
        isOpen={showLogoEditModal}
        setEditModal={setshowLogoEditModal} // Ensure you pass the correct type for setEditModal
        getData={getData} // Add this line to pass the getData function
      />

      <EditChannelModal
        chanel={channel as channel}
        isOpen={showEditChannel}
        setEditModal={setEditChannel} // Ensure you pass the correct type for setEditModal
        getData={getData} // Add this line to pass the getData function
      />


      <ShowMoreModal
        chanel={channel as channel}
        isOpen={showMore}
        user={user as userModel}
        setEditModal={setShowMore} // Ensure you pass the correct type for setEditModal
        getData={getData} // Add this line to pass the getData function
      />
      <header
        className="relative bg-cover bg-center bg-no-repeat w-full"
        style={{ backgroundImage: `url(${channel?.banner})` }}
      >
        <div className="relative inset-0 bg-black bg-opacity-50 h-[35vh] md:h-[45vh]">
          <button
            className="absolute right-0 top-2 text-white px-4 py-2 rounded flex gap-3 items-center"
            onClick={handleEditBanner}
          >
            <CiEdit /> Edit
          </button>

          <div className="absolute -bottom-2 left-0 bg-white w-auto px-4 rounded-lg">
            <div className="">
              <div className="">
                <div className="flex justify-start md:items-center py-5 ">
                  <div
                    className="relative w-20 h-16 rounded-full border-4 border-white overflow-hidden bg-cover bg-center"
                    style={{
                      backgroundImage: `url(${mediaURL})`,
                    }}
                  >
                    <button
                      onClick={handleImageClick}
                      className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 text-white rounded-full"
                    >
                      <CiEdit size={24} />
                    </button>
                  </div>
                  <div className="ml-1 text-dark w-full">
                    <h1 className="text-[1.3rem] md:text-[2rem] capitalize font-bold">
                      {channel?.name}
                    </h1>
                    <div className="md:flex items-center gap-4 hidden">
                      <p>Channel ID : {channel?.channel_Link}</p>
                      <p className="font-extrabold flex items-center gap-2">
                        Share <IoIosShareAlt />
                      </p>
                    </div>
                    <p className="font-extrabold text-[0.8rem]">
                      {followersformatNumber(channel?.subscribed as number)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 md:hidden">
                  <p className="text-[0.7rem]">
                    Channel ID : {channel?.channel_Link}
                  </p>
                  <p className="font-extrabold flex items-center gap-1 text-[0.7rem]">
                    Share <IoIosShareAlt />
                  </p>
                </div>
                <p className="font-extrabold md:hidden text-[0.8rem]">
                  {followersformatNumber(channel?.subscribed as number)}
                </p>
                <div className="flex items-center gap-3 justify-start pb-4 flex-wrap-reverse">
                  <button onClick={handleEditChannel} className="bg-primary text-white px-4 py-2 rounded-full flex justify-start items-center gap-4">
                    <CiEdit /> Edit Channel
                  </button>
                  <div className="flex justify-between items-center gap-3">
                    <p className="text-gray-800">
                      {channel?.describe &&
                        truncateDescription(channel.describe, 20)}
                    </p>

                    <button
                      onClick={handleShowMore}
                      className="text-primary-dark"
                    >
                      More
                    </button>
                  </div>

                  {/* {isModalOpen && (
                    <Modal onClose={() => setIsModalOpen(false)}>
                      <h2 className="text-xl font-bold">Channel Description</h2>
                      <p>{channel.describe}</p>
                    </Modal>
                  )} */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
};

export default ChannelHeader;
