const $ = (id) => document.getElementById(id);
const messages = $('messages');
const input = $('messageInput');
const micBtn = $('micBtn');
const voiceBtn = $('voiceBtn');
const statusText = $('statusText');
const orbWrap = $('orbWrap');
const bars = $('soundBars');
let voiceEnabled = true;
let recognition = null;
let isListening = false;
let voices = [];

function setState(state, text) {
  orbWrap.classList.toggle('listening', state === 'listening');
  orbWrap.classList.toggle('speaking', state === 'speaking');
  bars.classList.toggle('active', state === 'listening' || state === 'speaking');
  statusText.textContent = text;
}
function addMessage(text, who) {
  const el = document.createElement('div');
  el.className = `bubble ${who}`;
  if (who === 'assistant') {
    const label = document.createElement('span'); label.className = 'bubble-label'; label.textContent = 'CARLOS'; el.append(label);
  }
  el.append(document.createTextNode(text)); messages.append(el); messages.scrollTop = messages.scrollHeight;
}
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function speak(text) {
  if (!voiceEnabled || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR'; utterance.rate = 0.96; utterance.pitch = 0.88;
  const trVoices = voices.filter(v => v.lang.toLowerCase().startsWith('tr'));
  const maleHint = /male| erkek| tolga| yusuf| ahmet| cem| murat/i;
  utterance.voice = trVoices.find(v => maleHint.test(v.name)) || trVoices[0] || null;
  utterance.onstart = () => setState('speaking', 'Carlos konuşuyor...');
  utterance.onend = () => setState('idle', 'Seni dinlemeye hazırım.');
  utterance.onerror = () => setState('idle', 'Sesli yanıt kullanılamıyor.');
  speechSynthesis.speak(utterance);
}
async function sendMessage(text) {
  const clean = text.trim(); if (!clean) return;
  addMessage(clean, 'user'); input.value = '';
  setState('thinking', 'Carlos düşünüyor...');
  try {
    const response = await fetch('/api/chat', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({message: clean}) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Bağlantı hatası.');
    addMessage(data.reply, 'assistant'); speak(data.reply);
    if (!voiceEnabled) setState('idle', 'Yanıt hazır.');
  } catch (err) {
    addMessage(err.message, 'assistant'); setState('idle', 'Bağlantı kontrol edilmeli.');
  }
}
$('chatForm').addEventListener('submit', e => { e.preventDefault(); sendMessage(input.value); });

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  recognition = new SpeechRecognition(); recognition.lang = 'tr-TR'; recognition.continuous = false; recognition.interimResults = false;
  recognition.onstart = () => { isListening = true; micBtn.classList.add('active'); micBtn.innerHTML = '<span>●</span> Dinliyorum'; setState('listening', 'Seni dinliyorum...'); };
  recognition.onresult = e => { const transcript = e.results[0][0].transcript; input.value = transcript; sendMessage(transcript); };
  recognition.onerror = e => { setState('idle', e.error === 'not-allowed' ? 'Mikrofon izni verilmedi.' : 'Ses algılanamadı. Tekrar deneyebilirsin.'); };
  recognition.onend = () => { isListening = false; micBtn.classList.remove('active'); micBtn.innerHTML = '<span>🎙</span> Konuş'; if (orbWrap.classList.contains('listening')) setState('idle','Seni dinlemeye hazırım.'); };
} else {
  micBtn.disabled = true; micBtn.textContent = 'Mikrofon desteklenmiyor'; $('hint').textContent = 'Bu tarayıcı ses tanımayı desteklemiyor. Mesaj yazarak sohbet edebilirsin.';
}
micBtn.addEventListener('click', () => { if (!recognition) return; if (isListening) recognition.stop(); else { try { if ('speechSynthesis' in window) speechSynthesis.cancel(); recognition.start(); } catch (_) {} } });
voiceBtn.addEventListener('click', () => { voiceEnabled = !voiceEnabled; voiceBtn.classList.toggle('off', !voiceEnabled); voiceBtn.innerHTML = voiceEnabled ? '<span>🔊</span> Ses açık' : '<span>🔇</span> Ses kapalı'; if (!voiceEnabled && 'speechSynthesis' in window) speechSynthesis.cancel(); });
$('clearBtn').addEventListener('click', () => { messages.innerHTML = ''; addMessage('Sohbeti temizledik. Sana nasıl yardımcı olabilirim?', 'assistant'); setState('idle','Seni dinlemeye hazırım.'); });
fetch('/api/status').then(r=>r.json()).then(data=>{ const c=$('connection'); if(data.aiConfigured){c.classList.add('online');c.innerHTML='<i></i> AI bağlantısı hazır';}else{c.innerHTML='<i></i> API anahtarı bekleniyor'; $('hint').textContent='Yazılı ve sesli arayüz hazır. Gerçek AI yanıtları için Render ortamına GEMINI_API_KEY eklenmeli.';}}).catch(()=>{$('connection').innerHTML='<i></i> Sunucuya ulaşılamıyor';});
