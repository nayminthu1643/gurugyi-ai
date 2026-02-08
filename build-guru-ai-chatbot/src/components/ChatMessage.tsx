import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import { Copy, Share2, Check, Bot, User } from 'lucide-react';
import { cn } from '../utils/cn';
import { motion } from 'framer-motion';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
}

export function ChatMessage({ role, content }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Guru Gyi AI Response',
          text: content,
        });
      } catch (err) {
        console.error('Error sharing', err);
      }
    } else {
      handleCopy();
    }
  };

  const isUser = role === 'user';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex w-full gap-4 p-4 md:p-6 rounded-2xl transition-all duration-200 hover:shadow-lg hover:scale-[1.01]",
        isUser ? "bg-gray-800/40 border border-purple-500/20 glow-purple flex-row-reverse" : "bg-gray-900/60 border border-neon-blue/20 glow-box"
      )}
    >
      <div className={cn(
        "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
        isUser ? "bg-purple-600 shadow-lg shadow-purple-500/20" : "bg-neon-blue/20 text-neon-blue shadow-lg shadow-neon-blue/20"
      )}>
        {isUser ? <User size={20} className="text-white" /> : <Bot size={20} />}
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="prose prose-invert max-w-none text-gray-200 leading-relaxed">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '');
                return !inline && match ? (
                  <div className="relative group rounded-lg overflow-hidden my-4 border border-gray-700">
                    <div className="flex justify-between items-center bg-gray-800 px-4 py-2 text-xs text-gray-400">
                      <span>{match[1]}</span>
                      <button 
                        onClick={() => navigator.clipboard.writeText(String(children))}
                        className="hover:text-white transition-colors"
                      >
                        Copy Code
                      </button>
                    </div>
                    <SyntaxHighlighter
                      style={vscDarkPlus}
                      language={match[1]}
                      PreTag="div"
                      {...props}
                      customStyle={{ margin: 0, borderRadius: 0 }}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <code className={cn("bg-gray-800 px-1.5 py-0.5 rounded text-sm text-neon-blue font-mono", className)} {...props}>
                    {children}
                  </code>
                );
              }
            }}
          >
            {content}
          </ReactMarkdown>
        </div>

        {!isUser && (
          <div className="flex items-center gap-2 mt-4 border-t border-gray-800 pt-3">
            <button 
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-neon-blue transition-colors px-2 py-1 rounded hover:bg-white/5"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button 
              onClick={handleShare}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-neon-purple transition-colors px-2 py-1 rounded hover:bg-white/5"
            >
              <Share2 size={14} />
              Share
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
