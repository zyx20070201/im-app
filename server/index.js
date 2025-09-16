const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

let users = {}; // { socketId: { nickname } }
let messages = []; // { user, content, type, image }

io.on('connection', (socket) => {
  socket.on('login', (nickname) => {
    users[socket.id] = { nickname };
    io.emit('userlist', Object.values(users).map(u => u.nickname));
    socket.emit('message_history', messages);
    socket.broadcast.emit('system', `${nickname} joined the chat.`);
  });

  socket.on('send_message', (msg) => {
    // msg: { user, content, type, image }
    messages.push(msg);
    if (messages.length > 100) messages.shift();
    io.emit('receive_message', msg);
  });

  socket.on('disconnect', () => {
    const user = users[socket.id];
    if (user) {
      socket.broadcast.emit('system', `${user.nickname} left the chat.`);
      delete users[socket.id];
      io.emit('userlist', Object.values(users).map(u => u.nickname));
    }
  });
});

app.get('/', (req, res) => res.send('IM Server Running!'));

server.listen(5000, () => console.log('Server running on http://localhost:5000'));