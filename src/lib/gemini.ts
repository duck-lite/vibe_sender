import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const MODEL_PRO = "gemini-3.1-pro-preview";
export const MODEL_FLASH = "gemini-3-flash-preview";

export interface AIContext {
  prompt: string;
  files?: { name: string; content: string }[];
  currentText?: string;
}

export async function generateDraft(context: AIContext) {
  const fileContext = context.files?.map(f => `File: ${f.name}\nContent: ${f.content}`).join('\n\n') || '';
  
  const prompt = `
    You are a world-class writing collaborator. 
    Based on the following context and files, write a draft for: ${context.prompt}
    
    ${fileContext ? `Context Files:\n${fileContext}` : ''}
    
    Write in a natural, sophisticated, and engaging tone. 
    Focus on being concise and impactful.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_PRO,
    contents: prompt,
  });

  return response.text;
}

export async function iterateSelection(selection: string, feedback: string, fullContext: string) {
  const prompt = `
    You are a writing partner. 
    The user is working on this text:
    ---
    ${fullContext}
    ---
    
    They have selected this specific part:
    "${selection}"
    
    And they want to change it based on this feedback:
    "${feedback}"
    
    Rewrite ONLY the selected part to weave in the changes naturally while maintaining the tone of the rest of the text.
    Return ONLY the rewritten selection.
  `;

  const response = await ai.models.generateContent({
    model: MODEL_PRO,
    contents: prompt,
  });

  return response.text;
}

export async function* streamProactiveFeedback(text: string) {
  if (text.length < 50) return;

  const prompt = `
    You are a proactive writing coach. 
    Review the following text and provide 1-2 brief, high-impact suggestions for improvement.
    Focus on clarity, tone, or specific word choices.
    Be encouraging but critical.
    
    Text:
    ${text}
    
    Return your suggestions in a concise bulleted list.
  `;

  const response = await ai.models.generateContentStream({
    model: MODEL_FLASH,
    contents: prompt,
  });

  for await (const chunk of response) {
    yield chunk.text;
  }
}
