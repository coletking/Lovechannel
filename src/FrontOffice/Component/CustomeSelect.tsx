import React, { useState, useEffect, useRef } from 'react';
import { FaChevronDown, FaChevronUp } from 'react-icons/fa';

interface Category {
  name: string;
}

interface CustomSelectProps {
  options: any[];
  selectedCategory: string;
  handleCategorySelect: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ options, selectedCategory, handleCategorySelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<string | undefined>(selectedCategory);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (category: string) => {
    setSelected(category);
    setIsOpen(false);
    handleCategorySelect({ target: { value: category } } as React.ChangeEvent<HTMLSelectElement>);
  };

  return (
    <div ref={dropdownRef} className="relative w-full mt-2">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between border border-black text-black p-2 rounded-md cursor-pointer"
      >
        {selected || 'Select option'}
        {isOpen ? <FaChevronUp className="ml-2" /> : <FaChevronDown className="ml-2" />}
      </div>
      {isOpen && (
        <div className="absolute z-20 w-full text-black bg-white rounded-md shadow-lg">
          {options.map((item, id) => (
            <div
              key={id}
              onClick={() => handleSelect(item.name)}
              className="text-black text-[1rem] capitalize p-2 hover:bg-primary hover:text-white rounded-lg cursor-pointer"
            >
              {item.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
