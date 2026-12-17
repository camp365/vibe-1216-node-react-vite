const LANGUAGE_PROMPTS = {
  ko: { name: 'Korean', label: '한국어' },
  en: { name: 'English', label: 'English' },
  ja: { name: 'Japanese', label: '日本語' },
  zh: { name: 'Chinese', label: '中文' },
  es: { name: 'Spanish', label: 'Español' },
};

export const LANGUAGE_OPTIONS = Object.entries(LANGUAGE_PROMPTS).map(([code, meta]) => ({
  code,
  label: meta.label,
}));

export async function generateQuoteWithGpt({ keyword, language }) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('.env 파일에 VITE_OPENAI_API_KEY를 입력한 뒤 개발 서버를 다시 시작해 주세요.');
  }

  const lang = LANGUAGE_PROMPTS[language] ?? LANGUAGE_PROMPTS.ko;
  const topic = keyword.trim() || 'motivation';

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-6-luna',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a quote writer. Reply with JSON only: {"text":"...","author":"...","tag":"..."}. Keep the quote short and inspiring. The quote text must be written entirely in the requested language.',
        },
        {
          role: 'user',
          content: `Write one original inspirational quote in ${lang.name}. Topic/emotion keyword: "${topic}". Use that keyword (or its meaning) as the tag field.`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`GPT API 요청 실패 (${response.status}): ${detail.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('GPT 응답에서 명언을 찾지 못했습니다.');
  }

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('GPT 응답 JSON을 파싱하지 못했습니다.');
  }

  const text = typeof parsed.text === 'string' ? parsed.text.trim() : '';
  const author = typeof parsed.author === 'string' ? parsed.author.trim() : 'AI';
  const tag = typeof parsed.tag === 'string' ? parsed.tag.trim() : topic;

  if (!text) {
    throw new Error('생성된 명언 내용이 비어 있습니다.');
  }

  return {
    text,
    author: author || 'AI',
    tag: tag || topic,
    language,
    source: 'ai',
  };
}
