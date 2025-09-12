import nodemailer from 'nodemailer';
import { keystore } from '../config/firebase';
import admin from "firebase-admin";
import { userLogModel, userModel, WalletInfo } from './interface';
import { getDate } from '../utils';
import moment from 'moment';
export const sendEmail = async(recipeint:string, subject:string, templet:string)=>{
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user:"lovecareandyou@gmail.com",
          pass: keystore.googlePass,
        },
      });
  
      const mailOptions = {
        from: "lovecareandyou@gmail.com",
        to:recipeint,
        subject,
        html:templet,
      };
  
      await transporter.sendMail(mailOptions);
     return true
    } catch (error) {
     return false
    }
}

export const getUserByEmail = async (email: string) => {
    const database = admin.firestore();
    let query = database.collection("users").where("email", "==", email);
    const querySnapshot = await query.get();
    const users: any[] = [];
    querySnapshot.forEach((doc) => {
      const user = { ...doc.data(), id: doc.id };
      users.push(user);
    });
  
    return users[0]as userModel;
  };

  export const getUserByPhoneNumber = async (phone: string) => {
    const database = admin.firestore();
    let query = database.collection("users").where("phone_number", "==", phone);
    const querySnapshot = await query.get();
    const users: any[] = [];
    querySnapshot.forEach((doc) => {
      const user = { ...doc.data(), id: doc.id };
      users.push(user);
    });
    return users[0]as userModel;
  };

  export const getAuthKeyByID = async (code: string) => {
    const database = admin.firestore();
    let query = database.collection("authKey").where("id", "==", code);
    const querySnapshot = await query.get();
    const users: any[] = [];
    querySnapshot.forEach((doc) => {
      const user = { ...doc.data(), id: doc.id };
      users.push(user);
    });
    return users[0];
  };

  export const getUserByID = async(userId:string)=>{
    const database = admin.firestore();
    const version = await database
      .doc(`users/${userId}`)
      .get();
  const user = version.data() as userModel;
  return user
}


export const getUserWalletByID = async(userId:string)=>{
  const database = admin.firestore();
  const version = await database
    .doc(`wallet/${userId}`)
    .get();
const user = version.data() as WalletInfo;
return user
}

export const createUserLog = async (log: userLogModel) => {
    const logActivies = {
      action: log.action,
      action_type: log.action_type,
      process_id: log.process_id,
      changes: log.changes,
      created: getDate(),
      userid: log.userid,
      type: log.type,
    };
  
    await admin.firestore().doc(`log/${logActivies.process_id}`).set(logActivies);
  };

  export const getOTOByUSerID = async (useid: string):Promise<[string, boolean]> => {
    const database = admin.firestore();
    const checkvalidity = database
      .collection("authKey")
      .where("userid", "==", useid);
    const querySnapshotvalidator = await checkvalidity.get();
    const validatore: any[] = [];
    querySnapshotvalidator.forEach((doc) => {
      const user = { ...doc.data(), id: doc.id };
      validatore.push(user);
    });
    if (validatore.length > 1) {
      return ["Duplicated error found, please try again after 24hours", false];
    }
    const checker = validatore[0];
    const expired_timestamp = moment(checker?.expire);
    const now = moment();
    if (checker && expired_timestamp.isBefore(now)) {
      return [`Otp still active`, false];
    }
    return ["success", true];
  };