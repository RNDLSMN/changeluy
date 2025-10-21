#!/usr/bin/env tsx

import { PrismaClient } from "@prisma/client";
import { writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const prisma = new PrismaClient();

interface BackupData {
  transactions: any[];
  timestamp: string;
  version: string;
}

async function backupDatabase() {
  try {
    console.log("Starting database backup...");

    // Create backup directory if it doesn't exist
    const backupDir = join(process.cwd(), "backups");
    mkdirSync(backupDir, { recursive: true });

    // Get all transactions
    const transactions = await prisma.transaction.findMany({
      orderBy: { timestamp: "desc" },
    });

    const backupData: BackupData = {
      transactions,
      timestamp: new Date().toISOString(),
      version: "1.0.0",
    };

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `backup-${timestamp}.json`;
    const filepath = join(backupDir, filename);

    // Write backup file
    writeFileSync(filepath, JSON.stringify(backupData, null, 2));

    console.log(`Backup completed successfully!`);
    console.log(`File: ${filepath}`);
    console.log(`Transactions backed up: ${transactions.length}`);
  } catch (error) {
    console.error("Backup failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run backup if called directly
if (require.main === module) {
  backupDatabase();
}

export { backupDatabase };
