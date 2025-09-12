import React, { useEffect, useState } from "react";
import quotes from "./Services/quotes.json";
import { Link, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select, { SingleValue } from "react-select";
import "../styles/DatePicker.css";
import { toast } from "react-toastify";
import axios from "axios";
import { baseURL } from "../firebase";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai"; // Import eye and eye-off icons from react-icons/ai
import Cookies from "js-cookie";


const Register: React.FC = () => {
  const [quote, setQuote] = useState("");
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("");
  const [loading, setloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [confirmPassword, setConfirmpassword] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    const randomQuote =
      quotes.quotes[Math.floor(Math.random() * quotes.quotes.length)];
    setQuote(randomQuote);
  }, []);



  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (password.match(/[A-Z]/)) strength += 1;
    if (password.match(/[a-z]/)) strength += 1;
    if (password.match(/\d/)) strength += 1;
    if (password.match(/[@$!%*?&]/)) strength += 1;
    return strength;
  };

  const strength = getPasswordStrength(password);
  const isPasswordStrong = strength === 5;


  const HandleCreateAccount = async (e: any) => {
    e.preventDefault();
    if (
   
      !email 
    ) {
      return toast.error("parse error");
    }

    setloading(true)
    const respose = await axios.post(baseURL + "v1/user/reset-password", {
      email: email,
      password
    });
    if (respose.data.status) {
      toast.success(respose.data.message);
   
      navigate(`/auth/reset/${respose.data.userCredential.id}`);
      return;
    }
    toast.error(respose.data.message);
    setloading(false);
  };

  const handleEmailChange = (e: any) => {
    const value = e.target.value;
    setEmail(value);
    if (!/\S+@\S+\.\S+/.test(value)) {
      setEmailError("Please enter a valid email address.");
    } else {
      setEmailError("");
    }
  };

  return (
    <main
      className="bg-cover bg-no-repeat"
      style={{ backgroundImage: `url("/image/b1.jpg")` }}
    >
      <div className="flex items-center justify-center min-h-screen bg-[#ffffffa0]">
        <div className="container mx-auto max-w-lg  ">
          <img
            src="/image/logo2.png"
            alt="Logo"
            className="mx-auto mb-4  h-20"
          />
          <p className="mb-4 text-center font-bold italic text-[0.7rem] text-gray-900">
            {quote}
          </p>
          <section className="space-y-8 p-8 bg-white shadow-lg rounded-lg">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-black">Forgot Password</h1>
              <p className="text-base text-black">
                Dont't have an account ? {" "}
                <Link to="/register" className="text-primary hover:underline">
                  Register
                </Link>
              </p>
            </div>

           
              <form name="signin" className="space-y-4">
              <label className="mb-3">Enter your email</label>
                <div className="">
                  <input
                    type="email"
                    onChange={(e) => handleEmailChange(e)}
                    className="w-full p-3 rounded-lg border"
                    placeholder="Email"
                    value={email}
                  />
                  {emailError && <p className="text-red-500">{emailError}</p>}
                </div>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full p-3 rounded-lg border"
                    placeholder="Password"
                    onChange={(e) => setPassword(e.target.value)}
                    value={password}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                    onClick={togglePasswordVisibility}
                  >
                    {showPassword ? (
                      <AiOutlineEye className="h-5 w-5 text-gray-500" />
                    ) : (
                      <AiOutlineEyeInvisible className="h-5 w-5 text-gray-500" />
                    )}
                  </button>
                </div>

                {/* Confirm Password Input */}
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    onChange={(e) => setConfirmpassword(e.target.value)}
                    className="w-full p-3 rounded-lg border"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                    onClick={togglePasswordVisibility}
                  >
                    {showPassword ? (
                      <AiOutlineEye className="h-5 w-5 text-gray-500" />
                    ) : (
                      <AiOutlineEyeInvisible className="h-5 w-5 text-gray-500" />
                    )}
                  </button>
                </div>

                {!isPasswordStrong && (
                  <p className="text-red-500 text-[0.7rem]">
                    Password must be at least 8 characters long and contain at
                    least one capital letter, one small letter, one number, and
                    one special character.
                  </p>
                )}
                {password !== confirmPassword && (
                  <p className="text-red-500">Passwords do not match</p>
                )}

       
            
                <div className="flex items-center justify-between">
                  <Link to="/reset-password">
                  <div className="text-primary hover:underline">Login ?</div>
                  </Link>
                  <button
                    disabled={!email || loading}
                    onClick={HandleCreateAccount}
                    className="px-5 py-2 text-white bg-primary rounded-lg shadow-md cursor-pointer"
                  >
                  {loading ? "Please wait ..." : "Proceed"}  
                  </button>
                </div>
              </form>
      

          </section>

          <div className="text-center p-7 text-primary-dark hover:underline">
            <Link to="/">Back Home </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Register;
