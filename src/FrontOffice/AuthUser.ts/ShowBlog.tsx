import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getBlog,
  getRecentContent,
  getRelatedContent,
  subscribersformatNumber,
} from "../Services/channel";
import {
  channel,
  ContentDetails,
} from "../../Types/userInterface";
import { TimestampDate } from "timestamp-date";
import moment from "moment";
import Navbar from "../Component/Navbar";
import { useAuth } from "../Services/AuthContext";
import { BiLike, BiDislike, BiShare, BiBookmark } from "react-icons/bi";
import axios from "axios";
import { getCookies } from "../Services/getUser";
import { baseURL } from "../../firebase";
import { 
  FaBell, 
  FaEye, 
  FaClock, 
  FaUser, 
  FaTag, 
  FaShare, 
  FaBookmark,
  FaChevronUp,
  FaComment,
  FaHeart,
  FaFire,
  FaStar,
  FaFlag,
  FaChevronRight
} from "react-icons/fa";
import { 
  HiOutlineSparkles, 
  HiOutlineDocumentText,
  HiOutlineLightBulb 
} from "react-icons/hi";
import { MdUpdate, MdRecommend, MdTrendingUp } from "react-icons/md";
import Spinner from "../Spinner";
import FireworkAnimation from "../FireWorkAnimation";
import { pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import NewsCard from "../Component/NewsCard";
import TruncatedHTML from "../Component/TruncateHTML";
import BlogCommentSection from "../Component/BlogComment";
import LoadingSkeleton from "../Component/LoadingSkeleton";
import ReportComponent from "../Component/ReportComponent";
import Button from "../../utils/Button";

interface contentPayload {
  ContentData: ContentDetails;
  channel: channel;
}

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const ShowBlog: React.FC = () => {
  const { user_id, id } = useParams();
  const [content, setContent] = useState<contentPayload>();
  const timestampDate = new TimestampDate();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const [likes, setLikes] = useState([]);
  const [dislikes, setDislikes] = useState([]);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [isLiked, setIsLiked] = useState();
  const [isDislike, setIsDislike] = useState();
  const [isLiking, setIsLiking] = useState(false);
  const [isDisliking, setIsDisliking] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [likeAnimation, setLikeAnimation] = useState(false);
  const [dislikeAnimation, setDislikeAnimation] = useState(false);
  const [subscribeAnimation, setSubscribeAnimation] = useState(false);
  const [recentBlog, setRecentBlog] = useState<ContentDetails[]>([]);
  const [relatedBlog, setRelatedBlog] = useState<ContentDetails[]>([]);
  const [ReportModal, setReportModal] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const navigate = useNavigate();

  const getData = async () => {
    const [content] = await Promise.all([
      await getBlog(id as string, user_id as string),
    ]);
    if (content) {
      const [relatedData, recentData] = await Promise.all([
        getRelatedContent(content.ContentData.category),
        getRecentContent(content.ContentData.category),
      ]);
      setRecentBlog(recentData.contents);
      setRelatedBlog(relatedData.contents);
    }
    setContent(timestampDate.parseTimestampToDate(content));
  };

  useEffect(() => {
    getData();
  }, []);

  useEffect(() => {
    addImpression();
    const timer = setTimeout(() => {
      addView();
    }, 180000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.pageYOffset / totalHeight) * 100;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const addImpression = async () => {
    try {
      await axios.post(
        `${baseURL}v1/blog/addImpressionAndView/${id}`,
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
        `${baseURL}v1/blog/addImpressionAndView/${id}`,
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

  const checkSubscription = async () => {
    try {
      const response = await axios.get(
        `${baseURL}v1/channel/isSubscribed/${content?.channel.id}/${user?.id}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      setIsSubscribed(response.data.isSubscribed);
    } catch (error) {
      console.error("Error checking subscription status:", error);
    }
  };

  const getLikeCount = async () => {
    try {
      const response = await axios.get(
        `${baseURL}v1/blog/likes/${id}?user_id=${user?.id}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );

      const { likes, dislikes, isLiked, isDisliked } = response.data;
      setLikes(likes);
      setDislikes(dislikes);
      setIsDislike(isDisliked);
      setIsLiked(isLiked);
    } catch (error) {
      console.error("Error fetching like and dislike counts:", error);
    }
  };

  useEffect(() => {
    Promise.all([getLikeCount(), getData()]);
  }, []);

  useEffect(() => {
    if (content?.channel.id && user?.id) {
      checkSubscription();
    }
  }, [content?.channel.id, user?.id]);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleLike = async () => {
    setIsLiking(true);
    try {
      const response = await axios.post(
        baseURL + "v1/blog/like",
        {
          userId: user?.id,
          content_id: content?.ContentData.id,
          channel_Id: content?.channel.id,
          lastname: user?.last_name,
          contentTitle: content?.ContentData.title,
          channelName: content?.channel.name,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      getLikeCount();
      setLikeAnimation(true);
      setTimeout(() => setLikeAnimation(false), 1000);
    } catch (error) {
      console.error("Error liking content:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsLiking(false);
    }
  };

  const handleDislike = async () => {
    setIsDisliking(true);
    try {
      const response = await axios.post(
        baseURL + "v1/blog/dislike",
        {
          userId: user?.id,
          content_id: content?.ContentData.id,
          channel_Id: content?.channel.id,
          lastname: user?.last_name,
          contentTitle: content?.ContentData.title,
          channelName: content?.channel.name,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      getLikeCount();
      setDislikeAnimation(true);
      setTimeout(() => setDislikeAnimation(false), 1000);
    } catch (error) {
      console.error("Error disliking content:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsDisliking(false);
    }
  };

  const handleSubscribers = async () => {
    setIsSubscribing(true);
    try {
      const response = await axios.post(
        baseURL + "v1/channel/subscribe",
        {
          userId: user?.id,
          content_id: content?.ContentData.id,
          channel_Id: content?.channel.id,
          firstname: user?.first_name,
          lastname: user?.last_name,
          contentTitle: content?.ContentData.title,
          channelName: content?.channel.name,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      setIsSubscribed(!isSubscribed);
      setSubscribeAnimation(true);
      setTimeout(() => setSubscribeAnimation(false), 1000);
    } catch (error) {
      console.error("Error subscribing:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleRoute = () => {
    navigate(`/main/channel/${content?.channel.id}/main`);
  };

  const handleReport = () => {
    setReportModal(!ReportModal);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: content?.ContentData.title,
          text: `Check out this article: ${content?.ContentData.title}`,
          url: window.location.href,
        });
      } catch (error) {
        console.error("Error sharing:", error);
      }
    }
  };

  const SidebarCard = ({ post }: { post: ContentDetails }) => (
    <div className="group cursor-pointer bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-blue-200 mb-4">
      <div className="flex gap-3 p-4">
        <img 
          src={post.image?.[0] || '/api/placeholder/80/60'} 
          alt={post.title}
          className="w-20 h-16 object-cover rounded-lg flex-shrink-0 group-hover:scale-105 transition-transform duration-300"
        />
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-600 transition-colors mb-2">
            {post.title}
          </h4>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <FaClock className="w-3 h-3" />
            {moment(post.createdAt).fromNow()}
          </div>
        </div>
      </div>
    </div>
  );

  if (!content) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
      
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-200 z-50">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Sidebar Left - Recent Posts */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg">
                    <HiOutlineSparkles className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900">Latest Posts</h3>
                </div>
                
                <div className="space-y-3">
                  {recentBlog?.slice(0, 5).map((card: ContentDetails, index: number) => (
                    <SidebarCard key={index} post={card} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-6">
            {/* Article Header */}
            <article className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 mb-8">
              {/* Category Badge */}
              <div className="px-6 pt-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-semibold rounded-full">
                    <FaTag className="w-3 h-3 inline mr-1" />
                    {content?.ContentData.category}
                  </span>
                  <span className="text-gray-500 text-sm">
                    <FaClock className="w-3 h-3 inline mr-1" />
                    {moment(content?.ContentData.createdAt).fromNow()}
                  </span>
                </div>

                {/* Article Title */}
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-6">
                  {content?.ContentData.title}
                </h1>

                {/* Author Section */}
                <div className="flex items-center justify-between pb-6 border-b border-gray-100">
                  <div className="flex items-center gap-4">
                    <img
                      src={content?.channel.logo[0] || '/api/placeholder/50/50'}
                      alt="Profile"
                      className="w-12 h-12 rounded-full border-2 border-gray-200 hover:border-blue-500 transition-colors cursor-pointer"
                      onClick={handleRoute}
                    />
                    <div>
                      <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors cursor-pointer" onClick={handleRoute}>
                        {content?.channel.name}
                      </h3>
                      <p className="text-gray-500 text-sm">Published author</p>
                    </div>
                  </div>

                  <button
                    onClick={handleSubscribers}
                    className={`relative overflow-hidden px-6 py-2 rounded-full font-semibold transition-all duration-300 ${
                      isSubscribed 
                        ? "bg-gray-200 text-gray-700 hover:bg-gray-300" 
                        : "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 transform hover:scale-105"
                    } ${isSubscribing && "cursor-not-allowed opacity-50"}`}
                    disabled={isSubscribing}
                  >
                    {isSubscribing ? (
                      <Spinner />
                    ) : (
                      <span className="flex items-center gap-2">
                        {isSubscribed ? (
                          <>
                            <FaBell className="w-4 h-4" />
                            Subscribed
                          </>
                        ) : (
                          <>
                            <FaUser className="w-4 h-4" />
                            Subscribe
                          </>
                        )}
                      </span>
                    )}
                    {subscribeAnimation && <FireworkAnimation />}
                  </button>
                </div>
              </div>

              {/* Featured Image */}
              <div className="relative overflow-hidden">
                <img
                  className="w-full h-[400px] md:h-[500px] object-cover"
                  src={content?.ContentData.image[0] || '/api/placeholder/800/500'}
                  alt={content?.ContentData.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>

              {/* Article Stats */}
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <div className="flex items-center gap-6">
                    <span className="flex items-center gap-1">
                      <FaEye className="w-4 h-4" />
                      {likes.length} views
                    </span>
                    <span className="flex items-center gap-1">
                      <FaComment className="w-4 h-4" />
                      {Comment.length} comments
                    </span>
                 
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleShare}
                      className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                      title="Share article"
                    >
                      <FaShare className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setIsBookmarked(!isBookmarked)}
                      className={`p-2 rounded-full transition-colors ${
                        isBookmarked ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-200'
                      }`}
                      title="Bookmark article"
                    >
                      <FaBookmark className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Article Content */}
              <div className="px-6 py-8">
                <div className="prose prose-lg max-w-none">
                  <TruncatedHTML
                    htmlString={content && content.ContentData.content}
                    maxLength={undefined}
                  />
                </div>
              </div>

              {/* Article Actions */}
              <div className="px-6 py-6 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={handleLike}
                      className={`relative overflow-hidden px-4 py-2 rounded-full font-medium transition-all duration-300 ${
                        isLiked
                          ? "bg-gradient-to-r from-pink-500 to-red-500 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      } ${isLiking && "cursor-not-allowed opacity-50"}`}
                      disabled={isLiking}
                    >
                      <span className="flex items-center gap-2">
                        {isLiking ? <Spinner /> : <BiLike className="w-5 h-5" />}
                        {subscribersformatNumber(likes.length)}
                      </span>
                      {likeAnimation && <FireworkAnimation />}
                    </button>

                    <button
                      onClick={handleDislike}
                      className={`relative overflow-hidden px-4 py-2 rounded-full font-medium transition-all duration-300 ${
                        isDislike
                          ? "bg-gradient-to-r from-gray-600 to-gray-700 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      } ${isDisliking && "cursor-not-allowed opacity-50"}`}
                      disabled={isDisliking}
                    >
                      <span className="flex items-center gap-2">
                        {isDisliking ? <Spinner /> : <BiDislike className="w-5 h-5" />}
                        {subscribersformatNumber(dislikes.length)}
                      </span>
                      {dislikeAnimation && <FireworkAnimation />}
                    </button>
                  </div>

                  {content.ContentData.userId === user?.id && (
                    <button
                      onClick={handleReport}
                      className="px-4 py-2 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors flex items-center gap-2"
                    >
                      <FaFlag className="w-4 h-4" />
                      Report
                    </button>
                  )}
                </div>
              </div>
            </article>

            {/* Comments Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-purple-50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                    <FaComment className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900">Comments & Discussion</h3>
                </div>
              </div>
              
              <div className="p-6">
                <BlogCommentSection
                  channel={content?.channel as channel}
                  content={content?.ContentData as ContentDetails}
                  content_id={id as string}
                />
              </div>
            </div>
          </div>

          {/* Sidebar Right - Related Posts */}
          <div className="lg:col-span-3">
            <div className="sticky top-24 space-y-6">
              {/* Related Articles */}
              {relatedBlog?.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
                      <FaFire className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="font-bold text-lg text-gray-900">Related Articles</h3>
                  </div>
                  
                  <div className="space-y-3">
                    {relatedBlog.slice(0, 4).map((card: ContentDetails, index: number) => (
                      <SidebarCard key={index} post={card} />
                    ))}
                  </div>
                  
                  <button className="w-full mt-4 text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center justify-center gap-1 py-2 hover:bg-blue-50 rounded-lg transition-colors">
                    View More Related
                    <FaChevronRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Quick Actions */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-lg text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button 
                    onClick={handleShare}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors group"
                  >
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-200">
                      <FaShare className="w-4 h-4" />
                    </div>
                    <span className="font-medium">Share Article</span>
                  </button>
                  
                  <button 
                    onClick={() => setIsBookmarked(!isBookmarked)}
                    className={`w-full flex items-center gap-3 p-3 text-left rounded-lg transition-colors group ${
                      isBookmarked ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className={`p-2 rounded-lg group-hover:bg-blue-200 ${
                      isBookmarked ? 'bg-blue-200 text-blue-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      <FaBookmark className="w-4 h-4" />
                    </div>
                    <span className="font-medium">
                      {isBookmarked ? 'Bookmarked' : 'Save for Later'}
                    </span>
                  </button>
                  
                  <button 
                    onClick={handleRoute}
                    className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors group"
                  >
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg group-hover:bg-purple-200">
                      <FaUser className="w-4 h-4" />
                    </div>
                    <span className="font-medium">Visit Channel</span>
                  </button>
                </div>
              </div>

              {/* Newsletter Signup */}
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaBell className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Never Miss an Update</h3>
                  <p className="text-indigo-100 text-sm mb-4">
                    Subscribe to get notified about new articles from this author.
                  </p>
                  <button className="w-full bg-white text-indigo-600 font-semibold py-2 rounded-lg hover:bg-gray-100 transition-colors">
                    Subscribe to Updates
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed right-4 bottom-4 z-40 flex flex-col gap-3">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="p-3 bg-white text-gray-600 rounded-full shadow-lg hover:shadow-xl hover:text-blue-600 transition-all duration-300 border border-gray-200"
          title="Back to top"
        >
          <FaChevronUp className="w-5 h-5" />
        </button>
        
        <button
          onClick={handleShare}
          className="p-3 bg-blue-600 text-white rounded-full shadow-lg hover:shadow-xl hover:bg-blue-700 transition-all duration-300"
          title="Share article"
        >
          <FaShare className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Sticky Actions Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
              isLiked
                ? "bg-red-100 text-red-600"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
            disabled={isLiking}
          >
            {isLiking ? <Spinner /> : <BiLike className="w-5 h-5" />}
            <span className="text-sm">{subscribersformatNumber(likes.length)}</span>
          </button>

          <button
            onClick={handleDislike}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all ${
              isDislike
                ? "bg-gray-200 text-gray-700"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
            disabled={isDisliking}
          >
            {isDisliking ? <Spinner /> : <BiDislike className="w-5 h-5" />}
            <span className="text-sm">{subscribersformatNumber(dislikes.length)}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-all"
          >
            <FaShare className="w-4 h-4" />
            <span className="text-sm">Share</span>
          </button>

          <button
            onClick={() => setIsBookmarked(!isBookmarked)}
            className={`p-3 rounded-full transition-all ${
              isBookmarked 
                ? 'bg-blue-100 text-blue-600' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FaBookmark className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Report Modal */}
      {ReportModal && (
        <ReportComponent
          onClose={handleReport}
          channelName={content?.channel.name as string}
          content_id={content?.ContentData.id as string}
          content_name={content?.ContentData.title as string}
          type="blog"
        />
      )}
    </div>
  );
};

export default ShowBlog;