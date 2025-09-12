import * as admin from "firebase-admin";
import { getFirebaseId } from "../utils";

export const getGiftByIdService = async (giftId: string) => {
  const database = admin.firestore();
  try {
    const giftDoc = await database.collection("gifts").doc(giftId).get();
    if (!giftDoc.exists) {
      throw new Error("Gift not found");
    }
    return { id: giftDoc.id, ...giftDoc.data() };
  } catch (error) {
    console.error("Error fetching gift by ID:", error);
    throw error;
  }
};

export const getGiftsService = async () => {
  const database = admin.firestore();
  try {
    const giftsSnapshot = await database.collection("gifts").get();
    if (giftsSnapshot.empty) {
      throw new Error("No gifts found");
    }
    const gifts = giftsSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return gifts;
  } catch (error) {
    console.error("Error fetching gifts:", error);
    throw error;
  }
};

export const deleteGiftService = async (giftId: string) => {
  const database = admin.firestore();
  try {
    const giftDoc = await database.collection("gifts").doc(giftId).get();
    if (!giftDoc.exists) {
      throw new Error("Gift not found or failed to delete");
    }
    await database.collection("gifts").doc(giftId).delete();
    return true; // Return true if deletion was successful
  } catch (error) {
    console.error("Error deleting gift:", error);
    throw error;
  }
};



export const createGiftService = async (
  name: string,
  description: string,
  amount: number,
  imageUrl: string
) => {
  const database = admin.firestore();
  try {
    const getID = await getFirebaseId()
    const newGift = {
      id: getID,
      name,
      description,
      amount,
      imageUrl,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await database.collection("gifts").doc(getID).set(newGift);

    return { getID, ...newGift };
  } catch (error) {
    console.error("Error creating gift:", error);
    throw error;
  }
};



export const updateGiftService = async (giftid:string, name:string, description:string, amount:number, image:string) => {
  const database = admin.firestore();
  try {
    const giftRef = database.collection("gifts").doc(giftid);

    const giftDoc = await giftRef.get();
    if (!giftDoc.exists) {
      throw new Error("Gift not found");
    }

   
    const updatedGift = {
      name,
      description,
      amount,
      imageUrl:image,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    await giftRef.update(updatedGift);

    return { id: giftid, ...updatedGift };
  } catch (error) {
    console.error("Error updating gift:", error);
    throw error;
  }
};