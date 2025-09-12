import React, { useState, useEffect } from 'react';

interface ImageSliderProps {
  thumbnails: string[];
}

const ImageSlider: React.FC<ImageSliderProps> = ({ thumbnails }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (thumbnails.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % thumbnails.length);
      }, 4000); // Change image every 4 seconds

      return () => clearInterval(interval); // Cleanup interval on component unmount
    }
  }, [thumbnails.length]);

  
  return (
    <div className="relative h-60 mb-2">
      {thumbnails.length > 0 && (
        <img
          src={thumbnails[currentIndex]}
          alt="Thumbnail"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out opacity-0 animate-fade-in"
        />
      )}
    </div>
  );
};

export default ImageSlider;
