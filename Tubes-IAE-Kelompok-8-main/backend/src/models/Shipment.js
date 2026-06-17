// backend/src/models/Shipment.js
// Mongoose Model untuk entitas Pengiriman Barang ke Cabang

import mongoose from 'mongoose';

const shipmentSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'SKU wajib diisi untuk pengiriman'],
      trim: true,
      uppercase: true,
    },
    shipmentNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Nama barang wajib diisi untuk pengiriman'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Jumlah pengiriman harus minimal 1'],
    },
    sentAt: {
      type: Date,
      default: Date.now,
    },
    receivedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['IN_TRANSIT', 'DELIVERED'],
      default: 'IN_TRANSIT',
    },
  },
  {
    timestamps: true,
  }
);

export const Shipment = mongoose.model('Shipment', shipmentSchema);
