import React, { useEffect, useState } from "react";
import { MdOutlineClose } from "react-icons/md";
import { VideoData } from "../../Types/userInterface";
import axios from "axios";
import { baseURL } from "../../firebase";
import { useAuth } from "../Services/AuthContext";
import { getCookies } from "../Services/getUser";
import { Zoom } from "react-toastify";

interface PdfViewerProps {
  documentdocument: VideoData;
}

const PdfViewer: React.FC<PdfViewerProps> = ({ documentdocument }) => {
  const [viewMoreClicked, setViewMoreClicked] = useState(false);
  const { user } = useAuth();
  useEffect(() => {
    const timer = setTimeout(() => {
      addImpression();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleView = () => {
    if (documentdocument.coin < 0) {
      handleViewMore();
      setViewMoreClicked(true);
    } else {
      handleViewMore();
      setViewMoreClicked(true);
    }
  };

  // const handleViewMore = async () => {
  //   try {
  //     const response = await axios.get(`${baseURL}v1/channel/download/${documentdocument.id}/${user?.id}`, {
  //       responseType: 'blob',
  //     });
  //     if (response.status !== 200) {
  //       throw new Error('Network response was not ok');
  //     }
  //     const url = window.URL.createObjectURL(new Blob([response.data]));
  //     window.open(url, '_blank');
  //     window.URL.revokeObjectURL(url);

  //     addView(); // Call the addView function after the action is initiated
  //   } catch (error) {
  //     console.error('Failed to open the PDF:', error);
  //     // Handle the error as needed
  //   }
  //}
  const handleViewMore = () => {
    const watermarkedUrl = documentdocument.video;

    // Create a new tab
    const newTab = window.open("", "_blank");

    // Create an anchor element
    const link:any = document.createElement("a");
    link.href = watermarkedUrl;
    link.download = documentdocument.title;

    // Add the anchor element to the new tab's document
    newTab?.document.body.appendChild(link);

    // Trigger the download
    link.click();
    newTab?.document.body.removeChild(link);

    addView();
  };

  const addImpression = async () => {
    try {
      await axios.post(
        `${baseURL}v1/channel/addImpressionAndView/${documentdocument.id}`,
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
        `${baseURL}v1/channel/addImpressionAndView/${documentdocument.id}`,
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
  return (
    <>
      <div className="">
        <img
          src={documentdocument.thumbnails[0]}
          alt="Document Cover"
          className="w-full h-[50vh] object-cover mb-4"
        />
        <h2 className="text-xl font-semibold">{documentdocument.title}</h2>
        <p className="text-gray-600">{documentdocument.description}</p>

        <button
          onClick={handleView}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded"
        >
          Open
        </button>
      </div>
    </>
  );
};

export default PdfViewer;
