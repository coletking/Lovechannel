import React, { useRef, useState, useEffect } from "react";
import ReactPlayer from "react-player";
import axios from "axios";
import { baseURL } from "../../firebase";
import { VideoData } from "../../Types/userInterface";
import { useAuth } from "../Services/AuthContext";
import { getCookies } from "../Services/getUser";
import { MdReplay } from "react-icons/md";

interface VideoPlayerProps {
  videoSrc: string;
  className: string;
  type: string;
  content: VideoData;
  coverImage: string;
  setAllowGift:(allow:boolean) =>void
}

interface HTMLDivElementWithFullscreen extends HTMLDivElement {
  webkitRequestFullscreen?: () => Promise<void>;
  msRequestFullscreen?: () => Promise<void>;
}

const MainVideoPlayer: React.FC<VideoPlayerProps> = ({
  videoSrc,
  className,
  type,
  content,
  coverImage,
  setAllowGift
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isEnded, setIsEnded] = useState(false);
  const [showCover, setShowCover] = useState(true);
  const [adIndex, setAdIndex] = useState(0);
  const [showAd, setShowAd] = useState(false);
  const [adCountdown, setAdCountdown] = useState(5);
  const [isBuffering, setIsBuffering] = useState(false);
  const [relatedVideos, setRelatedVideos] = useState<VideoData[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  
  const videoRef = useRef<ReactPlayer>(null);
  const playerRef = useRef<HTMLDivElementWithFullscreen>(null);
  const { user } = useAuth();
  const impressionTimeout = useRef<NodeJS.Timeout | null>(null);

  // Check for mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (isEnded) {
      fetchRelatedVideos();
    }
  }, [isEnded]);

  useEffect(() => {
    if (showAd && adCountdown > 0) {
      const timer = setTimeout(() => setAdCountdown(adCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [showAd, adCountdown]);

  const addImpression = async () => {
    try {
      await axios.post(
        `${baseURL}v1/channel/addImpressionAndView/${content.id}`,
        {
          userId: user?.id,
          impressionOnly: true,
          name: `${user?.first_name} ${user?.last_name}`,
          image: user?.image,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
    } catch (error) {
      console.error("Error adding impression:", error);
    }
  };

  const addView = async () => {
    try {
      await axios.post(
        `${baseURL}v1/channel/addImpressionAndView/${content.id}`,
        {
          userId: user?.id,
          impressionOnly: false,
          name: `${user?.first_name} ${user?.last_name}`,
          image: user?.image,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
    } catch (error) {
      console.error("Error adding view:", error);
    }
  };

  const handlePlayPause = () => {
    if (showCover) {
      setShowCover(false);
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgress = (state: { played: number; playedSeconds: number }) => {
    setCurrentTime(state.playedSeconds);
    setProgress(state.played * 100);
    const addImpressiontime = Math.round(state.played * 100);
    if(addImpressiontime === 3){
      addImpression();
    }

    const interval = duration / 2;

    if(adIndex === 1){
      setAllowGift(true)
    }
    if (
      !showAd &&
      adIndex < 2 &&
      (state.playedSeconds >= interval * (adIndex + 1) || adIndex === 0)
    ) {
      setIsPlaying(false);
      setShowAd(true);
      setAdCountdown(5);
    }
  };

  const handleDuration = (duration: number) => {
    setDuration(duration);
  };

  const handleFullScreen = () => {
    if (playerRef.current) {
      if (playerRef.current.requestFullscreen) {
        playerRef.current.requestFullscreen();
      } else if (playerRef.current.webkitRequestFullscreen) {
        playerRef.current.webkitRequestFullscreen();
      } else if (playerRef.current.msRequestFullscreen) {
        playerRef.current.msRequestFullscreen();
      }
    }
  };

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(event.target.value);
    setVolume(newVolume);
  };

  const handleSeekChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(event.target.value);
    setProgress(newProgress);
    if (videoRef.current) {
      videoRef.current.seekTo(newProgress / 100, "fraction");
    }
  };

  const addHistory = async () => {
    try {
      await axios.post(`${baseURL}v1/channel/history/${content.id}`,{}, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
    } catch (error) {
      console.error("Error adding to history:", error);
    }
  };

  const handleEnded = () => {
    setIsEnded(true);
    addHistory()
    addView();
  };

  const fetchRelatedVideos = async () => {
    try {
      const response = await axios.get(
        baseURL +
          `v1/channel/related/content?category=${content.selectedCategory}&subcategory=${content.type}&tags=${user?.tags}`,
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

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const handlePlayAgain = () => {
    setProgress(0);
    setIsPlaying(false);
    setIsEnded(false);
  };

  const handleSkipAd = () => {
    setShowAd(false);
    setIsPlaying(true);
    setAdIndex(adIndex + 1);
  };

  const handleBuffer = () => {
    setIsBuffering(true);
  };

  const handleBufferEnd = () => {
    setIsBuffering(false);
  };

  return (
    <div className="relative w-full bg-black aspect-video max-w-full overflow-hidden" ref={playerRef}>
      {showCover ? (
        <img
          src={coverImage}
          alt="cover"
          className="w-full h-full object-cover cursor-pointer"
          onClick={handlePlayPause}
        />
      ) : (
        <div
          className={`relative w-full h-full ${className}`}
          style={
            type === "Audio"
              ? {
                  backgroundImage: `url(${coverImage})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : {}
          }
        >
          <ReactPlayer
            ref={videoRef}
            url={videoSrc}
            playing={isPlaying}
            volume={volume}
            onProgress={handleProgress}
            onDuration={handleDuration}
            onEnded={handleEnded}
            onBuffer={handleBuffer}
            onBufferEnd={handleBufferEnd}
            height="100%"
            width="100%"
            controls={false}
          />
        </div>
      )}
      
      {/* Time Display */}
      <div className="absolute bottom-12 sm:bottom-16 md:bottom-20 left-2 sm:left-4 z-30">
        <span className="text-white text-xs sm:text-sm md:text-base bg-black bg-opacity-50 px-2 py-1 rounded">
          {formatTime(currentTime)}/{formatTime(duration)}
        </span>
      </div>
      
      {/* Controls */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-black bg-opacity-70 p-2 sm:p-3 md:p-4 rounded-md">
        {/* Play/Pause Button */}
        <button 
          className="text-white text-lg sm:text-xl md:text-2xl flex-shrink-0 hover:opacity-80 transition-opacity p-1" 
          onClick={handlePlayPause}
        >
          {isPlaying ? "⏸" : "▶"}
        </button>
        
        {/* Progress Bar */}
        <input
          type="range"
          min="0"
          max="100"
          step="0.1"
          value={progress}
          onChange={handleSeekChange}
          className="flex-1 mx-2 sm:mx-3 h-1 sm:h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer
                   [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 
                   sm:[&::-webkit-slider-thumb]:h-4 sm:[&::-webkit-slider-thumb]:w-4 
                   [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
        />
        
        {/* Volume Control - Hidden on small screens */}
        {!isMobile && (
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={handleVolumeChange}
            className="w-16 sm:w-20 md:w-24 mx-2 h-1 sm:h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 
                     sm:[&::-webkit-slider-thumb]:h-4 sm:[&::-webkit-slider-thumb]:w-4 
                     [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
          />
        )}
        
        {/* Fullscreen Button */}
        <button 
          className="text-white text-lg sm:text-xl md:text-2xl flex-shrink-0 hover:opacity-80 transition-opacity p-1" 
          onClick={handleFullScreen}
        >
          ⛶
        </button>
      </div>
      
      {/* End Screen with Related Videos */}
      {isEnded && (
        <div className="absolute inset-0 bg-black bg-opacity-90 flex flex-col justify-center items-center p-4 overflow-y-auto">
          <button
            className="text-white text-xl sm:text-2xl mb-4 sm:mb-6 flex items-center gap-2 sm:gap-4 hover:opacity-80 transition-opacity"
            onClick={handlePlayAgain}
          >
            Replay <MdReplay className="text-xl sm:text-2xl" />
          </button>
          
          {/* Related Videos Grid */}
          <div className="w-full max-w-6xl">
            <h3 className="text-white text-lg sm:text-xl md:text-2xl mb-4 text-center">Related Videos</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 max-h-96 overflow-y-auto">
              {relatedVideos &&
                relatedVideos.map((video) => (
                  <div
                    key={video.id}
                    className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:bg-gray-700 transition-colors"
                    onClick={() =>
                      (window.location.href = `/channel/YZ34G9yun5uOqj5ZxooV/${video.id}/politics/Videos`)
                    }
                  >
                    <img 
                      src={video.thumbnails[0]} 
                      alt={video.title}
                      className="w-full h-32 sm:h-40 md:h-48 object-cover"
                    />
                    <div className="p-2 sm:p-3">
                      <p className="text-white text-sm sm:text-base line-clamp-2 leading-tight">
                        {video.title}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Ad Overlay */}
      {!isEnded && showAd && (
        <div className="absolute inset-0 bg-black bg-opacity-90 flex flex-col justify-center items-center p-4 text-center">
          <div className="text-white text-lg sm:text-xl md:text-2xl mb-4">
            Advertisement {adIndex + 1}/3
          </div>
          <div className="text-white text-3xl sm:text-4xl md:text-6xl mb-6 font-bold">
            {adCountdown}
          </div>
          {adCountdown <= 5 && (
            <button 
              className="text-white text-lg sm:text-xl md:text-2xl bg-blue-600 hover:bg-blue-700 px-4 sm:px-6 py-2 sm:py-3 rounded-lg transition-colors" 
              onClick={handleSkipAd}
            >
              Skip Ad
            </button>
          )}
        </div>
      )}
      
      {/* Buffering Overlay */}
      {isBuffering && (
        <div className="absolute inset-0 flex justify-center items-center bg-black bg-opacity-75">
          <div className="text-white text-lg sm:text-xl md:text-2xl animate-pulse">
            Loading...
          </div>
        </div>
      )}
    </div>
  );
};

export default MainVideoPlayer;