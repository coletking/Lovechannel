import React, { useEffect, useRef, useState } from "react";

interface VideoPlayerProps {
  videoSrc: string;
  videoRef: React.RefObject<HTMLVideoElement>;
  setBase64Video: (base64: string | null) => void;
  className: string;
  isShowbuton: boolean;
}

// Extend HTMLDivElement to include webkitRequestFullscreen and msRequestFullscreen
interface HTMLDivElementWithFullscreen extends HTMLDivElement {
  webkitRequestFullscreen?: () => Promise<void>;
  msRequestFullscreen?: () => Promise<void>;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoSrc, videoRef, setBase64Video, isShowbuton, className }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1); // Initial volume set to 100%
  const playerRef = useRef<HTMLDivElementWithFullscreen>(null);

  useEffect(() => {
    fetch(videoSrc)
      .then((response) => response.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result?.toString().split(",")[1];
          setBase64Video(base64String  || null);
        };
        reader.readAsDataURL(blob);
      });
  }, [videoSrc, setBase64Video]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgress = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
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
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
    setVolume(newVolume);
  };

  const handleDownloadAttempt = (event: React.MouseEvent) => {
    event.preventDefault();
    alert("Download is not allowed.");
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="relative w-full bg-black" ref={playerRef}>
      <div className="flex justify-center items-center">
        <video
          ref={videoRef}
          onTimeUpdate={handleProgress}
          onLoadedMetadata={handleLoadedMetadata}
          className={className}
          controls={false}
        >
          <source src={videoSrc} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
      <span className="absolute bottom-14 left-4  z-30 text-white">{formatTime(currentTime)}/{formatTime(duration - currentTime)}</span>
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-black bg-opacity-50 p-2 rounded-md">
      
        <button className="text-white text-2xl" onClick={handlePlayPause}>
          {isPlaying ? "⏸" : "▶"}
        </button>
        
        <div className="flex-1 mx-1 h-2 bg-gray-400 rounded-full relative">
          <div className="absolute top-0 left-0 h-full bg-white rounded-full" style={{ width: `${progress}%` }}></div>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={handleVolumeChange}
          className="mx-1"
        />
        <button className="text-white text-2xl" onClick={handleFullScreen}>
          ⛶
        </button>
      </div>
      {isShowbuton && (
        <a
          href="#"
          onClick={handleDownloadAttempt}
          className="text-white absolute top-0 right-0 bg-primary p-2 rounded-lg m-4"
        >
          Download
        </a>
      )}
    </div>
  );
};

export default VideoPlayer;
