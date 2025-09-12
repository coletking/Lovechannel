import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BibleVerseModal: React.FC = () => {
  const [verseText, setVerseText] = useState<string>('');
  const [verseReference, setVerseReference] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(true);

  useEffect(() => {
    fetchRandomVerse();
  }, []);

  const fetchRandomVerse = async () => {
    try {
      const response = await axios.get('https://labs.bible.org/api/?passage=random&type=json');
      const verseData = response.data[0];
      const { bookname, chapter, verse, text } = verseData;
      setVerseReference(`${bookname} ${chapter}:${verse}`);
      setVerseText(text);
    } catch (error) {
      console.error('Error fetching the verse:', error);
    }
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  return (
    <>
      {isOpen && (
        <div className="  bg-white border shadow-lg rounded-lg max-w-lg mx-2">
          <div
            className="flex flex-col items-center p-4 rounded-lg bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 animate-bgMotion"
            style={{
              backgroundImage: "url('/image/o.png')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              objectFit:"contain",
              backgroundRepeat:"no-repeat"
            }}
          >
            <p className="text-center text-lg font-bold text-white drop-shadow-lg">
              {verseReference}
            </p>
            <p className="text-center text-sm font-semibold mt-2 text-white drop-shadow-lg">
              {verseText}
            </p>
            <button
              className="self-end mt-4 text-red-500 hover:text-red-700"
              onClick={closeModal}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default BibleVerseModal;
