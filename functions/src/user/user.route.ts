import { Router } from "express";
import {
  AccountStatus,
  ResetPassword,
  createAdmin,
  createNewUserRegistrtaion,
  createStaffAdmin,
  fundUserAccount,
  getUser,
  getUserById,
  getUserWalletByID,
  getUsers,
  getUsersLogs,
  getUsersWallet,
  setNewPassord,
  verifyAdminAccount,
  verifyUserEmail,
} from "./user.controller";
import { authenticateAdminToken, authenticateToken } from "../auth/auth.controller";

export const userRouter = (): Router => {
  const router = Router();
  router.post("/", createNewUserRegistrtaion);
  router.post("/admin", createStaffAdmin);
  router.post("/admin/verify", verifyAdminAccount);
  router.post("/account-status", authenticateAdminToken, AccountStatus);
  router.post("/fund-account",authenticateAdminToken, fundUserAccount)
  router.post("/verify", authenticateToken, verifyUserEmail);
  router.post("/super_admin", createAdmin);
  router.post("/reset-password", ResetPassword);
  router.post("/reset-password/set", setNewPassord);
  router.post("/logs", authenticateAdminToken, getUsersLogs);
  router.get("/", getUsers);
  router.get("/get-user", authenticateToken, getUser);
  router.get("/:id", authenticateToken, getUserById)
  router.get("/wallet", getUsersWallet);
  router.get("/wallet/:id", authenticateToken, getUserWalletByID)
  
  return router;
};
