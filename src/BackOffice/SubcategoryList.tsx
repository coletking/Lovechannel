import { useEffect, useState } from "react";
import axios from "axios";
import { TimestampDate } from "timestamp-date";
import moment from "moment";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MdOutlineMoreVert } from "react-icons/md";
import { AiOutlineEdit } from "react-icons/ai";
import { LuView } from "react-icons/lu";
import { MdOutlineDelete } from "react-icons/md";

import { toast } from "react-toastify";
import { baseURL } from "../firebase";
import { getCookies, getloginUser } from "../FrontOffice/Services/getUser";
import { Category } from "../Types/userInterface";
import CreateCategoryModal from "./Component/CreateCategoryModal";
import EditCategoryModal from "./Component/EditCategoryModal";
import ConfirmModal from "./Component/ConfirmModal";
import Button from "../utils/Button";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import { userModel } from "../Types/userInterface";
import Navbar from "../FrontOffice/Component/Navbar";
import Sidebar from "../FrontOffice/Component/Sidebar";
import CreateSubCategoryModal from "./Component/CreateSubCategoryModal";
import EditSubCategoryModal from "./Component/EditSubCategoryModal";
import { useAuth } from "../FrontOffice/Services/AuthContext";

function SubCateory() {
  const cat_Id  =  useParams().id
  const [users, setUsers] = useState<Category[]>([]);
  const {role} = useAuth()
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [debouncedScroll, setDebouncedScroll] = useState<number | null>(null);
  const [search, setsearch] = useState("");
  const [isOpen, setisOpen] = useState(false);
  const [editisOpen, setEditisOpen] = useState(false);
  const [selectedData, setSelectedData] = useState<Category>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [iscreateOpen, setCreateisOpen] =  useState(false)
  const {user} = useAuth()
  const [loginUser, setLoginUser] = useState<userModel>()

  const toggleSidebar = () => {
    setisOpen(!isOpen);
  };
  
  const handleDeleteCategory = async () => {
    // Your API call logic here
    setIsLoading(true);;
    try {
      const response = await axios.delete(
        baseURL + "v1/category/subCategory/delete-category",
        {
          data: {
            CateoryID: selectedData?.id,
          },
          headers: {
            Authorization: `Bearer ${getCookies()}`,
            "Content-Type": "application/json",
          },
        }
      );

      toast.info(response.data.message);
      setUsers([]);
      fetchUsers(1);
      setIsModalOpen(false);
      setSelectedData(undefined);
    } catch (error) {
      // Handle error
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category.");
    } finally {
      setIsLoading(false);
    }
  };

  const navigate = useNavigate();
  useEffect(() => {
   
    fetchUsers(1);
  }, []);

  const timestampDate = new TimestampDate();

  const fetchUsers = async (page: number) => {
    if (isFetching) return; // Prevent multiple calls while fetching
    setIsFetching(true);
    setIsLoading(true);
   
    const apiUrl = `${baseURL}v1/category/sub-category/${cat_Id}?page=${page}&filter=${search}`;
    try {
      const response = await axios.get(apiUrl, {
        headers:{
          Authorization: `Bearer ${getCookies()}`
        }
      });
      const queryuser = timestampDate.parseTimestampToDate(
        response.data.data
      ) as any;

      setUsers((prevUsers) => [...prevUsers, ...queryuser]);
      setHasMore(response.data.hasMore);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  };

  const handleScroll = () => {
    if (
      window.scrollY + window.innerHeight >= document.body.offsetHeight - 50 &&
      hasMore &&
      !isFetching // Only fetch if not already fetching
    ) {
      if (debouncedScroll !== null) {
        clearTimeout(debouncedScroll);
      }

      const timeout = setTimeout(() => {
        fetchUsers(users.length / 10 + 1);
      }, 200); // Debounce scroll event
      setDebouncedScroll(timeout as any);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (debouncedScroll !== null) {
        clearTimeout(debouncedScroll);
      }
    };
  }, [hasMore, isFetching, users.length, debouncedScroll]);

  const handleCreateStaff = () => {
    setCreateisOpen(true);
  };

  const handleEdit = (id: Category) => {
    setSelectedData(id);
    setEditisOpen(!editisOpen);
  };

  const closeModal = () => {
    setisOpen(false);
    setEditisOpen(false);
    setCreateisOpen(false)
    
  };

  const handleDelete = (category: Category) => {
    setIsModalOpen(true);
    setSelectedData(category);
  };

  return (
    <>
     <>
     <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen}/>
         
          <div className="flex">
            <div
              className={
                isOpen
                  ? "z-20 absolute top-[12rem] md:top-[7rem] lg:top-0 bottom-0 left-0 right-0 lg:z-0 lg:relative "
                  : "hidden"
              }
            >
              <Sidebar isOpen={isOpen} user={loginUser} toggleSidebar={toggleSidebar}/>
            </div>
            <div className="w-full">
            <div>
        
        <CreateSubCategoryModal
          isOpen={iscreateOpen}
          onClose={closeModal}
          fetchUsers={fetchUsers}
          setlectID={cat_Id as string}
        />
  
        <EditSubCategoryModal  
          isOpen={editisOpen}
          onClose={closeModal}
          fetchUsers={fetchUsers}
          setlectID={selectedData?.id}
        />
  
        {isModalOpen && (
          <ConfirmModal
            message="Are you sure you want to delete this category?"
            onConfirm={handleDeleteCategory}
            onCancel={() => setIsModalOpen(false)}
            isLoading={isLoading}
          />
        )}
        <div
          className="relative overflow-x-auto w-full  px-4"
          onScroll={handleScroll}
        >
          <div className="text-center font-extrabold text-[1.6rem]">
            System SubCategory
          </div>
          <div className="flex justify-between items-center mb-5">
            <div className="">
             <Button onClick={()=>navigate(-1)} text="Back" className="mr-7 bg-red-600"/>
              <Button onClick={handleCreateStaff} text="New +" />
            </div>
  
            <div className="flex gap-1 items-center justify-end text-[1rem] mb-2">
              <input
                type="text"
                id="email"
                onChange={(e) => setsearch(e.target.value)}
                className="bg-gray-50 border w-[300px] border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block  p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                placeholder="filter by : First Name, Last Name. Email Address"
              />
            </div>
          </div>
  
          <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
              <tr>
                <th scope="col" className="px-6 py-3">
                  S/N
                </th>
  
                <th scope="col" className="px-4 py-3">
                  Created
                </th>
  
                <th scope="col" className="px-4 py-3">
                  Name
                </th>
  
          
  
                <th scope="col" className="px-4 py-3">
                  Edit
                </th>
  
                <th scope="col" className="px-4 py-3">
                  Delete
                </th>
           
              </tr>
            </thead>
            <tbody>
              {users.length <= 0 ? (
                <></>
              ) : (
                <>
                  {users.map((user, id) => {
                    return (
                      <tr key={id + 1} className="border border-[#43424285]">
                        <td className=" py-3 px-4 text-[0.8rem] md:text-sm">
                          {id + 1}
                        </td>
                        <td className="py-3 px-4 text-[0.8rem] md:text-sm">
                          {" "}
                          {moment(user?.createAt).format("YYYY-MM-DD HH:mm")}
                        </td>
                        <td className="py-3 px-4  text-[0.8rem] md:text-sm">
                          {user.name}
                        </td>
  
                        <td
                          className="py-3 px-4  text-[0.8rem] md:text-sm"
                          onClick={() => handleEdit(user)}
                        >
                          <AiOutlineEdit />
                        </td>
                        <td
                          className="py-3 px-4  text-[0.8rem] md:text-sm"
                          onClick={() => handleDelete(user)}
                        >
                          <MdOutlineDelete />
                        </td>
                      </tr>
                    );
                  })}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
            </div>
          </div>
        </>
   
    </>
    
  );
}

export default SubCateory;
