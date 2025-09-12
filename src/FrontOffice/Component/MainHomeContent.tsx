import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {getSubCategory } from '../Services/getCategory';
import { Category } from '../../Types/userInterface';

interface Props {
    category: string
    userid:string
}
const MainHomeContent = ({category, userid}:Props) => {

    const [categories, setCategories] = useState<Category[]>([]);
    const history = useNavigate();
    const getPayload = async () => {
        const value = await getSubCategory(category);
        setCategories(value as unknown as Category[]);
    };

    useEffect(() => {
        getPayload();
    }, []);

    const handleRoute = (id: string) => {
        history(`/${userid}/${id}`);
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <p className="text-center text-[0.8rem] text-sm mb-5 px-4 max-w-5xl">
                To help us tailor your experience, please select your favorite category. This will help us recommend content you'll love and ensure you get the most out of our service. It only takes a moment and will make your viewing experience even better. Thank you for joining us!
            </p>
            <div className="flex flex-wrap justify-center">
                {categories.map((category) => (
                    <div
                        key={category.id}
                        className="bg-purple-500 rounded-lg shadow-lg p-8 flex flex-col items-center justify-center w-64 h-48 m-4 cursor-pointer"
                        onClick={() => handleRoute(category.id)}
                    >
                        <div className="bg-gray-300 rounded-full w-16 h-16 mb-4">
                            <img src={category.image} alt={category.name} className="w-full h-full object-cover rounded-full" />
                        </div>
                        <span className="text-white capitalize">{category.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MainHomeContent;
