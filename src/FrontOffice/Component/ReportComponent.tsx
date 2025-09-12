import React, { useState } from "react";
import axios from "axios";
import EmojiPicker from "emoji-picker-react"; // Ensure you have this library installed
import Button from "../../utils/Button";
import { getCookies } from "../Services/getUser";
import { baseURL } from "../../firebase";
import { toast } from "react-toastify";

interface MessageModalProps {
  onClose: () => void;
  channelName: string;
  content_id: string;
  content_name: string;
  type:string
}

const ReportComponent: React.FC<MessageModalProps> = ({
  channelName,
  content_id,
  onClose,
  content_name,
  type
}) => {
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReport = async () => {
    setLoading(true);
    const token = getCookies(); // Assuming getCookies is a function that returns the token
    const apiUrl = `${baseURL}v1/channel/report/content`;

    const response = await axios.post(
      apiUrl,
      {
        content_id,
        newMessage,
        type
      }, // Payload
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    toast.info(response.data.message);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center z-50 px-2">
      <div className="p-4 rounded-lg shadow-lg w-full max-w-md bg-white relative">
        <h2 className="text-lg font-semibold">Submit your Report</h2>
        <div className="w-full p-2 border-t rounded-md">
          <div className="bg-purple-200 bg-opacity-50 p-3 mb-3 rounded-lg">
            <p className="text-sm text-purple-700">
              You want to report{" "}
              <span className="font-semibold">{channelName}</span> for the
              content titled
              <span className="font-semibold"> "{content_name}"</span>. Please
              write your observation or reason for reporting this content and/or
              post.
            </p>
          </div>
          <textarea
            className="w-full p-2 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Type your report..."
            rows={4}
            value={newMessage}
            maxLength={200}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <div className="flex items-center mt-2 space-x-2">
            <Button
              isLoading={loading}
              disable={loading}
              className="mt-2"
              text="Send"
              onClick={handleReport}
            />
          </div>
        </div>
        <button
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export default ReportComponent;
