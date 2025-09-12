import React, { useEffect, useRef, useState } from "react";
import "tailwindcss/tailwind.css";
import Navbar from "../Component/Navbar";
import SplashScreen from "../Component/LoadingScreen";
import {
  Category,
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
import { convertToBase64, getChannal, getFileURLs } from "../Services/channel";
import CreatChannel from "../CreateChanne/CreateChannel";
import PostUpdate from "../Component/ActivitesStep";
import { CiImageOn } from "react-icons/ci";
interface FileWithURL {
  file: File;
  url: string;
}
const UploadActivitis: React.FC = () => {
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
  const [selectedCategory, setSelectedCategory] = useState("");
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
  const [convertedText, setConvertedText] = useState<string>()
  const [text, setText] = useState<string>("");
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [textContent, setTextContent] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<FileWithURL[] | null>(null);
  const [contentType, setContentTyoe] =  useState("")
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleMediaValidation = async (file: File) => {
    if (type === "Document" && !file.name.endsWith(".pdf")) {
      setError("Only PDF and Word documents are allowed.");
      return false;
    } else if (
      type === "Audio" &&
      !(file.name.endsWith(".mp3") || file.name.endsWith(".wav"))
    ) {
      setError("Only MP3 and WAV audio files are allowed.");
      return false;
    } else if (
      type === "Videos" &&
      !(
        file.name.endsWith(".mp4") ||
        file.name.endsWith(".avi") ||
        file.name.endsWith(".mkv")
      )
    ) {
      setError("Only MP4, AVI, and MKV video files are allowed.");
      return false;
    } else {
      return true;
    }
  };

  const getChannel = async () => {
    setIsfetching(true);
    if (step < 1) {
      const channel = await getChannal(id as string);
      // console.log(channel)
      if (channel) {
        setChannel(channel as channel);
        setStep(1);
        setIsfetching(false);
        return;
      }
      navigate("/create/new/channels")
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
    
    const userAge = 12;
    if (userAge < 10) {
      setMessage("User must be older than 10 years.");
      return;
    }

    if (!ispaidContent){
      setMessage("Please accept terms and conditions");
      return;
    }

    if(text === "" || !text ){
      setMessage("Content caption is required")
      return
    }
    setloading(true);
    const getConentURL = await getFileURLs(selectedFiles as FileWithURL[]) 
    const value = {
      video: convertedText ? convertedText : getConentURL,
      impression: 0,
      like: 0,
      dislike: 0,
      acceptTerms:ispaidContent,
      coin,
      title:text,
      selectedTags: selectedTags.length <= 0 ? keywords : selectedTags,
      disableComments,
      visibility,
      selectedCategory,
      thumbnails:[],
      type,
      isReported:false,
      isApprove: true,
      isDelete: false,
      description:textContent,
      keywords,
    };

    const data = {
      value,
      channelDescription:channel?.describe,
      channelName:channel?.name,
      thumbnail,
      banner,
      contentType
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

  const handleRouteing = async(e: number) => {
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

  const handleVisibilityValues = (values: VisibilityValues) => {
    setVisibility(values.visibility);
    setcoin(parseInt(values.loveCoin));
    setIsPaidContent(values.isPaidVideo);
  };

  const handleRoute = () => {
    navigate(`/main/channel/${user?.id}/main`);
  };



  return (
    <div>
      {!loading && (
        <>
          <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen}/>

          <div className="">
           

            <div className="flex w-full">
         

              <>
                <div className="w-full p-4">
                  {isfetching && (
                    <>
                      <div className="h-[60vh] flex justify-center  animate-spin items-center">
                        |
                      </div>{" "}
                      <br />
                      <div className="">Please wait ...</div>
                    </>
                  )}
          

                  {!isfetching && step === 1 && (
                    <div className="">
                      <PostUpdate
                        selectedFiles={selectedFiles}
                        setSelectedFiles={setSelectedFiles}
                        showEmojiPicker={showEmojiPicker}
                        setShowEmojiPicker={setShowEmojiPicker}
                        channel={channel as channel}
                        setText={setText}
                        text={text}
                        route={(e) => handleRouteing(e)}
                        keywords={keywords}
                        setKeywords={setKeywords}
                        selectedCategory={selectedCategory}
                        selectedTags={selectedTags}
                        setSelectedTags={setSelectedTags}
                        setSelectedCategory={setSelectedCategory}
                        isCheckedPromotion={isCheckedPromotion}
                        setIsChecked={setIsChecked}
                        disableComments={disableComments}
                        setDisableComment={setDisableComments}
                        setTextContent={setTextContent}
                        textContent={textContent}
                        type={type as string}
                        setConvertedText={setConvertedText}
                        setContentTyoe = {setContentTyoe}
                        
                      />
                    </div>
                  )}
                  {/* {step === 2 && (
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
                )} */}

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

export default UploadActivitis;
