import { useEffect, useState } from 'react';
import { generateQuoteWithGpt, LANGUAGE_OPTIONS } from './openaiQuote.js';

const STORAGE_KEY = 'favorite-quotes';

const quotes = [
  { text: '성공은 최종적인 것이 아니며, 실패는 치명적인 것이 아니다. 중요한 것은 계속하려는 용기이다.', author: '윈스턴 처칠', tag: '성공' },
  { text: '성공으로 가는 엘리베이터는 고장 났다. 계단을 이용해야 한다. 한 칸씩.', author: '조 지라드', tag: '성공' },
  { text: '도전하지 않으면 아무것도 얻을 수 없다.', author: '미상', tag: '도전' },
  { text: '위대한 일은 편안한 영역 밖에서 이루어진다.', author: '미상', tag: '도전' },
  { text: '휴식은 게으름이 아니라, 다시 달릴 힘을 모으는 시간이다.', author: '미상', tag: '휴식' },
  { text: '때로는 멈추는 것이 가장 현명한 전진이다.', author: '미상', tag: '휴식' },
  { text: '행복은 습관이다. 그것을 몸에 지니라.', author: '허버드', tag: '행복' },
  { text: '오늘 할 수 있는 작은 일이 내일의 큰 변화를 만든다.', author: '미상', tag: '일반 동기 부여 명언' },
  { text: '시작이 반이다. 지금 한 걸음을 내딛어라.', author: '미상', tag: '일반 동기 부여 명언' },
  { text: '당신의 한계는 당신이 정한 것이다.', author: '미상', tag: '일반 동기 부여 명언' },
  { text: '포기하지 않는 한, 실패는 없다.', author: '미상', tag: '일반 동기 부여 명언' },
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function quoteKey(item) {
  return `${item.text}__${item.author}`;
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function languageLabel(code) {
  return LANGUAGE_OPTIONS.find((item) => item.code === code)?.label ?? code;
}

function App() {
  const [keyword, setKeyword] = useState('');
  const [language, setLanguage] = useState('ko');
  const [quote, setQuote] = useState(null);
  const [favorites, setFavorites] = useState(loadFavorites);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const isCurrentSaved =
    quote != null && favorites.some((item) => quoteKey(item) === quoteKey(quote));

  const handleGenerateLocal = () => {
    setError('');
    const trimmed = keyword.trim().toLowerCase();
    const matched = trimmed
      ? quotes.filter((item) => item.tag.toLowerCase().includes(trimmed))
      : [];

    const pool =
      matched.length > 0
        ? matched
        : quotes.filter((item) => item.tag === '일반 동기 부여 명언');

    setQuote({ ...pickRandom(pool), source: 'local', language: 'ko' });
  };

  const handleGenerateAi = async () => {
    setError('');
    setLoading(true);
    try {
      const generated = await generateQuoteWithGpt({ keyword, language });
      setQuote(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI 명언 생성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!quote || isCurrentSaved) return;
    setFavorites((prev) => [...prev, quote]);
  };

  const handleRemove = (target) => {
    setFavorites((prev) => prev.filter((item) => quoteKey(item) !== quoteKey(target)));
  };

  return (
    <div className="app">
      <h1 className="title">오늘의 명언 생성기</h1>

      <div className="controls">
        <input
          className="keyword-input"
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !loading && handleGenerateAi()}
          placeholder='주제나 감정 키워드 (예: "성공", "도전", "휴식")'
          aria-label="주제나 감정 키워드"
        />
        <select
          className="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="명언 언어"
        >
          {LANGUAGE_OPTIONS.map((option) => (
            <option key={option.code} value={option.code}>
              {option.label}
            </option>
          ))}
        </select>
        <button className="generate-btn" type="button" onClick={handleGenerateLocal}>
          로컬 명언
        </button>
        <button
          className="generate-btn ai-btn"
          type="button"
          onClick={handleGenerateAi}
          disabled={loading}
        >
          {loading ? 'AI 생성 중…' : 'AI 명언 생성'}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      {quote && (
        <article className="quote-card">
          <p className="quote-text">"{quote.text}"</p>
          <p className="quote-author">— {quote.author}</p>
          <div className="quote-card-footer">
            <span className="quote-tag">
              {quote.tag}
              {quote.source === 'ai' ? ` · AI · ${languageLabel(quote.language)}` : ' · 로컬'}
            </span>
            <button
              className="save-btn"
              type="button"
              onClick={handleSave}
              disabled={isCurrentSaved}
            >
              {isCurrentSaved ? '저장됨' : '목록에 저장'}
            </button>
          </div>
        </article>
      )}

      <section className="favorites" aria-label="저장한 명언">
        <h2 className="favorites-title">저장한 명언 ({favorites.length})</h2>
        {favorites.length === 0 ? (
          <p className="favorites-empty">아직 저장한 명언이 없습니다.</p>
        ) : (
          <ul className="favorites-list">
            {favorites.map((item) => (
              <li key={quoteKey(item)} className="favorite-item">
                <p className="favorite-text">"{item.text}"</p>
                <p className="favorite-author">— {item.author}</p>
                <div className="favorite-footer">
                  <span className="quote-tag">
                    {item.tag}
                    {item.source === 'ai' ? ` · AI · ${languageLabel(item.language)}` : ''}
                  </span>
                  <button
                    className="remove-btn"
                    type="button"
                    onClick={() => handleRemove(item)}
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default App;
