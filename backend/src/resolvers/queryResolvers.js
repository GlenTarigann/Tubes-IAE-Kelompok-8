// backend/src/resolvers/queryResolvers.js
// Resolver khusus untuk operasi Query

import { Item } from '../models/Item.js';

export const queryResolvers = {
  /**
   * getAllItems — Mengambil semua barang di gudang
   * Digunakan untuk tampilan utama dashboard
   */
  getAllItems: async () => {
    try {
      const items = await Item.find().sort({ name: 1 });
      return items;
    } catch (error) {
      throw new Error(`Gagal mengambil data barang: ${error.message}`);
    }
  },

  /**
   * getLowStockItems — Mengambil semua barang dengan stok < 50 unit
   * Digunakan untuk fitur Restock Alert / Audit Stok
   */
  getLowStockItems: async () => {
    try {
      const items = await Item.find({ quantity: { $lt: 50 } }).sort({ quantity: 1 });
      return items;
    } catch (error) {
      throw new Error(`Gagal mengambil data stok rendah: ${error.message}`);
    }
  },
};

