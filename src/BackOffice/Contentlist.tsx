import { useEffect, useState } from "react";
import axios from "axios";
import { baseURL } from "../firebase";
import { Link, useNavigate } from "react-router-dom";
import { MdOutlineMoreVert } from "react-icons/md";
import Button from "../utils/Button";
import { userModel, VideoData } from "../Types/userInterface";
import moment from "moment";
import { getCookies } from "../FrontOffice/Services/getUser";

function ContentList() {
  const [users, setUsers] = useState<VideoData[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [debouncedScroll, setDebouncedScroll] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(""); // Add filter state
  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers(1);
  }, [filter]); // Trigger data fetch when filter changes

  const fetchUsers = async (page: number) => {
    if (isFetching) return; // Prevent multiple calls while fetching
    setIsFetching(true);
    setIsLoading(true);
    const apiUrl = `${baseURL}v1/channel/admin/contents?page=${page}&filter=${filter === "" ? undefined : ""}`;
    try {
      const response = await axios.get(apiUrl, {headers: {
        Authorization: `Bearer ${getCookies()}`,
      },});
      setUsers((prevUsers) => [...prevUsers, ...response.data.contents]);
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


  return (
    <div>
      <div className="relative overflow-x-auto w-full px-4">
        <div className="flex justify-between items-center mb-5">
          <div className="font-bold text-[1.4rem]">
            Content Log
          </div>
          <div className="flex gap-2 items-center justify-end text-[1rem] mb-2">
            
            <select
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5"
              onChange={(e) => setFilter(e.target.value)} // Handle filter change
              value={filter || ""}
            >
              <option value="">All</option>
              <option value="type">Category</option>
              <option value="selectedCategory">Sub Category</option>
              <option value="title">Title</option>
              <option value="paid">Paid</option>
              {/* Add more filter options as needed */}
            </select>
          </div>
        </div>

        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">S/N</th>
              <th scope="col" className="px-4 py-3">Created</th>
              <th scope="col" className="px-4 py-3">Name</th>
              <th scope="col" className="px-4 py-3">Type</th>
              <th scope="col" className="px-4 py-3">Category</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Coin</th>
              <th scope="col" className="px-4 py-3">views</th>
              <th scope="col" className="px-4 py-3">More</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-3">No content found.</td>
              </tr>
            ) : (
              users.map((user, index) => (
                <tr key={index} className="border border-gray-300">
                  <td className="py-3 px-4">{index + 1}</td>
                  <td className="py-3 px-4">{moment(user.created).format("YYYY-MM-DD HH:mm")}</td>
                  <td className="py-3 px-4">{user.channelpaload?.channelName}</td>
                  <td className="py-3 px-4">{user.type}</td>
                  <td className="py-3 px-4">{user.selectedCategory}</td>
                  <td className="py-3 px-4">{user.isApproved ? "Approved" : "Block"}</td>
                  <td className="py-3 px-4">{user.coin}</td>
                  <td className="py-3 px-4">{user.views}</td>
                  <td className="py-3 px-4">
                    <Link to={`/dashboard/${user.id}/${user.channel_Id}/content/${user.type}`}>
                      <MdOutlineMoreVert />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {isLoading && <div className="text-center py-4">Loading...</div>}
      </div>
    </div>
  );
}

export default ContentList;
