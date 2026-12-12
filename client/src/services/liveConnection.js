import { GoogleGenAI } from '@google/genai';

export async function connectToGemini(token) {
    const ai = new GoogleGenAI({
        apiKey: token,
        httpOptions: {
            apiVersion: 'v1alpha',
        },
    });

    const session = await ai.live.connect({
        model: 'gemini-4-live',

        config: {
            responseModalities: ['AUDIO'],
        },

        callbacks: {
            onopen: () => {
                console.log('Lucy connected to Gemini!');
            },

            onmessage: (message) => {
                console.log('Gemini response received:', message);
            },

            onerror: (error) => {
                console.error('Gemini connection error:', error);
            },

            onclose: () => {
                console.log('Gemini connection closed.');
            },
        },
    });

    return session;
}