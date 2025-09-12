import React, { useState } from "react";
import { userModel } from "../../Types/userInterface";
import Modal from "../../FrontOffice/Component/Modal";
import InputField from "./InputeField";
import { convertToBase64 } from "../../FrontOffice/Services/ConvertToBase";
import Button from "../../utils/Button";
import { toast } from "react-toastify";
import { baseURL } from "../../firebase";
import axios from "axios";
import { getCookies } from "../../FrontOffice/Services/getUser";
import imageCompression from "browser-image-compression";
const CreateSubCategoryModal: React.FC<{
  isOpen: boolean;
  user?: userModel;
  onClose: () => void;
  setlectID: string;
  fetchUsers: (page: number) => Promise<void>;
}> = ({ isOpen, onClose, fetchUsers, setlectID }) => {
  const [subcategory, setSubcategory] = useState("");
  const [loading, setloaing] = useState(false);
  const [catgoryImage, setSubCatgoryImage] = useState(null);


  const handleupload1 = (e: any) => {
    if (e.target.files[0]) {
      setSubCatgoryImage(e.target.files[0]);
    }
  };

  const handleSubcategoryChange = (e: any) => setSubcategory(e.target.value);
  const handleCreateCategory = async () => {
    if (!subcategory || !catgoryImage || !setlectID) {
      toast.error("Please enter all required filled");
      return;
    }
    setloaing(true);
    const options = {
      maxSizeMB: 1, // Maximum size in MB
      maxWidthOrHeight: 800, // Maximum width or height
      useWebWorker: true, // Use web worker for better performance
    };
    const compressedImage = await imageCompression(catgoryImage, options);
    const base64SubImage = await convertToBase64(compressedImage);
    const response = await axios.post(
      baseURL + "v1/category/sub-category",
      {
        name: subcategory,
        image: base64SubImage,
        subCategoryID: setlectID,
      },
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
          "Content-Type": "application/json",
        },
      }
    );
    if (!response.data.status) {
      toast.error(response.data.message);
      setloaing(false);
      return;
    }
    toast.success(response.data.message);
    fetchUsers(1);
    setloaing(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Create New Sub-Category`}>
      <InputField
        label="Subcategory"
        type="text"
        value={subcategory}
        onChange={handleSubcategoryChange}
      />
      <InputField
        label="Subcategory Image URL"
        type="file"
        onChange={handleupload1}
      />
      <Button
        onClick={handleCreateCategory}
        text="Proceed"
        isLoading={loading}
      />
    </Modal>
  );
};

export default CreateSubCategoryModal;
