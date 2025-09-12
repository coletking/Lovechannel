import React, { useState, useEffect } from "react";
import Modal from "../FrontOffice/Component/Modal";
import axios from "axios";
import { baseURL } from "../firebase";
import { getCookies } from "../FrontOffice/Services/getUser";
import Button from "../utils/Button";
import { convertToBase64 } from "../FrontOffice/Services/channel";

interface UpdateGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  fetchGifts: () => void;
  gift: {
    id: string;
    name: string;
    description: string;
    amount: number;
    imageUrl: string;
  };
}

const UpdateGiftModal: React.FC<UpdateGiftModalProps> = ({
  isOpen,
  onClose,
  gift,
  fetchGifts,
}) => {
  const [name, setName] = useState<string>(gift.name || "");
  const [description, setDescription] = useState<string>(
    gift.description || ""
  );
  const [loading, setLoading] = useState(false)
  const [amount, setAmount] = useState<number>(gift.amount || 0);
  const [image, setImage] = useState<string>(gift.imageUrl);
  const [isnewImage, setisNewImage] = useState(false)
  useEffect(() => {
    setName(gift.name || "");
    setDescription(gift.description || "");
    setAmount(gift.amount || 0);

  }, [gift]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const base64Image = await convertToBase64(e.target.files[0]);
      setImage(base64Image);
      setisNewImage(true)
    } else {
      setImage("");
    }
  };

  const handleUpdate = async () => {
    setLoading(true)
    try {
      await axios.put(`${baseURL}v1/gifts/${gift.id}`, 
        {

        name:name ? name : gift.name,
        description: description ? description : gift.description,
        amount: amount ? amount: gift.amount,
        image: image ? image : gift.imageUrl,
        isnewImage
        }
        
        , {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + getCookies(),
        },
      });
      fetchGifts()
      onClose();
    } catch (error) {
      console.error("Failed to update gift:", error);
    }
    setLoading(false)
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Update Gift">
      <div>
        <div className="space-y-6 mb-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Gift Name"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <div className="space-y-6 mb-3">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={4}
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <div className="space-y-6 mb-3">
          <input
            type="tel"
            value={amount}
            onChange={(e) => setAmount(parseFloat(e.target.value))}
            placeholder="Amount"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <div className="space-y-6 mb-3">
          <input
            type="file"
        
            onChange={handleImageChange}
            placeholder="Image URL"
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <Button disable={loading} isLoading={loading} onClick={handleUpdate} className="btn-class" text="Update"/>
      
      </div>
    </Modal>
  );
};

export default UpdateGiftModal;
