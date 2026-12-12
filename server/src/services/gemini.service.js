import { GoogleGenAI } from '@google/genai';

export async function createLiveToken() {
    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
            apiVersion: 'v1alpha',
        },
    });

    const token = await ai.authTokens.create({
        config: {
            uses: 1,

            expireTime: new Date(
                Date.now() + 30 * 60 * 1000
            ).toISOString(),

            newSessionExpireTime: new Date(
                Date.now() + 60 * 1000
            ).toISOString(),

            liveConnectConstraints: {
                model: 'gemini-4-live',
                config: {
                    responseModalities: ['AUDIO'],
                    sessionResumption: {},
                },
            },
        },
    });

    return token.name;
}