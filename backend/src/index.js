// backend/src/index.js
// Entry point — Inisialisasi Apollo Server + koneksi database

import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './schema/typeDefs.js';
import { resolvers } from './resolvers/index.js';
import { connectDB } from './db.js';

// 1. Inisialisasi koneksi ke MongoDB Atlas
await connectDB();

// 2. Buat instance Apollo Server dengan schema dan resolver
const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// 3. Jalankan server — host 0.0.0.0 agar dapat diakses dari luar container Docker
const { url } = await startStandaloneServer(server, {
  listen: { host: '0.0.0.0', port: 4000 },
});

console.log(`🚀 Server Logistik Gudang beroperasi di: ${url}`);
