import React, { useState } from "react";
import UserHeader from "./UserHeader";
import { userModel } from "../../Types/userInterface";
import { toast } from "react-toastify";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../../FrontOffice/Services/getUser";

interface UserProps {
  id: string;
  client: userModel;
  info: string; // Replace 'any' with the appropriate type if available
}

const FundWallet: React.FC<UserProps> = ({ id, info, client }) => {
  const [amount, setamount] = useState("");
  const [loading, setloading] = useState(false);

  const handleFundWallet = async(e:any) => {
    e.preventDefault()
    if(!amount){
      toast.error("enter amount")
      return
    }

    setloading(true)

    const response = await axios.post(
      baseURL + `v1/user/fund-account`, {
        amount:parseInt(amount), 
        userid :client.id
      },
      {
        headers: {
          "Content-Type": "application/json",
           "Authorization": `Bearer ${getCookies()}`
        },
      }
    );

    if(!response.data.status){
      toast.error(response.data.message)
      setloading(false)
      return
    }
    toast.success(response.data.message)
    setloading(false)
  };

  return (
    <div>
      <UserHeader id={id} info={info} />

      <div className=" max-w-lg m-auto">
        <div className="">
          <br /> <br />
          <div className="bg-white shadow overflow-hidden rounded-lg w-full">
            <div className="px-4 py-5 ">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Fund User Wallet
              </h3>
            </div>
          </div>
          <br />
          <form name="signin" className="space-y-4">
            <div className="">
              <input
                type="tel"
                onChange={(e) => setamount(e.target.value)}
                className="w-full p-3 rounded-lg border"
                placeholder="enter amount"
                value={amount}
              />
            </div>
            <span>Enter a negative amount to debit from a user wallet </span>
            <div className="flex items-center justify-between">
              <button
                disabled={!amount || loading}
                style={
                  !amount || loading
                    ? { backgroundColor: "gray", cursor: "not-allowed" }
                    : {}
                }
                onClick={handleFundWallet}
                className="px-5 py-2 text-white bg-primary rounded-lg shadow-md cursor-pointer"
              >
                {loading ? "Please wait" : "Proceed"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FundWallet;
