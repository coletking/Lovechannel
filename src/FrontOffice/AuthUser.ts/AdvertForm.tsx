import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../utils/Button";
import Modal from "../Component/Modal";
import { rate, userModel, userwalletModel } from "../../Types/userInterface";
import { getRate } from "../Services/Monitory";
import { CreateTransaction, formatNumber } from "../Services/channel";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";
import { getCookies } from "../Services/getUser";
import { baseURL } from "../../firebase";
import axios from "axios";
import { toast } from "react-toastify";
import CustomSelect from "../Component/CustomeSelect";
import { getRandomString } from "../../utils/getString";
import { useAuth } from "../Services/AuthContext";

interface AdvertFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  getWallet: () => void;
  userFullName: userModel;
  userWallet: userwalletModel; // User's wallet balance in dollars
}

// Conversion rates
const LOVE_COIN_RATE = 0.007; // 1 Love Coin = 0.007 dollars
const NAIRA_CONVERSION = 760; // 1 dollar = 760 naira

const AdvertFormModal: React.FC<AdvertFormModalProps> = ({
  isOpen,
  onClose,
  userFullName,
  userWallet,
  getWallet,
}) => {
  const [fileType, setFileType] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [budget, setBudget] = useState<number | null>(null);
  const [days, setDays] = useState<number | null>(null);
  const [loveCoin, setLoveCoin] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showInvoice, setShowInvoice] = useState<boolean>(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [loading, setloading] = useState(false);
  const [showInsufficientWalletModal, setShowInsufficientWalletModal] =
    useState<boolean>(false);
  const [rate, setRate] = useState<rate | undefined>(undefined);
  const [base64, setBase] = useState("");
  const MAX_DAYS = 90; // Max duration is 3 months (90 days)
  const navigate = useNavigate(); // useNavigate for routing
  const [categories, setCategory] = useState<any[]>([]);
  const [selectedCategory, setselectedCategory] = useState("");
  const { user } = useAuth()
  const loadRate = async () => {
    const rateResponse = await getRate();

    setRate(rateResponse.user);
  };

  useEffect(() => {
    loadRate();
    fetchUsers();
  }, []);

  const handleMediaValidation = async (file: File) => {
    const maxSizeInBytes = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSizeInBytes) {
      setError("File size should not exceed 10MB.");
      return false;
    }
    if (
      fileType === "Audio" &&
      !(file.name.endsWith(".mp3") || file.name.endsWith(".wav"))
    ) {
      setError("Only MP3 and WAV audio files are allowed.");
      return false;
    } else if (
      fileType === "Video" &&
      !(
        file.name.endsWith(".mp4") ||
        file.name.endsWith(".avi") ||
        file.name.endsWith(".mkv")
      )
    ) {
      setError("Only MP4, AVI, and MKV video files are allowed.");
      return false;
    } else if (fileType === "Video" || fileType === "Audio") {
      const durationExceeded = await checkMediaDuration(file);
      if (durationExceeded) {
        setError("The file duration should not exceed 10 seconds.");
        return false;
      }
    }
    return true;
  };

  const checkMediaDuration = (file: File): Promise<boolean> => {
    return new Promise((resolve) => {
      const media = document.createElement(
        fileType === "Video" ? "video" : "audio"
      );
      media.src = URL.createObjectURL(file);
      media.onloadedmetadata = () => {
        resolve(media.duration > 10);
      };
    });
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const isValid = await handleMediaValidation(selectedFile);
      if (isValid) {
        setError(null); // Clear any previous error
        const base64File = await convertToBase64(selectedFile);
        setBase(base64File);
      }
    }
  };

  const fetchUsers = async () => {
    const apiUrl = `${baseURL}v1/category`;
    try {
      const response = await axios.get(apiUrl);
      const queryuser = response.data.data;
      const others = [{ id: "", name: "e-market" }, { id: "", name: "blog" }];

      setCategory([...queryuser, ...others]);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  // const fetchData = async () => {
  //    const response = await axios.get(
  //      baseURL + `v1/channel/tag-category/${type}`,
  //      {
  //        headers: {
  //          Authorization: "Bearer " + getCookies(),
  //        },
  //      }
  //    );

  //    setCategory(response.data.category);
  //    //setTag(response.data.tag);
  //  };

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!rate) {
      return setError("Request not ready.");
    }
    const enteredBudget = parseFloat(e.target.value);

    if (isNaN(enteredBudget) || enteredBudget <= 0) {
      setError("Budget must be a positive number.");
      setDays(null);
      setLoveCoin(null);
      setBudget(1);

    } else {
      setError(null);
      const calculatedDays = Math.floor(enteredBudget / rate.ads);
      if (calculatedDays > MAX_DAYS) {
        setError("The maximum duration allowed is 90 days (3 months).");
        setDays(MAX_DAYS);
      } else {
        setDays(calculatedDays);
      }

      // Calculate Love Coin equivalent
      const calculatedLoveCoin = enteredBudget / LOVE_COIN_RATE;
      setBudget(enteredBudget);
      setLoveCoin(calculatedLoveCoin);

      // Update the end date based on the new number of days and start date
      if (startDate) {
        const calculatedEndDate = new Date(startDate);
        calculatedEndDate.setDate(
          calculatedEndDate.getDate() +
          (calculatedDays > MAX_DAYS ? MAX_DAYS : calculatedDays)
        );
        setEndDate(calculatedEndDate);
      }
    }
  };

  const handleSubmit = async () => {
    await getWallet();
    if (!budget || !loveCoin) {
      setError("Please complete the form.");
      return;
    }

    if (userWallet.usd < budget) {
      // Show insufficient wallet modal
      setShowInsufficientWalletModal(true);
      return;
    }

    if (days !== null && days <= 0) {
      setError("Ads must run for at least one day.");
      return;
    }

    if (!title || !description) {
      setError("Please complete the form.");
      return;
    }

    if (!endDate || !startDate) {
      setError(
        "Please select a start date and ensure your ad runs for at least one day."
      );
      return;
    }

    // console.log(fileType, selectedCategory)

    // if (fileType !== "Videos" && selectedCategory === "Videos") {
    //   setError("only video content allowed ");
    //   return;
    // }

    // if (fileType !== "Audio" && selectedCategory === "Audio") {
    //   setError("only audio content allowed ");
    //   return;
    // }

    // if (
    //   fileType === "image" &&
    //   (selectedCategory === "Audio" || selectedCategory === "Audio")
    // ) {
    //   setError("only Image content allowed ");
    //   return;
    // }
    // Proceed with showing the invoice modal
    setShowInvoice(true);
  };

  const handleCategorySelect = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {

    setselectedCategory(event.target.value);
  };

  const handleProceed = () => {
    // Navigate to the user's channel or wallet funding page
    navigate(`/main/channel/${userFullName?.id}/fund`); // Change to the actual route you want
  };

  const handleStartDateChange = (date: Date | null) => {
    if (!days) return;
    setStartDate(date);
    if (date && days > 0) {
      const calculatedEndDate = new Date(date);
      calculatedEndDate.setDate(calculatedEndDate.getDate() + days);
      setEndDate(calculatedEndDate);
    }
  };

  const handleRequest = async () => {
    setloading(true);
    const data = {
      usd_amount: budget,
      loveCoin,
      nairaAmount: (budget as number) * rate!.ng,
      user_id: userFullName.id,
      provder: "Advert",
      customer: `${userFullName?.first_name} ${userFullName?.last_name}`,
      status: "In-Review",
      isClosed: false,
      type: "Advert",
      title,
      description,
      startDate,
      endDate,
      fileType,
      advertCategory: selectedCategory,
      content: base64,
      days,
    };
    // const id = getRandomString(34, "1234567890aaaaasdfghjklqwertyuiopzxcvbnmQWERTYUIOSDFGHJ")
    // const debitdata ={
    //   usd_amount: budget,
    //   id,
    //   loveCoin,
    //   nairaAmount:(budget as number) * rate!.ng,
    //   channel_id:user?.id,
    //   user_id:user?.id,
    //   provder:"Advert payment",
    //   customer: `${user?.first_name} ${user?.last_name}`,
    //   transaction_status:"In-review",
    //   isClosed:false,
    //   ha_red:id,
    //   type:"advert",
    //   preBal:wallet?.wallet
    //  }
    const token = await getCookies();
    const apiUrl = `${baseURL}v1/transaction/advert/create`;
    const response = await axios.post(apiUrl, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.data.status) {
      await CreateTransaction(data);
      toast.info(response.data.message);
      onClose();
      setloading(false);
      return;
    }
    toast.success(response.data.message);
    onClose();
    setShowInvoice(false);
    setloading(false);
  };

  return (
    <Modal title="Create New Advertisement" isOpen={isOpen} onClose={onClose}>
      <div className="px-3">
        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">Ad Title</label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded"
            placeholder="Enter ad title"
            onChange={(event) => setTitle(event?.target.value)}
            maxLength={100}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">Ad Description</label>
          <textarea
            className="w-full p-2 border border-gray-300 rounded"
            placeholder="Enter ad description"
            onChange={(event) => setDescription(event?.target.value)}
            maxLength={700}
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Categories{" "}
            <span className="text-[0.7rem] text-red-600">
              (Where will you like us to show your advert)
            </span>
          </label>
          <CustomSelect
            options={categories as any}
            selectedCategory={selectedCategory as any}
            handleCategorySelect={handleCategorySelect}
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">Budget ($)</label>
          <input
            type="number"
            value={budget ?? ""}
            onChange={handleBudgetChange}
            className="w-full p-2 border border-gray-300 rounded"
            placeholder="Enter budget"
            min="0"
          />
          {days !== null && (
            <p className="text-sm text-gray-600 mt-2">
              The ad will run for {days} days.
            </p>
          )}
        </div>

        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">Love Coin (LC)</label>
          <input
            type="number"
            value={loveCoin ? loveCoin.toFixed(2) : ""}
            disabled
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">File Type</label>
          <select
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
          >
            <option value="">Select file type</option>
            {/* <option value="Audio">Audio</option> */}
            <option value="image">Picture</option>
            <option value="Videos">Video</option>
          </select>
        </div>

        {fileType && (
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Upload File</label>
            <input
              type="file"
              accept={
                fileType === "Audio"
                  ? ".mp3,.wav"
                  : fileType === "Picture"
                    ? "image/*"
                    : fileType === "Video"
                      ? ".mp4,.avi,.mkv"
                      : ""
              }
              onChange={handleFileChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-bold mb-2">
            Proposed Start Date
          </label>
          <DatePicker
            selected={startDate}
            onChange={handleStartDateChange}
            dateFormat="MMMM d, yyyy"
            className="p-2 border border-gray-300 rounded w-full"
            placeholderText="Select start date"
            minDate={new Date()}
          />
        </div>

        {startDate && (
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">End Date</label>
            <input
              type="text"
              value={endDate ? endDate.toLocaleDateString() : ""}
              disabled
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
        )}

        {error && <p className="text-red-500 text-sm mb-2">{error}</p>}

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            className="bg-blue-500 text-white py-2 px-4 rounded"
            text=" Show Invoice"
          />
        </div>

        {/* Modal for insufficient wallet */}
        {showInsufficientWalletModal && (
          <Modal title="Insufficient Balance" isOpen={true} onClose={onClose}>
            <p>You do not have enough balance to fund this advertisement.</p>
            <div className="flex justify-end mt-4">
              <Button
                onClick={handleProceed}
                className="bg-blue-500 text-white py-2 px-4 rounded"
                text=" Proceed to Wallet Funding"
              />
            </div>
          </Modal>
        )}

        {/* Show Invoice Modal */}
        {showInvoice && (
          <Modal title="Invoice Summary" isOpen={true} onClose={onClose}>
            <div className="bg-white p-1 md:p-8 w-full">
              <div className="mb-4 grid grid-cols-2 gap-4">
                <p className="font-semibold">Title:</p>
                <p>{title}</p>

                <p className="font-semibold">Full Name:</p>
                <p>
                  {userFullName?.first_name} {userFullName?.last_name}
                </p>

                <hr className="col-span-2" />

                <p className="font-semibold">Email:</p>
                <p>{userFullName?.email}</p>

                <hr className="col-span-2" />

                <p className="font-semibold">Wallet Balance:</p>
                <p>{userWallet?.coin} Love Coin</p>

                <hr className="col-span-2" />

                <p className="font-semibold">Love Coin:</p>
                <p>{formatNumber(loveCoin)}</p>

                <hr className="col-span-2" />

                <p className="font-semibold"> USD:</p>
                <p>{formatNumber(budget)}</p>

                <hr className="col-span-2" />

                <p className="font-semibold"> Naira:</p>
                <p>{budget && rate && formatNumber(rate.ng * budget)}</p>

                <hr className="col-span-2" />

                <p className="font-semibold">Start Date:</p>
                <p>{startDate && startDate.toLocaleDateString()}</p>

                <hr className="col-span-2" />

                <p className="font-semibold"> End Date:</p>
                <p>{endDate && endDate.toLocaleDateString()}</p>

                <p className="col-span-2 text-green-500">
                  Naira equivalent will be debited from your account. You can
                  close this if you don’t wish to proceed.
                </p>
              </div>

              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setShowInvoice(false)}
                  className="bg-gray-300 text-black py-2 px-4 rounded"
                >
                  Close
                </button>
                <Button
                  text="Proceed"
                  onClick={handleRequest}
                  disable={loading}
                  isLoading={loading}
                />
              </div>
            </div>
          </Modal>
        )}
      </div>
    </Modal>
  );
};

export default AdvertFormModal;
