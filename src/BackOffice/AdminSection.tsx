import { useEffect, useState } from "react";
import { TimestampDate } from "timestamp-date";
import Navbar from "./Component/AdminNavbar";
import Button from "../utils/Button";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { baseURL } from "../firebase";
import { rate } from "../Types/userInterface";
import { getCookies } from "../FrontOffice/Services/getUser";
import { getRate } from "../FrontOffice/Services/Monitory";
import { toast } from "react-toastify";

const AdminSettings = () => {
  const [currentRate, setCurrentRate] = useState<rate>();
  const [loveAmount, setloveamount] = useState("");
  const [rateAmount, setrateAmount] = useState("");
  const [loading, setloading] = useState(false);
  const [promotionfee, setPromotioFee] = useState("")
  const [ads, setads] = useState("")
  const [AdsMaxDay, setAdsMaxDay]= useState("")
  const timestampDate = new TimestampDate();
  const navigate = useNavigate();
  const getData = async () => {
    const [rate] = await Promise.all([getRate()]);
    setCurrentRate(rate.user)
  };
  useEffect(() => {
    getData();
  }, []);

  const handleMangeCoin = async () => {
    const parsedRateAmount = rateAmount ? parseFloat(rateAmount) : 0;
    const parsedLoveAmount = loveAmount ? parseFloat(loveAmount) : 0;
    const parsedPromotionAmount = promotionfee ? parseFloat(promotionfee) : 0;
    const parsedads = ads ? parseFloat(ads) : 0
    const parsdedAdsMAxDay = AdsMaxDay ? parseFloat(AdsMaxDay) : 0

    setloading(true);
    try {
      const response = await axios.post(
        `${baseURL}v1/auth/newmanage`,
        {
          dollar: parsedRateAmount || currentRate?.usd || 0,
          loveAmount: parsedLoveAmount || currentRate?.rate || 0,
          promotionFee: parsedPromotionAmount || currentRate?.rate || 0,
          ads:parsedads || currentRate?.ads  || 0,
          AdsMaxDay: parsdedAdsMAxDay || currentRate?.AdsMaxDay || 0
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      setloveamount("")
      setrateAmount("")
      toast.info(response.data.message)
     setloading(false);
    } catch (error: any) {
      console.error("Error managing coin:", error.message);
    } finally {
      setloading(false);
    }
  };


  return (
    <div className="p-1">
      <Navbar />
      <h1 className="text-[1.2rem] font-bold mb-4 text-primary">
        Admin settings
      </h1>

      <div>
        <Button text="Back" onClick={() => navigate(-1)} />
      </div>

      <div className="">
        <div className="shadow-[rgba(0,_0,_0,_0.24)_0px_3px_8px] p-2 flex   flex-col bg-white rounded-lg">
          <div className="flex justify-between">
            <div className="">Dollar Rate</div>
            <div className="text-start">{currentRate?.usd}</div>
          </div>
          <div className="flex justify-between">
            <div className="">love Coin Rate</div>
            <div className="text-start">{currentRate?.rate}</div>
          </div>

          <div className="flex justify-between">
            <div className="">Naira Rate</div>
            <div className="text-start">{currentRate?.ng}</div>
          </div>

          <div className="flex justify-between">
            <div className="">Ads Rate</div>
            <div className="text-start">{currentRate?.ads}</div>
          </div>

          
          <div className="flex justify-between">
            <div className="">Ads Max Day</div>
            <div className="text-start">{currentRate?.AdsMaxDay}</div>
          </div>
          <hr />

          <hr />
          <p className="text-center font-extrabold  p-4 ">Manage Rate</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          
            <div className="">
              <p> Update lovecoin</p>
              <input
                type="tel"
                className="w-full p-3 my-3 rounded-lg  border"
                placeholder="0"
                onChange={(e) => setloveamount(e.target.value)}
              />
              <Button
                isLoading={loading}
                disable={loading}
                text="Update"
                onClick={handleMangeCoin}
              />
            </div>

            <div className="mt-4">
              <p> Additional amount on dollar</p>
              <input
                type="tel"
                className="w-full p-3 my-3 rounded-lg  border"
                placeholder="0"
                onChange={(e) => setrateAmount(e.target.value)}
              />
              <Button
                isLoading={loading}
                disable={loading}
                text="Update"
                onClick={handleMangeCoin}
              />
            </div>


            <div className="mt-4">
              <p>Promotion Fee</p>
              <input
                type="tel"
                className="w-full p-3 my-3 rounded-lg  border"
                placeholder="0"
                onChange={(e) => setPromotioFee(e.target.value)}
              />
              <Button
                isLoading={loading}
                disable={loading}
                text="Update"
                onClick={handleMangeCoin}
              />
            </div>


            
            <div className="mt-4">
              <p>Ads Fee In USD</p>
              <input
                type="tel"
                className="w-full p-3 my-3 rounded-lg  border"
                placeholder="0"
                onChange={(e) => setads(e.target.value)}
              />
              <Button
                isLoading={loading}
                disable={loading}
                text="Update"
                onClick={handleMangeCoin}
              />
            </div>

            <div className="mt-4">
              <p>Ads Max Days</p>
              <input
                type="tel"
                className="w-full p-3 my-3 rounded-lg  border"
                placeholder="0"
                onChange={(e) => setAdsMaxDay(e.target.value)}
              />
              <Button
                isLoading={loading}
                disable={loading}
                text="Update"
                onClick={handleMangeCoin}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
