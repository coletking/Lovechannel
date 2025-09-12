import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  formatNumber,
  getContentnews,
  getUserWallet,
  subscribersformatNumber,
} from "../Services/channel";
import { channel, giftdata, VideoData, WalletInfo } from "../../Types/userInterface";
import MainVideoPlayer from "../CreateChanne/MainVideoPlayer";
import { TimestampDate } from "timestamp-date";
import moment from "moment";
import Sidebar from "../Component/Sidebar";
import Navbar from "../Component/Navbar";
import { useAuth } from "../Services/AuthContext";
import { IoHomeOutline } from "react-icons/io5";
import { MdFileDownload, MdMenu } from "react-icons/md";
import { BiLike, BiDislike, BiGift } from "react-icons/bi";
import CommentSection from "../Component/ContentComment";
import ShowContentSideContent from "../Component/ShowContentSideContent";
import axios from "axios";
import { getCookies } from "../Services/getUser";
import { baseURL } from "../../firebase";
import { FaBell } from "react-icons/fa";
import Spinner from "../Spinner";
import FireworkAnimation from "../FireWorkAnimation";
import GiftEvent from "../Component/Giftshow";
import MainDocumentPlayer from "../CreateChanne/DocumentViewer";
import {pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import ImageSlider from "../Component/ShowContentImagesider";
import { getRate } from "../Services/Monitory";
import { calculatePaymentAmounts } from "../Services/paymentHandler";
import { processPayment, triggerDownload } from "../Services/paymentAPI";
import PaymentConfirmationModal from "../Component/PaymentConfirmationModal";
import { toast } from "react-toastify";
import AdvertRotator from "../Component/AdvertRotator";

interface contentPayload {
  ContentData: VideoData;
  channel: channel;
}
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const VideoPage: React.FC = () => {
  const { user_id, id, category, subcat } = useParams();
  const [content, setContent] = useState<contentPayload>();
  const timestampDate = new TimestampDate();
  const [isOpen, setIsOpen] = useState(false);
  const [relatedVideos, setRelatedVideos] = useState<VideoData[]>([]);
  const { user } = useAuth();
  const [likes, setLikes] = useState([]);
  const [dislikes, setDislikes] = useState([]);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState();
  const [isDislike, setIsDislike] = useState();
  const [isLiking, setIsLiking] = useState(false);
  const [isDisliking, setIsDisliking] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const [dislikeAnimation, setDislikeAnimation] = useState(false);
  const [subscribeAnimation, setSubscribeAnimation] = useState(false);
  const [loading, setloading] = useState(false)
  const [allowGift, setAllowGift] = useState(false);
  const [giftDatam, setgiftData] = useState<giftdata[]>();
  const [isSaving, setisSaving] = useState(false);
  const [isSaved, setisSaved] = useState(false);
  const [isErrror, setIsError] = useState(false)

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [rate, setRate] = useState<any>();
  const [wallet, setwalletbalance] =useState<WalletInfo|null>(null)

  const navigate = useNavigate()
  const getData = async () => {
    const [content] = await Promise.all([
      getContentnews(id as string, user_id as string),
      fetchRelatedVideos(
        category as string,
        subcat as string,
        user?.tags as string[]
      ),
    ]);
    if (!content.status) {
      // console.log("1234")
      setIsError(true)
      return
    }
    setIsError(false)
    setContent(timestampDate.parseTimestampToDate(content));
  };
  const fetchRelatedVideos = async (
    selectedCategory: string,
    type: string,
    tags: string[]
  ) => {
    try {
      const response = await axios.get(
        baseURL +
        `v1/channel/related/content?category=${selectedCategory}&subcategory=${type}&tags=${tags}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      setRelatedVideos(response.data.contents);
    } catch (error) {
      console.error("Error fetching related videos:", error);
    }
  };

  const checkSubscription = async () => {
    try {
      const response = await axios.get(
        `${baseURL}v1/channel/isSubscribed/${content?.channel.id}/${user?.id}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      setIsSubscribed(response.data.isSubscribed);
    } catch (error) {
      console.error("Error checking subscription status:", error);
    }
  };

  const getGifts = async () => {
    try {
      const response = await axios.get(`${baseURL}v1/gifts`, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      setgiftData(response.data.data);
      // Optionally, you might also want to use isLiked and isDisliked
    } catch (error) {
      console.error("Error fetching like and dislike counts:", error);
    }
  };

  const getLikeCount = async () => {
    try {
      const response = await axios.get(
        `${baseURL}v1/channel/likes/${id}?user_id=${user?.id}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );

      const { likes, dislikes, isLiked, isDisliked } = response.data;
      setLikes(likes);
      setDislikes(dislikes);
      setIsDislike(isDisliked);
      setIsLiked(isLiked);
      // Optionally, you might also want to use isLiked and isDisliked
    } catch (error) {
      console.error("Error fetching like and dislike counts:", error);
    }
  };

  const checkContent = async () => {
    try {
      const response = await axios.get(`${baseURL}v1/channel/check-content/${id}`, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      const res = response.data
      setisSaving(res.status)
      setisSaved(res.status)
    } catch (error) {
      console.error("Error checking content:", error);
    }
  };



  useEffect(() => {
    Promise.all([getLikeCount(), getData(), getGifts(), checkContent()]);
  }, []);

  useEffect(() => {
    if (content?.channel.id && user?.id) {
      checkSubscription();
    }
  }, [content?.channel.id, user?.id]);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleLike = async () => {
    setIsLiking(true);
    try {
      const response = await axios.post(
        baseURL + "v1/channel/like",
        {
          userId: user?.id,
          content_id: content?.ContentData.id,
          channel_Id: content?.channel.id,
          lastname: user?.last_name,
          contentTitle: content?.ContentData.title,
          channelName: content?.channel.name,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      getLikeCount();
      setLikeAnimation(true);
      setTimeout(() => setLikeAnimation(false), 1000); // Firework animation duration
    } catch (error) {
      console.error("Error liking content:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsLiking(false);
    }
  };

  const handleDislike = async () => {
    setIsDisliking(true);
    try {
      const response = await axios.post(
        baseURL + "v1/channel/dislike",
        {
          userId: user?.id,
          content_id: content?.ContentData.id,
          channel_Id: content?.channel.id,
          lastname: user?.last_name,
          contentTitle: content?.ContentData.title,
          channelName: content?.channel.name,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      getLikeCount();
      setDislikeAnimation(true);
      setTimeout(() => setDislikeAnimation(false), 1000); // Firework animation duration
    } catch (error) {
      console.error("Error disliking content:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsDisliking(false);
    }
  };

  const handleSubscribers = async () => {
    setIsSubscribing(true);
    try {
      const response = await axios.post(
        baseURL + "v1/channel/subscribe",
        {
          userId: user?.id,
          content_id: content?.ContentData.id,
          channel_Id: content?.channel.id,
          firstname: user?.first_name,
          lastname: user?.last_name,
          contentTitle: content?.ContentData.title,
          channelName: content?.channel.name,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      setIsSubscribed(!isSubscribed);
      setSubscribeAnimation(true);
      setTimeout(() => setSubscribeAnimation(false), 1000); // Firework animation duration
    } catch (error) {
      console.error("Error subscribing:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubscribing(false);
    }
  };


  // ✅ Open modal instead of paying immediately
  const handlePayment = async () => {
    if (!content) return;
    setloading(true);
    try {
const [rateValue, wallet] = await Promise.all([
  getRate(),
  getUserWallet(user?.id as string)
]);



const value = calculatePaymentAmounts(content?.ContentData.coin as number, rateValue);
const payload = {
  senderId: user?.id as string,
  receiverId: content?.channel.id as string,
  coinAmount:value.loveCoin,
  usd: value.usd,
  nairaValue: value.naira,
  contentId: content?.ContentData.id as string,
  contentTitle: content?.ContentData.title as string,
  type: "download" as "download" | "gift",
};
setwalletbalance(wallet)
setRate(rate?.user)
setPaymentDetails(payload);
setShowPaymentModal(true);
    } catch (err) {

} finally {
  setloading(false);
}
  };
const confirmPayment = async () => {
  if (!paymentDetails) return false;
  setProcessingPayment(true);
  try {
    const res = await processPayment(paymentDetails);
 
    toast.success("Payment response :" + res.message);
    triggerDownload(res.downloadUrl)
    return true;
  } catch (err) {
    toast.error("Payment failed:" + err);
    return false;
  } finally {
    setProcessingPayment(false);
  }
};








//   const handlePayment = async() => {
//     // if(user?.id === content?.channel.id){
//     //   return false
//     // }

//       const [rate] = await Promise.all([
//           getRate(),

//         ]);
//         console.log(rate)

//    const value = calculatePaymentAmounts(content?.ContentData.coin as number, rate)
//    const payload = {
//     senderId: user?.id as string,
//     receiverId: content?.channel.id as string,
//     coinAmount: content?.ContentData.coin as number,
//     usd: value.usd,
//     nairaValue: value.naira,
//     contentId: content?.ContentData.id as string,
//     contentTitle: content?.ContentData.title as string,
//     type: 'download' as 'download' | 'gift',
//     };

//    const handlePay = await processPayment(payload)
//    console.log({handlePay})
//     // Implement your payment logic here
//     // Return true if payment is successful, otherwise false
// setloading(false)
//     // return true;
//   };

const images: string[] =
  content?.ContentData && Array.isArray(content?.ContentData.video)
    ? content?.ContentData.video
    : [];

const handleSave = async () => {
  setisSaving(true);
  if (isSaved) return;

  try {
    const respo = await axios.post(
      `${baseURL}v1/channel/saved-content/${content?.ContentData.id}`,
      {}, // Pass an empty object for the body, if no data is required
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }
    );

    setisSaved(respo.data.status);
  } catch (error) {
    console.error("Error saving content:", error);
  }

  setisSaving(false);
};

const handleRoute = () => {
  navigate(`/main/channel/${content?.channel.id}/main`)
}


return (
  <div>
    <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
    <PaymentConfirmationModal
      isOpen={showPaymentModal}
      onClose={() => setShowPaymentModal(false)}
      onConfirm={confirmPayment}
      paymentDetails={paymentDetails}
      userBalance={wallet?.wallet|| 0}
     
    />

    {isErrror && <>
      <div className="flex flex-col justify-center items-center pt-6">
        {/* Title */}
        <h1 className="text-3xl font-bold text-primary mb-4">CONTENT SUSPENDED</h1>

        {/* Subtitle */}
        <p className="text-lg text-gray-600 mb-6">
          This content has been banned or suspended.
        </p>

        {/* Image */}
        <div className="mb-6">
          <img
            src="/image/s.png" // Use the correct image path or import the image directly
            alt="Suspended"
            className="w-32 h-32"
          />
        </div>

        {/* Information */}
        <p className="text-md text-gray-500 mb-4">For more information, please</p>

        {/* Contact button */}
        <button onClick={() => navigate("/Contact-us")} className="bg-primary text-white font-semibold py-2 px-8 rounded-full hover:bg-primary-dark shadow-md">
          Contact Us
        </button>
      </div>
    </>}

    {!isErrror && <div className="flex w-full relative">
      <div className="flex w-full relative">
        <div className="w-full px-2">
          <div className="flex flex-col gap-3 md:flex-row pt-4 md:pt-2 md:p-4">
            <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative">
                {/* Content Display Logic */}
                {content?.ContentData.type === "Document" && (
                  <MainDocumentPlayer
                    documentdocument={content?.ContentData}
                  />
                )}

                {content?.ContentData.type === "Activities" &&
                  content.ContentData.contentType === "image" && (
                    <ImageSlider images={images} />
                  )}

                {content?.ContentData.type !== "Document" &&
                  !(
                    content?.ContentData.type === "Activities" &&
                    content.ContentData.contentType === "image"
                  ) && (
                    <MainVideoPlayer
                      videoSrc={content?.ContentData.video as string}
                      className="h-[40vh] sm:h-[50vh] md:h-[60vh] lg:h-[70vh] xl:h-[80vh] rounded-lg overflow-hidden shadow-lg"
                      type={content?.ContentData.type as string}
                      content={content?.ContentData as VideoData}
                      coverImage={content?.ContentData.thumbnails[0] as string}
                      setAllowGift={setAllowGift}
                    />
                  )}

                {/* Content Info & Actions */}
                <div className="mt-4 sm:mt-6 space-y-4">
                  {/* Channel Info & Subscribe */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <img
                        src={content?.channel.logo[0]}
                        alt={`${content?.channel.name} Profile`}
                        className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex-shrink-0 ring-2 ring-gray-100"
                      />
                      <div className="min-w-0 flex-1">
                        <h1 className="font-bold text-sm sm:text-base md:text-lg lg:text-xl text-gray-900 line-clamp-2 leading-tight">
                          {content?.ContentData.title}
                        </h1>
                        <p
                          className="text-gray-600 cursor-pointer text-xs sm:text-sm md:text-base hover:text-primary transition-colors mt-1"
                          onClick={handleRoute}
                        >
                          {content?.channel.name}
                        </p>
                      </div>
                    </div>

                    {/* Subscribe Button */}
                    <button
                      onClick={handleSubscribers}
                      className={`${isSubscribed ? "bg-primary-dark hover:bg-primary-darker" : "bg-primary hover:bg-primary-dark"
                        } px-4 py-2 sm:px-6 sm:py-2.5 text-white rounded-full font-medium text-sm sm:text-base transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap`}
                      disabled={isSubscribing}
                    >
                      {isSubscribing ? (
                        <Spinner />
                      ) : (
                        <>
                          {isSubscribed && <FaBell className="w-4 h-4" />}
                          <span>{isSubscribed ? "Subscribed" : "Subscribe"}</span>
                        </>
                      )}
                      {subscribeAnimation && <FireworkAnimation />}
                    </button>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {/* Like Button */}
                    <button
                      onClick={handleLike}
                      className={`${isLiked
                          ? "bg-primary-dark text-white shadow-md"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        } px-3 py-2 sm:px-4 sm:py-2.5 rounded-full flex items-center gap-2 transition-all duration-200 text-sm sm:text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm`}
                      disabled={isLiking}
                    >
                      {isLiking ? (
                        <Spinner />
                      ) : (
                        <BiLike className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                      <span className="hidden xs:inline">{subscribersformatNumber(likes.length)}</span>
                      <span className="xs:hidden">{likes.length > 999 ? `${Math.floor(likes.length / 1000)}k` : likes.length}</span>
                      {likeAnimation && <FireworkAnimation />}
                    </button>

                    {/* Dislike Button */}
                    <button
                      onClick={handleDislike}
                      className={`${isDislike
                          ? "bg-primary-dark text-white shadow-md"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        } px-3 py-2 sm:px-4 sm:py-2.5 rounded-full flex items-center gap-2 transition-all duration-200 text-sm sm:text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm`}
                      disabled={isDisliking}
                    >
                      {isDisliking ? (
                        <Spinner />
                      ) : (
                        <BiDislike className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                      <span className="hidden xs:inline">{subscribersformatNumber(dislikes.length)}</span>
                      <span className="xs:hidden">{dislikes.length > 999 ? `${Math.floor(dislikes.length / 1000)}k` : dislikes.length}</span>
                      {dislikeAnimation && <FireworkAnimation />}
                    </button>

                    {/* Save Button */}
                    <button
                      onClick={handleSave}
                      className={`${isSaved
                          ? "bg-primary-dark text-white shadow-md"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        } px-3 py-2 sm:px-4 sm:py-2.5 rounded-full flex items-center gap-2 transition-all duration-200 text-sm sm:text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm`}
                      disabled={isSaving}
                    >
                      {isSaving ? (
                        <Spinner />
                      ) : (
                        <span>{isSaved ? "Saved" : "Save"}</span>
                      )}
                    </button>
                    {/* user?.id !== content?.channel.id && */}
                    {/* Download Button */}
                    {(content?.ContentData && content.ContentData.coin > 0) && (
                      <button
                        onClick={handlePayment}
                        disabled={loading}
                        className="bg-gray-100 text-gray-700 hover:bg-gray-200 px-3 py-2 sm:px-4 sm:py-2.5 rounded-full flex items-center gap-2 transition-all duration-200 text-sm sm:text-base font-medium hover:shadow-sm"
                      >
                        <MdFileDownload className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="hidden sm:inline">{loading ? "Processing" : "Download"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Comment Section */}
              <div className="mt-6 sm:mt-8">
                <CommentSection
                  channel={content?.channel as channel}
                  content={content?.ContentData as VideoData}
                  content_id={id as string}
                />
              </div>
            </div>
            <div className="lg:flex lg:w-1/5 flex-col space-y-4 mt-4 md:mt-0">
              { user_id !== content?.channel.id ? (
                <div className="bg-gray-200 w-full h-[40vh] flex items-center justify-center overflow-y-auto scroll-hidden">
                  <GiftEvent channel={content?.channel as channel} content={content?.ContentData as VideoData} giftDatam={giftDatam as giftdata[]} />
                </div>
              ) : (
                <>
                 <AdvertRotator/>
                </>
              )}
              {subcat === "Activities" && (
                <>
                   <AdvertRotator/>
                </>
              )}
              <div className="flex items-center justify-center overflow-hidden overflow-y-auto scrollbar-hide h-[80vh]">
                <div className="w-full">
                  {subcat !== "Activities" &&
                    relatedVideos.map((video, index) => (
                      <ShowContentSideContent
                        key={index}
                        thumbnail={video.thumbnails[0]}
                        title={video.title}
                        timeAgo={
                          video.created ? moment(video.created).fromNow() : ""
                        }
                        views={video.view}
                      />
                    ))}
                </div>
              </div>
               <AdvertRotator/>
            </div>
          </div>
        </div>
      </div>
    </div>}
  </div>
);
};

export default VideoPage;
