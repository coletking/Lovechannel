import React, { useEffect, useState } from "react";
import Navbar from "../Component/Navbar";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../Services/AuthContext";
import ReactQuill from "react-quill"; // Import react-quill for rich text editor
import "react-quill/dist/quill.snow.css"; // Import the styles
import Select from "react-select"; // Import for category dropdown
import { toast } from "react-toastify"; // Import for error messages
import CustomSelect from "../Component/CustomeSelect";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import SuccessModal from "../Component/SuccessModal";
import Button from "../../utils/Button";
import { convertToBase64 } from "../Services/ConvertToBase";
import { blogCategory, channel } from "../../Types/userInterface";
import { getChannal } from "../Services/channel";
import CreatChannel from "../CreateChanne/CreateChannel";

function UploadBlog() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const [isOpen, setIsOpen] = useState(false);
  const { user, loading } = useAuth();

  // Form states
  const [title, setTitle] = useState("");
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [reference, setReference] = useState("");
  const [publishedBy, setPublishedBy] = useState("");
  const [content, setContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState<blogCategory[]>();
  const [isloading, setloading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [image, setImage] = useState<File | null>(null); // State to store the image
  const [imageBase64, setImageBase64] = useState<string | null>(null); // State to store base64 image
  const [channel, setChannel] = useState<channel>();
  const [isfetching, setIsfetching] = useState(true);
  const [step, setStep] = useState(0);
  const navigate = useNavigate();


  const getCategory = async () => {
    setloading(true);
    try {
      const response = await axios.get(baseURL + "v1/blog", {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });

      const result = response.data;
      setCategories(result.data);
    } catch (error) {
      console.error("Error deleting category:", error);
    }
    setloading(false);
  };

  useEffect(() => {
    getCategory();
  }, []);

  const getChannel = async () => {
    setIsfetching(true);
    const channel = await getChannal(id as string);

    if (channel) {
      setChannel(channel.userDoc as channel);
      setStep(0);
      setIsfetching(false);
      return
    }
    navigate("/create/new/channels")
    setIsfetching(false);
  };

  useEffect(() => {
    getChannel();
  }, []);

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      const isValid = await handleMediaValidation(file);
      if (!isValid) return;
      setImage(file);
      const base64 = await convertToBase64(file);
      setImageBase64(base64);
    }
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleCategorySelect = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setSelectedCategory(event.target.value);
  };

  const contentType = "image";

    const handleMediaValidation = async (file: File) => {
      const maxImageSizeKB = 100; // Max size for images in KB (100 MB)
      const maxVideoSizeKB = 100 * 1024; // Max size for videos in KB (100 MB)
      const maxVideoDurationSeconds = 30; // Max duration for videos in seconds
    
      if (contentType === "image") {
        if (
          !(file.name.endsWith(".png") || file.name.endsWith(".jpg") || file.name.endsWith(".jpeg"))
        ) {
          toast.error("Only PNG, JPG, and JPEG image files are allowed.");
          return false;
        }
        const fileSizeKB = file.size / 1024;
        if (fileSizeKB > maxImageSizeKB) {
          toast.error("File too large. Max size for images is 50KB.");
          return false;
        }
      } else if (contentType === "Videos") {
        if (!(file.name.endsWith(".mp4") || file.name.endsWith(".avi") || file.name.endsWith(".mkv"))) {
          toast.error("Only MP4, AVI, and MKV video files are allowed.");
          return false;
        }
        const fileSizeKB = file.size / 1024;
        if (fileSizeKB > maxVideoSizeKB) {
          toast.error("File too large. Max size for videos is 100kb.");
          return false;
        }
    
        // Validate video duration
        const video = document.createElement("video");
        video.preload = "metadata";
        return new Promise<boolean>((resolve) => {
          video.onloadedmetadata = () => {
            window.URL.revokeObjectURL(video.src);
            const durationSeconds = video.duration;
            if (durationSeconds > maxVideoDurationSeconds) {
              toast.error("Video too long. Max length is 30 seconds.");
              resolve(false);
            } else {
              resolve(true);
            }
          };
          video.onerror = () => {
            toast.error("Invalid video file.");
            resolve(false);
          };
          video.src = URL.createObjectURL(file);
        });
      }
    
      return true;
    };

  const handleAddKeyword = () => {
    if (!keywordInput.trim()) return;
    if (keywords.includes(keywordInput.trim())) {
      toast.error("Keyword already added");
    } else {
      setKeywords([...keywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (keywordToRemove: string) => {
    setKeywords(keywords.filter((kw) => kw !== keywordToRemove));
  };

  const handleSubmit = async () => {
    // Input validation
    if (!title || !publishedBy || !content || !selectedCategory) {
      toast.error("Please fill out all required fields.");
      return;
    }

    if (title.length > 100) {
      toast.error("Title cannot be longer than 100 characters.");
      return;
    }

    if (publishedBy.length > 30) {
      toast.error("Published By cannot be longer than 30 characters.");
      return;
    }

    if (reference.length > 30) {
      toast.error("Reference cannot be longer than 30 characters.");
      return;
    }

    if (content.split(" ").length > 2000) {
      toast.error("Content cannot exceed 2000 words.");
      return;
    }

    if (/(http|https):\/\/[^\s]+/.test(content)) {
      toast.error("Content contains links, which are not allowed.");
      return;
    }
    setloading(true);
    const blogData = {
      title,
      category: selectedCategory,
      keywords,
      reference,
      publishedBy,
      content,
      image: imageBase64,
    };

    try {
      const response = await axios.post(`${baseURL}v1/blog/create`, blogData, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });

      if (response.data.status) {
        toast.success("Blog submitted successfully.");
        setTitle("")
        setPublishedBy("")
        setReference("")
        setContent("")
        setShowSuccessModal(true);
        // Reset form here
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error("Error submitting the blog.");
      console.error(error);
    }
    setloading(false);
  };

  const handleRouteing = async (e: number) => {
    if (e < 0) {
      if (step === 0) {
        navigate(`/dashboard/select-upload-type/${type}`);
      } else {
        setStep(step - 1);
      }
    } else {
      setStep(step + 1);
    }
  };

  const handleCreatePost = () => {
    setStep(1); // Replace with the actual route to the Create Post page
  };

  const SkeletonLoader = () => (
    <div className="animate-pulse space-y-4">
      <div className="h-4 bg-gray-300 rounded"></div>
      <div className="h-4 bg-gray-300 rounded"></div>
      <div className="h-4 bg-gray-300 rounded"></div>
    </div>
  );
  
  return (
    <div>
      eak
      {showSuccessModal && !loading && (
        <SuccessModal
          onClose={() => setShowSuccessModal(false)}
          path={`/main/channel/${user?.id}/main`}
        />
      )}
      {!loading && (
        <>
          <Navbar
            userdata={user}
            toggleSidebar={toggleSidebar}
            isOpen={isOpen}
          />

          {isfetching && <SkeletonLoader/>}

          {!isfetching && step < 0 && (
            <>
            
              <br />
              <div className="flex flex-col items-center justify-center min-h-[70vh] ">
                <img
                  src="/image/v1.jpg"
                  alt="No uploads"
                  className="w-64 h-64 mb-4"
                />
                <h1 className="text-2xl font-semibold text-gray-800 mb-4">
                  Oops! You can’t use this service.
                </h1>
                <p className="text-lg text-gray-600 mb-6">
                  To access this service, you need to create your first content.
                </p>
                <button
                  onClick={handleCreatePost}
                  className="px-6 py-2 text-white bg-blue-500 rounded hover:bg-blue-600 focus:outline-none"
                >
                  Create Your First Post
                </button>
              </div>
            </>
          )}

          {!isfetching && step === 0 && (
            <div className="p-4">
              <h1 className="text-2xl font-bold text-gray-700">Upload Blog</h1>
              <span className="block md:w-[50%] mb-4 text-gray-600">
                Please ensure that any content you post contains verified
                information and does not include inappropriate or unpleasant
                images. Kindly note that your post will only go live after it
                has been reviewed and approved by an admin.
              </span>

              <div className="space-y-4">
                <div>
                  <label className="block font-semibold text-gray-700">
                    Upload Image:
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2"
                  />
                </div>
                {/* Title */}
                <div>
                  <label className="block font-semibold text-gray-700">
                    Title:
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2"
                    placeholder="Enter blog title"
                    maxLength={100}
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block font-semibold text-gray-700">
                    Category:
                  </label>
                  <CustomSelect
                    options={categories as blogCategory[]}
                    selectedCategory={selectedCategory}
                    handleCategorySelect={handleCategorySelect}
                  />
                </div>

                {/* Keywords */}
                <div>
                  <label className="block font-semibold text-gray-700">
                    Keywords:
                  </label>
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddKeyword()}
                    className="w-full p-2 mb-2 border border-gray-300 rounded focus:outline-none focus:ring-2"
                    placeholder="Type a keyword and press Enter"
                    maxLength={30}
                  />
                  <div className="flex flex-wrap space-x-2">
                    {keywords.map((keyword, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 bg-gray-200 rounded"
                      >
                        {keyword}
                        <button
                          type="button"
                          onClick={() => handleRemoveKeyword(keyword)}
                          className="ml-2 text-red-500 focus:outline-none"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Reference */}
                <div>
                  <label className="block font-semibold text-gray-700">
                    Reference:
                  </label>
                  <input
                    type="text"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2"
                    placeholder="Enter reference (optional)"
                    maxLength={30}
                  />
                </div>

                {/* Published By */}
                <div>
                  <label className="block font-semibold text-gray-700">
                    Published By:
                  </label>
                  <input
                    type="text"
                    value={publishedBy}
                    onChange={(e) => setPublishedBy(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2"
                    placeholder="Enter your name"
                    maxLength={30}
                  />
                </div>

                {/* Rich Text Editor */}
                <div>
                  <label className="block font-semibold text-gray-700">
                    Content:
                  </label>
                  <ReactQuill
                    value={content}
                    onChange={setContent}
                    modules={{
                      toolbar: [
                        [{ header: "1" }, { header: "2" }],
                        ["bold", "italic", "underline"],
                        [{ list: "ordered" }, { list: "bullet" }],
                        ["emoji"],
                        ["clean"],
                      ],
                    }}
                    formats={[
                      "header",
                      "bold",
                      "italic",
                      "underline",
                      "list",
                      "bullet",

                      "emoji",
                    ]}
                    placeholder="Write your blog content here..."
                  />
                </div>

                {/* Submit Button */}
                <Button
                  text="Submit Blog"
                  onClick={handleSubmit}
                  isLoading={isloading}
                  disable={isloading}
                  className="px-4 py-2 text-white bg-blue-500 rounded hover:bg-blue-600 focus:outline-none"
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default UploadBlog;
