import { Request, Response } from "express";
import admin from "firebase-admin";
import { getDate, getFirebaseId } from "../utils";
import { createUserLog, getUserByID, getUserWalletByID } from "../user/user.service";
import { getMonitoryRate } from "../auth/auth.service";
import { getChannelID, uploadContent } from "../channel/channel.service";
import { getEmarketById } from "./Emarket.service";


export const createEmarket = async (req: Request, res: Response) => {
  const data = req.body;
  const id = await getFirebaseId();
  const user = req.user;
  const userWallet = await getUserWalletByID(user?.id as string);
 
  try {
    // Validate required fields
    const requiredFields = {
      title: data.title,
      category: data.category,
      description: data.description,
      price:data.price,
      coverImage:data.coverImage,
      content:data.content,
    };

    const missingFields = Object.keys(requiredFields).filter(
      (field) => !requiredFields[field as keyof typeof requiredFields]
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        status: false,
        message: `The following fields cannot be empty: ${missingFields.join(", ")}`,
      });
    }

    // Validate price
    if (isNaN(data.price)) {
      return res.json({
        status: false,
        message: `Fee must be a number`,
      });
    }

    if (data.price <= 0) {
      return res.json({
        status: false,
        message: `Fee must be greater than 0`,
      });
    }

    // Check user activity status
    const users = await getUserByID(user?.id as string);
    const channel =  await getChannelID(user?.id as string)
    if(!channel){
      return res.json({
        status: false,
        message: "channel not found",
      });
    }

    if(!channel.isActive){
      return res.json({
        status: false,
        message: "channel suspended",
      });
    }
    if (!users.isActive) {
      return res.json({
        status: false,
        message: "Parse error from permission-E-r00q",
      });
    }

    const rate = await getMonitoryRate()
    // Conversion rates
    const loveCoinToUSD  = rate.rate; // 1 Love Coin = 0.007 USD
    const usdToNaira = rate.ng; // 1 USD = 1500 Naira

    // Calculate equivalent Love Coin, USD, and Naira
    const loveCoinEquivalent = data.price;
    const usdEquivalent = loveCoinEquivalent * loveCoinToUSD // data.price is assumed to be in USD
    const nairaEquivalent = usdEquivalent * usdToNaira;
    const content = await uploadContent(data.content, data.type);
    const covertImage = await uploadContent(data.coverImage, "image");
    
    if (!content[0]) {
      return res.json({
        status: false,
        message: "Invalid file type",
      });
    }
    if (!covertImage[0]) {
      return res.json({
        status: false,
        message: "Invalid cover image type",
      });
    }

    const logActivies = {
      action: `${users.first_name} ${users.last_name} just created a new service`,
      action_type: "user",
      process_id: await getFirebaseId(),
      changes: "Service created",
      created: getDate(),
      userid: users.id,
      type: "Service",
    };

    createUserLog(logActivies)
  if (data.promoted){
    if (userWallet.coin < loveCoinEquivalent) {
      return res.json({
        status: false,
        message: "Insufficient Love Coin balance",
      });
    }
    if (userWallet.wallet < nairaEquivalent) {
      return res.json({
        status: false,
        message: "Insufficient Love Coin balance",
      });
    }


    if (userWallet.usd < usdEquivalent) {
      return res.status(400).json({
        status: false,
        message: "Insufficient Love Coin balance",
      });
    }
    await admin
    .firestore()
    .doc(`wallet/${user?.id}`)
    .update({
      usd: admin.firestore.FieldValue.increment(-usdEquivalent),
      wallet: admin.firestore.FieldValue.increment(-nairaEquivalent),
      coin: admin.firestore.FieldValue.increment(-loveCoinEquivalent),
    });
  }
    // Store transaction in Firestore
    data.content = content
    data.coverImage = covertImage
    await admin.firestore().doc(`eMarket/${id}`).set({
      ...data,
      user_id:user?.id,
      channel_name:channel.name,
      channel_id:channel.id,
      created: getDate(),
      id,
      is_blocked:false,
      debited: {
        loveCoin: loveCoinEquivalent ?loveCoinEquivalent : 0,
        usd: usdEquivalent ? usdEquivalent : 0,
        naira: nairaEquivalent ? nairaEquivalent : 0,
      },
    });

    return res.json({
      message: "Transaction successful",
      payload: {
        loveCoinDebited: loveCoinEquivalent,
        usdDebited: usdEquivalent,
        nairaDebited: nairaEquivalent,
      },
      status: true,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: error.message,
      payload: [],
      status: false,
    });
  }

}

