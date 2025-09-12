import admin from "firebase-admin";
import axios from "axios"
import { rate } from "./interface";
import { keystore } from "../config/firebase";
export const getMonitoryRate = async () => {
  const database = admin.firestore();
  let query = database.collection("monitoryRate");
  const querySnapshot = await query.get();
  const rate: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    rate.push(user);
  });
  return rate[0] as rate;
};

export const getWorldRate = async()=>{
try {
  const response = await axios.get("https://v6.exchangerate-api.com/v6/0bb97b617b5eac6e9ea3c6c8/latest/USD")

  return response.data.conversion_rates
} catch (error:any) {
  console.log(error.message)
}
}

const PAYSTACK_SECRET_KEY = keystore.paystackKey; // Replace with your Paystack secret key

// Paystack Transaction Verification Service
export const verifyTransaction = async (transactionId: string) => {
  try {
    const url = `https://api.paystack.co/transaction/verify/${transactionId}`;
    
    const headers = {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
    };

    // Send request to Paystack to verify transaction
    const response = await axios.get(url, { headers });
    // Check if the verification was successful
    if (response.data.status) {
      return response.data.data;  // Return transaction details
    } else {
      throw new Error('Transaction verification failed');
    }
  } catch (error: any) {
    // console.log(error)
    console.error(`Error verifying transaction with Paystack: ${error.message}`);
    throw new Error(error.response?.data?.message || 'Failed to verify transaction');
  }
};
