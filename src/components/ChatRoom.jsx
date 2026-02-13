import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';

export default function ChatRoom({ userName, onLogout }) {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);
  
  const messages = useQuery(api.messages.getAll);
  const onlineUsers = useQuery(api.users.getOnline);
  const sendMessage = useMutation(api.messages.send);
  const updateLastSeen = useMutation(api.users.updateLastSeen);
  
  // Update last seen every 30 seconds
  useEffect(() => {
    updateLastSeen({ name: userName });
    
    const interval = setInterval(() => {
      updateLastSeen({ name: userName });
    }, 30000);
    
    return () => clearInterval(interval);
  }, [userName, updateLastSeen]);
  
  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    
    await sendMessage({
      userName,
      content: newMessage.trim(),
    });
    
    setNewMessage('');
  };
  
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Chat Room</h1>
            <p className="text-sm text-gray-600">Anda masuk sebagai: <span className="font-medium text-blue-600">{userName}</span></p>
          </div>
          <button
            onClick={onLogout}
            className="text-sm text-red-600 hover:text-red-800 font-medium"
          >
            Keluar
          </button>
        </div>
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages === undefined ? (
            <div className="text-center text-gray-500 py-8">Memuat pesan...</div>
          ) : messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              Belum ada pesan. Jadilah yang pertama!
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className={`flex ${msg.userName === userName ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    msg.userName === userName
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-800 shadow'
                  }`}
                >
                  {msg.userName !== userName && (
                    <p className="text-xs font-medium text-blue-600 mb-1">
                      {msg.userName}
                    </p>
                  )}
                  <p className="text-sm">{msg.content}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.userName === userName ? 'text-blue-200' : 'text-gray-400'
                    }`}
                  >
                    {formatTimestamp(msg.timestamp)}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
        
        {/* Input Area */}
        <div className="bg-white border-t p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Ketik pesan Anda..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <button
              type="submit"
              disabled={newMessage.trim() === ''}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Kirim
            </button>
          </form>
        </div>
      </div>
      
      {/* Sidebar - Online Users */}
      <div className="w-64 bg-white border-l hidden md:block">
        <div className="p-4 border-b">
          <h2 className="font-bold text-gray-800">User Online</h2>
        </div>
        <div className="p-4">
          {onlineUsers === undefined ? (
            <div className="text-sm text-gray-500">Memuat...</div>
          ) : onlineUsers.length === 0 ? (
            <div className="text-sm text-gray-500">Tidak ada user online</div>
          ) : (
            <ul className="space-y-2">
              {onlineUsers.map((user) => (
                <li key={user._id} className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span className={`text-sm ${user.name === userName ? 'font-medium text-blue-600' : 'text-gray-700'}`}>
                    {user.name} {user.name === userName && '(Anda)'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
