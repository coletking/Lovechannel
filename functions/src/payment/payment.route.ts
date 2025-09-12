import { Router } from "express";
import { authenticateToken } from "../auth/auth.controller";
import {initializePayment } from "./payment.controller";


export const PaymentRouter = (): Router => {
  const router = Router();
  router.post("/initialize", authenticateToken, initializePayment)


  return router;
};
