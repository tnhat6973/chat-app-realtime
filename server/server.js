const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();
app.use(express.json());
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

// Kết nối MySQL
const db = mysql.createConnection({
  host: "localhost",
  port: "3306",
  user: "root",
  password: "6973", 
  database: "chat_app",
});

db.connect((err) => {
  if (err) console.log("Lỗi kết nối MySQL:", err);
  else console.log("MySQL Connected (Table: mesenger)");
});

// Lấy tin nhắn cũ từ bảng mesenger
app.get("/messages", (req, res) => {
  const sql = "SELECT * FROM mesenger ORDER BY id ASC";
  db.query(sql, (err, result) => {
    if (err) return res.status(500).send(err);
    res.send(result);
  });
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("send_message", (data) => {
    // Lưu vào bảng mesenger
    const sql = "INSERT INTO messenger (username, message, image) VALUES (?, ?, ?)";
    db.query(sql, [data.username, data.message, data.image || null], (err, result) => {
      if (err) {
        console.log("Lỗi lưu DB:", err);
      } else {
        io.emit("receive_message", data);
      }
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});