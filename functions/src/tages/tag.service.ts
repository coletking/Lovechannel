import admin from "firebase-admin";
import { getDate, getFirebaseId } from "../utils";
import { tages, tags } from "./Interface";
import { userModel } from "../user/interface";

export const createTag = async (tag: string) => {
  const newTag = tag.toLowerCase().trim();
  let isTag = await getTagByName(newTag);
  if (!isTag) {
    const id = await getFirebaseId()
    await admin.firestore().doc(`tags/${id}`).set({
      id,
      name: tag.toLowerCase().trim(),
      createAt: getDate(),
    });
    return true;
  }
  return true;
};

export async function getTagByID(id: string) {
  const database = admin.firestore();
  const version = await database.doc(`tages/${id}`).get();
  const tag = version.data() as tages;
  if (!tag) {
    return null;
  }
  return tag;
}

export const getTagByName = async (name: string) => {
  const database = admin.firestore();
  let query = database.collection("tages").where("name", "==", name);
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users[0] as tages;
};

export const getTags = async (name: string) => {
  const database = admin.firestore();
  let query = database.collection("tages");
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users[0];
};

export const getallTags = async () => {
  const database = admin.firestore();
  let query = database.collection("tages");
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users;
};

export const getallTagsbyType = async (type:string) => {

  const database = admin.firestore();
  let query = database.collection("tags").where("type","==",type);
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users;
};




export const createTagsManually = async () => {
    const tages = tags
  for (let index = 0; index < tages.length; index++) {
    const element = tages[index];
    await createTag(element)
  }
  return true
};
export const addTageToUser = async (tags: string[], user: userModel) => {
  let userTages = user.tags ? user.tags : [];
  const userTagsUpper = userTages.map(tag => tag.toUpperCase()); // Convert user's tags to uppercase for comparison

  for (const newTag of tags) {
    const newTagUpper = newTag.toUpperCase();
    if (!userTagsUpper.includes(newTagUpper)) {
      if (userTages.length >= 100) {
        userTages.shift(); // Remove the oldest tag to maintain the length of 100
      }
      userTages.push(newTag); // Add the new tag
      userTagsUpper.push(newTagUpper); // Also add the uppercase version to the comparison array
    }
  }

  await admin.firestore().doc(`users/${user.id}`).update({
    tags: userTages, // Update the tags in the database
    istagSelected:true
  });

  return true;
};
