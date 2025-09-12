import { useEffect, useState } from "react";
import { userModel } from "../Types/userInterface";
import axios from "axios";
import { TimestampDate } from "timestamp-date";
import { baseURL } from "../firebase";
import moment, { Moment } from "moment";
import { Link, useNavigate } from "react-router-dom";
import { MdOutlineMoreVert } from "react-icons/md";
import { getloginUser } from "../FrontOffice/Services/getUser";
import Button from "../utils/Button";

function UserLog() {
  const [users, setUsers] = useState<userModel[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [debouncedScroll, setDebouncedScroll] = useState<number | null>(null);
  const [search, setsearch] = useState("");
  const [loginUser, setLoginUser] = useState<userModel>()
  const navigate = useNavigate()
  const getUser = async()=>{
    const logingUser  =  await getloginUser()
    setLoginUser(logingUser as userModel)
  }
  useEffect(() => {
    // Fetch data only once on initial render
    getUser()
    fetchUsers(1);
  }, []);

  const timestampDate = new TimestampDate();

  const fetchUsers = async (page: number) => {
    if (isFetching) return; // Prevent multiple calls while fetching
    setIsFetching(true);
    setIsLoading(true);

    const apiUrl = `${baseURL}v1/user?page=${page}&filter=${search}`;
    try {
      const response = await axios.get(apiUrl);
      const queryuser = timestampDate.parseTimestampToDate(
        response.data.users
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

 const handleCreateStaff = ()=>{
  navigate("/auth/create-new-staff")
 }
 
   return (
    <div>
      <div
        className="relative overflow-x-auto w-full  px-4"
        onScroll={handleScroll}
      >  
      <div className="flex justify-between items-center mb-5">
      {loginUser?.accountType ==="super_admin" && <>
      <div className="">
        <Button onClick={handleCreateStaff} text="Create Staff "/>
      </div>
      </>}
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
                Full Name
              </th>

              <th scope="col" className="px-4 py-3">
                email
              </th>
              <th scope="col" className="px-4 py-3">
                Mobile No.
              </th>
              <th scope="col" className="px-4 py-3">
                Role
              </th>

              <th scope="col" className="px-4 py-3">
                Country/State
              </th>

              <th scope="col" className="px-4 py-3">
                Account Status
              </th>

              <th scope="col" className="px-4 py-3">
                More
              </th>
        </tr>
            
          </thead>
          <tbody>
          {users.length <=0 ? <></> : <>
          {users.map((user, id)=>{
            return (
              <tr key={id + 1} className="border border-[#43424285]">
                    <td className=" py-3 px-4 text-[0.8rem] md:text-sm">{ id+ 1}</td>
                    <td className=" text-[0.8rem] md:text-sm"> {moment(user?.created).format("YYYY-MM-DD HH:mm")}</td>
                    <td className=" text-[0.8rem] md:text-sm">{user.first_name} {user.last_name}</td> 
                    <td className=" table-cell text-[0.8rem] md:text-sm">{user.email}</td>
                    <td className=" table-cell text-[0.8rem] md:text-sm">{user.phone_number}</td>
                    <td className=" table-cell text-[0.8rem] md:text-sm">{user.accountType}</td>
                    <td className=" table-cell text-[0.8rem] md:text-sm">{user.country} / {user.state} </td>
                    <td className=" table-cell text-[0.8rem] md:text-sm">{user.isActive ? "Active"  : "Suspended"}</td>
                    <td className="text-[0.8rem] md:text-[1.3rem]">
                      <Link to={`/dashboard/users/${user.id}/profile`}>
                        <MdOutlineMoreVert />
                      </Link>
                    </td>
                  </tr>
            )
          })}
          </>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UserLog;
