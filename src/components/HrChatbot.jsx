'use client';
import { useState } from 'react';
import { apiRequest } from '@/lib/api';

export default function HrChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! Ask me about leave policy, office timings, or attendance rules.' },
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest('/ai/hr-chat', {
        method: 'POST',
        body: JSON.stringify({ question: userMsg }),
      });
      setMessages((prev) => [...prev, { sender: 'bot', text: res.answer }]);
    } catch {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'Unable to respond right now.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col h-96">
          <div className="bg-blue-600 text-white p-3 rounded-t-xl flex justify-between items-center">
            <span className="font-semibold text-sm">AI HR Assistant</span>
            <button onClick={() => setOpen(false)} className="text-xs bg-blue-700 px-2 py-1 rounded">
              Close
            </button>
          </div>
          <div className="flex-1 p-3 overflow-y-auto space-y-2 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-lg max-w-[85%] ${
                  m.sender === 'user' ? 'bg-blue-600 text-white ml-auto' : 'bg-slate-100 text-slate-800'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <p className="text-xs text-slate-400">Thinking...</p>}
          </div>
          <form onSubmit={sendMessage} className="p-2 border-t flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask HR question..."
              className="flex-1 border rounded-lg px-2.5 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button type="submit" className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm">
              Send
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-full shadow-lg font-medium text-sm"
        >
          AI HR Help
        </button>
      )}
    </div>
  );
}