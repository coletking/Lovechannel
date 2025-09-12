// main.ts or index.ts
import * as functions from "firebase-functions";
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import admin from "firebase-admin";
import dotenv from "dotenv";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { params } from "./config/firebase";
import { tagRouter } from "./tages/tag.route";
import { userRouter } from "./user/user.route";
import { AuthRouter } from "./auth/auth.route";
import { categoryRouter } from "./categories/category.route";
import { channelRouter } from "./channel/channel.route";
import { giftRouter } from "./gift/gift.route";
import { PaymentRouter } from "./payment/payment.route";
import { blogRouter } from "./blog/blog.route";
import { transactionRouter } from "./trasaction/transaction.route";
import { EmarketRouter } from "./Emarket/Emarket.route";
import { initializeSeeding } from "./seed/seedMiddleware";
import { AdvertRouter } from "./advert/user.route";
import { scheduledAdvertCleanup } from './cron/midNight';

dotenv.config();

// Firebase initialization
interface FirebaseParams {
  project_id: string;
  private_key: string;
  client_email: string;
  firebase_bucket: string;
}

try {
  const { project_id, private_key, client_email, firebase_bucket } = params as FirebaseParams;

  if (!project_id || !private_key || !client_email || !firebase_bucket) {
    throw new Error("Missing required configuration parameters in params.");
  }

  const formatPrivateKey = (key: string) => key.replace(/\\n/g, "\n");

  const cert = admin.credential.cert({
    projectId: project_id,
    privateKey: formatPrivateKey(private_key),
    clientEmail: client_email,
  });

  admin.initializeApp({
    credential: cert,
    projectId: project_id,
    storageBucket: firebase_bucket,
  });
} catch (error) {
  console.error("Error initializing Firebase:", error);
  throw error;
}

const app = express();

app.use(compression());
app.use(cors());
app.use(bodyParser.json({ limit: "200mb" }));

// Rate limiter configuration
const limiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes (was commented as 15 minutes but set to 5)
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

// Apply the rate limiter to all routes
app.use(limiter);

// Middleware to restrict auth routes to specific hosts
// const restrictToHost = (req: express.Request, res: express.Response, next: express.NextFunction) => {
//   const allowedHost = process.env.ALLOWED_HOST; // Add your Firebase host URL here
//   const origin = req.get("Origin") || req.get("Referer");

//   if (!origin || !origin.includes(allowedHost)) {
//     return res.status(403).json({ message: "Access forbidden: invalid host" });
//   }
//   next();
// };

// Apply the restriction middleware to auth routes
app.use("/v1/auth", AuthRouter());
// Set up other routes
app.use("/v1/tag", tagRouter());
app.use("/v1/user", userRouter());
app.use("/v1/channel", channelRouter());
app.use("/v1/gifts", giftRouter());
app.use("/v1/category", categoryRouter());
app.use("/v1/payment", PaymentRouter);
app.use("/v1/blog", blogRouter());
app.use("/v1/transaction", transactionRouter());
app.use("/v1/emarket", EmarketRouter());
app.use("/v1/admin/advert", AdvertRouter()); // Fixed typo: was "/vi/advert"

// Initialize seeding on startup (optional - runs automatically with middleware)
async function initializeApp() {
  try {
    console.log('🚀 Initializing application...');
    
    // Run seeding on startup (optional)
    const seedResult = await initializeSeeding();
    console.log('✅ Seeding initialization completed:', seedResult);
    
    return seedResult;
  } catch (error) {
    console.error('❌ Application initialization failed:', error);
    return null;
  }
}

const PORT = 3000;

// Option 1: Initialize seeding before starting server
initializeApp().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
    console.log(`🔧 Admin panel: http://localhost:${PORT}/admin`);
  });
}).catch(error => {
  console.error('Failed to initialize app:', error);
  process.exit(1);
});

export const api = functions.https.onRequest(app);

// Export the scheduled functions
export { scheduledAdvertCleanup };


