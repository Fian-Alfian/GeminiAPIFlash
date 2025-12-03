import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenAI } from '@google/genai';

const app = express();
const upload = multer();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODELS = "gemini-2.5-flash";

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server ready at http://localhost:${PORT}`));

app.post('/generate-text', express.json(), async (req, res) => {
  const { prompt } = req.body; 
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODELS,
      contents : prompt
    });
    res.status(200).json({ result: response.text });
  }
  catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/generate-image', upload.single('image'), async (req, res) => {
    const {prompt} = req.body;
    const base64Image = req.file.buffer.toString('base64');
    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODELS,
            contents : [
                {text: prompt, type: 'text'},
                {inlineData: {data: base64Image, mimeType: req.file.mimetype}}
            ],
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

// Route for document generation (single handler)
app.post('/generate-document', upload.single('document'), async (req, res) => {
    const {prompt} = req.body;
    const base64Document = req.file.buffer.toString('base64');
    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODELS,
            contents : [
                { text: prompt ?? "tolong buat ringkasan dari dokumen berikut.", type: 'text' },
                { inlineData: {data: base64Document, mimeType: req.file.mimetype} }
            ],
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/generate-audio', upload.single('audio'), async (req, res) => {
    const {prompt} = req.body;
    const base64Audio = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODELS,
            contents : [
                { text: prompt ?? "tolong buat transkrip dari rekaman berikut.", type: 'text' },
                { inlineData: {data: base64Audio, mimeType: req.file.mimetype} }
            ],
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});