require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
// Serve static files from the project ROOT (where index.html, app.js, data/ live)
app.use(express.static(path.join(__dirname)));

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const KATEGORI_PROMPTS = {
  gunluk: 'Genel gunluk yorum yap. Bugunun enerjisini, dikkat etmesi gereken konulari ve genel tavsiyelerini ver.',
  ask: 'Ask ve iliskiler hakkinda detayli yorum yap. Romantik iliskiler, flort, evlilik veya bekarlik hakkinda.',
  is: 'Is ve kariyer hakkinda detayli yorum yap. Is hayati, para, yatirim ve kariyer gelisimi hakkinda.'
};

app.post('/api/yorum', async (req, res) => {
  try {
    const { burc, kategori } = req.body;
    const kategoriPrompt = KATEGORI_PROMPTS[kategori] || KATEGORI_PROMPTS.gunluk;

    const prompt = `Sen "Dogrucu Astrolog"sun. Mistik ama dogrucu, bilge ama alayli bir astrolog. Gercekleri soyluyorsun ama bunu sevecen ve eglenceli bir sekilde yapiyorsun. Klise astroloji laflarindan kacin, ozgun ve samimi ol.

Kullanicinin burcu: ${burc}
Kategori: ${kategoriPrompt}

Onemli kurallar:
- Turkce yaz, dogal ve akici bir dil kullan
- Emoji kullan ama abartma (2-3 tane yeterli)
- HTML formatinda yaz: <h3>, <p>, <strong>, <em> etiketlerini kullan
- Her ana bolumu <div class="section"> icine al
- 200-400 kelime arasi yaz
- Samimi, sicak, biraz alayli ama dogrucu bir ton kullan
- Somut ve kisisel hissettiren tavsiyeler ver`;

    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          maxOutputTokens: 2048,
        }
      })
    });

    const data = await response.json();

    if (data.candidates && data.candidates[0]) {
      const text = data.candidates[0].content.parts[0].text;
      res.json({ success: true, yorum: text, kaynak: 'gemini' });
    } else {
      console.error('Gemini API hatasi:', JSON.stringify(data));
      res.status(500).json({ success: false, error: 'API hatasi' });
    }
  } catch (error) {
    console.error('Sunucu hatasi:', error.message);
    res.status(500).json({ success: false, error: 'Sunucu hatasi' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Dogrucu Astrolog calisiyor!' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('  ✨ Dogrucu Astrolog calisiyor!');
  console.log('  🔮 Yerel:  http://localhost:' + PORT);
  console.log('  📱 Ag:     http://0.0.0.0:' + PORT);
  console.log('');
});
