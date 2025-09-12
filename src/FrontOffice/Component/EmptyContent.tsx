import React from 'react';
import { useNavigate } from 'react-router-dom';
interface Props {
    path:string
}
const EmptyContent= ({path}:Props) => {
    const navigate =  useNavigate()
    const handleRoute = ()=>{
        navigate(`${path}`)
    }
  return (
    <div className="flex flex-col items-center justify-center min-h-[90vh] ">
      <h1 className="text-2xl font-bold mb-8">Woops !! sorry</h1>
      <img
        src="/image/e2.png"
        alt="No uploads"
        className="w-64 h-64 mb-4"
      />
      <p className="text-lg text-gray-700 mb-8">
      No content available. Upload your first content to get started!
      </p>
      <button onClick={handleRoute} className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 5a1 1 0 00-1 1v6.586L7.707 10.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 12.586V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
        Upload
      </button>
    </div>
  );
};

export default EmptyContent;
