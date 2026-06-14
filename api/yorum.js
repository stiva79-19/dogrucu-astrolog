export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ success: false, error: 'Method not allowed' });
    return;
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    res.status(503).json({ success: false, error: 'API yapilandirmasi eksik' });
    return;
  }

  const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

  try {
    const { burc, kategori, cinsiyet } = req.body;

    if (!burc) {
      res.status(400).json({ success: false, error: 'Burc secimi gerekli' });
      return;
    }

    const KATEGORI_PROMPTS = {
      gunluk: 'Genel gunluk yorum yap. Bugunun enerjisini, dikkat etmesi gereken konulari ve genel tavsiyelerini ver.',
      ask: 'Ask ve iliskiler hakkinda detayli yorum yap. Romantik iliskiler, flort, evlilik veya bekarlik hakkinda.',
      is: 'Is ve kariyer hakkinda detayli yorum yap. Is hayati, para, yatirim ve kariyer gelisimi hakkinda.'
    };

    const kategoriPrompt = KATEGORI_PROMPTS[kategori] || KATEGORI_PROMPTS.gunluk;
    const cinsiyetBilgi = cinsiyet ? `\nCinsiyet: ${cinsiyet}` : '';

    const prompt = `Sen "Dogrucu Astrolog"sun. Mistik ama dogrucu, bilge ama alayli bir astrolog. Gercekleri soyluyorsun ama bunu sevecen ve eglenceli bir sekilde yapiyorsun. Klise astroloji laflarindan kacin, ozgun ve samimi ol.

Kullanicinin burcu: ${burc}${cinsiyetBilgi}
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
}
