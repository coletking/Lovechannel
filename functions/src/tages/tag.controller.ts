import { Request, Response } from "express";
import admin from "firebase-admin";
import {
  addTageToUser,
  createTag,
  createTagsManually,
  getTagByID,
  getTagByName,
} from "./tag.service";
import { tages } from "./Interface";
import { UserPayload } from "../types/express";
import { getUserByID } from "../user/user.service";
import { userModel } from "../user/interface";

export const createTage = async (req: Request, res: Response) => {
  const {tags } = req.body;

  if ( !tags || !Array.isArray(tags)) {
    return res.json({
      status: false,
      message: "Payload error",
      data: null,
    });
  }

  for (const tag of tags) {
    await createTag(tag);
  }

  return res.json({
    status: true,
    message: "Tags created successfully",
    data: [],
  });
};

export const getAllForRegistration = async (req: Request, res: Response) => {
  const database = admin.firestore();
  const limit = 1000; // Fetch 1000 documents first to shuffle and sample from
  const sampleSize = 20; // The final sample size to return

  try {
    let query = database.collection("tages").limit(limit);

    const querySnapshot = await query.get();

    const tagNames: string[] = [];
    querySnapshot.forEach((doc) => {
      const tagData = doc.data();
      if (tagData.name) {
        tagNames.push(tagData.name);
      }
    });

    // Shuffle the fetched tag names
    for (let i = tagNames.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tagNames[i], tagNames[j]] = [tagNames[j], tagNames[i]];
    }

    // Return the first 20 tag names from the shuffled list
    const limitedTagNames = tagNames.slice(0, sampleSize);

    return res.json({
      status: true,
      message: "Tag names fetched successfully",
      data: limitedTagNames,
    });
  } catch (error) {
    console.error("Error fetching tag names:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllTag = async (req: Request, res: Response) => {
  const database = admin.firestore();
  try {
    let query = database.collection("tages");

    const querySnapshot = await query.get();

    const tags: any[] = [];
    querySnapshot.forEach((doc) => {
      const tag = { ...doc.data(), id: doc.id };
      tags.push(tag);
    });

    // Shuffle the fetched tags
    for (let i = tags.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tags[i], tags[j]] = [tags[j], tags[i]];
    }

    // Return the first 20 tags from the shuffled list
    const limitedTags = tags;

    return res.json({
      status: true,
      message: "Tags fetched successfully",
      data: limitedTags,
      count: limitedTags.length,
    });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getTag = async (req: Request, res: Response) => {
  const name = req.params.name;
  try {
    const tag: tages = await getTagByName(name);
    if (!tag) {
      return res.json({
        status: false,
        message: "No tag found",
        data: null,
      });
    }
    return res.json({
      status: true,
      message: "Tags fetched successfully",
      data: tag,
    });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const createTagM = async (req: Request, res: Response) => {
  try {
    await createTagsManually();
    return res.json({
      status: true,
      message: "Tags fetched successfully",
      data: null,
    });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const addTageToUserDocument = async (req: Request, res: Response) => {
  const user = req.user as UserPayload;
  const tages = req.body.tage;

  const userData = await getUserByID(user.id);
  try {
    await addTageToUser(tages, userData as userModel);
    return res.json({
      status: true,
      message: "Tags saved successfully happy watching",
      data: null,
    });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return res.json({
      status: false,
      message: "Tags saved successfully happy watching",
      data: null,
    });
  }
};

export const DeleteTags = async (req: Request, res: Response) => {
  const { tagID } = req.body;

  const category = await getTagByID(tagID);
  if (!category) {
    return res.json({
      status: false,
      message: "No Category found",
    });
  }

  await admin.firestore().doc(`tages/${tagID}`).delete();

  return res.json({
    status: true,
    message: "Tag deleted successfully",
    data: null,
  });
};
