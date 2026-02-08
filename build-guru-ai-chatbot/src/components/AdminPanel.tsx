import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Lock, Save, Trash2, RefreshCw, Key, Shield, Ban } from 'lucide-react';
import { cn } from '../utils/cn';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [config, setConfig] = useState({ systemPrompt: '', apiKey: '' });
  const [history, setHistory] = useState<any[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'settings' | 'history' | 'security'>('settings');
  const [message, setMessage] = useState('');
  const [ipToBlock, setIpToBlock] = useState('');

  const login = async () => {
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', password })
      });
      if (res.ok) {
        setIsAuthenticated(true);
        loadConfig();
      } else {
        setMessage('Invalid password');
      }
    } catch (e) {
      setMessage('Error connecting to server');
    }
  };

  const loadConfig = async () => {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'get_config', password })
    });
    const data = await res.json();
    setConfig(data);
  };

  const loadHistory = async () => {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'get_history', password })
    });
    const data = await res.json();
    setHistory(data);
  };

  const loadBlocked = async () => {
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'get_blocked', password })
    });
    const data = await res.json();
    setBlockedUsers(data);
  };

  const saveConfig = async () => {
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_config', password, payload: config })
    });
    setMessage('Settings saved!');
    setTimeout(() => setMessage(''), 2000);
  };

  const clearHistory = async () => {
    if(!confirm("Are you sure? This deletes all server logs.")) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'clear_history', password })
    });
    loadHistory();
  };

  const handleBlock = async () => {
    if (!ipToBlock) return;
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'block_user', password, payload: { ip: ipToBlock } })
    });
    setIpToBlock('');
    loadBlocked();
  };

  const handleUnblock = async (ip: string) => {
    await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'unblock_user', password, payload: { ip } })
    });
    loadBlocked();
  };

  useEffect(() => {
    if (isAuthenticated) {
        if (activeTab === 'history') loadHistory();
        if (activeTab === 'security') loadBlocked();
    }
  }, [activeTab, isAuthenticated]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-2xl bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-950">
          <h2 className="text-xl font-display text-neon-blue flex items-center gap-2">
            <Lock size={20} /> Admin Panel
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {!isAuthenticated ? (
            <div className="flex flex-col gap-4 max-w-xs mx-auto mt-10">
              <p className="text-center text-gray-400 mb-4">Enter admin password to access settings.</p>
              <input 
                type="password" 
                placeholder="Password" 
                className="bg-gray-800 border border-gray-700 text-white rounded-lg p-3 focus:border-neon-blue outline-none"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && login()}
              />
              <button 
                onClick={login}
                className="bg-neon-blue/10 text-neon-blue border border-neon-blue/50 p-3 rounded-lg hover:bg-neon-blue/20 transition-all font-semibold"
              >
                Unlock
              </button>
              {message && <p className="text-red-400 text-center text-sm">{message}</p>}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex gap-4 border-b border-gray-800 pb-2">
                <button 
                  onClick={() => setActiveTab('settings')}
                  className={cn("pb-2 text-sm font-medium transition-colors", activeTab === 'settings' ? "text-neon-blue border-b-2 border-neon-blue" : "text-gray-400 hover:text-white")}
                >
                  Settings
                </button>
                <button 
                  onClick={() => setActiveTab('history')}
                  className={cn("pb-2 text-sm font-medium transition-colors", activeTab === 'history' ? "text-neon-blue border-b-2 border-neon-blue" : "text-gray-400 hover:text-white")}
                >
                  Chat Logs
                </button>
                <button 
                  onClick={() => setActiveTab('security')}
                  className={cn("pb-2 text-sm font-medium transition-colors", activeTab === 'security' ? "text-neon-blue border-b-2 border-neon-blue" : "text-gray-400 hover:text-white")}
                >
                  Security
                </button>
              </div>

              {activeTab === 'settings' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">System Prompt</label>
                    <textarea 
                      className="w-full h-32 bg-gray-950 border border-gray-800 rounded-lg p-3 text-sm text-gray-200 focus:border-neon-blue outline-none resize-none"
                      value={config.systemPrompt}
                      onChange={e => setConfig({...config, systemPrompt: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Gemini API Key</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-3 text-gray-500" size={16} />
                      <input 
                        type="password"
                        className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 pl-10 text-sm text-gray-200 focus:border-neon-blue outline-none"
                        value={config.apiKey}
                        placeholder="Paste your API key here"
                        onChange={e => setConfig({...config, apiKey: e.target.value})}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">If empty, server environment variable GEMINI_API_KEY is used.</p>
                  </div>
                  <button 
                    onClick={saveConfig}
                    className="flex items-center gap-2 bg-green-600/20 text-green-400 border border-green-600/50 px-4 py-2 rounded-lg hover:bg-green-600/30 transition-all"
                  >
                    <Save size={16} /> Save Changes
                  </button>
                  {message && <p className="text-green-400 text-sm">{message}</p>}
                </div>
              )}
              
              {activeTab === 'history' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium text-gray-400">Recent Interactions</h3>
                    <div className="flex gap-2">
                        <button onClick={loadHistory} className="p-2 bg-gray-800 rounded hover:bg-gray-700"><RefreshCw size={14}/></button>
                        <button onClick={clearHistory} className="p-2 bg-red-900/20 text-red-400 rounded hover:bg-red-900/40"><Trash2 size={14}/></button>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                    {history.slice().reverse().map((entry, i) => (
                      <div key={i} className="bg-gray-950 p-3 rounded border border-gray-800 text-xs">
                        <div className="flex justify-between text-gray-500 mb-1">
                          <span className="uppercase font-bold text-[10px]">{entry.role}</span>
                          <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <div className="text-gray-300 line-clamp-3">{entry.content}</div>
                      </div>
                    ))}
                    {history.length === 0 && <p className="text-gray-500 text-center py-4">No logs found.</p>}
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-4">
                   <h3 className="text-sm font-medium text-gray-400">Blocked Users (IP)</h3>
                   <div className="flex gap-2">
                     <input 
                        type="text" 
                        placeholder="IP Address" 
                        className="bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-gray-200 flex-1"
                        value={ipToBlock}
                        onChange={e => setIpToBlock(e.target.value)}
                     />
                     <button onClick={handleBlock} className="p-2 bg-red-900/20 text-red-400 border border-red-900/50 rounded hover:bg-red-900/40 flex items-center gap-1 text-sm">
                       <Ban size={14} /> Block
                     </button>
                   </div>
                   
                   <div className="space-y-2 max-h-64 overflow-y-auto mt-4">
                     {blockedUsers.map((ip, i) => (
                       <div key={i} className="flex justify-between items-center bg-gray-950 p-3 rounded border border-gray-800 text-sm">
                         <span className="text-gray-300 font-mono">{ip}</span>
                         <button onClick={() => handleUnblock(ip)} className="text-gray-500 hover:text-green-400">
                           <Shield size={14} /> Unblock
                         </button>
                       </div>
                     ))}
                     {blockedUsers.length === 0 && <p className="text-gray-500 text-center py-4 text-xs">No blocked users.</p>}
                   </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
