import React, { useEffect, useState } from "react";
import Button from "../../utils/Button";
import { useNavigate, useParams } from "react-router-dom";
import { CreateChannel, getChannal } from "../Services/channel";
import { toast } from "react-toastify";
import { useAuth } from "../Services/AuthContext";

const CreatChannel: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isfetching, setIsfetching] = useState(true);
  const [channelDescription, setChannelDescription] = useState("");
  const [channelName, setChannelName] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [banner, setBanner] = useState("");
  const [channel, setChannel] = useState();
  const [address, setAddress] = useState("");
  const [idnumber, setIDNumber] = useState("");
  const [meanofID, setmeanofID] = useState("");
  const [loading, setload] = useState(false);
  const {user} = useAuth()
  const [bankStatment, setbankStatment] = useState("");
  const getChannel = async () => {
    setIsfetching(true);
    const channel = await getChannal(id as string);
    setChannel(channel);
    setIsfetching(false);
  };

  useEffect(() => {
    getChannel();
  }, []);

  const handlecreateChannel = async () => {
    if (channel) {
      toast.error("you already have a channel");
      return;
    }
    setload(true);
    const data = {
      channelName,
      channelDescription,
      thumbnail,
      banner,
      address,
      idnumber,
      meanofID,
      bankStatment,
    };
    try {
      const rews = await CreateChannel(data);

      if (rews.status) {
        navigate(`/main/channel/${user?.id}/main`);
        toast.success(rews.message);
        return
      }
      toast.error(rews.message);
    } catch (error: any) {
      toast.error(error.message);
    }finally{
      setload(false)
    }
    setload(false)
  };
  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    type: "thumbnail" | "banner" | "meanofID" | "bankStatment"
  ) => {
    const file = event.target.files?.[0];

    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (type === "thumbnail") {
          setThumbnail(base64String);
        } else if (type === "meanofID") {
          setmeanofID(base64String);
        } else if (type === "bankStatment") {
          setbankStatment(base64String);
        } else {
          setBanner(base64String);
        }
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please upload a valid image file.");
    }
  };

  return (
    <div className="">
      {isfetching && (
        <>
          <div className="h-[60vh] flex justify-center  animate-spin items-center"></div>{" "}
          <br />
          <div className="text-center">Please wait ...</div>
        </>
      )}

      {!isfetching && (
        <div className="p-4 max-w-[600px] m-auto">
          <div className="text-center py-8">
            <p className="capitalize font-extrabold pb-3">
              Welcome to Your Channel!
            </p>
            <p className="text-primary-light">
              This is your first upload! Tell your audience something about your
              channel and share your vision with them.
            </p>
          </div>
          <div className="">
            <div className="">
              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Channel Name
                </label>
                <input
                  type="text"
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                  placeholder="Channel Name"
                  value={channelName}
                  maxLength={15}
                  onChange={(e) => setChannelName(e.target.value)}
                />
                <span className="mb-4 text-[0.7rem] text-primary">
                  {channelName.length}/15
                </span>
              </div>

              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Channel Description
                </label>
                <textarea
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                  placeholder="Channel Description"
                  value={channelDescription}
                  maxLength={300}
                  onChange={(e) => setChannelDescription(e.target.value)}
                />
                <span className="mb-4 text-[0.7rem] text-primary">
                  {channelDescription?.length}/300
                </span>
              </div>

              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Residential ddress
                </label>
                <textarea
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                  placeholder="Channel Description"
                  value={address}
                  maxLength={100}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <span className="mb-4 text-[0.7rem] text-primary">
                  {address?.length}/100
                </span>
              </div>

              <div className="mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Government Approved ID number
                </label>
                <textarea
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                  placeholder="Channel Description"
                  value={idnumber}
                  maxLength={100}
                  onChange={(e) => setIDNumber(e.target.value)}
                />
                <span className="mb-4 text-[0.7rem] text-primary">
                  {idnumber?.length}/100
                </span>
              </div>
              {/* will be worked on when the account part of the application is available */}
              {/* <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Account N
              </label>
              <textarea
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2"
                placeholder="Channel Description"
                value={channelDescription}
                maxLength={300}
                onChange={(e) => setIDNumber(e.target.value)}
              />
              <span className="mb-4 text-[0.7rem] text-primary">{channelDescription?.length}/300</span>
            </div> */}
            </div>
            <div className="">
              <div className="relative ">
                <label className="block text-sm font-medium text-gray-700 pb-3">
                  Upload channel Logo
                </label>
                <div className="relative w-20 h-20 border-2 border-dotted border-gray-300 rounded-md flex items-center justify-center">
                  {thumbnail ? (
                    <img
                      src={thumbnail}
                      alt={`Thumbnail`}
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <>
                      <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        onChange={(e) => handleImageUpload(e, "thumbnail")}
                      />
                      <span className="text-gray-400">+</span>
                    </>
                  )}
                </div>
              </div>

              <div className="relative ">
                <label className="block text-sm font-medium text-gray-700 pb-3">
                  Upload Government approved ID
                </label>
                <div className="relative w-20 h-20 border-2 border-dotted border-gray-300 rounded-md flex items-center justify-center">
                  {meanofID ? (
                    <img
                      src={meanofID}
                      alt={`meanofID`}
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <>
                      <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        onChange={(e) => handleImageUpload(e, "meanofID")}
                      />
                      <span className="text-gray-400">+</span>
                    </>
                  )}
                </div>
              </div>

              {/* <div className="relative ">
              <label className="block text-sm font-medium text-gray-700 pb-3">
                Upload cover page of your Bank state
              </label>
              <div className="relative w-20 h-20 border-2 border-dotted border-gray-300 rounded-md flex items-center justify-center">
                {bankStatment ? (
                  <img
                    src={bankStatment}
                    alt={`bankStatment`}
                    className="w-full h-full object-cover rounded-md"
                  />
                ) : (
                  <>
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                      onChange={(e) => handleImageUpload(e, "bankStatment")}
                    />
                    <span className="text-gray-400">+</span>
                  </>
                )}
              </div>
            </div> */}

              <div className="relative ">
                <label className="block text-sm font-medium text-gray-700 pb-3">
                  Upload Banner Banner
                </label>
                <div className="relative w-20 h-20 border-2 border-dotted border-gray-300 rounded-md flex items-center justify-center">
                  {banner ? (
                    <img
                      src={banner}
                      alt={`banner`}
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <>
                      <input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        onChange={(e) => handleImageUpload(e, "banner")}
                      />
                      <span className="text-gray-400">+</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between items-center gap-5 my-6">
            <Button
              onClick={() => navigate(-1)}
              text="Back"
              isLoading={loading}
              disable={
                loading               }
              className="bg-red-600 text-white"
            />
            <Button
              onClick={handlecreateChannel}
              text="Next"
              isLoading={loading}
              disable={
               loading || !banner || !thumbnail || !channelName || !channelDescription
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatChannel;
