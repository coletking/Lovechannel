import { Request, Response } from "express";
import admin from "firebase-admin";
import { tages } from "./Interface";
import {
  createCategory,
  createSubCategoryService,
  extractFilePathFromUrl,
  getBlogSubCategory,
  getSubCategoryByID,
  getSubCateoryByName,
  getSubCatoerys,
} from "./category.service";
import { getThumbnailsStoredfileUrl } from "../channel/channel.service";

export const createMainCategory = async (req: Request, res: Response) => {
  const { Category, subCategory, image, subCategoryImage, introduction } =
    req.body;
  if (
    !Category ||
    !image ||
    !subCategory ||
    !subCategoryImage ||
    !introduction
  ) {
    return res.json({
      status: false,
      message: "payload error",
      data: null,
    });
  }
  const [categoryUrl, subCategoryUrl] = await Promise.all([
    getThumbnailsStoredfileUrl(image),
    getThumbnailsStoredfileUrl(subCategoryImage),
  ]);
  const createdData = await createCategory(
    Category,
    subCategory,
    categoryUrl,
    subCategoryUrl,
    introduction
  );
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

export const createSubCategory = async (req: Request, res: Response) => {
  const { name, image, subCategoryID } = req.body;
  if (!name || !image || !subCategoryID) {
    return res.json({
      status: false,
      message: "payload error",
      data: null,
    });
  }

  const l = await getThumbnailsStoredfileUrl(image)
  const createdData = await createSubCategoryService(
    name,
    l,
    subCategoryID
  );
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


export const getAllCategory = async (req: Request, res: Response) => {
  const database = admin.firestore();
  try {
    let query = database.collection("category");

    const querySnapshot = await query.get();

    const tags: any[] = [];
    querySnapshot.forEach((doc) => {
      const tag = { ...doc.data(), id: doc.id };
      tags.push(tag);
    });
    const limitedTags = tags;
    return res.json({
      status: true,
      message: "Category fetched successfully",
      data: limitedTags,
      count: limitedTags.length,
    });
  } catch (error) {
    console.error("Error fetching tags:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getSubCategoryByName = async (req: Request, res: Response) => {
  const name = req.params.name;
  try {
    const tag: tages = await getSubCateoryByName(name);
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

export const getAllSubCategory = async (req: Request, res: Response) => {
  const SubID = req.params.SubID;
  try {
    const tag: tages[] = await getSubCatoerys(SubID);
    if (tag.length <= 0) {
      return res.json({
        status: false,
        message: "No tag found",
        data: null,
      });
    }
    return res.json({
      status: true,
      message: "Category fetched successfully",
      data: tag,
    });
  } catch (error) {
    console.error("Error fetching Category:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const getAllBlogSubCategory = async (req: Request, res: Response) => {
  try {
    const tag: tages[] = await getBlogSubCategory();
    if (tag.length <= 0) {
      return res.json({
        status: false,
        message: "No category found",
        data: null,
      });
    }
    return res.json({
      status: true,
      message: "Category fetched successfully",
      data: tag,
    });
  } catch (error) {
    console.error("Error fetching Category:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


export const editCategory = async (req: Request, res: Response) => {
  const { CateoryID, name, image, introduction } = req.body;
  const categroy = await getCategoryByID(CateoryID);
  if (!categroy) {
    return res.json({
      status: false,
      message: "No Category found",
    });
  }
  await admin
    .firestore()
    .doc(`category/${CateoryID}`)
    .update({
      name: name ? name.toLowerCase().trim() : categroy?.name,
      image: image ? image : categroy.image,
      introduction: introduction ? introduction : categroy.introduction,
    });
  return res.json({
    status: true,
    message: "Category Updated successfully",
    data: null,
  });
};
export const editSubCategory = async (req: Request, res: Response) => {
  const { CateoryID, name, image } = req.body;
  const categroy = await getSubCategoryByID(CateoryID);
  if (!categroy) {
    return res.json({
      status: false,
      message: "No Category found",
    });
  }
  await admin
    .firestore()
    .doc(`Subcategory/${CateoryID}`)
    .update({
      name: name ? name.toLowerCase().trim() : categroy?.name,
      image: image ? image : categroy.image,
    });
  return res.json({
    status: true,
    message: "SubCategory Updated successfully",
    data: null,
  });
};



export const DeleteSubCategory = async (req: Request, res: Response) => {
  const { CateoryID } = req.body;

  const category = await getSubCategoryByID(CateoryID);
  if (!category) {
    return res.json({
      status: false,
      message: "No Category found",
    });
  }
  if (category.image) {
    const filePath = extractFilePathFromUrl(category.image);
    await admin.storage().bucket().file(filePath).delete();
  }

  await admin.firestore().doc(`Subcategory/${CateoryID}`).delete();

  return res.json({
    status: true,
    message: "Category and its subcategories deleted successfully",
    data: null,
  });
};

export const DeleteCategory = async (req: Request, res: Response) => {
  const { CateoryID } = req.body;
  const category = await getCategoryByID(CateoryID);
  if (!category) {
    return res.json({
      status: false,
      message: "No Category found",
    });
  }

  const subcategoriesSnapshot = await admin
    .firestore()
    .collection("Subcategory")
    .where("categoryID", "==", CateoryID)
    .get();

  const deletePromises = subcategoriesSnapshot.docs.map(async (doc) => {
    const subcategoryData = doc.data();
    if (subcategoryData.image) {
      const url = new URL(subcategoryData.image);
      const fileName = decodeURIComponent(url.pathname.split('/').pop() as string);

      //const filePath = extractFilePathFromUrl(subcategoryData.image);

      await admin
        .storage()
        .bucket()
        .file(fileName as string)
        .delete();
    }
    return doc.ref.delete();
  });

  await Promise.all(deletePromises);
  if (category.image) {
    const url = new URL(category.image);
    const fileName = decodeURIComponent(url.pathname.split('/').pop() as string) ;
    //  const filePath = extractFilePathFromUrl(category.image);
    await admin
      .storage()
      .bucket()
      .file(fileName as string)
      .delete();
  }

  await admin.firestore().doc(`category/${CateoryID}`).delete();

  return res.json({
    status: true,
    message: "Category and its subcategories deleted successfully",
    data: null,
  });
};

const getCategoryByID = async (id: string) => {
  const doc = await admin.firestore().doc(`category/${id}`).get();
  return doc.exists ? doc.data() : null;
};



export const getCategoryById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const doc = await admin.firestore().doc(`category/${id}`).get();
  const data = doc.exists ? doc.data() : null;
  return res.json({
    status:data?true:false,
    data:data? data:null,
    message:data?"successful":"error"
  })
};