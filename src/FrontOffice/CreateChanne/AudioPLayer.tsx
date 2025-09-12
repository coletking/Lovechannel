import React, { useEffect, useState, useRef } from 'react';

interface AudioPlayerProps {
  audioSrc: string;
  setBase64Audio: (base64: string | null) => void;
  className: string;
  isShowButton: boolean;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioSrc, setBase64Audio, className, isShowButton }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    fetch(audioSrc)
      .then(response => response.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result?.toString().split(",")[1];
          setBase64Audio(base64String || null);
        };
        reader.readAsDataURL(blob);
      });
  }, [audioSrc, setBase64Audio]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleProgress = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(event.target.value);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    setVolume(newVolume);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className={`relative w-full ${className}`} style={{ backgroundImage: 'url(/image/c.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <audio ref={audioRef} onTimeUpdate={handleProgress} onLoadedMetadata={handleLoadedMetadata} className="w-full">
        <source src={audioSrc} type="audio/mp3" />
        Your browser does not support the audio element.
      </audio>
      <span className="absolute bottom-14 left-4  z-30 text-white">{formatTime(currentTime)}/{formatTime(duration - currentTime)}</span>
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-black bg-opacity-50 p-2 rounded-md">
        <button className="text-white text-2xl" onClick={handlePlayPause}>
          {isPlaying ? '⏸' : '▶'}
        </button>
        {/* <span className="text-white">{formatTime(currentTime)}</span> */}
        <div className="flex-1 mx-1 h-2 bg-gray-400 rounded-full relative">
          <div className="absolute left-0 h-full bg-white rounded-full" style={{ width: `${progress}%` }}></div>
        </div>
        {/* <span className="text-white">{formatTime(duration - currentTime)}</span> */}
        <input type="range" min="0" max="1" step="0.01" value={volume} onChange={handleVolumeChange} className="mx-1" />
      </div>
    </div>
  );
};

export default AudioPlayer;
