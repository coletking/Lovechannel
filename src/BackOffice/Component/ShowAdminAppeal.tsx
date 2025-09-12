import React, { useState } from 'react';
import Navbar from './AdminNavbar';
import BlogList from '../Bloglist';
import AppealList from '../Appeallist';



const ShowAdminAppeal
: React.FC = () => {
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
    <div className="mt-4">
        <AppealList/>
      </div>
   
   </>
  );
};

export default ShowAdminAppeal
;
