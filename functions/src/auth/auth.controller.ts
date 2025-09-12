import { NextFunction, Request, Response } from "express";
import { getUserByEmail, getUserByID } from "../user/user.service";
import { keystore } from "../config/firebase";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import admin from "firebase-admin";
import { UserPayload } from "../types/express";
import {
  getMonitoryRate,
  getWorldRate,
  verifyTransaction,
} from "./auth.service";
import crypto from "crypto";
import { getDate } from "../utils";

export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    const user = await getUserByEmail(email);
    if (!user) {
      return res.json({
        message: "Email or password is incorrect",
        status: false,
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.json({
        message: "Email or password is incorrect",
        status: false,
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.accountType },
      keystore.secretKey,
      { expiresIn: "30m" }
    );

    return res.json({
      message: "Login successful",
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
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.headers["authorization"]?.split(" ")[1];
  // console.log(token)
  if (!token) {
    res.sendStatus(403); // Forbidden
    return;
  }

  jwt.verify(token, keystore.secretKey, async (err: any, user: any) => {
    //console.log(err)
    if (err) {
      if (err.name === "TokenExpiredError") {
        // Decode the token to get the user ID
        const decodedToken: any = jwt.decode(token);
        const userId = decodedToken?.id;
        if (!userId) {
          res.sendStatus(403); // Forbidden
          return;
        }

        try {
          // Check if the user exists and is not suspended
          const userRecord = await getUserByID(userId);
          if (!userRecord || !userRecord.isActive) {
            res.sendStatus(403); // Forbidde
            return;
          }

          // Reauthorize the user
          req.user = {
            id: userId,
            role: decodedToken.role,
            email: decodedToken.email,
          } as UserPayload;
          next(); 
        } catch (dbError) {
          console.error(dbError);
          res.sendStatus(500); // Internal Server Error
        }
      } else {
        res.sendStatus(403); // Forbidden
      }
    } else {
      req.user = user as UserPayload;
      next();
    }
  });
};

export const authorizeRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
   
    if (!req.user || !roles.includes(req.user.role)) {
    
      return res.sendStatus(403); // Forbidden
    }
    next();
    return;
  };
};

export const authenticateAdminToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) {
    res.sendStatus(403); // Forbidden
    return;
  }

  jwt.verify(token, keystore.secretKey, async (err: any, user: any) => {
    if (err) {
      if (err.name === "TokenExpiredError") {
        // Decode the token to get the user ID
        const decodedToken: any = jwt.decode(token);
        const userId = decodedToken?.id;
        if (!userId) {
          console.log("i run here3");
          res.sendStatus(403); // Forbidden
          return;
        }

        try {
          // Check if the user exists and is not suspended
          const userRecord = await getUserByID(userId);
          const allowUser = ["admin", "super_admin"];
          if (
            !userRecord ||
            !userRecord.isActive ||
            !allowUser.includes(userRecord.accountType)
          ) {
            console.log("i run here");
            res.sendStatus(403); // Forbidde
            return;
          }

          // Reauthorize the user
          req.user = {
            id: userId,
            role: decodedToken.role,
            email: decodedToken.email,
          } as UserPayload;
          next();
        } catch (dbError) {
          console.error(dbError);
          res.sendStatus(500); // Internal Server Error
        }
      } else {
        res.sendStatus(403); // Forbidden
      }
    } else {
      const { role } = user;
      const allowUser = ["admin", "super_admin"];

      if (!allowUser.includes(role)) {
        res.sendStatus(403); // Forbidden if user account type is not allowed
        return;
      }
      req.user = user as UserPayload;
      next();
    }
  });
};

export const checkToken = (req: Request, res: Response) => {
  res.json({
    message: "Token is valid",
    status: true,
    user: req.user,
  });
};

