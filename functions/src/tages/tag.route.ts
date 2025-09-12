import { Router } from "express";
import { DeleteTags, addTageToUserDocument, createTagM, createTage, getAllForRegistration, getAllTag, getTag } from "./tag.controller";
import { authenticateToken } from "../auth/auth.controller";



export const tagRouter = (): Router => {
  const router = Router();
  router.post("/", authenticateToken, createTage)
  router.post("/save", authenticateToken, addTageToUserDocument)
  router.delete("/", authenticateToken, DeleteTags)
  router.get("/manuel", createTagM)
  router.get("/", getAllTag)
  router.get("/registration", authenticateToken, getAllForRegistration)
  router.get("/:name", getTag)
  
  return router;
};
