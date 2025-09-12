import { Request, Response } from "express";
import admin from "firebase-admin";
import { getUserByID } from "../user/user.service";

export const getAdvertByID = async (req: Request, res: Response) => {
  const { id } = req.params;
  const database = admin.firestore();

  try {
    const advertDoc = await database.collection("advert").doc(id).get();
    
    if (!advertDoc.exists) {
      return res.status(404).json({ 
        error: "Advert not found",
        status: false 
      });
    }

    const advertData = { ...advertDoc.data(), id: advertDoc.id };
    
    return res.json({ 
      advert: advertData,
      status: true 
    });
  } catch (error) {
    console.error("Error fetching advert:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      status: false 
    });
  }
};

// Approve advert endpoint
export const approveAdvert = async (req: Request, res: Response) => {
  const { id } = req.params;
  const database = admin.firestore();
  const user = (req as any).user;

  // Check if user is admin
  if (user.role === "user") {
    return res.status(403).json({ 
      error: "Unauthorized. Admin access required.",
      status: false 
    });
  }

  const userData = await getUserByID(user.id)

  try {
    const advertDoc = await database.collection("advert").doc(id).get();
    
    if (!advertDoc.exists) {
      return res.status(404).json({ 
        error: "Advert not found",
        status: false 
      });
    }

    const advertData = advertDoc.data();
    
    if (advertData?.status === "Approved") {
      return res.json({
        message: "Advert is already approved",
        status: true
      });
    }
 

    // Update advert status to approved
    await database.collection("advert").doc(id).update({
      status: "Approved",
      approvedAt: admin.firestore.FieldValue.serverTimestamp(),
      approvedBy: userData.id,
      approvalFullName:`${userData.first_name} ${userData.last_name}`
    });

    // Move pending amounts to active amounts in user wallet
    await database.doc(`wallet/${advertData?.user_id}`).update({
      PendingBalance: admin.firestore.FieldValue.increment(-advertData?.nairaAmount),
      PendingloveCoin: admin.firestore.FieldValue.increment(-advertData?.loveCoin),
      Pendingusd: admin.firestore.FieldValue.increment(-advertData?.usd_amount),
      // Note: Amounts are already deducted from main balance during creation
      // and moved to pending, so we don't need to deduct again
    });

    return res.json({
      message: "Advert approved successfully",
      status: true
    });
  } catch (error) {
    console.error("Error approving advert:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      status: false 
    });
  }
};

// Decline advert endpoint
export const declineAdvert = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body; // Optional decline reason
  const database = admin.firestore();
  const user = (req as any).user;

  // Check if user is admin
  if (user.role !== "admin") {
    return res.status(403).json({ 
      error: "Unauthorized. Admin access required.",
      status: false 
    });
  }
  const userData = await getUserByID(user.id)

  try {
    const advertDoc = await database.collection("advert").doc(id).get();
    
    if (!advertDoc.exists) {
      return res.status(404).json({ 
        error: "Advert not found",
        status: false 
      });
    }

    const advertData = advertDoc.data();
    
    if (advertData?.status === "Declined") {
      return res.json({
        message: "Advert is already declined",
        status: true
      });
    }

    // Update advert status to declined
    await database.collection("advert").doc(id).update({
      status: "Declined",
      declinedAt: admin.firestore.FieldValue.serverTimestamp(),
      declinedBy: user.id,
      declineFullName:`${userData.first_name} ${userData.last_name}`,
      declineReason: reason || "No reason provided"
    });

    // Return pending amounts back to user's main wallet
    await database.doc(`wallet/${advertData?.user_id}`).update({
      PendingBalance: admin.firestore.FieldValue.increment(-advertData?.nairaAmount),
      PendingloveCoin: admin.firestore.FieldValue.increment(-advertData?.loveCoin),
      Pendingusd: admin.firestore.FieldValue.increment(-advertData?.usd_amount),
      // Return amounts to main balance
      wallet: admin.firestore.FieldValue.increment(advertData?.nairaAmount),
      coin: admin.firestore.FieldValue.increment(advertData?.loveCoin),
      usd: admin.firestore.FieldValue.increment(advertData?.usd_amount),
    });

    return res.json({
      message: "Advert declined successfully. Funds returned to user.",
      status: true
    });
  } catch (error) {
    console.error("Error declining advert:", error);
    return res.status(500).json({ 
      error: "Internal server error",
      status: false 
    });
  }
};

// Cron job function to close expired adverts
export const closeExpiredAdverts = async () => {
  const database = admin.firestore();
  const now = new Date();
  
  try {
    // Get all active adverts
    const activeAdvertsQuery = await database
      .collection("advert")
      .where("status", "==", "Approved")
      .where("isClosed", "==", false)
      .get();

    const batch = database.batch();
    let updatedCount = 0;

    activeAdvertsQuery.forEach((doc) => {
      const advertData = doc.data();
      const endDate = new Date(advertData.approvedAt);
      
      // Check if advert has expired
      if (endDate < now) {
        batch.update(doc.ref, {
          isClosed: true,
          closedAt: admin.firestore.FieldValue.serverTimestamp(),
          closedReason: "Expired"
        });
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      await batch.commit();
      console.log(`Closed ${updatedCount} expired adverts at ${now.toISOString()}`);
    } else {
      console.log(`No expired adverts found at ${now.toISOString()}`);
    }

    return { success: true, closedCount: updatedCount };
  } catch (error:any) {
    console.error("Error closing expired adverts:", error);
    return { success: false, error: error.message };
  }
};


// Get all approved and active adverts
export const getActiveAdverts = async (req: Request, res: Response) => {
  const database = admin.firestore();

  try {
    const advertsSnapshot = await database
      .collection("advert")
      .where("status", "==", "Approved")
      .where("isClosed", "==", false)
      .get();

    if (advertsSnapshot.empty) {
      return res.status(200).json({
        message: "No active adverts available",
        status: true,
        adverts: []
      });
    }

    const adverts = advertsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.status(200).json({
      message: "Active adverts fetched successfully",
      status: true,
      adverts,
    });
  } catch (error) {
    console.error("Error fetching active adverts:", error);
    return res.status(500).json({
      error: "Internal server error",
      status: false,
    });
  }
};
