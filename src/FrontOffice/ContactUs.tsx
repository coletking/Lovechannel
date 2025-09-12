import React, { useEffect, useState } from "react";
import Sidebar from "./Component/Sidebar";
import MainContent from "./Component/LandingPageContent";
import Navbar from "./Component/Navbar";
import { getloginUser } from "./Services/getUser";
import { userModel } from "../Types/userInterface";
import SplashScreen from "./Component/LoadingScreen";
import TagSelectionModal from "./Component/TagSelectionModal";
import { useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import ReCAPTCHA from "react-google-recaptcha"; // ReCAPTCHA component
import axios from "axios";
import { baseURL } from "../firebase";
import { toast } from "react-toastify";

function ContactUs() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<userModel | null>(null);
  const navigate = useNavigate();
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  const [isModalOpen, setIsModalOpen] = useState(true);
  const closeModal = () => {
    setIsModalOpen(false);
  };

  // Contact form fields
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // const [captchaVerified, setCaptchaVerified] = useState(false);

  // Honeypot field to prevent spam
  const [honeypot, setHoneypot] = useState("");

  const getUser = async () => {
    setLoading(true);
    const useruser = await getloginUser();
    if (useruser && !useruser?.isActive) {
      navigate("/login");
      return;
    }
    if (useruser?.istagSelected && useruser) {
      setIsModalOpen(true);
    }
    setUser(user);
    setLoading(false);
  };

  useEffect(() => {
    getUser();
  }, []);

  // const handleCaptchaChange = (value: string | null) => {
  //   setCaptchaVerified(!!value); // Set to true if captcha is verified
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent form submission if ReCAPTCHA not verified
    // if (!captchaVerified) {
    //   alert("Please complete the CAPTCHA");
    //   return;
    // }

    // Honeypot check to stop bots (should remain empty)
    if (honeypot) {
      toast.error("Bot detected!");
      return;
    }

    setIsLoading(true)
    try {
      // Sanitize inputs
      const sanitizedFullName = DOMPurify.sanitize(fullName);
      const sanitizedPhoneNumber = DOMPurify.sanitize(phoneNumber);
      const sanitizedEmail = DOMPurify.sanitize(email);
      const sanitizedMessage = DOMPurify.sanitize(message);

      const response = await axios.post(baseURL + "v1/transaction/contact", {
        fullName: sanitizedFullName,
        phoneNumber: sanitizedPhoneNumber,
        email: sanitizedEmail,
        message: sanitizedMessage,
      });

      toast.info(response.data.message);
      // Clear the form fields after successful submission
      setFullName("");
      setPhoneNumber("");
      setEmail("");
      setMessage("");
    } catch (error) {
      console.error("Error submitting form: ", error);
      toast.error("Error sending message. Please try again.");
    }
    setIsLoading(false)
  };

  return (
    <div>
      {loading && <SplashScreen />}
      {!loading && (
        <>
          <div>
            <Navbar
              userdata={user}
              toggleSidebar={toggleSidebar}
              isOpen={isOpen}
            />
          </div>
          <div className="w-full">
            <div className="">
              <img
                src="/image/b2.png"
                alt=""
                className="max-h-[80vh] w-full m-auto"
              />
              <section className=" p-4  ">
                <h1 className="text-3xl font-bold text-center mb-6">
                  About Love Channel
                </h1>

                {/* Honeypot Field - should remain empty */}
                <input
                  type="text"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  style={{ display: "none" }}
                />

                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter a number you would like us to reach you with"
                    required
                  />
                </div>

                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Enter an email you'd like us to contact you with"
                    required
                  />
                </div>

                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium">
                    Your Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Ask us anything"
                    required
                    maxLength={500}
                  />
                </div>

                {/* Add ReCAPTCHA */}
                {/* <div className="mb-6 text-center">
                    <ReCAPTCHA
                      sitekey="your-site-key-here" // Use your own Google reCAPTCHA site key
                      onChange={handleCaptchaChange}
                    />
                  </div> */}

                <div className="text-center">
                  <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700"
                  >
                    {isLoading ? "Processing ..." : "Send Message"}
                  </button>
                </div>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ContactUs;
