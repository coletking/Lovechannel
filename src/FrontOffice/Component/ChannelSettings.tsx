import React, { useState } from "react";
import axios from "axios";
import { baseURL } from "../../firebase";
import { useNavigate } from "react-router-dom";

interface ChannelSettingsProps {
  channelId: string;
  initialDeactivatedState?: boolean; // To track current channel state
  getChannel:()=>void
}

interface ConfirmationModalProps {
  isOpen: boolean;
  action: 'close' | 'open';
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  action,
  onConfirm,
  onCancel,
  loading
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-4">
        <h3 className="text-lg font-bold mb-4">
          {action === 'close' ? 'Close Channel' : 'Open Channel'}
        </h3>
        <p className="mb-6 text-gray-600">
          {action === 'close' 
            ? 'Are you sure you want to close your channel? Subscribers will lose access and the channel will be suspended.'
            : 'Are you sure you want to open your channel? This will make your channel accessible to subscribers again.'
          }
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-white font-semibold disabled:opacity-50 ${
              action === 'close'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {loading 
              ? (action === 'close' ? 'Closing...' : 'Opening...') 
              : (action === 'close' ? 'Close Channel' : 'Open Channel')
            }
          </button>
        </div>
      </div>
    </div>
  );
};

const ChannelSettings: React.FC<ChannelSettingsProps> = ({ 
  channelId, 
  initialDeactivatedState = false ,
  getChannel
}) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isDeactivated, setIsDeactivated] = useState(initialDeactivatedState);
  const [showModal, setShowModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<'close' | 'open' | null>(null);
 const navigate = useNavigate();
  const handleToggleChannel = async (deactive: boolean) => {
    try {
      setLoading(true);
      setMessage("");

      const res = await axios.post(`${baseURL}v1/channel/${channelId}/deactivate`, {
        deactive
      });

      setMessage(res.data.message);
      setIsDeactivated(deactive);
      getChannel()
       navigate(`/main/channel/${channelId}/main`);
    } catch (error: any) {
      setMessage(error.response?.data?.error || "Something went wrong");
    } finally {
      setLoading(false);
      setShowModal(false);
      setPendingAction(null);
    }
  };

  const handleButtonClick = () => {
    const action = isDeactivated ? 'open' : 'close';
    setPendingAction(action);
    setShowModal(true);
  };

  const handleConfirm = () => {
    if (pendingAction === 'close') {
      handleToggleChannel(true);
    } else if (pendingAction === 'open') {
      handleToggleChannel(false);
    }
  };

  const handleCancel = () => {
    setShowModal(false);
    setPendingAction(null);
  };

  return (
    <>
      <div className="p-6 ext m-5 rounded-xl max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-4">Channel Settings</h2>
        
        <div className="mb-4">
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
            isDeactivated 
              ? 'bg-red-100 text-red-800' 
              : 'bg-green-100 text-green-800'
          }`}>
            {isDeactivated ? 'Channel Closed' : 'Channel Active'}
          </span>
        </div>

        <p className="mb-6">
          {isDeactivated 
            ? 'Your channel is currently closed. Open it to allow subscribers to access your content.'
            : 'If you close your channel, subscribers will lose access and the channel will be suspended.'
          }
        </p>

        <button
          onClick={handleButtonClick}
          disabled={loading}
          className={`w-full py-2 px-4 rounded-lg text-white font-semibold disabled:opacity-50 ${
            isDeactivated
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-red-600 hover:bg-red-700'
          }`}
        >
          {loading 
            ? (isDeactivated ? "Opening..." : "Closing...") 
            : (isDeactivated ? "Open Channel" : "Close Channel")
          }
        </button>

        {message && (
          <p className="mt-4 text-center text-sm text-yellow-400">{message}</p>
        )}
      </div>

      <ConfirmationModal
        isOpen={showModal}
        action={pendingAction || 'close'}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        loading={loading}
      />
    </>
  );
};

export default ChannelSettings;