import React, { useEffect, useRef, useState } from "react";
import "tailwindcss/tailwind.css";
import Navbar from "../Component/Navbar";
import SplashScreen from "../Component/LoadingScreen";
import {
  channel,
  Tage,
  userModel,
  VisibilityValues,
} from "../../Types/userInterface";
import { useNavigate, useParams } from "react-router-dom";
import { getCookies, getloginUser } from "../Services/getUser";
import Sidebar from "../Component/Sidebar";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import { useAuth } from "../Services/AuthContext";
import Step0 from "../CreateChanne/FirstStep";
import Step1 from "../CreateChanne/SecondStep";
import Visibility from "../CreateChanne/Visibility";
import { toast } from "react-toastify";
import axios from "axios";
import { baseURL } from "../../firebase";
import UploadContentResponse from "../CreateChanne/UploadContentResponse";
import { getChannal } from "../Services/channel";
import CreatChannel from "../CreateChanne/CreateChannel";

const VideoUpload: React.FC = () => {
  const { type, id } = useParams<{ type: string; id: string }>();
  const [video, setVideo] = useState<File | null>(null);
  const [message, setMessage] = useState<string>("");
  const [isOpen, setIsOpen] = useState(false);
  const { user, loading } = useAuth();
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const [thumbnails, setThumbnails] = useState<(string | null)[]>([null, null]);
  const [error, setError] = useState<string | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [selectedCategory, setselectedCategory] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [disableComments, setDisableComments] = useState(false);
  const [selectedTags, setSelectedTags] = useState<Tage[]>([]); // State for selected tags
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isCheckedPromotion, setIsChecked] = useState(false);
  const [coin, setcoin] = useState(0);
  const [ispaidContent, setIsPaidContent] = useState(false);
  const [isloading, setloading] = useState(false);
  const [responseMessage, setResponseMessage] = useState("");
  const [responsStatus, setResponseStatus] = useState(false);
  const [channelName, setChannelName] = useState("");
  const [channelDescription, setChannelDescription] = useState("");
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [channel, setChannel] = useState<channel>();
  const [isfetching, setIsfetching] = useState(true);
  const [keywords, setKeywords] = useState<string[]>([]);
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleVideoChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      const videoURL = URL.createObjectURL(file);
      setVideo(file);

      const validate = await handleMediaValidation(file);
      if (!validate) return
      setVideoSrc(videoURL);

      if (videoRef.current) {
        const videoElement = videoRef.current;
        videoElement.src = videoURL;
        videoElement.onloadedmetadata = () => {
          const duration = videoElement.duration;
          setVideoDuration(duration);
        };
      }

      setStep(step + 1);
    }
  };

  const handleMediaValidation = async (file: File) => {
    const maxImageSizeKB = 100; // Max size for images in KB (100 MB)
    const maxVideoSizeKB = 100 * 1024; // Max size for videos in KB (100 MB)
    const maxVideoDurationSeconds = 60 * 60;
    if (type === "image") {
      if (
        !(
          file.name.endsWith(".png") ||
          file.name.endsWith(".jpg") ||
          file.name.endsWith(".jpeg")
        )
      ) {
        toast.error("Only PNG, JPG, and JPEG image files are allowed.");
        return false;
      }
      const fileSizeKB = file.size / 1024;
      if (fileSizeKB > maxImageSizeKB) {
        toast.error("File too large. Max size for images is 50KB.");
        return false;
      }
    } else if (type === "Videos") {
      if (
        !(
          file.name.endsWith(".mp4") ||
          file.name.endsWith(".avi") ||
          file.name.endsWith(".mkv")
        )
      ) {
        toast.error("Only MP4, AVI, and MKV video files are allowed.");
        return false;
      }
      const fileSizeKB = file.size / 1024;
      if (fileSizeKB > maxVideoSizeKB) {
        toast.error("File too large. Max size for videos is 100kb.");
        return false;
      }

      // Validate video duration
      const video = document.createElement("video");
      video.preload = "metadata";
      return new Promise<boolean>((resolve) => {
        video.onloadedmetadata = () => {
          window.URL.revokeObjectURL(video.src);
          const durationSeconds = video.duration;
          if (durationSeconds > maxVideoDurationSeconds) {
            toast.error("Video too long. Max length is 30 seconds.");
            resolve(false);
          } else {
            resolve(true);
          }
        };
        video.onerror = () => {
          toast.error("Invalid video file.");
          resolve(false);
        };
        video.src = URL.createObjectURL(file);
      });
    } else if (type === "Document" && !file.name.endsWith(".pdf")) {
      setError("Only PDF and Word documents are allowed.");
      return false;
    }

    return true;
  };

  const getChannel = async () => {
    setIsfetching(true);

    if (step < 1) {
      const channel = await getChannal(id as string);

      if (channel) {
        setChannel(channel.userDoc as channel);
        setStep(0);
        setIsfetching(false);
        return;
      }
      navigate("/create/new/channels");
    }

    setIsfetching(false);
  };

  useEffect(() => {
    getChannel();
    if (video) {
      handleMediaValidation(video);
    }
  }, [videoSrc, type]);

  const handleUpload = async () => {
    if (!video) {
      setMessage("Please select a video file.");
      return;
    }

    if (video.size > 500 * 1024 * 1024) {
      setMessage("File size should be less than 100MB.");
      return;
    }

    const userAge = 12;
    if (userAge < 10) {
      setMessage("User must be older than 10 years.");
      return;
    }
    if (!ispaidContent) {
      setMessage("Please accept terms and conditions");
      return;
    }
    setloading(true);
    const videoBase64 = await convertToBase64(video);
    const value = {
      video: videoBase64,
      impression: 0,
      like: 0,
      dislike: 0,
      acceptTerms: ispaidContent,
      coin,
      title,
      selectedTags: selectedTags.length <= 0 ? keywords : selectedTags,
      disableComments,
      visibility,
      selectedCategory,
      thumbnails,
      type,
      isReported: false,
      isApproved: true,
      isDelete: false,
      description,
      keywords,
    };

    const data = {
      value,
      channelDescription: channel?.describe,
      channelName: channel?.name,
      thumbnail,
      banner: channel?.banner,
      type,
    };

    const token = getCookies();
    try {
      const response = await axios.post(baseURL + "v1/channel", data, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      setResponseMessage(response.data.message);
      setResponseStatus(response.data.status);
      setStep(step + 1);
      setloading(false);
    } catch (error: any) {
      setResponseStatus(error.message);
      setStep(step + 1);
    }
    setloading(false);
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleThumbnailUpload =
    (index: number) => async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file && file.type.startsWith("image/")) {
        const base64 = await convertToBase64(file);
        const updatedThumbnails = [...thumbnails];
        updatedThumbnails[index] = base64;
        setThumbnails(updatedThumbnails);
      } else {
        alert("Please upload a valid image file.");
      }
    };

  const handleDisableCommentsChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setDisableComments(event.target.checked);
  };

  const handleVisibilityValues = (values: VisibilityValues) => {
    setVisibility(values.visibility);
    setcoin(parseInt(values.loveCoin));
    setIsPaidContent(values.isPaidVideo);
    // Handle the visibility values here
  };

  const handleRouteing = (e: number) => {
    if (e < 0) {
      if (step === 0) {
        navigate(`/dashboard/select-upload-type/${type}`);
      } else {
        setStep(step - 1);
      }
    } else {
      setStep(step + 1);
    }
  };

  const handleRoute = () => {
    navigate(`/main/channel/${user?.id}/main`);
  };

  return (
    <div>
      {!loading && (
        <>
          <Navbar
            userdata={user}
            toggleSidebar={toggleSidebar}
            isOpen={isOpen}
          />

          <div className="">
            <div className="flex w-full">
              <>
                <div className="w-full flex justify-center items-center">
                  {isfetching && (
                    <>
                      <div className="h-[60vh] flex justify-center  animate-spin items-center">
                        |
                      </div>{" "}
                      <br />
                      <div className="">Please wait ...</div>
                    </>
                  )}

                  {!isfetching && step === 0 && (
                    <Step0
                      handleVideoChange={handleVideoChange}
                      videoSrc={videoSrc}
                      message={message}
                      type={type as string}
                      route={(e) => handleRouteing(e)}
                    />
                  )}
                  {step === 1 && (
                    <Step1
                      videoSrc={videoSrc}
                      videoRef={videoRef}
                      thumbnails={thumbnails}
                      handleThumbnailUpload={handleThumbnailUpload}
                      disableComments={disableComments}
                      handleDisableCommentsChange={handleDisableCommentsChange}
                      type={type as string}
                      setSelectedTags={setSelectedTags}
                      route={(e) => handleRouteing(e)}
                      title={title}
                      setTitle={setTitle}
                      description={description}
                      setDescription={setDescription}
                      selectedCategory={selectedCategory}
                      setSelectedCategory={setselectedCategory}
                      setIsChecked={setIsChecked}
                      setDisableComment={setDisableComments}
                      isCheckedPromotion={isCheckedPromotion}
                      keywords={keywords}
                      setKeywords={setKeywords}
                    />
                  )}

                  {step === 2 && (
                    <div className="w-full">
                      <Visibility
                        setValues={handleVisibilityValues}
                        route={(e) => handleRouteing(e)}
                        handleUpload={handleUpload}
                        type={type as string}
                        isloading={isloading}
                        selectedCategory={selectedCategory}
                      />
                    </div>
                  )}

                  {step === 3 && (
                    <div className="w-full">
                      <UploadContentResponse
                        responseMessage={responseMessage}
                        handleRoute={handleRoute}
                        responseStatus={responsStatus}
                        type={type as string}
                      />
                    </div>
                  )}
                </div>
              </>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VideoUpload;
