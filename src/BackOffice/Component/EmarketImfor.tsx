import React from "react";
import { ServiceItem } from "../../Types/userInterface";
import Button from "../../utils/Button";
import { useNavigate } from "react-router-dom";
import { FaMoneyBill } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { FaSteam } from "react-icons/fa";
import { MdCases, MdTimer } from "react-icons/md";
import ReactPlayer from "react-player";
interface Service {
  service: ServiceItem;
}
function EmarketImfor({ service }: Service) {

  return (
    <div>
      {service && (
        <>
          <div className="border rounded-lg shadow-lg h-auto overflow-y-auto scrollbar-hidden p-4 bg-white relative">
            {/* Promoted Badge */}
            {service?.promoted && (
              <span className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                PROMOTED
              </span>
            )}

            <div className="mb-3">
              <h2
                className={`${
                  service?.isActive ? "text-green-500" : "text-red-400"
                }`}
              >
                {service?.isActive ? "Active" : "suspended"}
              </h2>
            </div>
            {/* Title */}
            <div className="flex items-center gap-4">
              {service?.type === "image" && (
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
                  {service?.title}
                </h2>
                <p className="text-gray-600 text-sm">
                  {!(
                    service?.category === "Employee Services" ||
                    service?.category === "Employer"
                  ) && `${service?.sellerName} ${service?.sellerPhone}`}
                </p>
              </div>
            </div>

            <div className=" flex py-4 justify-between items-center flex-wrap gap-3">
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                <FaMoneyBill />

                {service?.price}
              </div>
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                <FaLocationDot /> {service?.selectedCountry} , {service?.state}
              </div>
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                <FaSteam /> {service?.category}
              </div>
              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                {(service?.category === "Employee Services" ||
                  service?.category === "Employer") && (
                  <>
                    <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                      <MdCases /> {service.educationRequirements}
                    </div>
                  </>
                )}
              </div>

              <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                {(service?.category === "Employee Services" ||
                  service?.category === "Employer") && (
                  <>
                    <div className="flex justify-start font-semibold gap-3 text-primary items-center">
                      <MdTimer /> {service.jobContract}
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className=" pb-4 mx-auto bg-white">
              <h1 className="text-xl font-bold mb-4">Details</h1>
              <table className="w-full border border-gray-300">
                <tbody>
                  {service.delivery && (
                    <tr>
                      <td className="border px-4 py-2">Delivery</td>
                      <td className="border px-4 py-2">{service.delivery}</td>
                    </tr>
                  )}
                  {service.description && (
                    <tr>
                      <td className="border px-4 py-2">Description</td>
                      <td
                        className="border px-4 py-2"
                        dangerouslySetInnerHTML={{
                          __html: service.description,
                        }}
                      />
                    </tr>
                  )}

                  {service.price && (
                    <tr>
                      <td className="border px-4 py-2">Amount</td>
                      <td className="border px-4 py-2">{service.price}</td>
                    </tr>
                  )}
                  {service.selectedCountry && (
                    <tr>
                      <td className="border px-4 py-2">Selected Country</td>
                      <td className="border px-4 py-2">
                        {service.selectedCountry}
                      </td>
                    </tr>
                  )}
                  {service.sellerEmail && (
                    <tr>
                      <td className="border px-4 py-2">Seller Email</td>
                      <td className="border px-4 py-2">
                        {service.sellerEmail}
                      </td>
                    </tr>
                  )}
                  {service.sellerName && (
                    <tr>
                      <td className="border px-4 py-2">Seller Name</td>
                      <td className="border px-4 py-2">{service.sellerName}</td>
                    </tr>
                  )}
                  {service.sellerPhone && (
                    <tr>
                      <td className="border px-4 py-2">Seller Phone</td>
                      <td className="border px-4 py-2">
                        {service.sellerPhone}
                      </td>
                    </tr>
                  )}
                  {service.state && (
                    <tr>
                      <td className="border px-4 py-2">State</td>
                      <td className="border px-4 py-2">{service.state}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col lg:flex-row ">
              <div className="w-full h-[65vh] overflow-y-auto scrollbar-hidden">
                {service.type === "" && (
                  <div className="player-wrapper">
                    <ReactPlayer
                      url={service.content[0]}
                      className="react-player"
                      width="100%"
                      height="100%"
                      light={service.coverImage[0]} // Display the image as a thumbnail
                      controls // Show player controls
                      playing={false} // Doesn't auto-play
                    />
                  </div>
                )}
                {service.type === "image" && (
                  <>
                    <img src={service.content[0]} alt="" />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* <Button text="Message" onClick={() => setModalOpen(true)} />
          <Button
            text="Report"
            onClick={handleReportService}
            className={reporting ? "bg-gray-500" : ""}
          />
        */}
        </>
      )}
    </div>
  );
}

export default EmarketImfor;
