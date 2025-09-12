import React, { useEffect, useState } from "react";
import Modal from "./Modal";
import { userModel } from "../../Types/userInterface";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import { toast } from "react-toastify";

const TagSelectionModal: React.FC<{
  isOpen: boolean;
  user?: userModel;
  onClose: () => void;
}> = ({ isOpen, onClose, user }) => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [Tags, setTages] = useState<string[]>([]);
  const [loading, setloading] = useState(false)
  const getTage = async () => {
    const tokens = getCookies();
     if (!tokens){
      return setTages([])
     }
    const response =  await axios.get(baseURL + "v1/tag/registration", {
      headers: {
        Authorization: `Bearer ${tokens}`,
        "Content-Type": "application/json",
      },
    });

    const tag = response.data.data ? response.data.data : [];

    setTages(tag);
  };

  useEffect(() => {
    getTage();
  }, []);

  const tags = Tags;

  const toggleTag = (tag: string) => {
    setSelectedTags((prevSelectedTags) =>
      prevSelectedTags.includes(tag)
        ? prevSelectedTags.filter((t) => t !== tag)
        : [...prevSelectedTags, tag]
    );
  };

  const handleSave = async () => {
    setloading(true)
    const tokens = getCookies();
    const response = await axios.post(baseURL + "v1/tag/save", {tage: selectedTags }, {
      headers: {
        Authorization: `Bearer ${tokens}`,
        "Content-Type": "application/json",
      },
    })
    toast.success(response.data.success)
    onClose()
    setloading(false)
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleSave}
      title={`Welcome ${user?.first_name} ${user?.last_name}`}
    >
      <p className="mb-4 text-[0.7] md:text-[1rem] text-gray-700 text-center">
        To help us tailor your experience, please select your favorite tags.
        This will help us recommend content you'll love and ensure you get the
        most out of our streaming service. It only takes a moment and will make
        your viewing experience even better. Thank you for joining us!
      </p>
      <div className="font-semibold mb-5"> Tag</div>
      <div className="flex justify-center items-center flex-wrap gap-2 mb-4">
        {tags.map((tag, index) => (
          <button
            key={index}
            className={`p-2 rounded-xl ${
              selectedTags.includes(tag)
                ? "bg-purple-500 text-white"
                : "bg-white text-gray-700 border border-gray-300"
            }`}
            onClick={() => toggleTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <button
          disabled={selectedTags.length <= 0}
          onClick={handleSave}
          style={
            selectedTags.length <= 0
              ? { backgroundColor: "gray", cursor: "not-allowed" }
              : {}
          }
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          Next
        </button>
      </div>
    </Modal>
  );
};

export default TagSelectionModal;
