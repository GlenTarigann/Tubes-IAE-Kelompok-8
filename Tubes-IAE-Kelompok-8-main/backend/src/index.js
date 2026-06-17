// backend/src/index.js
// Entry point — Inisialisasi Apollo Server + koneksi database

import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './schema/typeDefs.js';
import { resolvers } from './resolvers/index.js';
import { connectDB } from './db.js';
import { Shipment } from './models/Shipment.js';

// 1. Inisialisasi koneksi ke MongoDB Atlas
await connectDB();

// 1a. Hapus legacy unique index shipmentNumber jika masih ada
try {
  const hasLegacyIndex = await Shipment.collection.indexExists('shipmentNumber_1');
  if (hasLegacyIndex) {
    await Shipment.collection.dropIndex('shipmentNumber_1');
    console.log('🗑️ Legacy index shipmentNumber_1 dihapus.');
  }
} catch (indexError) {
  if (indexError.codeName === 'IndexNotFound' || /index not found/i.test(indexError.message)) {
    console.log('🚫 Legacy shipmentNumber index tidak ditemukan, tidak apa-apa.');
  } else {
    console.warn('⚠️ Gagal memeriksa/menhapus legacy shipmentNumber index:', indexError.message);
  }
}

// 2. Buat instance Apollo Server dengan schema dan resolver
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// 3. Jalankan server host 0.0.0.0 agar dapat diakses dari luar container Docker
const { url } = await startStandaloneServer(server, {
  listen: { host: '0.0.0.0', port: 4000 },
  context: async ({ req }) => ({ req }),
});

console.log(`🚀 Server Logistik Gudang beroperasi di: ${url}`);
