import { useState, useRef, useEffect } from 'react';
import { Send, Brain, Settings } from 'lucide-react';
import { ChatMessage } from './components/ChatMessage';
import { TypingIndicator } from './components/TypingIndicator';
import { AdminPanel } from './components/AdminPanel';
import { cn } from './utils/cn';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function App() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Mingalarpar! I am **Guru Gyi** (ဂုရုကြီး). How can I assist you today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: messages.slice(-10) // Send last 10 messages for context
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: `**Error:** ${data.error || 'Something went wrong.'}` }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "**Connection Error:** Could not reach the server." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-bg-dark text-text-primary overflow-hidden relative selection:bg-neon-blue/30 selection:text-white">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-purple/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-blue/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-bg-dark/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-neon-blue to-blue-600 flex items-center justify-center shadow-lg shadow-neon-blue/20">
            <Brain className="text-white" size={24} />
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/20" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide text-white font-display">
              ဂုရုကြီး <span className="text-neon-blue text-sm font-normal ml-1">AI</span>
            </h1>
          </div>
        </div>
        
        <button 
          onClick={() => setIsAdminOpen(true)}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
        >
          <Settings size={20} />
        </button>
      </header>

      {/* Chat Area */}
      <main className="relative z-10 flex-1 overflow-y-auto p-4 md:p-6 scrollbar-hide">
        <div className="max-w-4xl mx-auto space-y-6 pb-4">
          {messages.map((msg, idx) => (
            <ChatMessage key={idx} role={msg.role} content={msg.content} />
          ))}
          {loading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="relative z-10 p-4 border-t border-gray-800 bg-bg-dark/95 backdrop-blur">
        <div className="max-w-4xl mx-auto relative">
          <div className="absolute inset-0 bg-gradient-to-r from-neon-blue to-neon-purple opacity-20 blur rounded-2xl pointer-events-none" />
          <div className="relative bg-gray-900 border border-gray-700 rounded-2xl flex items-end p-2 shadow-2xl focus-within:border-neon-blue transition-colors duration-300">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask Guru Gyi anything..."
              className="flex-1 max-h-32 bg-transparent border-none text-white placeholder-gray-500 focus:ring-0 resize-none p-3 scrollbar-hide"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className={cn(
                "p-3 rounded-xl transition-all duration-200 flex items-center justify-center",
                input.trim() && !loading
                  ? "bg-neon-blue text-black shadow-[0_0_15px_rgba(0,243,255,0.4)] hover:shadow-[0_0_25px_rgba(0,243,255,0.6)] hover:scale-105"
                  : "bg-gray-800 text-gray-500 cursor-not-allowed"
              )}
            >
              <Send size={20} className={loading ? "animate-pulse" : ""} />
            </button>
          </div>
          <p className="text-center text-xs text-gray-600 mt-3">
            Guru Gyi can make mistakes. Consider checking important information.
          </p>
        </div>
      </footer>

      {/* Admin Panel */}
      <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
    </div>
  );
}
