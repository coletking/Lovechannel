"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { baseURL } from "../../firebase";

interface Advert {
  id: string;
  title?: string;
  description?: string;
  fileType?: string; // "image" | "video"
  content?: string[]; // array of media URLs
  [key: string]: any;
}

const AdvertRotator: React.FC = () => {
  const [adverts, setAdverts] = useState<Advert[]>([]);
  const [currentAdvert, setCurrentAdvert] = useState<Advert | null>(null);

  useEffect(() => {
    const fetchAdverts = async () => {
      try {
        const res = await axios.post(`${baseURL}v1/admin/advert/active`);
        const data = res.data;
        if (data?.status && data.adverts) {
          setAdverts(data.adverts);
          if (data.adverts.length > 0) {
            setCurrentAdvert(
              data.adverts[Math.floor(Math.random() * data.adverts.length)]
            );
          }
        }
      } catch (error) {
        console.error("Error fetching adverts:", error);
      }
    };

    fetchAdverts();
  }, []);

  useEffect(() => {
    if (adverts.length === 0) return;

    const interval = setInterval(() => {
      const randomAdvert =
        adverts[Math.floor(Math.random() * adverts.length)];
      setCurrentAdvert(randomAdvert);
    }, 43000); // 43 seconds

    return () => clearInterval(interval);
  }, [adverts]);

  if (!currentAdvert) return null;

  const mediaUrl =
    currentAdvert.content && currentAdvert.content.length > 0
      ? currentAdvert.content[0]
      : "";

  return (
  <div className="">
    {currentAdvert &&   <div className="w-full flex justify-center items-center p-4">
      <div className="max-w-lg w-full bg-white shadow-lg rounded-2xl p-4">
        {/* Render based on fileType */}
        {currentAdvert.fileType?.toLowerCase() === "image" && mediaUrl && (
          <img
            src={mediaUrl}
            alt={currentAdvert.title || "Advert"}
            className="w-full h-32 object-fill"
          />
        )}

        {currentAdvert.fileType?.toLowerCase() === "video" && mediaUrl && (
          <video
            src={mediaUrl}
            controls
            className="w-full h-32 object-cover rounded-xl"
          />
        )}

      </div>
    </div>}
  </div>
  );
};

export default AdvertRotator;
