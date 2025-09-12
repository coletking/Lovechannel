import React, { useEffect, useState } from "react";
import { TimestampDate } from "timestamp-date";
import { fetchFilter, VideoData } from "../../Types/userInterface";
import { useAuth } from "../Services/AuthContext";
//import { getAllContentByTag } from "../Services/channel";
import { useNavigate } from "react-router-dom";
import LoadingSkeleton from "./LoadingSkeleton";
import ContentCards from "./ContentCards";
import {fetchPaginatedContents, filterAndSortContents, filterAndSortContentsByImpressions, loadAndProcessContents } from "../Services/channel";

interface Props {
  tags: string;
}

function ViewTrending({ tags }: Props) {
  const [content, setContent] = useState<VideoData[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [debouncedScroll, setDebouncedScroll] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user, loading } = useAuth();
  const [videoContent, setVideoContent] = useState<VideoData[]>([]);
  const [audioContent, setAudioContent] = useState<VideoData[]>([]);
  const [documentContent, setDocumentContent] = useState<VideoData[]>([]);
  const [recent, setRecentContent] = useState<VideoData[]>([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchContents(1);
  }, []);

  const timestampDate = new TimestampDate();
  const fetchContents = async (page: number) => {
    if (isFetching) return; // Prevent multiple calls while fetching
    setIsFetching(true);
    try {
      const content = await fetchPaginatedContents(page, 30)
      const sortedContents =  await filterAndSortContentsByImpressions(timestampDate.parseTimestampToDate(content), user?.tags || []);
      setContent((prevContent) => [...prevContent, ...sortedContents.impressionContents]);
      setRecentContent((prevContent) => [...prevContent, ...sortedContents.recentContents]);
      setVideoContent((prevContent) => [...prevContent, ...sortedContents.videos]);
      setAudioContent((prevContent) => [...prevContent, ...sortedContents.audios]);
      setDocumentContent((prevContent) => [...prevContent, ...sortedContents.documents]);
     // setHasMore(response.hasMore);
    } catch (error) {
      console.error("Error fetching contents:", error);
    } finally {
      setIsFetching(false);
      setIsLoading(false); // Set loading to false when data is fetched
    }
  };
  const handleScroll = () => {
    if (
      window.scrollY + window.innerHeight >= document.body.offsetHeight - 50 &&
      hasMore &&
      !isFetching // Only fetch if not already fetching
    ) {
      if (debouncedScroll !== null) {
        clearTimeout(debouncedScroll);
      }

      const timeout = setTimeout(() => {
        fetchContents(content.length / 10 + 1);
      }, 200); // Debounce scroll event
      setDebouncedScroll(timeout as any);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (debouncedScroll !== null) {
        clearTimeout(debouncedScroll);
      }
    };
  }, [hasMore, isFetching, content.length, debouncedScroll]);

  const handleGoHome = () => {
    navigate("/");
  };

  return (
    <div className="w-full py-4 min-h-screen">
    {isLoading ? (
      <LoadingSkeleton />
    ) : (
      <>
        {content.length === 0 &&
        videoContent.length === 0 &&
        audioContent.length === 0 &&
        documentContent.length === 0 ? (
          <div className="text-center">
            <p className="text-lg mb-4">Empty content found. Please visit home.</p>
            <button
              className="bg-purple-500 text-white py-2 px-4 rounded"
              onClick={handleGoHome}
            >
              Go Home
            </button>
          </div>
        ) : (
          <>
            {content.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold my-4">Most Viewed</h2>
                <ContentCards data={content} />
              </>
            )}

            {recent.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold my-4">Recent Content</h2>
                <ContentCards data={recent} />
              </>
            )}

            {videoContent.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold my-4">Video Content</h2>
                <ContentCards data={videoContent} />
              </>
            )}

            {audioContent.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold my-4">Audio Content</h2>
                <ContentCards data={audioContent} />
              </>
            )}

            {documentContent.length > 0 && (
              <>
                <h2 className="text-2xl font-semibold my-4">Document Content</h2>
                <ContentCards data={documentContent} />
              </>
            )}
          </>
        )}
      </>
    )}
  </div>
  );
}

export default ViewTrending;
