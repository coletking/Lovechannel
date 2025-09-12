import axios from "axios";
import { baseURL } from "../../firebase";
import { Category } from "../../Types/userInterface";
import { getCookies } from "./getUser";

export const getCategory = async() => {
    const apiUrl = `${baseURL}v1/category`;
    const response = await axios.get(apiUrl);

    return response.data as any;
  }

  export const getSubCategory = async(id:string) => {
    if(id ==="blog"){
      return getBlogSubCategory()
    }
    const apiUrl = `${baseURL}v1/category/sub-category/${id}`;
    const response = await axios.get(apiUrl,{headers:{
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getCookies()}`
    }});
    return response.data.data as Category;
  }

  export const getBlogSubCategory = async() => {
    const apiUrl = `${baseURL}v1/category/blog/sub-category`;
    const response = await axios.get(apiUrl,{headers:{
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getCookies()}`
    }});
    return response.data.data as Category;
  }