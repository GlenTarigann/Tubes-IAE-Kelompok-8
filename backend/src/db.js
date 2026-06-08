// backend/src/db.js
// Konfigurasi koneksi MongoDB Atlas menggunakan Mongoose

import mongoose from 'mongoose';
import 'dotenv/config';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error('MONGODB_URI tidak ditemukan. Pastikan file .env sudah dikonfigurasi!');
    }

    const conn = await mongoose.connect(uri);
    console.log(`🔌 Database MongoDB Terhubung: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error Koneksi Database: ${error.message}`);
    process.exit(1);
  }
};
