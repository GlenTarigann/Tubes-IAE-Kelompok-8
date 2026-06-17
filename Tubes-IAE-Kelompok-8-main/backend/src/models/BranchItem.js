// backend/src/models/BranchItem.js
// Mongoose Model untuk entitas Barang di Cabang

import mongoose from 'mongoose';

const branchItemSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'SKU wajib diisi'],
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
      min: [0, 'Kuantitas tidak boleh negatif'],
    },
    lastReceivedAt: {
      type: Date,
    },
    status: {
      type: String,
      default: 'IN_STOCK',
      enum: ['IN_STOCK', 'OUT_OF_STOCK'],
    },
  },
  {
    timestamps: true,
  }
);

export const BranchItem = mongoose.model('BranchItem', branchItemSchema);
