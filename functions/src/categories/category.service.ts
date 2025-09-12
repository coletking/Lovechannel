import admin from "firebase-admin";
import { getDate, getFirebaseId } from "../utils";
import { Category, tages } from "./Interface";

export const createCategory = async (tag: string, subCategory:string, image:string, subCategoryUrl:string, introduction:string) => {
  const newTag = tag.toLowerCase().trim();
  let isTag = await getCateoryByName(newTag);
  if (!isTag) {
    const id = await getFirebaseId()
    await admin.firestore().doc(`category/${id}`).set({
      id,
      name: tag.toLowerCase().trim(),
      isAcive:true,
      image:image,
      createAt: getDate(),
      introduction
    });
    const subid = await getFirebaseId()
    await admin.firestore().doc(`Subcategory/${subid}`).set({
      id:subid,
      name: subCategory.toLowerCase().trim(),
      categoryID:id,
      isAcive:true,
      image:subCategoryUrl,
      createAt: getDate(),
    });
    return true;
  }
  return true;
};

export async function getCategoryByID(id: string) {
  const database = admin.firestore();
  const version = await database.doc(`category/${id}`).get();
  const tag = version.data() as Category;
  if (!tag) {
    return null;
  }
  return tag;
}

export const getCateoryByName = async (name: string) => {
  const database = admin.firestore();
  let query = database.collection("category").where("name", "==", name);
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users[0] as Category;
};

export const getCatoerys = async (name: string) => {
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

export const getSubCatoerys = async (Subid: string) => {
  const database = admin.firestore();
  let query = database.collection("Subcategory").where("categoryID", "==", Subid);
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users;
};

export const getSubCategory = async () => {
  const database = admin.firestore();
  let query = database.collection("Subcategory");
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users;
};

export const getBlogSubCategory = async () => {
  const database = admin.firestore();
  let query = database.collection("blogCategory");
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users;
};




export const getSubCateoryByName = async (name: string) => {
  const database = admin.firestore();
  let query = database.collection("Subcategory").where("name", "==", name);
  const querySnapshot = await query.get();
  const users: any[] = [];
  querySnapshot.forEach((doc) => {
    const user = { ...doc.data(), id: doc.id };
    users.push(user);
  });
  return users[0] as tages;
};


export const createSubCategoryService = async (subCategory: string, image:string, CategoryID:string) => {
  const newTag = subCategory.toLowerCase().trim();
  let isTag = await getSubCateoryByName(newTag);
  if (!isTag) {
    const id = await getFirebaseId()
    await admin.firestore().doc(`Subcategory/${id}`).set({
      id:id,
      name: subCategory.toLowerCase().trim(),
      categoryID:CategoryID,
      isAcive:true,
      image:image,
      createAt: getDate(),
    });
    return true;
  }
  return true;
};


export const getStoredfileUrl = async(image:string)=>{
  const base64String = image;
  const filename = `${Date.now()}.jpg`; // You can modify the extension as needed
  const buffer = Buffer.from(base64String, "base64");
  const file = admin.storage().bucket().file(filename);
  await file.save(buffer, {
    metadata: {
      contentType: "image/jpeg", // Modify content type as per your requirement
    },
  });

  // Get the signed URL for the stored image
  const [url] = await file.getSignedUrl({
    action: "read",
    expires: "03-01-2500",
  });
  return url
}


export async function getSubCategoryByID(id: string) {
  const database = admin.firestore();
  const version = await database.doc(`Subcategory/${id}`).get();
  const tag = version.data() as Category;
  if (!tag) {
    return null;
  }
  return tag;
}

export const extractFilePathFromUrl = (url: string): string => {
  const urlObj = new URL(url);
  const bucketName = "lovechannel-stagging.appspot.com"; // Replace with your actual bucket name
  const filePath = urlObj.pathname.startsWith(`/${bucketName}/`)
    ? urlObj.pathname.slice(bucketName.length + 2) // Remove the leading slash and bucket name
    : urlObj.pathname.slice(1); // Remove only the leading slash if the bucket name is not included
  return decodeURIComponent(filePath);
};