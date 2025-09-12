import React, { useState } from "react";
import Modal from "./Modal";
import { channel } from "../../Types/userInterface";
import { toast } from "react-toastify";
import Button from "../../utils/Button";
import { convertToBase64 } from "../Services/channel";
import { useAuth } from "../Services/AuthContext";
import { baseURL } from "../../firebase";
import axios from "axios";
import { getCookies } from "../Services/getUser";
import EmojiPicker from 'emoji-picker-react';


const EditChannelModal: React.FC<{
  isOpen: boolean;
  chanel?: channel;
  getData: () => void;
  setEditModal: (isOpen: boolean) => void;
}> = ({ isOpen, setEditModal, chanel, getData }) => {
  const [image, setImage] = useState<File | null>(null);
  const [imageurl, setImageurl] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [description, setDescription] = useState(chanel?.describe || "");
  const [watappLink, setWhatappLink] = useState("");
  const [facebookLink, setfacebookLink] = useState("");
  const [telegramLink, settelegramLink] = useState("");
  const [InstergranLink, setinstegramlink] = useState("");
  const [websiteLink, setwebsitLink] = useState("");
  const { user } = useAuth();
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const validTypes = ["image/png", "image/jpeg", "image/jpg"];
      if (!validTypes.includes(file.type)) {
        toast.error("Invalid file type. Only PNG, JPG, and JPEG are accepted.");
        return;
      }

      const imageURL = URL.createObjectURL(file);
      setImage(file);
      setImageurl(imageURL);
    }
  };

  const handleEdit = async () => {
 
    setLoading(true);
    const apiUrl = `${baseURL}v1/channel/edit-channel-information`;
    const response = await axios.post(
      apiUrl,
      {
        description,
        watappLink,
        websiteLink,
        telegramLink,
        InstergranLink,
        facebookLink,
        user_id:chanel?.id
      },
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }
    );

    toast.info(response.data.message);
    await getData();
    setEditModal(!isOpen);
    setImage(null);
    setImageurl(null);
    setLoading(false);
  };

  const handleEmojiClick = (emojiObject: any) => {
    setDescription(description + emojiObject.emoji);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => setEditModal(!isOpen)}
      title="Edit channel Logo"
    >
      <div className="container mx-auto p-0 md:p-4 flex justify-center flex-col items-center w-full ">
        <div className="bg-white shadow-md rounded-lg p-8 w-full">
          <div className="mb-4">
            <label
              className="block text-sm font-medium text-gray-700"
              htmlFor="description"
            >
              About
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full h-[200px] p-2 border border-gray-300 rounded-md"
              placeholder="Describe your channel"
            />
            <button 
              type="button" 
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="mt-2 p-2 bg-gray-200 rounded-md"
            >
              {showEmojiPicker ? "Close Emoji Picker" : "Add Emoji"}
            </button>
            {showEmojiPicker && (
              <EmojiPicker 
                onEmojiClick={handleEmojiClick} 
               
              />
            )}
          </div>

          <div className="mb-4">
            <label
              className="block text-sm font-medium text-gray-700 pb-5"
              htmlFor="title"
            >
              Social Media Link
            </label>

            <label className="block text-sm pb-2" htmlFor="title">
              Whatsapp Link
            </label>
            <input
              type="text"
              value={watappLink}
              onChange={(e) => setWhatappLink(e.target.value)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="Whatsapp"
            />

            <label className="block text-sm pb-2" htmlFor="title">
              Facebook Link
            </label>
            <input
              type="text"
              value={facebookLink}
              onChange={(e) => setfacebookLink(e.target.value)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="Facebook"
            />

            <label className="block text-sm pb-2" htmlFor="title">
              Instagram Link
            </label>
            <input
              type="text"
              value={InstergranLink}
              onChange={(e) => setinstegramlink(e.target.value)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="Instagram"
            />

            <label className="block text-sm pb-2" htmlFor="title">
              Telegram Link
            </label>
            <input
              type="text"
              value={telegramLink}
              onChange={(e) => settelegramLink(e.target.value)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="Telegram"
            />

            <label className="block text-sm pb-2" htmlFor="title">
              Website Link
            </label>
            <input
              type="text"
              value={websiteLink}
              onChange={(e) => setwebsitLink(e.target.value)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder="Website"
            />
          </div>

        <Button text="Proceed" onClick={handleEdit} isLoading={loading} disable={loading}/>
          {message && <p className="mt-4 text-red-500">{message}</p>}
        </div>
      </div>
    </Modal>
  );
};

export default EditChannelModal;
