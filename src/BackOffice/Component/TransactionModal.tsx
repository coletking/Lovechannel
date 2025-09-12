import React from 'react';
import { Transaction } from '../../Types/userInterface';

interface TransactionModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onSuspend: (userId: string) => void;
  isloading: boolean
//   onFlag: (transactionId: string) => void;
  onAccept?: (transactionId: string) => void;
  onReject?: (transactionId: string) => void;
}

const TransactionModal: React.FC<TransactionModalProps> = ({
  transaction,
  onClose,
  onSuspend,
  isloading,
//   onFlag,
  onAccept,
  onReject,
}) => {
  if (!transaction) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
      <h2 className="text-xl font-bold mb-4 text-left">Transaction Details</h2>
      
      <div className="flex justify-between border-b border-gray-300 pb-2 mb-2">
        <p className="font-semibold">Customer:</p>
        <p>{transaction.customer}</p>
      </div>
      <div className="flex justify-between border-b border-gray-300 pb-2 mb-2">
        <p className="font-semibold">Type:</p>
        <p>{transaction.type}</p>
      </div>
      <div className="flex justify-between border-b border-gray-300 pb-2 mb-2">
        <p className="font-semibold">Status:</p>
        <p>{transaction.transaction_status}</p>
      </div>
      <div className="flex justify-between border-b border-gray-300 pb-2 mb-2">
        <p className="font-semibold">USD Amount:</p>
        <p>${transaction.usd_amount.toFixed(2)}</p>
      </div>
      <div className="flex justify-between border-b border-gray-300 pb-2 mb-2">
        <p className="font-semibold">LoveCoin:</p>
        <p>{transaction.loveCoin.toFixed(2)}</p>
      </div>
      <div className="flex justify-between border-b border-gray-300 pb-2 mb-2">
        <p className="font-semibold">Naira Amount:</p>
        <p>₦{transaction.nairaAmount.toFixed(2)}</p>
      </div>
      <div className="flex justify-between border-b border-gray-300 pb-2 mb-2">
        <p className="font-semibold">Created:</p>
        <p>{new Date(transaction.created).toLocaleString()}</p>
      </div>
      <div className="flex justify-between">
        <p className="font-semibold">Closed:</p>
        <p>{new Date(transaction.closeDate).toLocaleString()}</p>
      </div>
  
      <div className="mt-4 flex space-x-4">
        <button
         disabled={isloading}
          onClick={() => onSuspend(transaction.user_id)}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
        {isloading ? "..." : "Suspend User"}  
        </button>
        {/* <button
          onClick={() => onFlag(transaction.id)}
          className="bg-yellow-500 text-white px-4 py-2 rounded"
        >
          Flag Transaction
        </button> */}
      </div>

      {transaction.type === 'withdrawal' && !transaction.isClosed && (
        <div className="mt-4 flex space-x-4">
          <button
            onClick={() => onAccept && onAccept(transaction.id)}
            disabled={isloading}
            className="bg-green-500 text-white px-4 py-2 rounded"
          >
            {isloading ? "..." : "Accept"}
          </button>
          <button
            disabled={isloading}
            onClick={() => onReject && onReject(transaction.id)}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
           {isloading ? "..." : "Reject"} 
          </button>
        </div>
      )}
  
      <div className="mt-4">
        <button
          onClick={onClose}
          disabled={isloading}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          Close
        </button>
      </div>
    </div>
  </div>
  
  );
};

export default TransactionModal;
