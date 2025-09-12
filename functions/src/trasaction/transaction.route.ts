import { Router } from "express";
import { createAdvertRequest, createTransaction, getAdvertLof, getContactMessage, getTransaction, getTransactionByID, handleWithdrawalStatus, saveContactForm, sendGift } from "./transaction.controller";
import { authenticateToken } from "../auth/auth.controller";


export const transactionRouter = (): Router => {
  const router = Router();

  router.post("/", authenticateToken, createTransaction)
  router.post("/advert/create", authenticateToken, createAdvertRequest)
  router.post("/account-status", authenticateToken, handleWithdrawalStatus) 
  router.post("/contact", saveContactForm) 
  router.post("/gift",authenticateToken, sendGift) 
  router.get("/", authenticateToken, getTransaction)
  router.get("/advert", authenticateToken, getAdvertLof)
  router.get("/:appealId", authenticateToken, getTransactionByID)
  router.get("/send/message", authenticateToken, getContactMessage)
  
 
  return router;
  
}; 