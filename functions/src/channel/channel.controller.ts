import { Request, Response } from "express";
import {
  extractFilePathFromUrl,
  getCategoryByID,
  getCateoryByName,
  getSubCatoerys,
} from "../categories/category.service";
import { getallTagsbyType, getTagByName } from "../tages/tag.service";
import {
  badWordChecker,
  extractNames,
  getAppelID,
  getChannelID,
  getContentById,
  getReportbyID,
  storeThumbnailsImages,
  Templet,
  uploadContent,
} from "./channel.service";
import { validateUser } from "../user/user.validator";
import { getDate, getFirebaseId, getRandomString } from "../utils";
import admin from "firebase-admin";
import { getUserByID, sendEmail } from "../user/user.service";
import axios from "axios";
import { channel, Content } from "../user/interface";
import { getEmarketById } from "../Emarket/Emarket.service";
import { getBlogById } from "../blog/blog.service";

export const getSelectedCategoryTage = async (req: Request, res: Response) => {
  const type = req.params.type;
  const id = await getCateoryByName(type);
  if (!id) {
    return res.json({
      message: "Data fetch error",
      status: false,
    });
  }
  try {
    const category = await getSubCatoerys(id.id);
    const tag = await getallTagsbyType(type);
    return res.json({
      message: "Data fetch successfully",
      status: false,
      category,
      tag,
    });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const createnewChannel = async (req: Request, res: Response) => {
  const chan = req.body;
  const user = req.user;

  let storelogo;
  let banner;
  let identification;

  const [logo, dBanner, identificationd] = await Promise.all([
    uploadContent(chan.thumbnail, "image"),
    uploadContent(chan.banner, "image"),
    uploadContent(chan.meanofID, "image"),
  ]);
  storelogo = logo;
  banner = dBanner;
  identification = identificationd;

  if (chan.channelDescription.length > 300) {
    return res.json({
      status: false,
      message: "Description is too long, max is 300 characters",
    });
  }

  if (chan.channelDescription || chan.channelName) {
    const naneBadWord = await badWordChecker(chan.channelName);
    const descriptionbadWord = await badWordChecker(chan.channelDescriptio);
    if (!naneBadWord[0] || !descriptionbadWord[0]) {
      return res.json({
        status: false,
        message: "Bad word dictated",
      });
    }
  }

  const getChannel = await getChannelID(user?.id as string);
  if (getChannel) {
    return res.json({
      status: false,
      message: "channel already exist for this user",
    });
  }
  const rand = getRandomString(4, "1234567890");
  const channel = {
    created: getDate(),
    id: user?.id,
    describe: chan.channelDescription,
    name: chan.channelName,
    subscribers: 0,
    subscribed: 0,
    banner: banner,
    logo: storelogo,
    isActive: true,
    address: chan.address,
    idnumber: chan.idnumber,
    identification_image: identification,
    bankStatment: chan.bankStatment,
    //keywords: data.keywords,
    channel_Link: `${chan.channelName.trim()}/${rand}`,
  };

  const [validmessage, status, userdata] = await validateUser(
    user?.id as string
  );
  if (!status) {
    return res.json({
      status: false,
      message: validmessage,
    });
  }

  try {
    // Create new tag documents and check user tags
    if (!getChannel) {
      await admin.firestore().doc(`channel/${channel.id}`).set(channel);
    }

    const getID = await getFirebaseId();
    const logActivies = {
      action: `${userdata.first_name} ${userdata.last_name} created a channel`,
      action_type: "user",
      process_id: getID,
      changes: "new channel created",
      created: getDate(),
      userid: user?.id,
      type: "channel",
    };

    const promises = [
      admin.firestore().doc(`log/${logActivies.process_id}`).set(logActivies),
      //  admin.firestore().doc(`content/${newData.id}`).set(newData),
      // admin.firestore().doc(`channel/${channel.id}`).update({
      //   count:admin.firestore.FieldValue.increment(1)
      // })
    ];
    await Promise.all(promises);

    return res.json({
      message: "Channel created successfully",
      status: true,
    });
  } catch (error) {
    console.error("Error processing request:", error);
    return res
      .status(500)
      .json({ message: "Internal server error", status: false });
  }
};

export const createChannel = async (req: Request, res: Response) => {
  const data = req.body.value;
  const chan = req.body;
  const user = req.user;
  const tags = await extractNames(data.selectedTags);

  const [checkDiscription, checktitile] = await Promise.all([
    badWordChecker(data.description),
    badWordChecker(data.title),
  ]);

  //console.log(data)
  let storelogo;
  //  let banner;

  if (chan.thumbnail && chan.banner) {
    const [logo] = await Promise.all([
      uploadContent(chan.thumbnail, "image"),
      uploadContent(chan.banner, "image"),
    ]);
    storelogo = logo;
    // banner = dBanner;
  }

  if (!checkDiscription[0] || !checktitile[0]) {
    return res.json({
      status: false,
      message: "Inappropriate content detected in description or title",
    });
  }

  if (data.description.length > 500) {
    return res.json({
      status: false,
      message: "Description is too long, max is 500 characters",
    });
  }

  if (!data.selectedCategory || data.selectedCategory === "") {
    return res.json({
      status: false,
      message: "Parse Error on E-c-300",
    });
  }

  if (data.title.length > 100) {
    return res.json({
      status: false,
      message: "Title is too long, max is 100 characters",
    });
  }
  if (!tags || tags.length <= 0) {
    return res.json({
      status: false,
      message: "No associated tags, please add tags",
    });
  }

  if (chan.channelDescription || chan.channelName) {
    const naneBadWord = await badWordChecker(chan.channelName);
    const descriptionbadWord = await badWordChecker(chan.channelDescriptio);
    if (!naneBadWord[0] || !descriptionbadWord[0]) {
      return res.json({
        status: false,
        message: "Bad word dictated",
      });
    }
  }

  const getChannel = await getChannelID(user?.id as string);
  //const rand = getRandomString(4, "1234567890");
  // const channel = {
  //   created: getDate(),
  //   id: user?.id,
  //   describe: chan.channelDescription,
  //   name: chan.channelName,
  //   subscribers: 0,
  //   subscribed: 0,
  //   banner: banner,
  //   logo: storelogo,
  //   isActive: true,
  //   //keywords: data.keywords,
  //   channel_Link: `${chan.channelName.trim()}/${rand}`,
  // };

  if (getChannel && !getChannel.isActive) {
    return res.json({
      status: false,
      message: "Channel not active",
    });
  }

  if(getChannel && getChannel.deactivated){
      return res.json({
      status: false,
      message: "Channel suspended",
    });
  }

  const [validmessage, status, userdata] = await validateUser(
    user?.id as string
  );
  if (!status) {
    return res.json({
      status: false,
      message: validmessage,
    });
  }

  const [thumbnails, message] = await storeThumbnailsImages(data.thumbnails);
  if (!thumbnails || (data.type !== "Activities" && thumbnails.length <= 0)) {
    return res.json({
      status: false,
      message: message,
    });
  }


  const content = await uploadContent(data.video, data.type);

  let isValidContent = false;

  if (Array.isArray(content)) {
    // If content is an array, check the first element
    isValidContent = Boolean(content[0]);
  } else {
    // If content is a boolean or other value, check it directly
    isValidContent = Boolean(content);
  }

  if (!isValidContent) {
    return res.json({
      status: false,
      message: "Invalid file type",
    });
  }
  try {
    // Create new tag documents and check user tags
    if (!getChannel) {
      return res.json({
        status: false,
        message: "No channel found",
      });
    }
    // Create new tag documents and check user tags
    let userTags = userdata.tags ? userdata.tags : [];

    const newTagsPromises = data.keywords.map(async (keyword: string) => {
      const tagDoc = await getTagByName(keyword);
      if (!tagDoc) {
        const tag_id = await getFirebaseId();
        await admin.firestore().doc(`tags/${tag_id}`).set({
          id: tag_id,
          name: keyword.toLowerCase().trim(),
          createAt: getDate(),
          type: data.type,
        });
      }

      if (!userTags.includes(keyword)) {
        userTags.push(keyword);
        if (userTags.length > 15) {
          userTags.shift(); // Remove the oldest tag to maintain the limit
        }
      }
    });

    await Promise.all(newTagsPromises);
    await admin.firestore().doc(`users/${user?.id}`).update({
      tags: userTags,
    });

    const getID = await getFirebaseId();
    const logActivies = {
      action: `${userdata.first_name} ${userdata.last_name} created a user`,
      action_type: "user",
      process_id: getID,
      changes: "new user created",
      created: getDate(),
      userid: user?.id,
      type: "channel",
    };

    data.video = content;
    data.thumbnails = thumbnails;
    data.subscribers = [];
    data.like = [];
    data.dislike = [];
    data.comment = [];
    data.view = [];
    data.selectedTags = tags ? tags : userTags;

    const channelpaload = {
      channelName: chan.channelName ? chan.channelName : getChannel.name,
      channelLogo: storelogo ? storelogo : getChannel.logo,
    };

    const id = await getFirebaseId();
    const newData = {
      ...data,
      id,
      channel_Id: getChannel.id,
      channelpaload,
      contentType: chan.value.type,
      deactivated:false,
      created: getDate(),
      userid: user?.id,
      live_status: "under review",
    };

    const promises = [
      admin.firestore().doc(`log/${logActivies.process_id}`).set(logActivies),
      admin.firestore().doc(`content/${newData.id}`).set(newData),
      // admin.firestore().doc(`channel/${channel.id}`).update({
      //   count:admin.firestore.FieldValue.increment(1)
      // })
    ];
    await Promise.all(promises);

    return res.json({
      message:
        "Your upload was successful! The admin will review your content, and if approved, it will be visible to other users. Thank you for your contribution!",
      status: true,
    });
  } catch (error) {
    console.error("Error processing request:", error);
    return res
      .status(500)
      .json({ message: "Internal server error", status: false });
  }
};

export const getChannelByID = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const userId = req.params.id; // Assuming id is passed as a route parameter
  try {
    // Get the channel document
    const userDoc = await database.collection("channel").doc(userId).get();

    if (!userDoc.exists) {
      return res.json({ message: "Channel not found", status: false });
    }

    // Fetch the subscribers subcollection
    const subscribersSnapshot = await database
      .collection("channel")
      .doc(userId)
      .collection("subscribers")
      .get();

    const subscribers = subscribersSnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    // Combine channel data with subscribers
    const userData = {
      ...(userDoc.data() as channel),
      id: userDoc.id,
      subscribers,
    };
    if (!userData?.isActive) {
      return res.json({
        userDoc: userData,
        message: "Channel is suspended",
        status: true,
      });
    }

    return res.json({
      userDoc: userData,
      message: "Fetch successful",
      status: true,
    });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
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
      .collection("content")
      .orderBy("created", "desc")
      .limit(limit)
      .offset((page - 1) * limit);
 
    if (filter !== "undefined") {
     
      query = query
        .where("visibility", "==", filter)
        .where("type", "==", filter)
        .where("isApproved", "==", filter)
        .where("ispaidContent", "==", filter)
        .where("isDelete", "==", filter)
        .where("selectedCategory", "==", filter)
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

export const getContents = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 30;
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.filter
    ? req.query.filter.toString().toLowerCase()
    : null;

  try {
    let query = database
      .collection("content")
      .orderBy("created", "desc")
      .where("isApproved", "==", true)
       .where("deactivated","==",false)
      .where("isDelete", "==", false)
      .limit(limit)
      .offset((page - 1) * limit);

    if (filter) {
      query = query
        .where("visibility", "==", filter)
        .where("type", "==", filter)
        .where("isApproved", "==", filter)
        .where("ispaidContent", "==", filter);
    }

    const querySnapshot = await query.get();
    const contents: any[] = [];

    for (const doc of querySnapshot.docs) {
      const contentData = { ...doc.data(), id: doc.id } as any;
      if (contentData.channel_Id) {
        const channelDoc = await database
          .collection("channel")
          .doc(contentData.channel_Id)
          .get();
        contentData.channel = channelDoc.exists ? channelDoc.data() : null;
      }
      contents.push(contentData);
    }

    return res.json({ contents, hasMore: contents.length === limit });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getPaginatedContents = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = parseInt(req.query.limit as string, 10) || 50;
  const page = parseInt(req.query.page as string, 10) || 1;
  const category = req.query.category
    ? req.query.category.toString().toLowerCase()
    : null;
  const subcategory = req.query.subcategory
    ? req.query.subcategory.toString().toLowerCase()
    : null;

  let name: any = null;
  if (category) {
    name = await getCategoryByID(category);
  }

  try {
    let query = database
      .collection("content")
      .where("isReported", "==", false)
      .where("isApproved", "==", true)
      .where("isDelete", "==", false)
      .where("deactivated","==",false)
      .orderBy("created", "desc")
      .offset((page - 1) * limit)
      .limit(limit);

    if (subcategory) {
      query = query.where("selectedCategory", "==", subcategory);
    }

    if (name && name.name) {
      query = query.where("type", "==", name.name);
    }

    const querySnapshot = await query.get();
    const contents: any[] = [];

    querySnapshot.forEach((doc) => {
      const content = { ...doc.data(), id: doc.id };
      contents.push(content);
    });

    return res.json({ contents });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// export const getContentsBySelectedTags = async (req: Request, res: Response) => {
//   const database = admin.firestore();
//   const limit = 1000;
//   const page = parseInt(req.query.page as string, 10) || 1;
//   const userId = req.user;
//   const tag = req.params.tag as string;

//   try {
//     // Fetch the user
//     const userDoc = userId && await database.collection('users').doc(userId?.id as string).get();

//     if (userId && !userDoc?.exists) {
//       return res.status(404).json({ error: "User not found" });
//     }
//     const user = userDoc?.data();
//     const userTags = user?.tags || [];

//     let baseQuery: admin.firestore.Query<admin.firestore.DocumentData> = database.collection('content');

//     // Check for specific tag in query
//     if (tag) {
//       baseQuery = baseQuery.where('selectedTags', 'array-contains', tag);
//     }

//     // Check for user tags if user exists
//     if (user && userTags.length > 0) {
//       baseQuery = baseQuery.where('selectedTags', 'array-contains-any', userTags);
//     }

//     // Create separate queries for each type
//     const createPagedQuery = (query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData>) => {
//       const offset = (page - 1) * limit;
//       return query.limit(limit).offset(offset);
//     };

//     const documentQuery = createPagedQuery(baseQuery.where('type', '==', 'Document'));
//     const audioQuery = createPagedQuery(baseQuery.where('type', '==', 'Audio'));
//     const videoQuery = createPagedQuery(baseQuery.where('type', '==', 'Videos'));
//     const allContentQuery = createPagedQuery(baseQuery);

//     // Execute queries
//     const [documentSnapshot, audioSnapshot, videoSnapshot, allContentSnapshot] = await Promise.all([
//       documentQuery.get(),
//       audioQuery.get(),
//       videoQuery.get(),
//       allContentQuery.get()
//     ]);

//     // Function to get content with channel data
//     const getContentWithChannel = async (snapshot: FirebaseFirestore.QuerySnapshot) => {
//       const contents: any[] = [];

//       for (const doc of snapshot.docs) {
//         const contentData = { ...doc.data(), id: doc.id } as any;
//         if (contentData?.channel_Id) {
//           const channelDoc = await database.collection("channel").doc(contentData.channel_Id).get();
//           contentData.channel = channelDoc.exists ? channelDoc.data() : null;
//         }
//         contents.push(contentData);
//       }
//       return contents;
//     };

//     // Collect results
//     const documents = await getContentWithChannel(documentSnapshot);
//     const audios = await getContentWithChannel(audioSnapshot);
//     const videos = await getContentWithChannel(videoSnapshot);
//     const allContents = await getContentWithChannel(allContentSnapshot);

//     // Combine all contents and check if they are less than 20
//     let combinedContents = [...documents, ...audios, ...videos];
//     if (combinedContents.length < 20) {
//       // Fetch random additional content
//       const additionalQuery = createPagedQuery(database.collection('content').orderBy('createdAt').limit(50 - combinedContents.length));
//       const additionalSnapshot = await additionalQuery.get();
//       const additionalContents = await getContentWithChannel(additionalSnapshot);
//       combinedContents = [...combinedContents, ...additionalContents];
//     }

//     return res.json({
//       documents: documents,
//       audios: audios,
//       videos: videos,
//       allContents: combinedContents,
//       Random:allContents,
//       hasMore: {
//         documents: documents.length === limit,
//         audios: audios.length === limit,
//         videos: videos.length === limit,
//         allContents: combinedContents.length === limit,
//         Random:allContents.length === limit
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching contents:", error);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// };

// export const getContentsBySelectedTags = async (req: Request, res: Response) => {
//   const database = admin.firestore();
//   const limit = 1000;
//   const page = parseInt(req.query.page as string, 10) || 1;
//   const userId = req.user;
//   const tag = req.params.tag as string;

//   try {
//     // Fetch the user
//     const userDoc = userId && await database.collection('users').doc(userId?.id as string).get();

//     if (userId && !userDoc?.exists) {
//       return res.status(404).json({ error: "User not found" });
//     }
//     const user = userDoc?.data();
//     const userTags = user?.tags || [];

//     let baseQuery: admin.firestore.Query<admin.firestore.DocumentData> = database.collection('content');

//     // Check for specific tag in query
//     if (tag) {
//       baseQuery = baseQuery.where('selectedTags', 'array-contains', tag);
//     }

//     // Create separate queries for each type
//     const createPagedQuery = (query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData>) => {
//       const offset = (page - 1) * limit;
//       return query.limit(limit).offset(offset);
//     };

//     const documentQuery = createPagedQuery(baseQuery.where('type', '==', 'Document'));
//     const audioQuery = createPagedQuery(baseQuery.where('type', '==', 'Audio'));
//     const videoQuery = createPagedQuery(baseQuery.where('type', '==', 'Videos'));

//     // Execute queries
//     const [documentSnapshot, audioSnapshot, videoSnapshot] = await Promise.all([
//       documentQuery.get(),
//       audioQuery.get(),
//       videoQuery.get(),
//     ]);

//     // Function to get content with channel data
//     const getContentWithChannel = async (snapshot: FirebaseFirestore.QuerySnapshot) => {
//       const contents: any[] = [];

//       for (const doc of snapshot.docs) {
//         const contentData = { ...doc.data(), id: doc.id } as any;
//         if (contentData?.channel_Id) {
//           const channelDoc = await database.collection("channel").doc(contentData.channel_Id).get();
//           contentData.channel = channelDoc.exists ? channelDoc.data() : null;
//         }
//         contents.push(contentData);
//       }
//       return contents;
//     };

//     // Collect results
//     const documents = await getContentWithChannel(documentSnapshot);
//     const audios = await getContentWithChannel(audioSnapshot);
//     const videos = await getContentWithChannel(videoSnapshot);

//     // Combine all contents and check if they are less than 50
//     let combinedContents = [...documents, ...audios, ...videos];
//     if (combinedContents.length < 50) {
//       // Fetch additional content where tag is in title or description
//       const additionalQuery = createPagedQuery(
//         baseQuery.where('title', '>=', tag)
//           .where('title', '<=', tag + '\uf8ff')
//           .where('description', '>=', tag)
//           .where('description', '<=', tag + '\uf8ff')
//           .limit(50 - combinedContents.length)
//       );
//       const additionalSnapshot = await additionalQuery.get();
//       const additionalContents = await getContentWithChannel(additionalSnapshot);
//       combinedContents = [...combinedContents, ...additionalContents];
//     }

//     // Check for user tags if user exists and combinedContents are still insufficient
//     if (user && userTags.length > 0 && combinedContents.length < 50) {
//       const userTagsQuery = createPagedQuery(baseQuery.where('selectedTags', 'array-contains-any', userTags));
//       const userTagsSnapshot = await userTagsQuery.get();
//       const userTagsContents = await getContentWithChannel(userTagsSnapshot);
//       combinedContents = [...combinedContents, ...userTagsContents];
//     }

//     // Return the whole document at random if combinedContents are still insufficient
//     if (combinedContents.length < 50) {
//       const randomQuery = createPagedQuery(database.collection('content').orderBy('created').limit(50 - combinedContents.length));
//       const randomSnapshot = await randomQuery.get();
//       const randomContents = await getContentWithChannel(randomSnapshot);
//       combinedContents = [...combinedContents, ...randomContents];
//     }

//     return res.json({
//       documents,
//       audios,
//       videos,
//       allContents: combinedContents,
//       hasMore: {
//         documents: documents.length === limit,
//         audios: audios.length === limit,
//         videos: videos.length === limit,
//         allContents: combinedContents.length === limit,
//       },
//     });
//   } catch (error) {
//     console.error("Error fetching contents:", error);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// };

export const getContentByID = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { user, channel_Id } = req.body; // Assuming id is passed as a route parameter]
  const user_role = req.user?.role;
  try {
    const contentDoc = await database
      .collection("content")

      .doc(user as string)
      .get();
    if (!contentDoc.exists) {
      return res.json({ error: "content not found" });
    }
    const ContentData = {
      ...(contentDoc.data() as Content),
      id: contentDoc.id,
    };

    const userDoc = await database
      .collection("channel")
      .doc(channel_Id as string)
      .get();

    if (!userDoc.exists) {
      return res.json({ error: "Channel not found" });
    }
    const ChannelData = { ...(userDoc.data() as channel), id: userDoc.id };
    if (
      user_role === "user" &&
      (!ChannelData.isActive || !ContentData.isApproved)
    ) {
      return res.json({
        message: "error on content fetching please contact support",
        status: false,
      });
    }
    return res.json({
      ContentData,
      channel: ChannelData,
      status: true,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getContentscount = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const userId = req.query.userId as string; // Assuming userId is passed as a query parameter
  try {
    // Base query for contents
    let baseQuery: admin.firestore.Query<admin.firestore.DocumentData> =
      database
        .collection("content")
        .where("isReported", "==", false)
        .where("isApproved", "==", true)
        .where("isDelete", "==", false);

    // Add filter by userId if provided
    if (userId) {
      baseQuery = baseQuery.where("userid", "==", userId);
    }

    // Count total contents where isApproved is true
    const totalApprovedContentsSnapshot = await baseQuery.get(); //.where('isApproved', '==', true).get();
    const totalApprovedContentsCount = totalApprovedContentsSnapshot.size;

    // Count contents by type
    const [documentSnapshot, audioSnapshot, videoSnapshot, activitySnapshot] =
      await Promise.all([
        baseQuery.where("type", "==", "Document").get(),
        baseQuery.where("type", "==", "Audio").get(),
        baseQuery.where("type", "==", "Videos").get(),
        baseQuery.where("type", "==", "Activities").get(),
      ]);

    const documentCount = documentSnapshot.size;
    const audioCount = audioSnapshot.size;
    const videoCount = videoSnapshot.size;
    const activityCount = activitySnapshot.size;

    // Return counts
    return res.json({
      totalApprovedContents: totalApprovedContentsCount,
      documentCount,
      audioCount,
      videoCount,
      activityCount,
    });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
export const EditChannelBannerOrLogo = async (req: Request, res: Response) => {
  const { channel_id, user_id, newImage, Type } = req.body;

  try {
    // Retrieve the channel by ID
    const channel = await getChannelID(channel_id);

    // Check if the channel exists
    if (!channel) {
      return res.json({
        status: false,
        message: "No channel found",
      });
    }

    // Check if the user is the owner of the channel
    if (channel.id !== user_id) {
      await admin.firestore().doc(`channel/${channel_id}`).update({
        isActive: false,
      });
      return res.json({
        status: false,
        message: "Unauthorized user",
      });
    }

    if (channel && !channel.isActive) {
      return res.json({
        status: false,
        message: "Unauthorized channel",
      });
    }

    let oldImage;

    if (Type === "banner") {
      oldImage = channel.banner[0];
    } else if (Type === "logo") {
      oldImage = channel.logo[0];
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      oldImage;
    }

    if (oldImage) {
      try {
        const filePath = extractFilePathFromUrl(oldImage);
        await admin.storage().bucket().file(filePath).delete();
      } catch (error) {
        console.error("Error deleting old image:", error);
        return res.json({
          status: false,
          message: "Error deleting old image",
        });
      }
    }

    const Image = await uploadContent(newImage, "image");

    // Update the channel's banner or logo
    await admin
      .firestore()
      .doc(`channel/${channel_id}`)
      .update({
        banner: Type === "banner" ? Image[0] : channel.banner,
        logo: Type === "logo" ? Image[0] : channel.logo,
      });

    return res.json({
      status: true,
      message: `Action Successful`,
    });
  } catch (error) {
    console.error("Error updating channel:", error);
    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};

export const EditChannelChannel = async (req: Request, res: Response) => {
  const {
    user_id,
    description,
    watappLink,
    websiteLink,
    telegramLink,
    InstergranLink,
    facebookLink,
  } = req.body;
  const user = req.user;
  try {
    // Retrieve the channel by ID
    const channel = await getChannelID(user_id);
    // Check if the channel exists
    if (!channel) {
      return res.json({
        status: false,
        message: "No channel found",
      });
    }

    // Check if the user is the owner of the channel
    if (channel.id !== user?.id) {
      await admin.firestore().doc(`channel/${user_id}`).update({
        isActive: false,
      });
      return res.json({
        status: false,
        message: "Unauthorized user",
      });
    }

    // Update the channel's banner or logo
    await admin
      .firestore()
      .doc(`channel/${user_id}`)
      .update({
        watappLink: watappLink ? watappLink : channel.watappLink,
        websiteLink: watappLink ? websiteLink : channel.websiteLink,
        telegramLink: watappLink ? telegramLink : channel.telegramLink,
        InstergranLink: watappLink ? InstergranLink : channel.InstergranLink,
        facebookLink: watappLink ? facebookLink : channel.facebookLink,
        describe: description ? description : channel.describe,
      });

    return res.json({
      status: true,
      message: `Action Successful`,
    });
  } catch (error) {
    console.error("Error updating channel:", error);
    return res.status(500).json({
      status: false,
      message: "Internal server error",
    });
  }
};

export const getChannelContents = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const userId = req.query.userId as string; // Assuming userId is passed as a query parameter
  const limit = parseInt(req.query.limit as string) || 10; // Default limit is 10
  const pageToken = req.query.pageToken as string | undefined; // For pagination
  const user = req.user;

  if (user?.id !== userId) {
    await admin.firestore().doc(`channel/${userId}`).update({
      isActive: false,
    });
    return res.json({
      status: false,
      message: "Unauthorized user",
    });
  }

  try {
    // Base query for contents
    let baseQuery: admin.firestore.Query<admin.firestore.DocumentData> =
      database
        .collection("content")
        .where("isReported", "==", false)
        .where("isApproved", "==", true)
        .where("isDelete", "==", false)
        .orderBy("created", "desc");

    // Add filter by userId if provided
    if (userId) {
      baseQuery = baseQuery.where("userid", "==", userId);
    }

    // Fetch the content
    let contentQuery = baseQuery;

    // Apply pagination and limit
    if (pageToken) {
      const snapshot = await database.doc(`content/${pageToken}`).get();
      contentQuery = contentQuery.startAfter(snapshot);
    }
    contentQuery = contentQuery.limit(limit);

    const contentSnapshot = await contentQuery.get();
    const contents = contentSnapshot.docs.map((doc) => doc.data());

    // Fetch contents by type
    const [documentSnapshot, audioSnapshot, videoSnapshot, activitySnapshot] =
      await Promise.all([
        baseQuery.where("type", "==", "Document").limit(limit).get(),
        baseQuery.where("type", "==", "Audio").limit(limit).get(),
        baseQuery.where("type", "==", "Videos").limit(limit).get(),
        baseQuery.where("type", "==", "Activities").limit(limit).get(),
      ]);

    const documentContents = documentSnapshot.docs.map((doc) => doc.data());
    const audioContents = audioSnapshot.docs.map((doc) => doc.data());
    const videoContents = videoSnapshot.docs.map((doc) => doc.data());
    const activityContents = activitySnapshot.docs.map((doc) => doc.data());

    // Determine the next page token
    const lastVisible = contentSnapshot.docs[contentSnapshot.docs.length - 1];
    const nextPageToken = lastVisible ? lastVisible.id : null;

    // Return the results
    return res.json({
      contents,
      documentContents,
      audioContents,
      videoContents,
      activityContents,
      nextPageToken,
    });
  } catch (error) {
    console.error("Error fetching contents:", error);
    return res.status(500).json({ error: "Internal server error" });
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
  
      //const filePath = extractFilePathFromUrl(subcategoryData.image);

      await admin
        .storage()
        .bucket()
        .file(fileName as string)
        .delete();
    }
  });

  const deletePromises2 = content.thumbnails.map(async (doc: string | URL) => {
    if (doc) {
      const url = new URL(doc);
      const fileName = decodeURIComponent(
        url.pathname.split("/").pop() as string
      );
      //const filePath = extractFilePathFromUrl(subcategoryData.image);
      await admin
        .storage()
        .bucket()
        .file(fileName as string)
        .delete();
    }
  });
  await Promise.all([deletePromises2, deletePromises1]);
  await admin.firestore().doc(`content/${content.id}`).delete();

  return res.json({
    status: true,
    message: "content and its subcategories deleted successfully",
    data: null,
  });
};

export const getRelatedContents = async (req: Request, res: Response) => {
  const userid = req.user;
  const database = admin.firestore();
  const limit = 12; // Fixed limit for grid display
  const category = req.query.category ? req.query.category.toString() : null;
  const subcategory = req.query.subcategory
    ? req.query.subcategory.toString()
    : null;
  const user = await getUserByID(userid?.id as string);
  try {
    let query: FirebaseFirestore.Query<FirebaseFirestore.DocumentData> =
      database
        .collection("content")
        .where("isApproved", "==", true)
        .where("isDelete", "==", false);
    if (category) {
      query = query.where("type", "==", subcategory);
    }
    if (subcategory) {
      query = query.where("selectedCategory", "==", category);
    }
    if (user.tags && user.tags.length > 0) {
      query = query.where(
        "selectedTags",
        "array-contains-any",
        user.tags.splice(0.1)
      );
    }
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

export const subscribeChannel = async (req: Request, res: Response) => {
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
    const contentRef = database.collection("channel").doc(channel_Id);
    const channel = await getChannelID(channel_Id);
    const subscriberRef = contentRef.collection("subscribers").doc(userId);
    const subscriberDoc = await subscriberRef.get();
    if (subscriberDoc.exists) {
      await subscriberRef.delete();
      await admin
        .firestore()
        .doc(`channel/${channel_Id}`)
        .update({
          subscribed: admin.firestore.FieldValue.increment(-1),
        });

      res.json({ status: true, message: "Unsubscribed successfully" });
    } else {
      // User is not subscribed, proceed to subscribe
      await subscriberRef.set({
        userId,
        name: `${firstname} ${lastname}`,
        channelName,
        channel_Id,
        contentTitle,
        content_id,
        image: channel.logo,
        subscribedAt: getDate(),
      });
      await admin
        .firestore()
        .doc(`channel/${channel_Id}`)
        .update({
          subscribed: admin.firestore.FieldValue.increment(1),
        });

      res.json({ status: false, message: "Subscribed successfully" });
    }
  } catch (error) {
    console.error("Error processing subscription:", error);
    res.json({ status: false, message: "Internal server error" });
  }
};

export const getAllSubscribers = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { channel_Id } = req.params;

  try {
    const contentRef = database.collection("channel").doc(channel_Id);
    const subscribersSnapshot = await contentRef
      .collection("subscribers")
      .get();

    if (subscribersSnapshot.empty) {
      return res.json({ status: false, message: "No subscribers found" });
    }

    const subscribers = subscribersSnapshot.docs.map((doc) => doc.data());
    return res.status(200).json({ subscribers, status: true });
  } catch (error) {
    console.error("Error fetching subscribers:", error);
    return res.json({ status: true, message: "Internal server error" });
  }
};

export const userFollowers = async (req: Request, res: Response) => {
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
    const contentRef = database.collection("users").doc(channel_Id);
    const subscriberRef = contentRef.collection("followers").doc(userId);

    // Check if the user is already subscribed
    const subscriberDoc = await subscriberRef.get();

    if (subscriberDoc.exists) {
      // User is already subscribed, proceed to unsubscribe
      await subscriberRef.delete();
      res.json({ status: true, message: "Unsubscribed successfully" });
    } else {
      // User is not subscribed, proceed to subscribe
      await subscriberRef.set({
        userId,
        name: `${firstname} ${lastname}`,
        channelName,
        channel_Id,
        contentTitle,
        content_id,
        subscribedAt: getDate(),
      });
      res.json({ status: false, message: " successfully" });
    }
  } catch (error) {
    console.error("Error processing request:", error);
    res.json({ status: false, message: "Internal server error" });
  }
};

export const getAllFollowers = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { channel_Id } = req.params;

  try {
    const contentRef = database.collection("users").doc(channel_Id);
    const subscribersSnapshot = await contentRef.collection("followers").get();

    if (subscribersSnapshot.empty) {
      return res.json({ status: false, message: "No followers found" });
    }

    const subscribers = subscribersSnapshot.docs.map((doc) => doc.data());
    return res.status(200).json({ subscribers, status: true });
  } catch (error) {
    console.error("Error fetching followers:", error);
    return res.json({ status: true, message: "Internal server error" });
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
    const contentRef = database.collection("content").doc(content_id);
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
    const contentRef = database.collection("content").doc(content_id);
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
    const contentRef = database.collection("content").doc(content_id);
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
    const contentRef = database.collection("content").doc(content_id);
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

export const isSubscribed = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { channel_Id, userId } = req.params;

  try {
    const subscriberRef = database
      .collection("channel")
      .doc(channel_Id)
      .collection("subscribers")
      .doc(userId);

    const subscriberDoc = await subscriberRef.get();
    if (subscriberDoc.exists) {
      return res.json({ isSubscribed: true });
    } else {
      return res.json({ isSubscribed: false });
    }
  } catch (error) {
    console.error("Error checking subscription status:", error);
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
      .collection("content")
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
      .collection("content")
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
      .collection("content")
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
      .collection("content")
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
      .collection("content")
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
      .collection("content")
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
      .collection("content")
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
      .collection("content")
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
    const videoRef = database.collection("content").doc(videoId);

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
    const videoRef = database.collection("content").doc(videoId);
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

export const downloadItem = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;
  try {
    // const paymentRef = database
    //   .collection('payments')
    //   .where('userId', '==', userid)
    //   .where('videoId', '==', videoId)
    //   .where('status', '==', 'completed');
    // const paymentSnapshot = await paymentRef.get();

    // if (paymentSnapshot.empty) {
    //   return res.status(403).json({ status:false, message: 'Access denied. Payment required.' });
    // }
    const videoDoc = await database.collection("content").doc(videoId).get();
    if (!videoDoc.exists) {
      return res
        .status(404)
        .json({ status: false, message: "Video not found" });
    }
    const videoData = videoDoc.data();
    const videoUrl = videoData?.video;
    const url = new URL(videoUrl);
    const fileName = decodeURIComponent(
      url.pathname.split("/").pop() as string
    );
    //const filePath = extractFilePathFromUrl(subcategoryData.image);
    const a = await admin
      .storage()
      .bucket()
      .file(fileName as string)
      .get();

console.log(a)
    const response = await axios.get(videoUrl, { responseType: "stream" });
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${videoData?.title || "download.mp4"}"`
    );
    res.setHeader("Content-Type", "application/octet-stream");
    response.data.pipe(res);
    return {
      status: true,
      message: "fetch data successfully",
      data: response.data,
    };
  } catch (error) {
    console.error("Error fetching video or processing download:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const addToHistory = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;
  const userId = req.user?.id; // Assuming the `req.user` object contains the user's ID

  if (!userId) {
    return res
      .status(400)
      .json({ status: false, message: "User ID is missing" });
  }

  try {
    const videoDoc = await database.collection("content").doc(videoId).get();
    if (!videoDoc.exists) {
      return res.json({ status: false, message: "Video not found" });
    }

    const videoData = videoDoc.data();
    const videoUrl = videoData?.video;

    if (!videoUrl) {
      return res.json({ status: false, message: "Video URL not found" });
    }

    if (videoData.type === "Activities" || videoData.type === "blog") {
      return res.json({ status: false, message: "Action not required" });
    }
    // Get reference to the user's subcollection 'history'
    const userHistoryRef = database
      .collection("users")
      .doc(userId)
      .collection("history");

    // Check if the video is already saved in the user's history subcollection
    const existingVideo = await userHistoryRef
      .where("contentID", "==", videoId)
      .get();

    if (!existingVideo.empty) {
      return res.json({
        status: false,
        message: "Video already saved in history",
      });
    }

    // Check the number of documents in the history subcollection
    const historyCount = await userHistoryRef.get();
    if (historyCount.size >= 100) {
      // If there are already 100 videos, remove the oldest one (the first one added)
      const oldestVideo = await userHistoryRef
        .orderBy("created", "asc")
        .limit(1)
        .get();
      if (!oldestVideo.empty) {
        const oldestDoc = oldestVideo.docs[0];
        await oldestDoc.ref.delete();
      }
    }

    // Save the new video entry in the 'history' subcollection
    const viewRef = userHistoryRef.doc();
    await viewRef.set({
      channelID: videoData.channel_Id,
      name: videoData.title,
      videoUrl: videoUrl,
      thumbnail: videoData.thumbnails,
      details: videoData.description,
      channelImage: videoData.channelpaload?.channelLogo[0],
      channelName: videoData.channelpaload?.channelName,
      category: videoData.selectedCategory,
      contentType: videoData.type,
      created: getDate(),
      contentID: videoId,
    });

    return res.json({
      status: true,
      message: "Video added to history successfully",
    });
  } catch (error) {
    console.error("Error adding video to history:", error);
    return res
      .status(500)
      .json({ status: false, error: "Internal server error" });
  }
};

export const SavedContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params; // Assuming the videoId is passed via URL params
  const userId = req.user?.id; // Assuming the req.user contains the user ID

  if (!userId) {
    return res.json({ status: false, message: "User ID is missing" });
  }

  try {
    // Fetch the video document
    const videoDoc = await database.collection("content").doc(videoId).get();

    if (!videoDoc.exists) {
      return res.json({ status: false, message: "Video not found" });
    }

    const videoData = videoDoc.data();
    if (!videoData?.video) {
      return res.json({ status: false, message: "Video URL not found" });
    }

    if (videoData.type === "Activities" || videoData.type === "blog") {
      return res.json({ status: false, message: "Action not required" });
    }
    // Reference to the user's saved videos collection
    const userSavedVideosRef = database
      .collection("users")
      .doc(userId)
      .collection("SavedVideo");

    // Check if video already exists in saved videos
    const existingVideo = await userSavedVideosRef
      .where("contentID", "==", videoId)
      .get();
    if (!existingVideo.empty) {
      return res.json({ status: false, message: "Video already saved" });
    }

    // Check if user has saved 100 videos, remove the oldest one if limit is exceeded
    const savedVideosCount = await userSavedVideosRef.get();
    if (savedVideosCount.size >= 100) {
      const oldestVideo = await userSavedVideosRef
        .orderBy("created", "asc")
        .limit(1)
        .get();
      if (!oldestVideo.empty) {
        const oldestDoc = oldestVideo.docs[0];
        await oldestDoc.ref.delete();
      }
    }

    // Save the new video in the user's saved videos
    const newSavedVideoRef = userSavedVideosRef.doc();
    await newSavedVideoRef.set({
      channelID: videoData.channel_Id,
      name: videoData.title,
      videoUrl: videoData.video,
      thumbnail: videoData.thumbnails,
      details: videoData.description,
      channelImage: videoData.channelpaload?.channelLogo[0],
      channelName: videoData.channelpaload?.channelName,
      category: videoData.selectedCategory,
      contentType: videoData.type,
      created: getDate(),
      contentID: videoId,
    });

    return res
      .status(200)
      .json({ status: true, message: "Video saved successfully" });
  } catch (error) {
    console.error("Error saving video:", error);
    return res
      .status(500)
      .json({ status: false, message: "Internal server error" });
  }
};

export const checkIfContentSaved = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;
  const userId = req.user?.id; // Assuming the `req.user` object contains the user's ID

  if (!userId) {
    return res
      .status(400)
      .json({ status: false, message: "User ID is missing" });
  }

  try {
    // Check if the video exists in the user's SavedVideo collection
    const savedVideoRef = database
      .collection("users")
      .doc(userId)
      .collection("SavedVideo");
    const savedVideo = await savedVideoRef
      .where("contentID", "==", videoId)
      .get();

    // Check if the video exists in the user's history collection
    const historyRef = database
      .collection("users")
      .doc(userId)
      .collection("history");
    const historyVideo = await historyRef
      .where("contentID", "==", videoId)
      .get();
    if (!savedVideo.empty || !historyVideo.empty) {
      return res.json({
        status: true,
        message: "Content found in user history or saved content",
        inSavedVideo: !savedVideo.empty,
        inHistory: !historyVideo.empty,
      });
    }

    return res.json({
      status: false,
      message: "Content not found in saved videos or history",
    });
  } catch (error) {
    console.error("Error checking if content is saved:", error);
    return res
      .status(500)
      .json({ status: false, error: "Internal server error" });
  }
};

export const deleteSavedContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;
  const userId = req.user?.id; // Assuming the `req.user` object contains the user's ID

  if (!userId) {
    return res
      .status(400)
      .json({ status: false, message: "User ID is missing" });
  }

  try {
    // Get reference to the user's SavedVideo subcollection
    const savedVideoRef = database
      .collection("users")
      .doc(userId)
      .collection("SavedVideo");
    const savedVideo = await savedVideoRef
      .where("contentID", "==", videoId)
      .get();

    if (savedVideo.empty) {
      return res.json({
        status: false,
        message: "Content not found in saved videos",
      });
    }

    // Delete the content from the SavedVideo subcollection
    const savedVideoDoc = savedVideo.docs[0];
    await savedVideoDoc.ref.delete();

    return res.json({
      status: true,
      message: "Content deleted from saved videos",
    });
  } catch (error) {
    console.error("Error deleting saved content:", error);
    return res
      .status(500)
      .json({ status: false, error: "Internal server error" });
  }
};

export const deleteHistoryContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;
  const userId = req.user?.id; // Assuming the `req.user` object contains the user's ID

  if (!userId) {
    return res
      .status(400)
      .json({ status: false, message: "User ID is missing" });
  }

  try {
    // Get reference to the user's history subcollection
    const historyRef = database
      .collection("users")
      .doc(userId)
      .collection("history");
    const historyVideo = await historyRef
      .where("contentID", "==", videoId)
      .get();

    if (historyVideo.empty) {
      return res.json({
        status: false,
        message: "Content not found in history",
      });
    }

    // Delete the content from the history subcollection
    const historyVideoDoc = historyVideo.docs[0];
    await historyVideoDoc.ref.delete();

    return res.json({ status: true, message: "Content deleted from history" });
  } catch (error) {
    console.error("Error deleting history content:", error);
    return res
      .status(500)
      .json({ status: false, error: "Internal server error" });
  }
};

export const ApprovedContent = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { videoId } = req.params;

  try {
    const commentRef = database.collection("content").doc(videoId);

    await commentRef.update({
      isApproved: true,
      live_status: "live",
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
    const commentRef = database.collection("content").doc(videoId);

    await commentRef.update({
      isApproved: false,
      live_status: "block",
    });

    const chann = await getContentById(channel_id);
    const ChennelRef = database.collection("channel").doc(channel_id);

    await ChennelRef.update({
      isActive: false,
      content_Lead: videoId,
      contentLead_type: chann.type,
    });
    return res.status(200).json({ message: "Content Blocked Successfully" });
  } catch (error) {
    console.error("Error editing comment:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const saveAppeal = async (req: Request, res: Response) => {
  const { subject, appealText, base64File } = req.body;
  const database = admin.firestore();
  const user = req.user;
  try {
    let image_url;
    if (base64File) {
      const [image] = await Promise.all([uploadContent(base64File, "image")]);
      image_url = image[0];
    }
    const channel = await getChannelID(user?.id as string);
    if (channel.id !== user?.id) {
      return res.status(500).json({ message: "Internal server error" });
    }

    const id = await getFirebaseId();
    const appealData = {
      userId: user?.id,
      subject,
      appealText,
      image_url: image_url ? image_url : "",
      channel,
      id,
      isClosed: false,
      status: "Under Review", // Default status
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    const appealRef = database.collection("appeals").doc(id);
    await appealRef.set(appealData);
    const ChennelRef = database.collection("channel").doc(channel.id);

    await ChennelRef.update({
      isOnAppeal: true,
    });
    return res.json({
      message: "Appeal submitted successfully",
      appealId: appealRef.id,
    });
  } catch (error) {
    console.error("Error saving appeal:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const appealDecision = async (req: Request, res: Response) => {
  const { decision, appeal_id, channel_Id } = req.body;
  const database = admin.firestore();

  const [appel, channel] = await Promise.all([
    getAppelID(appeal_id),
    getChannelID(channel_Id as string),
  ]);

  if (decision === "reject") {
    const commentRef = database.collection("appeals").doc(appel.id);

    await commentRef.update({
      isClosed: true,
      status: "Rejected",
    });
    const receipt = await getUserByID(channel.id);
    await sendEmail(
      receipt.email as string,
      `Appeal Rejected|${appel.channel.name}|${appel.subject}`,
      Templet.rejectedAppe
    );
    return res.json({ message: "success" });
  }

  if (decision === "reopen") {
    const commentRef = database.collection("appeals").doc(appel.id);
    await commentRef.update({
      isClosed: true,
      status: "Account Re-open",
    });
    const ChennelRef = database.collection("channel").doc(channel.id);
    await ChennelRef.update({
      isActive: true,
      content_Lead: "",
      contentLead_type: "",
    });
    const receipt = await getUserByID(channel.id);
    await sendEmail(
      receipt.email as string,
      `Account Re-opened|${appel.channel.name}|${appel.subject}`,
      Templet.AccountOpen
    );
    return res.json({ message: "success" });
  }

  if (decision === "request_verification") {
    const commentRef = database.collection("appeals").doc(appel.id);
    await commentRef.update({
      isClosed: true,
      status: "Verification Required",
    });
    const receipt = await getUserByID(channel.id);
    await sendEmail(
      receipt.email as string,
      `Verification Required|${appel.channel.name}|${appel.subject}`,
      Templet.AccountOpen
    );
    return res.json({ message: "success" });
  }
  return res.status(400).json({ message: "error" });
};

export const getAppealById = async (req: Request, res: Response) => {
  const { appealId } = req.params;
  const database = admin.firestore();

  try {
    const appealRef = await database.collection("appeals").doc(appealId).get();

    if (!appealRef.exists) {
      return res.status(404).json({ message: "Appeal not found" });
    }

    const appealData = appealRef.data();
    return res.status(200).json({
      id: appealRef.id,
      ...appealData,
    });
  } catch (error) {
    console.error("Error fetching appeal:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getAdminAppeal = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 30;
  const page = parseInt(req.query.page as string, 10) || 1;
  const filter = req.query.filter
    ? req.query.filter.toString().toLowerCase()
    : null;

  try {
    let query = database
      .collection("appeals")
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (filter !== "undefined") {
      console.log("qwerty");
      query = query
        .where("subject", "==", filter)
        .where("status", "==", filter);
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

export const ReportChennel = async (req: Request, res: Response) => {
  const { content_id, newMessage, type } = req.body;
  const database = admin.firestore();
  const user = req.user;
  try {
    const id = await getFirebaseId();
    if (type === "e-market") {
      const emarket = await getEmarketById(content_id);
      if (!emarket) {
        return res
          .status(404)
          .json({ message: "E-market not found", status: false });
      }
      const reportData = {
        userId: emarket.user_id,
        who_report: user?.id,
        id,
        isClosed: false,
        newMessage,
        type,
        content_id,
        status: "Under Review", // Default status
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const appealRef = database.collection("Report").doc(id);
      await appealRef.set(reportData);
      return res.json({
        message: "report submitted successfully",
        status: true,
      });
    }
    if (type === "blog") {
      console.log({ blog: content_id });
      const emarket = await getBlogById(content_id);

      if (!emarket) {
        return res
          .status(404)
          .json({ message: "blog not found", status: false });
      }
      const reportData = {
        userId: emarket.userId,
        id,
        isClosed: false,
        who_report: user?.id,
        newMessage,
        type,
        content_id,
        status: "Under Review", // Default status
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const appealRef = database.collection("Report").doc(id);
      await appealRef.set(reportData);
      return res.json({
        message: "report submitted successfully",
        status: true,
      });
    }
    return res.json({
      message: "report submitted successfully",
      status: true,
    });
  } catch (error) {
    console.error("Error saving appeal:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getReportData = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 100;
  const page = parseInt(req.query.page as string, 10) || 1;
  const status = req.query.status
    ? req.query.status.toString().toLowerCase()
    : null;
  const type = req.query.type ? req.query.type.toString().toLowerCase() : null;
  const date = req.query.date ? req.query.date.toString() : null;

  try {
    let query = database
      .collection("Report")
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit);

    if (status) {
      query = query.where("status", "==", status);
    }

    if (type) {
      query = query.where("type", "==", type);
    }

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      query = query
        .where("createdAt", ">=", startOfDay)
        .where("createdAt", "<=", endOfDay);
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

export const getReportByID = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const { reportId, channelId } = req.params; // Extract route parameters

  try {
    // Fetch the report document
    const reportDoc = await database.collection("Report").doc(reportId).get();

    if (!reportDoc.exists) {
      return res
        .status(404)
        .json({ message: "Report not found", status: false });
    }

    const reportData: any = {
      ...(reportDoc.data() as Record<string, any>),
      id: reportDoc.id,
    };

    // Fetch the associated channel
    const channelDoc = await database
      .collection("channel")
      .doc(channelId)
      .get();

    if (!channelDoc.exists) {
      return res
        .status(404)
        .json({ message: "Channel not found", status: false });
    }

    const channelData = {
      ...(channelDoc.data() as Record<string, any>),
      id: channelDoc.id,
    };

    // Count number of reports with the same content_id and userId (channelId)
    const reportsQuerySnapshot = await database
      .collection("Report")
      .where("content_id", "==", reportData.content_id)
      .where("userId", "==", channelId) // Ensure "userId" matches channelId field in Firestore
      .get();

    const reportCount = reportsQuerySnapshot.size;
    return res.json({
      report: reportData,
      reportCount,
      channel: channelData,
      message: "Fetch successful",
      status: true,
    });
  } catch (error) {
    console.error("Error fetching report or channel:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
export const getContentyByID = async (req: Request, res: Response) => {
  const { id } = req.params;
  const doc = await admin.firestore().doc(`content/${id}`).get();
  const cat = doc.exists ? doc.data() : null;
  return res.json({
    message: "success",
    cat,
    status: true,
  });
};

export const ReportDecision = async (req: Request, res: Response) => {
  const { decision, appeal_id, channel_Id } = req.body;
  const database = admin.firestore();
  const [appel, channel] = await Promise.all([
    getReportbyID(appeal_id),
    getChannelID(channel_Id as string),
  ]);

  if (decision === "Block") {
    const commentRef = database.collection("Report").doc(appel.id);

    await commentRef.update({
      isClosed: true,
      status: "Block",
    });
    const ChennelRef = database.collection("channel").doc(channel.id);
    await ChennelRef.update({
      isActive: false,
      content_Lead: appel.id,
      contentLead_type: appel.type,
    });
    return res.json({ message: "success" });
  }

  if (decision === "reject") {
    const commentRef = database.collection("Report").doc(appel.id);
    await commentRef.update({
      isClosed: true,
      status: "Rejected",
    });
    return res.json({ message: "success" });
  }
  if (decision === "request_verification") {
    const commentRef = database.collection("Report").doc(appel.id);
    await commentRef.update({
      isClosed: true,
      status: "Verification Required",
    });
    const receipt = await getUserByID(channel.id);
    await sendEmail(
      receipt.email as string,
      `Verification Required|${channel.name}`,
      Templet.AccountOpen
    );
    return res.json({ message: "success" });
  }
  return res.status(400).json({ message: "error" });
};

export const deactivateChannel = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const userId = req.params.id; // Channel ID (user ID)
  const { deactive } = req.body; // Expected to be boolean

  // Validate request body
  if (typeof deactive !== 'boolean') {
    return res.status(400).json({
      message: "Invalid request body. 'deactive'",
      status: false
    });
  }

  try {
    const channelRef = database.collection("channel").doc(userId);
    const channelDoc = await channelRef.get();

    if (!channelDoc.exists) {
      return res.status(404).json({
        message: "Channel not found",
        status: false,
      });
    }

    // Update based on the deactive value
    await channelRef.update({
      deactivated: deactive,
    });

    const action = deactive ? "deactivated" : "activated";
    
    return res.json({
      message: `Channel successfully ${action}`,
      status: true,
      deactivated: deactive
    });
  } catch (error) {
    console.error('Channel toggle error:', error);
    return res.status(500).json({
      error: "Internal server error",
      status: false,
    });
  }
};
