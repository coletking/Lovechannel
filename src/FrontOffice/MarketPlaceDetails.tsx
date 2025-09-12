import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "./Services/AuthContext";
import Navbar from "./Component/Navbar";
import { ServiceItem, userModel, VideoData, WalletInfo } from "../Types/userInterface";
import axios from "axios";
import { baseURL } from "../firebase";
import JobList from "./Component/ServiceCard";
import Button from "../utils/Button";
import { FaMoneyBill, FaSteam } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { MdCases, MdTimer } from "react-icons/md";
import { getCookies } from "./Services/getUser";
import SplashScreen from "./Component/LoadingScreen";
import VideoPlayer from "./CreateChanne/VideoPool";
import ReactPlayer from "react-player";
import EmojiPicker from "@emoji-mart/react";
import { toast } from "react-toastify";
import ReportComponent from "./Component/ReportComponent";
import { calculatePaymentAmounts } from "./Services/paymentHandler";
import { getRate } from "./Services/Monitory";
import { getUserWallet } from "./Services/channel";
import { processEmarketPayment, processPayment } from "./Services/paymentAPI";
import PaymentConfirmationModal from "./Component/PaymentConfirmationModal";
import AdvertRotator from "./Component/AdvertRotator";

const MarketPlaceDetails: React.FC = () => {
  const { user_id, service_id } = useParams();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceItem>();
  const [services, setAllService] = useState<ServiceItem[]>();
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [messages, setMessages] = useState<string[]>([]);
  const [totalcount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastMessageId, setLastMessageId] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true); // Track if more messages are available
  const [newMessage, setNewMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [ReportModal, setReportModal] = useState(false);
    const [loadingnew, setloading] = useState(false)

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentDetails, setPaymentDetails] = useState<any>(null);
    const [processingPayment, setProcessingPayment] = useState(false);
    const [rate, setRate] = useState<any>();
    const [wallet, setwalletbalance] =useState<WalletInfo|null>(null)
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const truncateDescription = (htmlString: string, maxLength: number) => {
    const plainText = htmlString.replace(/<\/?[^>]+(>|$)/g, ""); // Remove HTML tags
    return plainText.length > maxLength
      ? plainText.slice(0, maxLength) + "..."
      : plainText;
  };

  const fetchAllServices = async () => {
    setLoading(true);
    setService(undefined);

    try {
      const response = await axios.get(baseURL + `v1/emarket/${service_id}`, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      const responses = await axios.get(baseURL + `v1/emarket/all`, {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });
      setService(response.data);
      const d = responses.data.contents as ServiceItem[];
      setAllService(d.filter((e) => e.category === response.data.category));
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllServices();
    // fetchMessages();
    // fetchMessages().then(markMessagesRead);
  }, []);

  const markMessagesRead = async () => {
    try {
      await axios.post(
        `${baseURL}v1/emarket/messages/read/${service_id}`,
        {},
        {
          headers: { Authorization: `Bearer ${getCookies()}` },
        }
      );
      fetchMessages(); // Refresh counts
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage) {
      toast.error("Please enter a message");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${baseURL}v1/emarket/send/message`,
        {
          message: newMessage,
          serviceId: service?.id,
          channel_Id: service?.user_id,
          Intaitor_id: user?.id,
          reciver_id: service?.user_id,
        },
        {
          headers: { Authorization: `Bearer ${getCookies()}` },
        }
      );
      if (response.status) {
        toast.success(response.data.message);
        setModalOpen(false);
      } else {
        toast.error(response.data.message);
        setModalOpen(false);
      }
      // toast.error(response.data.message)
    } catch (error: any) {
      toast.error("Error sending message:", error.message);
      setModalOpen(false);
    }
    setLoading(false);
  };

  const fetchMessages = async () => {
    if (!hasMore) return; // Don't fetch if no more messages

    setLoading(true);
    try {
      const response = await axios.get(
        `${baseURL}v1/emarket/messages/${service_id}`,
        {
          headers: { Authorization: `Bearer ${getCookies()}` },
          params: {
            limit: 10, // Number of messages per fetch
            lastMessageId,
          },
        }
      );

      const {
        messages: newMessages,
        counts,
        lastMessageId: newLastMessageId,
      } = response.data;

      setMessages((prevMessages) => [...prevMessages, ...newMessages]);
      setTotalCount(counts.totalCount);

      setUnreadCount(counts.unreadCount);
      setLastMessageId(newLastMessageId);

      // Stop fetching if no new messages are returned
      if (!newLastMessageId) setHasMore(false);
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };

  // const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
  //   const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

  //   // Load more when scrolled near the bottom (20px buffer)
  //   if (scrollHeight - scrollTop <= clientHeight + 20 && !loading) {
  //     fetchMessages();
  //   }
  // };

  // const handleReportService = async () => {
  //   setReporting(true);
  //   try {
  //     await axios.post(
  //       `${baseURL}v1/emarket/report/${service_id}`,
  //       {},
  //       {
  //         headers: { Authorization: `Bearer ${getCookies()}` },
  //       }
  //     );
  //     alert("Service reported and blocked successfully.");
  //   } catch (error) {
  //     console.error("Error reporting service:", error);
  //     alert("Failed to report service.");
  //   } finally {
  //     setReporting(false);
  //   }
  // };

  const handleMessages = () => {
    setModalOpen(true);
  };

  const handleReport = () => {
    setReportModal(!ReportModal); // Toggle the modal visibility
  };



    // ✅ Open modal instead of paying immediately
    const handlePayment = async () => {
      if (!service) return;
      setloading(true);
      try {
  const [rateValue, wallet] = await Promise.all([
    getRate(),
    getUserWallet(user?.id as string)
  ]);

  
  const value = calculatePaymentAmounts(service?.price as number, rateValue);
  const payload = {
    senderId: user?.id as string,
    receiverId: service?.channel_id as string,
    coinAmount:value.loveCoin,
    usd: value.usd,
    nairaValue: value.naira,
    contentId: service?.id as string,
    contentTitle: service?.title as string,
    type: "Item Payment" as "download" | "gift",
  };

  setwalletbalance(wallet)
  setRate(rate?.user)
  setPaymentDetails(payload);
  setShowPaymentModal(true);
      } catch (err) {
  
  } finally {
    setloading(false);
  }
    };
  const confirmPayment = async () => {
    if (!paymentDetails) return false;
    setProcessingPayment(true);
    try {
      const res = await processEmarketPayment(paymentDetails);
   
      toast.success("Payment response :" + res.message);
  
      return true;
    } catch (err) {
      toast.error("Payment failed:" + err);
      return false;
    } finally {
      setProcessingPayment(false);
    }
  };
  

  return (
    <div>
      <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
      {!service && <SplashScreen />}
          <PaymentConfirmationModal
            isOpen={showPaymentModal}
            onClose={() => setShowPaymentModal(false)}
            onConfirm={confirmPayment}
            paymentDetails={paymentDetails}
            userBalance={wallet?.wallet|| 0}
           
          />
      {service && (
        <>
          <div className="border rounded-lg shadow-lg h-auto overflow-y-auto scrollbar-hidden p-4 bg-white relative">
            <div className="">
              <Button text="Back" onClick={() => navigate(-1)} />
            </div>
            <div className="bg-gray-100 p-4 rounded-lg my-4 text-sm text-gray-600">
              Before making any payment, please confirm the item thoroughly and
              ensure you have conducted your due diligence. Verify all details
              and authenticity to avoid any issues. Payments made are at your
              own discretion, and we are not responsible for any losses incurred
              due to negligence.
            </div>
            {/* Promoted Badge */}
            {service?.promoted && (
              <span className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                PROMOTED
              </span>
            )}

            <div className="mb-3">
              <h2
                className={`${
                  service?.isActive ? "text-green-500" : "text-red-400"
                }`}
              >
                {service?.isActive ? "Active" : "suspended"}
              </h2>
            </div>
            {/* Title */}
            <div className="flex items-center gap-4">
              {service?.type === "image" && (
                <div className="">
                  <img
                    src={service.coverImage[0]}
                    alt=""
                    className="h-[8vh] w-[70px] rounded-full"
                  />
                </div>
              )}
              <div className="">
                <h2 className="text-normal font-semibold text-gray-800 mb-2">
                  {service?.title}
                </h2>
                <p className="text-gray-600 text-sm">
                  {!(
                    service?.category === "Employee Services" ||
                    service?.category === "Employer"
                  ) && `${service?.sellerName} ${service?.sellerPhone}`}
                </p>
              </div>
            </div>

            <div className=" flex py-4 justify-between items-center flex-wrap gap-3">
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                <FaMoneyBill />

                {service?.price}
              </div>
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                <FaLocationDot /> {service?.selectedCountry} , {service?.state}
              </div>
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                <FaSteam /> {service?.category}
              </div>
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                {(service?.category === "Employee Services" ||
                  service?.category === "Employer") && (
                  <>
                    <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                      <MdCases /> {service.educationRequirements}
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                {(service?.category === "Employee Services" ||
                  service?.category === "Employer") && (
                  <>
                    <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                      <MdTimer /> {service.jobContract}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className=" pb-4 mx-auto bg-white">
              <h1 className="text-xl font-bold mb-4">Details</h1>
              <table className="w-full border border-gray-300">
                <tbody>
                  {service.delivery && (
                    <tr>
                      <td className="border px-4 py-2">Delivery</td>
                      <td className="border px-4 py-2">{service.delivery}</td>
                    </tr>
                  )}
                  {service.description && (
                    <tr>
                      <td className="border px-4 py-2">Description</td>
                      <td
                        className="border px-4 py-2"
                        dangerouslySetInnerHTML={{
                          __html: service.description,
                        }}
                      />
                    </tr>
                  )}

                  {service.price && (
                    <tr>
                      <td className="border px-4 py-2">Amount</td>
                      <td className="border px-4 py-2">{service.price}</td>
                    </tr>
                  )}
                  {service.selectedCountry && (
                    <tr>
                      <td className="border px-4 py-2">Selected Country</td>
                      <td className="border px-4 py-2">
                        {service.selectedCountry}
                      </td>
                    </tr>
                  )}
                  {service.sellerEmail && (
                    <tr>
                      <td className="border px-4 py-2">Seller Email</td>
                      <td className="border px-4 py-2">
                        {service.sellerEmail}
                      </td>
                    </tr>
                  )}
                  {service.sellerName && (
                    <tr>
                      <td className="border px-4 py-2">Seller Name</td>
                      <td className="border px-4 py-2">{service.sellerName}</td>
                    </tr>
                  )}
                  {service.sellerPhone && (
                    <tr>
                      <td className="border px-4 py-2">Seller Phone</td>
                      <td className="border px-4 py-2">
                        {service.sellerPhone}
                      </td>
                    </tr>
                  )}
                  {service.state && (
                    <tr>
                      <td className="border px-4 py-2">State</td>
                      <td className="border px-4 py-2">{service.state}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col lg:flex-row ">
              <div className="w-full h-[65vh] overflow-y-auto scrollbar-hidden">
                {service.type === "" && (
                  <div className="player-wrapper">
                    <ReactPlayer
                      url={service.content[0]}
                      className="react-player"
                      width="100%"
                      height="100%"
                      light={service.coverImage[0]} // Display the image as a thumbnail
                      controls // Show player controls
                      playing={false} // Doesn't auto-play
                    />
                  </div>
                )}
                {service.type === "image" && (
                  <>
                    <img src={service.content[0]} alt="" />
                  </>
                )}
              </div>
              <div className="w-full h-[65vh] overflow-y-auto scrollbar-hidden">
                <div className="text-[1.4rem] font-extrabold">
                  Related Services{" "}
                </div>
                {services && services?.length <= 0 && (
                  <>
                    <>No service found</>
                  </>
                )}
                {services && services.length > 0 && (
                  <>
                    <JobList
                      jobs={services.slice(0, 6) as ServiceItem[]}
                      user={user as userModel}
                      fetchAllServices={fetchAllServices}
                    />
                  </>
                )}
              </div>
            </div> 

            <div className="flex gap-4">
             
              {service?.user_id !== user?.id && (
                <>
                  <Button
                    text="Send Message"
                    className="bg-primary-dark"
                    onClick={handleMessages}
                  />
                  <Button text="Report" className="" onClick={handleReport} />
                  <Button
                    text="Pay with coin"
                    className="bg-primary"
                    onClick={handlePayment}
                    disable={loadingnew}
                  />
                </>
                
              )}
              
            </div>

               <div className="flex gap-4">
              {service?.user_id !== user?.id && (
                <>
                  
                 
                </>
              )}
            </div>
          </div>

          {modalOpen && (
            <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center z-50 px-2">
              <div className="p-4 rounded-lg shadow-lg w-full max-w-md bg-white">
                <h2>Type your message</h2>
                <div className="w-full p-2 border-t rounded-md">
                  <textarea
                    className="w-full p-2 border rounded-lg resize-none"
                    placeholder="Type your message..."
                    rows={4}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <div className="flex items-center mt-2 space-x-2">
                    {/* Emoji Picker Button */}
                    <button
                      className="p-2 bg-gray-200 rounded-full hover:bg-gray-300"
                      onClick={() => setShowEmojiPicker((prev) => !prev)} // Toggle emoji picker visibility
                    >
                      😊
                    </button>
                    <Button
                      isLoading={loading}
                      disable={loading}
                      className="mt-2"
                      text="Send"
                      onClick={handleSendMessage}
                    />
                  </div>
                  {showEmojiPicker && (
                    <div className="absolute bottom-20 bg-white shadow-lg rounded-lg">
                      <EmojiPicker
                        onEmojiSelect={(emoji: any) => {
                          setNewMessage((prev) => prev + emoji.native); // Append emoji to message
                          setShowEmojiPicker(false); // Close the emoji picker
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {ReportModal && (
            <ReportComponent
              onClose={handleReport}
              channelName={service.channel_name}
              content_id={service.id}
              content_name={service.title}
              type="e-market"
            />
          )}

          {/* <Button text="Message" onClick={() => setModalOpen(true)} />
          <Button
            text="Report"
            onClick={handleReportService}
            className={reporting ? "bg-gray-500" : ""}
          />
        */}
        </>
      )}

      <AdvertRotator/>
    </div>
  );
};

export default MarketPlaceDetails;
