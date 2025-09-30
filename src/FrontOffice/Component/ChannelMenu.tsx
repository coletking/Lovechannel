
import { FaVideo, FaList, FaDollarSign, FaCog } from 'react-icons/fa';
import { countPayload } from '../../Types/userInterface';
import { formatNumber } from '../Services/channel';
import { MdAdUnits, MdCurrencyExchange } from "react-icons/md";
import { BiMessageAdd } from 'react-icons/bi';
interface Props {
    uploadCount:countPayload
    handleClick:(type:string)=>void
    setSelected:(selected:string)=>void
    selected:string
  }
  
const ContentMenu= ({uploadCount, handleClick, selected, setSelected}:Props) => {



  return (
    <div className="flex justify-start overflow-x-auto space-x-4 mt-8 px-4">
      <button
        className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 rounded-full whitespace-nowrap ${selected === 'uploads' ? 'bg-purple-500 text-white' : 'border'}`}
        onClick={() => handleClick('uploads')}
      >
        <FaVideo className="mr-2" />
        <span>{uploadCount ? formatNumber(uploadCount.totalApprovedContents) : 0} Uploads</span>
      </button>
      {/* <button
        className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 rounded-full whitespace-nowrap ${selected === 'playlists' ? 'bg-purple-500 text-white' : 'border'}`}
        onClick={() => handleClick('playlists')}
      >
        <FaList className="mr-2" />
        <span>Playlists</span>
      </button> */}
      <button
        className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 rounded-full whitespace-nowrap ${selected === 'earn' ? 'bg-purple-500 text-white' : 'border'}`}
        onClick={() => handleClick('earn')}
      >
        <FaDollarSign className="mr-2" />
        <span>Earn</span>
      </button>

      <button
        className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 rounded-full whitespace-nowrap ${selected === 'market' ? 'bg-purple-500 text-white' : 'border'}`}
        onClick={() => handleClick('market')}
      >
        <MdCurrencyExchange  className="mr-2" />
        <span>E-market</span>
      </button>

      <button
        className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 rounded-full whitespace-nowrap ${selected === 'advert' ? 'bg-purple-500 text-white' : 'border'}`}
        onClick={() => handleClick('advert')}
      >
        <MdAdUnits  className="mr-2" />
        <span>Adverts</span>
      </button>
{/* 
      <button
        className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 rounded-full whitespace-nowrap ${selected === 'settings' ? 'bg-purple-500 text-white' : 'border'}`}
        onClick={() => handleClick('settings')}
      >
        <FaCog className="mr-2" />
        <span>Settings</span>
      </button> */}
      <button
        className={`flex items-center text-[0.7rem] md:text-[1rem] px-3 md:px-4 py-2 rounded-full whitespace-nowrap ${selected === 'message' ? 'bg-purple-500 text-white' : 'border'}`}
        onClick={() => handleClick('message')}
      >
        <BiMessageAdd className="mr-2" />
        <span>Messages</span>
      </button>
    </div>
  );
};

export default ContentMenu;
