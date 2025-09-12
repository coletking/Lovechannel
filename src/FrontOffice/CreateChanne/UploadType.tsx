import React from 'react';

interface UploadTypeProps {
  type: string;
  image: string;
  onSelect: (type: string) => void;
  isSelected: boolean;
}

const UploadType: React.FC<UploadTypeProps> = ({ type, image, onSelect, isSelected }) => {
  return (
    <div
      className={`p-11 w-full  border rounded-lg cursor-pointer ${isSelected ? 'border-purple-600' : 'border-gray-300'}`}
      onClick={() => onSelect(type)}
    >
      <img src={image} alt={type} className="w-18 h-18 mb-2 mx-auto" />
      <p className="text-center">{type}</p>
    </div>
  );
};

export default UploadType;
