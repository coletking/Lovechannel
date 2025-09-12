import axios from "axios";
import { useEffect, useState } from "react";
import { getCookies } from "../../FrontOffice/Services/getUser";
import {blogCategory } from "../../Types/userInterface";
import { toast } from "react-toastify";
import { baseURL } from "../../firebase";

interface CategoryModalProps {
  onClose: () => void;
}

const CategoryModal: React.FC<CategoryModalProps> = ({ onClose }) => {
  const [categories, setCategories] = useState<blogCategory[]>();
  const [newCategory, setNewCategory] = useState("");
  const [loading, setloading] = useState(false);

  const getCategory = async () => {
    setloading(true)
    try {
      const response = await axios.get(baseURL + "v1/blog", {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });

      const result = response.data;
     
      setCategories(result.data);
    } catch (error) {
      console.error("Error deleting category:", error);
    }
    setloading(false)
  };

  useEffect(() => {
    getCategory();
  }, []);

  const handleAddCategory = async () => {
    setloading(true)
    if (newCategory) {
      try {
        const response = await axios.post(
          baseURL + "v1/blog",
          { name: newCategory },
          {
            headers: {
              Authorization: `Bearer ${getCookies()}`,
            },
          }
        );

        const result = response.data;
        setNewCategory("")
        getCategory()
        toast.info(result.message);
      } catch (error) {
        console.error("Error adding category:", error);
      }
    }
    setloading(false)
  };

  const handleDeleteCategory = async (category: blogCategory) => {
    setloading(true)
    try {
      const response = await axios.delete(baseURL + "v1/blog", {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
        data: { CateoryID: category.id },
      });

      const result = response.data;
      toast.info(result.message);
      getCategory()
    } catch (error) {
      console.error("Error deleting category:", error);
    }
    setloading(false)
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-4">Manage Blog Categories</h2>
        <div className="flex items-center mb-4">
          <input
            type="text"
            className="border p-2 rounded w-full mr-2"
            placeholder="New Category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <button
            onClick={handleAddCategory}
            disabled={loading}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            Add
          </button>
        </div>
        <ul className="mb-4">
          {categories  && categories.map((category: blogCategory, index: number) => (
            <li
              key={index}
              className="flex justify-between items-center py-2 border-b"
            >
              <span>{category.name}</span>
              <div>
              
                <button
                  className="text-red-500"
                  disabled={loading}
                  onClick={() => handleDeleteCategory(category)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;
