import React, { useEffect, useRef, useState } from "react";
import { IoHomeOutline, IoNotifications } from "react-icons/io5";
import { MdMenu, MdNotifications } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";
import { MdClose } from "react-icons/md";
import { Category, Notification, userModel } from "../../Types/userInterface";
import { getCookies, logoutUser } from "../Services/getUser";
import { getCategory } from "../Services/getCategory";
import { useAuth } from "../Services/AuthContext";
import { CgEditBlackPoint } from "react-icons/cg";
import UserAvatar from "./UserAvater";
import { getNificiation } from "../Services/channel";
import axios from "axios";
import { baseURL } from "../../firebase";
import moment from "moment";
import { toast } from "react-toastify";
import Cookies from "js-cookie";

interface User {
  isLoggedIn: boolean;
  hasNotification: boolean;
  imageUrl: string;
}

interface userProps {
  userdata?: userModel | null;
  toggleSidebar: (isOpen: boolean) => void;
  isOpen?: boolean;
}

const Navbar: React.FC<userProps> = ({ userdata, toggleSidebar }) => {
  const [showSearch, setShowSearch] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isContentDropdownOpen, setIsContentDropdownOpen] = useState(false);
  const [isDashboardDropdownOpen, setIsDashboardDropdownOpen] = useState(false);
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [loadingContent, setLoadingContent] = useState<boolean>(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const observerRef = useRef<HTMLDivElement | null>(null);

  const [isNotificationDropdownOpen, setNotificationDropdownOpen] =
    useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      const value = await getCategory();
      setCategories(value as unknown as Category[]);
    };

    fetchCategories();
  }, []);

  const handleRoute = (id: string) => {
    navigate(`/${user?.id}/${id}`);
  };

  const toggleMobileMenu = () => {
    setIsOpen(!isOpen);
    if (isOpen) {
      setIsContentDropdownOpen(false);
      setIsDashboardDropdownOpen(false);
    }
  };

  const handleShowSearch = () => {
    setShowSearch(!showSearch);
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!hasMore) return;
    try {
      const response = await axios.get(
        baseURL +
          `v1/emarket/view/new/notifications?userId=${user?.id}&page=${page}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      const data = await response.data;
  
      setNotifications((prev) => [...prev, ...data.notifications]);
      setNotificationCount(data.totalCount);
      setUnreadCount(data.unreadCount);
      setHasMore(data.hasMore);

      if (data.hasMore) {
        setPage((prev) => prev + 1);
      }
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  // Infinite scroll logic
  useEffect(() => {
    fetchNotifications();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore) {
          fetchNotifications();
        }
      },
      { threshold: 1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) observer.unobserve(observerRef.current);
    };
  }, [hasMore]);

  const handleContentDropdownToggle = () => {
    navigate("/");
    setIsContentDropdownOpen(!isContentDropdownOpen);
    if (!isContentDropdownOpen) {
      setIsDashboardDropdownOpen(false);
      setIsProfileDropdownOpen(false);
    }
  };

  const handleDashboardDropdownToggle = () => {
    setIsDashboardDropdownOpen(!isDashboardDropdownOpen);
    if (!isDashboardDropdownOpen) {
      setIsContentDropdownOpen(false);
      setIsProfileDropdownOpen(false);
    }
  };

  const handlenotificationDropdownToggle = () => {
    if (!isNotificationDropdownOpen) {
      setIsContentDropdownOpen(false);
      setIsDashboardDropdownOpen(false);
      setIsProfileDropdownOpen(false);
    }
    const newState = !isNotificationDropdownOpen;
    setNotificationDropdownOpen(newState);

    // Fetch notifications only when opening the dropdown
    if (newState && notifications.length === 0) {
      fetchNotifications();
    }
  };

  const handleProfileDropdownToggle = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
    if (!isProfileDropdownOpen) {
      setIsDashboardDropdownOpen(false);
      setIsContentDropdownOpen(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
       Cookies.remove("valoicprovakdj");
        sessionStorage.removeItem("wertyuwertxc");
        sessionStorage.removeItem("ukjytrser");
    window.location.reload();
  };

  const markNotificationAsRead = async (
    notificationId: string,
    userId: string
  ) => {
    try {
      const response = await axios.post(
        `${baseURL}v1/emarket/mark-notification-as-read`,
        {
          notificationId,
          userId,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
      throw error;
    }
  };

  const handleNotificationClick = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId, user?.id as string); // Replace user.id with the actual user ID
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      toast.error("Failed to mark notification as read");
    }
  };
  return (
    <>
      {/* {showSearch && (
        <nav className="bg-white border-b border-gray-200 px-4 py-4 flex-row flex items-center justify-start">
          <div className="pr-3 text-[1.3rem]" onClick={handleShowSearch}>
            <MdClose />
          </div>
          <div className="flex-grow max-w-lg relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-4 pr-10 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <svg
                className="w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                ></path>
              </svg>
            </div>
          </div>
        </nav>
      )} */}

      {/* {!showSearch && ( */}
      <nav className="">
        <div className="mx-auto py-6 px-2 sm:px-6 lg:px-8 flex flex-col justify-center w-full">
          <div className="relative flex items-center justify-between h-16">
            <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
              {/* Mobile menu button */}
              <button
                onClick={toggleMobileMenu}
                className="inline-flex items-center justify-center p-2 rounded-md text-black hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              >
                {isOpen ? (
                  <svg
                    className="block h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  <svg
                    className="block h-6 w-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 6h16M4 12h16m-7 6h7"
                    />
                  </svg>
                )}
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center sm:items-stretch sm:justify-start">
              <div className="flex justify-center items-center">
                <Link to="/">
                  <img
                    src="/image/logo.png"
                    alt=""
                    className="h-[10vh] md:h-[14vh]"
                  />
                </Link>
              </div>
            </div>
            <div className="hidden sm:block sm:ml-6">
              <div className="flex space-x-4">
                <Link
                  to="/"
                  className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Home
                </Link>
                <div className="relative">
                  {/* <button
                      onClick={handleContentDropdownToggle}
                      className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Contents
                    </button> */}
                  {/* {isContentDropdownOpen && (
                      <div className="origin-top-right z-50 absolute left-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5">
                        <Link
                          to={`/`}
                          className="block items-center pt-4 px-4 pb-4  hover:bg-gray-100 cursor-pointer text-sm"
                        >
                          All
                        </Link>
                        {categories.map((category, id) => (
                          <Link to={`/${user?.id}/${category.id}`}>
                            <div
                              key={id}
                              className="flex justify-start items-center pt-2 px-4 pb-4  hover:bg-gray-100 cursor-pointer"
                            >
                              <div className="capitalize text-sm">
                                {category.name}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )} */}
                </div>

                <Link
                  to={`/${user?.id}/blog`}
                  className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Blog
                </Link>

                <Link
                  to="/Contact-us"
                  className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Contact Us
                </Link>

                <Link
                  to="/aboutUs"
                  className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  About Us
                </Link>

                {/* {user && (
                    <Link
                      to={`/${user.id}/advert/center`}
                      className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Advertise
                    </Link>
                  )} */}

                {user && (
                  <div className="relative">
                    <button
                      onClick={handleDashboardDropdownToggle}
                      className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Dashboard
                    </button>
                    {isDashboardDropdownOpen && (
                      <div className="origin-top-right z-50 absolute left-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5">
                        <Link
                          to={`/main/channel/${user?.id}/main`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          My Account
                        </Link>

                        {/* <Link
                            to={`/dashboard/select-upload-type/${user?.id}`}
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            Upload
                          </Link> */}

                        <Link
                          to={`/${user?.id}/saved-content/love-channel`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Saved Content
                        </Link>

                        <Link
                          to={`/${user.id}/following/channel`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Following
                        </Link>

                        <Link
                          to={`/${user?.id}/play-list/history/love-channel`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          History
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                <Link
                  to="/market-place"
                  className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  E-market
                </Link>
              </div>
            </div>

            {user && (
              <div className="hidden sm:block sm:ml-6">
                <div className="relative">
                  <div className="" onClick={handleProfileDropdownToggle}>
                    <UserAvatar userdata={user as userModel} />
                  </div>
                  {isProfileDropdownOpen && (
                    <div className="absolute z-50 right-0 mt-2 w-48 z- rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5">
              
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {user && (
              <div className="hidden sm:block sm:ml-6">
                <div className="relative">
                  <button onClick={handlenotificationDropdownToggle}>
                    <span className="relative">
                      <MdNotifications className="text-xl" />

                      <span
                        className={`absolute -top-2 -right-3 text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full text-white ${
                          unreadCount === 0 ? "bg-red-500" : "bg-green-500"
                        }`}
                      >
                        {unreadCount} {/* Replace with actual number */}
                      </span>
                    </span>
                  </button>
                  <div className="relative">
                    {isNotificationDropdownOpen && (
                      <div className="absolute z-40 right-0 mt-2 w-80 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5">
                        {/* Notifications List */}
                        {notifications.length > 0 ? (
                          notifications.map((notification, index) => (
                            <div
                              key={index}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              style={
                                !notification.isRead
                                  ? { color: "green", background: "#e5e7eb" }
                                  : {}
                              }
                              onClick={() =>
                                handleNotificationClick(notification.id)
                              }
                            >
                              {notification.message}

                              <div className="mt-4 flex justify-between items-center">
                                <div className="">
                                  {notification.isRead ? "seen" : "unread"}
                                </div>
                                <div className="">
                                  {moment(notification.timestamp).format(
                                    "YYYY-MM-DD"
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="block px-4 py-2 text-sm text-gray-700">
                            No new notifications
                          </div>
                        )}

                        {/* Infinite Scroll Loader */}
                        <div
                          ref={observerRef}
                          className="h-4 flex items-center justify-center"
                        >
                          {/* {isload && <p className="text-sm text-gray-500">Loading more...</p>} */}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!user && (
              <Link
                to="/login"
                className="text-gray-900 border border-black px-3 py-2 rounded-md text-sm font-medium ml-3"
              >
                Login
              </Link>
            )}
          </div>
          {/* <nav className="bg-white border-b border-gray-200 px-4 pt-0 pb-4 flex-row flex items-center justify-center">
              <div className="flex-grow max-w-lg relative">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-4 z-0 pr-10 py-2 border rounded-md focus:outline-none focus:ring focus:border-blue-300"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none z-0">
                  <svg
                    className="w-5 h-5 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    ></path>
                  </svg>
                </div>
              </div>
            </nav> */}
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="sm:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/"
                className="text-gray-900 hover:bg-gray-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
              >
                Home
              </Link>
              <div className="relative">
                {/* <button
                    onClick={handleContentDropdownToggle}
                    className="text-gray-900 hover:bg-gray-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  >
                    Contents
                  </button> */}
                {/* {isContentDropdownOpen && (
                    <div className="origin-top-right absolute left-0 mt-2 w-full rounded-md shadow-lg py-1 z-40 bg-white ring-1 ring-black ring-opacity-5">
                      <Link
                        to={`/`}
                        className="block items-center pt-4 px-4 pb-4  hover:bg-gray-100 cursor-pointer"
                      >
                        All
                      </Link>
                      {categories.map((category, id) => (
                        <div
                          key={id}
                          className="flex justify-start items-center pt-2 px-4 pb-4  hover:bg-gray-100 cursor-pointer"
                        >
                          <Link to={`/${user?.id}/${category.id}`}>
                            <div className="capitalize text-sm">
                              {category.name}
                            </div>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )} */}
              </div>
              <Link
                to={`/${user?.id}/blog`}
                className="text-gray-900 hover:bg-gray-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
              >
                Blog
              </Link>

              <Link
                to="/Contact-us"
                className="text-gray-900 hover:bg-gray-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
              >
                Contact Us
              </Link>

              <Link
                to="/aboutUs"
                className="text-gray-900 hover:bg-gray-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
              >
                About Us
              </Link>

              {/* {user && (
                  <Link
                    to={`/${user.id}/advert/center`}
                    className="text-gray-900 hover:bg-gray-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  >
                    Advertise
                  </Link>
                )} */}

              {user && (
                <div className="relative">
                  <button
                    onClick={handleDashboardDropdownToggle}
                    className="text-gray-900 hover:bg-gray-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  >
                    Dashboard
                  </button>
                  {isDashboardDropdownOpen && (
                    <div className="origin-top-right z-50 absolute left-0 mt-2 w-full rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5">
                      <Link
                        to={`/main/channel/${user?.id}/main`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        My Account
                      </Link>
                      {/* 
                        <Link
                          to={`/dashboard/select-upload-type/${user?.id}`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Upload
                        </Link> */}

                      <Link
                        to={`/${user?.id}/saved-content/love-channel`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Saved Content
                      </Link>

                      <Link
                        to={`/${user?.id}/play-list/history/love-channel`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        History
                      </Link>
                    </div>
                  )}
                </div>
              )}
              {user && (
                <div className="relative ">
                  <div className="" onClick={handleProfileDropdownToggle}>
                    <UserAvatar userdata={user as userModel} />
                  </div>

                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 to mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5">
                      {/* <Link
                        to={`/profile/${user?.id}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Profile
                      </Link>
                      <Link
                        to={`/settings`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Settings
                      </Link> */}
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              )}

              {user && (
                <div className="hidden sm:block sm:ml-6">
                  <div className="relative">
                    <button onClick={handlenotificationDropdownToggle}>
                      <span className="relative">
                        <MdNotifications className="text-xl" />
                        <span
                          className={`absolute -top-2 -right-3 text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full text-white ${
                            unreadCount === 0 ? "bg-red-500" : "bg-green-500"
                          }`}
                        >
                          {unreadCount} {/* Replace with actual number */}
                        </span>
                      </span>
                    </button>
                    <div className="relative">
                      {isNotificationDropdownOpen && (
                        <div className="absolute z-40 right-0 mt-2 w-80 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5">
                          {/* Notifications List */}
                          {notifications.length > 0 ? (
                            notifications.map((notification, index) => (
                              <div
                                key={index}
                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                style={
                                  !notification.isRead
                                    ? { color: "green", background: "#e5e7eb" }
                                    : {}
                                }
                                onClick={() =>
                                  handleNotificationClick(notification.id)
                                }
                              >
                                {notification.message}

                                <div className="mt-4 flex justify-between items-center">
                                  <div className="">
                                    {notification.isRead ? "seen" : "unread"}
                                  </div>
                                  <div className="">
                                    {moment(notification.timestamp).format(
                                      "YYYY-MM-DD"
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="block px-4 py-2 text-sm text-gray-700">
                              No new notifications
                            </div>
                          )}

                          {/* Infinite Scroll Loader */}
                          <div
                            ref={observerRef}
                            className="h-4 flex items-center justify-center"
                          >
                            {/* {isload && <p className="text-sm text-gray-500">Loading more...</p>} */}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <Link
                to="/market-place"
                className="text-gray-900 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
              >
                E-market
              </Link>
            </div>
          </div>
        )}
      </nav>
      {/* )} */}
    </>
  );
};

export default Navbar;
