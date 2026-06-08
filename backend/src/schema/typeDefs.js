// backend/src/schema/typeDefs.js
// Definisi skema GraphQL — Sistem Manajemen Gudang

export const typeDefs = `#graphql
  # 1. Entitas utama: Barang Gudang
  type Item {
    id: ID!
    sku: String!
    name: String!
    quantity: Int!
    status: String!
  }

  # 2. Query (minimal 1 — sesuai TOR)
  type Query {
    # Mengambil semua barang di gudang
    getAllItems: [Item!]!

    # Mengambil daftar barang dengan stok di bawah batas aman (< 50 unit) — Restock Alert
    getLowStockItems: [Item!]!
  }

  # 3. Mutation (minimal 2 — sesuai TOR)
  type Mutation {
    # Mencatat kedatangan barang dari supplier → stok bertambah
    recordIncomingGoods(sku: String!, name: String!, quantity: Int!): Item!

    # Mencatat pengiriman barang ke cabang → stok berkurang
    dispatchGoods(sku: String!, quantity: Int!): Item!
  }
`;
