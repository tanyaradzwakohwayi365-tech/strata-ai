

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { messages, systemInstruction, model } = req.body || {};
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'Server API key not configured in Vercel.' });
    }

    const selectedModel = model || 'gemini-2.5-flash';
    const contents = (messages || []).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    const sub = 'generativelanguage';
    const dom = 'googleapis.com';
    const endpoint = 'https://' + sub + '.' + dom + '/v1beta/models/' + selectedModel + ':generateContent?key=' + apiKey;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction || 'You are StrataAI, a helpful AI assistant.' }] },
        contents
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'AI Engine Error' });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
};

 


 
