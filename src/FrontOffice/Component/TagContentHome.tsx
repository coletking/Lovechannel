import React from "react";

import TagGrid from "./TagGrid";
import ContentViewGrid from "./ContentViewGrid";
const TagContentHome: React.FC = () => {
  return (
    <div className="">
      {/* <TagGrid /> */}
      <div className="flex-grow px-2 md:px-6 h-[100vh] overflow-y-auto scroll-smooth scrollbar-hide mb-7">
        <ContentViewGrid />
      </div>
    </div>
  );
};

export default TagContentHome;
