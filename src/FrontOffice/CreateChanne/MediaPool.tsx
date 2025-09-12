import React from 'react';
import VideoComponent from './VideoPool';

interface FileWithURL {
  file: File;
  url: string;
}

interface SelectedFilesDisplayProps {
  selectedFiles: FileWithURL[];
}

const SelectedFilesDisplay: React.FC<SelectedFilesDisplayProps> = ({ selectedFiles }) => {
  return (
    <div className={selectedFiles.length > 1 ? "grid grid-cols-1 place-content-center md:grid-cols-2 lg:grid-cols-3  gap-2 place-items-center mb-5" : ""}>
      {selectedFiles.map(({ file, url }, index) => (
        <div key={index} className="shadow-lg p-3 flex justify-center items-center mb-3">
          {file.type.startsWith('image/') ? (
            <img src={url} alt={`Selected file ${index + 1}`} className="w-auto h-[30vh]" />
          ) : (
            <VideoComponent videoSrc={url} className="h-[45vh]"/>
          )}
        </div>
      ))}
    </div>
  );
};

export default SelectedFilesDisplay;
