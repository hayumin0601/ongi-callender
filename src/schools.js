/* 학교 선택 목록 (70개)
 * - 앞의 10개가 첫 화면에 바로 보이는 학교입니다. 나머지는 검색으로 찾습니다.
 * - name: 화면·랭킹에 쓰는 이름 / aliases: 검색용 다른 이름(정식 명칭은 자동으로 추가)
 * - 랭킹 초기 수치는 supabase/schema.sql 의 schools 테이블에서 따로 관리합니다.
 */
const RAW = [
  // 첫 화면 TOP 10
  ["서울대", "SNU"],
  ["연세대", "연대 Yonsei"],
  ["고려대", "고대 Korea KU"],
  ["성균관대", "성대 SKKU"],
  ["한양대", "HYU"],
  ["중앙대", "중대 CAU"],
  ["경희대", "KHU"],
  ["한국외대", "외대 한국외국어대학교 HUFS"],
  ["서강대", "Sogang"],
  ["이화여대", "이대 Ewha"],
  // 수도권
  ["서울시립대", "시립대 UOS"],
  ["건국대", "건대 Konkuk"],
  ["동국대", "Dongguk"],
  ["홍익대", "홍대 Hongik"],
  ["국민대", "Kookmin"],
  ["숭실대", "Soongsil"],
  ["세종대", "Sejong"],
  ["단국대", "단대 Dankook"],
  ["광운대", "Kwangwoon"],
  ["명지대", "Myongji"],
  ["상명대", "Sangmyung"],
  ["가톨릭대", "가대 Catholic"],
  ["숙명여대", "숙대 Sookmyung"],
  ["성신여대", "Sungshin"],
  ["동덕여대", "Dongduk"],
  ["덕성여대", "Duksung"],
  ["서울여대", "Seoul Women"],
  ["한성대", "Hansung"],
  ["서경대", "Seokyeong"],
  ["삼육대", "Sahmyook"],
  ["서울과기대", "과기대 서울과학기술대학교 SeoulTech"],
  ["한국항공대", "항공대 KAU"],
  ["아주대", "Ajou"],
  ["인하대", "Inha"],
  ["경기대", "Kyonggi"],
  ["가천대", "Gachon"],
  ["한국공학대", "산기대 한국산업기술대 TUK"],
  ["한국방송통신대", "방통대 방송대 KNOU"],
  ["한국예술종합학교", "한예종 K-Arts"],
  // 과학기술원
  ["카이스트", "KAIST 한국과학기술원"],
  ["포스텍", "POSTECH 포항공대 포항공과대학교"],
  ["UNIST", "유니스트 울산과학기술원"],
  ["GIST", "지스트 광주과학기술원"],
  // 지역 거점·주요 대학
  ["부산대", "부대 PNU"],
  ["경북대", "KNU Kyungpook"],
  ["전남대", "Chonnam"],
  ["전북대", "Jeonbuk"],
  ["충남대", "Chungnam"],
  ["충북대", "Chungbuk"],
  ["강원대", "Kangwon"],
  ["경상국립대", "경상대 경남과기대 GNU"],
  ["제주대", "Jeju"],
  ["부경대", "Pukyong"],
  ["한국해양대", "해양대 KMOU"],
  ["국립한밭대", "한밭대 Hanbat"],
  ["코리아텍", "한국기술교육대학교 KOREATECH"],
  ["계명대", "Keimyung"],
  ["영남대", "Yeungnam"],
  ["동아대", "Dong-A"],
  ["조선대", "Chosun"],
  ["원광대", "Wonkwang"],
  ["인제대", "Inje"],
  ["울산대", "Ulsan"],
  ["한림대", "Hallym"],
  ["순천향대", "Soonchunhyang"],
  ["호서대", "Hoseo"],
  ["동의대", "Dongeui"],
  ["경성대", "Kyungsung"],
  ["대구대", "Daegu"],
  ["한남대", "Hannam"],
];

const fullName = (n) => (n.endsWith("여대") ? n.replace(/여대$/, "여자대학교") : n.endsWith("대") ? `${n}학교` : n);
export const norm = (s) => String(s || "").toLowerCase().replace(/[\s\-·.]/g, "");

export const SCHOOLS = RAW.map(([name, aliases]) => ({
  name,
  keys: [name, fullName(name), ...aliases.split(" ")].map(norm),
}));

export const TOP_SCHOOLS = SCHOOLS.slice(0, 10).map((s) => s.name);

/* 검색: 이름이 검색어로 시작하는 학교 → 그 밖에 이름·정식 명칭·별칭에 포함된 학교 순 */
export function searchSchools(query) {
  const q = norm(query);
  if (!q) return [];
  const starts = [], contains = [];
  for (const s of SCHOOLS) {
    if (s.keys.some((k) => k.startsWith(q))) starts.push(s.name);
    else if (s.keys.some((k) => k.includes(q))) contains.push(s.name);
  }
  return [...starts, ...contains];
}

/* 입력이 목록의 학교와 정확히 같으면(정식 명칭·별칭 포함) 그 학교 이름을 돌려줍니다 */
export function exactSchool(query) {
  const q = norm(query);
  return q ? SCHOOLS.find((s) => s.keys.includes(q))?.name ?? null : null;
}
