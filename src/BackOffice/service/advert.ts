// Add these functions to your existing services file (e.g., channel.ts)

import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../../FrontOffice/Services/getUser";

// Interface for advert data
export interface AdvertData {
  id: string;
  title: string;
  description: string;
  advertCategory: string;
  content: string[];
  fileType: "image" | "video";
  customer: string;
  days: number;
  startDate: string;
  endDate: string;
  status: "In-Review" | "Approved" | "Declined";
  isClosed: boolean;
  loveCoin: number;
  nairaAmount: number;
  usd_amount: number;
  user_id: string;
  provider: string;
  type: string;
  created: any;
}

// Get all adverts with pagination and filters
export const getAdvertList = async (
  page: number = 1,
  filter?: string,
  userId?: string,
  date?: string
): Promise<{
  contents: AdvertData[];
  hasMore: boolean;
}> => {
  try {
    let url = `${baseURL}v1/admin/advert?page=${page}`;
    console.log(url)
    if (filter) {
      url += `&filter=${encodeURIComponent(filter)}`;
    }
    
    if (userId) {
      url += `&userId=${encodeURIComponent(userId)}`;
    }
    
    if (date) {
      url += `&date=${encodeURIComponent(date)}`;
    }

    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });

    return {
      contents: response.data.contents || [],
      hasMore: response.data.hasMore || false,
    };
  } catch (error: any) {
    console.error("Error fetching adverts:", error);
    throw new Error(error.response?.data?.error || "Failed to fetch adverts");
  }
};

// Get single advert by ID
export const getAdvertByID = async (id: string): Promise<AdvertData> => {
  try {
    const response = await axios.get(`${baseURL}v1/admin/advert/${id}`, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });

    if (!response.data.status) {
      throw new Error(response.data.error || "Failed to fetch advert");
    }

    return response.data.advert;
  } catch (error: any) {
    console.error("Error fetching advert by ID:", error);
    throw new Error(error.response?.data?.error || "Failed to fetch advert");
  }
};

// Approve advert
export const approveAdvert = async (id: string): Promise<string> => {
  try {
    const response = await axios.post(
      `${baseURL}v1/admin/advert/${id}/approve`,
      {},
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }
    );

    if (!response.data.status) {
      throw new Error(response.data.error || "Failed to approve advert");
    }

    return response.data.message;
  } catch (error: any) {
    console.error("Error approving advert:", error);
    throw new Error(error.response?.data?.error || "Failed to approve advert");
  }
};

// Decline advert
export const declineAdvert = async (
  id: string,
  reason: string
): Promise<string> => {
  try {
    const response = await axios.post(
      `${baseURL}v1/admin/advert/${id}/decline`,
      { reason },
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }
    );

    if (!response.data.status) {
      throw new Error(response.data.error || "Failed to decline advert");
    }

    return response.data.message;
  } catch (error: any) {
    console.error("Error declining advert:", error);
    throw new Error(error.response?.data?.error || "Failed to decline advert");
  }
};

// Get advert statistics (optional - for dashboard)
export const getAdvertStats = async (): Promise<{
  total: number;
  inReview: number;
  approved: number;
  declined: number;
  active: number;
  closed: number;
}> => {
  try {
    const response = await axios.get(`${baseURL}v1/admin/advert/stats`, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });

    return response.data.stats;
  } catch (error: any) {
    console.error("Error fetching advert stats:", error);
    return {
      total: 0,
      inReview: 0,
      approved: 0,
      declined: 0,
      active: 0,
      closed: 0,
    };
  }
};