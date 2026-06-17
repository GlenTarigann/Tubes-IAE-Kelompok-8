// backend/src/migrateCleanItemStatus.js
// Script migrasi sederhana untuk membersihkan Item lama yang masih menggunakan status
// RECEIVED atau DISPATCHED.

import { connectDB } from './db.js';
import { Item } from './models/Item.js';

const runMigration = async () => {
  await connectDB();

  try {
    const outdatedItems = await Item.find({ status: { $in: ['RECEIVED', 'DISPATCHED'] } });
    let modifiedCount = 0;

    for (const item of outdatedItems) {
      const newStatus = item.quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK';
      if (item.status !== newStatus) {
        item.status = newStatus;
        await item.save();
        modifiedCount += 1;
      }
    }

    console.log(`✅ Migration selesai. Dokumen yang diubah: ${modifiedCount}`);
  } catch (error) {
    console.error(`❌ Migration gagal: ${error.message}`);
    process.exit(1);
  } finally {
    process.exit(0);
  }
};

runMigration();
