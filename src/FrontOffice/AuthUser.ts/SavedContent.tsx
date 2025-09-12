import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getChannal } from "../Services/channel";
import {
  saved_history,
  subscribers,
  VideoData,
} from "../../Types/userInterface";
import { TimestampDate } from "timestamp-date";
import Navbar from "../Component/Navbar";
import { useAuth } from "../Services/AuthContext";
import { pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";

import LoadingSkeleton from "../Component/LoadingSkeleton";
import FollowerCard from "../Component/FollowerCard";
import {
  getloginUser,
  getUserById,
  getUserHistoryById,
} from "../Services/getUser";
import ContentCards from "../Component/ContentCards";
import EmptyContent from "../Component/EmptyContent";
import SavedHistoryContentCard from "../Component/SavedHistoryContentCard";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const SavedContent: React.FC = () => {
  const { user_id } = useParams();
  const [content, setContent] = useState<VideoData[] | null>();
  const timestampDate = new TimestampDate();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const getData = async () => {
    const channel = await getUserHistoryById(user_id as string);

    setContent(channel?.savedVideo);
  };
  useEffect(() => {
    getData();
  }, []);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div>
      <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
      {!content && (
        <>
          {" "}
          <LoadingSkeleton />
        </>
      )}

      <div className="p-4">
      <div className="py-3 font-extrabold ">
          Saved Content
        </div>
        <>
          {content && content.length > 0 ? (
            <>
              <SavedHistoryContentCard data={content} />
            </>
          ) : (
            <>
              <div className="">
              <div className="h-12 flex justify-center items-center">
             No item found..
            </div> 
                {/* <EmptyContent
                  path={`/dashboard/select-upload-type/${user?.id}/`}
                /> */}
                
              </div>
            </>
          )}
        </>
      </div>
    </div>
  );
};

export default SavedContent;
