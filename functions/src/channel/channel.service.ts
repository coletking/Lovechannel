import { tages } from "../tages/Interface";
import Filter from "bad-words";
import * as admin from "firebase-admin";
import { Appeal, channel, Content, reportData } from "../user/interface";

export async function extractNames(tags: tages[]) {
  return tags.map((tag) => tag);
}

export const storeThumbnails = async (thumbnails: string[], type: string) => {
  const urls = [];

  for (const image of thumbnails) {
    if (image) {
      if (!isValidImage(image)) {
        return [
          urls,
          "Wrong file format found, please thumbnails are image file only",
        ];
      }
      const url = await getStoredfileUrl(image, type);
      urls.push(url);
    }
  }

  return [urls];
};

export const storeThumbnailsImages = async (thumbnails: string[]) => {
  const urls = [];

  for (const image of thumbnails) {
    if (image) {
      if (!isValidImage(image)) {

        return [urls];
      }
      const url = await getThumbnailsStoredfileUrl(image);
      urls.push(url);
    }
  }

  return [urls];
};

export const uploadContent = async (
  content: string | string[],
  type: string
) => {


  const MAX_SIZE_KB = 100; // Maximum allowed size in KB
  // Helper function to check file type
  const checkFileType = (fileSignature: string, type: string): boolean => {
    switch (type) {
      case "Document":
        return fileSignature === "application/pdf";
      case "image":
        return ["image/jpeg", "image/png", "image/gif", "image/jpg"].includes(fileSignature);
      case "Audio":
        return ["audio/mp3", "audio/wav", "audio/mpeg"].includes(fileSignature);
      case "Videos":
        return ["video/mp4", "video/avi", "video/mkv"].includes(fileSignature);
      case "Inappropriate content detected in description or title":
        return [
          "video/mp4",
          "video/avi",
          "video/mkv",
          "audio/mp3",
          "audio/wav",
          "image/jpeg",
          "image/png",
          "image/gif",
        ].includes(fileSignature);
      default:
        return false;
    }
  };

  // Helper function to get file signature
  const getFileSignature = (content: string): string => {
    return content.split(";")[0].split(":")[1].toLowerCase();
  };

  // Helper function to calculate content size in KB
  const getContentSizeInKB = (content: string): number => {
    // Decode base64 string
    const base64String = content.split(",")[1]; // Extract base64 portion
    const byteLength = Buffer.from(base64String, "base64").length;
    return byteLength / (1024 * 1024); // Convert bytes to KB
  };

  if (Array.isArray(content)) {
    const urls: string[] = [];
    await Promise.all(
      content.map(async (file) => {
        const fileSignature = getFileSignature(file);
     
        const sizeInKB = getContentSizeInKB(file);

        if (!checkFileType(fileSignature, type) || sizeInKB > MAX_SIZE_KB) {
          console.log("234567")
          return [false];
        }

        const url = await getStoredfileUrl(file, type);
        urls.push(url);
        return [url];
      })
    );

    return urls as string[];
  } else {
    const fileSignature = getFileSignature(content);
    const sizeInKB = getContentSizeInKB(content); 
    if (!checkFileType(fileSignature, type) || sizeInKB > MAX_SIZE_KB) {
      return [false];
    }
    const url = await getStoredfileUrl(content, type);
    return [url];
  }
};


// export const getThumbnailsStoredfileUrl = async (content: string) => {
//   const base64String = content.split(',')[1];
//   let filename = `${Date.now()}`;
//   let contentType = '';

//   const buffer = Buffer.from(base64String, "base64");
//   const file = admin.storage().bucket().file(filename);
//   await file.save(buffer, {
//     metadata: {
//       contentType,
//     },
//   });

//   // Get the signed URL for the stored file
//   const [url] = await file.getSignedUrl({
//     action: 'read',
//     expires: '03-01-2500',
//   });
//   return url;
// }

