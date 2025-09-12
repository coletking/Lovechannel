import React from "react";

interface CommentsSettingsProps {
  disableComments: boolean;
  handleDisableCommentsChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const CommentsSettings: React.FC<CommentsSettingsProps> = ({
  disableComments,
  handleDisableCommentsChange,
}) => {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700">Comments</label>
      <div className="flex items-center mt-1">
        <input
          type="checkbox"
          checked={disableComments}
          onChange={handleDisableCommentsChange}
          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
        />
        <label className="ml-2 text-sm text-gray-700">Disable Comments</label>
      </div>
    </div>
  );
};

export default CommentsSettings;
