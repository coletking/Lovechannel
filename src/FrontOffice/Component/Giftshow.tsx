import React, { useState } from "react";
import { toast } from "react-toastify";
import { channel, giftdata, VideoData } from "../../Types/userInterface";
import { useAuth } from "../Services/AuthContext";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import { formatNumber } from "../Services/channel";

interface Props {
  giftDatam?: giftdata[]; // Make this prop optional
  channel: channel;
  content: VideoData;
}

const GiftEvent = ({ giftDatam = [], channel, content }: Props) => {
  // Provide a default value as an empty array
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGift, setSelectedGift] = useState<giftdata | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setloading] = useState(false)
  const gifts = giftDatam;
  const {user}  =  useAuth()

  const openModal = (gift: giftdata) => {
    setSelectedGift(gift);
    setIsModalOpen(true);
  };

  const handleGiftConfirm = async () => {
    // if(user?.id === channel.id){
    //   toast.error("You can't gift yourself");
    //   return
    // }

    setloading(true)
     await axios.post(
      baseURL + "v1/transaction/gift",
      {
        content,
        selectedGift,
        channel,
      },
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }
    );
    setIsSuccess(true);
    toast.success("Gift sent successfully!");
    setloading(false)
  };

  const handleGiftCancel = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="relative w-full flex items-center justify-center bg-gray-200  p-6">
      {/* Modal */}
      {isModalOpen && (
        <div
          className="absolute top-0 bottom-0 left-0 w-full h-full bg-black bg-opacity-75 flex items-center justify-center"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white p-6 rounded-lg shadow-lg relative z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {isSuccess ? (
              <div className="flex flex-col items-center">
                <img
                  src={selectedGift?.imageUrl || ""}
                  alt="Gift"
                  className="w-32 h-32"
                />
                <p className="text-center text-lg font-semibold text-green-600">
                  Hooray! You have gifted the content owner.
                </p>
              </div>
            ) : (
              <>
                <p className="text-sm text-center mb-4 p-1 lg:p-5">
                  Are you sure you want to gift?{" "}
                  {formatNumber(selectedGift?.amount)} LoveCoin will be
                  transferred to the content owner.
                </p>
                {loading ? <>
                <div className="animate-spin h-9 flex justify-center items-start">|</div>
                </> : <div className="flex justify-around">
                  <button
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    onClick={handleGiftConfirm}
                    disabled={loading}
                  >
                    Yes
                  </button>
                  <button
                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    onClick={handleGiftCancel}
                    disabled={loading}
                  >
                    No
                  </button>
                </div>}
              </>
            )}
          </div>
        </div>
      )}

      {/* Gifts List */}
      <div className="flex space-x-4">
        {gifts.length > 0 &&
          gifts.map((gift) => (
            <img
              key={gift.id}
              src={gift.imageUrl}
              alt="Gift"
              className="w-12 h-12 rounded-full cursor-pointer hover:scale-105 transition-transform duration-300"
              onClick={() => openModal(gift)}
            />
          ))}
      </div>
    </div>
  );
};

export default GiftEvent;
