import React from "react";
import UserHeader from "./UserHeader";
import { userLogModel, userModel } from "../../Types/userInterface";
import { useEffect, useState } from "react";
import axios from "axios";
import { TimestampDate } from "timestamp-date";

import moment, { Moment } from "moment";
import { Link } from "react-router-dom";
import { MdOutlineMoreVert } from "react-icons/md";
import { baseURL } from "../../firebase";
import { getCookies } from "../../FrontOffice/Services/getUser";

interface UserProps {
  id: string;
  client: userModel;
  info: string; // Replace 'any' with the appropriate type if available
}

const UserLog: React.FC<UserProps> = ({ id, info, client }) => {
  const [users, setUsers] = useState<userLogModel[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [debouncedScroll, setDebouncedScroll] = useState<number | null>(null);
  const [search, setsearch] = useState("");
  useEffect(() => {
    // Fetch data only once on initial render
    fetchUsers(1);
  }, []);

  const timestampDate = new TimestampDate();

  const fetchUsers = async (page: number) => {
    if (isFetching) return; // Prevent multiple calls while fetching
    setIsFetching(true);
    setIsLoading(true);

    const apiUrl = `${baseURL}v1/user/logs`;
    try {
      const response = await axios.post(apiUrl,{
        id: client.id,
        page:page
      }, {
        headers: {
          "Content-Type": "application/json",
           "Authorization": `Bearer ${getCookies()}`
        },
      });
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

  return (
    <div>
      <UserHeader id={id} info={info} />

      <div>
        <div
          className="relative overflow-x-auto w-full  px-4"
          onScroll={handleScroll}
        >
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
                  Type
                </th>

                <th scope="col" className="px-4 py-3">
                  Action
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
                        <td className=" text-[0.8rem] md:text-sm">
                          {" "}
                          {moment(user?.created).format("YYYY-MM-DD HH:mm")}
                        </td>
                        <td className=" text-[0.8rem] md:text-sm">
                          {user.type} 
                        </td>
                        <td className=" table-cell text-[0.8rem] md:text-sm">
                          {user.action}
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
  );
};

export default UserLog;