export const reauthorizeUser = async (req: Request, res: Response) => {
  const { email } = req.body;

  try {
    const user = await getUserByEmail(email);
    if (!user) {
      return res.json({
        message: "User not found",
        status: false,
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.accountType },
      keystore.secretKey,
      { expiresIn: "30m" }
    );

    return res.json({
      message: "User reauthorized",
      token,
      status: true,
    });
  } catch (error: any) {
    return res.json({
      message: error.message,
      status: false,
    });
  }
};

export const manageCoinRate = async (req: Request, res: Response) => {
  //const database = admin.firestore();
  const { amount } = req.body;
  const user = req.user as UserPayload;
  if (!user) {
    return res.json({ status: false, message: "Unauthorized" });
  }
  const rate = await getMonitoryRate();
  const Global = await getWorldRate();
  if (!rate) {
    const rateData = {
      id: "12345678sdfhj34r567dfhj23456dfnwer345345",
      rate: amount,
      usd: Global.USD,
      ng: Global.NGN,
      additionalDollar: 100,
    };
    await admin.firestore().doc(`monitoryRate/${rateData.id}`).set(rateData);
    return res.json({
      status: true,
      message: "rate updated",
    });
  }

  const rateData = {
    id: "12345678sdfhj34r567dfhj23456dfnwer345345",
    rate: rate.rate,
    usd: Global.USD,
    ng: Global.NGN,
  };
  await admin.firestore().doc(`monitoryRate/${rateData.id}`).update(rateData);
  return res.json({
    status: true,
    message: "rate updated",
  });
};

export const newmanageCoinRate = async (req: Request, res: Response) => {
  //const database = admin.firestore();

  const { dollar, loveAmount, promotionFee, ads, AdsMaxDay } = req.body;
  const user = req.user as UserPayload;

  if (!user) {
    return res.json({ status: false, message: "Unauthorized" });
  }
  if (user.role !== "super_admin") {
    return res.json({ status: false, message: "Unauthorized admin type" });
  }

  if (isNaN(dollar) || isNaN(loveAmount) || isNaN(ads) || isNaN(AdsMaxDay)) {
    return res.json({ status: false, message: "Invalid input" });
  }
  const rate = await getMonitoryRate();

  const Global = await getWorldRate();
  if (!rate) {
    const rateData = {
      id: "12345678sdfhj34r567dfhj23456dfnwer345345",
      rate: loveAmount,
      usd: Global.USD,
      ng: Global.NGN,
      additionalDollar: dollar,
      promotionFee: promotionFee,
      ads: ads,
      AdsMaxDay: AdsMaxDay,
    };
    await admin.firestore().doc(`monitoryRate/${rateData.id}`).set(rateData);
    return res.json({
      status: true,
      message: "rate updated",
    });
  }

  const rateData = {
    id: "12345678sdfhj34r567dfhj23456dfnwer345345",
    rate: loveAmount ? loveAmount : rate.rate,
    usd: Global.USD,
    ng: Global.NGN,
    additionalDollar: dollar ? dollar : rate.additionalDollar,
    promotionFee: promotionFee ? promotionFee : rate.promotionFee,
    ads: ads ? ads : rate.ads,
    AdsMaxDay: AdsMaxDay ? AdsMaxDay : rate.AdsMaxDay,
  };
  await admin.firestore().doc(`monitoryRate/${rateData.id}`).update(rateData);
  return res.json({
    status: true,
    message: "rate updated",
  });
};

export const getAllRate = async (req: Request, res: Response) => {
  const user = req.user as UserPayload;
  if (!user) {
    return res.json({ message: "Unauthorized" });
  }
  try {
    // Fetch user data from Firestore or your database
    const userDoc = await admin
      .firestore()
      .doc(`monitoryRate/12345678sdfhj34r567dfhj23456dfnwer345345`)
      .get();

    if (!userDoc.exists) {
      return res.status(404).json({ message: "Rate not found" });
    }
    const userData = userDoc.data();
    return res.json({
      message: "Rate data retrieved successfully",
      user: userData,
      status: true,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: "Failed to retrieve Rate data",
      error: error.message,
      status: false,
    });
  }
};

const secret = keystore.paystackKey;

export const PaystackWebhook = async (req: Request, res: Response) => {
  try {
    // Step 1: Verify the Paystack signature
    const hash = crypto
      .createHmac("sha512", secret)
      .update(JSON.stringify(req.body))
      .digest("hex");
    console.log(hash);
    // console.log(req.headers["x-paystack-signature"]);
    if (hash !== req.headers["x-paystack-signature"]) {
      return res.status(400).send("Invalid signature");
    }

    const event = req.body;

    const transactionId = event.data.reference;
    const email = event.data.customer.email;
    const users = await getUserByEmail(email);

    if (!users) {
      return res.status(404).send("User not found");
    }

    if (!users.isActive) {
      return res.status(404).send("User not found");
    }
    const database = admin.firestore();

    const transactionRef = database.doc(`transaction/${transactionId}`);

    const userRef = database.doc(`wallet/${users.id}`);
    await database.runTransaction(async (transaction) => {
      // console.log("transactionId",transaction)
      const transactionSnapshot = await transaction.get(transactionRef);

      const trans: any = transactionSnapshot.data();

      if (trans && trans.isClosed) {
        throw new Error("close transaction");
      }

      if(trans.transaction_status === "credited"){
        throw new Error("Transaction already processed");
      }
      const verify = await verifyTransaction(transactionId);

      const fields = verify.metadata.custom_fields;
      const usdField = fields.find((f: any) => f.display_name === "USD");
      const loveCoinField = fields.find(
        (f: any) => f.display_name === "LoveCoin"
      );
      const nairaField = fields.find(
        (f: any) => f.display_name === "Naira Amount"
      );

      const usdAmount = usdField?.value?.usd;
      const loveCoinAmount = loveCoinField?.value?.loveCoin;
      const nairaAmount = nairaField?.value?.nairaAmount;
      if (!usdField || !loveCoinField || !nairaField) {
        throw new Error("close transaction");
      }

      if (verify.status !== "success") {
        throw new Error("close transaction");
      }

      transaction.update(transactionRef, {
        isClosed: true,
        transaction_status: "credited",
        closeDate: getDate(),
      });
      // Update user balances
      await transaction.update(userRef, {
        wallet: admin.firestore.FieldValue.increment(nairaAmount), // Assuming wallet is Naira
        usd: admin.firestore.FieldValue.increment(usdAmount),
        coin: admin.firestore.FieldValue.increment(loveCoinAmount),
      });
    });
    return res.send(200);
  } catch (error: any) {
    console.log(error.message);
    if (error.message === "Transaction already processed") {
      return res.status(400).send("Transaction already processed");
    }
    return res.status(500).send(error.message);
  }
};
