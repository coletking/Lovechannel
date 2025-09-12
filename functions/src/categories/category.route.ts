import { Router } from "express";
import {
  createMainCategory,
  createSubCategory,
  DeleteCategory,
  DeleteSubCategory,
  editCategory,
  editSubCategory,
  getAllBlogSubCategory,
  getAllCategory,
  getAllSubCategory,
  getCategoryById,
  getSubCategoryByName,
} from "./category.controller";
import { authenticateAdminToken, authenticateToken } from "../auth/auth.controller";

export const categoryRouter = (): Router => {
  const router = Router();
  router.post("/",authenticateAdminToken, createMainCategory)
  router.post("/sub-category", authenticateAdminToken, createSubCategory);
  router.put("/",authenticateAdminToken, editCategory);
  router.put("/subCategory",authenticateAdminToken, editSubCategory);
  router.delete('/subCategory/delete-category', DeleteSubCategory);
  router.delete('/delete-category', DeleteCategory);
  router.get("/", getAllCategory);
  router.get("/sub-category/:SubID", authenticateToken, getAllSubCategory);
   router.get("/blog/sub-category", authenticateToken, getAllBlogSubCategory)
  router.get("/sub-category/:name", getSubCategoryByName);
  router.get("/:id", getCategoryById);
  return router;
};

