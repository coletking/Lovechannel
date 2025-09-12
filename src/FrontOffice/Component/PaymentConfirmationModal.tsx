import React, { useState, useEffect } from "react";
import { X, Download, Gift, Coins } from "lucide-react";
import Spinner from "../Spinner";
import { toast } from "react-toastify";

interface PaymentDetails {
  senderId: string;
  receiverId: string;
  coinAmount: number;
  usd: number;
  nairaValue: number;
  contentId: string;
  contentTitle: string;
  type: "download" | "gift";
}

interface PaymentConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<boolean>;
  paymentDetails: PaymentDetails | null;
  userBalance: number;

}

const PaymentConfirmationModal: React.FC<PaymentConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  paymentDetails,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);


  if (!isOpen || !paymentDetails) return null;


  const handleConfirm = async () => {

    setIsProcessing(true);
    try {
      const success = await onConfirm();
      if (success) {

        onClose();
      }
    } catch (error:any) {
     toast.error(error.message)
      console.error("Payment failed:", error);
    } finally {
      setIsProcessing(false);
    }
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            {paymentDetails.type === "download" ? (
              <Download className="w-6 h-6 text-primary" />
            ) : (
              <Gift className="w-6 h-6 text-primary" />
            )}
            <h2 className="text-xl font-semibold">
              {paymentDetails.type === "download"
                ? "Confirm Download"
                : "Send Gift"}
            </h2>
          </div>o
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            disabled={isProcessing}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Content Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-1">
             content: {paymentDetails.contentTitle}
            </h3>
           
          </div>

          {/* Payment Details */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Payment Details</h4>

            <div className="bg-primary/5 p-4 rounded-lg space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Love Coins</span>
                <div className="flex items-center gap-1">
                  <Coins className="w-4 h-4 text-primary" />
                  <span className="font-medium">{paymentDetails.coinAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">USD Equivalent</span>
                <span className="font-medium">${paymentDetails.usd.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Naira Equivalent</span>
                <span className="font-medium">₦{paymentDetails.nairaValue.toFixed(2)}</span>
              </div>
            </div>

            {/* Balance Info */}
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="text-sm text-gray-600">Your Balance</span>

            </div>

        
          </div>

          {/* Action Description */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-700">
              {paymentDetails.type === "download"
                ? "This will debit your wallet and allow you to process your request."
                : "This will send Love Coins as a gift to process your request"}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isProcessing }
            className={`flex-1 px-4 py-2 text-white bg-primary rounded-lg transition-colors flex items-center justify-center gap-2`}
          >
            {isProcessing ? (
              <>
                <Spinner />
                <span>Processing...</span>
              </>
            ) : (
              <span>
                {paymentDetails.type === "download"
                  ? "Confirm & Download"
                  : "Send Gift"}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentConfirmationModal;
