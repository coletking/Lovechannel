import { Router } from "express";
import { authenticateAdminToken, authenticateToken } from "../auth/auth.controller";
import { ApprovedContent, createEmarket, DisApprovedContent, getAllServices, getEmarketData, getNotifications, getServiceID, getServices, getUserMessages, markNotificationAsRead, sendMessage } from "./Emarket.controller";


export const EmarketRouter = (): Router => {
  const router = Router();

  router.post("/", authenticateToken, createEmarket)
  router.post("/send/message", authenticateToken, sendMessage)
  router.post('/mark-notification-as-read', authenticateToken, markNotificationAsRead)
  router.get("/", authenticateToken, getServices)  
  router.get("/all", getAllServices) 
  router.get("/:Id", authenticateToken, getServiceID)
  router.get("/:category", authenticateToken, getServiceID)
  router.get("/dashboard/message", authenticateToken, getUserMessages)
  router.get("/view/new/notifications", authenticateToken, getNotifications) 
  router.get('/admin/getAll', authenticateToken, getEmarketData) 
  router.get('/approved-contents/:videoId', authenticateAdminToken, ApprovedContent);
  router.get('/disapproved-contents/:videoId/:channel_id', authenticateAdminToken, DisApprovedContent);
  return router;
   
};   