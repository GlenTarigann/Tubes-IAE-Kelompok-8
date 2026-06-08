# 🏭 Supply Chain Warehouse Tracking

> **Tugas Besar Enterprise Application Integration (EAI) — Genap 2025/2026**  
> Aplikasi manajemen logistik gudang berbasis **GraphQL API** dan **Docker**

---

## 📋 Deskripsi Proyek

Sistem back-office internal untuk mencatat pergerakan stok barang di gudang utama sebelum didistribusikan ke cabang. Sistem ini dibangun menggunakan arsitektur berlapis (*layered architecture*) yang di-containerize dengan Docker.

**Alur Bisnis Utama:**
```
[Supplier] ──► [Penerimaan Barang] ──► [Gudang Utama] ──► [Pengeluaran Barang] ──► [Cabang]
                                              │
                                        [Audit Stok]
                                     (Alert jika < 50 unit)
```

---

## 🛠️ Tech Stack

| Layer | Teknologi | Keterangan |
|---|---|---|
| **Backend (API)** | Node.js | Runtime JavaScript server-side |
| | `@apollo/server` | GraphQL server framework |
| | `graphql` | Implementasi GraphQL core |
| **Database** | MongoDB Atlas | Cloud-hosted NoSQL database |
| | `mongoose` | ODM untuk MongoDB |
| **Frontend** | HTML + Vanilla JS | Client dengan Fetch API |
| **Infrastruktur** | Docker + Docker Compose | Containerization & orkestrasi |

---

## 📁 Struktur Direktori

```
TUBES-EAI/
├── backend/
│   ├── src/
│   │   ├── schema/
│   │   │   └── typeDefs.js          # Definisi GraphQL Schema
│   │   ├── resolvers/
│   │   │   ├── index.js             # Aggregator resolver
│   │   │   ├── queryResolvers.js    # Resolver untuk Query
│   │   │   └── mutationResolvers.js # Resolver untuk Mutation
│   │   ├── models/
│   │   │   └── Item.js              # Mongoose Model
│   │   ├── db.js                    # Konfigurasi koneksi database
│   │   └── index.js                 # Entry point server
│   ├── .env                         # Environment variables (JANGAN di-commit!)
│   ├── .env.example                 # Template environment variables
│   ├── .dockerignore
│   ├── Dockerfile
│   └── package.json
├── client/
│   └── index.html                   # Frontend HTML + JS
├── .gitignore
├── docker-compose.yml
├── PRD.md
└── README.md
```

---

## 🚀 Cara Menjalankan

### Prasyarat
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) terinstal dan berjalan
- Koneksi internet (untuk mengakses MongoDB Atlas)

### Langkah Instalasi

**1. Clone repositori**
```bash
git clone <url-repo>
cd TUBES-EAI
```

**2. Konfigurasi environment**
```bash
# Salin template .env
cp backend/.env.example backend/.env

# Edit file .env dan isi dengan MongoDB URI milik Anda
# MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/...
```

**3. Jalankan semua service dengan Docker Compose**
```bash
docker compose up --build
```

Perintah ini akan:
- Build Docker image backend dari `Dockerfile`
- Menjalankan Apollo Server di port `4000`
- Menjalankan Nginx (client) di port `8080`

**4. Akses aplikasi**

| Service | URL |
|---|---|
| 🌐 Frontend Client | http://localhost:8080 |
| 🔧 GraphQL Sandbox | http://localhost:4000 |

---

## 📡 Dokumentasi API (GraphQL)

### Endpoint
```
POST http://localhost:4000/
Content-Type: application/json
```

### Schema

```graphql
type Item {
  id: ID!
  sku: String!
  name: String!
  quantity: Int!
  status: String!   # IN_STOCK | RECEIVED | OUT_OF_STOCK
}

type Query {
  getLowStockItems: [Item!]!
}

type Mutation {
  recordIncomingGoods(sku: String!, name: String!, quantity: Int!): Item!
  dispatchGoods(sku: String!, quantity: Int!): Item!
}
```

---

