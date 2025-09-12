import { Request, Response } from "express";
import https from "https";
import { keystore } from "../config/firebase";
import admin from "firebase-admin";
import { getUserByID } from "../user/user.service";
import { validateUser } from "../user/user.validator";
import { getContentById } from "../channel/channel.service";
import { getDate } from "../utils";
import { getEmarketById } from "../Emarket/Emarket.service";
export const initializePayment = async (req: Request, res: Response) => {
  const { email, amount } = req.body;

  // Construct Paystack payment initialization parameters
  const params = JSON.stringify({
    email: email,
    amount: amount * 100, // Paystack expects the amount in kobo, hence multiply by 100
  });

  // Paystack API request options
  const options = {
    hostname: "api.paystack.co",
    port: 443,
    path: "/transaction/initialize",
    method: "POST",
    headers: {
      Authorization: "Bearer " + keystore.paystackKey, // Replace with your Paystack secret key
      "Content-Type": "application/json",
    },
  };

  // Make the HTTPS request to Paystack
  const reqPaystack = https
    .request(options, (resPaystack) => {
      let data = "";

      resPaystack.on("data", (chunk) => {
        data += chunk;
      });

      resPaystack.on("end", () => {
        const parsedData = JSON.parse(data);

        if (parsedData.status) {
          return res.json({
            status: true,
            message: "Payment initialized successfully",
            url: parsedData.data.authorization_url, // Return the Paystack authorization URL
          });
        } else {
          return res.status(400).json({
            status: false,
            message: "Failed to initialize payment",
            data: parsedData,
          });
        }
      });
    })
    .on("error", (error) => {
      console.error(error);
      return res.status(500).json({
        status: false,
        message: "An error occurred while initializing payment",
        error: error.message,
      });
    });

  reqPaystack.write(params);
  reqPaystack.end();
};

