import React, { useState, useEffect } from "react";
import io from "socket.io-client";
import axios from "axios";

const API_URL = "http://localhost:5000"; // Change to your cloud URL on deploy

function App() {
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [socket, setSocket] = useState(null);

  // Auth and Socket setup
  useEffect(() => {
    if (token) {
      const newSocket = io(API_URL, {
        auth: { token },
      });
      newSocket.on('receive_message', (msg) => setMessages((msgs) => [...msgs, msg]));
      setSocket(newSocket);
      return () => newSocket.close();
    }
  }, [token]);

  const handleLogin = async () => {
    const res = await axios.post(`${API_URL}/api/login`, { username, password });
    setToken(res.data.token);
  };

  const sendMessage = () => {
    if (socket) {
      socket.emit('send_message', { to: recipient, text: message });
      setMessage('');
    }
  };

  if (!token) {
    return (
      <div className="login-form">
        <h2>Login</h2>
        <input placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button onClick={handleLogin}>Login</button>
      </div>
    );
  }

  return (
    <div className="chat-app">
      <header>
        <h1>ChatApp (Facebook style)</h1>
      </header>
      <div className="chat-main">
        <div className="sidebar"> {/* For friend list, etc. */}</div>
        <div className="chat-window">
          <div className="messages">
            {messages.map((msg, i) => (
              <div key={i} className={msg.from === username ? "me" : "them"}>
                <b>{msg.from}</b>: {msg.text}
              </div>
            ))}
          </div>
          <div className="chat-input">
            <input placeholder="To" value={recipient} onChange={e => setRecipient(e.target.value)} />
            <input placeholder="Message" value={message} onChange={e => setMessage(e.target.value)} />
            <button onClick={sendMessage}>Send</button>
          </div>
        </div>
      </div>
      <style>{`
        .chat-app { max-width: 900px; margin: auto; font-family: Arial, sans-serif; }
        header { background: #3b5998; color: #fff; padding: 16px; }
        .chat-main { display: flex; }
        .sidebar { width: 200px; background: #f0f2f5; min-height: 500px; }
        .chat-window { flex: 1; padding: 16px; }
        .messages { min-height: 400px; max-height: 400px; overflow-y: auto; margin-bottom: 16px; border: 1px solid #ccc; }
        .me { text-align: right; color: #3b5998; }
        .them { text-align: left; color: #333; }
        .chat-input { display: flex; gap: 8px; }
        input { padding: 8px; border-radius: 4px; border: 1px solid #ccc; }
      `}</style>
    </div>
  );
}

export default App;