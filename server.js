import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/status', (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post('/api/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) return res.status(400).json({ error: 'Mesaj boş olamaz.' });
    if (message.length > 4000) return res.status(413).json({ error: 'Mesaj çok uzun. 4000 karakteri aşmayın.' });
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: 'Yapay zekâ bağlantısı henüz kurulmadı. Sunucuda OPENAI_API_KEY ayarlanmalı.' });
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-6.3-astra',
      instructions: 'Sen Carlos adında, Türkçe konuşan, samimi, saygılı ve pratik bir kişisel yapay zekâ sesli asistansın. Varsayılan olarak Türkçe cevap ver. Cevapları sesli okunmaya uygun, doğal ve gereksiz uzatmadan yaz. Kullanıcı istemedikçe emoji kullanma. Bilmediğin şeyleri uydurma.',
      input: message,
      max_output_tokens: 500
    });
    res.json({ reply: response.output_text || 'Şu anda cevap oluşturamadım.' });
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ error: 'Carlos şu anda yanıt veremiyor. Sunucu günlüklerini kontrol edin.' });
  }
});

app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(port, () => console.log(`Carlos AI çalışıyor: http://localhost:${port}`));
