import { Router } from "express";
import {
  addComment,
  addImpressionAndView,
  addReply,
  addToHistory,
  appealDecision,
  ApprovedContent,
  checkIfContentSaved,
  createChannel,
  createnewChannel,
  deactivateChannel,
  deleteComment,
  DeleteContent,
  deleteHistoryContent,
  deleteReply,
  deleteSavedContent,
  DisApprovedContent,
  dislikeContent,
  downloadItem,
  EditChannelBannerOrLogo,
  EditChannelChannel,
  editComment,
  editReply,
  getAdminAppeal,
  getAdminContents,
  getAllFollowers,
  getAllSubscribers,
  getAppealById,
  getChannelByID,
  getChannelContents,
  getComments,
  getContentByID,
  getContentscount,
  getContentyByID,
  getDislikes,
  getImpressionsAndViews,
  getLikes,
  getPaginatedContents,
  getRelatedContents,
  getReplies,
  getReportByID,
  getReportData,
  getSelectedCategoryTage,
  isSubscribed,
  likeContent,
  ReportChennel,
  ReportDecision,
  saveAppeal,
  SavedContent,
  subscribeChannel,
  userFollowers,
} from "./channel.controller";
import { authenticateAdminToken, authenticateToken } from "../auth/auth.controller";

export const channelRouter = (): Router => {
  const router = Router();
  router.post("/", authenticateToken, createChannel);
  router.post("/edit-banner-image", authenticateToken, EditChannelBannerOrLogo);
  router.post(
    "/edit-channel-information",
    authenticateToken,
    EditChannelChannel
  );
  router.post("/get-content", authenticateToken, getContentByID);
  router.post("/delete", authenticateToken, DeleteContent);
  router.post("/subscribe", authenticateToken, subscribeChannel);
  router.post("/followers", authenticateToken, userFollowers);
  router.post("/like", authenticateToken, likeContent);
  router.get("/likes/:content_id", getLikes);
  router.post("/dislike", dislikeContent);
  router.post("/new/channel", authenticateToken, createnewChannel)
  router.post('/history/:videoId', authenticateToken, addToHistory);
  router.post('/saved-content/:videoId', authenticateToken, SavedContent);
  router.post('/appeals', authenticateToken, saveAppeal);
  router.post("/content/:videoId/comments", authenticateToken, addComment); 
  router.post('/addImpressionAndView/:videoId', authenticateToken, addImpressionAndView)
  router.post('/report/content', authenticateToken, ReportChennel)
  
  // Edit an existing comment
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
  router.get("/dislikes/:content_id", getDislikes);
  router.get("/followers/:contentId", authenticateToken, getAllFollowers);
  router.get("/subscribers/:contentId", authenticateToken, getAllSubscribers);
  router.get(
    "/isSubscribed/:channel_Id/:userId",
    authenticateToken,
    isSubscribed
  );
  router.get('/videos/:videoId/impressions-views', authenticateToken, getImpressionsAndViews);
  router.get('/content/:videoId/comments', authenticateToken, getComments);
  router.get("/tag-category/:type", authenticateToken, getSelectedCategoryTage);
  router.get("/profile/:id", authenticateToken, getChannelByID);
  router.get("/all/content", authenticateToken,  getPaginatedContents);
  router.get("/content/count/", authenticateToken, getContentscount);
  router.get("/content", authenticateToken, getChannelContents);
  router.get("/related/content", authenticateToken, getRelatedContents);
  router.get('/content/:videoId/comments/:commentId/replies', getReplies);
  router.get('/download/:videoId/:userid', downloadItem);
  router.get('/check-content/:videoId',authenticateToken, checkIfContentSaved);
  router.delete('/delete-saved/:videoId', authenticateToken, deleteSavedContent);
  router.delete('/delete-history/:videoId', authenticateToken, deleteHistoryContent); 
  router.get('/admin/contents', authenticateAdminToken, getAdminContents);
  router.get('/admin/appeals', authenticateAdminToken, getAdminAppeal);
  router.post('/admin/decision', authenticateAdminToken, appealDecision);
  router.get('/approved-contents/:videoId', authenticateAdminToken, ApprovedContent);
  router.get('/disapproved-contents/:videoId/:channel_id', authenticateAdminToken, DisApprovedContent);
  router.get('/appeal/:appealId', authenticateToken, getAppealById); 
  router.get('/report',authenticateAdminToken, getReportData);
  router.get("/get/report/:reportId/:channelId", authenticateAdminToken, getReportByID);
  router.get("/show_content_id/:id", authenticateToken, getContentyByID);
  router.post("/report/decision", authenticateAdminToken, ReportDecision) ;
  router.post("/:id/deactivate", deactivateChannel)
  // router.get("/content/types", getContentsByTypes);
  return router; 
};


 