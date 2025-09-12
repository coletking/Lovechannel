import { Request, Response } from "express";
import admin from "firebase-admin";
import { BlogCatgory, getBlogById, getBlogCategoryById } from "./blog.service";
import { badWordChecker, getChannelID, uploadContent } from "../channel/channel.service";
import { getDate, getFirebaseId } from "../utils";
import { getUserByID } from "../user/user.service";
//import { getUserByID } from "../user/user.service";

export const creatBlogCategory = async (req: Request, res: Response) => {
  const { name } = req.body;
  if (!name) {
    return res.json({
      status: false,
      message: "payload error",
      data: null,
    });
  }

  const createdData = await BlogCatgory(name);
  if (!createdData) {
    return res.json({
      status: false,
      message: "error creating tag or tag already exist",
      data: null,
    });
  }
  return res.json({
    status: true,
    message: "Category created successfully",
    data: null,
  });
};

export const getAllBlogCategory = async (req: Request, res: Response) => {
  const database = admin.firestore();
  try {
    let query = database.collection("blogCategory");

    const querySnapshot = await query.get();

    const blog: any[] = [];
    querySnapshot.forEach((doc) => {
      const tag = { ...doc.data(), id: doc.id };
      blog.push(tag);
    });
    const limitedblog = blog;
    return res.json({
      status: true,
      message: "Category fetched successfully",
      data: limitedblog,
      count: limitedblog.length,
    });
  } catch (error) {
    console.error("Error fetching blog:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const DeleteCategory = async (req: Request, res: Response) => {
  const { CateoryID } = req.body;
  const category = await getBlogCategoryById(CateoryID);
  if (!category) {
    return res.json({
      status: false,
      message: "No Category found",
    });
  }
  await admin.firestore().doc(`blogCategory/${CateoryID}`).delete();
  return res.json({
    status: true,
    message: "Category deleted successfully",
    data: null,
  });
};

export const getBlogCategoryByID = async (req: Request, res: Response) => {
  const { id } = req.params;
  const doc = await admin.firestore().doc(`blogCategory/${id}`).get();
  const cat = doc.exists ? doc.data() : null;
  return res.json({
    message: "success",
    cat,
    status: true,
  });
};

export const createBlog = async (req: Request, res: Response) => {
  const { image, title, category, keywords, reference, publishedBy, content } =
    req.body;
  const user = req.user;
  // Validate title
  if (!image) {
    return res.status(400).json({ message: "Image is required." });
  }
  const check = await badWordChecker(title);
  if (!title || title.length > 100 || !check) {
    return res.status(400).json({
      status: false,
      message:
        "Invalid title. It must be under 100 characters and free of bad words.",
    });
  }

  const check1 = await badWordChecker(publishedBy);
  if (!publishedBy || publishedBy.length > 30 || !check1) {
    return res.status(400).json({
      status: false,
      message:
        "Invalid 'Published By'. It must be under 30 characters and free of bad words.",
    });
  }
  const check2 = await badWordChecker(reference);
  if (reference && (reference.length > 30 || !check2)) {
    return res.status(400).json({
      status: false,
      message:
        "Invalid reference. It must be under 30 characters and free of bad words.",
    });
  }
  const checke = await badWordChecker(content);
  if (!content || content.split(" ").length > 2000 || !checke) {
    return res.status(400).json({
      status: false,
      message:
        "Invalid content. It must be under 2000 words and free of bad words.",
    });
  }

  if (/(http|https):\/\/[^\s]+/.test(content)) {
    return res.status(400).json({
      status: false,
      message: "Content contains links, which are not allowed.",
    });
  }

  const channel = await getChannelID(user?.id as string)
  if(!channel.isActive){
    return res.status(400).json({
      status: false,
      message: "Channel suspended",
    });
  }
  const blogImage = await uploadContent(image, "image");
  // Firestore save logic
  const blogData = {
    id: await getFirebaseId(),
    title,
    category,
    keywords,
    reference,
    publishedBy,
    channel,
    content,
    isReported:false,
    isApprove: true,
    approvedBy: "",
    views: 0,
    likes: 0,
    userId: user?.id,
    image: blogImage,
    createdAt: getDate(),
     live_status:"under review"
  };
  try {
    await admin.firestore().doc(`blog/${blogData.id}`).set(blogData);
    return res.status(201).json({
      status: true,
      message: "Blog created successfully.",
      data: blogData,
    });
  } catch (error) {
    console.error("Error creating blog:", error);
    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};

export const DeleteBlog = async (req: Request, res: Response) => {
  const { blogId } = req.params;
  const blog = await getBlogById(blogId);
  if (!blog) {
    return res.json({
      status: false,
      message: "No blog found",
    });
  }

  if (blog.image) {
    const url = new URL(blog.image[0]);
    const fileName = decodeURIComponent(
      url.pathname.split("/").pop() as string
    );
    //  const filePath = extractFilePathFromUrl(category.image);
    await admin
      .storage()
      .bucket()
      .file(fileName as string)
      .delete();
  }

  await admin.firestore().doc(`blog/${blogId}`).delete();

  return res.json({
    status: true,
    message: "Category and its subcategories deleted successfully",
    data: null,
  });
};
export const getPaginatedContents = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = parseInt(req.query.limit as string, 10) || 50;
  const category = req.query.category ? req.query.category.toString() : null;
  const userId = req.query.user_id ? req.query.user_id.toString() : null;
  const pageToken = req.query.pageToken ? req.query.pageToken.toString() : null; // Get the pageToken

  try {
    let contentQuery = database.collection("blog").orderBy("createdAt", "desc");

    // Filter by category if provided
    if (category && category !== undefined) {
      contentQuery = contentQuery.where("category", "==", category);
    }
    // Filter by user_id if provided
    if (userId) {
      contentQuery = contentQuery.where("userId", "==", userId);
    }

    // // Use pageToken to start query after a specific document
    if (pageToken) {
      const snapshot = await database.doc(`blog/${pageToken}`).get();
      if (snapshot.exists) {
        contentQuery = contentQuery.startAfter(snapshot);
      }
    }

    // Limit the number of documents fetched
    contentQuery = contentQuery.limit(limit);

    // Get total count of documents matching the query
    const totalSnapshot = await contentQuery.get();
    const totalCount = totalSnapshot.size;

    // Get the paginated snapshot of contents
    const paginatedSnapshot = await contentQuery.get();
    const contents: any[] = paginatedSnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));
    return res.json({ contents, totalCount });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getRelatedBlog = async (req: Request, res: Response) => {
  // const userid = req.user;
  const database = admin.firestore();
  const limit = 12; // Fixed limit for grid display
  const category = req.query.category ? req.query.category.toString() : null;

  //const user = await getUserByID(userid?.id as string);
  try {
    let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> =
      database.collection("blog").orderBy("createdAt", "desc");
    console.log(category);
    if (category) {
      query = query.where("category", "==", category);
    }
    // if (user.tags && user.tags.length > 0) {
    //   query = query.where(
    //     "keywords",
    //     "array-contains-any",
    //     user.tags.splice(0.1)
    //   );
    // }
    const querySnapshot = await query.get();
    const contents: any[] = [];

    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });

    const shuffledContents = contents.sort(() => 0.5 - Math.random());
    const paginatedContents = shuffledContents.slice(0, limit);

    return res.json({ contents: paginatedContents });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getRecentPost = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 12; // Fixed limit for grid display
  //const category = req.query.category ? req.query.category.toString() : null;

  try {
    let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> =
      database.collection("blog").orderBy("createdAt", "desc");
    // if (category) {
    //   query = query.where("category", "==", category);
    // }
    const querySnapshot = await query.get();
    const contents: any[] = [];
    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });

    const shuffledContents = contents.sort(() => 0.5 - Math.random());
    const paginatedContents = shuffledContents.slice(0, limit);

    return res.json({ contents: paginatedContents });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getBlogByID = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { user, channel_Id } = req.body; // Assuming id is passed as a route parameter

  try {
    const contentDoc = await database
      .collection("blog")
      .doc(user as string)
      .get();

    if (!contentDoc.exists) {
      return res.json({ error: "blog not found" });
    }
    const ContentData = { ...contentDoc.data(), id: contentDoc.id };

    const userDoc = await database
      .collection("channel")
      .doc(channel_Id as string)
      .get();

    if (!userDoc.exists) {
      return res.json({ error: "Channel not found" });
    }
    const ChannelData = { ...userDoc.data(), id: userDoc.id };
    return res.json({
      ContentData,
      channel: ChannelData,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const addComment = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;
  const { userId, comment } = req.body;
  const user = await getUserByID(userId);
  const id = await getFirebaseId();
  try {
    const commentRef = database
      .collection("blog")
      .doc(videoId)
      .collection("comments")
      .doc(id);

    await commentRef.set({
      userId,
      comment,
      id,
      name: `${user.first_name} ${user.last_name}`,
      Image: user.image,
      created: getDate(),
      replies: [],
      contentID: videoId,
    });

    return res.status(200).json({ message: "Comment added successfully" });
  } catch (error) {
    console.error("Error adding comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const editComment = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId, commentId } = req.params;
  const { comment } = req.body;

  try {
    const commentRef = database
      .collection("blog")
      .doc(videoId)
      .collection("comments")
      .doc(commentId);

    await commentRef.update({
      comment,
    });

    return res.status(200).json({ message: "Comment edited successfully" });
  } catch (error) {
    console.error("Error editing comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const addReply = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId, commentId } = req.params;
  const { userId, reply } = req.body;
  const user = await getUserByID(userId);
  const id = await getFirebaseId();
  try {
    const repliesCollectionRef = database
      .collection("blog")
      .doc(videoId)
      .collection("comments")
      .doc(commentId)
      .collection("replies");

    await repliesCollectionRef.doc(id).set({
      userId,
      reply,
      name: `${user.first_name} ${user.last_name}`,
      image: user.image,
      replyId: id,
      created: getDate(),
      contentID: videoId,
      commentId,
    });

    return res.status(200).json({ message: "Reply added successfully" });
  } catch (error) {
    console.error("Error adding reply:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const editReply = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId, commentId, replyId } = req.params;
  const { reply } = req.body;

  try {
    const commentRef = database
      .collection("blog")
      .doc(videoId)
      .collection("comments")
      .doc(commentId)
      .collection("replies")
      .doc(replyId);

    await commentRef.update({
      reply,
    });
    return res.status(200).json({ message: "Reply edited successfully" });
  } catch (error) {
    console.error("Error editing reply:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Get a specific comment

export const getComments = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;

  try {
    const commentsRef = database
      .collection("blog")
      .doc(videoId)
      .collection("comments");
    const commentsSnapshot = await commentsRef.get();
    if (commentsSnapshot.empty) {
      return res.status(404).json({ error: "No comments found" });
    }

    const comments = commentsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.status(200).json(comments);
  } catch (error) {
    console.error("Error fetching comments:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Get replies for a specific comment
export const getReplies = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId, commentId } = req.params;

  try {
    const repliesSnapshot = await database
      .collection("blog")
      .doc(videoId)
      .collection("comments")
      .doc(commentId)
      .collection("replies")
      .get();

    const replies = repliesSnapshot.docs.map((doc) => doc.data());
    return res.status(200).json(replies);
  } catch (error) {
    console.error("Error fetching replies:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId, commentId } = req.params;

  try {
    const commentRef = database
      .collection("blog")
      .doc(videoId)
      .collection("comments")
      .doc(commentId);

    const commentDoc = await commentRef.get();
    if (!commentDoc.exists) {
      return res.status(404).json({ error: "Comment not found" });
    }

    await commentRef.delete();

    return res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteReply = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId, commentId, replyId } = req.params;

  try {
    const commentRef = database
      .collection("blog")
      .doc(videoId)
      .collection("comments")
      .doc(commentId)
      .collection("replies")
      .doc(replyId);

    const commentDoc = await commentRef.get();
    if (!commentDoc.exists) {
      return res.status(404).json({ error: "Comment not found" });
    }

    await commentRef.delete();

    return res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const addImpressionAndView = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;
  const { userId, impressionOnly, name, image } = req.body;

  try {
    const videoRef = database.collection("blog").doc(videoId);

    if (impressionOnly) {
      const impressionRef = videoRef.collection("impressions").doc(userId);
      const impressionDoc = await impressionRef.get();

      if (!impressionDoc.exists) {
        await impressionRef.set({
          id: userId,
          name: name,
          Image: image,
          created: getDate(),
          contenID: videoId,
        });
        await videoRef.update({
          impressionCount: admin.firestore.FieldValue.increment(1),
        });
      }
    } else {
      const viewRef = videoRef.collection("views").doc(userId);
      const viewDoc = await viewRef.get();

      if (!viewDoc.exists) {
        await viewRef.set({
          id: userId,
          name: name,
          Image: image,
          created: getDate(),
          contenID: videoId,
        });
        await videoRef.update({
          views: admin.firestore.FieldValue.increment(1),
        });
      }
    }

    return res.status(200).json({ message: "Updated successfully" });
  } catch (error) {
    console.error("Error updating video stats:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getImpressionsAndViews = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;

  try {
    const videoRef = database.collection("blog").doc(videoId);
    const impressionsSnapshot = await videoRef.collection("impressions").get();
    const viewsSnapshot = await videoRef.collection("views").get();

    const impressions = impressionsSnapshot.docs.map((doc) => doc.data());
    const views = viewsSnapshot.docs.map((doc) => doc.data());

    return res.status(200).json({ impressions, views });
  } catch (error) {
    console.error("Error fetching video stats:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const likeContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const {
    userId,
    content_id,
    channel_Id,
    firstname,
    contentTitle,
    lastname,
    channelName,
  } = req.body;

  try {
    const contentRef = database.collection("blog").doc(content_id);
    const likeRef = contentRef.collection("likes").doc(userId);
    const dislikeRef = contentRef.collection("dislikes").doc(userId);

    const likeDoc = await likeRef.get();

    if (likeDoc.exists) {
      // If the like already exists, remove it (unlike)
      await likeRef.delete();
      res.status(200).json({ message: "Unliked successfully" });
    } else {
      // Otherwise, add the like
      await likeRef.set({
        userId,
        name: `${firstname} ${lastname}`,
        channelName,
        channel_Id,
        contentTitle,
        content_id,
        subscribedAt: getDate(),
      });
      // Remove from dislikes if it exists
      await dislikeRef.delete();

      res.status(200).json({ message: "Liked successfully" });
    }
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({ status: false, message: "Internal server error" });
  }
};

export const getLikes = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { content_id } = req.params;
  const user_id = req.query.user_id as string; // Assuming user_id is passed as a query parameter

  try {
    const contentRef = database.collection("blog").doc(content_id);
    const likesSnapshot = await contentRef.collection("likes").get();
    const dislikesSnapshot = await contentRef.collection("dislikes").get();

    const likes = likesSnapshot.docs.map((doc) => doc.data());
    const dislikes = dislikesSnapshot.docs.map((doc) => doc.data());

    // Check if user_id is in likes or dislikes
    const isLiked = likes.some((like) => like.userId === user_id);
    const isDisliked = dislikes.some((dislike) => dislike.userId === user_id);

    res.status(200).json({
      likes,
      dislikes,
      isLiked,
      isDisliked,
    });
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({ status: false, message: "Internal server error" });
  }
};
export const dislikeContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const {
    userId,
    content_id,
    channel_Id,
    firstname,
    contentTitle,
    lastname,
    channelName,
  } = req.body;

  try {
    const contentRef = database.collection("blog").doc(content_id);
    const dislikeRef = contentRef.collection("dislikes").doc(userId);
    const likeRef = contentRef.collection("likes").doc(userId);

    const dislikeDoc = await dislikeRef.get();

    if (dislikeDoc.exists) {
      // User has already disliked the content, so undislike it
      await dislikeRef.delete();
      res.status(200).json({ message: "Undisliked successfully" });
    } else {
      // Add dislike
      await dislikeRef.set({
        userId,
        name: `${firstname} ${lastname}`,
        channelName,
        channel_Id,
        contentTitle,
        content_id,
        subscribedAt: getDate(),
      });
      // Remove from likes if it exists
      await likeRef.delete();
      res.status(200).json({ message: "Disliked successfully" });
    }
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({ status: false, message: "Internal server error" });
  }
};

export const getDislikes = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { content_id } = req.params;

  try {
    const contentRef = database.collection("blog").doc(content_id);
    const dislikesSnapshot = await contentRef.collection("dislikes").get();

    if (dislikesSnapshot.empty) {
      res.status(200).json({ message: "No dislikes found", dislikes: [] });
    } else {
      const dislikes = dislikesSnapshot.docs.map((doc) => doc.data());
      res
        .status(200)
        .json({ message: "Dislikes retrieved successfully", dislikes });
    }
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({ status: false, message: "Internal server error" });
  }
};

export const DeleteContent = async (req: Request, res: Response) => {
  const { content } = req.body;
  const deletePromises1 = content.video.map(async (doc: string | URL) => {
    if (doc) {
      const url = new URL(doc);
      const fileName = decodeURIComponent(
        url.pathname.split("/").pop() as string
      );

      await admin
        .storage()
        .bucket()
        .file(fileName as string)
        .delete();
    }
  });

  await Promise.all([deletePromises1]);
  await admin.firestore().doc(`blog/${content.id}`).delete();

  return res.json({
    status: true,
    message: "content and its subcategories deleted successfully",
    data: null,
  });
};

export const getAdminContents = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 30;
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.filter
    ? req.query.filter.toString().toLowerCase()
    : null;

  try {
    let query = database
      .collection("blog")
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit);
  
    if (filter !== "undefined") {
      console.log("qwerty");
      query = query
        .where("category", "==", filter)
        .where("title", "==", filter);
    }
    const querySnapshot = await query.get();
    const contents: any[] = [];

    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });
    return res.json({ contents, hasMore: contents.length === limit });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


export const ApprovedContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;

  try {
    const commentRef = database.collection("blog").doc(videoId);

    await commentRef.update({
      isApproved: true,
      live_status:"live"
    });

    // send user notification
    return res.status(200).json({ message: "Content Approved Successfully" });
  } catch (error) {
    console.error("Error editing comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const DisApprovedContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId, channel_id } = req.params;
  try {
    const commentRef = database.collection("blog").doc(videoId);

    await commentRef.update({
      isApproved: false,
       live_status:"block"
    });

    const ChennelRef = database.collection("channel").doc(channel_id);

    await ChennelRef.update({
      isActive: false,
      content_Lead: videoId,
      contentLead_type:"Blog"
    });
    return res.status(200).json({ message: "Content Blocked Successfully" });
  } catch (error) {
    console.error("Error editing comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

