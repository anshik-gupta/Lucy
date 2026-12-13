import { GoogleGenAI } from '@google/genai';

export async function connectToGemini(token, onAudioData) {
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
                const parts = message.serverContent?.modelTurn?.parts;

                if (!parts) return;

                parts.forEach((part) => {
                    if (part.inlineData?.mimeType?.startsWith('audio/pcm')) {
                        onAudioData(part.inlineData.data);
                    }

                    if (part.text) {
                        console.log('Gemini:', part.text);
                    }
                });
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