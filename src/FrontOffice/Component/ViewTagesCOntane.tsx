import React, { useEffect, useState, useCallback, useRef } from "react";
import { TimestampDate } from "timestamp-date";
import {
  Category,
  fetchFilter,
  userModel,
  VideoData,
} from "../../Types/userInterface";
import { useAuth } from "../Services/AuthContext";
import { useNavigate } from "react-router-dom";
import LoadingSkeleton from "./LoadingSkeleton";
import ContentCards from "./ContentCards";
import { getCategoryByID, loadAndProcessContents } from "../Services/channel";
import EmptyContent from "./EmptyContent";
import ActivitiesCard from "./ActivitiesCard";

interface Props {
  category: string;
  subcategory: string;
  user: userModel;
}

function ViewContentMain({ category, subcategory, user }: Props) {
  const [content, setContent] = useState<VideoData[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const [videoContent, setVideoContent] = useState<VideoData[]>([]);
  const [audioContent, setAudioContent] = useState<VideoData[]>([]);
  const [documentContent, setDocumentContent] = useState<VideoData[]>([]);
  const [recent, setRecentContent] = useState<VideoData[]>([]);
  const [cat, setSelectedCat] = useState<Category>();
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  
  const navigate = useNavigate();
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitialLoadRef = useRef(true);

  const timestampDate = new TimestampDate();

  const fetchContents = useCallback(async (page: number, isInitial = false) => {
    if (isFetching && !isInitial) return;
    
    setIsFetching(true);
    setError(null);
    
    try {
      // Only fetch category info on initial load
      if (isInitial || !cat) {
        const categoryData = await getCategoryByID(category);
        setSelectedCat(categoryData.data.data);
      }

      const contentData = await loadAndProcessContents(
        page,
        30,
        user?.tags as string[],
        category,
        subcategory
      );
      
      const sortedContents: fetchFilter = timestampDate.parseTimestampToDate(contentData);
      
      if (isInitial) {
        // Reset content for initial load
        setContent(sortedContents.impressionContents);
        setRecentContent(sortedContents.recentContents);
      } else {
        // Append content for pagination
        setContent(prev => [...prev, ...sortedContents.impressionContents]);
        setRecentContent(prev => [...prev, ...sortedContents.recentContents]);
      }
      
      // Check if we have more content
      setHasMore(sortedContents.impressionContents.length === 30);
      setCurrentPage(page);
      
    } catch (error) {
      console.error("Error fetching contents:", error);
      setError("Failed to load content. Please try again.");
    } finally {
      setIsFetching(false);
      setIsLoading(false);
    }
  }, [category, subcategory, user?.tags, cat, isFetching]);

  // Initial load
  useEffect(() => {
    if (isInitialLoadRef.current) {
      fetchContents(1, true);
      isInitialLoadRef.current = false;
    }
  }, [fetchContents]);

  // Debounced scroll handler
  const handleScroll = useCallback(() => {
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      const { scrollY, innerHeight } = window;
      const { offsetHeight } = document.body;
      
      if (
        scrollY + innerHeight >= offsetHeight - 1000 && // Load earlier for better UX
        hasMore &&
        !isFetching &&
        !isLoading
      ) {
        fetchContents(currentPage + 1);
      }
    }, 300);
  }, [hasMore, isFetching, isLoading, currentPage, fetchContents]);

  // Scroll event listener
  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScroll]);

  // Reset when category/subcategory changes
  useEffect(() => {
    setContent([]);
    setRecentContent([]);
    setCurrentPage(1);
    setHasMore(true);
    setIsLoading(true);
    setError(null);
    isInitialLoadRef.current = true;
  }, [category, subcategory]);

  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-2">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No content found</h3>
        <p className="text-gray-500">
          Sorry, no items were found in this category. Try exploring other categories or check back later.
        </p>
      </div>
    </div>
  );

  const renderErrorState = () => (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-8">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
          <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h3>
        <p className="text-gray-500 mb-4">{error}</p>
        <button
          onClick={() => fetchContents(1, true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>
  );

  const renderContentSection = (title: string, data: VideoData[], showDivider = true) => (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <span className="text-sm text-gray-500">{data.length} items</span>
      </div>
      <ContentCards data={data} />
      {showDivider && <div className="border-b border-gray-200 mt-8" />}
    </div>
  );

  const renderLoadingMore = () => (
    <div className="flex justify-center items-center py-8">
      <div className="flex items-center space-x-2 text-gray-600">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
        <span className="text-sm">Loading more content...</span>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="w-full py-6">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error && content.length === 0 && recent.length === 0) {
    return renderErrorState();
  }

  return (
    <div className="w-full py-6 min-h-screen">
      <div className=" mx-auto px-4 ">
        {/* Category Header */}
        {cat && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{cat.name}</h1>
            {/* {cat.description && (
              <p className="text-gray-600 max-w-3xl">{cat.description}</p>
            )} */}
          </div>
        )}

        {/* Activities Category */}
        {cat?.name === "Activities" && (
          <>
            {content.length > 0 ? (
              <div>
                <ActivitiesCard data={content} />
                {isFetching && renderLoadingMore()}
              </div>
            ) : (
              renderEmptyState()
            )}
          </>
        )}

        {/* Other Categories */}
        {cat?.name !== "Activities" && (
          <>
            {content.length === 0 && recent.length === 0 ? (
              renderEmptyState()
            ) : (
              <div className="space-y-0">
                {content.length > 0 && renderContentSection("", content)}
                {recent.length > 0 && renderContentSection("", recent)}
                {videoContent.length > 0 && renderContentSection("", videoContent)}
                {audioContent.length > 0 && renderContentSection("", audioContent)}
                {documentContent.length > 0 && renderContentSection("", documentContent, false)}
                
                {isFetching && renderLoadingMore()}
                
                {!hasMore && (content.length > 0 || recent.length > 0) && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">You've reached the end of the content</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ViewContentMain;