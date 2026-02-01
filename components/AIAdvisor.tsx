import React, { useState, useEffect, useRef } from 'react';
import { Transaction, FinancialGoal } from '../types';
import { GoogleGenAI, Chat } from "@google/genai";
import { Sparkles, Send, Bot, User, Loader2 } from 'lucide-react';

interface AIAdvisorProps {
  transactions: Transaction[];
  goals?: FinancialGoal[];
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ transactions, goals = [] }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Ciao! Sono il tuo assistente finanziario IA. Conosco la tua strategia basata sui tre conti (Circolante, Liquidità, Investimento). Come posso aiutarti a gestire i flussi oggi?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Keep chat instance in ref to maintain session
  const chatSessionRef = useRef<Chat | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initChat = () => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // Prepare context
        const recentData = transactions.slice(0, 50);
        const goalsData = goals.map(g => `${g.name}: Target €${g.targetAmount}, Attuale €${g.currentAmount}, Scadenza ${g.deadline}`).join('; ');
        
        const systemInstruction = `
          Sei "PatrimonioBot", un consulente finanziario esperto.
          
          CONTESTO DELL'UTENTE:
          L'utente gestisce le finanze su TRE conti separati:
          1. CONTO CIRCOLANTE: Dove riceve le entrate e paga le spese quotidiane.
          2. CONTO LIQUIDITÀ (Risparmio): Dove accantona il denaro per emergenze (Net Savings).
          3. CONTO INVESTIMENTI: Dove sposta il denaro per investirlo.
          
          Il Patrimonio Netto dell'utente è definito come la somma di (Conto Liquidità + Conto Investimenti).
          Il "Cash" sul conto circolante NON è considerato patrimonio, ma solo flusso di cassa.
          
          DATI FINANZIARI:
          - Obiettivi: [${goalsData || 'Nessun obiettivo'}]
          - Transazioni recenti: ${JSON.stringify(recentData)}

          COMPITI:
          - Aiuta l'utente a capire quanto spostare dal Circolante agli altri due conti.
          - Se le spese sono alte, suggerisci come ridurle per aumentare il flusso verso Liquidità e Investimenti.
          - Rispondi in italiano, sii pratico e conciso.
        `;

        const chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            config: {
                systemInstruction,
            },
            history: [
                {
                    role: 'model',
                    parts: [{ text: 'Ciao! Sono il tuo assistente finanziario IA. Conosco la tua strategia basata sui tre conti (Circolante, Liquidità, Investimento). Come posso aiutarti a gestire i flussi oggi?' }]
                }
            ]
        });
        
        chatSessionRef.current = chat;
    } catch (e) {
        console.error("Failed to init chat", e);
    }
  };

  // Re-init chat when transactions or goals change significantly, or just on mount
  useEffect(() => {
    // Reset chat if data changes to ensure context is fresh
    chatSessionRef.current = null;
    initChat();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, goals]); 

  const handleSend = async () => {
    if (!input.trim()) return;
    
    if (!chatSessionRef.current) {
        initChat(); // Try to init if missing
        if (!chatSessionRef.current) return;
    }

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await chatSessionRef.current.sendMessage({ message: userMsg });
      const text = response.text || "Mi dispiace, non ho capito. Puoi ripetere?";
      
      setMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Si è verificato un errore di connessione con l'IA. Riprova tra poco." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-surface rounded-2xl border border-slate-700 shadow-xl flex flex-col h-[600px] overflow-hidden">
      {/* Header */}
      <div className="bg-slate-900 p-4 border-b border-slate-700 flex items-center gap-3">
        <div className="bg-blue-500/20 p-2 rounded-full">
            <Sparkles className="text-blue-400" size={20} />
        </div>
        <div>
            <h3 className="text-white font-bold">Patrimonio Advisor</h3>
            <p className="text-xs text-slate-400">Powered by Gemini 3 Pro</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-800/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-white" />
              </div>
            )}
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-primary text-white rounded-br-none' 
                : 'bg-slate-700 text-slate-200 rounded-bl-none border border-slate-600'
            }`}>
              {/* Simple markdown parser could go here, for now just whitespace pre-wrap */}
              <div className="whitespace-pre-wrap">{msg.text}</div>
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center shrink-0">
                <User size={16} className="text-slate-300" />
              </div>
            )}
          </div>
        ))}
        {loading && (
           <div className="flex gap-3 justify-start">
             <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-white" />
              </div>
              <div className="bg-slate-700 text-slate-200 px-4 py-3 rounded-2xl rounded-bl-none border border-slate-600 flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                <span>Sto pensando...</span>
              </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-slate-900 border-t border-slate-700">
        <div className="relative flex items-center">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Chiedi un consiglio sulle tue finanze..."
                disabled={loading}
                className="w-full bg-surface border border-slate-600 text-white rounded-full pl-6 pr-12 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:opacity-50"
            />
            <button
                onClick={handleSend}
                disabled={loading || !input.trim()}
                className="absolute right-2 p-2 bg-primary text-white rounded-full hover:bg-blue-600 disabled:bg-slate-600 disabled:text-slate-400 transition-colors"
            >
                <Send size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;