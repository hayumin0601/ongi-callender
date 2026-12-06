# 7일간의 온기 캘린더 · 쇼케이스 웹사이트

대학생 대상 겨울 난방비 모금 캠페인 기획을 보여주는 **쇼케이스용 웹사이트**입니다.
결제·기부·리워드 응모는 **체험용이며 실제로 처리되지 않고**, 화면 곳곳(상단 띠, 결제창, 인증서, 하단)에 그렇게 안내합니다.

실제로 공유되는 기능:
- 각자 **내 캘린더 링크**(`/c/아이디`)가 생기고, 친구가 그 링크로 들어와 남긴 응원이 내 트리에 달립니다.
- **대학 랭킹**이 모든 참여자의 체험 참여 수로 집계됩니다. (데모 초기 수치 포함, 아래에서 0으로 바꿀 수 있음)
- 응원 금칙어 필터, 1분당 작성 제한, 신고 3회 자동 숨김, 캘린더 주인의 응원 삭제.
- 산타 인증서 PNG 저장, 카카오톡·인스타 링크 미리보기 이미지.

비용: 아래 구성은 모두 **무료 요금제**로 운영됩니다. 주소는 `원하는이름.vercel.app` 형태입니다.

---

## 배포 순서 (약 20분)

### 1. Supabase — 공유 데이터베이스
1. https://supabase.com 가입 → **New project** (지역은 Northeast Asia (Seoul) 추천, DB 비밀번호는 아무거나 저장해 두기).
2. 프로젝트가 준비되면 왼쪽 메뉴 **SQL Editor** → 새 쿼리에 `supabase/schema.sql` 파일 내용을 **전부** 붙여넣고 **Run**.
   - "Success" 가 뜨면 끝입니다. 여러 번 실행해도 괜찮아요.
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
- **랭킹을 실제 참여만으로**: SQL Editor 에서 `update schools set base = 0;` 실행.
- **학교 추가/초기값 변경**: `schools` 테이블에서 직접 수정.
- **테스트 데이터 초기화**: `truncate cheers, donations, calendars;` (되돌릴 수 없음)
- **Supabase 무료 프로젝트는 1주일간 요청이 없으면 일시정지**됩니다. 대시보드에서 Restore 를 누르면 다시 켜져요. 캠페인 기간(12.19–12.25)에는 꾸준히 접속이 있어 문제없습니다.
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
| `src/ui.jsx` | 캘린더 창문, 온도계, 랭킹, 트리·응원, 인증서 등 화면 요소 |
| `src/api.js` | Supabase 연동 + 오프라인 데모 모드 |
| `supabase/schema.sql` | 테이블·보안 규칙·함수 (테이블 직접 접근은 막고 검증된 함수만 공개) |
| `vercel.json`, `public/_redirects` | `/c/아이디` 주소가 새로고침해도 열리도록 하는 설정 (Vercel / Netlify·Cloudflare) |
