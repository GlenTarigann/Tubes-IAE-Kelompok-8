# Menggunakan image Node.js 20 Alpine yang ringan & stabil (crypto/TLS support penuh)
FROM node:20-alpine

# Menentukan direktori operasional di dalam container
WORKDIR /usr/src/app

# Menyalin definisi dependensi terlebih dahulu (optimasi layer cache Docker)
COPY package*.json ./

# Menginstal dependensi produksi saja (lebih ringan)
RUN npm install --omit=dev

# Menyalin seluruh kode sumber backend (node_modules dikecualikan via .dockerignore)
COPY . .

# Membuka port komunikasi
EXPOSE 4000

# Titik masuk eksekusi aplikasi
CMD ["npm", "start"]