import React, { useEffect, useState, useRef, useCallback } from "react";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import { MessageDetails } from "../../Types/userInterface";
import { toast } from "react-toastify";



interface User {
  user_id: string;
}

const MessageDashboard = ({ user_id }: User) => {
  const [messages, setMessages] = useState<MessageDetails[]>([]);
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [hasMore, setHasMore] = useState(true);
  const [lastMessageId, setLastMessageId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState<string>("");

  const observer = useRef<IntersectionObserver | null>(null);
  const lastMessageElementRef = useRef<HTMLDivElement | null>(null);
 
  const fetchMessages = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try { 
      const response = await axios.get(baseURL + "v1/emarket/dashboard/message", {
        params: {
          userId: user_id,
          type: activeTab,
          lastMessageId,
        },
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      });

      const newMessages = response.data.messages;
      setMessages((prev) => [...prev, ...newMessages]);
      setHasMore(response.data.hasMore);

      if (newMessages.length > 0) {
        setLastMessageId(newMessages[newMessages.length - 1].id);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
    }
  };


  const handleReply = async (message:MessageDetails) => {
    setLoading(true)
    if(!reply){
      toast.error("Please enter a message")
      return
    }
    try {
      const response = await axios.post(
        `${baseURL}v1/emarket/send/message`,
        { message:reply, serviceId:message.serviceId , channel_Id:message.channel, Intaitor_id:user_id,reciver_id:message.intaitor_id },
        {
          headers: { Authorization: `Bearer ${getCookies()}` },
        }
      );
      if(response.status){
        toast.success(response.data.message)
     
      }else{
        toast.error(response.data.message)
      }
    // toast.error(response.data.message)
    } catch (error:any) {
      toast.error("Error sending message:", error.message);
    }
    setLoading(false)
  };

  // const handleReply = async (messageId: string) => {
  //   try {
  //     if (!reply.trim()) return;

  //     await axios.post("/api/messages/reply", {
  //       messageId,
  //       senderId: user_id,
  //       content: reply,
  //     });

  //     setReply("");
  //     alert("Reply sent!");
  //   } catch (error) {
  //     console.error("Error sending reply:", error);
  //   }
  // };

  // Infinite scroll logic
  const lastMessageObserverCallback: IntersectionObserverCallback = useCallback(
    (entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore) {
        fetchMessages();
      }
    },
    [hasMore]
  );
  useEffect(() => {
    fetchMessages()
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver(lastMessageObserverCallback);
    if (lastMessageElementRef.current) {
      observer.current.observe(lastMessageElementRef.current);
    }
  }, [lastMessageObserverCallback]);


  
  useEffect(() => {
    setMessages([]);
    setHasMore(true);
    setLastMessageId(null);
    fetchMessages();
  }, [activeTab]);

  const handleDelete = (messageId: MessageDetails)=>{

  }

  return (
    <div className="flex flex-col space-y-4">
      {/* Tabs */}
      <div className="flex justify-start mt-4 space-x-4">
        <button
          onClick={() => setActiveTab("received")}
          className={`py-2 px-4 ${
            activeTab === "received" ? "bg-primary text-white" : "bg-gray-200"
          }`}
        >
          Received Messages
        </button>
        <button
          onClick={() => setActiveTab("sent")}
          className={`py-2 px-4 ${
            activeTab === "sent" ? "bg-primary text-white" : "bg-gray-200"
          }`}
        >
          Sent Messages
        </button>
      </div>

      {/* Messages List */}
      <div className="space-y-4 overflow-auto h-[400px]">
        {messages.length<=0 ? <> No message </> :messages.map((message, index) => (
          <div
            key={message.id}
            ref={index === messages.length - 1 ? lastMessageElementRef : null}
            className="p-4 border rounded shadow-sm"
          >
            <p>
              <strong className="text-green-400">From:</strong> {message.sender_name}
            </p>

            <p>{message.message}</p>
            {activeTab === "received" && (
              <div className="mt-2">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  className="w-full p-2 border rounded"
                  placeholder="Write a reply..."
                />
                <div className="flex gap-4">
                <button
                  onClick={() => handleReply(message)}
                  className="mt-2 bg-primary text-white py-1 px-4 rounded"
                >
                  Send Reply
                </button>
                <button
                  onClick={() => handleDelete(message)}
                  className="mt-2 bg-red-600 text-white py-1 px-4 rounded"
                >
                  Delete
                </button>
                </div>
              </div>
            )}
          </div>
        ))}
        {loading && <p className="text-center">Loading...</p>}
      </div>
    </div>
  );
};

export default MessageDashboard;
