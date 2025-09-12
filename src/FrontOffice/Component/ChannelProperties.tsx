import React from "react";
import {
  channel,
  Content,
  ContentDetails,
  countPayload,
  userModel,
  VideoData,
} from "../../Types/userInterface";
import ContentCards from "./ContentCards";
import EmptyContent from "./EmptyContent";
import ChannelContentMenu from "./ChannelContent";
import ActivietisCard from "./ActivitiesCard";
import BlogActivities from "./BlogActivitis";
import { blob } from "stream/consumers";
import Button from "../../utils/Button";
import { useNavigate } from "react-router-dom";

interface Props {
  uploadCount: countPayload;
  video: VideoData[];
  audio: VideoData[];
  document: VideoData[];
  activities: VideoData[];
  blog: ContentDetails[];
  selectedcontent: "video" | "audio" | "document" | "activies" | "blog";
  loading: boolean;
  channel: channel;
  user: userModel;
  handlegetcontent:(type:"video" | "audio" | "document" | "activies" | "blog")=> void
  getData: ()=>void
  getBlog: ()=>void
  handleContent:(content: VideoData)=>void
}


const ChannelPropertiess: React.FC<Props> = ({
  video,
  document,
  audio,
  activities,
  blog,
  loading,
  uploadCount,
  selectedcontent,
  channel,
  user,
  handleContent,
  getData,
  handlegetcontent,
  getBlog
}) => {
  const navigate = useNavigate()
  
  return (
    <> 
         <ChannelContentMenu
                handlegetcontent={handlegetcontent}
                selectedcontent={selectedcontent}
                uploadCount={uploadCount as countPayload}
                blog={blog}
              />
               <div className="py-4 h-[70vh] overflow-y-auto scroll-smooth scrollbar-hide">
      {selectedcontent === "video" && (
        <>
          {video.length > 0 ? (
            <>
              <Button text="New Upload" className="my-3" onClick={()=>navigate(`/dashboard/select-upload-type/${user?.id}`)}/>
              <ContentCards handleContent={handleContent}  getData={getData} showEditContent={channel.id === user.id ?true : false} data={video} />
              {loading && <p>Loading...</p>}
              <div id="load-more" />{" "}
            </>
          ) : (
            <>
              {channel.id === user.id ? (
                <EmptyContent
                  path={`/dashboard/upload-video/${user?.id}/Videos`}
                />
              ) : (
                <>
                  <div className="h-full flex justify-center item center">
                    No content found
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}

      {selectedcontent === "audio" && (
        <>
          {audio.length > 0 ? (
            <>
            <Button text="New Upload" className="my-3" onClick={()=>navigate(`/dashboard/select-upload-type/${user?.id}`)}/>
    
              <ContentCards handleContent={handleContent}  getData={getData} showEditContent={channel.id === user.id ?true : false} data={audio} />
              {loading && <p>Loading...</p>}
              <div id="load-more" />{" "}
            </>
          ) : (
            <>
              {channel.id === user.id ? (
                <EmptyContent
                  path={`/dashboard/upload-video/${user?.id}/Audio`}
                />
              ) : (
                <>
                  <div className="h-full flex justify-center item center">
                    No content found
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}

      {selectedcontent === "document" && (
        <>
          {document.length > 0 ? (
            <>
              <Button text="New Upload" className="my-3" onClick={()=>navigate(`/dashboard/select-upload-type/${user?.id}`)}/>
              <ContentCards handleContent={handleContent}  getData={getData} showEditContent={channel.id === user.id ?true : false} data={document} />
              {loading && <p>Loading...</p>}
              <div id="load-more" />{" "}
            </>
          ) : (
            <>
              {channel.id === user.id ? (
                <EmptyContent
                  path={`/dashboard/upload-video/${user?.id}/Document`}
                />
              ) : (
                <>
                  <div className="h-full flex justify-center item center">
                    No content found
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}

      {selectedcontent === "blog" && (
        <>
          {blog.length > 0 ? (
            <>
                    <Button text="New Upload" className="my-3" onClick={()=>navigate(`/dashboard/select-upload-type/${user?.id}`)}/>
    
              <BlogActivities  getBlog={getBlog} data={blog} />
              {loading && <p>Loading...</p>}
              <div id="load-more" />{" "}
            </>
          ) : (
            <>
              {channel.id === user.id ? (
                <EmptyContent
                  path={`/dashboard/upload-post/${user?.id}/blog`}
                />
              ) : (
                <>
                  <div className="h-full flex justify-center item center">
                    No Blog found
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}

      {selectedcontent === "activies" && (
        <>
          {activities.length > 0 ? (
           <>
                 <Button text="New Upload" className="my-3" onClick={()=>navigate(`/dashboard/select-upload-type/${user?.id}`)}/>
    
           <ActivietisCard   handleContent={handleContent}  getData={getData} showEditContent={channel.id === user.id ?true : false} data={activities} />
           {loading && <p>Loading...</p>}
           <div id="load-more" />{" "}
         </>
          ) : (
            <>

              {channel.id === user.id ? (
                <EmptyContent
                  path={`/dashboard/upload-video/${user?.id}/Activities`}
                />
              ) : (
                <>
                  <div className="h-full flex justify-center item center">
                    No content found
                  </div>
                </>
              )}
            </>
          )}
        </>
      )}
    </div>
    </>
   
  );
};

export default ChannelPropertiess;
