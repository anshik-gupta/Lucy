import express from 'express';
import { getLiveToken } from '../controllers/gemini.controller.js';

const router = express.Router();

router.post('/token', getLiveToken);

export default router;