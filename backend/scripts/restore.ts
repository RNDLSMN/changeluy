#!/usr/bin/env tsx

import { PrismaClient } from "@prisma/client";
import { readFileSync, readdirSync } from "fs";
import { join } from "path";

const prisma = new PrismaClient();

interface BackupData {
  transactions: any[];
  timestamp: string;
  version: string;
}

async function restoreDatabase(backupFile?: string) {
  try {
    console.log("Starting database restore...");

    const backupDir = join(process.cwd(), "backups");

    let filepath: string;

    if (backupFile) {
      filepath = join(backupDir, backupFile);
    } else {
      // Find the latest backup file
      const files = readdirSync(backupDir)
        .filter((file) => file.endsWith(".json"))
        .sort()
        .reverse();

      if (files.length === 0) {
        throw new Error("No backup files found");
      }

      filepath = join(backupDir, files[0]);
      console.log(`Using latest backup: ${files[0]}`);
    }

    // Read backup file
    const backupData: BackupData = JSON.parse(readFileSync(filepath, "utf-8"));

    console.log(`Restoring from: ${filepath}`);
    console.log(`Backup timestamp: ${backupData.timestamp}`);
    console.log(`Transactions to restore: ${backupData.transactions.length}`);

    // Clear existing transactions
    console.log("Clearing existing transactions...");
    await prisma.transaction.deleteMany();

    // Restore transactions
    console.log("Restoring transactions...");
    for (const transaction of backupData.transactions) {
      await prisma.transaction.create({
        data: {
          ...transaction,
          id: undefined, // Let Prisma generate new ID
        },
      });
    }

    console.log("Restore completed successfully!");
  } catch (error) {
    console.error("Restore failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run restore if called directly
if (require.main === module) {
  const backupFile = process.argv[2];
  restoreDatabase(backupFile);
}

export { restoreDatabase };
