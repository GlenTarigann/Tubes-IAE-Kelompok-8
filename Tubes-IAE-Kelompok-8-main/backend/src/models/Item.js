// backend/src/models/Item.js
// Mongoose Model untuk entitas Barang Gudang

import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'SKU wajib diisi'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Nama barang wajib diisi'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Kuantitas tidak boleh negatif'],
    },
    lastReceivedAt: {
      type: Date,
    },
    // Status ketersediaan: IN_STOCK | OUT_OF_STOCK
    status: {
      type: String,
      default: 'IN_STOCK',
      enum: ['IN_STOCK', 'OUT_OF_STOCK'],
    },
  },
  {
    timestamps: true, // createdAt & updatedAt otomatis
  }
);

export const Item = mongoose.model('Item', itemSchema);
