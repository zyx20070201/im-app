import React, { useState, useRef, useEffect } from "react";
import { io } from "socket.io-client";
const ENDPOINT = "http://localhost:5000";

const socket = io(ENDPOINT);

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [nickname, setNickname] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [image, setImage] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.on("message_history", (msgs) => setMessages(msgs));
    socket.on("receive_message", (msg) => setMessages((prev) => [...prev, msg]));
    socket.on("system", (msg) =>
      setMessages((prev) => [...prev, { type: "system", content: msg }])
    );
    socket.on("userlist", (ulist) => setUsers(ulist));
    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (nickname) {
      socket.emit("login", nickname);
      setLoggedIn(true);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input && !image) return;
    const msg = {
      user: nickname,
      content: input,
      type: image ? "image" : "text",
      image,
      time: new Date().toLocaleTimeString(),
    };
    socket.emit("send_message", msg);
    setInput("");
    setImage(null);
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Only images allowed!");
    const reader = new FileReader();
    reader.onload = (ev) => setImage(ev.target.result);
    reader.readAsDataURL(file);
  };

  if (!loggedIn)
    return (
      <div style={s.center}>
        <form onSubmit={handleLogin} style={s.form}>
          <h2>Login</h2>
          <input
            style={s.input}
            placeholder="Enter your nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={16}
            autoFocus
          />
          <button style={s.button}>Join Chat</button>
        </form>
      </div>
    );

  return (
    <div style={s.container}>
      <div style={s.sidebar}>
        <h3>Users Online</h3>
        <ul style={s.userlist}>
          {users.map((u, i) => (
            <li key={i}>{u}</li>
          ))}
        </ul>
      </div>
      <div style={s.chat}>
        <div style={s.msglist}>
          {messages.map((msg, i) =>
            msg.type === "system" ? (
              <div key={i} style={s.system}>{msg.content}</div>
            ) : (
              <div key={i} style={msg.user === nickname ? s.ownmsg : s.msg}>
                <b>{msg.user}</b> <span style={s.time}>{msg.time}</span>
                {msg.type === "image" && (
                  <div>
                    <img src={msg.image} alt="sent" style={s.img} />
                  </div>
                )}
                {msg.content && <div>{msg.content}</div>}
              </div>
            )
          )}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSend} style={s.inputbar}>
          <input
            style={s.inputmsg}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            maxLength={500}
          />
          <input type="file" accept="image/*" onChange={handleImage} style={{ display: "none" }} id="imgupload" />
          <label htmlFor="imgupload" style={s.imgbtn}>📷</label>
          <button style={s.button}>Send</button>
        </form>
        {image && (
          <div style={s.preview}>
            <img src={image} alt="preview" style={s.img} />
            <button style={s.closebtn} onClick={() => setImage(null)}>x</button>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  center: { display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" },
  form: { background: "#f7f7f7", padding: 32, borderRadius: 8, boxShadow: "0 2px 8px #ccc", minWidth: 280 },
  input: { padding: 8, fontSize: 18, width: "100%", marginBottom: 12, borderRadius: 4, border: "1px solid #ccc" },
  button: { background: "#1e90ff", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 4, cursor: "pointer" },
  container: { display: "flex", height: "100vh" },
  sidebar: { width: 180, background: "#fafbfc", borderRight: "1px solid #eee", padding: 16 },
  userlist: { listStyle: "none", padding: 0 },
  chat: { flex: 1, display: "flex", flexDirection: "column" },
  msglist: { flex: 1, padding: 16, overflowY: "auto", background: "#f4f8fb" },
  msg: { background: "#fff", margin: "8px 0", padding: 10, borderRadius: 8, boxShadow: "0 1px 4px #eee" },
  ownmsg: { background: "#d9f7be", margin: "8px 0", padding: 10, borderRadius: 8, alignSelf: "flex-end", boxShadow: "0 1px 4px #eee" },
  time: { color: "#aaa", fontSize: 12, marginLeft: 8 },
  system: { textAlign: "center", color: "#888", fontStyle: "italic", margin: "8px 0" },
  inputbar: { display: "flex", borderTop: "1px solid #eee", padding: 8, background: "#fff" },
  inputmsg: { flex: 1, fontSize: 16, padding: 8, border: "1px solid #ccc", borderRadius: 4, marginRight: 8 },
  imgbtn: { cursor: "pointer", fontSize: 22, padding: "0 8px" },
  img: { maxWidth: 200, maxHeight: 120, borderRadius: 4, marginTop: 6, border: "1px solid #eee" },
  preview: { position: "fixed", right: 40, bottom: 80, background: "#fff", padding: 8, border: "1px solid #eee", borderRadius: 4, boxShadow: "0 2px 8px #ccc" },
  closebtn: { marginLeft: 10, background: "#eee", border: "none", borderRadius: 4, cursor: "pointer" }
};

export default App;