export const getServiceID = async (req: Request, res: Response) => {
  const { Id } = req.params;
  const database = admin.firestore();

  try {
    const appealRef = await database
      .collection("eMarket")
      .doc(Id)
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

export const getServices = async (req: Request, res: Response) => {
  
  const database = admin.firestore();
  const limit = 30;
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.type ? req.query.type.toString() : null;
  const userId = req.query.userId as string | undefined;
  const dateFilter = req.query.date ? new Date(req.query.date as string) : null;

  try {
    // Query to fetch promoted items
    let promotedQuery = database
      .collection("eMarket")
      .where("promoted", "==", true)
      .orderBy("created", "desc");

    // Query to fetch non-promoted items
    let query = database
      .collection("eMarket")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (filter) {
      query = query.where("category", "==", filter);
      promotedQuery = promotedQuery.where("category", "==", filter);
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
      promotedQuery = promotedQuery
        .where("created", ">=", startOfDay)
        .where("created", "<=", endOfDay);
    }

    // If userId is provided, filter by that userId
    if (userId) {
      query = query.where("user_id", "==", userId);
      promotedQuery = promotedQuery.where("user_id", "==", userId);
    } else {
      const user = (req as any).user; // Assuming user info is attached to req.user
      if (!user) {
        return res.status(401).json({ error: "Unauthorized" });
      }
      const allowUser = ["admin", "super_admin"];
      if (!allowUser.includes(user.role)) {
        query = query.where("user_id", "==", user.id);
        promotedQuery = promotedQuery.where("user_id", "==", user.id);
      }
    }

    // Execute the queries
    const [promotedSnapshot, querySnapshot] = await Promise.all([
      promotedQuery.get(),
      query.get(),
    ]);

    // Collect promoted items
    const promotedContents: any[] = [];
    promotedSnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      promotedContents.push(content);
    });

    // Collect non-promoted items
    const contents: any[] = [];
    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });

    // Combine promoted and non-promoted items
    const allContents = [...promotedContents, ...contents];
  
    // Ensure unique items if any overlap
    const uniqueContents = Array.from(
      new Map(allContents.map((item) => [item.id, item])).values()
    );

    return res.json({
      contents: uniqueContents.slice(0, limit),
      hasMore: uniqueContents.length > limit,
    });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllServices = async (req: Request, res: Response) => {
  
  const database = admin.firestore();
  const limit = 200; 
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.type ? req.query.type.toString() : null;
  const dateFilter = req.query.date ? new Date(req.query.date as string) : null;
  try {
    // Query to fetch promoted items
    let promotedQuery = database
      .collection("eMarket")
      .where("promoted", "==", true)
      .where("isAdminApproved" ,"==", true)
      .where("isActive","==", true) 
      .orderBy("created", "desc");

    // Query to fetch non-promoted items
    let query = database
      .collection("eMarket")
      .where("isAdminApproved" ,"==", true)
      .where("isActive","==", true)
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (filter) {
      query = query.where("category", "==", filter);
      promotedQuery = promotedQuery.where("category", "==", filter);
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
      promotedQuery = promotedQuery
        .where("created", ">=", startOfDay)
        .where("created", "<=", endOfDay);
    }


    const [promotedSnapshot, querySnapshot] = await Promise.all([
      promotedQuery.get(),
      query.get(),
    ]);

    // Collect promoted items
    const promotedContents: any[] = [];
    promotedSnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      promotedContents.push(content);
    });

    // Collect non-promoted items
    const contents: any[] = [];
    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });

    // Combine promoted and non-promoted items
    const allContents = [...promotedContents, ...contents];
  
    // Ensure unique items if any overlap
    const uniqueContents = Array.from(
      new Map(allContents.map((item) => [item.id, item])).values()
    );

    return res.json({
      contents: uniqueContents.slice(0, limit),
      hasMore: uniqueContents.length > limit,
    });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};