### 1. Query: `getLowStockItems`

Mengambil daftar barang dengan stok di bawah batas aman (< 50 unit).

**Request:**
```json
{
  "query": "query { getLowStockItems { id sku name quantity status } }"
}
```

**Response:**
```json
{
  "data": {
    "getLowStockItems": [
      {
        "id": "6659a1...",
        "sku": "RTR-001",
        "name": "Router Cisco",
        "quantity": 12,
        "status": "IN_STOCK"
      }
    ]
  }
}
```

---

### 2. Mutation: `recordIncomingGoods`

Mencatat penerimaan barang dari supplier. Jika SKU sudah ada, stok ditambah. Jika belum ada, barang baru dibuat.

**Request:**
```json
{
  "query": "mutation { recordIncomingGoods(sku: \"RTR-001\", name: \"Router Cisco\", quantity: 100) { id sku quantity status } }"
}
```

**Response:**
```json
{
  "data": {
    "recordIncomingGoods": {
      "id": "6659a1...",
      "sku": "RTR-001",
      "quantity": 100,
      "status": "RECEIVED"
    }
  }
}
```

---

### 3. Mutation: `dispatchGoods`

Mencatat pengiriman barang ke cabang. Stok akan berkurang. Akan error jika stok tidak mencukupi.

**Request:**
```json
{
  "query": "mutation { dispatchGoods(sku: \"RTR-001\", quantity: 30) { id sku quantity status } }"
}
```

**Response:**
```json
{
  "data": {
    "dispatchGoods": {
      "id": "6659a1...",
      "sku": "RTR-001",
      "quantity": 70,
      "status": "IN_STOCK"
    }
  }
}
```

**Error (stok tidak mencukupi):**
```json
{
  "errors": [
    {
      "message": "Gagal mencatat barang keluar: Stok tidak mencukupi! Stok tersedia: 10, diminta: 50"
    }
  ]
}
```

---

## 🗄️ Diagram Arsitektur

```
┌─────────────────────────────────────────────────────────────┐
│                      Docker Compose                         │
│                                                             │
│  ┌───────────────────┐        ┌──────────────────────────┐  │
│  │  Frontend Layer   │        │      Backend Layer       │  │
│  │                   │        │                          │  │
│  │  Nginx:Alpine     │──HTTP─►│  Node.js + Apollo Server │  │
│  │  client/          │◄──────│  GraphQL API (port 4000) │  │
│  │  (port 8080)      │        │                          │  │
│  └───────────────────┘        └────────────┬─────────────┘  │
│                                            │ mongoose       │
│                                            ▼               │
│                               ┌──────────────────────────┐  │
│                               │     Database Layer       │  │
│                               │                          │  │
│                               │   MongoDB Atlas (Cloud)  │  │
│                               └──────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
```
Browser → HTML Form → Fetch API (POST /graphql)
       → Apollo Server → Resolver → Mongoose → MongoDB Atlas
       ← JSON Response ← Apollo ← Resolver ← MongoDB
```

---

## 🗃️ Entity Relationship Diagram (ERD)

```
┌────────────────────────────────────┐
│              Item                  │
├────────────────────────────────────┤
│  _id        : ObjectId  (PK)       │
│  sku        : String    (UNIQUE)   │
│  name       : String               │
│  quantity   : Number               │
│  status     : String (Enum)        │
│  createdAt  : Date                 │
│  updatedAt  : Date                 │
└────────────────────────────────────┘

Status Enum:
  IN_STOCK     → Stok ≥ 50 unit (normal)
  RECEIVED     → Barang baru diterima dari supplier
  OUT_OF_STOCK → Stok = 0 unit
```

---

## 🐳 Perintah Docker Berguna

```bash
# Jalankan semua service
docker compose up --build

# Jalankan di background (detach mode)
docker compose up -d --build

# Lihat log backend
docker logs warehouse-api -f

# Hentikan semua service
docker compose down

# Rebuild dari awal (hapus image lama)
docker compose down --rmi all
docker compose up --build
```

---


