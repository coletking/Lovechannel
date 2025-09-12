import React from "react";
import Modal from "./Modal";
import { userModel, VideoData } from "../../Types/userInterface";
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { BiLike, BiDislike, BiMoney } from "react-icons/bi";
import 'tailwindcss/tailwind.css';
import { formatNumber } from "../Services/channel";

// Register the chart components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const PerformanceModal: React.FC<{
  isOpen: boolean;
  user?: userModel;
  content: VideoData;
  onClose: () => void;
}> = ({ isOpen, onClose, user, content }) => {
  
  const labels = ["start", "Current"];
  const chartData = {
    labels: labels,
    datasets: [
      {
        label: 'Impressions',
        data: [0,content.impression,10000],
        fill: false,
        borderColor: 'rgba(75,192,192,1)',
        tension: 100,
      },
    ],
  };

  const likes = content.like;
  const dislikes = content.dislike;
  const coinsEarned = content.coin;
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Content Performance"
    >
      <div className="container mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Content Performance</h1>

        <div className="bg-white shadow-md rounded-lg p-4 mb-4">
          <Line data={chartData} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white shadow-md rounded-lg p-4 text-center flex flex-col items-center">
            <BiLike className="h-8 w-8 text-green-500 mb-2" />
            <h2 className="text-xl font-semibold">Likes</h2>
            <p className="text-2xl">{likes}</p>
          </div>
          <div className="bg-white shadow-md rounded-lg p-4 text-center flex flex-col items-center">
            <BiDislike className="h-8 w-8 text-red-500 mb-2" />
            <h2 className="text-xl font-semibold">Dislikes</h2>
            <p className="text-2xl">{dislikes}</p>
          </div>
          <div className="bg-white shadow-md rounded-lg p-4 text-center flex flex-col items-center">
            <BiMoney className="h-8 w-8 text-yellow-500 mb-2" />
            <h2 className="text-xl font-semibold">Coins Earned</h2>
            <p className="text-2xl">{formatNumber(coinsEarned)}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PerformanceModal;
