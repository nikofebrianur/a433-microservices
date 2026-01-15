// Mengimpor dan mengkonfigurasi dotenv untuk memuat variabel lingkungan dari file .env
require('dotenv').config()

// Mengimpor framework Express untuk membuat dan mengelola server
const express = require("express");
// Membuat instance aplikasi Express
const app = express();

// Mengimpor body-parser, meskipun tidak digunakan secara langsung untuk parsing body di service ini.
// Dipertahankan untuk konsistensi dengan struktur project mikroservis yang sama.
const bp = require("body-parser");

// Mengimpor library amqplib untuk berinteraksi dengan RabbitMQ
const amqp = require("amqplib");
// Mengambil URL server RabbitMQ dari variabel lingkungan
const amqpServer = process.env.AMQP_URL;
// Mendeklarasikan variabel untuk channel dan koneksi RabbitMQ
var channel, connection;

// Memanggil fungsi untuk terhubung ke message queue RabbitMQ
connectToQueue();

// Fungsi asynchronous untuk membuat koneksi dan channel ke RabbitMQ
async function connectToQueue() {
    try {
        // Membuat koneksi ke server RabbitMQ
        connection = await amqp.connect(amqpServer);
        // Membuat channel komunikasi di atas koneksi yang ada
        channel = await connection.createChannel();
        // Memastikan queue dengan nama 'order' ada (membuatnya jika belum ada).
        // Service ini akan mengonsumsi pesan dari queue 'order'.
        await channel.assertQueue("order");
        // Mencetak log bahwa service siap menerima pesanan
        console.log("Waiting for messages in queue 'order'");
        // Mengonsumsi pesan dari queue "order"
        channel.consume("order", data => {
            // Mencetak pesan yang diterima dari queue
            console.log(`Order received: ${Buffer.from(data.content)}`);
            // Mencetak pesan konfirmasi pengiriman
            console.log("** Will be shipped soon! **\n")
            // Mengirim acknowledgement (ack) ke RabbitMQ bahwa pesan telah berhasil diproses
            channel.ack(data);
        });
    } catch (ex) {
        // Menangkap dan mencetak error jika koneksi atau konsumsi gagal
        console.error(ex);
    }
}

// Menjalankan server Express pada port yang ditentukan di variabel lingkungan
// Server ini mungkin digunakan untuk health check atau endpoint di masa depan,
// meskipun tidak ada endpoint API yang didefinisikan secara eksplisit saat ini.
app.listen(process.env.PORT, () => {
    // Mencetak log untuk menandakan bahwa server sedang berjalan
    console.log(`Server running at ${process.env.PORT}`);
});