import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaCheckCircle } from "react-icons/fa"; // Checkmark icon

const SuccessModal: React.FC<{ onClose: () => void, path:string }> = ({ onClose , path}) => {
  const navigate = useNavigate();



  const handleClose = () => {
    onClose(); // Handle onClose
    navigate(`${path}`); // Navigate to the path passed as a param
  };



  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md text-center shadow-lg relative">
        {/* Fireworks Container */}
        <div id="fireworks-container" />

        {/* Icon */}
        <FaCheckCircle className="text-green-500 text-6xl mx-auto mb-4 animate-pulse" />

        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Blog posted successfully!
        </h2>
        {/* <p className="text-gray-600 mb-6">
          Your blog is waiting for admin approval.
        </p> */}

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 focus:outline-none transition duration-300"
        >
          Close
        </button>

     
      </div>
    </div>
  );
};

export default SuccessModal;
