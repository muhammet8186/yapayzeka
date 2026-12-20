# CARLOS AI – Gemini + Ses Stüdyosu

## Özellikler
- Google Gemini API üzerinden sohbet (API anahtarı sunucuda tutulur).
- Tarayıcı/Android WebView SpeechSynthesis ile Türkçe sesli yanıt.
- Erkek/kadın karakter tercihi; cihazın sağladığı Türkçe sesler arasından en fazla beş seçenek gösterilir.
- Sinematik, doğal, profesyonel, samimi, enerjik ve sakin ses profilleri.
- Konuşma hızı ve ses perdesi ayarları; tercihler cihazda saklanır.

## Önemli ses notu
Sesler cihazın veya tarayıcının TTS motorundan gelir. Erkek/kadın sınıflandırması ses adındaki bilgilere göre en iyi çabayla yapılır; cihaz bu bilgiyi sağlamıyorsa gerçek ses cinsiyeti garanti edilemez. Farklı bir ses için cihazda ek Türkçe TTS sesleri kurulması gerekebilir. Perde ayarı gerçek bir ses klonlama veya yeni ses üretimi değildir.

## Render ortam değişkenleri
- `GEMINI_API_KEY`: Google AI Studio API anahtarı.
- `GEMINI_MODEL`: İsteğe bağlı model adı; sunucudaki varsayılan kullanılabilir.

## Güncelleme
GitHub deposundaki mevcut dosyaları aynı konumlarda değiştirin. `server.js`, `package.json` ve `render.yaml` dosyalarını değiştirmek zorunlu değildir; bu güncelleme yalnızca `public/index.html`, `public/app.js`, `public/style.css` ve README içerir.
