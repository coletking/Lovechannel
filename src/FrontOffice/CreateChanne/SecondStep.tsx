import React, { useEffect, useState } from "react";
import VisibilitySettings from "./VisibilitySetting";
import CommentsSettings from "./CommentSettings";
import VideoPlayer from "./VideoPlayer";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import { Category, Tage } from "../../Types/userInterface";
import Button from "../../utils/Button";
import DocumentViewer from "./DocumentVideo";
import AudioPlayer from "./AudioPLayer";
import { FaPlus } from "react-icons/fa";
import CustomSelect from "../Component/CustomeSelect";
import { toast } from "react-toastify";

interface Step1Props {
  videoSrc: string | null;
  videoRef: React.RefObject<HTMLVideoElement>;
  thumbnails: (string | null)[];
  handleThumbnailUpload: (
    index: number
  ) => (event: React.ChangeEvent<HTMLInputElement>) => void;

  type: string;
  handleDisableCommentsChange: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  setSelectedTags: (tags: Tage[]) => void;
  setIsChecked: (isCheckedPromotion: boolean) => void;
  setDisableComment: (disableComments: boolean) => void;
  route: (number: number) => void;
  title: string;
  setTitle: (title: string) => void;
  description: string;
  setDescription: (description: string) => void;
  selectedCategory: string;
  isCheckedPromotion: boolean;
  disableComments: boolean;
  setSelectedCategory: (category: string) => void;
  keywords: string[];
  setKeywords: (keywords: string[]) => void;
  // Destructure the prop for setting selected tags
}

