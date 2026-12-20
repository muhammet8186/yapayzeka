const $ = (id) => document.getElementById(id);
const messages = $('messages');
const input = $('messageInput');
const micBtn = $('micBtn');
const voiceBtn = $('voiceBtn');
const statusText = $('statusText');
const orbWrap = $('orbWrap');
const bars = $('soundBars');
const voiceSettings = $('voiceSettings');
const voiceSelect = $('voiceSelect');
const rateRange = $('rateRange');
const pitchRange = $('pitchRange');
const characterSelect = $('characterSelect');
const styleSelect = $('styleSelect');
let voiceEnabled = true;
let recognition = null;
let isListening = false;
let voices = [];
let selectedVoiceURI = localStorage.getItem('carlosVoiceURI') || '';
let character = localStorage.getItem('carlosCharacter') || 'male';
let voiceStyle = localStorage.getItem('carlosVoiceStyle') || 'cinematic';
let speechRate = Number(localStorage.getItem('carlosSpeechRate') || 0.90);
let speechPitch = Number(localStorage.getItem('carlosSpeechPitch') || 0.85);
const stylePresets = { cinematic:{rate:.90,pitch:.78}, natural:{rate:1,pitch:1}, professional:{rate:.94,pitch:.92}, friendly:{rate:1.04,pitch:1.08}, energetic:{rate:1.18,pitch:1.12}, calm:{rate:.82,pitch:.88} };

function updateAvatar() {
  const female = character === 'female';
  const avatar = $('avatarImage');
  avatar.src = female ? '/carlos-female.webp' : '/carlos-male.webp';
  avatar.alt = female ? '3D çizgi film tarzında kadın yapay zekâ asistanı' : '3D çizgi film tarzında Carlos karakteri';
  $('greeting').innerHTML = female ? 'Merhaba, ben <strong>Carla.</strong>' : 'Merhaba, ben <strong>Carlos.</strong>';
  const label = female ? 'CARLA' : 'CARLOS';
  document.querySelectorAll('.bubble-label').forEach(el => { if (el.textContent === 'CARLOS' || el.textContent === 'CARLA') el.textContent = label; });
}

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
function voiceGenderScore(voice, wanted) {
  const name = (voice.name || '').toLowerCase();
  const female = /female|woman| kadın|kadin|zira|filiz|ada|female/i.test(name);
  const male = /male|man| erkek|erkek|ahmet|mehmet|emel/i.test(name);
  if (wanted === 'female') return female ? 3 : (male ? -2 : 0);
  return male ? 3 : (female ? -2 : 0);
}
function loadVoices() {
  voices = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  if (!voiceSelect) return;
  const tr = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('tr'));
  const ranked = tr.slice().sort((a,b) => voiceGenderScore(b, character) - voiceGenderScore(a, character));
  const options = ranked.slice(0, 5);
  voiceSelect.innerHTML = '<option value="">Karaktere uygun ses otomatik seçilsin</option>';
  options.forEach(v => {
    const option = document.createElement('option'); option.value = v.voiceURI;
    option.textContent = `${v.name} (${v.lang})`; voiceSelect.append(option);
  });
  if (options.some(v => v.voiceURI === selectedVoiceURI)) voiceSelect.value = selectedVoiceURI;
  else { selectedVoiceURI = ''; voiceSelect.value = ''; }
  characterSelect.value = character; styleSelect.value = voiceStyle;
  rateRange.value = String(speechRate); pitchRange.value = String(speechPitch);
  $('rateValue').textContent = `${speechRate.toFixed(2)}×`; $('pitchValue').textContent = speechPitch.toFixed(2);
}
function bestTurkishVoice() {
  const tr = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('tr'));
  return tr.find(v => v.voiceURI === selectedVoiceURI) || tr.slice().sort((a,b) => voiceGenderScore(b, character) - voiceGenderScore(a, character))[0] || null;
}
function applyStyle(style) {
  voiceStyle = style; localStorage.setItem('carlosVoiceStyle', style);
  const preset = stylePresets[style] || stylePresets.cinematic;
  speechRate = preset.rate; speechPitch = preset.pitch;
  rateRange.value = String(speechRate); pitchRange.value = String(speechPitch);
  $('rateValue').textContent = `${speechRate.toFixed(2)}×`; $('pitchValue').textContent = speechPitch.toFixed(2);
  localStorage.setItem('carlosSpeechRate', String(speechRate)); localStorage.setItem('carlosSpeechPitch', String(speechPitch));
}
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
else { characterSelect.value = character; styleSelect.value = voiceStyle; }
updateAvatar();
function speak(text) {
  if (!voiceEnabled || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'tr-TR'; utterance.rate = speechRate; utterance.pitch = speechPitch;
  utterance.voice = bestTurkishVoice();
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
$('voiceSettingsBtn').addEventListener('click', () => { voiceSettings.hidden = !voiceSettings.hidden; if (!voiceSettings.hidden) loadVoices(); });
voiceSelect.addEventListener('change', () => { selectedVoiceURI = voiceSelect.value; localStorage.setItem('carlosVoiceURI', selectedVoiceURI); });
characterSelect.addEventListener('change', () => { character = characterSelect.value; localStorage.setItem('carlosCharacter', character); selectedVoiceURI = ''; localStorage.removeItem('carlosVoiceURI'); updateAvatar(); loadVoices(); });
styleSelect.addEventListener('change', () => applyStyle(styleSelect.value));
rateRange.addEventListener('input', () => { speechRate = Number(rateRange.value); $('rateValue').textContent = `${speechRate.toFixed(2)}×`; localStorage.setItem('carlosSpeechRate', String(speechRate)); });
pitchRange.addEventListener('input', () => { speechPitch = Number(pitchRange.value); $('pitchValue').textContent = speechPitch.toFixed(2); localStorage.setItem('carlosSpeechPitch', String(speechPitch)); });
$('testVoiceBtn').addEventListener('click', () => speak(character === 'female' ? 'Merhaba. Ben Carla. Senin kişisel yapay zekâ asistanınım. Sana nasıl yardımcı olabilirim?' : 'Merhaba. Ben Carlos. Senin kişisel yapay zekâ asistanınım. Nasıl yardımcı olabilirim?'));
voiceBtn.addEventListener('click', () => { voiceEnabled = !voiceEnabled; voiceBtn.classList.toggle('off', !voiceEnabled); voiceBtn.innerHTML = voiceEnabled ? '<span>🔊</span> Ses açık' : '<span>🔇</span> Ses kapalı'; if (!voiceEnabled && 'speechSynthesis' in window) speechSynthesis.cancel(); });
$('clearBtn').addEventListener('click', () => { messages.innerHTML = ''; addMessage('Sohbeti temizledik. Sana nasıl yardımcı olabilirim?', 'assistant'); setState('idle','Seni dinlemeye hazırım.'); });
fetch('/api/status').then(r=>r.json()).then(data=>{ const c=$('connection'); if(data.aiConfigured){c.classList.add('online');c.innerHTML='<i></i> AI bağlantısı hazır';}else{c.innerHTML='<i></i> API anahtarı bekleniyor'; $('hint').textContent='Yazılı ve sesli arayüz hazır. Gerçek AI yanıtları için Render ortamına GEMINI_API_KEY eklenmeli.';}}).catch(()=>{$('connection').innerHTML='<i></i> Sunucuya ulaşılamıyor';});
