import {Blog, blogCategory } from "../categories/Interface";
import { getFirebaseId, getDate } from "../utils";
import admin from "firebase-admin";
export const BlogCatgory = async (name:string) => {
    const subid = await getFirebaseId()
    await admin.firestore().doc(`blogCategory/${subid}`).set({
      id:subid,
      name, 
      createAt: getDate(),
    });
    return true;
};

export async function getBlogCategoryById(id: string) {
  const database = admin.firestore();
  const version = await database.doc(`blogCategory/${id}`).get();
  const blog = version.data() as blogCategory; 
  if (!blog) {
    return null;
  }
  return blog;
}


export async function getBlogById(id: string) {
  const database = admin.firestore();
  const version = await database.doc(`blog/${id}`).get();
  const blog = version.data() as Blog;
  if (!blog) {
    return null;
  }
  return blog;
}


export const getCatoerys = async (name: string) => {
  const database = admin.firestore();
  let query = database.collection("blogCategory");
  const querySnapshot = await query.get();
  const categories: any[] = [];
  querySnapshot.forEach((doc) => {
    const blogCategory = { ...doc.data(), id: doc.id };
    categories.push(blogCategory);
  });
  return categories;
};