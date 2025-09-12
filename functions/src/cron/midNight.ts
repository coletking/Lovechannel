import * as functions from "firebase-functions";
import { closeExpiredAdverts } from "../advert/user.controller";

// Scheduled Cloud Function to close expired adverts daily at midnight UTC
export const scheduledAdvertCleanup = functions.pubsub
  .schedule("0 0 * * *") // every midnight (UTC)
  .timeZone("UTC") // Adjust timezone if needed
  .onRun(async (context) => {
    console.log("⏰ Running expired advert cleanup job...");

    try {
      const result = await closeExpiredAdverts();
      if (result.success) {
        console.log(`✅ Advert cleanup completed. ${result.closedCount} adverts closed.`);
      } else {
        console.error("❌ Advert cleanup failed:", result.error);
      }
    } catch (error) {
      console.error("🔥 Error in advert cleanup cron job:", error);
    }

    return null; // Required for Firebase functions
  });

// Optional: HTTP endpoint to trigger cleanup manually (for testing)
export const triggerAdvertCleanup = functions.https.onRequest(async (req, res) => {
  console.log("Manually triggering advert cleanup...");
  try {
    const result = await closeExpiredAdverts();
    res.json({ message: "Manual cleanup done", result });
  } catch (error) {
    console.error("Error in manual cleanup:", error);
    res.status(500).json({ error: "Manual cleanup failed" });
  }
});
