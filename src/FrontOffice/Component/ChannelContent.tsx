// src/components/ActionButtons.tsx

import React, { useState } from 'react';
import { FaVideo, FaList, FaDollarSign, FaCog } from 'react-icons/fa';
import { ContentDetails, countPayload } from '../../Types/userInterface';
import { formatNumber } from '../Services/channel';
import { MdAudiotrack } from "react-icons/md";
import { GrDocumentPdf } from "react-icons/gr";
import { TiBusinessCard } from "react-icons/ti";
import { FaBlogger } from "react-icons/fa6";
interface Props {
    uploadCount:countPayload
    handlegetcontent:(type:"video" | "audio" | "document" | "activies" | "blog")=>void
    selectedcontent:string
    blog:ContentDetails[]
  }
  
const ChannelContentMenu= ({uploadCount, handlegetcontent, selectedcontent, blog}:Props) => {
  return (
    <div className="flex justify-start overflow-x-auto space-x-4 mt-8 px-4">
    <button
      className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 whitespace-nowrap ${selectedcontent === 'video' ? 'text-primary' : ''}`}
      onClick={() => handlegetcontent('video')}
    >
      <FaVideo className="mr-2" />
      <span>{uploadCount ? formatNumber(uploadCount.videoCount) : 0} Videos</span>
    </button>
    <button
      className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 whitespace-nowrap ${selectedcontent === 'audio' ? 'text-primary' : ''}`}
      onClick={() => handlegetcontent('audio')}
    >
      <MdAudiotrack className="mr-2" />
      <span>{uploadCount ? formatNumber(uploadCount.audioCount) : 0}  Audio</span>
    </button>
    <button
      className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 whitespace-nowrap ${selectedcontent === 'document' ? 'text-primary' : ''}`}
      onClick={() => handlegetcontent('document')}
    >
      <GrDocumentPdf className="mr-2" />
      <span>{uploadCount ? formatNumber(uploadCount.documentCount) : 0}  Documents</span>
    </button>
    <button
      className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 whitespace-nowrap ${selectedcontent === 'activies' ? 'text-primary' : ''}`}
      onClick={() => handlegetcontent('activies')}
    >
      <TiBusinessCard className="mr-2" />
      <span>{uploadCount ? formatNumber(uploadCount.activityCount) : 0}  Activities</span>
    </button>

    <button
      className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 whitespace-nowrap ${selectedcontent === 'activies' ? 'text-primary' : ''}`}
      onClick={() => handlegetcontent('blog')}
    >
      <FaBlogger className="mr-2" />
      <span>{blog ? formatNumber(blog.length) : 0}  Blog</span>
    </button>
  </div>
  );
};

export default ChannelContentMenu;
