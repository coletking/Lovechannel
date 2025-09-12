import React, { useEffect, useState } from "react";
import UploadType from "../CreateChanne/UploadType";
import { useAuth } from "../Services/AuthContext";
import Navbar from "../Component/Navbar";
import Sidebar from "../Component/Sidebar";
import { IoHomeOutline } from "react-icons/io5";
import { MdMenu } from "react-icons/md";
import { useNavigate, useParams } from "react-router-dom";
import { getChannal } from "../Services/channel";
import { channel } from "../../Types/userInterface";
import ApprealContent from "../Component/ApprealContent";

const SelectUploadType: React.FC = () => {
  const {id}= useParams()
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const { user, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [channel, setChannel]=useState<channel>()
  const navigate = useNavigate();


  const handleSelect = (type: string) => {
    setSelectedType(type);
    if(type === "Activities"){
      navigate(`/dashboard/upload-activities/${user?.id}/${type}`);
      return
    }
   navigate(`/dashboard/upload-video/${user?.id}/${type}`);
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };
  return (
    <div>
      
      {!loading &&  (
        <>
         <Navbar userdata={user} toggleSidebar={toggleSidebar} isOpen={isOpen}/>
        
          <div className="flex w-full  ">
         

            <>
              <div className=" flex items-center w-full">
                <div className="bg-white p-6 rounded-lg w-full md:w-1/2 m-auto">
                  <h3 className="text-lg mb-4 text-center">
                    Choose what content you want to upload
                  </h3>
                  <div className="flex justify-around flex-col md:flex-row gap-2">
                    <UploadType
                      type="Videos"
                      image="/image/a2.png"
                      onSelect={handleSelect}
                      isSelected={selectedType === "Videos"}
                    />
                    <UploadType
                      type="Audio"
                      image="/image/a.png"
                      onSelect={handleSelect}
                      isSelected={selectedType === "Audio"}
                    />
                    <UploadType
                      type="Document"
                      image="/image/a1.png"
                      onSelect={handleSelect}
                      isSelected={selectedType === "Document"}
                    />

                    <UploadType
                      type="Activities"
                      image="/image/a3.jpg"
                      onSelect={handleSelect}
                      isSelected={selectedType === "Activities"}
                    />
                  </div>
                  <div className="flex justify-between mt-6">
                  <button onClick={()=>navigate(`/main/channel/${user?.id}/main`)} className="px-4 py-2 bg-red-600 text-white rounded">
                      Back
                    </button>

                    <button className="px-4 py-2 bg-purple-600 text-white rounded">
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </>
          </div>
        </>
      )}
    </div>
  );
};

export default SelectUploadType;
