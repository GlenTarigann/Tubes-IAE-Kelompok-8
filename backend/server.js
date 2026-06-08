import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './schema.js';
import { resolvers } from './resolvers.js';
import { connectDB } from './db.js';

// Jalankan koneksi database
await connectDB();

const server = new ApolloServer({
  typeDefs,
  resolvers,
});

// Menjalankan server agar menerima trafik dari luar container
const { url } = await startStandaloneServer(server, {
  listen: { host: '0.0.0.0', port: 4000 },
});

console.log(`🚀 Server layanan logistik beroperasi di: ${url}`);