import React, { useState, useEffect } from "react";
import {
  rate,
  VisibilityProps,
  VisibilityValues,
} from "../../Types/userInterface";
import Button from "../../utils/Button";
import { FaExchangeAlt } from "react-icons/fa";
import { getRate } from "../Services/Monitory";

const Visibility: React.FC<VisibilityProps> = ({
  setValues,
  route,
  type,
  handleUpload,
  isloading,
  selectedCategory
}) => {
  const [values, setLocalValues] = useState<VisibilityValues>({
    visibility: "private",
    scheduleDate: "2024-06-22",
    scheduleTime: "12:00",
    isPaidVideo: false,
    loveCoin: "0",
    usd: "0",
  });

  const [conversionRate, setconversionRate] = useState(0);

  const getRateData = async () => {
    const rate = await getRate();
    setconversionRate(rate.user.rate);
  };
  useEffect(() => {
    getRateData();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    const parseValue = (val: string) => (val === "" ? 0 : parseFloat(val));

    if (name === "loveCoin") {
      const usdValue = (parseValue(value) * conversionRate).toFixed(3);
      setLocalValues((prev) => ({
        ...prev,
        loveCoin: value,
        usd: usdValue,
      }));
    } else if (name === "usd") {
      const loveCoinValue = (parseValue(value) / conversionRate).toFixed(2);
      setLocalValues((prev) => ({
        ...prev,
        usd: value,
        loveCoin: loveCoinValue,
      }));
    } else {
      setLocalValues((prev) => ({
        ...prev,
        [name]:
          type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
      }));
    }
  };

  useEffect(() => {
    // Call the parent's setValues function whenever the local values change
    setValues(values);
  }, [values, setValues]);

  const handleSubmit = () => {
    setValues(values);
  };

  const disable = false;

  return (
    <div className="max-w-5xl mx-auto p-2 md:p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Visibility</h2>
      <p className="mb-4">Choose who can see your {type}</p>

      <div className="mb-11 border border-primary p-3 rounded-lg">
        <h3 className="font-semibold mb-2">Save or Publish</h3>
        <div className="flex flex-col space-y-2">
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="visibility"
              value="private"
              checked={values.visibility === "private"}
              onChange={handleChange}
              className="form-radio"
            />
            <span className="ml-2">Private</span>
          </label>
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="visibility"
              value="public"
              checked={values.visibility === "public"}
              onChange={handleChange}
              className="form-radio"
            />
            <span className="ml-2">Public</span>
          </label>
        </div>
      </div>

      <div className="mb-11 border border-primary p-3 rounded-lg">
        <h3 className="font-semibold mb-2">Paid {type}</h3>
        <p className="text-sm mb-2">
          Select to make this content a paid {type}
        </p>
        <div className="flex items-center space-x-4 mb-2">
          <div className="flex-1">
            <label className="block text-[0.7rem] md:text-sm font-medium text-gray-700">
              Love Coin
            </label>
            <div className="mt-1 relative ">
              <input
                type="tel"
                name="loveCoin"
                value={values.loveCoin}
                onChange={handleChange}
                className="form-input block w-full py-2 md:py-3 sm:text-sm border pl-2 border-gray-800 rounded-lg"
                placeholder="0.00"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none ">
                <img
                  src="/image/c.png"
                  alt="love coin"
                  className="w-[1.4rem]"
                />
              </div>
            </div>
          </div>
          <div className="text-[1rem] md:text-[1.4rem]">
            <FaExchangeAlt />
          </div>
          <div className="flex-1 justify-center items-center">
            <label className="block text-[0.7rem] md:text-sm font-medium text-gray-700">
              USD
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <input
                type="tel"
                name="usd"
                value={values.usd}
                onChange={handleChange}
                className="form-input block w-full py-1 md:py-3  md:text-sm border pl-2 border-gray-800 rounded-lg"
                placeholder="0.00"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-gray-500 text-[0.7rem] md:text-sm">
                  USD
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedCategory === "e-market" || parseFloat(values.loveCoin) > 0 && <div className="text-sm">
            <p className="pb-4">
              Please note that the content you wish to upload will attract a fee
              of 30 Lovecoin, which will be debited from your account upon
              admin approval. This charge is in accordance with our terms and
              conditions. Thank you for your understanding.
            </p>
          </div>}
      <label className="inline-flex items-center">
        <input
          type="checkbox"
          name="isPaidVideo"
          checked={values.isPaidVideo}
          onChange={handleChange}
          className="form-checkbox"
        />
        <span className="ml-2 text-[0.7rem] md:text-sm">
          Check to accept our{" "}
          <a href="/" target="_blank" className="text-blue-700">
            terms and condition.
          </a>
        </span>
      </label>
      <div className="flex justify-between items-center gap-5 my-6">
        <Button
          onClick={() => route(-1)}
          text="Back"
          className="bg-red-600 text-white"
        />
        <Button
          onClick={handleUpload}
          text="Upload Content"
          className="bg-primary text-white"
          disable={disable}
          isLoading={isloading}
        />
      </div>
    </div>
  );
};

export default Visibility;
