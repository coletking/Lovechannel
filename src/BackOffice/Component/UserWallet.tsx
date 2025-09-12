import React, { useEffect, useState } from 'react';
import UserHeader from './UserHeader';
import { userModel, userwalletModel } from '../../Types/userInterface';
import axios from 'axios';
import { baseURL } from '../../firebase';
import { getCookies } from '../../FrontOffice/Services/getUser';

interface UserProps {
  id:string;
  client:userModel
  info:string // Replace 'any' with the appropriate type if available
}

const UserWallet: React.FC<UserProps> = ({ id, info, client }) => {
    const [wallet, setclient] =  useState<userwalletModel| null>()

  const getWallet = async()=>{
    const response = await axios.get(
      baseURL + `v1/user/wallet/${client.id}`,
      {
        headers: {
          "Content-Type": "application/json",
           "Authorization": `Bearer ${getCookies()}`
        },
      }
    );
    setclient(response.data)
  }

  useEffect(() => {
    getWallet()
  }, [])
  

  return (
    <div>
      <UserHeader  id={id} info={info}/>
      <div>
      <div className="min-h-[100vh]">
        <div className="px-1 pb-6">
          <div className="px-[0.6rem]">
            <div className="bg-white shadow overflow-hidden rounded-lg w-full">
              <div className="px-4 py-5 ">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  User Wallet Information
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">
                  Details and information's about user .
                </p>
              </div>
              <div className="border-t border-gray-200">
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Wallet Balance
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {wallet?.wallet}
                  </dd>
                </div>

                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Commission Balance
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {wallet?.bonus}
                  </dd>
                </div>

                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Pending Balance
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {wallet?.PendingBalance ? wallet?.PendingBalance : "0"}
                  </dd>
                </div>

                
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Coin Balance
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {wallet?.coin ? wallet?.coin : "0"}
                  </dd>
                </div>

                
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    USD Balance
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {wallet?.usd ? wallet?.usd : "0"}
                  </dd>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}

export default UserWallet;



