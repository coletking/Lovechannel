import React from "react";
import { ContentDetails, ServiceItem } from "../../Types/userInterface";
import TruncatedHTML from "../../FrontOffice/Component/TruncateHTML";

interface Service {
  content: ContentDetails;
}
function BlogReportContent({ content }: Service) {

  return (
    <div>
      {content && (
        <>
       <div className="flex flex-wrap px-2 lg:px-6 w-full mt-3">


          {/* Center - 60% */}
          <div className="w-full lg:w-3/5 h-[80vh] overflow-y-auto scrollbar-hide">
            <div className=" text-black px-4">
              <p>{content?.category}</p>
              <p>
                <span>By : </span> {content?.channel.name}
              </p>
            </div>
            <div className="px-4 py-4 ">
              <img
                className="h-[60vh] w-full"
                src={content?.image[0]}
                alt=""
              />
            </div>
            <div className="px-4 py-4">
              <TruncatedHTML
                htmlString={content && content.content}
                maxLength={undefined}
              />
            </div>

          </div>
    
        </div>
        </>
      )}
    </div>
  );
}

export default BlogReportContent;