export const getThumbnailsStoredfileUrl = async (
  content: string
): Promise<string> => {
  const allowedImageTypes = ["image/jpeg", "image/png", "image/gif"];
  const matches = content.match(/^data:(.+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error("Invalid base64 image string");
  }
  const contentType = matches[1];
  const base64String = matches[2];
  if (!allowedImageTypes.includes(contentType)) {
    throw new Error("Invalid image type. Only JPEG, PNG, and GIF are allowed.");
  }

  const filename = `${Date.now()}`;
  const buffer = Buffer.from(base64String, "base64");
  const file = admin.storage().bucket().file(filename);
  await file.save(buffer, {
    metadata: {
      contentType,
    },
  });

  const [url] = await file.getSignedUrl({
    action: "read",
    expires: "03-01-2500",
    responseDisposition: "inline"
  });

  return url;
};

export const getStoredfileUrl = async (content: string, type: string) => {
  const base64String = content.split(",")[1];
  let filename = `${Date.now()}`;
  let contentType = "";
  
  // Extract MIME type from data URL
  const mimeType = content.split(";")[0].split(":")[1].toLowerCase();

  switch (type) {
    case "Document":
      filename += ".pdf";
      contentType = "application/pdf";
      break;
      
    case "image":
      if (mimeType === "image/jpeg") {
        filename += ".jpg";
        contentType = "image/jpeg";
      } else if (mimeType === "image/png") {
        filename += ".png";
        contentType = "image/png";
      } else if (mimeType === "image/gif") {
        filename += ".gif";
        contentType = "image/gif";
      } else if (mimeType === "image/webp") {
        filename += ".webp";
        contentType = "image/webp";
      } else {
        throw new Error(`Unsupported image type: ${mimeType}`);
      }
      break;
      
    case "Audio":
      if (mimeType === "audio/mpeg" || mimeType === "audio/mp3") {
        filename += ".mp3";
        contentType = "audio/mpeg";
      } else if (mimeType === "audio/wav") {
        filename += ".wav";
        contentType = "audio/wav";
      } else if (mimeType === "audio/ogg") {
        filename += ".ogg";
        contentType = "audio/ogg";
      } else {
        throw new Error(`Unsupported audio type: ${mimeType}`);
      }
      break;
      
    case "Videos":
      if (mimeType === "video/mp4") {
        filename += ".mp4";
        contentType = "video/mp4";
      } else if (mimeType === "video/avi") {
        filename += ".avi";
        contentType = "video/avi";
      } else if (mimeType === "video/quicktime") {
        filename += ".mov";
        contentType = "video/quicktime";
      } else if (mimeType === "video/webm") {
        filename += ".webm";
        contentType = "video/webm";
      } else {
        throw new Error(`Unsupported video type: ${mimeType}`);
      }
      break;
      
    case "Activities":
      // Handle mixed media types for Activities
      if (mimeType.startsWith("image/")) {
        if (mimeType === "image/jpeg") {
          filename += ".jpg";
          contentType = "image/jpeg";
        } else if (mimeType === "image/png") {
          filename += ".png";
          contentType = "image/png";
        } else if (mimeType === "image/gif") {
          filename += ".gif";
          contentType = "image/gif";
        } else if (mimeType === "image/webp") {
          filename += ".webp";
          contentType = "image/webp";
        } else {
          throw new Error(`Unsupported image type: ${mimeType}`);
        }
      } else if (mimeType.startsWith("audio/")) {
        if (mimeType === "audio/mpeg" || mimeType === "audio/mp3") {
          filename += ".mp3";
          contentType = "audio/mpeg";
        } else if (mimeType === "audio/wav") {
          filename += ".wav";
          contentType = "audio/wav";
        } else if (mimeType === "audio/ogg") {
          filename += ".ogg";
          contentType = "audio/ogg";
        } else {
          throw new Error(`Unsupported audio type: ${mimeType}`);
        }
      } else if (mimeType.startsWith("video/")) {
        if (mimeType === "video/mp4") {
          filename += ".mp4";
          contentType = "video/mp4";
        } else if (mimeType === "video/webm") {
          filename += ".webm";
          contentType = "video/webm";
        } else if (mimeType === "video/quicktime") {
          filename += ".mov";
          contentType = "video/quicktime";
        } else {
          throw new Error(`Unsupported video type: ${mimeType}`);
        }
      } else {
        throw new Error(`Unsupported media type for Activities: ${mimeType}`);
      }
      break;
      
    default:
      throw new Error(`Invalid file type: ${type}`);
  }

  try {
    const buffer = Buffer.from(base64String, "base64");
    const file = admin.storage().bucket().file(filename);
    
    await file.save(buffer, {
      metadata: {
        contentType,
      },
    });

    // Get the signed URL for the stored file
    const [url] = await file.getSignedUrl({
      action: "read",
      expires: "03-01-2500",
      responseDisposition: "inline"
    });
    
    return url;
  } catch (error:any) {
    console.error("Error storing file:", error);
    throw new Error(`Failed to store file: ${error.message}`);
  }
};

export const isValidImage = (base64String: string) => {
  const validImageTypes = [
    "data:image/png;base64",
    "data:image/jpeg;base64",
    "data:image/gif;base64",
  ];
  return validImageTypes.some((type) => base64String.startsWith(type));
};

export const badWordChecker = async (Word: string) => {
  const badWordsList = badWords;
  const filter = new Filter({ replaceRegex: /(?<!^)./g });
  filter.addWords(...badWordsList);
  if (filter.isProfane(Word)) {
    return [false];
  }

  return [true];
};

const badWords = [
  "abuse",
  "asshole",
  "bastard",
  "bitch",
  "boob",
  "bullshit",
  "cunt",
  "damn",
  "dick",
  "douche",
  "faggot",
  "fuck",
  "hell",
  "jerk",
  "nigger",
  "piss",
  "prick",
  "pussy",
  "shit",
  "slut",
  "whore",
  "anal",
  "ass",
  "balls",
  "bimbo",
  "blowjob",
  "cock",
  "cum",
  "dildo",
  "dyke",
  "fag",
  "fisting",
  "handjob",
  "jizz",
  "kike",
  "milf",
  "nigga",
  "pecker",
  "porn",
  "queer",
  "scrotum",
  "sex",
  "skank",
  "tits",
  "twat",
  "vagina",
  "wank",
  "wanker",
  "wetback",
  "abortion",
  "anus",
  "arse",
  "beaver",
  "blow job",
  "bollocks",
  "boner",
  "clit",
  "clitoris",
  "cockhead",
  "cumshot",
  "cunnilingus",
  "dickhead",
  "fagg",
  "fanny",
  "fellatio",
  "foreskin",
  "gangbang",
  "genital",
  "hand job",
  "homo",
  "jerking",
  "labia",
  "muff",
  "orgasm",
  "penis",
  "rectum",
  "rimjob",
  "screw",
  "semen",
  "spunk",
  "testicle",
  "tit",
  "tosser",
  "vulva",
  "willy",
  "wog",
];

export const getChannelID = async (userId: string) => {
  const database = admin.firestore();
  const version = await database.doc(`channel/${userId}`).get();
  const user = version.data() as channel;
  return user;
};

export const getAppelID = async (userId: string) => {
  const database = admin.firestore();
  const version = await database.doc(`appeals/${userId}`).get();
  const user = version.data() as Appeal;
  return user;
};

export const getContentById = async (id: string) => {
  const database = admin.firestore();
  const version = await database.doc(`content/${id}`).get();
  const user = version.data() as Content;
  return user;
};

export const getReportbyID = async (id: string) => {
  const database = admin.firestore();
  const version = await database.doc(`Report/${id}`).get();
  const user = version.data() as reportData;
  return user;
};

export const Templet = {
  verificationRequired: `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Love Channel</title>
  </head>
  <body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
    <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
      <!-- Email Header -->
     
      <!-- End Email Header -->
  
      <!-- Email Content -->
      <div style="padding:  32px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td>
             <p>Your appeal regarding your channel requires further verification. Please submit the necessary documents to complete the verification process.</p>
        <p>If you need assistance, our support team is here to help.</p>
        <p>Best regards,<br/>The Love Channel Team</p> 
            </td>
          </tr>

        </table>
      </div>
      <!-- End Email Content -->
  
      <!-- Email Footer -->
      <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="width: 100%; text-align: center;">
              <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
            </td>
          </tr>
          <tr>
            <td style="width: 100%; text-align: center;">
        
            </td>
          </tr>
        </table>
      </div>
      <!-- End Email Footer -->
    </div>
  </body>
  </html>
  `,
  rejectedAppe: `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Love Channel</title>
  </head>
  <body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
    <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
      <!-- Email Header -->
      <div style="padding: 24px 32px 0 32px; text-align: center; background-color: #ffffff;">
       
      </div>
      <!-- End Email Header -->
  
      <!-- Email Content -->
      <div style="padding:  32px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td>
            <p>Your appeal regarding your channel has been rejected. Unfortunately, your appeal did not meet our requirements.</p>
        <p>If you have any questions, feel free to reach out to us.</p>
        <p>Best regards,<br/>The Love Channel Team</p>
            </td>
          </tr>

        </table>
      </div>
      <!-- End Email Content -->
  
      <!-- Email Footer -->
      <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="width: 100%; text-align: center;">
              <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
            </td>
          </tr>
          <tr>
            <td style="width: 100%; text-align: center;">
       
            </td>
          </tr>
        </table>
      </div>
      <!-- End Email Footer -->
    </div>
  </body>
  </html>
  `,
  AccountOpen: `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Love Channel</title>
  </head>
  <body style="font-size: 16px; background-color: #f6f6f5; font-family: 'HK Grotesk', sans-serif; margin: 0; padding: 0; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%;">
    <div style="width: 100%; max-width: 567px; margin: 32px auto; background-color: #ffffff;">
      <!-- Email Header -->
      <div style="padding: 24px 32px 0 32px; text-align: center; background-color: #ffffff;">
     
      </div>
      <!-- End Email Header -->
  
      <!-- Email Content -->
      <div style="padding:  32px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td>
           <p>Good news! Your channel has been reopened. You can now continue to manage and create content on our platform.</p>
        <p>If you have any further questions, feel free to contact our support team.</p>
        <p>Best regards,<br/>The Love Channel Team</p>
            </td>
          </tr>

        </table>
      </div>
      <!-- End Email Content -->
  
      <!-- Email Footer -->
      <div style="padding: 20px 32px 24px; background-color: #000000; color: #ffffff; font-size: 14px; font-weight: 300; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="width: 100%; text-align: center;">
              <p style="margin-top: 20px; margin-bottom: 24px; line-height: 1.5; text-align: justify;">If you’d rather not receive this kind of email, you can <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">unsubscribe</a> or <a href="#" style="font-weight: 600; text-decoration: none; color: #ffffff;">manage your email preferences</a>.</p>
            </td>
          </tr>
          <tr>
            <td style="width: 100%; text-align: center;">
       
            </td>
          </tr>
        </table>
      </div>
      <!-- End Email Footer -->
    </div>
  </body>
  </html>
  `,
};
