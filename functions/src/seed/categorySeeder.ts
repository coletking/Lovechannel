import admin from 'firebase-admin';
import { initializeFirebase, getFirestore } from '../config/firebase';

// Types and Interfaces
interface SeedCategory {
  name: string;
  intro: string;
  createdAt: admin.firestore.Timestamp;
}

interface CategoryDocument extends SeedCategory {
  id: string;
  updatedAt: admin.firestore.FieldValue;
}

interface SeedResult {
  success: boolean;
  seededCount?: number;
  skipped?: boolean;
  message?: string;
}

interface SeederOptions {
  force?: boolean;
}

interface SeedStatus {
  categories_seeded: boolean;
  seeded_at?: admin.firestore.FieldValue;
  version: string;
  last_reset?: admin.firestore.FieldValue;
}

// Seed data for categories
const SEED_CATEGORIES: SeedCategory[] = [
  {
    name: 'Activities',
    intro: 'Music is food to our soul',
    createdAt: admin.firestore.Timestamp.fromDate(new Date('2025-01-25T10:29:00Z'))
  },
  {
    name: 'Document',
    intro: 'Share document',
    createdAt: admin.firestore.Timestamp.fromDate(new Date('2025-09-05T02:28:00Z'))
  },
  {
    name: 'Audio',
    intro: 'share audio',
    createdAt: admin.firestore.Timestamp.fromDate(new Date('2025-09-05T02:04:00Z'))
  },
  {
    name: 'Videos',
    intro: 'share video',
    createdAt: admin.firestore.Timestamp.fromDate(new Date('2025-09-05T02:03:00Z'))
  }
];

// Collection names
const COLLECTIONS = {
  CATEGORIES: 'category',
  SYSTEM_CONFIG: 'system_config'
} as const;

// Seeding flag document
const SEED_FLAG_DOC = 'seed_status';

class CategorySeeder {
  private readonly db: admin.firestore.Firestore;

  constructor() {
    // Ensure Firebase is initialized using your existing config
    initializeFirebase();
    this.db = getFirestore();
  }

  /**
   * Check if seeding has already been completed
   */
  async hasBeenSeeded(): Promise<boolean> {
    try {
      const seedDoc = await this.db
        .collection(COLLECTIONS.SYSTEM_CONFIG)
        .doc(SEED_FLAG_DOC)
        .get();

      return seedDoc.exists && seedDoc.data()?.categories_seeded === true;
    } catch (error) {
      console.error('Error checking seed status:', error);
      return false;
    }
  }

  /**
   * Mark seeding as completed
   */
  private async markAsSeeded(): Promise<void> {
    try {
      const seedData: SeedStatus = {
        categories_seeded: true,
        seeded_at: admin.firestore.FieldValue.serverTimestamp(),
        version: '1.0.0'
      };

      await this.db
        .collection(COLLECTIONS.SYSTEM_CONFIG)
        .doc(SEED_FLAG_DOC)
        .set(seedData, { merge: true });

      console.log('✅ Seeding status marked as completed');
    } catch (error) {
      console.error('Error marking seed status:', error);
      throw error;
    }
  }

  /**
   * Seed categories data
   */
  private async seedCategories(): Promise<SeedResult> {
    const batch = this.db.batch();
    let seededCount = 0;

    try {
      console.log('🌱 Starting category seeding...');

      for (const category of SEED_CATEGORIES) {
        // Create a reference for each category (auto-generated ID)
        const categoryRef = this.db.collection(COLLECTIONS.CATEGORIES).doc();
        
        const categoryDoc: CategoryDocument = {
          ...category,
          id: categoryRef.id, // Store the auto-generated ID
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        };
        
        // Add to batch
        batch.set(categoryRef, categoryDoc);

        seededCount++;
        console.log(`📝 Prepared category: ${category.name}`);
      }

      // Commit the batch
      await batch.commit();
      console.log(`✅ Successfully seeded ${seededCount} categories`);

      // Mark as seeded
      await this.markAsSeeded();

      return { success: true, seededCount };
    } catch (error) {
      console.error('❌ Error seeding categories:', error);
      throw error;
    }
  }

  /**
   * Force reseed (use with caution - will delete existing data)
   */
  async forceReseed(): Promise<SeedResult> {
    try {
      console.log('🔄 Force reseeding - clearing existing data...');

      // Delete existing categories
      const existingCategories = await this.db.collection(COLLECTIONS.CATEGORIES).get();
      const deletePromises = existingCategories.docs.map(doc => doc.ref.delete());
      await Promise.all(deletePromises);

      console.log(`🗑️ Deleted ${existingCategories.size} existing categories`);

      // Reset seed flag
      const resetData: Partial<SeedStatus> = {
        categories_seeded: false,
        last_reset: admin.firestore.FieldValue.serverTimestamp()
      };

      await this.db
        .collection(COLLECTIONS.SYSTEM_CONFIG)
        .doc(SEED_FLAG_DOC)
        .set(resetData, { merge: true });

      // Proceed with seeding
      return await this.seedCategories();
    } catch (error) {
      console.error('❌ Error during force reseed:', error);
      throw error;
    }
  }

  /**
   * Main seeding function - checks if needed and seeds
   */
  async runSeeder(options: SeederOptions = {}): Promise<SeedResult> {
    const { force = false } = options;

    try {
      if (force) {
        console.log('🔄 Force seeding requested...');
        return await this.forceReseed();
      }

      // // Check if already seeded
      // const alreadySeeded = await this.hasBeenSeeded();

      // if (alreadySeeded) {
      //   console.log('✅ Categories already seeded, skipping...');
      //   return { success: true, skipped: true, message: 'Already seeded' };
      // }

      // Check if categories collection already has data
      const existingCategories = await this.db
        .collection(COLLECTIONS.CATEGORIES)
        .limit(1)
        .get();

      if (!existingCategories.empty) {
        console.log('⚠️ Categories collection already contains data, marking as seeded...');
        await this.markAsSeeded();
        return { success: true, skipped: true, message: 'Data exists, marked as seeded' };
      }

      // Proceed with seeding
      return await this.seedCategories();
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      throw error;
    }
  }

  /**
   * Get database instance (for admin routes)
   */
  getDatabase(): admin.firestore.Firestore {
    return this.db;
  }
}

export default CategorySeeder;
export { SeedCategory, CategoryDocument, SeedResult, SeederOptions };