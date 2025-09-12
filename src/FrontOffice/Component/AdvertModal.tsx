import React, { useState } from "react";
import moment from "moment";
import Chart from "chart.js/auto";
import { Pie } from "react-chartjs-2";
import { PieController, ArcElement, Tooltip, Legend } from "chart.js";
import { advert } from "../../Types/userInterface";
import { formatNumber } from "../Services/channel";

// Register required chart components
Chart.register(PieController, ArcElement, Tooltip, Legend);

interface AdvertCardProps {
  advert: advert;
}

const AdvertCard: React.FC<AdvertCardProps> = ({ advert }) => {
  const [showModal, setShowModal] = useState(false);

  // Calculate number of days running
  const daysRunning = moment().diff(moment(advert.startDate), "days");

  // Pie chart data
  const pieData = {
    labels: ["Impressions", "Clicks"],
    datasets: [
      {
        data: [advert.impressions, advert.clicks],
        backgroundColor: ["#36A2EB", "#FF6384"],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md hover:shadow-xl transition-shadow duration-300 rounded-2xl overflow-hidden flex flex-col md:flex-row">
      {/* Preview Section */}
      <div className="w-full md:w-1/2 h-56 md:h-auto">
        {advert.fileType === "image" ? (
          <img
            src={advert.content[0]}
            alt={advert.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex justify-center items-center">
            <p className="text-gray-500 dark:text-gray-400">
              {advert.fileType.toUpperCase()} Preview
            </p>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="w-full md:w-1/2 p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white mb-1">
            {advert.title}
          </h2>
          <p className="text-gray-600 dark:text-gray-300 italic mb-3">
            {advert.description}
          </p>

          <div className="space-y-1 text-sm text-gray-500 dark:text-gray-400">
            <p>
              <span className="font-semibold">Start:</span>{" "}
              {moment(advert.startDate).format("YYYY-MM-DD")}
            </p>
            <p>
              <span className="font-semibold">End:</span>{" "}
              {moment(advert.endDate).format("YYYY-MM-DD")}
            </p>
            <p>
              <span className="font-semibold">Created:</span>{" "}
              {moment(advert.created).format("YYYY-MM-DD")}
            </p>
            <p>
              <span className="font-semibold">LoveCoin:</span>{" "}
              {formatNumber(advert.loveCoin)}
            </p>
            <p className="font-semibold text-green-600 dark:text-green-400">
              Status: {advert.status}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="mt-4 self-start bg-purple-600 hover:bg-purple-700 text-white text-sm md:text-base px-4 py-2 rounded-lg transition-colors"
        >
          See More
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 relative shadow-lg">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl font-bold"
              aria-label="Close"
            >
              &times;
            </button>

            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
              Advert Details
            </h3>

            {/* Media Preview */}
            {advert.fileType === "video" ? (
              <video
                src={advert.content[0]}
                controls
                className="w-full rounded-lg mb-4 max-h-[60vh] object-cover"
              />
            ) : advert.fileType === "audio" ? (
              <audio src={advert.content[0]} controls className="w-full mb-4" />
            ) : (
              <img
                src={advert.content[0]}
                alt={advert.title}
                className="w-full rounded-lg mb-4 max-h-[60vh] object-cover"
              />
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <span className="font-semibold">Budget:</span>{" "}
                  {advert.nairaAmount.toFixed(2)} Naira
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <span className="font-semibold">Days Active:</span>{" "}
                  {daysRunning} days
                </p>
              </div>
              <div className="flex justify-center items-center">
                <div className="w-40 h-40">
                  <Pie data={pieData} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvertCard;
