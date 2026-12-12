import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import geminiRoutes from './routes/gemini.routes.js';

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL
}));
app.use(express.json());

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Lucy server is running!'
    });
});

app.use('/api/live', geminiRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Lucy server running on port ${PORT}`);
});