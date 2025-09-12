import React, { useEffect, useState } from "react";
import { userModel } from "../Types/userInterface";
import { useNavigate, useParams } from "react-router-dom";
import { getloginUser, getUserById } from "../FrontOffice/Services/getUser";
import SplashScreen from "../FrontOffice/Component/LoadingScreen";
import UserProfile from "./Component/UserProfile";
import UserWallet from "./Component/UserWallet";
import Channel from "./Component/Channel";
import UserLogs from "./Component/UserLogs";
import FundWallet from "./Component/FundWallet";
import Navbar from "./Component/AdminNavbar";
function UserDataSection() {
  const { id, info } = useParams();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setloading] = useState(true);
  const [client, setclient] = useState<userModel | null>(null);
  const [user, setuser] = useState<userModel | null>(null);
  const navigate = useNavigate();
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const getUser = async () => {
    setloading(true);
    const [user, client] = await Promise.all([
        getloginUser(),
        getUserById(id as string)
    ])
    if (user && !user?.isActive) {
      navigate("/login");
      return;
    }
    setuser(user);
    setclient(client.userData)
    setloading(false);
  };
  useEffect(() => {
    getUser();
  }, []);

  return (
    <div>
      {loading && <SplashScreen />}
      {!loading && (
        <>
       <Navbar/>
        
            <div className="w-full">
              {info === "profile" && <UserProfile id={id as string} info={info} client={client as userModel} setClient={getUser}/>}
              {info === "wallet" && <UserWallet id={id as string} info={info} client={client as userModel}/>}
              {info === "channel" && <Channel id={id as string} info={info} client={client as userModel}/>}
              {info === "logs" && <UserLogs id={id as string} info={info} client={client as userModel}/>}
              {info === "fund" && <FundWallet id={id as string} info={info} client={client as userModel}/>}
              {info === "transaction" && <FundWallet id={id as string} info={info} client={client as userModel}/>}
            </div>
          
        </>
      )}
    </div>
  );
}

export default UserDataSection;
