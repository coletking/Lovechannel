import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { getCookies } from "../Services/getUser";
import { baseURL } from "../../firebase";
import { getChannal } from "../Services/channel";
interface user {
  id: string;
}
const ApprealContent = ({id}:user) => {
  const [showModal, setShowModal] = useState(false);
  const [subject, setSubject] = useState("");
  const [appealText, setAppealText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUnderReview, setIsUnderReview] = useState(false);


  const getcon = async()=>{
    const cha  = await getChannal(id)
    if(cha.isOnAppeal){
      setIsUnderReview(true)
    }
  }
  useEffect(() => {
    getcon() 
  }, [])
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {

    if(isUnderReview){
      toast.error("Channel appeal is under review please contact support")
      return 
    }
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFormSubmit = async () => {
    if (!subject || !appealText || !file) {
      toast.error("Please fill all the fields and upload a file.");
      return;
    }
    setIsSubmitting(true);

    try {
      // Convert file to Base64
      const fileBase64 = await convertToBase64(file);
      // Send appeal data to the backend
      const appealData = {
        subject,
        appealText,
        base64File:fileBase64, // Send Base64-encoded file to backend
      };

      const response = await axios.post(baseURL+"v1/channel/appeals", appealData, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }); // Assume /api/appeals is the backend endpoint

      if (response.status === 200) {
        setIsUnderReview(true);
        toast.success("Your appeal has been submitted and is under review.");
      } else {
        toast.error("Error submitting your appeal.");
      }
    } catch (error) {
      console.error("Error submitting appeal:", error);
      toast.error("An error occurred while submitting your appeal.");
    } finally {
      setIsSubmitting(false);
      setShowModal(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] ">
      <img src="/image/v.jpg" alt="No uploads" className="w-64 h-64 mb-4" />
  {!isUnderReview &&  <>
  
    <p className="text-lg text-gray-700 mb-4">
        Your channel has been found guilty of breaking the Love Channel's terms
        and conditions.
      </p>
      <p className="text-lg text-gray-700 mb-8">
        If you believe this was a mistake, you can appeal the decision.
      </p>
  </>}

      {isUnderReview ? (
        <div className="text-center">
          <h2 className="text-xl text-red-700 font-semibold mb-4">
            Your appeal is under review.
          </h2>
          <p className="text-gray-700">
            We are currently reviewing your appeal. You will be notified once a
            decision has been made.
          </p>
        </div>
      ) : (
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 5a1 1 0 00-1 1v6.586L7.707 10.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 12.586V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          Appeal
        </button>
      )}

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-semibold mb-4">Submit Your Appeal</h2>

            <label className="block mb-2">
              Subject:
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </label>

            <label className="block mb-2">
              Appeal Description:
              <textarea
                value={appealText}
                onChange={(e) => setAppealText(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md"
                rows={4}
              />
            </label>

            <label className="block mb-4">
              Upload File:
              <input
                type="file"
                onChange={handleFileUpload}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </label>

            <button
              onClick={handleFormSubmit}
              className={`px-4 py-2 bg-blue-600 text-white rounded-md w-full ${
                isSubmitting ? "opacity-50" : ""
              }`}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Appeal"}
            </button>

            <button
              onClick={() => setShowModal(false)}
              className="mt-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-md w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprealContent;
