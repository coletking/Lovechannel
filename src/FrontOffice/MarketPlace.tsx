import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./Services/AuthContext";
import Navbar from "./Component/Navbar";
import { ServiceItem, userModel } from "../Types/userInterface";
import axios from "axios";
import { baseURL } from "../firebase";
import { fetchServices } from "./Services/TransactionService";
import { getCookies } from "./Services/getUser";
import JobList from "./Component/ServiceCard";
import ServicesCateory from "./Component/ServicesCategory";
import AdvertRotator from "./Component/AdvertRotator";

const SelectUploadType: React.FC = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [filteredServices, setFilteredServices] = useState<ServiceItem[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const fetchAllServices = async () => {

    setLoading(true);
    try {
      const response = await axios.get(baseURL + "v1/emarket/all");
      setServices(response.data.contents);
    } catch (error) {
      console.error("Error fetching services:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllServices();
  }, []);

  const handleTitleInputChange = (input: string) => {
    setTitle(input);

    // Filter services matching the input
    const filtered = services.filter((service) =>
      service.title.toLowerCase().includes(input.toLowerCase())
    );

    setFilteredServices(filtered);
    setIsDropdownOpen(input.length > 0);
  };

  const handleDropdownSelect = (service: ServiceItem) => {
    setTitle(service.title);
    setSelectedService(service);
    setIsDropdownOpen(false);
  };

  const handleSearch = () => {
    if (selectedService) {
      navigate(`/details/market-place/${user?.id}/${selectedService.id}`);
    } else {
      console.warn("No service selected.");
    }
  };


  return (
    <div>
      <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen} />
      <div className="bg-primary text-white flex justify-center items-center min-h-[50vh]">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8">ADVANCED SEARCH RESULT</h2>
          <div className="flex flex-col gap-4 w-full">
            <div className="w-full bg-white rounded-md p-4 relative">
              <input
                type="text"
                placeholder="Search by Clip Title"
                value={title}
                onChange={(e) => handleTitleInputChange(e.target.value)}
                className="w-full bg-transparent text-black placeholder-gray-300 outline-none"
              />
              {isDropdownOpen && (
                <ul className="absolute top-full left-0 w-full bg-primary text-black rounded-md shadow-lg max-h-[40vh] overflow-y-auto z-10">
                  {filteredServices.map((service) => (
                    <li
                      key={service.id}
                      onClick={() => handleDropdownSelect(service)}
                      className="cursor-pointer hover:bg-primary-light p-3 text-start text-[1.2rem]"
                    >
                      {service.title} - {service.category}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <button
            onClick={handleSearch}
            className="my-4 bg-white px-6 py-2 rounded-md text-teal-900 font-bold"
          >
            SEARCH
          </button>
        </div>
      </div>

      <ServicesCateory />
      <div className="">
    
          <AdvertRotator />

      </div>
      {services && <JobList jobs={services as ServiceItem[]} user={user as userModel} fetchAllServices={fetchAllServices} />}
    </div>
  );
};

export default SelectUploadType;
