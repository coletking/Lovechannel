import React, { useEffect, useState } from "react";
import Sidebar from "./Component/Sidebar";
import MainContent from "./Component/LandingPageContent";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import Navbar from "./Component/Navbar";
import { getloginUser } from "./Services/getUser";
import { userModel } from "../Types/userInterface";
import SplashScreen from "./Component/LoadingScreen";
import TagSelectionModal from "./Component/TagSelectionModal";
import { useNavigate } from "react-router-dom";
function AboutUS() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setloading] = useState(true);
  const [user, setuser] = useState<userModel | null>(null);
  const navigate = useNavigate();
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  const [isModalOpen, setIsModalOpen] = useState(true);

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const getUser = async () => {
    setloading(true);
    const useruser = await getloginUser();
   if (useruser && !useruser?.isActive) {
      navigate("/login");
      return;
    }
    if (!useruser?.istagSelected && useruser) {
      setIsModalOpen(true);
    }
    setuser(user);
    setloading(false);
  };
  useEffect(() => {
    getUser();
  }, []);

  const [isFixed, setIsFixed] = useState(false);

  // Toggle sidebar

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
          <div className={isFixed ? "fixed top-0 left-0 w-full z-50" : ""}>
            <Navbar
              userdata={user}
              toggleSidebar={toggleSidebar}
              isOpen={isOpen}
            />
          </div>

          <div className={`pt-${isFixed ? "16" : "0"}`}>
            <div className="flex flex-col justify-center items-center w-full  overflow-y-scroll scrollbar-hidden">
              <img
                src="/image/b2.png"
                alt=""
                className=" max-h-[80vh] w-full m-auto"
              />
              <section className="p-4">
                <h1 className="text-3xl font-bold text-center">
                  About Love Channel
                </h1>
                <p className=" mt-4 max-w-4xl mx-auto">
                  We are your go-to destination delivering fresh impactful
                  contents, like tech reviews, lifestyle tips, DIY projects,
                  gaming content, cooking tutorials, amongst others. We provide
                  engaging, informative, and entertaining videos that cater to
                  our audience. Our goal is to develop, inspire, educate, and
                  entertain our community of passionate positive disruptors! We
                  also offer high-quality, innovative products designed to make
                  your life easier, more enjoyable, and stylish.
                </p>
                <p className="mt-4 max-w-4xl mx-auto">
                  We specialize in home essentials, electronics, fitness gear,
                  beauty products, to mention a few, offering the latest trends
                  and top-notch customer service. Our mission is to provide
                  affordable, durable, and efficient solutions that fit
                  seamlessly into your daily routine, so you can explore our
                  collection and find the perfect products to suit your needs!
                </p>
              
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AboutUS;
