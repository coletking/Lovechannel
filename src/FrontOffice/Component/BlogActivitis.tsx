import React, { useState } from "react";
import { ContentDetails } from "../../Types/userInterface";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Services/AuthContext";
import BlogCard from "./BlogCard";
import { MdMoreVert } from "react-icons/md";
import { getCookies } from "../Services/getUser";
import { baseURL } from "../../firebase";
import { toast } from "react-toastify";
import axios from "axios";
import Button from "../../utils/Button";

interface PostProps {
  data: ContentDetails[];
  getBlog: () => void;
}

const BlogActivities: React.FC<PostProps> = ({ data, getBlog }) => {
  const [dropdownIndex, setDropdownIndex] = useState<number | null>(null);

  const navigate = useNavigate()
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const toggleDropdown = (index: number) => {
    setDropdownIndex(dropdownIndex === index ? null : index);
  };


  const handleDelete = async (content: ContentDetails) => {
    setLoading(true); // Set loading to true when the delete action starts
    const token = getCookies();
    const apiUrl = `${baseURL}v1/blog/delete`;

    try {
      const response = await axios.post(
        apiUrl,
        { content },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.info(response.data.message);
      if (getBlog) {
        getBlog();
      }
    } catch (error) {
      toast.error("Failed to delete blog");
    } finally {
      setLoading(false); // Reset loading state after the operation
    }
  };

  const handleRoure = ()=>{
    navigate(`/dashboard/upload-post/${user?.id}/blog`)
  }

  return (
    <div className="p-4 bg-white">
      {data.length === 0 ? (
        <p>No blogs available</p>
      ) : (
        <div className="">
          <div className="my-3">
          <Button text="New Post" onClick={handleRoure}/>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.map((blob, index) => (
              <div key={blob.id} className="relative">
                <div className="absolute top-1 right-2 z-10">
                  {blob.userId === user?.id && (
                    <button
                      className="text-gray-700 hover:text-gray-900 focus:outline-none"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleDropdown(index);
                      }}
                    >
                      <MdMoreVert size={24} />
                    </button>
                  )}
                  {dropdownIndex === index && !loading && (
                    <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md">
               
                      <button
                        onClick={() => handleDelete(blob)}
                        className="block px-4 py-2 text-gray-800 w-full text-start hover:bg-slate-100 hover:rounded-md"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
                <BlogCard data={blob} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogActivities;
