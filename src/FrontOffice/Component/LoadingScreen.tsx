// SplashScreen.tsx
import React from 'react';

const SplashScreen: React.FC = () => {
  return (
    <div className="flex justify-center items-center flex-col h-screen bg-gray-100">
      <div className="animate-bounce">
        <img
          src="/image/logo.png"
          alt="Logo"
          className="w-24 h-24"
        />
      </div>
      <div className="">Please wait ...</div>
    </div>
  );
};

export default SplashScreen;
