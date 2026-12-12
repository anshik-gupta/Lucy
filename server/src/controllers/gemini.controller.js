import { createLiveToken } from '../services/gemini.service.js';

export const getLiveToken = async (req, res) => {
    try {
        const token = await createLiveToken();

        res.status(200).json({ token });
    } catch (error) {
        console.error('Gemini token error:', error);

        res.status(500).json({
            message: 'Failed to create Gemini session token',
        });
    }
};