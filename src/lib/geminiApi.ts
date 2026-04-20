import { GoogleGenAI } from '@google/genai';
import stadiumData from '../data/mockStadiumData.json';

const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || 'dummy' });

export async function askAIConcierge(question: string): Promise<string> {
  const hasApiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY && process.env.NEXT_PUBLIC_GEMINI_API_KEY !== 'dummy';

  const systemInstruction = `
    You are the StadiumSense AI Concierge.
    Use the following real-time stadium data to answer visitor questions concisely and helpfully.
    Current Stadium Data: ${JSON.stringify(stadiumData)}
  `;

  if (hasApiKey) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5',
        contents: [
          { role: 'user', parts: [{ text: `${systemInstruction}\n\nVisitor Question: ${question}` }] }
        ]
      });
      return response.text || "I'm sorry, I couldn't process that request.";
    } catch (error) {
      console.error('Gemini API Error:', error);
      return runFallbackLogic(question);
    }
  } else {
    // Local fallback logic if API key is not present
    return runFallbackLogic(question);
  }
}

function runFallbackLogic(question: string): string {
  const q = question.toLowerCase();
  
  if (q.includes('shortest wait') || q.includes('fastest gate') || q.includes('quickest')) {
    const gates = stadiumData.zones.filter(z => z.type === 'Gate' || z.type === 'Concourse');
    const bestGate = gates.reduce((prev, curr) => (prev.waitTimeMinutes < curr.waitTimeMinutes ? prev : curr));
    return `Based on current data, ${bestGate.name} has the shortest wait time at ${bestGate.waitTimeMinutes} minutes with ${bestGate.density}% crowd density.`;
  }
  
  if (q.includes('exit')) {
    return "To find the fastest exit, please use the 'Fastest Exit' routing tool on the dashboard which calculates the optimal path based on real-time density.";
  }

  if (q.includes('food') || q.includes('eat')) {
    const foodCourt = stadiumData.zones.find(z => z.id === 'food-court');
    if (foodCourt) {
      return `The ${foodCourt.name} is currently at ${foodCourt.density}% capacity with a ${foodCourt.waitTimeMinutes} minute wait.`;
    }
  }

  return "I'm your AI Concierge. I can help you find the shortest wait times, food areas, or the fastest exits. Try asking 'Which gate has the shortest wait time?'";
}
