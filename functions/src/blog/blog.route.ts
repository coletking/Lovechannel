import { Router } from "express";
import {
  addComment,
  addImpressionAndView,
  addReply,
  ApprovedContent,
  creatBlogCategory,
  createBlog,
  DeleteBlog,
  DeleteCategory,
  deleteComment,
  DeleteContent,
  deleteReply,
  DisApprovedContent,
  dislikeContent,
  editComment,
  editReply,
  getAdminContents,
  getAllBlogCategory,
  getBlogByID,
  getBlogCategoryByID,
  getComments,
  getImpressionsAndViews,
  getLikes,
  getPaginatedContents,
  getRecentPost,
  getRelatedBlog,
  getReplies,
  likeContent,
} from "./blog.controller";
import { authenticateAdminToken, authenticateToken } from "../auth/auth.controller";
 
export const blogRouter = (): Router => {
  const router = Router();
  router.post("/create", authenticateToken, createBlog);
  router.post("/", authenticateAdminToken, creatBlogCategory);
  router.post("/post", authenticateToken, getBlogByID);
  router.post("/delete", authenticateToken, DeleteContent);
  router.get("/",  getAllBlogCategory);
  router.delete("/", authenticateAdminToken, DeleteCategory);
  router.delete('/:blogId', authenticateToken, DeleteBlog);
  router.get("/:id", authenticateAdminToken, getBlogCategoryByID);
  router.get("/recent/post", authenticateToken, getRecentPost);
  router.get("/related/post", authenticateToken, getRelatedBlog);
  router.get("/all/post", authenticateToken, getPaginatedContents);
  router.post("/content/:videoId/comments", authenticateToken, addComment);
  router.post('/addImpressionAndView/:videoId', authenticateToken, addImpressionAndView)
  router.put(
    "/content/:videoId/comments/:commentId",
    authenticateToken,
    editComment
  );
  router.delete(
    "/content/:videoId/comments/:commentId",
    authenticateToken,
    deleteComment
  );
  router.put(
    "/content/:videoId/comments/:commentId/replies/:replyId",
    authenticateToken,
    editReply
  );
  router.delete(
    "/content/:videoId/comments/:commentId/replies/:replyId",
    authenticateToken,
    deleteReply
  );
  router.post(
    "/content/:videoId/comments/:commentId/replies",
    authenticateToken,
    addReply
  );
  router.get('/videos/:videoId/impressions-views', authenticateToken, getImpressionsAndViews);
  router.get('/content/:videoId/comments', authenticateToken, getComments);
  router.get('/content/:videoId/comments/:commentId/replies', getReplies);
  router.post("/like", authenticateToken, likeContent);
  router.get("/likes/:content_id", getLikes);
  router.post("/dislike", authenticateToken, dislikeContent);
  router.get('/admin/contents', authenticateAdminToken, getAdminContents);
  router.get('/approved-contents/:videoId', authenticateAdminToken, ApprovedContent);
  router.get('/disapproved-contents/:videoId/:channel_id', authenticateAdminToken, DisApprovedContent);
  return router;
};

