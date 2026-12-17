# 오늘의 명언 생성기

Node + React + Vite로 만든 간단한 명언 생성 웹앱입니다.

- 저장소: [https://github.com/camp365/vibe-1216-node-react-vite](https://github.com/camp365/vibe-1216-node-react-vite)
- 라이브: [https://camp365.github.io/vibe-1216-node-react-vite/](https://camp365.github.io/vibe-1216-node-react-vite/)

## 기능

- **로컬 명언**: 주제·감정 키워드(예: 성공, 도전, 휴식)로 하드코딩 배열에서 랜덤 선택
- **태그 매칭**: 키워드와 `tag`가 부분 일치하면 그중 랜덤, 없으면 `일반 동기 부여 명언`에서 랜덤
- **AI 다국어 명언**: OpenAI `gpt-6-luna`로 한국어 / English / 日本語 / 中文 / Español 명언 생성
- **즐겨찾기**: 「목록에 저장」·삭제, `localStorage`에 유지 (중복 저장 방지)

## 기술 스택

- React 18
- Vite 5 (개발 서버 포트 **5173** 고정, `strictPort`)
- OpenAI Chat Completions API (`gpt-6-luna`)
- 기본 CSS (Tailwind 미사용, 다크모드 레이아웃)
- GitHub Actions → GitHub Pages 자동 배포

## 프로젝트 구조

```
├── .env                           # OpenAI API 키 (로컬 전용, git 제외)
├── .env.example                   # 환경 변수 예시
├── .github/workflows/deploy.yml   # Pages 빌드·배포
├── index.html
├── package.json
├── vite.config.js                 # base: /vibe-1216-node-react-vite/
├── README.md
└── src/
    ├── main.jsx                   # 앱 진입점
    ├── App.jsx                    # 메인 UI · 로컬/AI 생성 · 즐겨찾기
    ├── openaiQuote.js             # GPT API 호출 · 언어 옵션
    └── styles.css                 # 전체 스타일
```

로컬 명언은 `App.jsx`의 `{ text, author, tag }` 배열로 관리합니다.

## 실행 방법

1. 루트 `.env`에 OpenAI API 키를 입력합니다.

```env
VITE_OPENAI_API_KEY=sk-proj-여기에_키_입력
```

2. 의존성 설치 후 개발 서버를 실행합니다. (`.env` 변경 후에는 서버를 다시 시작해야 합니다.)

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:5173/vibe-1216-node-react-vite/](http://localhost:5173/vibe-1216-node-react-vite/) 으로 접속하세요.

`.env`는 git에 커밋되지 않습니다. 예시는 `.env.example`을 참고하세요.  
Vite에서는 클라이언트에 노출되므로 `VITE_` 접두사가 필요하며, API 키는 공개 저장소·GitHub Pages에 올리지 마세요.

## 스크립트

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 실행 (포트 5173) |
| `npm run build` | 프로덕션 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기 |

## GitHub Pages

프로젝트 URL이 `/vibe-1216-node-react-vite/` 하위 경로이므로 `vite.config.js`의 `base`를 해당 경로로 설정했습니다.

`main`에 푸시하면 GitHub Actions(`.github/workflows/deploy.yml`)가 `npm run build` 후 `dist`를 Pages에 배포합니다.  
소스(`index.html`의 `/src/main.jsx`)를 그대로 서빙하면 JSX가 실행되지 않고 404가 나므로, 반드시 빌드 결과물을 배포해야 합니다.

AI 명언 생성은 API 키가 필요한 로컬 기능입니다. Pages 배포본에는 `.env`가 포함되지 않습니다.

## 작업 이력

1. `create-vite` 없이 Node + React + Vite 프로젝트 구조 구성 (포트 5173)
2. 키워드 입력·랜덤 명언 카드 UI 구현 (하드코딩 명언 배열)
3. 즐겨찾기 저장/삭제 및 `localStorage` 연동 추가
4. GitHub 저장소 `camp365/vibe-1216-node-react-vite`에 소스 푸시
5. README에 기능·구조·실행 방법 정리 후 저장소에 반영
6. GitHub Pages `main.jsx` 404 수정: `base` 경로 설정, Actions로 `dist` 배포, Pages 소스를 Actions로 전환
7. OpenAI GPT API로 5개 언어 명언 생성 기능 및 `.env` API 키 설정 추가
8. 모델 접근 오류 해결: `gpt-4o-mini` → `gpt-6-luna`로 변경
9. `gpt-6-luna`에서 미지원인 `temperature: 0.9` 제거 (기본값만 허용)
