import axios from "axios";
import Cookies from "js-cookie";
import { saved_history, userModel } from "../../Types/userInterface";
import { baseURL } from "../../firebase";

export const getloginUser = async (token?: string) => {
  const tokens = token ? token : Cookies.get("valoicprovakdj");
  if (tokens) {
    const response = await axios.get(baseURL + "v1/user/get-user", {
      headers: {
        Authorization: `Bearer ${tokens}`,
        "Content-Type": "application/json",
      },
    });
    const user = response.data.user;

    if (!user) {
      return null;
    }
    if (user && !user.isActive) {
      return null;
    }
    return user as userModel;
  }
  return null;
};

export const logoutUser = () => {
  Cookies.remove("valoicprovakdj");
  Cookies.remove("valoicprovakdj");
  sessionStorage.removeItem("wertyuwertxc");
  sessionStorage.removeItem("ukjytrser");
  getloginUser();
};

export const getCookies = () => {
  const tokens = Cookies.get("valoicprovakdj");
  return tokens;
};

export const getUserById = async (id: string, token?: string) => {
  const tokens = token ? token : Cookies.get("valoicprovakdj");
  if (tokens) {
    const response = await axios.get(baseURL + `v1/user/${id}`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
        "Content-Type": "application/json",
      },
    });

    const user = response.data;

    if (!user) {
      return null;
    }
    return user;
  }
  return null;
};

export const getUserHistoryById = async (id: string, token?: string) => {
  const tokens = token ? token : Cookies.get("valoicprovakdj");
  if (tokens) {
    const response = await axios.get(baseURL + `v1/user/${id}`, {
      headers: {
        Authorization: `Bearer ${tokens}`,
        "Content-Type": "application/json",
      },
    });

    const user = response.data;

    if (!user) {
      return null;
    }

    const data = {
      savedVideo: user.savedVideo,
      history: user.history,
    };

    return data;
  }
  return null;
};
