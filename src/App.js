// import React, { useEffect, useState, useRef } from "react";
// import { io } from "socket.io-client";
// import "./App.css";

// const socket = io("http://localhost:5000");

// function App() {
//   const [username, setUsername] = useState("");
//   const [message, setMessage] = useState("");
//   const [chat, setChat] = useState([]);
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const messagesEndRef = useRef(null);

//   useEffect(() => {
//     socket.on("receive_message", (data) => {
//       setChat((prev) => [...prev, data]);
//     });

//     return () => socket.off("receive_message");
//   }, []);

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [chat]);

//   const sendMessage = (e) => {
//     e.preventDefault();
//     if (message.trim() === "") return;
//     socket.emit("send_message", { user: username, message });
//     setMessage("");
//   };

//   const handleLogin = (e) => {
//     e.preventDefault();
//     if (username.trim() !== "") setIsLoggedIn(true);
//   };

//   return (
//     <div className="app-container">
//       {!isLoggedIn ? (
//         <div className="login-container">
//           <h2>Welcome 👋</h2>
//           <form onSubmit={handleLogin}>
//             <input
//               type="text"
//               placeholder="Enter your name"
//               value={username}
//               onChange={(e) => setUsername(e.target.value)}
//             />
//             <button type="submit">Join Chat</button>
//           </form>
//         </div>
//       ) : (
//         <div className="chat-container">
//           <div className="chat-header">
//             <h3>💬 Chat Room</h3>
//             <span className="user-name">Logged in as: {username}</span>
//           </div>

//           <div className="chat-box">
//             {chat.map((msg, i) => (
//               <div
//                 key={i}
//                 className={`message ${
//                   msg.user === username ? "sent" : "received"
//                 }`}
//               >
//                 <div className="bubble">
//                   <strong>{msg.user !== username && msg.user + ": "}</strong>
//                   {msg.message}
//                 </div>
//               </div>
//             ))}
//             <div ref={messagesEndRef} />
//           </div>

//           <form className="input-container" onSubmit={sendMessage}>
//             <input
//               type="text"
//               placeholder="Type a message..."
//               value={message}
//               onChange={(e) => setMessage(e.target.value)}
//             />
//             <button type="submit">➤</button>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// }

// export default App;

import React, { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App() {
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [typingUser, setTypingUser] = useState("");
  const typingTimeoutRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.on("receive_message", (data) => setChat((prev) => [...prev, data]));

    socket.on("user_typing", (user) => {
      setTypingUser(user);
    });

    socket.on("user_stop_typing", () => {
      setTypingUser("");
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_typing");
      socket.off("user_stop_typing");
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() === "") return;
    socket.emit("send_message", { user: username, message });
    setMessage("");
    socket.emit("stop_typing", username);
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    socket.emit("typing", username);

    // Clear previous timeout and stop typing after 1s of inactivity
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop_typing", username);
    }, 1000);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (username.trim() !== "") setIsLoggedIn(true);
  };

  return (
    <div className="app-container">
      {!isLoggedIn ? (
        <div className="login-container">
          <h2>Welcome 👋</h2>
          <form onSubmit={handleLogin}>
            <input
              type="text"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <button type="submit">Join Chat</button>
          </form>
        </div>
      ) : (
        <div className="chat-container">
          <div className="chat-header">
            <h3>💬 Chat Room</h3>
            <span className="user-name">Logged in as: {username}</span>
          </div>

          <div className="chat-box">
            {chat.map((msg, i) => (
              <div
                key={i}
                className={`message ${
                  msg.user === username ? "sent" : "received"
                }`}
              >
                <div className="bubble">
                  <strong>{msg.user !== username && msg.user + ": "}</strong>
                  {msg.message}
                </div>
              </div>
            ))}
            {typingUser && typingUser !== username && (
              <div className="typing-indicator">
                <span>{typingUser} is typing</span>
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="input-container" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Type a message..."
              value={message}
              onChange={handleTyping}
            />
            <button type="submit">➤</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;

