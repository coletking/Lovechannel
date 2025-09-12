import React, { useState, useEffect } from "react";
import { contentuploadResponse } from "../../Types/userInterface";
import Button from "../../utils/Button";
const UploadContentResponse: React.FC<contentuploadResponse> = ({
  responseMessage,
  responseStatus,
  handleRoute,
  type,
}) => {
  const disable = false;

  return (
    <div className="max-w-5xl mx-auto p-2 md:p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-center items-center flex-col">
        <div className="">
          {responseStatus ? "Nicely Done" : "Woops!! Error"}
        </div>
        <div className="">
          {responseStatus && <img src="/image/e1.png" alt="" className="h-[50vh]" /> }
         {!responseStatus && <img src="/image/e.png" alt="" className="h-[50vh]" />}
        </div>
        <div className="" style={responseStatus ? {color:"green"} :{color: "red"}}>
          {responseMessage ? responseMessage :"Internal server error"}
        </div>
       <div className="">
        <Button onClick={handleRoute} text="Back to my channel"/>
       </div>
      </div>
    </div>
  );
};

export default UploadContentResponse;
