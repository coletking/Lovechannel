import { useRef } from "react";
import { userModel } from "../../Types/userInterface";
interface Props {
  user: userModel;
}
function TagGrid({ user }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTagClick = (tag: string) => {
    window.location.href = `/channel/${tag}`;
  };

  return (
    <div className="w-full">
      <div className="overflow-hidden overflow-x-auto scroll-smooth scrollbar-hide max-w-[30rem] md:max-w-[80rem] m-auto">
        <div ref={containerRef} className="flex">
          {user?.tags &&
            user.tags.length > 0 &&
            user.tags.map((tag, id: number) => (
              <div
                key={id}
                className={`whitespace-nowrap p-2 m-2 border rounded-full cursor-pointer hover:bg-primary hover:text-white ${
                  id === 0 ? "bg-purple-500 text-white" : "bg-white text-black"
                }`}
                onClick={() => handleTagClick(tag)}
              >
                <p className="capitalize text-[0.7rem] md:text-sm">{tag}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default TagGrid;
