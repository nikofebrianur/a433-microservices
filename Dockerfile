# Menggunakan base image Node.js versi 18-alpine untuk ukuran yang lebih kecil
FROM node:18-alpine

# Menetapkan direktori kerja di dalam container
WORKDIR /usr/src/app

# Menyalin file package.json dan package-lock.json ke direktori kerja
COPY package*.json ./

# Menginstal dependensi aplikasi menggunakan npm
RUN npm install

# Menyalin seluruh sisa kode aplikasi ke direktori kerja
COPY . .

# Mengekspos port 8080 dari container, sesuai dengan variabel lingkungan PORT
EXPOSE 8080

# Perintah untuk menjalankan aplikasi saat container dimulai
CMD [ "node", "index.js" ]
