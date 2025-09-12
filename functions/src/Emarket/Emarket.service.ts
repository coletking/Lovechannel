
import admin from "firebase-admin";
import { ServiceItem, Transaction } from "../user/interface";

export const getTransactionByiD = async(userId:string)=>{
    const database = admin.firestore();
    const version = await database
      .doc(`transaction/${userId}`)
      .get();
  const user = version.data() as Transaction;
  return user
  }

  
export const getEmarketById = async(userId:string)=>{
  const database = admin.firestore();
  const version = await database
    .doc(`eMarket/${userId}`)
    .get();
const user = version.data() as ServiceItem;
return user
}
  