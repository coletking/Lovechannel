import React from 'react';
import { useAuth } from './Services/AuthContext';
import { useNavigate } from 'react-router-dom';

const FourZeroThree: React.FC = () => {
    const { logout} = useAuth(); 
    const navigation =  useNavigate()
    const handleLoout = ()=>{
        logout()
        navigation('/')
    }
  return (
    <div className="four-zero-three flex items-center justify-center min-h-[80vh] text-center">
      <div className="four-zero-three__inner p-5">
        <div className="four-zero-three__title text-black text-[5rem] md:text-[4rem]">403</div>
        <div className="four-zero-three__desc text-[#e41919] text-[2.5rem] md:text-[2rem]">Access Denied</div>
        <div className="four-zero-three__content text-[1.2rem] md:text-[1rem] mb-8">
          Sorry, but you don't have permission to access this page
        </div>
        <button onClick={handleLoout}>Back Home</button>
      </div>
    </div>
  );
};

export default FourZeroThree;