export const sendMessage = (async (req:Request, res:Response) => {
  const { message, serviceId , channel_Id, Intaitor_id ,reciver_id} = req.body;
  const user = req.user?.id
  const database = admin.firestore();
  if(!serviceId){
    return res.json({status:false, message: 'Service ID is required.'});
  }

  if (user === Intaitor_id){
    return res.json({status:false, message: 'not allowed.'});
  }
  const service = await getEmarketById(serviceId)
  if(!service){
    return res.json({status:false, message: 'Service not found.'});
  }

  if(service.is_blocked || !service.isAdminApproved || !service.isAdminApproved){
    return res.json({status:false, message: 'Message cant be send, please contact support'})
  }
  const channel = await getChannelID(channel_Id)
  const id = await getFirebaseId()
  const userInfo = await getUserByID(user as string)
  try {
    await database.collection("Message").doc(id).set({
      id,
      message,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      serviceId, 
      intaitor_id: Intaitor_id,
      sender_id:user,
      sender_name:`${userInfo.first_name} ${userInfo.last_name}`,
      Reciverid: reciver_id,
      channel:channel.id,
      Emarket:service,
      isRead:false,
    });
    const ids = await getFirebaseId()
    await database.collection("notification").doc(ids).set({
      id:ids,
      meg_id:ids,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      serviceId, 
      message:`new message received from ${userInfo.first_name} ${userInfo.last_name}. Check your message`,
      sender_id:user,
      sender_name:`${userInfo.first_name} ${userInfo.last_name}`,
      Reciverid: reciver_id,
      isRead:false,
      type:"message"
    });

   return res.json({status:true, message:"Message sent successfully."});
  } catch (error:any) {
   return res.json({status:false, message:"Error sending message: " + error.message});
  }
});


export const getMessages = (async (req:Request, res:Response) => {
  const { serviceId, limit, lastMessageId } = req.query;
  const db = admin.firestore();
  try {
    const messagesRef = db
      .collection("Message")
      .where("id","==",serviceId)
      .orderBy("timestamp", "desc") // Ensure messages are ordered
      .limit(Number(limit));

    let query = messagesRef;
  

    // If lastMessageId is provided, start after that document
    if (lastMessageId) {
      const lastMessageSnapshot = await db.collection("Message").doc(lastMessageId as string).get();

      if (lastMessageSnapshot.exists) {
        query = query.startAfter(lastMessageSnapshot);
      } else {
        return res.status(400).send({ error: "Invalid lastMessageId" });
      }
    }

    const messagesSnapshot = await query.get();

    const messages = messagesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // Calculate counts
    const totalCountSnapshot = await db.collection("Message").where("id", "==", serviceId).get();
    const totalCount = totalCountSnapshot.size;

    const readCount = messages.filter((msg:any) => msg.isRead === true).length;
    const unreadCount = totalCount - readCount;

    return res.status(200).send({
      messages,
      counts: {
        totalCount,
        readCount,
        unreadCount,
      },
      lastMessageId: messages.length > 0 ? messages[messages.length - 1].id : null,
    });
  } catch (error: any) {
    console.error("Error retrieving messages:", error);
   return res.status(500).send({ error: "Error retrieving messages", details: error.message });
  }
});

