# 온기 캘린더 · 쇼케이스 웹사이트

**2026.12.7(월) – 12.25(금), 19일 동안** 크리스마스까지 매일 한 칸씩 여는 어드벤트 캘린더입니다.

대학생 대상 겨울 난방비 모금 캠페인 기획을 보여주는 **쇼케이스용 웹사이트**입니다.
결제·기부·리워드 응모는 **체험용이며 실제로 처리되지 않고**, 화면 곳곳(상단 띠, 결제창, 인증서, 하단)에 그렇게 안내합니다.

실제로 공유되는 기능:
- 각자 **내 캘린더 링크**(`/c/아이디`)가 생기고, 친구가 그 링크로 들어와 남긴 응원이 내 트리에 달립니다. (처음엔 0개, 예시 응원 없음)
- 창문은 **한국 시간 기준으로 그날 열립니다.** 미래의 창문은 서버에서 잠겨 있고, 지난 창문은 크리스마스까지 언제든 열 수 있어요. 12.26부터는 참여가 마감됩니다.
- 매일 창문을 열면 아동 주거·난방 빈곤 통계로 만든 **온기 퀴즈**가 나와요. 정답을 맞혀야 1,225원 체험 후원 버튼이 열리고, 틀리면 힌트와 함께 몇 번이든 다시 도전할 수 있어요. 맞히면 숫자 카드(출처 링크 포함)와 그날의 보너스 콘텐츠(이야기·체크리스트·밸런스 게임·레시피·손편지 등)가 열립니다. → `src/content.js` 의 `quiz` 필드, `src/components/DailyQuiz.jsx`
- 퀴즈 수치를 직접 조사한 자료로 바꾸려면 `src/content.js` 에서 해당 날짜의 `quiz` 의 `q`·`options`·`answer`·`hint`·`fact`·`src` 만 고치면 됩니다. 맞힌 퀴즈는 브라우저 `localStorage`(`onggi-quiz-solved`)에 기억돼요.
- **대학 랭킹**은 0에서 시작해 크리스마스까지 실제 체험 참여로만 쌓입니다. 순위는 **보낸 등유(L)가 많은 순**(같으면 참여자 수 순)이고, 학교별·전체 참여 인원도 함께 보여 줍니다.
- **완주 리워드**: 19칸을 모두 열면 산타 인증서가 발급되고 터니 키링 추첨(완주자 중 100명)에 응모됩니다. 추첨 인원은 `src/config.js` 의 `KEYRING_WINNERS` 로 바꿀 수 있어요. (쇼케이스라 실제 추첨·발송은 없음)
- 응원 금칙어 필터, 1분당 작성 제한, 신고 3회 자동 숨김, 캘린더 주인의 응원 삭제.
- 산타 인증서 PNG 저장, 카카오톡·인스타 링크 미리보기 이미지.

비용: 아래 구성은 모두 **무료 요금제**로 운영됩니다. 주소는 `원하는이름.vercel.app` 형태입니다.

---

## 배포 순서 (약 20분)

### 1. Supabase — 공유 데이터베이스
1. https://supabase.com 가입 → **New project** (지역은 Northeast Asia (Seoul) 추천, DB 비밀번호는 아무거나 저장해 두기).
2. 프로젝트가 준비되면 왼쪽 메뉴 **SQL Editor** → 새 쿼리에 `supabase/schema.sql` 파일 내용을 **전부** 붙여넣고 **Run**.
   - "Success" 가 뜨면 끝입니다. 여러 번 실행해도 괜찮아요.

> **이미 예전(7일 버전) 스키마를 실행한 적이 있다면** — 새 코드를 배포하기 전에 `supabase/schema.sql` 을 **한 번 더 Run** 해 주세요.
> 예전 참여 기록(창문·응원)과 학교 초기 수치는 이때 한 번만 0으로 초기화되고, 만들어 둔 캘린더 링크는 그대로 남습니다.
> 그 뒤로는 다시 실행해도 데이터가 지워지지 않아요.
3. **Project Settings → API** (화면에 따라 **API Keys**)에서 두 값을 복사해 둡니다.
   - **Project URL** (예: `https://abcd1234.supabase.co`)
   - **anon public 키** 또는 **publishable 키** (`eyJ…` 또는 `sb_publishable_…`)
   - ⚠️ `service_role` / `secret` 키는 절대 쓰지 마세요. 웹사이트에 넣는 건 공개 키뿐입니다.

