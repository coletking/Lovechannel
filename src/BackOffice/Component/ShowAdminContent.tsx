import { useNavigate, useParams } from "react-router-dom";
import { channel, ContentDetails, VideoData } from "../../Types/userInterface";
import { useEffect, useState } from "react";
import { getBlog, getContentnews } from "../../FrontOffice/Services/channel";
import { TimestampDate } from "timestamp-date";
import Navbar from "./AdminNavbar";
import ImageSlider from "../../FrontOffice/Component/ShowContentImagesider";
import MainVideoPlayer from "../../FrontOffice/CreateChanne/MainVideoPlayer";
import CommentSection from "../../FrontOffice/Component/ContentComment";
import MainDocumentPlayer from "../../FrontOffice/CreateChanne/DocumentViewer";
import Button from "../../utils/Button";
import { toast } from "react-toastify";
import { baseURL } from "../../firebase";
import axios from "axios";
import { getCookies } from "../../FrontOffice/Services/getUser";

interface contentPayload {
  ContentData: VideoData;
  channel: channel;
}

const ShowContent: React.FC = () => {
  const { user_id, id } = useParams();
  const [content, setContent] = useState<contentPayload>();
  const timestampDate = new TimestampDate();
  const [loading, setloading] = useState(false);
  const navigate = useNavigate();
  const getData = async () => {
    const content = await getContentnews(id as string, user_id as string);
    setContent(timestampDate.parseTimestampToDate(content));
  };

  useEffect(() => {
    getData();
  }, []);

  const handleRoute = () => {
    navigate(`/dashboard/users/${content?.ContentData.userid}/profile`);
  };

  const images: string[] =
    content?.ContentData && Array.isArray(content?.ContentData.video)
      ? content?.ContentData.video
      : [];

  const handleApproved = async () => {
    setloading(true);
    try {
      const apiUrl = `${baseURL}v1/channel/approved-contents/${content?.ContentData.id}`;

      const response = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      getData()
      toast.info(response.data.message);
    } catch (error: any) {
      toast.error(error.message);
    }
    setloading(false);
  };

  const handledisApproved = async () => {

    setloading(true);
    try {
      const apiUrl = `${baseURL}v1/channel/disapproved-contents/${content?.ContentData.id}/:${content?.ContentData.channel_Id}`;

      const response = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      getData()
      toast.info(response.data.message);
    } catch (error: any) {
      toast.error(error.message);
    }
    setloading(false);
  };

  // console.log(content?.ContentData.isApproved)
  return (
    <div>
      <Navbar />
      {content?.ContentData.isApproved && (
        <div className="p-3 w-full bg-red-600 text-white">
          <p>Are you sure you want to block this content</p>
          <Button
            onClick={() => navigate(-1)}
            text="Back"
            disable={loading}
            isLoading={loading}
            className="bg-black"
          />
          <Button
            onClick={handledisApproved}
            text="Block content"
            disable={loading}
            isLoading={loading}
            className="ml-5"
          />
        </div>
      )}

      {!content?.ContentData.isApproved && (
        <div className="p-3 w-full bg-primary-light text-white">
          <p>Please Review this content before approval</p>
          <Button
            onClick={() => navigate(-1)}
            text="Back"
            disable={loading}
            isLoading={loading}
            className="bg-red-600"
          />

          <Button
            onClick={handleApproved}
            text="Approve"
            disable={loading}
            isLoading={loading}
            className="ml-5"
          />
        </div>
      )}
      <div className="flex w-full relative">
        <div className="flex w-full relative">
          <div className="w-full px-2">
            <div className="flex flex-col gap-3 md:flex-row pt-4 md:pt-2 md:p-4">
              <div className="flex-1 w-full lg:w-4/5 mx-auto">
                <div className="relative">
                  {content?.ContentData.type === "Document" && (
                    <MainDocumentPlayer
                      documentdocument={content?.ContentData}
                    />
                  )}

                  {content?.ContentData.type === "Activities" &&
                    content.ContentData.contentType === "image" && (
                      <>
                        <ImageSlider images={images} />
                      </>
                    )}
                  {content?.ContentData.type !== "Document" &&
                    !(
                      content?.ContentData.type === "Activities" &&
                      content.ContentData.contentType === "image"
                    ) && (
                      <MainVideoPlayer
                        videoSrc={content?.ContentData.video as string}
                        className="h-[50vh] md:h-[80vh]"
                        type={content?.ContentData.type as string}
                        content={content?.ContentData as VideoData}
                        coverImage={
                          content?.ContentData.thumbnails[0] as string
                        }
                        setAllowGift={() => false}
                      />
                    )}

                  <div className="text-black gap-5 flex items-center justify-between flex-col md:flex-row py-4">
                    <div className="gap-5 flex  flex-col lg:flex-row items-center justify-between w-full">
                      <div className="flex w-fit items-center space-x-6 mb-4">
                        <img
                          src={content?.channel.logo[0]} // Replace with the actual profile image path
                          alt="Profile"
                          className="w-10 h-10 rounded-full"
                        />
                        <div>
                          <h2 className="font-semibold">
                            {content?.ContentData.title}
                          </h2>
                          <p
                            className="text-gray-600 cursor-pointer"
                            onClick={handleRoute}
                          >
                            {content?.channel.name}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <CommentSection
                  channel={content?.channel as channel}
                  content={content?.ContentData as VideoData}
                  content_id={id as string}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShowContent;
