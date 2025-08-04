import React, { useState, useEffect, useRef } from 'react';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [name, setName] = useState('');
  const [isNameSet, setIsNameSet] = useState(false);
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:8080');

    ws.current.onmessage = (event) => {
      const parsed = JSON.parse(event.data);

      if (parsed.type === 'history') {
        setMessages(parsed.data);
      } else if (parsed.type === 'message') {
        setMessages((prev) => [...prev, parsed.data]);
      }
    };

    return () => {
      ws.current.close();
    };
  }, []);

  const sendMessage = () => {
    if (input.trim() && name && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ name, text: input }));
      setInput('');
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  if (!isNameSet) {
    return (
      <div style={styles.page}>
        <div style={styles.namePrompt}>
          <h2 style={styles.heading}>👋 Welcome to the Chat</h2>
          <input
            style={styles.input}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
          />
          <button style={styles.button} onClick={() => name.trim() && setIsNameSet(true)}>Join Chat</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h2 style={styles.heading}>💬 Chatting as <strong>{name}</strong></h2>
        <div style={styles.chatBox}>
          {messages.map((msg, i) => (
            <div key={i} style={styles.message}>
              <span style={styles.timestamp}>[{formatTime(msg.timestamp)}]</span>
              <strong style={{ color: msg.name === name ? '#00f' : '#111' }}>{msg.name}:</strong> {msg.text}
            </div>
          ))}
        </div>
        <div style={styles.inputArea}>
          <input
            style={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type your message..."
          />
          <button style={styles.button} onClick={sendMessage}>Send</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    background: 'linear-gradient(to right, #6a11cb, #2575fc)',
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontFamily: 'Segoe UI, sans-serif',
  },
  container: {
    background: 'rgba(255, 255, 255, 0.85)',
    borderRadius: '16px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
    padding: '30px',
    width: '100%',
    maxWidth: '600px',
  },
  heading: {
    textAlign: 'center',
    marginBottom: '20px',
    color: '#333',
  },
  chatBox: {
    height: '300px',
    overflowY: 'auto',
    border: '1px solid #ccc',
    borderRadius: '10px',
    padding: '10px',
    background: '#f9f9f9',
    marginBottom: '15px',
  },
  message: {
    marginBottom: '10px',
  },
  timestamp: {
    color: '#aaa',
    marginRight: '8px',
  },
  inputArea: {
    display: 'flex',
    gap: '10px',
  },
  input: {
    flex: 1,
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #ccc',
    fontSize: '16px',
  },
  button: {
    background: '#2575fc',
    color: 'white',
    padding: '10px 20px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '16px',
  },
  namePrompt: {
    background: 'rgba(255, 255, 255, 0.9)',
    padding: '40px',
    borderRadius: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '400px',
    width: '100%',
  },
};

export default App;
