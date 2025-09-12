import React from 'react';

interface ImageCardProps {
  cols: number;
  images?: any[];
}

const AdvertCard: React.FC<ImageCardProps> = ({ cols, images }) => {
  // Generate Tailwind grid classes based on the number of columns
  const gridClasses = `grid grid-cols-1 gap-2 ${cols > 1 ? `md:grid-cols-${cols}` : ''} my-3`;
  images  = [{contentURL:"/image/b2.png"},{contentURL:"/image/b2.png"}]
  return (
    <div className={gridClasses}>
      {images?.map((image, index) => (
        <div
          key={index}
          className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden shadow-lg"
        >
          <img
            src={image.contentURL ? image.contentURL : "/image/b2.png"}
            alt={`Image ${index + 1}`}
            className="object-cover w-full h-full"
          />
        </div>
      ))}
    </div>
  );
};

export default AdvertCard;
