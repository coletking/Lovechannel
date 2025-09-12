import React from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="relative bg-white rounded-lg shadow-lg max-w-[1020px] w-full md:mx-auto py-6 px-3 md:px-7 max-h-[80vh] overflow-y-auto scroll-smooth scrollbar-hide">
        <div
          className="flex justify-end items-center cursor-pointer pr-6"
          onClick={onClose}
        >
          <button className="text-gray-600 text-[2rem] hover:text-gray-800">
            &times;
          </button>
        </div>
        <hr />
        <br />
        <div className="flex justify-center items-center">
          <h2 className="text-lg font-bold text-center">{title}</h2>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
