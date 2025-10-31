import { GoogleGenAI, Chat } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export function createChat(systemInstruction: string): Chat {
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: "application/json",
    },
  });
  return chat;
}

export async function getChatResponse(
  chat: Chat, 
  prompt: string,
  image?: { base64Data: string; mimeType: string }
): Promise<string> {
  try {
    let response;
    if (image) {
      const imagePart = {
        inlineData: {
          data: image.base64Data,
          mimeType: image.mimeType,
        },
      };
      const textPart = { text: prompt };
      // FIX: The `sendMessage` method expects an object with a `message` property.
      response = await chat.sendMessage({ message: [textPart, imagePart] });
    } else {
      // FIX: The `sendMessage` method expects an object with a `message` property.
      response = await chat.sendMessage({ message: prompt });
    }
    return response.text;
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    throw new Error("Failed to communicate with the AI model.");
  }
}