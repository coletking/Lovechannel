import React, { useEffect, useRef, useState } from "react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import { channel, Category, Tage } from "../../Types/userInterface";
import { GoVideo } from "react-icons/go";
import { CiImageOn } from "react-icons/ci";
import { HiOutlineRectangleGroup } from "react-icons/hi2";
import { LuTextQuote } from "react-icons/lu";
import { FaPlus } from "react-icons/fa";
import CustomSelect from "../Component/CustomeSelect";
import { toast } from "react-toastify";
import Button from "../../utils/Button";
import TextUploader from "../CreateChanne/TextPoolDesign";
import SelectedFilesDisplay from "../CreateChanne/MediaPool";
import { url } from "inspector";
interface FileWithURL {
  file: File;
  url: string;
}
interface Props {
  setSelectedFiles: (selectedFiles: FileWithURL[] | null) => void;
  selectedFiles: FileWithURL[] | null;

  setShowEmojiPicker: (showEmojiPicker: boolean) => void;
  showEmojiPicker: boolean;
  setText: (text: string) => void;
  text: string;
  channel: channel;
  route: (number: number) => void;
  setKeywords: (keywords: string[]) => void;
  keywords: string[];
  selectedTags: Tage[];
  setSelectedTags: (keywords: Tage[]) => void;
  selectedCategory: string;
  setSelectedCategory: (selectedCategory: string) => void;
  isCheckedPromotion: boolean;
  setIsChecked: (isCheckedPromotion: true) => void;
  disableComments: boolean;
  setDisableComment: (disableComments: true) => void;
  setTextContent: (textContent: string) => void;
  setConvertedText: (convertedText: string) => void;
  textContent: string;
  type: string;
  setContentTyoe: (contentType:string)=>void
}

