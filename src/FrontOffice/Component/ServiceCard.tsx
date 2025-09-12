import React from "react";
import { ServiceItem, userModel } from "../../Types/userInterface";
import { formatNumber } from "../Services/channel";
import { FaLocationDot } from "react-icons/fa6";
import { FaMoneyBill, FaSteam } from "react-icons/fa";
import { MdCases, MdTimer } from "react-icons/md";
import Button from "../../utils/Button";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEnvelope } from "react-icons/fa"; // Import icons from react-icons

// Props interface for the job data

// Component to render each job card
const JobCard: React.FC<{ service: ServiceItem; user: userModel, fetchAllServices: () => void }> = ({
  service,
  user,
}) => {
  // Function to strip HTML tags and truncate description
  const truncateDescription = (htmlString: string, maxLength: number) => {
    const plainText = htmlString.replace(/<\/?[^>]+(>|$)/g, ""); // Remove HTML tags
    return plainText.length > maxLength
      ? plainText.slice(0, maxLength) + "..."
      : plainText;
  };

  const handleViwe = () => {

    window.location.href = `/details/market-place/${user.id}/${service.id}`
  };

  return (
    <div className="border rounded-lg shadow-lg max-h-[300px] overflow-y-auto scrollbar-hidden p-4 bg-white relative">

      {/* Promoted Badge */}
      {service.promoted && (
        <span className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
          PROMOTED
        </span>
      )}

      <div className="">
        <h2
          className={`${service.isActive ? "text-green-500" : "text-red-400"}`}
        >
          {service.isActive ? "Active" : "suspended"}
        </h2>
      </div>
      {/* Title */}
      <div className="flex items-center gap-4">
        {service.type === "image" && (
          <div className="">
            <img
              src={service.coverImage[0]}
              alt=""
              className="h-[8vh] w-[70px] rounded-full"
            />
          </div>
        )}
        <div className="">
          <h2 className="text-normal font-semibold text-gray-800 mb-2">
            {service.title}
          </h2>
          <p className="text-gray-600 text-sm">
            {!(
              service.category === "Employee Services" ||
              service.category === "Employer"
            ) && `${service.sellerName} ${service.sellerPhone}`}
          </p>
        </div>
      </div>

      <div className=" flex justify-between items-center flex-wrap gap-3">
        <div className="flex justify-start font-semibold gap-3 text-primary items-center">
          <FaMoneyBill />

          {service.price}
        </div>
        <div className="flex justify-start font-semibold gap-3 text-primary items-center">
          <FaLocationDot /> {service.selectedCountry} , {service.state}
        </div>
        <div className="flex justify-start font-semibold gap-3 text-primary items-center">
          <FaSteam /> {service.category}
        </div>
        <div className="flex justify-start font-semibold gap-3 text-primary items-center">
          {(service.category === "Employee Services" ||
            service.category === "Employer") && (
              <>
                <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                  <MdCases /> {service.educationRequirements}
                </div>
              </>
            )}
        </div>

        <div className="flex justify-start font-semibold gap-3 text-primary items-center">
          {(service.category === "Employee Services" ||
            service.category === "Employer") && (
              <>
                <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                  <MdTimer /> {service.jobContract}
                </div>
              </>
            )}
        </div>
      </div>

      <p className="text-gray-600 mb-2 mt-3 border border-red-50 rounded-md p-2">
        {service.description
          ? truncateDescription(service.description, 150)
          : ""}
      </p>

      <div className="flex gap-4 items-center cursor-pointer text-blue-600 underline" onClick={handleViwe}>
        View Details
      </div>
    </div>
  );
};

// Main component to render a list of job cards
const JobList: React.FC<{ jobs: ServiceItem[]; user: userModel, fetchAllServices?: () => void }> = ({
  jobs,
  user,
  fetchAllServices
}) => {
  return (
    <div className="grid grid-cols-1 m-4 lg:grid-cols-2 gap-4">
      {jobs.map((job, index) => (
        <JobCard service={job} key={index} user={user} fetchAllServices={fetchAllServices as any} />
      ))}

    </div>
  );
};

export default JobList;
