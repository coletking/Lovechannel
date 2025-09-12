
import { initializeFirebase } from "../config/firebase";
import CategorySeeder, { SeedResult } from "../seed/categorySeeder";

interface CliArgs {
  force: boolean;
  help: boolean;
}

initializeFirebase();

function parseArgs(args: string[]): CliArgs {
  return {
    force: args.includes('--force') || args.includes('-f'),
    help: args.includes('--help') || args.includes('-h')
  };
}

function showHelp(): void {
  console.log(`
🌱 Category Seeder - Deployment Script

Usage:
  npx ts-node scripts/deploy-seed.ts [options]
  node dist/scripts/deploy-seed.js [options]

Options:
  --force, -f     Force reseed (deletes existing data)
  --help, -h      Show this help message

Examples:
  npx ts-node scripts/deploy-seed.ts          # Normal seeding
  npx ts-node scripts/deploy-seed.ts --force  # Force reseed
  `);
}

async function deploySeeder(): Promise<void> {
  const args = process.argv.slice(2);
  const { force, help } = parseArgs(args);

  if (help) {
    showHelp();
    process.exit(0);
  }

  try {
    console.log('🚀 Starting deployment seeding...');
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`TypeScript: ${process.env.TS_NODE ? 'YES' : 'NO'}`);
    console.log(`Force mode: ${force ? 'YES' : 'NO'}`);
    console.log('-----------------------------------');
    
    const seeder = new CategorySeeder();
    const result: SeedResult = await seeder.runSeeder({ force });
    
    console.log('-----------------------------------');
    console.log('✅ Deployment seeding completed successfully!');
    console.log('Result:', JSON.stringify(result, null, 2));
    
    process.exit(0);
  } catch (error) {
    console.error('-----------------------------------');
    console.error('❌ Deployment seeding failed:');
    
    if (error instanceof Error) {
      console.error('Message:', error.message);
      console.error('Stack trace:', error.stack);
    } else {
      console.error('Unknown error:', error);
    }
    
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Only run if this file is executed directly
if (require.main === module) {
  deploySeeder();
}

export { deploySeeder };