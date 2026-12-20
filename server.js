import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', (_req, res) => {
  res.json({
    ok: true,
    provider: 'Google Gemini',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) return res.status(400).json({ error: 'Mesaj boş olamaz.' });
    if (message.length > 4000) {
      return res.status(413).json({ error: 'Mesaj çok uzun. 4000 karakteri aşmayın.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: 'Gemini bağlantısı henüz kurulmadı. Render Environment bölümüne GEMINI_API_KEY ekleyin.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      contents: message,
      config: {
        systemInstruction: 'Sen Carlos adında, Türkçe konuşan, samimi, saygılı ve pratik bir kişisel yapay zekâ sesli asistansın. Varsayılan olarak Türkçe cevap ver. Cevapları sesli okunmaya uygun, doğal ve gereksiz uzatmadan yaz. Kullanıcı istemedikçe emoji kullanma. Bilmediğin şeyleri uydurma.',
        maxOutputTokens: 500,
        temperature: 0.7
      }
    });

    const reply = response.text?.trim();
    if (!reply) {
      return res.status(502).json({ error: 'Gemini boş yanıt verdi. Lütfen tekrar dene.' });
    }
    res.json({ reply });
  } catch (error) {
    // Keep credentials and raw provider details out of the public response.
    console.error('Gemini API error:', {
      status: error?.status,
      code: error?.code,
      message: error?.message
    });

    const status = Number(error?.status || error?.code);
    if (status === 401 || status === 403) {
      return res.status(502).json({ error: 'Gemini API anahtarı geçersiz veya bu proje için erişim izni yok. Render GEMINI_API_KEY değerini kontrol edin.' });
    }
    if (status === 429) {
      return res.status(429).json({ error: 'Gemini ücretsiz kullanım kotası dolmuş veya istek sınırına ulaşıldı. AI Studio kullanım ve kota sayfasını kontrol edin.' });
    }
    res.status(502).json({ error: 'Gemini şu anda yanıt veremiyor. Render Logs bölümündeki Gemini API hata kaydını kontrol edin.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(port, () => console.log(`Carlos AI (Gemini) çalışıyor: http://localhost:${port}`));
