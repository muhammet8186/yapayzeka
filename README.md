# CARLOS AI — WebView ilk sürüm

Türkçe sohbet arayüzü, tarayıcı tabanlı ses tanıma ve cihazın Türkçe metin-ses motoru ile çalışan ilk web sürümü.

## Gereksinimler
- Node.js 20 veya üzeri
- OpenAI API anahtarı (gerçek yapay zekâ yanıtları için)
- Android WebView için mikrofon izni ve HTTPS adresi (ses tanıma desteği WebView/cihaz sürümüne bağlıdır)

## Bilgisayarda çalıştırma
1. Bu klasörde terminal açın.
2. `npm install`
3. `.env.example` dosyasını `.env` olarak kopyalayın.
4. `.env` içindeki `OPENAI_API_KEY` alanına kendi API anahtarınızı yazın.
5. `npm start`
6. Tarayıcıda `http://localhost:3000` adresini açın.

API anahtarını kesinlikle `public` klasörüne veya istemci JavaScript dosyalarına koymayın.

## Render üzerinde yayınlama
1. Projeyi GitHub deposuna yükleyin.
2. Render'da **New > Web Service** ile depoyu bağlayın.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment bölümünde `OPENAI_API_KEY` değerini ekleyin. `OPENAI_MODEL` varsayılanı `gpt-6.3-astra` olarak ayarlanmıştır; hesabınızda erişilebilen bir modelle değiştirebilirsiniz.
6. Deploy edin ve verilen HTTPS adresini açın.

`render.yaml` dosyası başlangıç ayarlarını içerir. Gizli anahtarı GitHub'a commit etmeyin.

## Android WebView notları
- WebView içinde mikrofon için Android uygulamasında `RECORD_AUDIO` izni ve WebChromeClient üzerinden `onPermissionRequest` yönetimi gerekir.
- Ses tanıma WebView sürümüne, Google uygulamalarına ve cihazın konuşma servislerine bağlıdır. Desteklenmezse yazılı sohbet kullanılabilir.
- Erkek ses seçimi cihazdaki Türkçe TTS seslerine bağlıdır. Uygulama pitch değerini biraz düşürür; her cihazda gerçek erkek sesi garantisi vermez.
- Bu paket web uygulamasıdır; henüz imzalanmış APK veya Android Studio sarmalayıcı projesi değildir.

## Dosyalar
- `server.js`: API anahtarını sunucuda tutan Express sunucusu ve OpenAI Responses API bağlantısı.
- `public/index.html`: Arayüz.
- `public/style.css`: Mobil tasarım ve animasyonlar.
- `public/app.js`: Sohbet, mikrofon ve sesli yanıt işlevleri.
