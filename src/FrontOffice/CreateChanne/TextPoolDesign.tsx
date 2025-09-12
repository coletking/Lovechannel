import React, { useRef, useState } from "react";
import { toast } from "react-toastify";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import Button from "../../utils/Button";
interface Props {
  showEmojiPicker: boolean;
  setShowEmojiPicker: (showEmojiPicker: boolean) => void;
  setTextContent: (textContent: string) => void;
  setisCoverted: (isConverted: boolean) => void;
  setConvertedText: (convertedText: string) => void;
  textContent: string;
}
const TextUploader = ({
  showEmojiPicker,
  setShowEmojiPicker,
  setTextContent,
  textContent,
  setisCoverted,
  setConvertedText,
}: Props) => {
  const [backgroundColor, setBackgroundColor] = useState("gray");
  const [fontType, setFontType] = useState("Arial");
  const [TextColor, setTextColor] = useState("white");
  const [isDisable, setDisable] =  useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setDisable(false)
    if (text.length <= 100) {
      setTextContent(text);
    } else {
      toast.error("Text content cannot exceed 50 characters.");
    }
  };

  const handleEmojiSelect = (emoji: any) => {
    setTextContent(textContent + emoji.native);
    setShowEmojiPicker(false);
  };
  // Wrap text function to handle multiline
  function wrapText(
    context: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number
  ) {
    const words = text.split(" ");
    let line = "";

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = context.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        context.fillText(line, x, y);
        line = words[n] + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    context.fillText(line, x, y);
  }

  const handleImageSave = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Set canvas size
      canvas.width = 500; // Adjust as needed
      canvas.height = 300; // Adjust as needed

      // Apply styles
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `30px ${fontType}`;
      ctx.fillStyle = TextColor;
      ctx.textAlign = "center";

      const maxWidth = canvas.width - 40; // Adjust text wrapping
      const lineHeight = 40; // Adjust line height
      wrapText(
        ctx,
        textContent,
        canvas.width / 2,
        canvas.height / 2,
        maxWidth,
        lineHeight
      );
      const base64Image = canvas.toDataURL("image/png");
      setConvertedText(base64Image);
      setisCoverted(true);
      setDisable(true)
    }
  };
  return (
    <div className="">
      <textarea
        value={textContent}
        onChange={handleTextChange}
        style={{
          backgroundColor,
          fontFamily: fontType,
          color: TextColor,
          textAlign: "center",
          paddingTop: "calc(25% - 0.5em)", // Adjust for vertical centering
          paddingBottom: "calc(25% - 0.5em)",
          paddingLeft: "calc(25% - 0.5em)",
          paddingRight: "calc(25% - 0.5em)",
        }}
        placeholder="Type your text here (max 100 characters)"
        className="w-full text-center flex justify-center text-[2rem] md:text-[4rem] capitalize items-center p-2 border-none rounded  resize-none"
      />
      {showEmojiPicker && (
        <Picker
          data={data}
          onEmojiSelect={handleEmojiSelect}
          style={{ position: "absolute", zIndex: 10 }}
        />
      )}
      <div className="relative flex justify-start gap-5 items-center flex-wrap p-3 bg-slate-200 mb-6">
        <div className="mt-2">
          <label>
            Font Type: <br />
            <select
              value={fontType}
              onChange={(e) => setFontType(e.target.value)}
              className=" p-2 border rounded"
            >
              <option value="Arial">Arial</option>
              <option value="Verdana">Verdana</option>
              <option value="Times New Roman">Times New Roman</option>
              {/* Add more font types as needed */}
            </select>
          </label>
        </div>
        <div className="mt-2">
          <label>
            Background Color: <br />
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="ml-2"
            />
          </label>
        </div>
        <div className="mt-2">
          <label>
            Text Color: <br />
            <input
              type="color"
              value={TextColor}
              onChange={(e) => setTextColor(e.target.value)}
              className="ml-2"
            />
          </label>
        </div>

        <div className="mt-2">
          <button
            onClick={() => setShowEmojiPicker(true)}
            className="p-2 border rounded"
          >
            😊
          </button>
          <div className="mt-2 absolute right-2 top-0">
            <Button disable={isDisable} onClick={handleImageSave} text={isDisable ? "Saved" : "Save"} className={`bg-${backgroundColor} text${TextColor}]`} />
          </div>
        </div>
      </div>
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default TextUploader;
