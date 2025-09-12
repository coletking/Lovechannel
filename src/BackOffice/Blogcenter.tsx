import React, { useState } from 'react';
import Navbar from "./Component/AdminNavbar";
import CategoryModal from './Component/CategoryModal';
import Button from '../utils/Button';
import BlogList from './Bloglist';



const BlogCard: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
   <>
   <Navbar/>
    <div className="">
  
        <Button
          onClick={handleOpenModal}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 m-3"
          text='View Category'
        />
          
        

        {isModalOpen && <CategoryModal onClose={handleCloseModal} />}

        <BlogList/>
      </div>
   
   </>
  );
};

export default BlogCard;
