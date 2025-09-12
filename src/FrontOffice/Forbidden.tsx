import React, { useEffect, useState } from "react";
import quotes from "./Services/quotes.json";
import { Link, useNavigate, useParams } from "react-router-dom";
;

const Forbidden: React.FC = () => {
 const navigate = useNavigate()
  const [quote, setQuote] = useState("");


  useEffect(() => {
    const randomQuote =
      quotes.quotes[Math.floor(Math.random() * quotes.quotes.length)];
    setQuote(randomQuote);
  }, []);

  return (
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
          
            <p className="text-gray-700 text-center mb-4">
            Your account has been suspended. Please contact support at  for assistance.
            </p>
        
          </div>

          <div className="text-center p-7 text-primary-dark hover:underline">
            <Link to="/">Back Home </Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Forbidden;
