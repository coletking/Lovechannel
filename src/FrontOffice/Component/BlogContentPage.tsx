import React, { useEffect, useState } from "react";
import { TimestampDate } from "timestamp-date";
import { ContentDetails, fetchBlogFilter, userModel } from "../../Types/userInterface";
import { Link, useNavigate } from "react-router-dom";
import LoadingSkeleton from "./LoadingSkeleton";
import { loadAndProcessBlogContents } from "../Services/channel";
import EmptyContent from "./EmptyContent";
import NewsCard from "./NewsCard";
import BlogCard from "./BlogCard";
import moment from "moment";
import { MdArrowBack, MdBookmark, MdGridView, MdHeartBroken, MdLockClock, MdSearch, MdShare } from "react-icons/md";
import { BiArrowBack, BiBookOpen } from "react-icons/bi";
import { IoMdClock, IoMdEye } from "react-icons/io";
import { BsClock } from "react-icons/bs";
import { TbShredder } from "react-icons/tb";
import { FaEye, FaSearch, FaUser } from "react-icons/fa";
import { CgLock } from "react-icons/cg";

interface Props {
  category: string;
  subcategiory: string;
  user: userModel;
}

function BlogContentPage({ category, subcategiory, user }: Props) {
  const [content, setContent] = useState<ContentDetails[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);
  const [recent, setRecentContent] = useState<ContentDetails[]>([]);
  const [userPost, setUserContent] = useState<ContentDetails[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const navigate = useNavigate();

  const stripHtml = (html: string) => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
  };

  useEffect(() => {
    fetchContents(1);
  }, []);

  const timestampDate = new TimestampDate();

  const fetchContents = async (page: number) => {
    if (isFetching) return;
    setIsFetching(true);
    try {
      const content = await loadAndProcessBlogContents(
        page,
        50,
        user?.tags as string[],
        subcategiory,
        subcategiory
      );
      const sortedContents: fetchBlogFilter = timestampDate.parseTimestampToDate(content);

      setContent((prevContent) => [
        ...prevContent,
        ...sortedContents.impressionContents,
      ]);
      setRecentContent((prevContent) => [
        ...prevContent,
        ...sortedContents.recentContents,
      ]);
      setUserContent((prevContent) => [
        ...prevContent,
        ...sortedContents.userSpecificContents,
      ]);
    } catch (error) {
      console.error("Error fetching contents:", error);
    } finally {
      setIsFetching(false);
      setIsLoading(false);
    }
  };

  const FeaturedPost = ({ post }: { post: ContentDetails }) => (
    <div className="relative group overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 p-[2px] hover:scale-[1.02] transition-all duration-500">
      <div className="relative h-[500px] bg-white rounded-2xl overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={post.image?.[0] || '/api/placeholder/800/500'} 
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
          <div className="flex items-center gap-4 mb-4">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium">
              Featured
            </span>
            <span className="flex items-center gap-1 text-sm opacity-90">
              <MdLockClock className="w-4 h-4" />
              {moment(post.createdAt).fromNow()}
            </span>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
            {post.title}
          </h1>
          
          <p className="text-gray-200 text-lg mb-6 line-clamp-3">
            {stripHtml(post.content)}
          </p>
          
          <div className="flex items-center justify-between">
            <Link
              to={`/post/content/${user?.id}/${post.id}`}
              className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors group"
            >
              Read Full Article
              <BiArrowBack className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <div className="flex items-center gap-4">
              <button className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors">
                <MdHeartBroken className="w-5 h-5" />
              </button>
              <button className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors">
                <MdShare className="w-5 h-5" />
              </button>
              <button className="p-2 bg-white/20 backdrop-blur-sm rounded-full hover:bg-white/30 transition-colors">
                <MdBookmark className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const ModernNewsCard = ({ post }: { post: ContentDetails }) => (
    <Link to={`/post/content/${user?.id}/${post.id}`} className="block group">
      <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200">
        <div className="relative overflow-hidden">
          <img 
            src={post.image?.[0] || '/api/placeholder/400/200'} 
            alt={post.title}
            className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-black/70 text-white text-xs font-medium rounded-full backdrop-blur-sm">
              {post.category || 'Article'}
            </span>
          </div>
        </div>
        
        <div className="p-6">
          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {post.title}
          </h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {stripHtml(post.content)}
          </p>
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <IoMdClock className="w-3 h-3" />
                {moment(post.createdAt).fromNow()}
              </span>
              <span className="flex items-center gap-1">
                <IoMdEye className="w-3 h-3" />
                {Math.floor(Math.random() * 1000) + 100}
              </span>
            </div>
            <BiArrowBack className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </div>
    </Link>
  );

  const SidebarPost = ({ post }: { post: ContentDetails }) => (
    <Link to={`/post/content/${user?.id}/${post.id}`} className="flex gap-3 group hover:bg-gray-50 p-3 rounded-lg transition-colors">
      <img 
        src={post.image?.[0] || '/api/placeholder/80/80'} 
        alt={post.title}
        className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-600 transition-colors mb-1">
          {post.title}
        </h4>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <BsClock className="w-3 h-3" />
          {moment(post.createdAt).fromNow()}
        </div>
      </div>
    </Link>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <LoadingSkeleton />
      </div>
    );
  }

  if (content.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6 mx-auto">
            <BiBookOpen className="w-12 h-12 text-white" />
          </div>
          <EmptyContent path={`/dashboard/upload-post/${user?.id}/blog`} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-40 backdrop-blur-sm bg-white/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {subcategiory || 'Blog'}
              </h1>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Search Bar */}
              <div className="relative hidden md:block">
                <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-64 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              {/* View Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
                >
                  <MdGridView className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'
                  }`}
                >
                  <MdGridView className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Featured Article */}
        {content.length > 0 && (
          <div className="mb-12">
            <FeaturedPost post={content[0]} />
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-8">
            {/* Most Viewed Section */}
            {content.length > 1 && (
              <section className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg">
                    <TbShredder className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Most Viewed</h2>
                  <div className="h-px bg-gradient-to-r from-gray-300 to-transparent flex-1"></div>
                </div>
                
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {content.slice(1, 13).map((post, index) => (
                    <ModernNewsCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            )}

            {/* Ad Space */}
            <div className="mb-12">
              <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-2xl p-8 text-center border-2 border-dashed border-gray-300">
                <div className="inline-flex items-center gap-2 text-gray-500 text-lg font-medium">
                  <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">AD</span>
                  </div>
                  Advertisement Space
                </div>
              </div>
            </div>

            {/* Recent Posts Section */}
            {recent.length > 0 && (
              <section className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg">
                    <IoMdClock className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Recent Posts</h2>
                  <div className="h-px bg-gradient-to-r from-gray-300 to-transparent flex-1"></div>
                </div>
                
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {recent.slice(0, 12).map((post, index) => (
                    <ModernNewsCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            )}

            {/* Another Ad Space */}
            <div className="mb-12">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8 text-center border border-blue-200">
                <div className="inline-flex items-center gap-2 text-blue-600 text-lg font-medium">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">AD</span>
                  </div>
                  Sponsored Content
                </div>
              </div>
            </div>

            {/* Recommended Posts Section */}
            {userPost.length > 4 && (
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-lg">
                    <FaUser className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Recommended for You</h2>
                  <div className="h-px bg-gradient-to-r from-gray-300 to-transparent flex-1"></div>
                </div>
                
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {userPost.slice(0, 12).map((post, index) => (
                    <ModernNewsCard key={post.id} post={post} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-8">
              {/* Latest Posts Sidebar */}
              {recent.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg">
                      <CgLock className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="font-bold text-lg text-gray-900">Latest Updates</h3>
                  </div>
                  
                  <div className="space-y-1">
                    {recent.slice(0, 5).map((post) => (
                      <SidebarPost key={post.id} post={post} />
                    ))}
                  </div>
                  
                  <button className="w-full mt-4 text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center justify-center gap-1 py-2 hover:bg-blue-50 rounded-lg transition-colors">
                    View All Latest
                    <MdArrowBack className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Trending Posts Sidebar */}
              {content.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg">
                      <TbShredder className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="font-bold text-lg text-gray-900">Trending Now</h3>
                  </div>
                  
                  <div className="space-y-1">
                    {content.slice(0, 5).map((post, index) => (
                      <div key={post.id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors group">
                        <span className="w-6 h-6 bg-gradient-to-br from-red-500 to-pink-500 text-white text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                          {index + 1}
                        </span>
                        <Link to={`/post/content/${user?.id}/${post.id}`} className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {post.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <FaEye className="w-3 h-3" />
                            {Math.floor(Math.random() * 2000) + 500} views
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Newsletter Signup */}
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
                <h3 className="font-bold text-lg mb-2">Stay Updated</h3>
                <p className="text-indigo-100 text-sm mb-4">
                  Get the latest articles delivered directly to your inbox.
                </p>
                <div className="space-y-3">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full px-4 py-2 rounded-lg bg-white/20 backdrop-blur-sm border border-white/30 placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                  />
                  <button className="w-full bg-white text-indigo-600 font-semibold py-2 rounded-lg hover:bg-gray-100 transition-colors">
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-full shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Loading Indicator */}
      {isFetching && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-white rounded-full p-4 shadow-lg border border-gray-200">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BlogContentPage;