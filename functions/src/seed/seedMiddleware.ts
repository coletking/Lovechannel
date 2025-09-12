import { Request, Response, NextFunction } from 'express';
import CategorySeeder, { SeedResult } from './categorySeeder';

// Types
interface SeedingStatus {
  seeded: boolean;
  timestamp: string;
  status: 'completed' | 'pending' | 'error';
  error?: string;
}

interface ErrorResponse {
  error: string;
  message: string;
}

// Global promise to ensure seeding runs only once per application lifecycle
let seedingPromise: Promise<SeedResult> | null = null;

/**
 * Middleware to ensure data is seeded before handling requests
 * Use this on routes that require seeded data
 */
async function ensureSeeded(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!seedingPromise) {
    seedingPromise = (async (): Promise<SeedResult> => {
      try {
        console.log('🌱 Initializing seeding middleware...');
        const seeder = new CategorySeeder();
        const result = await seeder.runSeeder();
        console.log('✅ Seeding middleware completed:', result);
        return result;
      } catch (error) {
        console.error('❌ Seeding middleware failed:', error);
        throw error;
      }
    })();
  }
  
  try {
    await seedingPromise;
    next();
  } catch (error) {
    console.error('❌ Seeding middleware error:', error);
    
    const errorResponse: ErrorResponse = {
      error: 'Application initialization failed',
      message: 'Database seeding encountered an error'
    };
    
    res.status(500).json(errorResponse);
  }
}

/**
 * Initialize seeding on application startup
 * Call this in your main app file
 */
async function initializeSeeding(): Promise<SeedResult> {
  try {
    console.log('🚀 Starting application seeding initialization...');
    
    const seeder = new CategorySeeder();
    const result = await seeder.runSeeder();
    
    console.log('✅ Application seeding initialization completed:', result);
    return result;
  } catch (error) {
    console.error('❌ Application seeding initialization failed:', error);
    throw error;
  }
}

/**
 * Health check function to verify seeding status
 */
async function getSeedingStatus(): Promise<SeedingStatus> {
  try {
    const seeder = new CategorySeeder();
    const isSeeded = await seeder.hasBeenSeeded();
    
    return {
      seeded: isSeeded,
      timestamp: new Date().toISOString(),
      status: isSeeded ? 'completed' : 'pending'
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return {
      seeded: false,
      timestamp: new Date().toISOString(),
      status: 'error',
      error: errorMessage
    };
  }
}

/**
 * Reset seeding promise (useful for testing)
 */
function resetSeedingState(): void {
  seedingPromise = null;
  console.log('🔄 Seeding state reset');
}

/**
 * Express middleware factory with options
 */
interface SeedingMiddlewareOptions {
  skipOnError?: boolean;
  customErrorMessage?: string;
}

function createSeedingMiddleware(options: SeedingMiddlewareOptions = {}) {
  const { skipOnError = false, customErrorMessage } = options;
  
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await ensureSeeded(req, res, next);
    } catch (error) {
      if (skipOnError) {
        console.warn('⚠️ Seeding failed but continuing due to skipOnError option');
        next();
      } else {
        const errorResponse: ErrorResponse = {
          error: customErrorMessage || 'Application initialization failed',
          message: 'Database seeding encountered an error'
        };
        
        res.status(500).json(errorResponse);
      }
    }
  };
}

export {
  ensureSeeded,
  initializeSeeding,
  getSeedingStatus,
  resetSeedingState,
  createSeedingMiddleware,
  SeedingStatus,
  ErrorResponse
};

export default {
  ensureSeeded,
  initializeSeeding,
  getSeedingStatus,
  resetSeedingState,
  createSeedingMiddleware
};