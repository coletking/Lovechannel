import React from 'react';

const LoadingSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 nestHub:grid-cols-3 3xl:lg:grid-cols-5 gap-4">
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index} className="bg-white shadow-md rounded-lg animate-pulse">
          <div className="bg-gray-300 h-60 mb-2"></div>
          <div className="md:flex justify-start items-start w-full p-3">
            <div className="mr-4 mb-2 h-[1.5rem] w-[1.5rem] bg-gray-300 rounded-full"></div>
            <div className="w-full">
              <div className="h-4 bg-gray-300 mb-2"></div>
              <div className="h-3 bg-gray-300 mb-2"></div>
              <div className="flex flex-row justify-between">
                <div className="h-3 bg-gray-300 w-1/4"></div>
                <div className="h-3 bg-gray-300 w-1/4"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
