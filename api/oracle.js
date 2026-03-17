export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { reto, lang } = req.body;

  if (!reto || !lang) {
    return res.status(400).json({ error: 'Missing reto or lang' });
  }

  const promptLang = lang === 'es' ? 'Spanish' : 'English';

  const prompt = `You are an expert leadership coach. The user presents this challenge: "${reto}"

Respond ONLY with a valid JSON object. No text before or after. No backticks. Pure JSON only.

{
  "filosofo": {
    "nombre": "Full Name (year–year)",
    "perspectiva": "2–3 sentences in first person from their philosophical framework, in ${promptLang}"
  },
  "psicologo": {
    "nombre": "Full Name (year–year)",
    "perspectiva": "2–3 sentences in first person citing concepts from their theory, in ${promptLang}"
  },
  "lider": {
    "nombre": "Full Name, role or iconic company",
    "perspectiva": "2–3 sentences in first person based on their documented real experience, in ${promptLang}"
  },
  "caso_real": {
    "nombre": "Full name of real person",
    "contexto": "Brief role and company or historical context",
    "problema": "One sentence: what situation they faced related to the user's challenge, in ${promptLang}",
    "accion": "One sentence: what concrete action they took, in ${promptLang}",
    "resultado": "One sentence: what they achieved, in ${promptLang}"
  },
  "sintesis": "One concrete action the user can take this week, in ${promptLang}."
}

Choose highly recognized, historically significant experts and real-world cases that genuinely relate to this specific challenge.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1200,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const err = await response.json();
      return res.status(response.status).json({ error: err.error?.message || 'API error' });
    }

    const data  = await response.json();
    const raw   = data.content.map(b => b.text || '').join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    return res.status(200).json(parsed);

  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
