import { Router } from "express";
import { createGift, deleteGift, getGiftById, getGifts, updateGift } from "./gift.controller";
import { authenticateAdminToken, authenticateToken } from "../auth/auth.controller";


export const giftRouter = (): Router => {
  const router = Router();

  router.post("/",authenticateAdminToken, createGift);

  // Get all gifts
  router.get("/", authenticateToken, getGifts);
  
  // Get a gift by ID
  router.get("/:id", authenticateToken, getGiftById);
  
  // Update a gift by ID
  router.put("/:giftId", authenticateAdminToken, updateGift);
  
  // Delete a gift by ID
  router.delete("/:giftId", authenticateAdminToken, deleteGift);
  return router;
};

