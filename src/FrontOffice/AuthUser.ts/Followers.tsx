import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getChannal,
} from "../Services/channel";
import {
  subscribers,
} from "../../Types/userInterface";

import { TimestampDate } from "timestamp-date";
import Navbar from "../Component/Navbar";
import { useAuth } from "../Services/AuthContext";
import { pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import LoadingSkeleton from "../Component/LoadingSkeleton";
import FollowerCard from "../Component/FollowerCard";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const Followers: React.FC = () => {
  const { user_id } = useParams();
  const [content, setContent] = useState<subscribers[]>();
  const timestampDate = new TimestampDate();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const getData = async () => {
    const channel = await getChannal(user_id as string);
    setContent(channel.subscribers);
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
        <div className="py-5 font-extrabold ">
          Followers
        </div>
        {content && content?.length <= 0 ? (
          <> <div className="h-12 flex justify-center items-center">
             No subscribed channel found..
            </div> </>
        ) : 
          <>
          {content?.map((sub:subscribers, id:number)=>{
            return (
              <div className="" key={id}>
                <FollowerCard
                  channelName={sub.channelName}
                  profileImage={sub.image}
                  isFollowed={true} 
                  channel_Id={sub.channel_Id}  
                  createdAt = {sub.subscribedAt}      />
              </div>
            )
          })}
          </>
      }
      </div>
    </div>
  );
};

export default Followers;
