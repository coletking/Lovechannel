import React, { useEffect, useState } from "react";
import { PaystackButton } from "react-paystack";
import DOMPurify from "dompurify"; // You may need to install this: npm install dompurify
import { useAuth } from "../Services/AuthContext";
import { getRate } from "../Services/Monitory";
import { CreateTransaction, formatNumber, getChannal, getUserWallet } from "../Services/channel";
import { channel, WalletInfo } from "../../Types/userInterface";
import { paystack } from "../../firebase";
import { FaCheck } from "react-icons/fa";
import { TbFaceIdError } from "react-icons/tb";
import Button from "../../utils/Button";
import { getRandomString } from "../../utils/getString";
import { fetchTransactions } from "../Services/TransactionService";
interface FundWithdrawModalProps {
  type: "fund" | "withdraw";
  onClose: () => void;
  user_id: string;
  getWallet: () =>void
}

const FundWithdrawModal: React.FC<FundWithdrawModalProps> = ({
  type,
  onClose,
  user_id,
  getWallet
}) => {
  const [loveCoin, setLoveCoin] = useState(0);
  const [usd, setUsd] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);
  const [paystackSuccess, setPaystackSuccess] = useState(false);
  const [paystackError, setPaystackError] = useState(false);
  const { user } = useAuth();
  const [conversionRate, setconversionRate] = useState(0);
  const [nairaRate, setNairaRate] = useState(0);
  const [nairaAmount, setNairaAmount] = useState(0);
  const [wallet, setwallet] = useState<WalletInfo>();
  const [channel, setChannel] = useState<channel>();
  const [preparing, setpreparing] = useState(false)

  const getRateData = async () => {

    setpreparing(true)
    const [rate, wallet, channel] = await Promise.all([
      getRate(),
      getUserWallet(user_id),
      getChannal(user_id),
    ]);

    setwallet(wallet);
    setChannel(channel);
    setconversionRate(rate.user.rate);
    setNairaRate(rate.user.ng);

    const defaultLoveCoin = 1 / rate.user.rate;
    setLoveCoin(parseFloat(defaultLoveCoin.toFixed(2)));
    setUsd(1); // Default USD to 1
    let naira 
    setNairaAmount(1 * rate.user.ng);
    setpreparing(false)
  };

  useEffect(() => {
    getRateData();
  }, []);

  // Set default USD and Love Coin values
  useEffect(() => {
    if (conversionRate > 0) {
      setUsd(1);
      setLoveCoin(parseFloat((1 / conversionRate).toFixed(2)));
    }

  }, [conversionRate]);

  

  // Modify handleLoveCoinChange
  const handleLoveCoinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = sanitizeInput(e.target.value);
    const parsedValue = parseValue(value);
    const usdValue = parseFloat((parsedValue * conversionRate).toFixed(3));

    if (parsedValue <= 0) {
      // Reset to defaults if cleared
      setLoveCoin(parseFloat((1 / conversionRate).toFixed(2)));
      setUsd(1);
    } else if (validateInputs(parsedValue, usdValue)) {
      setLoveCoin(parsedValue);
      setUsd(parseFloat(usdValue.toFixed(3)));
      setNairaAmount(usdValue * nairaRate);
    }
  };

  // Modify handleUsdChange
  const handleUsdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = sanitizeInput(e.target.value);
    const parsedValue = parseValue(value);
    const loveCoinValue = parseFloat((parsedValue / conversionRate).toFixed(2));

    if (parsedValue <= 0) {
      // Reset to defaults if cleared
      setUsd(1);
      setLoveCoin(parseFloat((1 / conversionRate).toFixed(2)));
    } else if (validateInputs(loveCoinValue, parsedValue)) {
      setUsd(parsedValue);
      setLoveCoin(parseFloat(loveCoinValue.toFixed(2)));
      setNairaAmount(parsedValue * nairaRate);
    }

    // Show error if less than 1 USD
    if (parsedValue < 1) {
      setError("USD cannot be less than 1.");
      setUsd(usd)// Disable the button
    } else {
      setError("");
      setLoading(false); // Enable the button
    }
  };

  // Utility function to sanitize inputs
  const sanitizeInput = (input: string) => {
    return DOMPurify.sanitize(input); // DOMPurify strips dangerous characters
  };

  // Basic validation and stripping of harmful patterns
  const parseValue = (val: string) =>
    val === "" ? 0 : parseFloat(sanitizeInput(val));

  const validateInputs = (loveCoinValue: number, usdValue: number) => {
    // Security checks

    if (isNaN(loveCoinValue) || isNaN(usdValue)) {
      setError("Inputs must be valid numbers.");
      return false;
    }

    if (loveCoinValue < conversionRate) {
      setLoveCoin(1 / conversionRate);
      setError("Love Coin cannot be less than 20.");
    }
    if (usdValue < 0.007) {
      setUsd(1);
      setError("USD cannot be less than 0.007.");
    }

    setError(""); // Clear error if inputs are valid
    return true;
  };

  // const handleLoveCoinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const value = sanitizeInput(e.target.value);
  //   const parsedValue = parseValue(value);
  //   const usdValue = parseFloat((parsedValue * conversionRate).toFixed(3));

  //   if (validateInputs(parsedValue, usdValue)) {
  //     setLoveCoin(parseInt(value));
  //     setUsd(parseInt(usdValue.toFixed(3)));
  //     setNairaAmount(usdValue * nairaRate);
  //   }
  // };

  // const handleUsdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const value = sanitizeInput(e.target.value);
  //   const parsedValue = parseValue(value);
  //   const loveCoinValue = parseFloat((parsedValue / conversionRate).toFixed(2));

  //   if (validateInputs(loveCoinValue, parsedValue)) {
  //     setUsd(parseInt(value));
  //     setLoveCoin(parseInt(loveCoinValue.toFixed(2)));
  //     setNairaAmount(parsedValue * nairaRate);
  //   }
  // };

  const handleTransaction = () => {
    if (loveCoin < 20) {
      setError("Love Coin cannot be less than 20.");
      return false;
    }
    if (usd < 0.007) {
      setError("USD cannot be less than 0.007.");
      return false;
    }

    if(type === "withdraw" && (loveCoin > wallet!.coin || usd > wallet!.usd)){
      setError("Insufficient balance.");
      return false;
    }


    if(type === "withdraw"){
      setNairaAmount(usd * nairaRate)
    }

    if (!error) {
      setShowInvoice(true);
    }
  };

  const handlePaystackSuccess = async() => {
    setLoading(true)
   await getWallet()
   const data ={
    usd_amount: usd,
    id:paystackConfig.reference,
    loveCoin,
    nairaAmount,
    channel_id:channel?.id,
    user_id:user?.id,
    provder:"paystack",
    customer: `${user?.first_name} ${user?.last_name}`,
    transaction_status:"processing",
    isClosed:false,
    ha_red:paystackConfig.reference,
    type:"funding",
    preBal:wallet?.wallet
   }
    await CreateTransaction(data)
    setPaystackSuccess(true);
    setLoading(false);
  };

  const handlePaystackClose = async() => {
    await getWallet()
    setShowInvoice(false);
    setPaystackSuccess(false);
    setLoveCoin(0);
    setUsd(0);
    onClose();
    setLoading(false);
  };

  const handleCLose = async() => {
    await getWallet()
    setShowInvoice(false);
    setPaystackSuccess(false);
    setLoveCoin(0);
    setUsd(0);
    onClose();
    setLoading(false);
  };

  const handlePaystackError = async() => {
    await getWallet()
    setShowInvoice(false);
    setPaystackError(false);
    setLoveCoin(0);
    setUsd(0);
    onClose();
    setLoading(false);
  };

  const publicKey = paystack; // Replace with actual public key

  const paystackConfig = {
    reference: new Date().getTime().toString(),
    email: user?.email,
    amount: Math.round(nairaAmount * 100), // Amount in kobo
    publicKey,
    onSuccess: handlePaystackSuccess,
    onerror: handlePaystackError,
    onClose: handlePaystackClose,
    metadata: {
      custom_fields: [
        {
          display_name: `Customer Name`,
          variable_name: "account funding",
          value: `${user?.first_name} ${user?.last_name}`,
        },
        {
          display_name: `Channel information`,
          variable_name: "account funding",
          value: `${channel?.name}`,
        },

        {
          display_name: `USD`,
          variable_name: "account funding",
          value: {usd},
        },

        {
          display_name: `LoveCoin`,
          variable_name: "account funding",
          value: {loveCoin},
        },

        {
          display_name: `Naira Amount`,
          variable_name: "account funding",
          value: {nairaAmount},
        },
      ],
    },
  };


  const handlewithdrwalRequest = async()=>{
   const id = getRandomString(34, "qwertyuiopasdfghjklzxcvbnm1234567890QWERTYUIOPASDFGHJKLZXCVBNM")
    setLoading(true)
    const data ={
      usd_amount: usd,
      id,
      loveCoin,
      nairaAmount,
      channel_id:channel?.id,
      user_id:user?.id,
      provder:"User Request",
      customer: `${user?.first_name} ${user?.last_name}`,
      transaction_status:"In-review",
      isClosed:false,
      ha_red:id,
      type:"withdrawal",
      preBal:wallet?.wallet
     }
      await Promise.all([
        CreateTransaction(data),
        fetchTransactions(user_id)
      ])
      setPaystackSuccess(true);
      getWallet()
      setLoading(false);
  }

  return (
    <>
    {preparing && <> 
      <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div className="bg-white p-8  text-center rounded-lg shadow-lg max-w-sm w-full">
          Please Wait .... 
        </div>
      </div>
    </>}

    {!preparing &&   <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-sm w-full">
          <h2 className="text-xl font-semibold mb-4 text-center">
            {type === "fund" ? "Fund Wallet" : "Withdraw"}
          </h2>
          {error && <div className="text-red-500 mb-4">{error}</div>}
          <div className="flex items-center justify-between mb-4">
            <div className="w-1/2 mr-2">
              <label className="block text-sm font-medium mb-1">
                Love Coin
              </label>
              <input
                type="number"
                value={loveCoin}
                onChange={handleLoveCoinChange}
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
            <span className="text-lg">⇄</span>
            <div className="w-1/2 ml-2">
              <label className="block text-sm font-medium mb-1">USD</label>
              <input
                type="number"
                value={usd}
                onChange={handleUsdChange}
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
          <button
            onClick={handleTransaction}
            className={`w-full py-2 ${
              loading ? "bg-gray-500" : "bg-purple-500"
            } text-white rounded-lg font-semibold`}
          >
            {loading
              ? "Processing..."
              : type === "fund"
              ? "Fund Wallet"
              : "Withdraw"}
          </button>

          <div className="text-center underline cursor-pointer mt-4" onClick={onClose}>Close</div>
        </div>
      </div>}

      {/* Invoice Modal */}
      {showInvoice && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-xl w-full">
            <h2 className="text-xl font-semibold mb-4 text-center">
              Transaction Invoice
            </h2>
            <div className="mb-4">
              <p>
                <strong>User:</strong> {user?.first_name} {user?.last_name}
              </p>
              <br />
              <hr />
              <br />
              <p>
                <strong>Email:</strong> {user?.email}
              </p>
              <br />
              <hr />
              <br />
              <p>
                <strong>Wallet Balance:</strong> {wallet?.coin} Love Coin
              </p>
              <br />
              <hr />
              <br />
              <p>
                <strong>Amount in Love Coin:</strong> {formatNumber(loveCoin)}
              </p>
              <br />
              <hr />
              <br />
              <p>
                <strong>Amount in USD:</strong> {formatNumber(usd)}
              </p>
              <br />
              <hr />
              <br />
              <p>
                <strong>Amount in Naira:</strong>{" "}
                {formatNumber(nairaAmount.toFixed(2))}
              </p>
              <br />
              <hr />
              <br />
              <br />
              {type === "fund" && <p className="text-red-500">
                Naira equivalent will be debited from your account. You can
                close this if you don’t wish to proceed.
              </p>}

              {type === "withdraw" && <p className="text-green-500">
                Naira equivalent will be created to your account. You can
                close this if you don’t wish to proceed.
              </p>}
              <br />
            </div>
            <div className="flex justify-between">
              <button
                onClick={() => setShowInvoice(false)}
                className="bg-gray-300 text-black py-2 px-4 rounded"
              >
                Close
              </button>
              {type === "withdraw" ? <>
              <Button text="Proceed" onClick={handlewithdrwalRequest} disable={loading} isLoading={loading}/>
              </> : <PaystackButton
                {...paystackConfig}
                email={user?.email as string}
                text="Proceed"
                className="bg-purple-500 text-white py-2 px-4 rounded-lg"
              />}
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {paystackSuccess && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-sm w-full">
            <div className="flex items-center justify-center bg-[#EBF0F5]">
              <div className="bg-white p-12 rounded-lg shadow-lg text-center">
                <div className="flex items-center justify-center w-48 h-48 mx-auto bg-[#F8FAF5] rounded-full">
                  <FaCheck className="text-[#9ABC66] text-9xl" />
                </div>
                <h1 className="text-[#88B04B] font-bold text-4xl mt-6">
                  Great Job
                </h1>
                <p className="text-[#404F5E] text-lg mt-2">
                  Your payment is being proceed and your wallet will be funded
                  shortly;
                  <br />
                  Thank you!
                </p>

                <Button text="close" onClick={handleCLose} />
              </div>
            </div>
          </div>
        </div>
      )}

      {paystackError && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-8 rounded-lg shadow-lg max-w-sm w-full">
            <div className="flex items-center justify-center bg-[#EBF0F5]">
              <div className="bg-white p-12 rounded-lg shadow-lg text-center">
                <div className="flex items-center justify-center w-48 h-48 mx-auto bg-[#F8FAF5] rounded-full">
                  <TbFaceIdError className="text-red-600 text-9xl" />
                </div>
                <h1 className="text-red-600 font-bold text-4xl mt-6">
                  Woops !
                </h1>
                <p className="text-[#404F5E] text-lg mt-2">
                  Error try again
                  <br />
                </p>
                <Button text="close" onClick={handleCLose} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FundWithdrawModal;
