import { useEffect, useState } from "react";
import axios from "axios";
import { TimestampDate } from "timestamp-date";
import moment from "moment";
import { Link, useNavigate } from "react-router-dom";
import { Category } from "../../Types/userInterface";
import { baseURL } from "../../firebase";
import Button from "../../utils/Button";
import CreateCatgoryModal from "./CreateCategoryModal";
import { LuView } from "react-icons/lu";
import EditCategoryModal from "./EditCategoryModal";
import ConfirmModal from "./ConfirmModal";
import { getCookies } from "../../FrontOffice/Services/getUser";
import { toast } from "react-toastify";

function AllCategory() {
  const [users, setUsers] = useState<Category[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [debouncedScroll, setDebouncedScroll] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editIsOpen, setEditIsOpen] = useState(false);
  const [selectedData, setSelectedData] = useState<Category>();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const timestampDate = new TimestampDate();
  const navigate = useNavigate();

  // ✅ Fetch users with reset on page 1
  const fetchUsers = async (page: number) => {
    if (isFetching) return;
    setIsFetching(true);
    setIsLoading(true);

    const apiUrl = `${baseURL}v1/category?page=${page}&filter=${search}`;
    try {
      const response = await axios.get(apiUrl);
      const queryuser = timestampDate.parseTimestampToDate(
        response.data.data
      ) as Category[];

      setUsers((prevUsers) =>
        page === 1 ? queryuser : [...prevUsers, ...queryuser]
      );
      setHasMore(response.data.hasMore);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  };

  // ✅ Delete category and refresh
  const handleDeleteCategory = async () => {
    setIsLoading(true);
    try {
      const response = await axios.delete(
        baseURL + "v1/category/delete-category",
        {
          data: { CateoryID: selectedData?.id },
          headers: {
            Authorization: `Bearer ${getCookies()}`,
            "Content-Type": "application/json",
          },
        }
      );

      toast.info(response.data.message);
      setIsModalOpen(false);
      setSelectedData(undefined);

      // Refresh clean (reset to page 1)
      fetchUsers(1);
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category.");
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Scroll handler
  const handleScroll = () => {
    if (
      window.scrollY + window.innerHeight >= document.body.offsetHeight - 50 &&
      hasMore &&
      !isFetching
    ) {
      if (debouncedScroll !== null) {
        clearTimeout(debouncedScroll);
      }
      const timeout = setTimeout(() => {
        fetchUsers(Math.floor(users.length / 10) + 1);
      }, 200);
      setDebouncedScroll(timeout as any);
    }
  };

  // ✅ Initial + search-based fetch
  useEffect(() => {
    fetchUsers(1);
  }, [search]);

  // ✅ Scroll event
  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (debouncedScroll !== null) clearTimeout(debouncedScroll);
    };
  }, [hasMore, users.length, debouncedScroll]);

  const handleCreateStaff = () => setIsOpen(true);
  const handleEdit = (category: Category) => {
    setSelectedData(category);
    setEditIsOpen(true);
  };
  const closeModal = () => {
    setIsOpen(false);
    setEditIsOpen(false);
  };
  const handleDelete = (category: Category) => {
    setIsModalOpen(true);
    setSelectedData(category);
  };


  return (
    <div>
      <CreateCatgoryModal
        isOpen={isOpen}
        onClose={closeModal}
        fetchUsers={() => fetchUsers(1)}
      />

      <EditCategoryModal
        isOpen={editIsOpen}
        onClose={closeModal}
        fetchUsers={() => fetchUsers(1)}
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

      <div className="relative overflow-x-auto w-full px-4">
        <div className="text-center font-extrabold text-[1.6rem]">
          System Category
        </div>
{/* 
        <div className="flex justify-between items-center mb-5">
          <Button onClick={handleCreateStaff} text="New +" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-gray-50 border w-[300px] border-gray-300 text-gray-900 text-sm rounded-lg p-2.5 
                       dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder="Filter by: name or intro"
          />
        </div> */}

        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
          <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th className="px-6 py-3">S/N</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Intro</th>
              <th className="px-4 py-3">View Sub Category</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-4">
                  No categories found
                </td>
              </tr>
            ) : (
              users.map((user, index) => (
                <tr key={user.id} className="border border-[#43424285]">
                  <td className="py-3 px-4">{index + 1}</td>
                  <td className="py-3 px-4">
                    {moment(user?.createAt).format("YYYY-MM-DD HH:mm")}
                  </td>
                  <td className="py-3 px-4">{user.name}</td>
                  <td className="py-3 px-4">{user.intro}</td>
                  <td className="py-3 px-4 text-xl">
                    <Link to={`/category/home/subcategory/${user.id}`}>
                      <LuView />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AllCategory;
