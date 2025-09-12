import React from 'react';

interface UserProps {
  name: string
  image:string
}

const CommentAvatar: React.FC<UserProps> = ({ name, image }) => {
  return (
    <>
      {image  ? (
        <img
          src={image}
          alt="User"
          className="w-8 h-8 md:w-12 md:h-12 rounded-full border border-gray-300 cursor-pointer"
          title="Hover for options"
        />
      ) : (
        <div className="w-8 h-8 md:w-12 md:h-12 rounded-full border text-[1rem] md:text-[1.5rem] uppercase font-extrabold border-gray-300 bg-primary flex items-center justify-center text-white cursor-pointer">
          {name &&
            `${name.charAt(0)}`}
        </div>
      )}
    </>
  );
};

export default CommentAvatar;
