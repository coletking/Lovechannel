import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {getSubCategory } from '../Services/getCategory';
import { Category } from '../../Types/userInterface';
import Button from '../../utils/Button';
import LoadingData from './LoadingData';

interface Props {
    category: string
    userid:string
}
const SubCategoryselection = ({category, userid}:Props) => {
    const [loading, setloading] =  useState(false)
    const [categories, setCategories] = useState<Category[]>([]);
    const history = useNavigate();
    const getPayload = async () => {
        setloading(true)
        const value = await getSubCategory(category);
        setCategories(value as unknown as Category[]);
        setloading(false)
    };

    useEffect(() => {
        getPayload();
    }, []);

    const handleRoute = (id: string) => {
        history(`/${userid}/${category}/${id}`);
    };

    return (
        <>
        {loading  && <><LoadingData/></>}
       {!loading && <>
        <div className="flex flex-col items-center justify-center bg-cover bg-center"
                    style={{ backgroundImage: 'url(/image/02.jpg)' }}>
       {/* <Button text='Back' onClick={()=>history(`/`)} className='ml-6 mt-6 mb-20'/> */}
        <div className="flex flex-col items-center justify-center min-h-[90vh] bg-white bg-opacity-70 w-full">
            <p className="text-center text-[0.8rem] text-sm mb-5 px-4 max-w-5xl">
                To help us tailor your experience, please select your favorite category. This will help us recommend {category === "blog" ? "blog":"content"} you'll love and ensure you get the most out of our service. It only takes a moment and will make your viewing experience even better. Thank you for joining us!
            </p>
            <div className="flex flex-wrap justify-center">
    {category !== "blog" && (!categories || categories.length <= 0) && (
        <div className="text-center text-red-600 font-extrabold">No Item found</div>
    )}
    {category !== "blog" && categories && categories.length > 0 && categories.map((category) => (
        <div
            key={category.id}
            className="rounded-lg shadow-lg p-8 flex flex-col items-center justify-center w-64 h-48 m-4 cursor-pointer bg-cover bg-center"
            style={{ backgroundImage: 'url(/image/01.png)' }}
            onClick={() => handleRoute(category.name)}
        >
            <div className="rounded-full w-16 h-16">
                <img src={category.image} alt={category.name} className="w-full h-full object-cover rounded-full" />
            </div>
            <span className="text-white capitalize">{category.name}</span>
        </div>
    ))}
</div>
<div className="flex flex-wrap justify-center">
    {category === "blog" && (!categories || categories.length <= 0) && (
        <div className="text-center text-red-600 font-extrabold">No Item found</div>
    )}
    {category === "blog" && categories && categories.length > 0 && categories.map((category) => (
        <div
            key={category.id}
            className="rounded-lg shadow-lg p-8 flex flex-col items-center bg-[#4f46e573] justify-center w-64 h-48 m-4 cursor-pointer bg-cover bg-center"
        //   /  style={{ backgroundImage: 'url(/image/01.png)' }}
            onClick={() => handleRoute(category.name)}
        >
            {/* <div className="rounded-full w-16 h-16">
                <img src={category.image} alt={category.name} className="w-full h-full object-cover rounded-full" />
            </div> */}
            <span className="text-white capitalize font-extrabold text-[1.5rem]">{category.name}</span>
        </div>
    ))}
</div>


            <div className=" text-center underline text-red-600 font-extrabold"  onClick={()=>history(`/`)}> Back</div>
        </div>
       </div>
       </>
       }
        </>
    );
};

export default SubCategoryselection;
