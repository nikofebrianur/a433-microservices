// Mengimpor dan mengkonfigurasi dotenv untuk memuat variabel lingkungan dari file .env
require('dotenv').config()

// Mengimpor framework Express untuk membuat dan mengelola server
const express = require("express");
// Membuat instance aplikasi Express
const app = express();

// Mengimpor body-parser untuk mem-parsing body permintaan masuk dalam format JSON
const bp = require("body-parser");
// Menggunakan middleware body-parser untuk JSON
app.use(bp.json());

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
        // Mendefinisikan nama queue
        const queue = "order";
        // Memastikan queue dengan nama 'order' ada (membuatnya jika belum ada)
        await channel.assertQueue(queue);
        // Mencetak log jika koneksi ke queue berhasil
        console.log("Connected to the queue!")
    } catch (ex) {
        // Menangkap dan mencetak error jika koneksi gagal
        console.error(ex);
    }
}

// Mendefinisikan endpoint POST di '/order' untuk menerima pesanan baru
app.post("/order", (req, res) => {
    // Mengekstrak data pesanan dari body permintaan
    const { order } = req.body;
    // Memanggil fungsi untuk memproses pembuatan pesanan
    createOrder(order);
    // Mengirim kembali data pesanan sebagai respons
    res.send(order);
});

// Fungsi asynchronous untuk mengirim pesanan ke queue RabbitMQ
const createOrder = async order => {
    // Mendefinisikan nama queue tujuan
    const queue = "order";
    // Mengirim data pesanan ke queue setelah mengubahnya menjadi format Buffer JSON
    await channel.sendToQueue(queue, Buffer.from(JSON.stringify(order)));
    // Mencetak log konfirmasi bahwa pesanan berhasil dibuat dan dikirim
    console.log("Order succesfully created!")
    // Menangani sinyal interupsi (SIGINT) seperti Ctrl+C untuk menutup koneksi dengan benar
    process.once('SIGINT', async () => { 
        // Mencetak log saat menerima sinyal SIGINT
        console.log('got sigint, closing connection');
        // Menutup channel RabbitMQ
        await channel.close();
        // Menutup koneksi RabbitMQ
        await connection.close(); 
        // Menghentikan proses Node.js
        process.exit(0);
    });
};

// Menjalankan server Express pada port yang ditentukan di variabel lingkungan
app.listen(process.env.PORT, () => {
    // Mencetak log untuk menandakan bahwa server sedang berjalan
    console.log(`Server running at ${process.env.PORT}`);
});