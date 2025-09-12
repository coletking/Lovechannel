import { useState, useEffect } from "react";
import Sidebar from "./Component/Sidebar";
import Navbar from "./Component/Navbar";
import { userModel } from "../Types/userInterface";
import SplashScreen from "./Component/LoadingScreen";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "./Services/AuthContext";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import TagGrid from "./Component/TagGrid";
import ViewContentMian from "./Component/ViewTagesCOntane";
import BlogContentPage from "./Component/BlogContentPage";

function MainHome() {
  const { user_id, category, subCategory } = useParams();
  const [isOpen, setIsOpen] = useState(false);
  const [isFixed, setIsFixed] = useState(false);
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  // Monitor screen height to decide when to fix the Navbar
  useEffect(() => {
    const handleResize = () => {
      setIsFixed(window.innerHeight >= (110 * window.innerHeight) / 100);
    };

    // Initial check
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div>
      {loading && <SplashScreen />}
      {!loading && (
        <>
          {/* Navbar Wrapper */}
          <div className={isFixed ? "fixed top-0 left-0 w-full z-50" : ""}>
            <Navbar
              userdata={user}
              toggleSidebar={toggleSidebar}
              isOpen={isOpen}
            />
          </div>

          {/* Content Wrapper */}
          <div className={`pt-${isFixed ? "16" : "0"}`}>
            <div className="flex">
              <div className="w-full">
               {/* // {category !== "blog" && <TagGrid user={user as userModel} />} */}
                <div className="flex-grow px-2 md:px-6 h-[100vh] overflow-y-auto scroll-smooth scrollbar-hide mb-7">
                
                  {category !== "blog" && (
                    <ViewContentMian
                      category={category as string}
                      user={user as userModel}
                      subcategory={subCategory as string}
                    />
                  )}

                  {category === "blog" && (
                    <BlogContentPage
                      category={category as string}
                      user={user as userModel}
                      subcategiory={subCategory as string}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default MainHome;
