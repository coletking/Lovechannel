import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategory } from '../Services/getCategory';
import { Category } from '../../Types/userInterface';
import { useAuth } from '../Services/AuthContext';
import LoadingData from './LoadingData';
import BibleVerseModal from './BibleVerseModal';

const SelectionScreen: React.FC = () => {
    const { user } = useAuth();
    const [categories, setCategories] = useState<any[]>([]);
    const history = useNavigate();
    const [loading, setLoading] = useState(false);

    const getPayload = async () => {
        setLoading(true);
        const value = await getCategory();
        setCategories(value?.data);
        setLoading(false);
    };

    useEffect(() => {
        getPayload();
    }, []);


    const handleRoute = (id: string) => {
        history(`/${user?.id}/${id}`);
    };

    return (
        <>
            {loading && <LoadingData />}
            {!loading && (
                <div
                    className="flex flex-col items-center justify-center bg-cover bg-center"
                    style={{ backgroundImage: 'url(/image/01.jpg)' }} // Update the path to your background image
                >
                    <div className="flex flex-col items-center justify-center md:min-h-[80vh] py-6 bg-white bg-opacity-70 w-full">
                        <p className="text-center text-black text-[0.8rem] text-sm mb-5 px-4 max-w-5xl">
                            To help us tailor your experience, please select your favorite category. This will help us recommend content you'll love and ensure you get the most out of our service. It only takes a moment and will make your viewing experience even better. Thank you for joining us!
                        </p>

                        <div className="flex flex-wrap justify-center">
                            {categories.map((category) => (
                                <div
                                    key={category.id}
                                    className=" rounded-lg shadow-lg p-8 flex flex-col items-center justify-center w-64 h-48 m-4 cursor-pointer bg-cover bg-center"
                                    onClick={() => handleRoute(category.id)}
                                    style={{ backgroundImage: 'url(/image/01.png)' }} 
                                >
                                    <div className="bg-gray-300 rounded-full w-16 h-16 mb-4">
                                        <img
                                            src="/image/logo2.png"
                                            alt={category.name}
                                            className="w-full h-full object-cover rounded-full"
                                        />
                                    </div>
                                    <span className="text-white capitalize">{category.name}</span>
                                </div>
                            ))}
                              {/* <div
                                   
                                    className=" rounded-lg shadow-lg p-8 flex flex-col items-center justify-center w-64 h-48 m-4 cursor-pointer bg-cover bg-center"
                                    onClick={() => handleRoute("blog")}
                                    style={{ backgroundImage: 'url(/image/01.png)' }} 
                                >
                                    <div className="bg-gray-300 rounded-full w-16 h-16 mb-4">
                                        <img
                                            src="/image/a4.jpg"
                                            alt=""
                                            className="w-full h-full object-cover rounded-full"
                                        />
                                    </div>
                                    <span className="text-white capitalize">Blog</span>
                                </div> */}
                        </div>
                        <BibleVerseModal />
                    </div>
                   
                </div>
            )}
        </>
    );
};

export default SelectionScreen;
