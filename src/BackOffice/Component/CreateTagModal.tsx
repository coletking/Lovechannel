import React, { useState } from "react";
import { userModel } from "../../Types/userInterface";
import Modal from "../../FrontOffice/Component/Modal";
import InputField from "./InputeField";
import Button from "../../utils/Button";
import { toast } from "react-toastify";
import { baseURL } from "../../firebase";
import axios from "axios";
import { getCookies } from "../../FrontOffice/Services/getUser";

const CreateTagModal: React.FC<{
  isOpen: boolean;
  user?: userModel;
  onClose: () => void;
  fetchUsers: (page: number) => Promise<void>;
}> = ({ isOpen, onClose, fetchUsers }) => {
  const [tags, setTags] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleTagsChange = (e: any) => setTags(e.target.value);

  const handleCreateTags = async () => {
    if (!tags) {
      toast.error("Please enter tags");
      return;
    }

    const tagArray = tags.split(",").map(tag => tag.trim()).filter(tag => tag);
    if (tagArray.length > 100) {
      toast.error("You can only create up to 100 tags");
      return;
    }
   

    setLoading(true);

    try {
      const response = await axios.post(
        `${baseURL}v1/tag`,
        {
          tags: tagArray,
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
        setLoading(false);
        return;
      }

      toast.success(response.data.message);
      fetchUsers(1);
      setTags("");
    } catch (error) {
      toast.error("Error creating tags");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Tag">
      <InputField
        label="Tag Names"
        type="text"
        value={tags}
        onChange={handleTagsChange}
      />
      <Button
        onClick={handleCreateTags}
        text="Proceed"
        isLoading={loading}
      /> 
      <br />
      <span>Use a comma to separate tag names</span>
    </Modal>
  );
};

export default CreateTagModal;
