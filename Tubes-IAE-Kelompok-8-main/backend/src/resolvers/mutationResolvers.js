// backend/src/resolvers/mutationResolvers.js
// Resolver khusus untuk operasi Mutation

import { Item } from '../models/Item.js';
import { Shipment } from '../models/Shipment.js';
import { BranchItem } from '../models/BranchItem.js';

const generateShipmentNumber = async () => {
  const year = new Date().getFullYear();
  const count = await Shipment.countDocuments({ shipmentNumber: new RegExp(`^SHP/${year}/`) });
  const seq = count + 1;
  return `SHP/${year}/${String(seq).padStart(4, '0')}`;
};

export const mutationResolvers = {
  /**
   * - Jika SKU sudah ada: tambah quantity & update status
   * - Jika SKU belum ada: buat dokumen baru
   */
  recordIncomingGoods: async (_, { sku, name, quantity, receivedAt }) => {
    try {
      if (quantity <= 0) {
        throw new Error('Jumlah barang masuk harus lebih dari 0!');
      }

      const receivedDate = receivedAt ? new Date(receivedAt) : new Date();
      let item = await Item.findOne({ sku });

      if (item) {
        item.quantity += quantity;
        item.status = item.quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK';
        item.lastReceivedAt = receivedDate;
      } else {
        item = new Item({ sku, name, quantity, status: 'IN_STOCK', lastReceivedAt: receivedDate });
      }

      return await item.save();
    } catch (error) {
      throw new Error(`Gagal mencatat barang masuk: ${error.message}`);
    }
  },

  /**
   * - Validasi stok mencukupi sebelum membuat shipment
   * - Kurangi stok gudang dan buat catatan shipment terpisah
   */
  dispatchGoods: async (_, { sku, quantity, sentAt }) => {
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
      await item.save();

      const shipmentNumber = await generateShipmentNumber();

      const shipment = new Shipment({
        sku,
        shipmentNumber,
        name: item.name,
        quantity,
        sentAt: sentAt ? new Date(sentAt) : new Date(),
        status: 'IN_TRANSIT',
      });

      return await shipment.save();
    } catch (error) {
      throw new Error(`Gagal mencatat barang keluar: ${error.message}`);
    }
  },

  dispatchGoodsMultiple: async (_, { items, sentAt }) => {
    try {
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Minimal satu item harus dikirim.');
      }

      const normalizedItems = items.map((item) => ({
        sku: item.sku.trim().toUpperCase(),
        quantity: item.quantity,
      }));

      const duplicateSkus = normalizedItems
        .map((item) => item.sku)
        .filter((sku, index, array) => array.indexOf(sku) !== index);

      if (duplicateSkus.length > 0) {
        throw new Error(`SKU duplikat ditemukan: ${duplicateSkus.join(', ')}`);
      }

      for (const item of normalizedItems) {
        if (!item.sku) {
          throw new Error('Semua baris pengiriman harus memiliki SKU.');
        }
        if (item.quantity <= 0) {
          throw new Error('Semua kuantitas pengiriman harus lebih dari 0.');
        }
      }

      const stockItems = {};
      for (const item of normalizedItems) {
        const stockItem = await Item.findOne({ sku: item.sku });
        if (!stockItem) {
          throw new Error(`Barang dengan SKU "${item.sku}" tidak ditemukan di gudang!`);
        }
        if (stockItem.quantity < item.quantity) {
          throw new Error(
            `Stok tidak mencukupi untuk SKU ${item.sku}! Stok tersedia: ${stockItem.quantity}, diminta: ${item.quantity}`
          );
        }
        stockItems[item.sku] = stockItem;
      }

      const shipmentNumber = await generateShipmentNumber();
      const sentDate = sentAt ? new Date(sentAt) : new Date();
      const shipments = [];

      for (const item of normalizedItems) {
        const stockItem = stockItems[item.sku];
        stockItem.quantity -= item.quantity;
        stockItem.status = stockItem.quantity === 0 ? 'OUT_OF_STOCK' : 'IN_STOCK';
        await stockItem.save();

        const shipment = new Shipment({
          sku: item.sku,
          shipmentNumber,
          name: stockItem.name,
          quantity: item.quantity,
          sentAt: sentDate,
          status: 'IN_TRANSIT',
        });
        shipments.push(await shipment.save());
      }

      return shipments;
    } catch (error) {
      throw new Error(`Gagal mencatat pengiriman multi-item: ${error.message}`);
    }
  },

  deleteWarehouseItem: async (_, { sku }) => {
    try {
      const itemToDelete = await Item.findOneAndDelete({ sku });
      if (!itemToDelete) {
        throw new Error(`Barang dengan SKU "${sku}" tidak ditemukan.`);
      }
      return itemToDelete;
    } catch (error) {
      throw new Error(`Gagal menghapus barang: ${error.message}`);
    }
  },

  recordBranchIncomingGoods: async (_, { sku, name, quantity, receivedAt }) => {
    try {
      if (quantity <= 0) {
        throw new Error('Jumlah barang cabang harus lebih dari 0!');
      }

      const receivedDate = receivedAt ? new Date(receivedAt) : new Date();
      let branchItem = await BranchItem.findOne({ sku });

      if (branchItem) {
        branchItem.quantity += quantity;
        branchItem.status = branchItem.quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK';
        branchItem.lastReceivedAt = receivedDate;
      } else {
        branchItem = new BranchItem({
          sku,
          name,
          quantity,
          status: quantity > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
          lastReceivedAt: receivedDate,
        });
      }

      return await branchItem.save();
    } catch (error) {
      throw new Error(`Gagal mencatat penerimaan barang cabang: ${error.message}`);
    }
  },

  updateShipmentStatusBySku: async (_, { sku, status, receivedAt }) => {
    try {
      const shipment = await Shipment.findOne({ sku, status: 'IN_TRANSIT' }).sort({ createdAt: -1 });

      if (!shipment) {
        throw new Error(`Tidak ditemukan pengiriman IN_TRANSIT untuk SKU "${sku}".`);
      }

      shipment.status = status;
      if (receivedAt) {
        shipment.receivedAt = new Date(receivedAt);
      }

      // ensure legacy shipments without shipmentNumber get one before saving
      if (!shipment.shipmentNumber) {
        try {
          const year = new Date().getFullYear();
          const count = await Shipment.countDocuments({ shipmentNumber: new RegExp(`^SHP/${year}/`) });
          const seq = count + 1;
          shipment.shipmentNumber = `SHP/${year}/${String(seq).padStart(4, '0')}`;
        } catch (err) {
          // fallback
          shipment.shipmentNumber = `SHP/${Date.now()}`;
        }
      }

      return await shipment.save();
    } catch (error) {
      throw new Error(`Gagal memperbarui status pengiriman: ${error.message}`);
    }
  },
  updateShipmentStatusByNumber: async (_, { shipmentNumber, status, receivedAt }) => {
    try {
      const shipments = await Shipment.find({ shipmentNumber }).sort({ createdAt: -1 });

      if (!shipments || shipments.length === 0) {
        throw new Error(`Tidak ditemukan pengiriman untuk nomor pengiriman "${shipmentNumber}".`);
      }

      const updatedDate = receivedAt ? new Date(receivedAt) : null;
      const savedShipments = [];
      for (const shipment of shipments) {
        shipment.status = status;
        if (updatedDate) {
          shipment.receivedAt = updatedDate;
        }
        savedShipments.push(await shipment.save());
      }

      return savedShipments;
    } catch (error) {
      throw new Error(`Gagal memperbarui status pengiriman: ${error.message}`);
    }
  },
};
