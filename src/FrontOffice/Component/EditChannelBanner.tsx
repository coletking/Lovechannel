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

const EditBannerModal: React.FC<{
  isOpen: boolean;
  chanel?: channel;
  getData:()=>void
  setEditModal: (isOpen: boolean) => void;
}> = ({ isOpen, setEditModal, chanel, getData }) => {
  const [image, setImage] = useState<File | null>(null);
  const [imageurl, setImageurl] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [loading, setLoading] = useState(false)
  const { user } = useAuth();
  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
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
    if (!image) {
      setMessage("Please select an image");
      return;
    }
    setLoading(true)
    const convertImage = await convertToBase64(image as File);
    const apiUrl = `${baseURL}v1/channel/edit-banner-image`;
    const response = await axios.post(
      apiUrl,
      {channel_id:chanel?.id, user_id:user?.id, newImage:convertImage, Type:"banner" },
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }
    );

   toast.info(response.data.message)
   await getData()
   setEditModal(!isOpen)
   setImage(null)
   setImageurl(null)
   setLoading(false)
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => setEditModal(!isOpen)}
      title="Edit channel Banner"
    >
      <div className="container mx-auto p-0 md:p-4 flex justify-center flex-col items-center w-full">
        <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md">
          {imageurl ? (
            <div className="w-full rounded-lg overflow-hidden">
              <img
                src={imageurl}
                alt="Selected Image"
                className="w-full h-auto"
              />
              <div className="flex justify-between items-center ">
                <Button
                  text="Change Image"
                  onClick={() => setImageurl(null)}
                  className="mt-2"
                  isLoading={loading}
                  disable={loading}
                />
                <Button
                  onClick={handleEdit}
                  isLoading={loading}
                  disable={loading}
                  text="Upload"
                  className="bg-blue-500 text-white py-2 px-4 rounded  mt-4"
                />
                  
               
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 p-1 md:p-6 rounded-lg text-center w-full">
              <div className="flex flex-col items-center">
                <svg
                  className="w-12 h-12 mb-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 16v4a1 1 0 001 1h14a1 1 0 001-1v-4M16 12l-4-4m0 0l-4 4m4-4v12"
                  />
                </svg>
                <input
                  type="file"
                  onChange={handleImageChange}
                  className="mb-4 hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer bg-purple-600 text-white py-2 px-4 rounded-full"
                >
                  Select Image
                </label>
                <p className="text-gray-600 mt-2 text-[0.7rem] text-sm">
                  Drag and drop file to upload (png, jpeg, jpg)
                </p>
              </div>
            </div>
          )}

          {message && <p className="mt-4 text-red-500">{message}</p>}
        </div>
      </div>
    </Modal>
  );
};

export default EditBannerModal;
