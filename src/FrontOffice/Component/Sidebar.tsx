import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaHome, FaVideo, FaLayerGroup, FaBlogger } from "react-icons/fa";
import {
  MdTrendingUp,
  MdHistory,
  MdSettings,
  MdOutlineCloudUpload,
  MdHelpOutline,
  MdOutlineStickyNote2,
} from "react-icons/md";
import { RiMusic2Line } from "react-icons/ri";
import { SiYoutubeshorts } from "react-icons/si";
import { SlUserFollowing } from "react-icons/sl";
import { GrChannel } from "react-icons/gr";
import { CiSaveDown2 } from "react-icons/ci";
import { CgProfile } from "react-icons/cg";
import { Category, userModel } from "../../Types/userInterface";
import moment from "moment";
import { getCategory } from "../Services/getCategory";
import { CgEditBlackPoint } from "react-icons/cg";
import { HiGift } from "react-icons/hi2";
interface SidebarProps {
  isOpen: boolean;
  user?: userModel | null;
  toggleSidebar: () => void;
}

const year = moment().year();

const Sidebar: React.FC<SidebarProps> = ({ isOpen, user, toggleSidebar }) => {
  const [categories, setCategories] = useState<Category[]>([]);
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

  return (
    <>
      <div className="">
        <div
          className={
            isOpen
              ? "absolute top-[10rem] md:top-[7rem] lg:top-0 bottom-0 left-0 right-0 lg:z-0 z-40 lg:relative"
              : "hidden"
          }
        >
          <div className="h-screen overflow-y-auto scroll-smooth scrollbar-hide mb-7">
            {!user && (
              <>
                <div
                  className={`flex flex-col h-[100vh] bg-white text-black ${
                    isOpen ? "w-60 " : "w-0"
                  } transition-all duration-300`}
                >
                  <div className="flex flex-col space-y-4 text-black">
                    <Link to="/">
                      <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                        <div className="px-6 text-[1.1rem]">
                          <FaHome />
                        </div>
                        <div className="">Home</div>
                      </div>
                    </Link>

                    {/* <Link to="/trending/content">
                <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                  <div className="px-6 text-[1.1rem]">
                    <MdTrendingUp />
                  </div>
                  <div className="">Trending</div>
                </div>
              </Link> */}

                    {categories.map((category, id) => (
                      <div
                        key={id}
                        onClick={() => handleRoute(category.id)}
                        className="flex justify-start items-center pt-4 hover:text-purple-800 cursor-pointer"
                      >
                        <div className="px-6 text-[1.1rem]">
                          <CgEditBlackPoint />
                        </div>
                        <div className="capitalize">{category.name}</div>
                      </div>
                    ))}

                    <Link to="/content/document">
                      <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                        <div className="px-6 text-[1.1rem]">
                          <FaBlogger />
                        </div>
                        <div className="">Blog</div>
                      </div>
                    </Link>

                    <hr />

                    <Link to="/">
                      <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                        <div className="px-6 text-[1.1rem]">
                          <MdHelpOutline />
                        </div>
                        <div className="">Help</div>
                      </div>
                    </Link>

                    <Link to="/aboutUs">
                      <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                        <div className="px-6 text-[1.1rem]">
                          <MdOutlineStickyNote2 />
                        </div>
                        <div className="">About us</div>
                      </div>
                    </Link>

                    <hr />
                    <br />
                    <br />
                    <div className="px-4 text-[0.7rem] md:text-[1rem]">
                      <p>
                        <Link to="">Copyright</Link> |{" "}
                        <Link to="">Gospel Creators</Link> <br />|{" "}
                        <Link to="">Advertise</Link>
                      </p>
                      <br />
                      <br />
                      <p>&#169; Love Channel {year}</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {user?.accountType === "user" && (
              <div
                className={`flex flex-col bg-white text-black ${
                  isOpen ? "w-60" : "w-0"
                } transition-all duration-300`}
              >
                <div className="flex flex-col space-y-4 text-black">
                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <FaHome />
                      </div>
                      <div className="">Home</div>
                    </div>
                  </Link>
                  {/* <Link to="/trending/content">
                  <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                    <div className="px-6 text-[1.1rem]">
                      <MdTrendingUp />
                    </div>
                    <div className="">Trending</div>
                  </div>
                </Link> */}

                  {categories.map((category, id) => (
                    <div
                      key={id}
                      onClick={() => handleRoute(category.id)}
                      className="flex justify-start items-center pt-4 hover:text-purple-800 cursor-pointer"
                    >
                      <div className="px-6 text-[1.1rem]">
                        <CgEditBlackPoint />
                      </div>
                      <div className="capitalize">{category.name}</div>
                    </div>
                  ))}

                  <Link to="/content/Document">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <FaBlogger />
                      </div>
                      <div className="">Blog</div>
                    </div>
                  </Link>

                  {user && (
                    <Link to={`/${user.id}/following/channel`}>
                      <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                        <div className="px-6 text-[1.1rem]">
                          <SlUserFollowing />
                        </div>
                        <div className="">Following</div>
                      </div>
                    </Link>
                  )}

                  {user && (
                    <>
                      <hr />
                      <div className="px-6 text-[1.1rem] pt-4">Dashboard</div>
                      <hr />
                      <Link to={`/dashboard/select-upload-type/${user.id}`}>
                        <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                          <div className="px-6 text-[1.1rem]">
                            <MdOutlineCloudUpload />
                          </div>
                          <div className="">Upload</div>
                        </div>
                      </Link>

                      <Link to={`/main/channel/${user.id}/main`}>
                        <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                          <div className="px-6 text-[1.1rem]">
                            <GrChannel />
                          </div>
                          <div className="">My Channel</div>
                        </div>
                      </Link>

                      <Link to="/">
                        <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                          <div className="px-6 text-[1.1rem]">
                            <CiSaveDown2 />
                          </div>
                          <div className="">Saved Content</div>
                        </div>
                      </Link>

                      <Link to="/">
                        <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                          <div className="px-6 text-[1.1rem]">
                            <MdHistory />
                          </div>
                          <div className="">History</div>
                        </div>
                      </Link>

                      <hr />

                      <Link to="/">
                        <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                          <div className="px-6 text-[1.1rem]">
                            <MdSettings />
                          </div>
                          <div className="">Settings</div>
                        </div>
                      </Link>

                      <Link to="/">
                        <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                          <div className="px-6 text-[1.1rem]">
                            <CgProfile />
                          </div>
                          <div className="">Profile</div>
                        </div>
                      </Link>
                    </>
                  )}

                  <hr />
                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <MdHelpOutline />
                      </div>
                      <div className="">Help</div>
                    </div>
                  </Link>

                  <Link to="/aboutUs">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <MdOutlineStickyNote2 />
                      </div>
                      <div className="">About us</div>
                    </div>
                  </Link>
                  <hr />
                  <br />
                  <br />
                  <div className="px-4 text-[0.7rem] md:text-[1rem]">
                    <p>
                      <Link to="">Copyright</Link> |{" "}
                      <Link to="">Gospel Creators</Link> <br />|{" "}
                      <Link to="">Advertise</Link>
                    </p>
                    <br />
                    <br />
                    <p>&#169; Love Channel {year}</p>
                  </div>
                </div>
              </div>
            )}

            {(user?.accountType === "admin" ||
              user?.accountType === "super_admin") && (
              <div
                className={`flex flex-col bg-white text-black ${
                  isOpen ? "w-60" : "w-0"
                } transition-all duration-300`}
              >
                <div className="flex flex-col space-y-4 text-black">
                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <FaHome />
                      </div>
                      <div className="">Home</div>
                    </div>
                  </Link>

                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <RiMusic2Line />
                      </div>
                      <div className="">Channel</div>
                    </div>
                  </Link>

                  <Link to="/Tags/home">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <SiYoutubeshorts />
                      </div>
                      <div className="">Tags</div>
                    </div>
                  </Link>

                  <Link to="/gift/home">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                      <HiGift />
                      </div>
                      <div className="">Gift</div>
                    </div>
                  </Link>

                  <Link to="/category/home">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <FaLayerGroup />
                      </div>
                      <div className="">Categories</div>
                    </div>
                  </Link>

                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <FaVideo />
                      </div>
                      <div className="">Support</div>
                    </div>
                  </Link>
                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <SlUserFollowing />
                      </div>
                      <div className="">Settings</div>
                    </div>
                  </Link>

                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <MdHistory />
                      </div>
                      <div className="">Advertisement</div>
                    </div>
                  </Link>

                  <>
                    <Link to="/">
                      <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                        <div className="px-6 text-[1.1rem]">
                          <CgProfile />
                        </div>
                        <div className="">Profile</div>
                      </div>
                    </Link>
                  </>

                  <hr />
                  <Link to="/">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <MdHelpOutline />
                      </div>
                      <div className="">Help</div>
                    </div>
                  </Link>

                  <Link to="/aboutUs">
                    <div className="flex justify-start items-center pt-4 hover:text-purple-800">
                      <div className="px-6 text-[1.1rem]">
                        <MdOutlineStickyNote2 />
                      </div>
                      <div className="">About us</div>
                    </div>
                  </Link>
                  <hr />
                  <br />
                  <br />
                  <div className="px-4 text-[0.7rem] md:text-[1rem]">
                    <p>
                      <Link to="">Copyright</Link> |{" "}
                      <Link to="">Gospel Creators</Link> <br />|{" "}
                      <Link to="">Advertise</Link>
                    </p>
                    <br />
                    <br />
                    <p>&#169; Love Channel {year}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
