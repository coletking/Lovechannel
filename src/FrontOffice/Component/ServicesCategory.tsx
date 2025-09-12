import React from "react";
import { categories } from "../../utils/EmarketCategory";
import { Link } from "react-router-dom";




const ServicesCateory: React.FC = () => {
  
  return (
    <div className="bg-gray-100 p-6">
      <h1 className="text-2xl font-bold text-center mb-6">Categories</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {categories.map((category) => (
          <Link
            to={`/category/market-place/${category.name}`}
            key={category.name}
            className="flex flex-col items-center justify-center bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="text-4xl text-blue-500 mb-2">{category.icon}</div>
            <p className="text-center text-sm font-medium">{category.name}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ServicesCateory;
