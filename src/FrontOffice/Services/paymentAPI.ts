import axios from 'axios';
import { baseURL } from '../../firebase';
import { getCookies } from '../Services/getUser';

export interface PaymentRequest {
  senderId: string;
  receiverId?: string;
  coinAmount: number;
    usd: number;
    nairaValue: number;
  contentId: string;
  contentTitle: string;
  type: 'download' | 'gift';
}

export interface PaymentResponse {
  status: boolean;
  message: string;
  senderWallet?: any;
  receiverWallet?: any;
  downloadUrl:string
}

// API function for download payment
export const processPayment = async (payload: PaymentRequest): Promise<PaymentResponse> => {

  try {
      const response = await axios.post(
        `${baseURL}v1/auth/download/payment`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
    return response.data;
    
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Payment failed');
  }
};


// API function for download payment
export const processEmarketPayment = async (payload: PaymentRequest): Promise<PaymentResponse> => {
    
  try {
      const response = await axios.post(
        `${baseURL}v1/auth/emarket/payment`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
    return response.data;
    
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Payment failed');
  }
}



// API function for gift payment
export const processGiftPayment = async (payload: PaymentRequest): Promise<PaymentResponse> => {
  try {
    const response = await axios.post(
      `${baseURL}v1/payment/gift`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${getCookies()}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Gift transfer failed');
  }
};


// Function to trigger download after successful payment
export const triggerDownload = (url: string, filename?: string): void => {
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename || '');
  document.body.appendChild(link);
  link.click();
  link.remove();
};