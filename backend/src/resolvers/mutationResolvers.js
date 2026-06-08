// backend/src/resolvers/mutationResolvers.js
// Resolver khusus untuk operasi Mutation

import { Item } from '../models/Item.js';

export const mutationResolvers = {
  /**
   * recordIncomingGoods — Mencatat penerimaan barang dari supplier
   * - Jika SKU sudah ada: tambah quantity & update status
   * - Jika SKU belum ada: buat dokumen baru dengan status RECEIVED
   */
  recordIncomingGoods: async (_, { sku, name, quantity }) => {
    try {
      if (quantity <= 0) {
        throw new Error('Jumlah barang masuk harus lebih dari 0!');
      }

      let item = await Item.findOne({ sku });

      if (item) {
        // Barang sudah ada — tambah stok
        item.quantity += quantity;
        item.status = item.quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK';
      } else {
        // Barang baru dari supplier
        item = new Item({ sku, name, quantity, status: 'RECEIVED' });
      }

      return await item.save();
    } catch (error) {
      throw new Error(`Gagal mencatat barang masuk: ${error.message}`);
    }
  },

  /**
   * dispatchGoods — Mencatat pengiriman barang ke cabang
   * - Validasi stok mencukupi sebelum dikurangi
   * - Update status ke OUT_OF_STOCK jika stok habis
   */
  dispatchGoods: async (_, { sku, quantity }) => {
    try {
      if (quantity <= 0) {
        throw new Error('Jumlah barang keluar harus lebih dari 0!');
      }

      const item = await Item.findOne({ sku });

      if (!item) {
        throw new Error(`Barang dengan SKU "${sku}" tidak ditemukan di gudang!`);
      }

      if (item.quantity < quantity) {
        throw new Error(
          `Stok tidak mencukupi! Stok tersedia: ${item.quantity}, diminta: ${quantity}`
        );
      }

      item.quantity -= quantity;
      item.status = item.quantity === 0 ? 'OUT_OF_STOCK' : 'IN_STOCK';

      return await item.save();
    } catch (error) {
      throw new Error(`Gagal mencatat barang keluar: ${error.message}`);
    }
  },
};
