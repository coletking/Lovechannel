import React, { useEffect, useState } from "react";
import quotes from "./Services/quotes.json";
import { Link, useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select, { SingleValue } from "react-select";
import "../styles/DatePicker.css";
import CountyJson from "../countrySatate.json";
import { toast } from "react-toastify";
import axios from "axios";
import { baseURL } from "../firebase";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai"; // Import eye and eye-off icons from react-icons/ai
import moment from "moment";
import Cookies from "js-cookie";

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
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmpassword] = useState("");
  const [loading, setloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [phone, setPhone] = useState("");
  const [checked, setChecked] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<
    CountryType | undefined | any
  >(undefined);
  const [selectedState, setSelectedState] = useState<
    SingleValue<StateType> | undefined | any
  >(undefined);

  const data = CountyJson;
  const navigate = useNavigate();
  useEffect(() => {
    const randomQuote =
      quotes.quotes[Math.floor(Math.random() * quotes.quotes.length)];
    setQuote(randomQuote);
  }, []);

  const NextStep = () => {
    setStep(step + 1);
  };

  const PrevStep = () => {
    setStep(step - 1);
  };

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

  const age = moment().diff(moment(dateOfBirth), "years");
  const dateOBirth = moment(dateOfBirth as Date).format("DD/MM/YYYY");
  const HandleCreateAccount = async (e: any) => {
    e.preventDefault();
    const selectedstated =
      selectedState === null ? "unspecified" : selectedState.value;

    if (!checked) {
      toast.error("Please accept our terms and conditions");
    }
    if (
      !firstName ||
      !LastName ||
      !email ||
      !dateOfBirth ||
      !selectedCountry ||
      !phone ||
      !checked ||
      password !== confirmPassword
    ) {
      return toast.error("parse error");
    }

    setloading(true);
    const respose = await axios.post(baseURL + "v1/user", {
      first_name: firstName,
      last_name: LastName,
      phone_number: phone,
      email: email,
      accountType: "user",
      isActive: true,
      permission: "user",
      image: "",
      isEmailSent: true,
      isEmailVerified: false,
      businessCert: "",
      merdcert: "",
      addressEvident: "",
      identityEvident: "",
      dob: dateOBirth,
      age: age,
      country: selectedCountry.value,
      state: selectedstated,
      password: password,
    });
    if (respose.data.status) {
      toast.success(respose.data.message);
      Cookies.set("valoicprovakdj", respose.data.token);
      navigate(`/auth/checker/${respose.data.token}`);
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
                {step === 3 ? "Terms and Conditions" : "Create Account"}
              </h1>
              {step !== 3 && (
                <p className="text-base text-black">
                  Existing user?{" "}
                  <Link to="/login" className="text-primary hover:underline">
                    Login
                  </Link>
                </p>
              )}
            </div>

            {step === 0 && (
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
                <div className="flex items-center justify-end">
                  <></>
                  <button
                    disabled={!firstName || !LastName || !email || !phone}
                    onClick={NextStep}
                    className="px-5 py-2 text-white bg-primary rounded-lg shadow-md cursor-pointer"
                  >
                    Next {" >"}
                  </button>
                </div>
              </form>
            )}

            {step === 1 && (
              <form name="signin" className="space-y-4">
                {/* Password Input */}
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
                  <button
                    onClick={PrevStep}
                    className="px-5 py-2 text-white bg-primary-dark rounded-lg shadow-md cursor-pointer"
                  >
                    {"< "} Previous
                  </button>
                  <button
                    disabled={
                      !firstName ||
                      !LastName ||
                      !email ||
                      !phone ||
                      password !== confirmPassword
                    }
                    onClick={NextStep}
                    className="px-5 py-2 text-white bg-primary rounded-lg shadow-md cursor-pointer"
                  >
                    Next {" >"}
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <form name="details" className="space-y-4">
                <label className="mb-3">Select Date of Birth</label>
                <div className="w-full">
                  <DatePicker
                    selected={dateOfBirth}
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    onChange={(date) => setDateOfBirth(date)}
                    maxDate={new Date()}
                    className="w-full p-3 rounded-lg border"
                    placeholderText="Select Date of Birth"
                  />
                </div>
                <br />
                {/* Country selection */}
                <label className="mb-3">Select Country</label>
                <div className="">
                  <Select
                    options={data.map((country) => ({
                      value: country.name,
                      label: country.name,
                      states: country.states.map((state) => ({
                        value: state.name,
                        label: state.name,
                      })),
                    }))}
                    value={selectedCountry}
                    onChange={(selectedOption: SingleValue<CountryType>) => {
                      setSelectedCountry(selectedOption);
                      setSelectedState(null); // Reset state selection
                    }}
                    className="w-full p-3 rounded-lg border"
                    placeholder="Select Country"
                  />
                </div>

                {/* State selection */}
                {selectedCountry && selectedCountry.states.length > 0 && (
                  <>
                    <label className="mb-3">Select State</label>
                    <div className="">
                      <Select
                        options={selectedCountry.states}
                        value={selectedState}
                        onChange={(selectedOption) =>
                          setSelectedState(selectedOption)
                        }
                        className="w-full p-3 rounded-lg border"
                        placeholder="Select State"
                      />
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between">
                  <button
                    onClick={PrevStep}
                    className="px-5 py-2 text-white bg-primary-dark rounded-lg shadow-md cursor-pointer"
                  >
                    {"< "} Previous
                  </button>
                  <button
                    disabled={
                      !firstName ||
                      !LastName ||
                      !email ||
                      !dateOfBirth ||
                      !selectedCountry ||
                      !phone ||
                      loading ||
                      password !== confirmPassword
                    }
                    onClick={NextStep}
                    className="px-5 py-2 text-white bg-primary rounded-lg shadow-md cursor-pointer"
                  >
                    {loading ? "Please wait ..." : ` Next ${" >"}`}
                  </button>
                </div>
              </form>
            )}

            {step === 3 && (
              <form name="details" className="space-y-4">
                <div className="">
                  <p>
                    Welcome to Love Channel. By registering and using our
                    platform, you agree to comply with the following terms and
                    conditions. Users must register an account to create
                    channels, upload videos, and stream content. Account
                    registration requires providing accurate and complete
                    information, and you are responsible for maintaining the
                    confidentiality of your account credentials. Users can
                    upload videos to their channels, and all content must adhere
                    to our community guidelines, promoting respectful,
                    gospel-centric, or moral contents. Uploading exploitative,
                    harmful, or inappropriate content will result in the
                    automatic banning of the channel. Only registered users can
                    create and view streams, which must comply with our content
                    policies. Any violation will lead to appropriate action,
                    including but not limited to suspension or termination of
                    the streaming privileges.
                  </p>
                  <br />
                  <p>
                    Users wishing to advertise on our platform must contact the
                    admin directly. Unauthorized advertisements are prohibited
                    and will be removed without notice. User accounts are
                    personal and non-transferable; sharing or transferring
                    account access to another individual is strictly prohibited
                    and may result in account termination. Users must comply
                    with all applicable laws and our platform's policies. We are
                    not liable for any content uploaded by users; users are
                    solely responsible for their uploaded content and any
                    consequences arising from it.
                  </p>
                  <br />

                  <p>
                    VISION An atmosphere that fosters a vibrant, morally safe
                    community, inspiring and uplifting individuals in love, with
                    physical, emotional, and spiritual empowerment, to
                    authentically impact the world in a positive way. By using
                    our website, you acknowledge that you have read, understood,
                    and agree to be bound by these terms and conditions. If you
                    do not agree with any part of these terms, you must not
                    use our platform.
                  </p>
                  <br />
                  <p>
                    By using our website, you acknowledge that you have read,
                    understood, and agree to be bound by these terms and
                    conditions. If you do not agree with any part of these
                    terms, you must not use our platform.
                  </p>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="acceptTerms"
                    name="acceptTerms"
                    required
                    className="mr-2"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                  />
                  <label htmlFor="acceptTerms">
                    I accept the terms and conditions
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={PrevStep}
                    className="px-5 py-2 text-white bg-primary-dark rounded-lg shadow-md cursor-pointer"
                  >
                    {"< "} Previous
                  </button>
                  <button
                    disabled={
                      !firstName ||
                      !LastName ||
                      !email ||
                      !dateOfBirth ||
                      !selectedCountry ||
                      !phone ||
                      loading ||
                      password !== confirmPassword ||
                      !checked
                    }
                    onClick={HandleCreateAccount}
                    style={
                      !checked
                        ? { backgroundColor: "gray", cursor: "not-allowed" }
                        : {}
                    }
                    className="px-5 py-2 text-white bg-primary rounded-lg shadow-md cursor-pointer"
                  >
                    {loading ? "Please wait ..." : `Create Account`}
                  </button>
                </div>
              </form>
            )}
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
