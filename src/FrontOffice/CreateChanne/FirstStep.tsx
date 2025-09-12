import React from "react";
import Button from "../../utils/Button";

interface Step0Props {
  handleVideoChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  route: (number:number) => void;
  message: string;
  videoSrc:string | null;
  type:string
}

const Step0: React.FC<Step0Props> = ({ handleVideoChange, message, videoSrc, type, route }) => {
  return (
    <div className="container mx-auto p-0 md:p-4 flex justify-center flex-col items-center w-full">
      <div className="bg-white shadow-md rounded-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center">Upload {type}</h1>
        <div className="border-2 border-dashed border-gray-300 p-1 md:p-6 rounded-lg text-center w-full">
          <div className="flex flex-col items-center">
            <svg
              className="w-12 h-12 mb-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16v4a1 1 0 001 1h14a1 1 0 001-1v-4M16 12l-4-4m0 0l-4 4m4-4v12"
              />
            </svg>
            <input
              type="file"
              onChange={handleVideoChange}
              className="mb-4 hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer bg-purple-600 text-white py-2 px-4 rounded-full"
            >
              Select files
            </label>
            <p className="text-gray-600 mt-2 text-[0.7rem] text-sm">Drag and drop {type} file to upload</p>
            <p className="text-gray-500 text-[0.7rem] text-sm">Your {type} will be private until you publish them</p>
          </div>
        </div>
        <button
         
          className="bg-blue-500 text-white py-2 px-4 rounded w-full mt-4"
        >
          Upload
        </button>
        {message && <p className="mt-4 text-red-500">{message}</p>}
      </div>

      <div className="flex justify-between items-center gap-5 my-6">
      <div className="flex justify-between items-center gap-5 my-6">
        <Button
          onClick={() => route(-1)}
          text="Back"
          className="bg-red-600 text-white"
        />
        <Button
          onClick={() => route(+1)}
          text="Next"
          disable={!videoSrc}
        />
      </div>
       
      </div>
      <p className="text-center text-gray-500 mt-4 text-xs">
        By submitting your {type} to Love Channel, you acknowledge that you agree to Love Channel's Terms of Service and
        Community Guidelines. Please be sure not to violate others' copyright or privacy rights. Learn more
      </p>
    </div>
  );
};

export default Step0;
