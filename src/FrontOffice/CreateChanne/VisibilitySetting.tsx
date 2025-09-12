import React from "react";

interface VisibilitySettingsProps {
  visibility: "private" | "public";
  handleVisibilityChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const VisibilitySettings: React.FC<VisibilitySettingsProps> = ({ visibility, handleVisibilityChange }) => {
  return (
    <div className="border border-black px-4 rounded-lg pb-4 my-4">
      <h3 className="text-lg font-medium mb-2">Visibility</h3>
      <div className="mb-4">
        <label className="block">
          <input
            type="radio"
            name="visibility"
            value="private"
            checked={visibility === "private"}
            onChange={handleVisibilityChange}
            className="mr-2"
          />
          Private
        </label>
        <label className="block">
          <input
            type="radio"
            name="visibility"
            value="public"
            checked={visibility === "public"}
            onChange={handleVisibilityChange}
            className="mr-2"
          />
          Public
        </label>
      </div>
    </div>
  );
};

export default VisibilitySettings;