export const getUserMessages = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const userId = req.query.userId as string;
  const type = req.query.type as string; // 'received' or 'sent'
  const limit = parseInt(req.query.limit as string, 10) || 20;
  const lastMessageId = req.query.lastMessageId as string || null;

  try {
    if (!userId) {
      return res.status(400).json({ error: "User information is required" });
    }
 
    let query = database.collection("Message").orderBy("timestamp", "desc").limit(limit);
    let countQuery = database.collection("Message") as any

    if (type === "received") {
      query = query.where("Reciverid", "==", userId);
      countQuery = countQuery.where("Reciverid", "==", userId);
    } else if (type === "sent") {
      query = query.where("sender_id", "==", userId);
      countQuery = countQuery.where("sender_id", "==", userId);
    } else {
      return res.status(400).json({ error: "Invalid message type" });
    }

    // Apply pagination if lastMessageId is provided
    if (lastMessageId) {
      const lastMessageDoc = await database.collection("Message").doc(lastMessageId).get();
      if (lastMessageDoc.exists) {
        query = query.startAfter(lastMessageDoc);
      }
    }

    // Fetch messages and count
    const [snapshot, countSnapshot] = await Promise.all([query.get(), countQuery.get()]);
    const messages = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const totalCount = countSnapshot.size;

    return res.json({
      messages,
      totalCount,
      hasMore: snapshot.size === limit,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};



export const getNotifications = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 40; // Limit to 40 notifications per fetch
  const page = parseInt(req.query.page as string, 10) || 1;
  const userId = req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }


  try {
    // Fetch unread notifications first
    let unreadQuery = database
      .collection("notification")
      .where("Reciverid", "==", userId)
      .where("isRead", "==", false)
      .orderBy("timestamp", "desc");

    // Fetch read notifications
    let readQuery = database
      .collection("notification")
      .where("Reciverid", "==", userId)
      .orderBy("timestamp", "desc");

    // Apply pagination (skip already fetched items)
    unreadQuery = unreadQuery.limit(limit).offset((page - 1) * limit);
    readQuery = readQuery.limit(limit).offset((page - 1) * limit);

    // Fetch both unread and read notifications
    const [unreadSnapshot, readSnapshot] = await Promise.all([
      unreadQuery.get(),
      readQuery.get(),
    ]);

    // Collect unread notifications
    const unreadNotifications: any[] = [];
    unreadSnapshot.forEach((doc) => {
      unreadNotifications.push({ ...doc.data(), id: doc.id });
    });

    // Collect read notifications (excluding ones already fetched as unread)
    const readNotifications: any[] = [];
    readSnapshot.forEach((doc) => {
      const notification = { ...doc.data(), id: doc.id };
      if (!unreadNotifications.some((n) => n.id === notification.id)) {
        readNotifications.push(notification);
      }
    });

    // Combine unread and read notifications
    const allNotifications = [...unreadNotifications, ...readNotifications];

    // Fetch total counts
    const [unreadCount, totalCount] = await Promise.all([
      database
        .collection("notification")
        .where("Reciverid", "==", userId)
        .where("isRead", "==", false)
        .get()
        .then((snapshot) => snapshot.size),
      database
        .collection("notification")
        .where("Reciverid", "==", userId)
        .get()
        .then((snapshot) => snapshot.size),
    ]);

    return res.json({
      notifications: allNotifications.slice(0, limit), // Return the first 40 notifications
      hasMore: allNotifications.length > limit,
      unreadCount,
      totalCount,
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


export const markNotificationAsRead = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { notificationId, userId } = req.body; // Pass notificationId and userId in the request body

  if (!notificationId || !userId) {
    return res.status(400).json({ error: "Notification ID and User ID are required" });
  }

  try {
    const notificationRef = database.collection("notification").doc(notificationId);
    const notificationDoc = await notificationRef.get();

    if (!notificationDoc.exists) {
      return res.status(404).json({ error: "Notification not found" });
    }

    // Ensure the notification belongs to the user
    if (notificationDoc.data()?.Reciverid !== userId) {
      return res.status(403).json({ error: "You do not have permission to modify this notification" });
    }

    // Update the notification to mark it as read
    await notificationRef.update({ isRead: true });

    return res.json({ message: "Notification marked as read" });
  } catch (error) {
    console.error("Error marking notification as read:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


export const getEmarketData = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 100;
  const page = parseInt(req.query.page as string, 10) || 1;
  
  const type = req.query.type ? req.query.type.toString().toLowerCase() : null;
  const date = req.query.date ? req.query.date.toString() : null;
  const title = req.query.title ? req.query.title.toString().toLowerCase() : null;

  try {
    let query = database
      .collection("eMarket")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (type) {
      query = query.where("category", "==", type);
    }

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date); 
      endOfDay.setHours(23, 59, 59, 999);
  
      query = query.where("created", ">=", startOfDay).where("created", "<=", endOfDay);
    }

    if (title) {
      // Firestore does not support case-insensitive searches, so ensure all `title` values are stored in lowercase
      query = query.where("title", ">=", title).where("title", "<=", title + "\uf8ff");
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


export const ApprovedContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;

  try {
    const commentRef = database.collection("eMarket").doc(videoId);

    await commentRef.update({
      isAdminApproved: true,
      isActive:true,
      is_blocked:false,
    });

    // send user notification
    return res.status(200).json({ message: "Service Approved Successfully" });
  } catch (error) {
    console.error("Error editing comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const DisApprovedContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;

  try {
    const commentRef = database.collection("eMarket").doc(videoId);
    await commentRef.update({
      isAdminApproved: false,
      isActive:false,
      is_blocked:true,
    });
    const chann = await getEmarketById(videoId);

    const ChennelRef = database.collection("channel").doc(chann.user_id);

    await ChennelRef.update({
      isActive: false,
      content_Lead: videoId,
      contentLead_type: "eMarket",
    });
    return res.status(200).json({ message: "Service Blocked Successfully" });
  } catch (error) {
    console.error("Error editing comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
