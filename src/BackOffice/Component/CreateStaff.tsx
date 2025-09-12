import React, { useEffect, useState } from "react";
import quotes from "../../FrontOffice/Services/quotes.json";
import { Link, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select, { SingleValue } from "react-select";
import CountyJson from "../../countrySatate.json";
import { toast } from "react-toastify";
import axios from "axios";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai"; // Import eye and eye-off icons from react-icons/ai
import moment from "moment";
import Cookies from "js-cookie";
import { baseURL } from "../../firebase";
import { getRandomString } from "../../utils/getString";

type StateType = {
  name: string;
  label: string;
};

type CountryType = {
  value: string;
  label: string;
  name: string; // Add name property
  states: StateType[];
};

const Register: React.FC = () => {
  const [quote, setQuote] = useState("");
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [firstName, setfirstName] = useState("");
  const [LastName, setLastName] = useState("");
  const [loading, setloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [phone, setPhone] = useState("");

  const navigate = useNavigate();
  useEffect(() => {
    const randomQuote =
      quotes.quotes[Math.floor(Math.random() * quotes.quotes.length)];
    setQuote(randomQuote);
  }, []);



  const HandleCreateAccount = async (e: any) => {
    e.preventDefault();


    if (
      !firstName ||
      !LastName ||
      !email ||
      !phone
    ) {
      return toast.error("parse error");
    }

    const password = getRandomString(5,"123456780")
    setloading(true);
    const respose = await axios.post(baseURL + "v1/user", {
      first_name: firstName,
      last_name: LastName,
      phone_number: phone,
      email: email,
      accountType: "admin",
      isActive: true,
      permission: "admin",
      image: "",
      isEmailSent: true,
      isEmailVerified: false,
      businessCert: "",
      merdcert: "",
      addressEvident: "",
      identityEvident: "",
      dob: "",
      age: 11,
      country: "",
      state: "",
      password: password,
    });
    if (respose.data.status) {
      toast.success(respose.data.message);
      setloading(false)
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
              <h1 className="text-2xl font-bold text-black">
                Create New Staff Account
              </h1>
            </div>

            <form name="signin" className="space-y-4">
              <label className="mb-3">Enter your name</label>
              <br />
              <div className="">
                <input
                  type="text"
                  className="w-full p-3 rounded-lg  border"
                  placeholder="First Name"
                  onChange={(e) => setfirstName(e.target.value)}
                  value={firstName}
                />
              </div>

              <div className="">
                <input
                  type="text"
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full p-3 rounded-lg border"
                  placeholder="Last Name"
                  value={LastName}
                />
              </div>
              <br />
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

              <br />
              <label className="mb-3">Enter your Mobile Number</label>
              <div className="">
                <input
                  type="tel"
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-3 rounded-lg  border"
                  placeholder="Mobile Number"
                  value={phone}
                />
              </div>
              <div className="flex items-center justify-between">
                <>
                <button
                  disabled={loading}
                  onClick={()=>navigate(-1)}
                  className="px-5 py-2 text-white bg-black rounded-lg shadow-md cursor-pointer"
                >
                  Back
                </button></>
                <button
                  disabled={!firstName || !LastName || !email || !phone}
                  onClick={HandleCreateAccount}
                  className="px-5 py-2 text-white bg-primary rounded-lg shadow-md cursor-pointer"
                >
                  {loading ? "Please wait ... " :"Create Account"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Register;
