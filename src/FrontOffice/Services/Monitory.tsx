import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "./getUser";

export const getRate = async() => {
    const apiUrl = `${baseURL}v1/auth/rate`;
    const response = await axios.get(apiUrl,{headers:{
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getCookies()}`
    }});
    return response.data;
  }  