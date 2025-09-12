import { Router } from "express";
import { authenticateToken } from "../auth/auth.controller";
import { getAdvertLof } from "../trasaction/transaction.controller";
import { approveAdvert, declineAdvert, getActiveAdverts, getAdvertByID } from "./user.controller";


export const AdvertRouter = (): Router => {
  const router = Router(); 
router.get("/", authenticateToken, getAdvertLof);
router.get("/:id", authenticateToken, getAdvertByID);
router.post("/:id/approve", authenticateToken, approveAdvert);
router.post("/:id/decline", authenticateToken, declineAdvert);
router.post("/active", getActiveAdverts)
  return router;
};
