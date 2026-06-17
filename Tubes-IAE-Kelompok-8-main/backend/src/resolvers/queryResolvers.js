// backend/src/resolvers/queryResolvers.js
// Resolver khusus untuk operasi Query

import { Item } from '../models/Item.js';
import { Shipment } from '../models/Shipment.js';
import { BranchItem } from '../models/BranchItem.js';

const normalizeItemStatus = (status, quantity) => {
  if (status === 'IN_STOCK' || status === 'OUT_OF_STOCK') {
    return status;
  }
  if (quantity > 0) {
    return 'IN_STOCK';
  }
  return 'OUT_OF_STOCK';
};

const normalizeItems = (items) =>
  items.map((item) => {
    const normalized = item.toObject ? item.toObject({ getters: true }) : { ...item };
    return {
      ...normalized,
      id: normalized.id || (normalized._id ? normalized._id.toString() : null),
      status: normalizeItemStatus(normalized.status, normalized.quantity),
    };
  });

export const queryResolvers = {
  /**
   * getAllItems: Mengambil semua barang di gudang
   * Digunakan untuk tampilan utama dashboard
   */
  getAllItems: async () => {
    try {
      const items = await Item.find().sort({ name: 1 });
      return normalizeItems(items);
    } catch (error) {
      throw new Error(`Gagal mengambil data barang: ${error.message}`);
    }
  },

  /**
   * getLowStockItems: Mengambil semua barang dengan stok < 50 unit
   * Digunakan untuk fitur Restock Alert / Audit Stok
   */
  getLowStockItems: async () => {
    try {
      const items = await Item.find({ quantity: { $lt: 50 } }).sort({ quantity: 1 });
      return normalizeItems(items);
    } catch (error) {
      throw new Error(`Gagal mengambil data stok rendah: ${error.message}`);
    }
  },

  /**
   * getShipments: Mengambil semua catatan pengiriman ke cabang
   */
  getShipments: async () => {
    try {
      const shipments = await Shipment.find().sort({ createdAt: -1 });

      // Ensure legacy shipments have a shipmentNumber to satisfy schema non-nullable constraint
      for (let s of shipments) {
        if (!s.shipmentNumber) {
          try {
            const year = new Date().getFullYear();
            const count = await Shipment.countDocuments({ shipmentNumber: new RegExp(`^SHP/${year}/`) });
            const seq = count + 1;
            s.shipmentNumber = `SHP/${year}/${String(seq).padStart(4, '0')}`;
            // save the generated shipmentNumber
            // eslint-disable-next-line no-await-in-loop
            await s.save();
          } catch (err) {
            // if save fails due to uniqueness race or other errors, fallback to timestamp format
            try {
              s.shipmentNumber = `SHP/${Date.now()}-${Math.floor(Math.random() * 10000)}`;
              // eslint-disable-next-line no-await-in-loop
              await s.save();
            } catch (err2) {
              console.error('Failed to save generated shipmentNumber for shipment', s.id, err2.message);
            }
          }
        }
      }

      return shipments;
    } catch (error) {
      throw new Error(`Gagal mengambil data pengiriman: ${error.message}`);
    }
  },

  getBranchItems: async () => {
    try {
      const branchItems = await BranchItem.find().sort({ name: 1 });
      return branchItems.map((item) => {
        const normalized = item.toObject ? item.toObject({ getters: true }) : { ...item };
        return {
          ...normalized,
          id: normalized.id || (normalized._id ? normalized._id.toString() : null),
          status: normalizeItemStatus(normalized.status, normalized.quantity),
        };
      });
    } catch (error) {
      throw new Error(`Gagal mengambil data inventaris cabang: ${error.message}`);
    }
  },
};

