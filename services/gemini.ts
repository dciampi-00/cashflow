import { GoogleGenAI } from "@google/genai";
import { Transaction } from '../types';

// Initialize the client with the API key from environment variables
// Note: In a real production build, ensure API_KEY is set in your build tool or environment.
// For this environment, we assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFinances = async (transactions: Transaction[]): Promise<string> => {
  try {
    const recentTransactions = transactions.slice(0, 50); // Analyze last 50 for brevity
    const prompt = `
      Analizza i seguenti dati finanziari (transazioni recenti) di un utente.
      Fornisci un breve riassunto dello stato finanziario, evidenziando tendenze di spesa eccessiva o buone abitudini di risparmio.
      Dai 3 consigli pratici per migliorare il tasso di risparmio e investimento.
      Rispondi in italiano, usando Markdown per la formattazione. Sii conciso e diretto.
      
      Dati Transazioni (JSON):
      ${JSON.stringify(recentTransactions)}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Speed over deep thought for this summary
      }
    });

    return response.text || "Non sono riuscito a generare un'analisi al momento.";
  } catch (error) {
    console.error("Error calling Gemini:", error);
    return "Si è verificato un errore durante l'analisi dei tuoi dati. Riprova più tardi.";
  }
};

export const chatWithAdvisor = async (history: { role: 'user' | 'model', text: string }[], contextData: Transaction[]) => {
    try {
        const financialContext = JSON.stringify(contextData.slice(0, 30)); // Limited context
        const systemInstruction = `Sei un consulente finanziario esperto, amichevole e pragmatico. 
        Hai accesso alle ultime 30 transazioni dell'utente: ${financialContext}. 
        Rispondi alle domande dell'utente basandoti su questi dati se pertinente. 
        Rispondi sempre in italiano. Sii motivante ma realistico.`;

        const chat = ai.chats.create({
            model: 'gemini-3-pro-preview',
            config: {
                systemInstruction: systemInstruction,
            },
            history: history.map(h => ({
                role: h.role,
                parts: [{ text: h.text }]
            }))
        });

        // We assume the last message in history is the one we want to send, 
        // but the chat.sendMessage expects the *new* message. 
        // So strictly speaking, the caller should pass history *excluding* the new message, and the new message separately.
        // However, to keep interface simple, let's assume the caller handles UI state and we start a fresh chat or reuse one.
        // For stateless simplicity here, we'll just send the last user message as the prompt if we were building a persistent chat object.
        // BUT, given the complexity of reconstructing chat object state perfectly in a stateless function, 
        // let's do a single turn generation for the 'ask' feature or simple chat flow.
        
        // Actually, let's just use generateContent for a single turn with history context included in the prompt or use chat properly if we keep instance.
        // To strictly follow the "clean code" request, I will use a simple generateContent approach with message history as context for robustness 
        // unless I keep the 'chat' instance alive in the React component (which is better).
        
        // Let's defer to the React component to hold the 'chat' instance if needed, 
        // but for a simple "Ask" function, let's just return a standard generateContent response using the history as context.
        
        // Re-reading: "Chat interface". Okay, I will implement a proper chat loop in the component. 
        // This service function will just initialize the chat.
        return chat;
    } catch (e) {
        console.error(e);
        throw e;
    }
}