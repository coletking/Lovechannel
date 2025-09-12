import React, { useEffect, useRef, useState } from "react";
import Navbar from "../Component/Navbar";
import Sidebar from "../Component/Sidebar";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import { useAuth } from "../Services/AuthContext";
import ChannelHeader from "../Component/ChannelBanner";
import {
  getBlogPost,
  getChannal,
  getChannelContent,
  getChannelContentCount,
} from "../Services/channel";
import {
  channel as ChannelType,
  ContentDetails,
  contentPayload,
  countPayload,
  userModel,
  VideoData,
} from "../../Types/userInterface";
import EmptyContent from "../Component/EmptyContent";
import ActionButtons from "../Component/ChannelMenu";
import { useNavigate, useParams } from "react-router-dom";
import ChannelContentMenu from "../Component/ChannelContent";
import ChannelPropertiess from "../Component/ChannelProperties";
import ChannelWallet from "../Component/EarnWallet";
import ApprealContent from "../Component/ApprealContent";
import MainMarketPlace from "./MainMarketPlace";
import DashboardAdvert from "./AdvertDashboad";
import MessageDashboard from "../Component/MessageDashboard";
import ChannelSettings from "../Component/ChannelSettings";

// Basic Skeleton Loader Component
const SkeletonLoader = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-4 bg-gray-300 rounded"></div>
    <div className="h-4 bg-gray-300 rounded"></div>
    <div className="h-4 bg-gray-300 rounded"></div>
  </div>
);

const VideoUpload: React.FC = () => {
  const { id, type } = useParams();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [channel, setChannel] = useState<ChannelType | null>(null);
  const [count, setCount] = useState<countPayload>();
  const [selected, setSelected] = useState("uploads");
  const [selectedcontent, setSelectedcontent] = useState<
    "video" | "audio" | "document" | "activies" | "blog"
  >("video");
  const [contentProperty, setContentProperty] = useState<contentPayload>();
  const [isFixed, setIsFixed] = useState(false);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [loadingContent, setLoadingContent] = useState<boolean>(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const [blogconctent, setblogcontent] = useState<ContentDetails[]>();
  const [blogCount, setblogcouunt] = useState(0);
  const navigate = useNavigate();

  const getData = async () => {
    setLoading(true);
    setCount(undefined);
    setChannel(null);
    try {
      const [count, fetchedChannel] = await Promise.all([
        getChannelContentCount(user?.id),
        getChannal(user?.id as string),
      ]);
      if (fetchedChannel) {
        if(fetchedChannel.deactivated){
          setSelected("settings")
        }
        setChannel(fetchedChannel);
      } else {
        navigate("/create/new/channels")
        setChannel(null);
      }
      setCount(count);
    } catch (error) {
      console.error("Error fetching channel data:", error);
      setChannel(null);
    } finally {
      setLoading(false);
    }
  };

  const getBlog = async () => {
    setLoading(true);
    try {
      const respomse = await getBlogPost(user?.id);

      if (respomse) {
        setblogcontent(respomse.contents as ContentDetails[]);
        setblogcouunt(0);
      } else {
        setblogcontent(undefined);
        setblogcouunt(0);
      }
    } catch (error) {
      console.error("Error fetching channel data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (type === "fund") {
      setSelected("earn");
    }
    if (type === "market") {
      setSelected("market")
    }
    const handleResize = () => {
      setIsFixed(window.innerHeight >= (110 * window.innerHeight) / 100);
    };

    // Initial check
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Cleanup event listener on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const fetchContents = async (pageToken: string | null = null) => {
    setLoadingContent(true);
    try {
      const response = await getChannelContent(
        user?.id as string,
        pageToken as string
      );
      setContentProperty(response);
      setNextPageToken(response.nextPageToken);
    } catch (error) {
      console.error("Error fetching content data:", error);
    } finally {
      setLoadingContent(false);
    }
  };

  useEffect(() => {
    if (user) {
      getData();
      getBlog();
    }
  }, [user]);

  useEffect(() => {
    fetchContents();
  }, [selectedcontent]);

  useEffect(() => {
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && nextPageToken) {
        fetchContents(nextPageToken);
      }
    });

    if (document.querySelector("#load-more")) {
      observer.current.observe(document.querySelector("#load-more")!);
    }

    return () => {
      if (observer.current) observer.current.disconnect();
    };
  }, [nextPageToken, selectedcontent]);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleClick = (type: string) => {
    setSelected(type);
  };

  const handlegetcontent = (
    type: "video" | "audio" | "document" | "activies" | "blog"
  ) => {
    setSelectedcontent(type);
  };
  const handleContent = (content: VideoData) => {
    navigate(
      `/channel/${user?.id}/${content.id}/${content.selectedCategory}/${content.type}`
    );
  };

  return (
    <div>
      <div className={isFixed ? "fixed top-0 left-0 w-full z-50" : ""}>
        <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
      </div>

      {!channel && <SkeletonLoader />}

      {channel && !channel?.isActive && <ApprealContent id={id as string} />}

      {channel?.deactivated && <ChannelSettings getChannel={getData} channelId={channel.id}  initialDeactivatedState={channel.deactivated ? channel.deactivated : false}/>}

      { channel && channel?.isActive && !channel.deactivated  && (
        <div className={`pt-${isFixed ? "16" : "0"} w-full px-2`}>
          {loading ? (
            <SkeletonLoader />
          ) : channel ? (
            <>
              <ChannelHeader
                channel={channel}
                loading={loading}
                getData={getData}
              />
              <ActionButtons
                handleClick={handleClick}
                selected={selected}
                setSelected={setSelected}
                uploadCount={count as countPayload}
              />

              {selected === "uploads" && (
                <ChannelPropertiess
                  uploadCount={count as countPayload}
                  video={contentProperty?.videoContents || []}
                  document={contentProperty?.documentContents || []}
                  audio={contentProperty?.audioContents || []}
                  activities={contentProperty?.activityContents || []}
                  blog={(blogconctent as ContentDetails[]) || []}
                  selectedcontent={selectedcontent}
                  loading={loadingContent}
                  channel={channel}
                  user={user as userModel}
                  handleContent={handleContent}
                  getData={getData}
                  getBlog={getBlog}
                  handlegetcontent={handlegetcontent}
                />
              )}

              {selected === "market" && (
                <MainMarketPlace userid={user as userModel} />
              )}


              {selected === "advert" && (
                <DashboardAdvert userid={user as userModel} />
              )}

              {selected === "earn" && <ChannelWallet user_id={id as string} />}

              {selected === "message" && <MessageDashboard user_id={id as string} />}

              {selected === "settings" && <ChannelSettings getChannel={getData} channelId={channel.id}  initialDeactivatedState={channel.deactivated ? channel.deactivated : false}/>}
              <div id="load-more" />
            </>
          ) : (
            <EmptyContent path={`/dashboard/select-upload-type/${user?.id}/`} />
          )}
        </div>
      )}
    </div>
  );
};

export default VideoUpload;