const Step1: React.FC<Step1Props> = ({
  videoSrc,
  videoRef,
  thumbnails,
  handleThumbnailUpload,
  type,
  setSelectedTags,
  route,
  title,
  keywords,
  setTitle,
  setKeywords,
  description,
  setDescription,
  selectedCategory,
  setSelectedCategory,
  setIsChecked,
  setDisableComment,
  isCheckedPromotion,
  disableComments,
}) => {
  const [base64Video, setBase64Video] = useState<string | null>(null);
  const [category, setCategory] = useState<Category[]>();
  const [tag, setTag] = useState<Tage[]>();
  const [selectedTags, setSelectedTagsState] = useState<Tage[]>([]); // State for selected tags
  const [error, setError] = useState<string | null>(null); // Error state for tag limit
  const [tagInput, setTagInput] = useState<string>("");
  const [keywordInput, setKeywordInput] = useState<string>(""); // State for keyword input
  const [keywordError, setKeywordError] = useState<string | null>(null); // Error state for keyword

  const handleCheckboxChange = (event: any) => {
    setIsChecked(event.target.checked);
  };

  const handleDisableCommentsChange = (event: any) => {
    setDisableComment(event.target.checked);
  };
  const fetchData = async () => {
   ;
    const response = await axios.get(
      baseURL + `v1/channel/tag-category/${type}`,
      {
        headers: {
          Authorization: "Bearer " + getCookies(),
        },
      }
    );

    setCategory(response.data.category);
    setTag(response.data.tag);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRemovekeywords = (words: string) => {
    const newSelectedkey = keywords.filter((tag) => tag !== words);
    setKeywords(newSelectedkey);
  };

  // const handleTagSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
  //   const selectedTagName = event.target.value;
  //   setError(null);
  //   if (selectedTagName) {
  //     const selectedTag = tag?.find((t) => t.name === selectedTagName);
  //     if (selectedTag && !selectedTags.includes(selectedTag)) {
  //       if (selectedTags.length >= 10) {
  //         setError("Tag limit exceeded");
  //         return;
  //       }
  //       const newSelectedTags = [...selectedTags, selectedTag];
  //       setSelectedTagsState(newSelectedTags);
  //       setSelectedTags(newSelectedTags);
  //       setError(null); // Clear the error if tags are within limit
  //     }
  //   }
  //   setError(null);
  // };

  const disapble = () => {
    if (keywords.length < 5) {
      toast.error("5 key words required");
      return true;
    }

    if (!selectedCategory) {
      toast.error("Missing required value on E-c");
      return true;
    }

    if (!description) {
      toast.error("Description required");
      return true;
    }
    if (!title || title === "") {
      toast.error("Title required");
      return true;
    }

    if (!videoSrc) {
      toast.error("content is required");
      return true;
    }
    if (!title || !description || !videoRef || !videoSrc || !selectedCategory) {
      return true;
    }
    return false;
  };

  const handleNextClick = () => {
    if (disapble()) return;
    route(1);
  };
  const handleCategorySelect = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setSelectedCategory(event.target.value);
  };

  const handleKeywordAdd = () => {
    const trimmedInput = keywordInput.trim();
    if (!trimmedInput) return; // Prevent empty input
    if (trimmedInput.split(" ").length > 3) {
      setKeywordError("Only three-word sentences are allowed");
      return;
    }
    if (keywords.length >= 10) {
      setKeywordError("Maximum of 10 keywords allowed");
      return;
    }

    setKeywords([...keywords, trimmedInput]);
    setKeywordInput("");
    setKeywordError(null);
  };

  const handleKeywordInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const trimmedInput = e.target.value.trim();
    setKeywordInput(e.target.value);
    if (trimmedInput.split(" ").length > 3) {
      setKeywordError("Only three-word sentences are allowed");
    } else if (keywords.length >= 10) {
      setKeywordError("Maximum of 10 keywords allowed");
    } else {
      setKeywordError(null);
    }
  };

  const handleKeywordKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleKeywordAdd();
    }
  };

  const handleRemoveTag = (tagToRemove: Tage) => {
    const newSelectedTags = selectedTags.filter((tag) => tag !== tagToRemove);
    setSelectedTagsState(newSelectedTags);
    setSelectedTags(newSelectedTags);
  };

  const handleRemoveKeywords = (words: string) => {
    const newSelectedKeywords = keywords.filter((keyword) => keyword !== words);
    setKeywords(newSelectedKeywords);
  };

  const handleTagInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTagInput(event.target.value);
    setError(null);
  };

  const handleTagInputKeyPress = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Enter") {
      handleTagSelect();
    }
  };

  const handleTagSelect = () => {
    const trimmedInput = tagInput.trim();
    if (!trimmedInput) return;
    const existingTag = tag?.find(
      (t) => t.name.toLowerCase() === trimmedInput.toLowerCase()
    );
    if (existingTag && !selectedTags.includes(existingTag)) {
      if (selectedTags.length >= 10) {
        setError("Tag limit exceeded");
        return;
      }
      const newSelectedTags = [...selectedTags, existingTag];
      setSelectedTagsState(newSelectedTags);
      setSelectedTags(newSelectedTags);
      setError(null);
    } else if (!existingTag) {
      setError(
        `Tag not found. Please add "${trimmedInput}" to keywords if you want to use it as a keyword.`
      );
    }

    setTagInput("");
  };

  return (
    <div className="p-2 md:p-6 bg-white rounded-lg w-full max-w-[1440px] m-auto">
      <div className="text-lg font-semibold mb-4">Upload {type} </div>
      <div className="grid grid-cols-1 gap-9 lg:grid-cols-2">
        <div className="w-full">
          <div className="mb-4">
            <label
              className="block text-sm font-medium text-gray-700"
              htmlFor="title"
            >
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              placeholder={`${type} name`}
            />
          </div>

          <div className="mb-4">
            <label
              className="block text-sm font-medium text-gray-700"
              htmlFor="keywords"
            >
              Five Keywords (Each key word should be a sentence with at most
              three words)
            </label>
            <div className="relative mt-1">
              <input
                id="keywords"
                type="text"
                value={keywordInput}
                onChange={handleKeywordInput}
                onKeyPress={handleKeywordKeyPress}
                className="block w-full p-2 border border-gray-300 rounded-md"
                placeholder=""
              />
              <button
                type="button"
                onClick={handleKeywordAdd}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-green-600"
              >
                <FaPlus className="w-6 h-6" />
              </button>
            </div>
            {keywordError && (
              <>
                <span className="text-red-600 text-xs">{keywordError}</span>
                <br />
              </>
            )}
            <span className="text-green-600 text-xs">
              E.g Name of person in the content, Year published, Topic of the
              content, Field of the content, Others
            </span>
            <div className="mb-4">
              {keywords.map((tag, index) => (
                <div
                  key={index}
                  className="inline-block bg-gray-200 text-gray-700 text-sm font-medium capitalize px-2 py-1 rounded mr-2 mb-2"
                >
                  {tag}
                  <button
                    type="button"
                    className="ml-2 text-red-600"
                    onClick={() => handleRemovekeywords(tag)}
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label
              className="block text-sm font-medium text-gray-700"
              htmlFor="description"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 block w-full h-[200px] p-2 border border-gray-300 rounded-md"
              placeholder="Video Description"
            />
          </div>
        </div>
        <div className="">
          {type === "Videos" && videoSrc && (
            <VideoPlayer
              videoSrc={videoSrc}
              videoRef={videoRef}
              setBase64Video={setBase64Video}
              className="h-[45vh]"
              isShowbuton={false}
            />
          )}

          {type === "Document" && videoSrc && (
            <DocumentViewer
              documentSrc={videoSrc}
              className="h-[45vh]"
              isShowbuton={false}
            />
          )}

          {type === "Audio" && videoSrc && (
            <AudioPlayer
              audioSrc={videoSrc}
              setBase64Audio={setBase64Video}
              className="h-[45vh]"
              isShowButton={false}
            />
          )}
        </div>
        {/* {videoSrc && (
          <div className="mb-4">
            <video controls className="w-full h-60 bg-black" ref={videoRef}>
              <source src={videoSrc} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <div className="mt-2 text-sm text-gray-500">{videoSrc}</div>
          </div>
        )} */}
      </div>
      <div className="mb-4 mt-3">
        <label className="block text-sm font-medium text-gray-700">
          Thumbnail
        </label>
        <div className="mt-1 flex space-x-2">
          {thumbnails.map((thumbnail, index) => (
            <div
              key={index}
              className="relative w-20 h-20 border-2 border-dotted border-gray-300 rounded-md flex items-center justify-center"
            >
              {thumbnail ? (
                <img
                  src={thumbnail}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover rounded-md"
                />
              ) : (
                <>
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                    onChange={handleThumbnailUpload(index)}
                  />
                  <span className="text-gray-400">+</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      {category && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Categories
          </label>
          <CustomSelect
            options={category as Category[]}
            selectedCategory={selectedCategory}
            handleCategorySelect={handleCategorySelect}
          />
        </div>
      )}

      <div className="my-4">
        <label
          className="block text-sm font-medium text-gray-700"
          htmlFor="tags"
        >
          Tags (max 10)
        </label>
        <div className="relative mt-1">
          <input
            id="tags"
            type="text"
            value={tagInput}
            onChange={handleTagInputChange}
            onKeyPress={handleTagInputKeyPress}
            className="block w-full p-2 border border-gray-300 rounded-md"
            placeholder="Type and press Enter to add tag"
          />
        </div>
        {error && <span className="text-red-600 text-xs">{error}</span>}
        <div className="mb-4 mt-3">
          {selectedTags.map((tag, index) => (
            <div
              key={index}
              className="inline-block bg-gray-200 text-gray-700 text-sm font-medium capitalize px-2 py-1 rounded mr-2 mb-2"
            >
              {tag.name}
              <button
                type="button"
                className="ml-2 text-red-600"
                onClick={() => handleRemoveTag(tag)}
              >
                x
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">
          Paid Promotion
        </label>
        <div className="flex items-center mt-1">
          <input
            type="checkbox"
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
            checked={isCheckedPromotion}
            onChange={handleCheckboxChange}
          />
          <label className="ml-2 text-sm text-gray-700">
            My {type} contains paid promotion like a product placement,
            sponsorship, or endorsement
          </label>
        </div>
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">
          Comments
        </label>
        <div className="flex items-center mt-1">
          <input
            type="checkbox"
            checked={disableComments}
            onChange={handleDisableCommentsChange}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
          />
          <label className="ml-2 text-sm text-gray-700">Disable Comments</label>
        </div>
      </div>
      <div className="flex justify-between items-center gap-5 my-6">
        <Button
          onClick={() => route(-1)}
          text="Back"
          className="bg-red-600 text-white"
        />
        <Button
          onClick={handleNextClick}
          text="Next"
          className={"b bg-primary text-white"}
        />
      </div>
    </div>
  );
};

export default Step1;