const PostUpdate = ({
  text,
  showEmojiPicker,
  channel,
  selectedFiles,
  route,
  setText,
  setShowEmojiPicker,
  setSelectedFiles,
  setKeywords,
  keywords,
  selectedTags,
  setSelectedTags,
  selectedCategory,
  setSelectedCategory,
  isCheckedPromotion,
  setIsChecked,
  disableComments,
  setDisableComment,
  setTextContent,
  textContent,
  type,
  setConvertedText,
  setContentTyoe
}: Props) => {
  const [category, setCategory] = useState<Category[]>();
  const [tag, setTag] = useState<Tage[]>();
  const [error, setError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState<string>("");
  const [keywordInput, setKeywordInput] = useState<string>("");
  const [keywordError, setKeywordError] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"none" | "media" | "text">("none");
  const [isConverted, setisCoverted] = useState(false);
const [errormessage, setErrorMessage] =  useState("")
  const fetchData = async () => {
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
  const handleKeywordAdd = () => {
    const trimmedInput = keywordInput.trim();
    if (!trimmedInput) return;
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
      setSelectedTags(newSelectedTags);
      //setSelectedTags(newSelectedTags);
      setError(null);
    } else if (!existingTag) {
      setError(
        `Tag not found. Please add "${trimmedInput}" to keywords if you want to use it as a keyword.`
      );
    }
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove: Tage) => {
    const newSelectedTags = selectedTags.filter((tag) => tag !== tagToRemove);
    setSelectedTags(newSelectedTags);
    // setSelectedTags(newSelectedTags);
  };

  const handleCategorySelect = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setSelectedCategory(event.target.value);
  };

  const handleCheckboxChange = (event: any) => {
    setIsChecked(event.target.checked);
  };

  const handleDisableCommentsChange = (event: any) => {
    setDisableComment(event.target.checked);
  };
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    mideo: string
  ) => {
    setSelectedFiles([]);
    const files = e.target.files;
 
    if (mideo === "media" && files) {
      const allowedImageTypes = ["image/jpeg", "image/png", "image/jpg"];
      const allowedVideoTypes = ["video/avi", "video/mp4", "video/mkv"];
      const maxDuration = 60; // 1 minute in seconds
      const maxFileSize = 10 * 1024 * 1024; // 10MB in bytes

      const validFiles: File[] = [];
      let durationChecked = 0;
      const videoFiles: { file: File; url: string }[] = [];
      let hasDurationError = false;
      let hasSizeError = false;

      const finalizeFiles = () => {
        if (hasSizeError) {
          toast.error("Some files exceed the maximum size of 10MB.");
        }
        if (hasDurationError) {
          toast.error("Some videos exceed the maximum duration of 60 seconds.");
        }
        if (validFiles.length > 0) {
          const newFilesArray: FileWithURL[] = validFiles.map((file) => ({
            file,
            url:
              videoFiles.find((vf) => vf.file === file)?.url ||
              URL.createObjectURL(file),
          }));

          setMediaType("media");
          setSelectedFiles(newFilesArray);
         
        } else {
          if (!hasDurationError && !hasSizeError) {
            toast.error(
              "No valid files selected. Please upload images (jpg, jpeg, png) or videos (avi, mp4, mkv) with a duration of up to 1 minute and a size of up to 10MB."
            );
          }
          setMediaType("none");
          setSelectedFiles([]);
        }
      };

      Array.from(files).forEach((file) => {
        const fileType = file.type;
        if (file.size > maxFileSize) {
          hasSizeError = true;
          return; // Skip this file
        }
        if (fileType.startsWith("image/")) {
          if (allowedImageTypes.includes(fileType)) {
            const imageURl = URL.createObjectURL(file);
            validFiles.push(file);
            videoFiles.push({ file, url: imageURl });
            
            setContentTyoe("image")
            finalizeFiles();
          }else {
            setErrorMessage("only png,jeg and jpeg file allowed")
          }
        } else if (fileType.startsWith("video/")) {

          if (allowedVideoTypes.includes(fileType)) {
            const videoUrl = URL.createObjectURL(file);
            const video = document.createElement("video");
            video.src = videoUrl;
            video.addEventListener("loadedmetadata", () => {
              durationChecked++;
              if (video.duration <= maxDuration) {
                validFiles.push(file);
                videoFiles.push({ file, url: videoUrl });
                setContentTyoe("video")
                finalizeFiles();
              } else {
                hasDurationError = true;
                URL.revokeObjectURL(videoUrl); // Clean up URL if not valid
              }
              if (durationChecked === videoFiles.length) {
                setContentTyoe("video")
                finalizeFiles();
              }
            });
          }else{
            setErrorMessage("only avi,mp4 and mkv file allowed")
          }
        }
      });
    }
  };

  const disapble = () => {
    if (keywords.length < 5) {
      toast.error("5 key words required");
      return true;
    }
    if (mediaType === "text" && !isConverted) {
      toast.error("Please save your text");
      return true;
    }

    if (!selectedFiles) {
      toast.error("Please Upload file please");
      return true;
    }

    if (!text) {
      toast.error("Caption is mission");
      return true;
    }

    if (!selectedCategory) {
      return true;
    }
    return false;
  };

  const handleTtextBool = () => {
    setMediaType("text");
    setSelectedFiles([]);
  };

  const handleNextClick = () => {
    if (disapble()) return;
    route(1);
  };

  return (
    <div className="max-w-[1040px] mx-auto mt-4 p-4 border rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <img
          src={channel.logo}
          alt="Profile"
          className="w-10 h-10 rounded-full mr-3"
        />
        <span className="font-semibold">{channel.name}</span>
        <span className="ml-auto text-sm text-gray-500">
          Visibility: Public
        </span>
      </div>
      <textarea
        className="w-full h-24 p-2 border rounded mb-4"
        placeholder="Post an activity to your fans/customers"
        value={text}
        onChange={(e) => setText(e.target.value)}
      ></textarea>
      {mediaType === "text" && (
        <>
          <TextUploader
            setConvertedText={setConvertedText}
            setisCoverted={setisCoverted}
            setShowEmojiPicker={setShowEmojiPicker}
            setTextContent={setTextContent}
            textContent={textContent}
            showEmojiPicker={showEmojiPicker}
          />
        </>
      )}
      {mediaType === "media" && selectedFiles && (
        <>
          <SelectedFilesDisplay selectedFiles={selectedFiles} />
          {errormessage ? <><p className="text-red-600 text-sm">{errormessage}</p></> : ""}
        </>
      )}
      <div className="flex  gap-2 space-x-2 mb-4 flex-wrap">
        <button
          className="flex items-center space-x-1 border px-2 py-1 rounded"
          onClick={() => document.getElementById("fileInputImage")?.click()}
        >
          <span>
            <CiImageOn />
          </span>
          <span>Image</span>
        </button>
        <button
          className="flex items-center space-x-1 border px-2 py-1 rounded"
          onClick={() => document.getElementById("fileInputVideo")?.click()}
        >
          <span>
            <GoVideo />
          </span>
          <span>Video</span>
        </button>
        <button
          className="flex items-center space-x-1 border px-2 py-1 rounded"
          onClick={() => document.getElementById("fileInputImageMul")?.click()}
        >
          <span>
            <HiOutlineRectangleGroup />
          </span>
          <span>Image Poll</span>
        </button>
        <button
          className="flex items-center space-x-1 border px-2 py-1 rounded"
          onClick={() => handleTtextBool()}
        >
          <span>
            <LuTextQuote />
          </span>
          <span>Text Poll</span>
        </button>
      </div>
      <input
        type="file"
        id="fileInputImage"
        style={{ display: "none" }}
        accept="image/*"
        onChange={(e) => handleFileChange(e, "media")}
      />
      <input
        type="file"
        id="fileInputImageMul"
        style={{ display: "none" }}
        accept="image/*"
        multiple={true}
        onChange={(e) => handleFileChange(e, "media")}
      />

      <input
        type="text"
        id="fileInputtext"
        style={{ display: "none" }}
        accept="text"
        multiple={false}
        onChange={(e) => handleFileChange(e, "text")}
      />
      <input
        type="file"
        id="fileInputVideo"
        style={{ display: "none" }}
        accept="video/*"
        onChange={(e) => handleFileChange(e, "media")}
      />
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
      <div className="mb-4">
        <label
          className="block text-sm font-medium text-gray-700"
          htmlFor="keywords"
        >
          Five Keywords (Each key word should be a sentence with at most three
          words)
        </label>
        <div className="flex items-center mb-2">
          <input
            type="text"
            value={keywordInput}
            onChange={handleKeywordInput}
            onKeyPress={handleKeywordKeyPress}
            placeholder="Enter keywords"
            className="border p-2 flex-grow rounded"
          />
          <button
            onClick={handleKeywordAdd}
            className="ml-2 border px-2 py-1 text-[0.7rem] md:text-[1rem] rounded"
          >
            Add Keyword
          </button>
        </div>
        {keywordError && (
          <div className="text-red-500 mb-2">{keywordError}</div>
        )}
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword, index) => (
            <div
              key={index}
              className="bg-gray-200 px-2 py-1 rounded flex items-center"
            >
              <span>{keyword}</span>
              <button
                onClick={() => handleRemoveKeywords(keyword)}
                className="ml-1 text-red-500"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="mb-4">
        <label
          className="block text-sm font-medium text-gray-700"
          htmlFor="tags"
        >
          Tags (max 10)
        </label>
        <div className="flex items-center mb-2">
          <input
            type="text"
            value={tagInput}
            onChange={handleTagInputChange}
            onKeyPress={handleTagInputKeyPress}
            placeholder="Search for a tag"
            className="border p-2 flex-grow rounded"
          />
          <button
            onClick={handleTagSelect}
            className="ml-2 border px-2 py-1 rounded text-[0.7rem] md:text-[1rem]"
          >
            Add Tag
          </button>
        </div>
        {error && <div className="text-red-500 mb-2">{error}</div>}
        <div className="flex flex-wrap gap-2">
          {selectedTags.map((tag) => (
            <div
              key={tag.id}
              className="bg-gray-200 px-2 py-1 rounded flex items-center"
            >
              <span>{tag.name}</span>
              <button
                onClick={() => handleRemoveTag(tag)}
                className="ml-1 text-red-500"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={isCheckedPromotion}
            onChange={handleCheckboxChange}
            className="mr-2"
          />
          Paid Promotion
        </label>
      </div>
      <div className="mb-4">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={disableComments}
            onChange={handleDisableCommentsChange}
            className="mr-2"
          />
          Disable Comments
        </label>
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

export default PostUpdate;
