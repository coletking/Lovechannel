import admin from "firebase-admin";
import moment from "moment";
import { getUserByID } from "./user.service";
import {userModel } from "./interface";


export const validatePassword = async (
    code: string,
    userID: string
  ): Promise<[string, boolean]> => {
    const database = admin.firestore();
    if(code ==="null"){
      return ["Verification Skipped", true];
    }
    const version = await database.doc(`authKey/${code}`).get();
    const user = version.data();
    const userValid = await getUserByID(userID)
    if (userValid.isPhoneVerified) {
      return ["Mobile number already verified", false];
    }
    if (!user) {
      return ["parse of invalid auth on serve", false];
    }
  
    if (user.userid !== userID) {
      return ["wrong Code Pass", false];
    }
  
    const expired_timestamp = moment(user?.expire);
    const now = moment();
    if (expired_timestamp.isAfter(now)) {
      await database.collection("authKey").doc(user.id).delete();
      return ["token expired, regenerate another token", false];
    }
    return ["success", true];
  };
  
  export const validateResetPassword = async (
    userId: string
  ): Promise<[string, boolean]> => {
    const database = admin.firestore();
    const version = await database.doc(`authKey/${userId}`).get();
    const user = version.data();
    if (!user) {
      return ["parse of invalid auth on serve", false];
    }
    const expired_timestamp = moment(user?.expire);
    const now = moment();
    if (expired_timestamp.isAfter(now)) {
      await database.collection("authKey").doc(user.id).delete();
      return ["success", true];
    }
    return ["error  Pass still active", false];
  };

  export const validateAccesskey = async (
    code: string,
    userID: string
  ): Promise<[string, boolean]> => {
    const database = admin.firestore();
    const version = await database.doc(`authKey/${code}`).get();
    const user = version.data();
    const userValid = await getUserByID(userID)
    if (userValid.isEmailVerified) {
      return ["Email  already verified", false];
    }
    if (!user) {
      return ["parse of invalid auth on serve", false];
    }
  
    if (user.userid !== userID) {
      return ["wrong Code Pass", false];
    }
  
    const expired_timestamp = moment(user?.expire);
    const now = moment();
    if (expired_timestamp.isAfter(now)) {
      await database.collection("authKey").doc(user.id).delete();
      return ["token expired, regenerate another token", false];
    }

    if(code !== user.id){
      return ["Invalid Otp", false];
    }
    return ["success", true];
  };

  
export const validateUser = async (
  userID: string
): Promise<[string, boolean, userModel]> => {
  const userValid = await getUserByID(userID)
  if (userValid.isPhoneVerified) {
    return ["Mobile number already verified", false, userValid];
  }
  if (!userValid.isActive) {
    return ["Account suspended", false, userValid];
  }

  if (!userValid.isEmailVerified) {
    return ["Incomplete account setup", false, userValid];
  }

  return ["success", true,userValid];
};