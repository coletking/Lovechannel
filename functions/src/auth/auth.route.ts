import { Router } from "express";
import { authenticateAdminToken, authenticateToken, getAllRate, loginUser, manageCoinRate, newmanageCoinRate, PaystackWebhook } from "./auth.controller";
import { handleGiftTransfer, handleGiftTransferEmarket } from "../payment/payment.controller";

export const AuthRouter = (): Router => {
  const router = Router();
  
  router.post("/login", loginUser); 
  router.post("/manage-rate",authenticateAdminToken, manageCoinRate);
  router.post("/newmanage",authenticateAdminToken, newmanageCoinRate);
  router.get("/rate",authenticateToken, getAllRate);
  router.post("/paystackWebhook/123456789asdfw23e4r5t6y7u8", PaystackWebhook);
    router.post('/download/payment', authenticateToken, handleGiftTransfer);
    router.post('/emarket/payment', authenticateToken, handleGiftTransferEmarket);

  return router;
};

 