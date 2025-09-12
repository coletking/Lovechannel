import { Request, Response } from "express";
import admin from "firebase-admin";
import { getDate, getFirebaseId } from "../utils";
import { getUserByID, getUserWalletByID } from "../user/user.service";
import { validateUser } from "../user/user.validator";
import {
  badWordChecker,
  getChannelID,
  uploadContent,
} from "../channel/channel.service";
import { UserPayload } from "../types/express";
import { getTransactionByiD } from "./transaction.service";
import { rate } from "../auth/interface";

export const createTransaction = async (req: Request, res: Response) => {
  const data = req.body;
  const id = req.body.id ? req.body.id: await getFirebaseId();
  const user = req.user;
  const userWallet = await getUserWalletByID(user?.id as string);

  try {
    if (data.type === "withdrawal") {
      if (
        userWallet.coin < data.loveCoin ||
        userWallet.usd < data.usd_amount ||
        userWallet.wallet < data.nairaAmount
      ) {
        return res.json({
          message: "insufficient wallet",
          payload: [],
          status: false,
        });
      }

      await admin
        .firestore()
        .doc(`wallet/${user?.id}`)
        .update({
          usd: admin.firestore.FieldValue.increment(-data.usd_amount),
          wallet: admin.firestore.FieldValue.increment(-data.nairaAmount),
          coin: admin.firestore.FieldValue.increment(-data.loveCoin),
          PendingBalance: admin.firestore.FieldValue.increment(
            data.nairaAmount
          ),
          PendingloveCoin: admin.firestore.FieldValue.increment(data.loveCoin),
          Pendingusd: admin.firestore.FieldValue.increment(data.usd_amount),
        });
      admin
        .firestore()
        .doc(`transaction/${id}`)
        .set({ ...data, created: getDate() });
      return res.json({
        message: "success",
        payload: [],
        status: true,
      });
    }
    admin
      .firestore()
      .doc(`transaction/${id}`)
      .set({ ...data, created: getDate() });
    return res.json({
      message: "success",
      payload: [],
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

export const getTransactionByID = async (req: Request, res: Response) => {
  const { appealId } = req.params;
  const database = admin.firestore();

  try {
    const appealRef = await database
      .collection("transaction")
      .doc(appealId)
      .get();

    if (!appealRef.exists) {
      return res.status(404).json({ message: "Appeal not found" });
    }

    const appealData = appealRef.data();
    return res.status(200).json({
      id: appealRef.id,
      ...appealData,
    });
  } catch (error) {
    console.error("Error fetching appeal:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTransaction = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 30;
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.type ? req.query.type.toString() : null;
  const userId = req.query.userId as string | undefined;
  const dateFilter = req.query.date ? new Date(req.query.date as string) : null;

  try {
    let query = database
      .collection("transaction")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (filter === "withdrawal") {
      query = query.where("type", "==", filter);
    }

    if (filter === "funding") {
      query = query.where("type", "==", filter);
    }

    if (filter === "credited") {
      query = query.where("transaction_status", "==", filter);
    }
    if (filter === "In-review") {
      query = query.where("transaction_status", "==", filter);
    }

    if (filter === "customer") {
      query = query.where("customer", "==", filter);
    }

    // Apply date filter
    if (dateFilter) {
      const startOfDay = admin.firestore.Timestamp.fromDate(
        new Date(dateFilter.setHours(0, 0, 0, 0))
      );
      const endOfDay = admin.firestore.Timestamp.fromDate(
        new Date(dateFilter.setHours(23, 59, 59, 999))
      );
      query = query
        .where("created", ">=", startOfDay)
        .where("created", "<=", endOfDay);
    }
    // If userId is provided, filter by that userId
    if (userId) {
      query = query.where("user_id", "==", userId);
    } else {
      const user = (req as any).user; // Assuming user info is attached to req.user
      if (!user) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const allowUser = ["admin", "super_admin"];

      if (!allowUser.includes(user.role)) {
    
        query = query.where("user_id", "==", user.id);
      }
    }

    const querySnapshot = await query.get();
    const contents: any[] = [];

    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });
    return res.json({ contents, hasMore: contents.length === limit });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const createAdvertRequest = async (req: Request, res: Response) => {
  const data = req.body;
  const id = await getFirebaseId();
  const user = req.user;
  const userWallet = await getUserWalletByID(user?.id as string);
  
  const [message, status, userdata] = await validateUser(user?.id as string);
  if (!status) {
    return res.json({
      message: message,
      payload: userdata,
      status: false,
    });
  }
  const channel = await getChannelID(user?.id as string);
  if (!channel.isActive) {
    return res.json({
      message: "channel account suspended, please contact support",
      payload: userdata,
      status: false,
    });
  }
const usdBalance = Number(userWallet.usd);
const usdAmount = Number(data.usd_amount);

  console.log(data.usd_amount)
 if (usdBalance < usdAmount) {
  return res.json({
    message: "insufficient wallet balance, please top-up",
    payload: userdata,
    status: false,
  });
}
  const [checkDiscription, checktitile] = await Promise.all([
    badWordChecker(data.description),
    badWordChecker(data.title),
  ]);

  //console.log(data)
  let storelogo;

  if (!data.content) {
    return res.json({
      message: "content not found",
      payload: userdata,
      status: false,
    });
  }

  if (!checkDiscription[0] || !checktitile[0]) {
    return res.json({
      status: false,
      message: "Inappropriate content detected in description or title",
    });
  }

  if (data.description.length > 700) {
    return res.json({
      status: false,
      message: "Description is too long, max is 500 characters",
    });
  }


  if (data.content) {
    const [logo] = await Promise.all([
      uploadContent(data.content, data.fileType),
    ]);

    if(!logo[0]){
      return res.json({
        status: false,
        message: "invalid content type found",
      });
    }
    storelogo = logo;
  }
   


  try {
    if (
      userWallet.coin < data.loveCoin ||
      userWallet.usd < data.usd_amount ||
      userWallet.wallet < data.nairaAmount
    ) {
      return res.json({
        message: "insufficient wallet",
        payload: [],
        status: false,
      });
    }
    await admin
      .firestore()
      .doc(`wallet/${user?.id}`)
      .update({
        usd: admin.firestore.FieldValue.increment(-data.usd_amount),
        wallet: admin.firestore.FieldValue.increment(-data.nairaAmount),
        coin: admin.firestore.FieldValue.increment(-data.loveCoin),
        PendingBalance: admin.firestore.FieldValue.increment(data.nairaAmount),
        PendingloveCoin: admin.firestore.FieldValue.increment(data.loveCoin),
        Pendingusd: admin.firestore.FieldValue.increment(data.usd_amount),
      });
    data.content = storelogo;
    await admin
      .firestore()
      .doc(`advert/${id}`)
      .set({ ...data, id, created: getDate() });

    return res.json({
      message: "Advert request submitted successfully",
      payload: userdata,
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

export const getAdvertLof = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 30;
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.filter
    ? req.query.filter.toString().toLowerCase()
    : null;
  const userId = req.query.userId as string | undefined;
  const dateFilter = req.query.date ? new Date(req.query.date as string) : null;
console.log(userId)
  try {
    let query = database
      .collection("advert")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (filter) {
      query = query
        .where("type", "==", filter)
        .where("status", "==", filter)
        .where("fileType", "==", filter);
    }

    // Apply date filter
    if (dateFilter) {
      const startOfDay = admin.firestore.Timestamp.fromDate(
        new Date(dateFilter.setHours(0, 0, 0, 0))
      );
      const endOfDay = admin.firestore.Timestamp.fromDate(
        new Date(dateFilter.setHours(23, 59, 59, 999))
      );
      query = query
        .where("created", ">=", startOfDay)
        .where("created", "<=", endOfDay);
    }
    // If userId is provided, filter by that userId
    if (userId) {
      query = query.where("user_id", "==", userId);
    } else {
      const user = (req as any).user; // Assuming user info is attached to req.user
      if (!user) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      if (user.role !== "admin") {
        query = query.where("user_id", "==", user.id);
      }
    }

    const querySnapshot = await query.get();
    const contents: any[] = [];

    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });

    return res.json({ contents, hasMore: contents.length === limit });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const handleWithdrawalStatus = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { actionType, userid, token } = req.body;
  const user = req.user as UserPayload;

  // Check for unauthorized access
  if (!user) {
    return res.status(401).json({ status: false, message: "Unauthorized" });
  }

  // Prevent self-deletion
  if (user.id === userid) {
    return res.json({
      status: false,
      message: "Error: Admin cannot delete themselves.",
    });
  }

  // Fetch transaction and user wallet details
  const [transaction, wallet, channel, userdata] = await Promise.all([
    getTransactionByiD(token),
    getUserWalletByID(userid),
    getChannelID(userid),
    getUserByID(userid),
  ]);

  if (!channel.isActive) {
    return res.json({
      status: false,
      message: "channel Suspended",
    });
  }

  if (!userdata.isActive || !userdata.isUserVerified) {
    return res.json({
      status: false,
      message: "user account need to be verified",
    });
  }

  if (transaction.isClosed) {
    return res.json({
      message: "Transaction already resolved ",
      status: false,
    });
  }

  // Handle action type for "active"
  if (actionType === "active") {
    // Check wallet balance sufficiency
    if (
      wallet.PendingloveCoin < transaction.loveCoin ||
      wallet.Pendingusd < transaction.usd_amount ||
      wallet.PendingBalance < transaction.nairaAmount
    ) {
      return res.json({
        message: "Insufficient wallet balance.",
        status: false,
      });
    }

    // Update transaction and wallet balances
    try {
      await Promise.all([
        database.collection("transaction").doc(token).update({
          isClosed: true,
          transaction_status: "Resolved",
          closeDate: getDate(),
        }),
        admin
          .firestore()
          .doc(`wallet/${userid}`)
          .update({
            PendingBalance: admin.firestore.FieldValue.increment(
              -transaction.nairaAmount
            ),
            PendingloveCoin: admin.firestore.FieldValue.increment(
              -transaction.loveCoin
            ),
            Pendingusd: admin.firestore.FieldValue.increment(
              -transaction.usd_amount
            ),
          }),
      ]);

      return res.status(200).json({
        status: true,
        message:
          "Withdrawal status updated successfully. Please proceed to fund the user.",
      });
    } catch (error) {
      console.error("Error updating wallet or transaction:", error);
      return res.status(500).json({
        status: false,
        message: "Request denied. Please contact support for assistance.",
      });
    }
  }

  // Handle action for "inactive" or any other cases
  try {
    await database.collection("transaction").doc(token).update({
      isClosed: true,
      transaction_status: "Rejected",
    });
    return res.status(200).json({
      status: true,
      message: "Request rejected successfully.",
      closeDate: getDate(),
    });
  } catch (error) {
    console.error("Error updating transaction:", error);
    return res.status(500).json({
      status: false,
      message: "Request denied. Please contact support for assistance.",
    });
  }
};

export const saveContactForm = async (req: Request, res: Response) => {
  const data = req.body;
  const id = await getFirebaseId();

  try {
    // Save the contact form data in the 'contacts' collection
    await admin.firestore().doc(`contacts/${id}`).set({
      id,
      fullName: data.fullName,
      phoneNumber: data.phoneNumber,
      email: data.email,
      message: data.message,
      isRead: false,
      created: getDate(), // Assuming getDate returns the current timestamp
    });

    return res.json({
      message: "Contact form submitted successfully",
      payload: [],
      status: true,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: "Error saving contact form",
      error: error.message,
      payload: [],
      status: false,
    });
  }
};

export const getContactMessage = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 30;
  const page = parseInt(req.query.page as string, 10) || 1;
  const dateFilter = req.query.date ? new Date(req.query.date as string) : null;

  try {
    let query = database
      .collection("contacts")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    // Apply date filter
    if (dateFilter) {
      const startOfDay = admin.firestore.Timestamp.fromDate(
        new Date(dateFilter.setHours(0, 0, 0, 0))
      );
      const endOfDay = admin.firestore.Timestamp.fromDate(
        new Date(dateFilter.setHours(23, 59, 59, 999))
      );
      query = query
        .where("created", ">=", startOfDay)
        .where("created", "<=", endOfDay);
    }
    // If userId is provided, filter by that userId

    const querySnapshot = await query.get();
    const contents: any[] = [];

    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });
    return res.json({ contents, hasMore: contents.length === limit });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const sendGift = async (req: Request, res: Response) => {
  const { channel, content, selectedGift, } = req.body;
  const userId = req.user?.id; // Assuming req.user contains the authenticated user's data

  try {
    // Check if the user is not the owner of the channel
    if (userId === content.channel_Id) {
      return res.status(403).json({
        message: "You cannot send a gift to your own channel.",
        payload: [],
        status: false,
      });
    }

    // Check if the channel is active
    if (!channel.isActive) {
      return res.status(400).json({
        message: "The channel is not active and cannot receive gifts.",
        payload: [],
        status: false,
      });
    }



    // Check if the user is active
    const user = await getUserByID(userId as string); 
    // Assuming getUserById is a function that retrieves user details
  
    if (!user.isActive) {
      return res.status(400).json({
        message: "Your account is not active and cannot send gifts.",
        payload: [],
        status: false,
      });
    }

    // Calculate gift amount in USD

    const userWallet = await getUserWalletByID(userId as string);

    const userDoc = await admin
      .firestore()
      .doc(`monitoryRate/12345678sdfhj34r567dfhj23456dfnwer345345`)
      .get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "Rate not found" });
    }
    const userData = userDoc.data() as rate;

    
    const giftAmount = selectedGift.amount; // Assuming gift.amount is in the form of some token or coin
    const conversionRate = userData.rate; // 1 unit of the gift equals 0.007 USD
    const giftInUSD = giftAmount * conversionRate;

    const giftNaira = giftInUSD * userData.ng
    if(giftAmount < 0 || conversionRate < 0 || giftInUSD < 0 || giftNaira < 0){
      return res.json({
        message: "Insufficient wallet balance",
        payload: [],
        status: false,
      });
    }

    if (userWallet.coin < selectedGift.amount) {
      return res.json({
        message: "Insufficient wallet balance",
        payload: [],
        status: false,
      });
    }

    if (userWallet.usd < giftInUSD) {
      return res.json({
        message: "Insufficient wallet balance",
        payload: [],
        status: false,
      });
    }

    if (userWallet.ng < giftNaira) {
      return res.json({
        message: "Insufficient wallet balance",
        payload: [],
        status: false,
      });
    }


    await admin
    .firestore()
    .doc(`wallet/${user?.id}`)
    .update({
      usd: admin.firestore.FieldValue.increment(-giftInUSD),
      wallet: admin.firestore.FieldValue.increment(-giftNaira),
      coin: admin.firestore.FieldValue.increment(-giftAmount),
    });

    await admin
    .firestore()
    .doc(`wallet/${channel?.id}`)
    .update({
      usd: admin.firestore.FieldValue.increment(giftInUSD),
      wallet: admin.firestore.FieldValue.increment(giftNaira),
      coin: admin.firestore.FieldValue.increment(giftAmount),
    });
    const id = await getFirebaseId()
    const idd = await  getFirebaseId()
    const data ={
      usd_amount: giftInUSD,
      id,
      loveCoin:giftAmount,
      nairaAmount:giftNaira,
      channel_id:channel?.id,
      user_id:user?.id,
      provder:"Love coin share",
      customer: channel.name,
      transaction_status:"successful",
      isClosed:true,
      ha_red:id,
      type:"Coin debit",
      content,
      selectedGift,
      preBal:userWallet.wallet
     } //this the sender history

     const datareciver ={
      usd_amount: giftInUSD,
      id:idd,
      loveCoin:giftAmount,
      nairaAmount:giftNaira,
      channel_id:user?.id,
      user_id:channel?.id,
      provder:"Love coin received",
      customer: `${user.first_name} ${user.last_name}`,  
      transaction_status:"successful",
      isClosed:true,
      ha_red:idd,
      content,
      selectedGift,
      type:"Coin credit",
      preBal:userWallet.wallet
     } 
  admin
    .firestore()
    .doc(`transaction/${id}`)
    .set({ ...data, created: getDate() });

    admin
    .firestore()
    .doc(`transaction/${idd}`)
    .set({ ...datareciver, created: getDate() });


    return res.json({
      message: "Gift sent successfully",
      payload:[],
      status: true,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: "Error processing gift",
      error: error.message,
      payload: [],
      status: false,
    });
  }
};
