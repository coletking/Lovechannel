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
const EditSubCategoryModal: React.FC<{
  isOpen: boolean;
  user?: userModel;
  onClose: () => void;
  setlectID?:string
  fetchUsers: (page: number) => Promise<void>;
}> = ({ isOpen, onClose, fetchUsers, setlectID }) => {
  const [categoryName, setCategoryName] = useState("");
  const [image, setImage] = useState(null);

  const [loading, setloaing] = useState(false);

  const handleupload = (e: any) => {
    if (e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };



  const handleCategoryNameChange = (e: any) => setCategoryName(e.target.value);
  const handleCreateCategory = async () => {

   setloaing(true);
   const options = {
    maxSizeMB: 1, // Maximum size in MB
    maxWidthOrHeight: 800, // Maximum width or height
    useWebWorker: true, // Use web worker for better performance
  };
   const compressedImage =image && await imageCompression(image, options);
   const base64SubImage =compressedImage && await convertToBase64(compressedImage);
    const response = await axios.put(
      baseURL + "v1/category/subCategory",
      {
        CateoryID:setlectID,
        name:categoryName,
        image: base64SubImage
      },
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
          "Content-Type": "application/json",
        },
      }
    );
    if(!response.data.status){
      toast.error(response.data.message)
      setloaing(false)
      return
    }
    toast.success(response.data.message)
    fetchUsers(1)
    setloaing(false);
  };

  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Category`}>
      <InputField
        label="Category Name"
        type="text"
        value={categoryName}
        onChange={handleCategoryNameChange}
      />
      <InputField
        label="Category Image URL"
        type="file"
        onChange={handleupload}
      />
      <Button
        onClick={handleCreateCategory}
        text="Proceed"
        isLoading={loading}
      />
    </Modal>
  );
};

export default EditSubCategoryModal;