export const handleGiftTransfer = async (req: Request, res: Response) => {
  const db = admin.firestore();
  try {
    const user = req.user;
    const {
      senderId,
      receiverId,
      coinAmount,
      usd,
      nairaValue,
      contentId,
      contentTitle,
      type,
    } = req.body;

    // Validate input
    if (!senderId || !receiverId || !coinAmount || coinAmount <= 0) {
      return res.status(400).json({
        status: false,
        message: "Invalid input parameters",
      });
    }

    const [message, status, validUser] = await validateUser(user?.id as string);
    if (!status) {
      return res.status(403).json({
        status: false,
        message,
      });
    }

    if (validUser?.permission !== "user" && validUser?.id !== senderId) {
      return res.status(403).json({
        status: false,
        message: "You are not authorized to perform this action",
      });
    }

    // if (senderId === receiverId) { // return res.status(400).json({ // status: false, // message: "Sender and receiver cannot be the same", // }); // }

    const receiverUser = await getUserByID(receiverId);
    if (!receiverUser) {
      return res.status(404).json({
        status: false,
        message: "Receiver user not found",
      });
    }

    const content = await getContentById(contentId);
    if (!content) throw new Error("No correspondent found");
    if (content.isReported) throw new Error("Not allowed to send item");

    const tranx_id = await db.runTransaction(async (transaction) => {
      const getWalletRefByUserId = (userId: string) =>
        db.collection("wallet").doc(userId);
      const senderRef = getWalletRefByUserId(validUser?.id as string);
      const receiverRef = getWalletRefByUserId(receiverId);

      const senderDoc = await transaction.get(senderRef);
      const receiverDoc = await transaction.get(receiverRef);

      if (!senderDoc.exists || !receiverDoc.exists) {
        throw new Error("Sender or receiver wallet not found");
      }

      const senderData = senderDoc.data()!;
      const receiverData = receiverDoc.data()!;

      // Balance checks
      if (senderData.coin < coinAmount) {
        throw new Error("Insufficient coin balance");
      }
      if ((senderData.usd || 0) < usd) {
        throw new Error("Insufficient USD balance");
      }
      if ((senderData.wallet || 0) < nairaValue) {
        throw new Error("Insufficient wallet (naira) balance");
      }

      // Update sender
      transaction.update(senderRef, {
        coin: senderData.coin - coinAmount,
        usd: (senderData.usd || 0) - usd,
        wallet: (senderData.naira || 0) - nairaValue,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Update receiver
      transaction.update(receiverRef, {
        coin: (receiverData.coin || 0) + coinAmount,
        usd: (receiverData.usd || 0) + usd,
        wallet: (receiverData.naira || 0) + nairaValue,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Log transfer
      const transferLogRef = db.collection("giftTransfers").doc();
      transaction.set(transferLogRef, {
        id: transferLogRef.id,
        senderId,
        receiverId,
        coinAmount,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        contentId,
        contentTitle,
        type,
      });

      // Create sender transaction record
      const senderTxRef = db.collection("transactions").doc();
      transaction.set(senderTxRef, {
        id: senderTxRef.id,
        user_id: senderId,
        usd_amount: usd,
        loveCoin: coinAmount,
        nairaAmount: nairaValue,
        channel_id: contentId, // optional, if related to content
        provider: "internal", // since it’s a gift transfer, not Paystack
        customer: `${validUser?.first_name} ${validUser?.last_name}`,
        transaction_status: "completed",
        isClosed: true,
        ha_red: transferLogRef.id,
        type: "gift_sent",
        preBal: senderData.wallet,
        created: getDate(),
      });

      // Create receiver transaction record
      const receiverTxRef = db.collection("transactions").doc();
      transaction.set(receiverTxRef, {
        id: receiverTxRef.id,
        user_id: receiverId,
        usd_amount: usd,
        loveCoin: coinAmount,
        nairaAmount: nairaValue,
        channel_id: contentId,
        provider: "internal",
        customer: `${receiverUser?.first_name} ${receiverUser?.last_name}`,
        transaction_status: "completed",
        isClosed: true,
        ha_red: transferLogRef.id,
        type: "gift_received",
        preBal: receiverData.wallet,
        created: getDate(),
      });

      return transferLogRef.id;
    });
    const signedUrl = content.video[0];
    const filePath = signedUrl.split("/").pop()?.split("?")[0]; 

    if (!filePath) {
      throw new Error("Invalid file path in content");
    }

    const file = admin.storage().bucket().file(filePath);
    const [downloadUrl] = await file.getSignedUrl({
      action: "read",
      expires: "03-01-2500",
      responseDisposition: `attachment; filename="${filePath}"`,
    });
    return res.json({
      status: true,
      message: "Gift transfer successful",
      id: tranx_id,
      downloadUrl,
    });
  } catch (error: any) {
    console.error("Gift transfer failed:", error.message);
    return res.status(400).json({
      status: false,
      message: error.message || "Gift transfer failed",
    });
  }
};

export const handleGiftTransferEmarket = async (req: Request, res: Response) => {
  const db = admin.firestore();
  try {
    const user = req.user;
    const {
      senderId,
      receiverId,
      coinAmount,
      usd,
      nairaValue,
      contentId,
      contentTitle,
      type,
    } = req.body;

    // Validate input
    if (!senderId || !receiverId || !coinAmount || coinAmount <= 0) {
      return res.status(400).json({
        status: false,
        message: "Invalid input parameters",
      });
    }

    const [message, status, validUser] = await validateUser(user?.id as string);
    if (!status) {
      return res.status(403).json({
        status: false,
        message,
      });
    }

    if (validUser?.permission !== "user" && validUser?.id !== senderId) {
      return res.status(403).json({
        status: false,
        message: "You are not authorized to perform this action",
      });
    }

    // if (senderId === receiverId) { // return res.status(400).json({ // status: false, // message: "Sender and receiver cannot be the same", // }); // }

    const receiverUser = await getUserByID(receiverId);
    if (!receiverUser) {
      return res.status(404).json({
        status: false,
        message: "Receiver user not found",
      });
    }

    const content = await getEmarketById(contentId);
    if (!content) throw new Error("No correspondent found");
    if (content.is_blocked) throw new Error("Not allowed to send item");

    const tranx_id = await db.runTransaction(async (transaction) => {
      const getWalletRefByUserId = (userId: string) =>
        db.collection("wallet").doc(userId);
      const senderRef = getWalletRefByUserId(validUser?.id as string);
      const receiverRef = getWalletRefByUserId(receiverId);

      const senderDoc = await transaction.get(senderRef);
      const receiverDoc = await transaction.get(receiverRef);

      if (!senderDoc.exists || !receiverDoc.exists) {
        throw new Error("Sender or receiver wallet not found");
      }

      const senderData = senderDoc.data()!;
      const receiverData = receiverDoc.data()!;

      // Balance checks
      if (senderData.coin < coinAmount) {
        throw new Error("Insufficient coin balance");
      }
      if ((senderData.usd || 0) < usd) {
        throw new Error("Insufficient USD balance");
      }

      if ((senderData.wallet || 0) < nairaValue) {
        throw new Error("Insufficient wallet (naira) balance");
      }

      // Update sender
      transaction.update(senderRef, {
        coin: senderData.coin - coinAmount,
        usd: (senderData.usd || 0) - usd,
        wallet: (senderData.naira || 0) - nairaValue,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Update receiver
      transaction.update(receiverRef, {
        coin: (receiverData.coin || 0) + coinAmount,
        usd: (receiverData.usd || 0) + usd,
        wallet: (receiverData.naira || 0) + nairaValue,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Log transfer
      const transferLogRef = db.collection("giftTransfers").doc();
      transaction.set(transferLogRef, {
        id: transferLogRef.id,
        senderId,
        receiverId,
        coinAmount,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        contentId,
        contentTitle,
        type,
      });

      // Create sender transaction record
      const senderTxRef = db.collection("transactions").doc();
      transaction.set(senderTxRef, {
        id: senderTxRef.id,
        user_id: senderId,
        usd_amount: usd,
        loveCoin: coinAmount,
        nairaAmount: nairaValue,
        channel_id: contentId, // optional, if related to content
        provider: "internal", // since it’s a gift transfer, not Paystack
        customer: `${validUser?.first_name} ${validUser?.last_name}`,
        transaction_status: "completed",
        isClosed: true,
        ha_red: transferLogRef.id,
        type: "gift_sent",
        preBal: senderData.wallet,
        created: getDate(),
      });

      // Create receiver transaction record
      const receiverTxRef = db.collection("transactions").doc();
      transaction.set(receiverTxRef, {
        id: receiverTxRef.id,
        user_id: receiverId,
        usd_amount: usd,
        loveCoin: coinAmount,
        nairaAmount: nairaValue,
        channel_id: contentId,
        provider: "internal",
        customer: `${receiverUser?.first_name} ${receiverUser?.last_name}`,
        transaction_status: "completed",
        isClosed: true,
        ha_red: transferLogRef.id,
        type: "gift_received",
        preBal: receiverData.wallet,
        created: getDate(),
      });

      return transferLogRef.id;
    });


    return res.json({
      status: true,
      message: "Gift transfer successful",
      id: tranx_id,
    });
  } catch (error: any) {
    console.error("Gift transfer failed:", error.message);
    return res.status(400).json({
      status: false,
      message: error.message || "Gift transfer failed",
    });
  }
};
