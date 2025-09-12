// Button.tsx
import React from 'react';

interface ButtonProps {
  onClick: () => void; // Function to call on button click
  text: string; // Button text
  className?: string; // Optional additional class name for custom styling
  isLoading?: boolean;
   disable?:boolean // Optional loading state flag
}

const Button: React.FC<ButtonProps> = ({ onClick, text, className = '', isLoading = false , disable=false}) => {
  // Define base classes for the button
  const baseClasses = 'bg-primary text-white px-4 py-2 rounded-md shadow-md hover:bg-primary-dark hover:text-white transition duration-300';
  const disabledClasses = 'cursor-not-allowed opacity-50'; // Additional classes for disabled state

  // Concatenate base classes with custom className if provided
  const buttonClasses = `${baseClasses} ${className} ${isLoading ? disabledClasses : ''}`;

  return (
    <button
      onClick={onClick}
      className={buttonClasses}
      disabled={isLoading || disable}
      style={isLoading ? {cursor:"wait"}:{}}
    >
      {isLoading ? (
        <div className="flex items-center">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div> {/* Basic CSS spinner */}
          Loading...
        </div>
      ) : (
        text
      )}
    </button>
  );
};

export default Button;
