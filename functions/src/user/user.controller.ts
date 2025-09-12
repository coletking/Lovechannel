import { Request, Response } from "express";
import admin from "firebase-admin";
import { getDate, getFirebaseId, getRandomString } from "../utils";
import {
  createUserLog,
  getAuthKeyByID,
  getUserByEmail,
  getUserByID,
  getUserByPhoneNumber,
  sendEmail,
} from "./user.service";
import {
  validateAccesskey,
  validatePassword,
  validateResetPassword,
} from "./user.validator";
import { keystore } from "../config/firebase";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserPayload } from "../types/express";
import moment from "moment";
import { getMonitoryRate } from "../auth/auth.service";
export const createAdmin = async (req: Request, res: Response) => {
  const data = req.body.data;
  const id = await getFirebaseId();

  const emailexsist = await getUserByEmail(data.email);
  const phoneExsit = await getUserByPhoneNumber(data.phone_number);
  const Pass = getRandomString(10, "QWERTYUIOASDFHJKLZXCVBNMP1234567890");

  if (phoneExsit) {
    res.json({
      message: "Phone number exsist",
      status: "error",
    });
    return;
  }

  if (emailexsist) {
    res.json({
      message: "email already exsist",
      status: "error",
    });
    return;
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const getID = await getFirebaseId();

  try {
    // const userRecord = await admin.auth().createUser({
    //   email: data.email,
    //   emailVerified: true,
    //   password: data.password,
    // });

    const payload = {
      first_name: data.first_name,
      last_name: data.last_name,
      phone_number: data.phone_number,
      email: data.email,
      accountType: "super_admin",
      isActive: data.isActive,
      id: getID,
      permission: data.permission,
      image: data.image,
      reference_link: `/id/user-refer-r/${getID}`,
      isEmailSent: data.isEmailSent,
      isEmailVerified: data.isEmailVerified,
      created: getDate(),
      isReferredby: getID,
      businessCert: data.businessCert,
      merdcert: data.merdcert,
      addressEvident: data.addressEvident,
      identityEvident: data.identityEvident,
      dob: new Date(data.dob).getDate(),
      country: data.country,
      state: data.state,
      password: hashedPassword,
      hasnotification: true,
      istagSelected: true,
    };

    const userWallet = {
      bonus: 0,
      AccountNumber: "",
      AccountName: "",
      bank: "",
      created: getDate(),
      id: getID,
      wallet: 0,
      PendingBalance: 0,
    };

    const logActivies = {
      action: `${data.first_name} ${data.last_name} created as admin`,
      action_type: "user",
      process_id: id,
      changes: "new user created",
      created: getDate(),
      userid: getID,
      type: "user",
    };

    const promises = [
      // admin.auth().setCustomUserClaims(userRecord.uid, {
      //   isAdmin: true,
      // }),
      admin.firestore().doc(`users/${payload.id}`).set(payload),
      admin.firestore().doc(`wallet/${userWallet.id}`).set(userWallet),
      admin.firestore().doc(`log/${logActivies.process_id}`).set(logActivies),
    ];

    await Promise.all(promises);
    const currentDate = new Date();
    const authcode = {
      userid: getID,
      password: Pass,
      email: data.email,
      expire: new Date(currentDate.getTime() + 24 * 60 * 60 * 1000),
      isUse: false,
    };
    await admin.firestore().doc(`authKey/${authcode.userid}`).set(authcode);
    const subject = "Admin account created";
    const recipeint = data.email;
    const templet = `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Love Channel</title>
    </head>
    <body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
      <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
        <!-- Email Header -->
        <div style="padding: 24px 32px 0 32px; text-align: center; background-color: #ffffff;">
          <a href="https://Love Channel.com">
            <img src="https://i.ibb.co/PmZ3yS5/image1.png" alt="love Channel Logo" style="width: 50px; height: auto; border: none;">
          </a>
        </div>
        <!-- End Email Header -->
    
        <!-- Email Content -->
        <div style="padding:  32px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td>
                <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Hello ${payload.first_name} ${payload.last_name},</p>
                <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Welcome to Love Channel! We are thrilled to have you on board.</p>
                <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">At Love Channel, we are committed to providing you with the best experience possible</p>
              </td>
            </tr>
            <tr>
              <td>
                <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you did not create an account with Love Channel, please ignore this email or contact our support team.</p>
                <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Best regards,<br />The Love Channel Team</p>
              </td>
            </tr>
          </table>
        </div>
        <!-- End Email Content -->
    
        <!-- Email Footer -->
        <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="width: 100%; text-align: center;">
                <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
              </td>
            </tr>
            <tr>
              <td style="width: 100%; text-align: center;">
                <table style="margin: 0 auto;">
                  <tr>
                    <td style="padding: 0 5px;">
                      <a href="#"><img src="https://i.ibb.co/gvTQPqG/skill-icons-instagram.png" alt="Instagram" style="width: 20px; height: 20px; border: none;"></a>
                    </td>
                    <td style="padding: 0 5px;">
                      <a href="#"><img src="https://i.ibb.co/BqdDc4M/logos-facebook.png" alt="Facebook" style="width: 20px; height: 20px; border: none;"></a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </div>
        <!-- End Email Footer -->
      </div>
    </body>
    </html>
    `;
    await sendEmail(recipeint, subject, templet);
    return res.json({
      message: "Admin Account Created Successfully",
      payload: {
        user: payload.first_name,
        userid: payload.id,
      },
      status: "success",
    });
  } catch (error: any) {
    return res.json({
      message: error.message,
      payload: [],
      status: "error",
    });
  }
};

export const getUsers = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 1000;
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.filter
    ? req.query.filter.toString().toLowerCase()
    : null;

  try {
    let query = database
      .collection("users")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (filter) {
      query = query
        .where("first_name", "==", filter)
        .where("last_name", "==", filter)
        .where("email", "==", filter)
        .where("phone_number", "==", filter);
    }

    const querySnapshot = await query.get();

    const users: any[] = [];
    querySnapshot.forEach((doc) => {
      const user = { ...doc.data(), id: doc.id };
      users.push(user);
    });

    return res.json({ users, hasMore: users.length === limit });
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getUser = async (req: Request, res: Response) => {
  const user = req.user as UserPayload;

  if (!user) {
    return res.json({ message: "Unauthorized" });
  }

  try {
    // Fetch user data from Firestore or your database
    const userDoc = await admin.firestore().doc(`users/${user.id}`).get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    const userData = userDoc.data();

    return res.json({
      message: "User data retrieved successfully",
      user: userData,
      status: true,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: "Failed to retrieve user data",
      error: error.message,
      status: false,
    });
  }
};

export const getUserById = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const userId = req.params.id; // Assuming id is passed as a route parameter

  try {
    const userDoc = await database.collection("users").doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    // Fetch user data
    const userData = { ...userDoc.data(), id: userDoc.id };

    // Fetch subcollection data (history and savedVideo)
    const historySnapshot = await database
      .collection("users")
      .doc(userId)
      .collection("history")
      .get();
    const savedVideoSnapshot = await database
      .collection("users")
      .doc(userId)
      .collection("SavedVideo")
      .get();

    // Extract the subcollection data
    const history = historySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    const savedVideo = savedVideoSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Return user data along with subcollection data
    return res.json({
      userData,
      history,
      savedVideo,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


export const getUserWalletByID = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const userId = req.params.id; // Assuming id is passed as a route parameter

  try {
    const userDoc = await database.collection("wallet").doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    const userData = { ...userDoc.data(), id: userDoc.id };

    return res.json(userData);
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getUsersWallet = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 1000;
  const page = parseInt(req.query.page as string, 10) || 1;

  try {
    let query = database
      .collection("wallet")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    const querySnapshot = await query.get();

    const users: any[] = [];
    querySnapshot.forEach((doc) => {
      const user = { ...doc.data(), id: doc.id };
      users.push(user);
    });

    return res.json({ users, hasMore: users.length === limit });
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getUsersLogs = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 1000;
  const page = req.body.page;
  const id = req.body.id;
  try {
    let query = database
      .collection("log")
      .orderBy("created", "desc")
      .where("userid", "==", id)
      .limit(limit)
      .offset((page - 1) * limit);
    const querySnapshot = await query.get();

    const users: any[] = [];
    querySnapshot.forEach((doc) => {
      const user = { ...doc.data(), id: doc.id };
      users.push(user);
    });
    return res.json({ users, hasMore: users.length === limit });
  } catch (error) {
    console.error("Error fetching users:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const createStaffAdmin = async (req: Request, res: Response) => {
  const data = req.body.data;
  const id = await getFirebaseId();
  const emailexsist = await getUserByEmail(data.email);
  const phoneExsit = await getUserByPhoneNumber(data.phone_number);

  const Pass = getRandomString(10, "QWERTYUIOASDFHJKLZXCVBNMP1234567890");

  if (phoneExsit) {
    res.json({
      message: "Phone number exsist",
      status: "error",
    });
    return;
  }

  if (emailexsist) {
    res.json({
      message: "email already exsist",
      status: "error",
    });
    return;
  }

  try {
    // const userRecord = await admin.auth().createUser({
    //   email: data.email,
    //   emailVerified: true,
    //   password: Pass,
    // });

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const getID = await getFirebaseId();

    const payload = {
      first_name: data.first_name,
      last_name: data.last_name,
      phone_number: data.phone_number,
      email: data.email,
      accountType: "admin",
      isActive: data.isActive,
      id: getID,
      permission: data.permission,
      image: data.image,
      reference_link: `/id/user-refer-r/${getID}`,
      isEmailSent: data.isEmailSent,
      isEmailVerified: data.isEmailVerified,
      created: getDate(),
      isReferredby: getID,
      businessCert: data.businessCert,
      merdcert: data.merdcert,
      addressEvident: data.addressEvident,
      identityEvident: data.identityEvident,
      dob: new Date(data.dob).getDate(),
      country: data.country,
      state: data.state,
      hasnotification: true,
      password: hashedPassword,
      istagSelected: true,
    };

    const userWallet = {
      bonus: 0,
      AccountNumber: "",
      AccountName: "",
      bank: "",
      created: getDate(),
      id: getID,
      wallet: 0,
      PendingBalance: 0,
    };

    const logActivies = {
      action: `${data.first_name} ${data.last_name} created as admin`,
      action_type: "user",
      process_id: id,
      changes: "new user created",
      created: getDate(),
      userid: getID,
      type: "user",
    };

    const promises = [
      // admin.auth().setCustomUserClaims(userRecord.uid, {
      //   isAdmin: true,
      // }),
      admin.firestore().doc(`users/${payload.id}`).set(payload),
      admin.firestore().doc(`wallet/${userWallet.id}`).set(userWallet),
      admin.firestore().doc(`log/${logActivies.process_id}`).set(logActivies),
    ];

    await Promise.all(promises);

    const currentDate = new Date();
    const authcode = {
      userid: getID,
      password: Pass,
      email: data.email,
      id: Pass,
      expire: new Date(currentDate.getTime() + 24 * 60 * 60 * 1000),
      isUse: false,
    };
    await admin.firestore().doc(`authKey/${authcode.userid}`).set(authcode);
    const subject = "Admin Account Setup";
    const recipeint = data.email;
    const templet = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Love Channel Admin Panel</title>
</head>
<body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
    <!-- Email Header -->
    <div style="padding: 24px 32px 0 32px; text-align: center; background-color: #ffffff;">
      <a href=${keystore.LoveChannelBaseURL}>
        <img src="https://i.ibb.co/PmZ3yS5/image1.png" alt="Love Channel Logo" style="width: 50px; height: auto; border: none;">
      </a>
    </div>
    <!-- End Email Header -->

    <!-- Email Content -->
    <div style="padding: 32px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Hello ${payload.first_name} ${payload.last_name},</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Welcome to the Love Channel Admin Panel!</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">You have been granted admin access by the Super Admin. To get started, please log in using the default password provided below, and then change your password immediately.</p>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding: 20px 0;">
            <p style="font-weight: bold;">Default Password: <span style="background-color: #f6f6f5; padding: 5px 10px; border-radius: 3px;">${Pass}</span></p>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding: 20px 0;">
            <a href=${keystore.LoveChannelBaseURL}/login style="display: inline-block; background-color: #64d068; color: #ffffff; padding: 16px 67px; border-radius: 5px; text-decoration: none; font-weight: 600;">Login to Admin Panel</a>
          </td>
        </tr>
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you have any questions or need assistance, please do not hesitate to contact our support team.</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Best regards,<br />The Love Channel Team</p>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Content -->

    <!-- Email Footer -->
    <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 100%; text-align: center;">
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
          </td>
        </tr>
        <tr>
          <td style="width: 100%; text-align: center;">
            <table style="margin: 0 auto;">
              <tr>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/gvTQPqG/skill-icons-instagram.png" alt="Instagram" style="width: 20px; height: 20px; border: none;"></a>
                </td>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/BqdDc4M/logos-facebook.png" alt="Facebook" style="width: 20px; height: 20px; border: none;"></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Footer -->
  </div>
</body>
</html>
`;
    await sendEmail(recipeint, subject, templet);

    return res.json({
      message: "Admin Account Created Successfully",
      payload: {
        user: payload.first_name,
        userid: payload.id,
      },
      status: "success",
    });
  } catch (error: any) {
    return res.json({
      message: error.message,
      payload: [],
      status: "error",
    });
  }
};

export const verifyAdminAccount = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { email, oldpassword, password, userID } = req.body;
  if (!email || !oldpassword || !password) {
    return res.json({
      status: false,
      message: "invalid-argument : " + "missing required pass",
    });
  }
  const [validate, status] = await validatePassword(oldpassword, userID);
  if (!status) {
    return res.json({
      message: validate,
      status: "error",
    });
  }
  try {
    const userCredential = await admin.auth().getUserByEmail(email);
    await admin.auth().updateUser(userCredential.uid, {
      password: password,
    });

    await database.collection("users").doc(userID).update({
      allowToAdmin: true,
    });
    await database.collection("authKey").doc(oldpassword).delete();
    return res
      .status(200)
      .json({ status: true, message: "Password changed successfully" });
  } catch (error: any) {
    console.error("Error changing password:", error);
    return res.status(500).json({ status: false, error: error.message });
  }
};

export const ResendAdminVerifcationEmail = async (
  req: Request,
  res: Response
) => {
  const data = req.body;

  const { email, oldpassword, password } = req.body;
  if (!email || !oldpassword || !password) {
    res.json(
      "invalid-argument : " + "Email, oldPassword, and newPassword are required"
    );
  }
  const Pass = getRandomString(10, "QWERTYUIOASDFHJKLZXCVBNMP1234567890");
  const [validate, status] = await validateResetPassword(oldpassword);
  if (!status) {
    res.json({
      message: validate,
      status: "error",
    });
    return;
  }
  try {
    const currentDate = new Date();
    const authcode = {
      userid: Pass,
      password: Pass,
      email: data.email,
      expire: new Date(currentDate.getTime() + 24 * 60 * 60 * 1000),
      isUse: false,
    };
    await admin.firestore().doc(`authKey/${authcode.userid}`).set(authcode);
    const subject = "Admin Account Setup";
    const recipeint = data.email;
    const templet = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Love Channel Admin Panel</title>
</head>
<body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
    <!-- Email Header -->
    <div style="padding: 24px 32px 0 32px; text-align: center; background-color: #ffffff;">
      <a href=${keystore.LoveChannelBaseURL}>
        <img src="https://i.ibb.co/PmZ3yS5/image1.png" alt="Love Channel Logo" style="width: 50px; height: auto; border: none;">
      </a>
    </div>
    <!-- End Email Header -->

    <!-- Email Content -->
    <div style="padding: 32px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Hello,</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Welcome to the Love Channel Admin Panel!</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">You have been granted admin access by the Super Admin. To get started, please log in using the default password provided below, and then change your password immediately.</p>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding: 20px 0;">
            <p style="font-weight: bold;">Default Password: <span style="background-color: #f6f6f5; padding: 5px 10px; border-radius: 3px;">${Pass}</span></p>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding: 20px 0;">
            <a href="https://lovechannel.com/admin-login" style="display: inline-block; background-color: #64d068; color: #ffffff; padding: 16px 67px; border-radius: 5px; text-decoration: none; font-weight: 600;">Login to Admin Panel</a>
          </td>
        </tr>
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you have any questions or need assistance, please do not hesitate to contact our support team.</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Best regards,<br />The Love Channel Team</p>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Content -->

    <!-- Email Footer -->
    <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 100%; text-align: center;">
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
          </td>
        </tr>
        <tr>
          <td style="width: 100%; text-align: center;">
            <table style="margin: 0 auto;">
              <tr>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/gvTQPqG/skill-icons-instagram.png" alt="Instagram" style="width: 20px; height: 20px; border: none;"></a>
                </td>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/BqdDc4M/logos-facebook.png" alt="Facebook" style="width: 20px; height: 20px; border: none;"></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Footer -->
  </div>
</body>
</html>
`;
    await sendEmail(recipeint, subject, templet);
    return res.json({
      message: "email Send successfully",
      status: "success",
    });
  } catch (error: any) {
    return res.json({
      message: error.message,
      payload: [],
      status: "error",
    });
  }
};

export const createNewUserRegistrtaion = async (
  req: Request,
  res: Response
) => {
  const data = req.body;

  const id = await getFirebaseId();
  const emailexsist = await getUserByEmail(data.email);
  const phoneExsit = await getUserByPhoneNumber(data.phone_number);
  if (phoneExsit) {
    res.json({
      message: "Phone number exsist",
      status: false,
    });
    return;
  }

  if (emailexsist) {
    res.json({
      message: "email already exsist",
      status: false,
    });
    return;
  }

  if (data.age < 10) {
    res.json({
      message:
        "Age restriction error, read our teams and condition for more information or contact support for assistance",
      status: false,
    });
    return;
  }
  try {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const getID = await getFirebaseId();
    const payload = {
      first_name: data.first_name,
      last_name: data.last_name,
      phone_number: data.phone_number,
      email: data.email,
      accountType: data.accountType,
      isActive: data.isActive,
      id: getID,
      permission: data.permission,
      image: data.image,
      reference_link: `/id/user-refer-r/${getID}`,
      isEmailSent: data.isEmailSent,
      isEmailVerified: data.isEmailVerified,
      created: getDate(),
      isReferredby: getID,
      businessCert: data.businessCert,
      merdcert: data.merdcert,
      addressEvident: data.addressEvident,
      identityEvident: data.identityEvident,
      dob: data.dob,
      age: data.age,
      hasnotification: true,
      country: data.country,
      state: data.state,
      password: hashedPassword,
      istagSelected: false,
    };

    const userWallet = {
      bonus: 0,
      created: getDate(),
      id: getID,
      wallet: 0,
      PendingBalance: 0,
      commision: 0,
      coin:0,
      usd:0
    };

    const logActivies = {
      action: `${data.first_name} ${data.last_name} created as user`,
      action_type: "user",
      process_id: id,
      changes: "new user created",
      created: getDate(),
      userid: getID,
      type: "user",
    };

    const promises = [
      // admin.auth().setCustomUserClaims(userRecord.uid, {
      //   isUser: true,
      // }),
      admin.firestore().doc(`users/${payload.id}`).set(payload),
      admin.firestore().doc(`wallet/${userWallet.id}`).set(userWallet),
      admin.firestore().doc(`log/${logActivies.process_id}`).set(logActivies),
    ];

    await Promise.all(promises);
    const currentDate = new Date();
    const pass = getRandomString(5, "1234567890");
    const authcode = {
      userid: getID,
      password: pass,
      email: data.email,
      id: pass,
      expire: new Date(currentDate.getTime() + 30 * 60 * 1000),
      isUse: false,
    };
    await admin.firestore().doc(`authKey/${authcode.password}`).set(authcode);
    const quote = {
      userid: getID,
      email: data.email,
      id: getID,
      expire: new Date(currentDate.getTime() + 30 * 60 * 1000),
      type: "verifyPassord",
    };

    
    
    await admin.firestore().doc(`resetCodeChecker/${quote.id}`).set(authcode);
    const subject = `New Account Creation | Verification Required (OTP)`;
    const recipeint = data.email;
    const templet = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Love Channel</title>
</head>
<body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
    <!-- Email Header -->
    <div style="padding: 24px 32px 0 32px; text-align: center; background-color: #ffffff;">
      <a href=${keystore.LoveChannelBaseURL}>
        <img src="https://i.ibb.co/qjHgG7b/logo2.png" alt="love Channel Logo" style="width: 50px; height: auto; border: none;">
      </a>
    </div>
    <!-- End Email Header -->

    <!-- Email Content -->
    <div style="padding:  32px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Hello ${payload.first_name} ${payload.last_name},</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Welcome to Love Channel! We are thrilled to have you on board.</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">At Love Channel, we are committed to providing you with the best experience possible. Before you get started, please verify your email address by using this OTP.</p>
          </td>
        </tr>
        <tr>
          <td style="text-align: center; padding: 20px 0;">
           ${pass}
          </td>
        </tr>
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you did not create an account with Love Channel, please ignore this email or contact our support team.</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Best regards,<br />The Love Channel Team</p>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Content -->

    <!-- Email Footer -->
    <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 100%; text-align: center;">
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
          </td>
        </tr>
        <tr>
          <td style="width: 100%; text-align: center;">
            <table style="margin: 0 auto;">
              <tr>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/gvTQPqG/skill-icons-instagram.png" alt="Instagram" style="width: 20px; height: 20px; border: none;"></a>
                </td>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/BqdDc4M/logos-facebook.png" alt="Facebook" style="width: 20px; height: 20px; border: none;"></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Footer -->
  </div>
</body>
</html>
`;
    await sendEmail(recipeint, subject, templet);
    const token = jwt.sign(
      { id: payload.id, email: payload.email, role: payload.accountType },
      keystore.secretKey,
      { expiresIn: "30m" }
    );

    return res.json({
      message: "Account Created Successfully",
      payload: {
        user: payload.first_name,
        userid: payload.id,
      },
      token,
      status: true,
    });
  } catch (error: any) {
    return res.json({
      message: error.message,
      payload: [],
      status: false,
    });
  }
};

export const ResetPassword = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!password) {
    return res.json({
      status: false,
      message: "parse error",
      userCredential: null,
    });
  }

  const userCredential = await getUserByEmail(email);
  const isPasswordValid = await bcrypt.compare(
    password,
    userCredential.password
  );
  if (isPasswordValid) {
    return res.json({
      status: false,
      message: "Resetting active password not allowed",
      userCredential: null,
    });
  }
  if (!userCredential) {
    return res.json({
      status: false,
      message: "No record found",
      userCredential: null,
    });
  }

  if (userCredential && !userCredential.isActive) {
    return res.json({
      status: false,
      message: "Band account",
      userCredential: null,
    });
  }
  const currentDate = new Date();

  const Pass = getRandomString(5, "1234567890");
  const authcode = {
    userid: userCredential.id,
    password: password,
    email: email,
    id: Pass,
    code: Pass,
    expire: new Date(currentDate.getTime() + 30 * 60 * 1000),
    isUse: false,
  };
  await admin.firestore().doc(`authKey/${authcode.password}`).set(authcode);
  const subject = " Reset Your Password - OTP Enclosed";
  const recipeint = email;
  const templet = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Love Channel Admin Panel</title>
</head>
<body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
  <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
    <!-- Email Header -->
    <div style="padding: 24px 32px 0 32px; text-align: center; background-color: #ffffff;">
      <a href=${keystore.LoveChannelBaseURL}>
        <img src="https://i.ibb.co/PmZ3yS5/image1.png" alt="Love Channel Logo" style="width: 50px; height: auto; border: none;">
      </a>
    </div>
    <!-- End Email Header -->

    <!-- Email Content -->
    <div style="padding: 32px;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Hello ${userCredential.first_name} ${userCredential.last_name},</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">We received a request to reset your password for your Love Channel account. To proceed with the password reset, please use the following One-Time Password (OTP):</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Your OTP is: ${Pass}</p>
          </td>
        </tr>
        <tr>
          <td>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">This OTP is valid for the next 15 minutes. If you did not request a password reset, please ignore this email or contact our support team immediately.</p>
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">Best regards,<br />The Love Channel Team</p>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Content -->

    <!-- Email Footer -->
    <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 100%; text-align: center;">
            <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
          </td>
        </tr>
        <tr>
          <td style="width: 100%; text-align: center;">
            <table style="margin: 0 auto;">
              <tr>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/gvTQPqG/skill-icons-instagram.png" alt="Instagram" style="width: 20px; height: 20px; border: none;"></a>
                </td>
                <td style="padding: 0 5px;">
                  <a href="#"><img src="https://i.ibb.co/BqdDc4M/logos-facebook.png" alt="Facebook" style="width: 20px; height: 20px; border: none;"></a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
    <!-- End Email Footer -->
  </div>
</body>
</html>
`;
  await sendEmail(recipeint, subject, templet);
  return res.json({
    userCredential: userCredential,
    status: true,
    message: "OTP send to your email successful",
  });
};

export const setNewPassord = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { code, userID } = req.body;
  if (!code || !userID) {
    return res.json({
      status: false,
      message: "invalid-argument : " + "missing required pass",
    });
  }
  const user = await getAuthKeyByID(code);

  if (userID !== user?.userid) {
    return res.json({
      message: "parse error",
      status: false,
    });
  }

  const expired_timestamp = moment(user?.expire);
  const now = moment();
  if (expired_timestamp.isAfter(now)) {
    await database.collection("authKey").doc(user?.id).delete();
    return res.json({
      message: "token expired, regenerate another token",
      status: false,
    });
  }

  if (code !== user?.code) {
    return res.json({
      message: "invalid OTP",
      status: false,
    });
  }

  const authUser = await getUserByID(userID);

  if (!authUser) {
    return res.json({
      message: "no record found",
      status: false,
    });
  }

  if (!authUser.isActive) {
    return res.json({
      message: "account suspended",
      status: false,
    });
  }

  if (authUser.accountType !== "user") {
    return res.json({
      message: "User enable service",
      status: false,
    });
  }
  const hashedPassword = await bcrypt.hash(user?.password, 10);
  try {
    await Promise.all([
      database.collection("authKey").doc(user.password).delete(),
      await database.collection("users").doc(userID).update({
        password: hashedPassword,
      }),
    ]);

    return res.status(200).json({
      status: true,
      message: "Password reset successfully",
      userid: authUser.id,
      useEmail: authUser.email,
    });
  } catch (error: any) {
    console.error("Error changing password:", error);
    return res.status(500).json({
      status: false,
      message: "Request denied contact support for assistance",
    });
  }
};
// export const getUserAccessKey = async (req: Request, res: Response) => {
//   const userId = req.params.id;
//   // Assuming id is passed as a route parameter
//   try {
//     const database = admin.firestore();
//     let query = database.collection("users").where("accessKey", "==", userId);
//     const querySnapshot = await query.get();
//     const users: any[] = [];
//     querySnapshot.forEach((doc) => {
//       const user = { ...doc.data(), id: doc.id };
//       users.push(user);
//     });

//     const user: userModel = users[0];
//     return res.json({
//       status: true,
//       user,
//       message: "success",
//     });
//   } catch (error) {
//     console.error("Error fetching user:", error);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// };

export const verifyUserEmail = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { code } = req.body;
  const user = req.user as UserPayload;

  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (!code) {
    return res.json({
      status: false,
      message: "invalid-argument : " + "missing required pass",
    });
  }
  const [validate, status] = await validateAccesskey(code, user.id);
  if (!status) {
    res.json({
      message: validate,
      status: false,
    });
    return;
  }
  try {
    await database.collection("users").doc(user.id).update({
      isEmailVerified: true,
    });
    await database.collection("authKey").doc(code).delete();
    return res
      .status(200)
      .json({ status: true, message: "Email verified successfully" });
  } catch (error: any) {
    return res.status(500).json({
      status: false,
      error: "Request denied contact support for assistance",
    });
  }
};

export const AccountStatus = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { actionType, userid } = req.body;
  const user = req.user as UserPayload;
  if (!user) {
    return res.json({ status: false, message: "Unauthorized" });
  }
  if (user.id === userid) {
    return res.json({
      status: false,
      message: "parse error: admin cant delete self",
    });
  }

  try {
    await database
      .collection("users")
      .doc(userid)
      .update({
        isActive: actionType === "active" ? true : false,
      });
    return res
      .status(200)
      .json({
        status: true,
        message: `${
          actionType === "active"
            ? "Account activated successfully"
            : "Account suspended successfully"
        }`,
      });
  } catch (error: any) {
    return res.status(500).json({
      status: false,
      message: "Request denied contact support for assistance",
    });
  }
};

export const fundUserAccount = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { amount, userid } = req.body;
  const user = req.user as UserPayload;
  if (!user) {
    return res.json({ status: false, message: "Unauthorized" });
  }
  if (user.id === userid) {
    return res.json({
      status: false,
      message: "parse error",
    });
  }

  const logActivies = {
    action: `account funded by admin(${user.id})`,
    action_type: "user",
    process_id: await getFirebaseId(),
    changes: "user account funded",
    created: getDate(),
    userid: userid,
    type: "wallet funding",
  };
  const rate = await getMonitoryRate()
  const amountInNaira = amount * rate.rate;
  createUserLog(logActivies)
  try {
    await database
      .collection("wallet")
      .doc(userid)
      .update({
        coin: amountInNaira,
      });
    return res
      .status(200)
      .json({
        status: true,
        message: `User account credited successfully`,
      });
  } catch (error: any) {
    return res.status(500).json({
      status: false,
      message: "Request denied contact support for assistance",
    });
  }
};
