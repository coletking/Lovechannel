import React from "react";
import { ContentDetails, ServiceItem, VideoData } from "../../Types/userInterface";
import TruncatedHTML from "../../FrontOffice/Component/TruncateHTML";
import ImageSlider from "../../FrontOffice/Component/ShowContentImagesider";
import MainVideoPlayer from "../../FrontOffice/CreateChanne/MainVideoPlayer";
import CommentSection from "../../FrontOffice/Component/ContentComment";
import MainDocumentPlayer from "../../FrontOffice/CreateChanne/DocumentViewer";

interface Service {
  content: VideoData;
}
function ContentVVideo({ content }: Service) {

    const images: string[] =
    content && Array.isArray(content?.video)
      ? content?.video
      : [];
  return (
    <div>
      {content && (
        <>
         <div className="relative">
                  {content?.type === "Document" && (
                    <MainDocumentPlayer
                      documentdocument={content}
                    />
                  )}

                  {content?.type === "Activities" &&
                    content.contentType === "image" && (
                      <>
                        <ImageSlider images={images} />
                      </>
                    )}
                  {content.type !== "Document" &&
                    !(
                      content?.type === "Activities" &&
                      content.contentType === "image"
                    ) && (
                      <MainVideoPlayer
                        videoSrc={content?.video as string}
                        className="h-[50vh] md:h-[80vh]"
                        type={content?.type as string}
                        content={content as VideoData}
                        coverImage={
                          content?.thumbnails[0] as string
                        }
                        setAllowGift={() => false}
                      />
                    )}

                </div>
        </>
      )}
    </div>
  );
}

export default ContentVVideo;
