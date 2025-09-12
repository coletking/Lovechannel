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

const EditCategoryModal: React.FC<{
  isOpen: boolean;
  user?: userModel;
  onClose: () => void;
  setlectID?:string
  fetchUsers: (page: number) => Promise<void>;
}> = ({ isOpen, onClose, fetchUsers, setlectID }) => {
  const [categoryName, setCategoryName] = useState("");
  const [image, setImage] = useState(null);
  const [introduction, setIntroduction] = useState("");
  const [loading, setloaing] = useState(false);

  const handleupload = (e: any) => {
    if (e.target.files[0]) {
      setImage(e.target.files[0]);
    }
  };



  const handleCategoryNameChange = (e: any) => setCategoryName(e.target.value);
  const handleIntroductionChange = (e: any) => setIntroduction(e.target.value);
  const handleCreateCategory = async () => {

   setloaing(true);
    const base64Image= image && await convertToBase64(image)
    
    const response = await axios.put(
      baseURL + "v1/category",
      {
        Category: categoryName,
        image: base64Image,
        introduction,
        CateoryID:setlectID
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
    <Modal isOpen={isOpen} onClose={onClose} title={`Create New Category`}>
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
      <InputField
        label="Introduction"
        type="textarea"
        value={introduction}
        onChange={handleIntroductionChange}
        maxLength={200}
        placeholder="Brief introduction about the category (max 200 words)"
      />

      <Button
        onClick={handleCreateCategory}
        text="Proceed"
        isLoading={loading}
      />
    </Modal>
  );
};

export default EditCategoryModal;