### 2. GitHub — 코드 올리기
1. https://github.com 가입 → 오른쪽 위 **+ → New repository** → 이름 예: `onggi-calendar` → Create.
2. 새 저장소 화면에서 **uploading an existing file** 클릭 → 이 폴더 안의 파일·폴더를 **전부 끌어다 놓기** → **Commit changes**.
   - `node_modules`, `dist` 폴더는 올리지 않아도 됩니다(압축본에는 없음).

### 3. Vercel — 인터넷에 공개
1. https://vercel.com 에 **GitHub 계정으로 가입**.
2. **Add New… → Project** → 방금 만든 `onggi-calendar` 저장소 **Import**.
3. Framework Preset 이 **Vite** 로 잡혀 있는지 확인.
4. **Environment Variables** 에 두 줄 추가:
   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | 1-3에서 복사한 Project URL |
   | `VITE_SUPABASE_ANON_KEY` | 1-3에서 복사한 공개 키 |
5. **Deploy** → 1~2분 뒤 주소가 나옵니다.
6. 주소 이름 바꾸기: 프로젝트 **Settings → Domains** 에서 `xxxx.vercel.app` 을 **Edit** → `onggi-calendar.vercel.app` 처럼 원하는 이름으로(남이 안 쓰는 이름이어야 함).
   - 이름을 바꾼 뒤에는 **Deployments → 최신 배포 → Redeploy** 한 번 해 주세요. 링크 미리보기 이미지 주소가 새 이름으로 갱신됩니다.

환경변수를 빼고 배포하면 **오프라인 데모 모드**(각자 기기에만 저장, 친구 링크 공유 안 됨)로 동작합니다. 사이트 하단에 그렇게 표시돼요.

---

## 운영 팁

- **응원 지우기/숨기기**: Supabase → **Table Editor → cheers** 에서 해당 줄의 `hidden` 을 `true` 로.
- **참여 기록만 0으로 되돌리기**: `truncate donations, cheers;` (캘린더 링크는 유지, 되돌릴 수 없음)
- **전부 초기화**: `truncate cheers, donations, calendars;` (되돌릴 수 없음)
- **캠페인 기간 바꾸기**: `src/config.js` 의 `START`·`END` 와 `supabase/schema.sql` 의 `_start()`·`_end()`, `donations.day` 범위를 같이 고치고 스키마를 다시 실행. 날짜 수가 바뀌면 `src/content.js` 의 콘텐츠 개수도 맞춰 주세요.
- **Supabase 무료 프로젝트는 1주일간 요청이 없으면 일시정지**됩니다. 대시보드에서 Restore 를 누르면 다시 켜져요. 캠페인 기간(12.7–12.25)에는 꾸준히 접속이 있어 문제없습니다.
- 공유 링크를 바꾼 뒤 카카오톡 미리보기가 옛날 것으로 보이면 [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에서 캐시를 지울 수 있습니다.

## 내 컴퓨터에서 실행 (선택)

```bash
npm install
```

```bash
cp .env.example .env.local   # 값 채우기 (비워두면 오프라인 데모 모드)
```

```bash
npm run dev
```

## 구조

| 파일 | 내용 |
|---|---|
| `src/App.jsx` | 화면 흐름(온보딩 → 내 캘린더 / 친구 방문), 체험 결제, 데이터 동기화 |
| `src/config.js` | 캠페인 기간·한국 시간 날짜 계산·창문 상태(열림/오늘/지난 날/잠김) |
| `src/content.js` | 날짜별 '오늘의 온기' 퀴즈(통계·출처)와 보너스 콘텐츠 19개 |
| `src/components/` | 오늘의 창문·주간 달력, 온기 대시보드, 날짜 콘텐츠, 체험 결제창, 랭킹, 트리·응원, 인증서 |
| `src/schools.js` | 4년제 대학 전체 + 주요 전문대 목록·검색 (옛 교명·캠퍼스 이름으로도 검색) |
| `src/api.js` | Supabase 연동 + 오프라인 데모 모드 |
| `supabase/schema.sql` | 테이블·보안 규칙·함수 (테이블 직접 접근은 막고 검증된 함수만 공개) |
| `vercel.json`, `public/_redirects` | `/c/아이디` 주소가 새로고침해도 열리도록 하는 설정 (Vercel / Netlify·Cloudflare) |
