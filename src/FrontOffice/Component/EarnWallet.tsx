import React, { useEffect, useState } from 'react';
import FundWithdrawModal from './FundWithdrawModal';
import WalletHistory from './WalletHistory';
import { formatNumber, getUserWallet } from '../Services/channel';
import { WalletInfo } from '../../Types/userInterface';
interface user {
  user_id:string
}
const ChannelWallet = ({user_id}:user) => {
  const [isFundModalOpen, setIsFundModalOpen] = useState(false);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);

  const handleFundModal = () => setIsFundModalOpen(!isFundModalOpen);
  const handleWithdrawModal = () => setIsWithdrawModalOpen(!isWithdrawModalOpen);
  const [wallet, setwallet] =  useState<WalletInfo>()
  const getdata = async()=>{
    const wall = await getUserWallet(user_id);
    setwallet(wall)
  }

  useEffect(() => {
    getdata()
  }, [])
  
  return (
  <div className="flex justify-between items-start flex-col lg:flex-row">

      <div className="p-2 md:p-4 w-full">
        <div className="py-4 font-extrabold text-primary">Wallet</div>
      <div style={{ backgroundImage: "url('/path-to-your-image.jpg')" }} className="flex justify-between items-center bg-gray-100 p-4 rounded-lg shadow-md min-h-[25vh]">
        <div className="flex flex-col items-center">
          <p className="text-normal font-bold">Love Coin</p>
          <p className="text-sm">{formatNumber(wallet?.coin)}</p>
          <button onClick={handleFundModal} className="mt-2 px-4 py-2 bg-purple-500 text-sm text-white rounded-full">Fund Wallet</button>
        </div>
        <div className="flex flex-col items-center">
          <p className="text-normal font-bold">USD</p>
          <p className="text-sm">{formatNumber(wallet?.usd)}</p>
          <button onClick={handleWithdrawModal} className="mt-2 px-4 py-2 bg-purple-500 text-white text-sm rounded-full">Withdraw Fund</button>
        </div>
      </div>
      {isFundModalOpen && <FundWithdrawModal type="fund" onClose={handleFundModal} user_id={user_id} getWallet={getdata}/>}
      {isWithdrawModalOpen && <FundWithdrawModal type="withdraw" onClose={handleWithdrawModal} user_id={user_id} getWallet={getdata}/>}
    </div>
    <div className="w-full">
  <WalletHistory user_id={user_id}/>
</div>
  </div>
  );
};

export default ChannelWallet;
