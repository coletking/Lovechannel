import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { baseURL } from "../firebase";
import Modal from "../FrontOffice/Component/Modal";
import Button from "../utils/Button";
import { convertToBase64 } from "../FrontOffice/Services/channel";
import { getCookies } from "../FrontOffice/Services/getUser";

interface CreatGiftModalProps {
  isOpen: boolean;
  gift?: any | null;
  onClose: () => void;
  fetchGifts: () => void;
}

const CreatGiftModal: React.FC<CreatGiftModalProps> = ({
  isOpen,
  gift,
  onClose,
  fetchGifts,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState(0);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);

    const giftData = {
      name,
      description,
      amount,
      image: image ? image : null,
    };

    try {
      // Create gift
      await axios.post(`${baseURL}v1/gifts`, giftData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + getCookies(),
        },
      });
      toast.success("Gift created successfully");

      fetchGifts();
      onClose();

    } catch (error) {
      console.error("Error saving gift:", error);
      toast.error("Failed to save gift");
    } finally {
      setLoading(false);
      setImage(null)
      setAmount(0)
      setName("")
      setDescription("")
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const base64Image = await convertToBase64(e.target.files[0]);
      setImage(base64Image);
    } else {
      setImage(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${gift ? "Edit" : "Create"} Gift`}>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Name</label>
          <input
            id="keywords"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="block w-full p-2 border border-gray-300 rounded-md"
            placeholder=""
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="block w-full p-2 border border-gray-300 rounded-md"
            rows={4}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Amount</label>
          <input
            type="tel"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            required
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <div className="flex justify-end">
          <Button disable={loading} isLoading={loading} onClick={handleSubmit} text={"Create Gift"} />
        </div>
      </div>
    </Modal>
  );
};

export default CreatGiftModal;
