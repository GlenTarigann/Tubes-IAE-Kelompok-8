// backend/src/schema/typeDefs.js
// Definisi skema GraphQL — Sistem Manajemen Gudang

export const typeDefs = `#graphql
  # 1. Entitas utama: Barang Gudang
  enum ItemStatus {
    IN_STOCK
    OUT_OF_STOCK
  }

  enum ShipmentStatus {
    IN_TRANSIT
    DELIVERED
  }

  type Item {
    id: ID!
    sku: String!
    name: String!
    quantity: Int!
    lastReceivedAt: String
    status: ItemStatus!
  }

  type BranchItem {
    id: ID!
    sku: String!
    name: String!
    quantity: Int!
    lastReceivedAt: String
    status: ItemStatus!
    createdAt: String!
    updatedAt: String!
  }

  type Shipment {
    id: ID!
    sku: String!
    shipmentNumber: String!
    name: String!
    quantity: Int!
    sentAt: String!
    receivedAt: String
    status: ShipmentStatus!
    createdAt: String!
    updatedAt: String!
  }

  # 2. Query (minimal 1 — sesuai TOR)
  type Query {
    # Mengambil semua barang di gudang
    getAllItems: [Item!]!

    # Mengambil daftar barang dengan stok di bawah batas aman (< 50 unit) — Restock Alert
    getLowStockItems: [Item!]!

    # Mengambil catatan pengiriman ke cabang
    getShipments: [Shipment!]!

    # Mengambil data inventaris cabang
    getBranchItems: [BranchItem!]!
  }

  # 3. Mutation (minimal 2 — sesuai TOR)
  input DispatchItemInput {
    sku: String!
    quantity: Int!
  }

  type Mutation {
    # Mencatat kedatangan barang dari supplier → stok bertambah
    recordIncomingGoods(sku: String!, name: String!, quantity: Int!, receivedAt: String): Item!
    deleteWarehouseItem(sku: String!): Item!

    # Mencatat pengiriman barang ke cabang → buat catatan shipment terpisah
    dispatchGoods(sku: String!, quantity: Int!, sentAt: String): Shipment!
    dispatchGoodsMultiple(items: [DispatchItemInput!]!, sentAt: String): [Shipment!]!

    # Mencatat penerimaan barang cabang dengan data terpisah
    recordBranchIncomingGoods(sku: String!, name: String!, quantity: Int!, receivedAt: String): BranchItem!

    # Admin cabang dapat memperbarui status pengiriman barang berdasarkan SKU
    updateShipmentStatusBySku(sku: String!, status: ShipmentStatus!, receivedAt: String): Shipment!
    updateShipmentStatusByNumber(shipmentNumber: String!, status: ShipmentStatus!, receivedAt: String): [Shipment!]!
  }
`;
