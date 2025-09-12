import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill"; // Import ReactQuill
import "react-quill/dist/quill.snow.css"; // Import Quill styles
import imageCompression from "browser-image-compression";
import countryCityStateJson from "countrycitystatejson";
import { channel, CountryType, userModel } from "../../Types/userInterface";
import { convertToBase64, CreateTransaction, formatNumber, formatNumbermarket, getChannal } from "../Services/channel";
import axios from "axios";
import { toast } from "react-toastify";
import Button from "../../utils/Button";
import { useNavigate } from "react-router-dom";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import { getRate } from "../Services/Monitory";
import { response } from "express";
import { getRandomString } from "../../utils/getString";
import { categories } from "../../utils/EmarketCategory";
//import { useCountries, useStates } from 'react-country-state'; // Install 'react-country-state' npm package for country-state handling



interface props {
  user:userModel
}

const CreateProductForm: React.FC<props> = ({user}) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState("new");
  const [delivery, setDelivery] = useState("");
  const [promoted, setPromoted] = useState(false);
  const [sellerName, setSellerName] = useState("");
  const [sellerEmail, setSellerEmail] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");
  const [jobContract, setJobContract] = useState("");
  const [educationRequirements, setEducationRequirements] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<CountryType | null>();
  const [states, setStates] = useState<string[]>([]);
  const [state, setState] = useState("");
  const [countries, setCountries] = useState<CountryType[]>([]);
  const [catgoryImage, setSubCatgoryImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contentType, setContentType] = useState("");
  const [rate, setRate]=useState()
  const [channel, setChannel] = useState<channel>()
  const navigate = useNavigate();
  const [coverImage, setcontentCoverImage] = useState<File | null>(null);
  const [convertedAmount, setConvertedAmount] = useState<string | number>();
  const [lovecongRate, setlovecongRate] = useState<number>(0);
 const conversionRate = lovecongRate;

  const getdata = async()=>{
    const [rate, channel] = await Promise.all([
      getRate(),
      getChannal(user.id),
    ])
    setRate(rate.user.promotionFee)
    setlovecongRate(rate.user.rate)
    setChannel(channel)
  
   const  conversionRate = rate.user.rate; // Default to 0.007 if not found
    setConvertedAmount(conversionRate);
    setPrice("1");
  }
  useEffect(() => {
    getdata()
    setCountries(countryCityStateJson.getCountries());
  }, []);

  const handleCountryChange = (selectedCountry: string) => {
    const selected = countries.find(
      (c) => c.shortName === selectedCountry
    ) as CountryType;
    setSelectedCountry(selected);
    setState("");

    setStates(countryCityStateJson.getStatesByShort(selected.shortName) || []);
  };

  const handleStateChange = (selectedState: string) => {
    setState(selectedState);
  };

  const handleDescriptionChange = (value: string) => {
    const sanitizedValue = value.replace(/<img[^>]*>|<a[^>]*>[^<]*<\/a>/g, ""); // Remove images and URLs
    const wordCount = value.trim().split(/\s+/).filter((word) => word.length > 0).length;
    if (wordCount <= 2000) {
      setDescription(value);
    }
    setDescription(sanitizedValue);
  };

  const options = {
    maxSizeMB: 1, // Maximum size in MB
    maxWidthOrHeight: 800, // Maximum width or height
    useWebWorker: true, // Use web worker for better performance
  };

  const handleSubmit = async () => {
   
    const [valididate_Image, valididate_cover_Image] = await Promise.all([
      handleMediaValidation(catgoryImage as File),
      handleMediaValidation(coverImage as File)
    ]) ;
    if (!valididate_Image) {
      toast.error("wrong content type");
      setIsSubmitting(false);
      return;
    }
    if (!valididate_cover_Image) {
      toast.error("wrong content type");
      setIsSubmitting(false);
      return;
    }
    const compressedImage =  contentType ==="Video" ? catgoryImage : await imageCompression(
      catgoryImage as File,
      options
    );

    const compressedCoverImage = await imageCompression(
      coverImage as File,
      options
    );
    const base64SubImage =  await convertToBase64(compressedImage as File) ;

    const base64CoverImage = await convertToBase64(compressedCoverImage);
    const formData = {
      title: name,
      category,
      price: price ?  parseFloat(price) : 0,
      convertedAmount: convertedAmount ? parseFloat(convertedAmount as string) : 0,
      description,
      condition,
      delivery,
      promoted,
      coverImage:base64CoverImage,
      content:base64SubImage,
      sellerName:channel?.name,
      sellerEmail:user.email,
      state,
      jobContract,
      educationRequirements,
      selectedCountry:selectedCountry?.name,
      sellerPhone:user.phone_number,
      isActive: true,
      type: contentType === "Video" ? "Videos" : contentType,
      isAdminApproved: true,

    };
   setIsSubmitting(true);
    try {
      const response = await axios.post(baseURL + "v1/emarket", formData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getCookies()}`,
        },
      });
    
      if (response.data.status) {
        const payload = response.data.payload
        toast.info("Data saved successfully!");
       if(promoted){
        const id = getRandomString(35, "qwertyuiopasdfghjklzxcvbnmQWERTYUIOPASDFGHJKLZXCVBNNN")
        const data ={
          usd_amount: payload.usdDebited,
          id:id,
          loveCoin:payload.loveCoinDebited,
          nairaAmount:payload.nairaDebited,
          channel_id:channel?.id,
          user_id:user?.id,
          provder:"E-market",
          customer: `${user?.first_name} ${user?.last_name}`,
          transaction_status:"successful",
          isClosed:true,
          ha_red:id,
          type:"promotion",
          preBal:0
         }
          await CreateTransaction(data)
       }
        setModalVisible(false)
       navigate(`/main/channel/${user.id}/market`)
      } else {
        toast.info(response.data.message || "An error occurred.");
      }
    } catch (error) {
      console.error(error);
      toast.info("Failed to save data. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleupload1  = (e: any) => {
    if (e.target.files[0]) {
      setSubCatgoryImage(e.target.files[0]);
    }
  };
  
  const handleupload2  = (e: any) => {
    if (e.target.files[0]) {
      setcontentCoverImage(e.target.files[0]);
    }
  };
  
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
  
  const handleChangePrice = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim();

    // Prevent SQL injection attempts by filtering out suspicious patterns
    const sqlInjectionPattern = /['"%;()=+<>]/;

    if (sqlInjectionPattern.test(value)) {
      toast.error("Invalid input detected!");
      return;
    }

    // Allow only numbers
    if (isNaN(Number(value)) || Number(value) < 0) {
      if (value !== "") {
        toast.error("Only positive numbers are allowed!");
      }
      setPrice("1");
      setConvertedAmount((1 * conversionRate ));
      return;
    }

    // When the input is empty, reset to default value
    if (value === "") {
      setPrice("1");
      setConvertedAmount((1 * conversionRate));
    } else {
      // Update the price and calculate the converted amount
      setPrice(value);
      setConvertedAmount((Number(value) * conversionRate));
      //console.log(Number(value) * conversionRate)
    }
  };
  
  return (
    <div className="p-6 w-full mx-auto">
      <div className="flex items-center justify-between gap-6 mb-5">
        <Button text="Back" onClick={() => navigate(-1)} />
        <h1 className="text-2xl font-bold mb-4">Create New Service</h1>
        <div className=""></div>
      </div>
      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Title
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            placeholder="Enter product name"
            maxLength={40}
            required
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Additional Fields for Employee Services or Employer */}
        {(category === "Employee Services" || category === "Employer") && (
          <div className="space-y-4">
            {/* Job Contract */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Job Contract
              </label>
              <select
                value={jobContract}
                onChange={(e) => setJobContract(e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="">Select contract type</option>
                <option value="full-time">Full-Time</option>
                <option value="part-time">Part-Time</option>
                <option value="6-months">6 Months</option>
                <option value="permanent">Permanent</option>
              </select>
            </div>

            {/* Education Requirements */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Education Requirements
              </label>
              <input
                type="text"
                value={educationRequirements}
                onChange={(e) => setEducationRequirements(e.target.value)}
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                placeholder="e.g. Master's Degree with 1 year experience"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Content Type
          </label>
          <select
            value={contentType}
            onChange={(e) => setContentType(e.target.value)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="">Select a category</option>
            <option value="Videos">Video</option>
            <option value="image">Image</option>
          </select>
        </div>

        {/* Pictures or Video */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            {contentType ? contentType : "Please upload content"}
          </label>
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleupload1}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
          Content cover Image
          </label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleupload2}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          />
        </div>
<div> 
        {/* Price */}
        <label className=" text-sm font-medium text-gray-700 flex justify-start gap-1 items-center">
        {category === "Employee Services" || category === "Employer"
          ? "Salary"
          : "Amount"} <span><img src="/image/c.png" alt="love coin"  className="h-[2vh]"/></span>
      </label>
      <input
        type="tel"
        value={price}
        onChange={handleChangePrice}
        className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
        placeholder="Enter price"
        required
      />
      <p className="text-sm text-gray-500 mt-2">
        Converted Amount in USD: <span className="font-bold">${formatNumbermarket(convertedAmount)}</span>
      </p>
    </div>
        

        {/* Description (Rich Text Editor) */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <ReactQuill
            value={description}
            onChange={handleDescriptionChange}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            placeholder="Enter product description"
        
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Country
          </label>
          <select
            value={selectedCountry?.shortName}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="">Select Country</option>
            {countries.map((country, id) => (
              <option key={id} value={country.shortName}>
                {country.name}
              </option>
            ))}
          </select>
        </div>

        {/* States (based on selected Country) */}
        {selectedCountry && (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              State
            </label>
            <select
              value={state}
              onChange={(e) => handleStateChange(e.target.value)}
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="">Select State</option>
              {states.map((state, id) => (
                <option key={id} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Condition */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Item Condition
          </label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="new">New</option>
            <option value="old">Old</option>
          </select>
        </div>

        {/* Delivery */}
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Seller Location
          </label>
          <input
            type="text"
            value={delivery}
            onChange={(e) => setDelivery(e.target.value)}
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
            placeholder="Enter delivery location"
          />
        </div>

        {/* Promoted */}
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={promoted}
            onChange={() => setPromoted(!promoted)}
            className="mr-2"
          />
          <label className="text-sm">Promote this Service</label>
        </div>
        {promoted && (
          <p className="text-sm text-red-500">
            You will be debited {rate} LoveCoin for this service.
          </p>
        )}
        {/* Seller Information */}
        {category === "Employee Services" ||
        category === "Employer" ||
        category === "" ? (
          <></>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Seller Name immediately
                </label>
                <input
                  type="text"
                  value={channel?.name}
                  disabled
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Enter seller's name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Seller Email
                </label>
                <input
                  type="email"
                  value={user.email}
                 
                  disabled
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Enter seller's email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Seller Phone
                </label>
                <input
                  type="tel"
                  value={user.phone_number}
                  disabled
                  className="mt-1 block w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Enter seller's phone number"
                />
              </div>
            </div>
          </>
        )}

        {/* Submit Button */}
        <button
          onClick={()=>setModalVisible(true)}

          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md"
        >
          Proceed
        </button>
      </div>

      {modalVisible && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md">
            <h2 className="text-lg font-bold mb-4">Terms and Conditions</h2>
            <p className="text-sm text-gray-600 mb-4">
              By using this service, you agree to our platform's terms and
              conditions: - LoveCoin debits are non-refundable. - Ensure that
              the product or service adheres to local regulations. - We are not
              responsible for third-party disputes or damages. - Delivery
              services incur additional charges if selected. - Promoted products
              gain visibility but must meet quality standards.
            </p>

            <p>Do you agree with our terms and condition ?</p>
           <div className="flex justify-between items-center w=full mt-4">
           <button
              onClick={() => setModalVisible(false)}
              className=" bg-red-600 text-white py-2 px-4 rounded-md shadow-sm hover:bg-green-700"
              disabled={isSubmitting}
            >
              No
            </button>

            <Button onClick={handleSubmit} text="Yes" isLoading={isSubmitting} disable={isSubmitting}/>
           </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateProductForm;
