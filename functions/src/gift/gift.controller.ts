import { Request, Response } from "express";

import { getThumbnailsStoredfileUrl } from "../channel/channel.service";
import { createGiftService, deleteGiftService, getGiftByIdService, getGiftsService, updateGiftService } from "./gift.service";

export const createGift = async (req: Request, res: Response) => {
  const { name, description, amount,image } = req.body;
 
  if (!name || !description || !amount || !image) {
    return res.status(400).json({
      status: false,
      message: "Payload error",
      data: null,
    });
  }

  const imageUrl = await getThumbnailsStoredfileUrl(image);
  const createdGift = await createGiftService(name, description, amount, imageUrl);

  if (!createdGift) {
    return res.status(500).json({
      status: false,
      message: "Error creating gift",
      data: null,
    });
  }

  return res.status(201).json({
    status: true,
    message: "Gift created successfully",
    data: createdGift,
  });
};

export const updateGift = async (req: Request, res: Response) => {
  const { name, description, amount , image, isnewImage} = req.body;
  const { giftId } = req.params;

  if(amount < 0){
    return res.status(400).json({
      status: false,
      message: "Payload error",
      data: null,
      });
  }

  if(isNaN(amount)){
    return res.status(400).json({
      status: false,
      message: "Payload error",
      data: null,
      });
  }

  if (!name || !description || !amount || !image) {
    return res.status(400).json({
      status: false,
      message: "Payload error",
      data: null,
      });
    }
  const imageUrl = isnewImage ? await getThumbnailsStoredfileUrl(image) : image;
  const updatedGift = await updateGiftService(giftId, name, description, amount, imageUrl);

  if (!updatedGift) {
    return res.status(500).json({
      status: false,
      message: "Error updating gift",
      data: null,
    });
  }

  return res.status(200).json({
    status: true,
    message: "Gift updated successfully",
    data: updatedGift,
  });
};

export const deleteGift = async (req: Request, res: Response) => {
  const { giftId } = req.params;

  const deleted = await deleteGiftService(giftId);

  if (!deleted) {
    return res.status(500).json({
      status: false,
      message: "Error deleting gift",
      data: null,
    });
  }

  return res.status(200).json({
    status: true,
    message: "Gift deleted successfully",
    data: null,
  });
};

export const getGifts = async (req: Request, res: Response) => {
  const gifts = await getGiftsService();

  if (!gifts) {
    return res.status(500).json({
      status: false,
      message: "Error fetching gifts",
      data: null,
    });
  }

  return res.status(200).json({
    status: true,
    message: "Gifts fetched successfully",
    data: gifts,
  });
};

export const getGiftById = async (req: Request, res: Response) => {
  const { giftId } = req.params;
  const gift = await getGiftByIdService(giftId);

  if (!gift) {
    return res.status(404).json({
      status: false,
      message: "Gift not found",
      data: null,
    });
  }

  return res.status(200).json({
    status: true,
    message: "Gift fetched successfully",
    data: gift,
  });
};
