import React, { useEffect, useState } from "react";

interface DocumentViewerProps {
  documentSrc: string;
  isShowbuton: boolean;
  className?: string; // Made className optional
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({
  documentSrc,
  className,
  isShowbuton,
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (documentSrc.startsWith("blob:")) {
      setBlobUrl(documentSrc);
    } else {
      fetch(documentSrc)
        .then((response) => response.blob())
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          setBlobUrl(url);
        })
        .catch((error) => {
          console.error("Error fetching document:", error);
        });
    }

    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [documentSrc]);

  const handleButtonClick = () => {
    if (blobUrl) {
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = "document.pdf"; // You can change the default download name
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className={`relative w-full h-full ${className}`}>
      <iframe
        src={documentSrc as string}
        className="h-[40vh] w-full"
        style={{ border: "none" }}
      />

      {isShowbuton && (
        <button
          onClick={handleButtonClick}
          className="absolute top-0 right-0 m-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-700"
        >
          Download
        </button>
      )}
    </div>
  );
};

export default DocumentViewer;
