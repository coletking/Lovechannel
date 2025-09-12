import React, { useContext, useEffect, useState } from "react";
import quotes from "./Services/quotes.json";
import { Link, useNavigate, useParams } from "react-router-dom";
import "react-datepicker/dist/react-datepicker.css";
import "../styles/DatePicker.css";
import { toast } from "react-toastify";
import axios from "axios";
import { baseURL } from "../firebase";
import { userModel } from "../Types/userInterface";
import Cookies from "js-cookie";
import { getloginUser } from "./Services/getUser";
import SplashScreen from "./Component/LoadingScreen";
import { useAuth } from "./Services/AuthContext";
import { setYear } from "react-datepicker/dist/date_utils";

const Validator: React.FC = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState("");
  const [otp, setOtp] = useState<string[]>(new Array(5).fill(""));
  const [user, setUser] = useState<userModel | null>(null);
  const [Lloading, setloading] = useState(false);
  const [isfeteching, setIsfecthing] = useState(false);
  const { login, loading , setLoading } = useAuth(); // Destructure login from AuthContext

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const value = e.target.value;
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Move to the next input field if current field is filled
      if (value && index < 4) {
        (document.getElementById(`otp-${index + 1}`) as HTMLElement)?.focus();
      }
    }
  };

  const getUser = async () => {
    setIsfecthing(true);
    setloading(true)
    const user = (await getloginUser()) as userModel | null;
    if (!user) {
      navigate("/");
      setloading(false)
      return;
    }
    if (user.isEmailSent && user.isEmailVerified && user.isActive) {
      const storetoken = Cookies.get("valoicprovakdj");
      login(storetoken as string, user.accountType, user);
      setloading(false)
      if(user.accountType === "admin" || user.accountType === "super_admin"){
        navigate(`/admin/dashboard/${user.id}`);
      }else{
        navigate("/");
      }
     
    } else if (!user.isActive) {
      navigate("/inactive");
    }
    setUser(user);
    setIsfecthing(false);
    setloading(false)
  };

  useEffect(() => {
    getUser();
  }, []);

  useEffect(() => {
    const randomQuote =
      quotes.quotes[Math.floor(Math.random() * quotes.quotes.length)];
    setQuote(randomQuote);
  }, []);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (otp.length !== 5) {
      toast.error("Please enter 5 digit OTP");
      return;
    }
    setloading(true);
    const key = token;
    try {
      const response = await axios.post(
        baseURL + "v1/user/verify",
        { code: otp.join("") }, // this is the request body
        {
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!response?.data.status) {
        toast.error(response.data.message);
        setloading(false);
        return;
      }
      setUser(response.data.user);
      Cookies.set("valoicprovakdj", token as string, { expires: 7 }); // Expires in 7 days
      // Navigate to dashboard
      navigate("/");
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
    setloading(false);
  };

  return (
    <>
      {isfeteching && <SplashScreen />}
      {!isfeteching && (
        <main
          className="bg-cover bg-no-repeat"
          style={{ backgroundImage: `url("/image/b1.jpg")` }}
        >
          <div className="flex items-center justify-center min-h-screen w-full bg-[#ffffffa0]">
            <div className="container mx-auto max-w-lg  ">
              <img
                src="/image/logo2.png"
                alt="Logo"
                className="mx-auto mb-4  h-20"
              />
              <p className="mb-4 text-center font-bold italic text-[0.7rem] text-gray-900">
                {quote}
              </p>
              <div className="bg-white m-auto p-8 rounded-lg shadow-lg max-w-md w-full">
                <h2 className="text-2xl font-bold mb-4 text-center">
                  Create Account
                </h2>
                <p className="text-gray-700 text-center mb-4">
                  We sent a verification code to your email. Please type in the
                  code to verify your email address.
                </p>
                <div className="flex justify-center  space-x-2 mb-4">
                  {otp.map((value, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength={1}
                      value={value}
                      onChange={(e) => handleChange(e, index)}
                      className="w-9 h-9 md:w-12 md:h-12 text-center border border-gray-300 rounded-md text-xl focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  ))}
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={Lloading}
                  className="w-full bg-purple-500 text-white py-2 rounded-md hover:bg-purple-600 transition duration-200"
                >
                  {Lloading ? "Please wait" : "Verify"}
                </button>
              </div>

              <div className="text-center p-7 text-primary-dark hover:underline">
                <Link to="/">Back Home </Link>
              </div>
            </div>
          </div>
        </main>
      )}
    </>
  );
};

export default Validator;
