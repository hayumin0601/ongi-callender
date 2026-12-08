/* 날짜별 '오늘의 온기' 콘텐츠 (12.7 ~ 12.25, 19일)
 * type 별 화면은 components/DayContent.jsx 가 그립니다.
 * 통계 수치는 넣지 않았습니다. 사실 정보(적정 실내온도, 에너지바우처, 동지)는 일반적으로 알려진 내용만 씁니다.
 */
import {
  Flame, Home, CircleHelp, ListChecks, Droplet, Star, Thermometer, Heart, GraduationCap,
  Mail, Scale, Zap, CupSoda, School, BarChart3, Moon, PenLine, Send, Gift,
} from "lucide-react";
import { DATES } from "./config.js";

const DAYS = [
  {
    title: "첫 불씨를 켜요", teaser: "크리스마스까지 19일, 오늘 첫 창문이 열려요",
    icon: Flame, type: "story",
    body: [
      "오늘부터 크리스마스까지 19일. 하루에 창문 하나씩, 겨울을 춥게 나는 아이의 방에 온기를 보내는 캘린더가 시작돼요.",
      "오늘 창문을 놓쳐도 괜찮아요. 지난 창문은 크리스마스 전까지 언제든 다시 열 수 있어요.",
    ],
    highlight: { label: "오늘의 약속", text: "하루 1,225원 = 등유 1L = 아이의 방 +1℃" },
  },
  {
    title: "에너지 빈곤이란", teaser: "기름통이 비는 날, 그 밤의 난방도 멈춰요",
    icon: Home, type: "story",
    body: [
      "겨울이 오면 어떤 아이는 집 안에서도 패딩을 입고 잠들어요. 등유 보일러를 쓰는 집은 기름통이 비는 순간, 그날 밤 난방도 함께 멈추죠.",
    ],
    highlight: { label: "에너지 빈곤", text: "추운 집이 아니라, 따뜻함을 선택할 수 없는 상태예요." },
  },
  {
    title: "1,225원의 쓸모", teaser: "커피 반 잔 값으로 보낼 수 있는 온기는?",
    icon: CircleHelp, type: "quiz",
    lead: "자취방 가스비 고지서 보고 놀란 적, 있죠? 그 마음으로 풀어 보는 퀴즈.",
    q: "1,225원으로 아이의 방에 보낼 수 있는 등유는?",
    options: ["0.5L", "1L", "2L"], answer: 1,
    explain: "1,225원 = 등유 1L = 아이의 방 +1℃. 내 방 보일러 1도처럼요.",
  },
  {
    title: "자취방 난방비 지키기", teaser: "내 방 온기부터 챙기는 체크리스트",
    icon: ListChecks, type: "checklist",
    lead: "내 방 온기부터 챙겨요. 오늘 해 본 것에 체크해 보세요.",
    items: [
      "창문 틈에 문풍지·뽁뽁이 붙이기",
      "차가운 바닥에 러그 깔기",
      "잠깐 나갈 땐 보일러 끄지 말고 외출 모드",
      "내복·수면양말로 체감온도 올리기",
      "가습기로 실내 습도 맞추기",
    ],
    done: "내 방을 아끼는 만큼, 아이의 방에도 온기를 나눠요.",
  },
  {
    title: "등유 1L의 기적", teaser: "작은 1L가 모이면 생기는 일",
    icon: Droplet, type: "flow",
    steps: [["1,225원", "커피 반 잔 값"], ["등유 1L", "보일러 연료"], ["+1℃", "아이의 방"]],
    note: "혼자서는 1℃지만, {school}에서 100명이 모이면 아동 가정 한 곳의 한 달 난방비가 완성돼요.",
  },
  {
    title: "주말 온기 부적", teaser: "주말을 따뜻하게 지켜 줄 부적 한 장",
    icon: Star, type: "talisman",
    charm: ["등 따숩고", "마음 따숩고"],
    text: "{santa}에게 드리는 겨울 부적이에요. 첫눈 오는 날에도, 늦잠 자는 주말에도 등은 따숩고 마음은 든든하길.",
  },
  {
    title: "따뜻한 방의 기준", teaser: "겨울철 적정 실내 온도, 알고 있나요?",
    icon: Thermometer, type: "quiz",
    lead: "일요일 저녁, 내 방 온도는 몇 도인가요?",
    q: "겨울철 실내 적정 온도로 흔히 권장되는 범위는?",
    options: ["14~16℃", "18~20℃", "24~26℃"], answer: 1,
    explain: "18~20℃예요. 기름통이 빈 집은 이 온도를 지키는 것조차 어려워요.",
  },
  {
    title: "나의 겨울 온기는?", teaser: "내 겨울을 데우는 건 무엇일까요",
    icon: Heart, type: "pick",
    q: "이번 겨울, 나를 가장 따뜻하게 하는 건?",
    options: [
      ["붕어빵 한 봉지", "주머니 속 붕어빵처럼, 작아도 확실한 온기를 아는 사람이네요."],
      ["전기장판 위 귤", "최고의 겨울을 아는 사람! 그 이불 속 온기를 아이에게도."],
      ["친구랑 핫초코", "함께라서 따뜻한 사람. 오늘 그 친구에게 캘린더 링크를 보내 볼까요?"],
      ["집에서 온 전화", "누군가를 떠올리는 마음이 제일 따뜻하죠."],
    ],
  },
  {
    title: "기말고사 버티기 카드", teaser: "시험 기간을 버티게 해 줄 응원 카드",
    icon: GraduationCap, type: "card",
    front: "카드를 눌러 오늘의 응원을 뒤집어 보세요",
    back: "오늘 공부 끝! 따뜻한 거 한 잔 마시고, 이불 속에서 푹 자기. 시험도, 겨울도 지나가요.",
  },
  {
    title: "아이의 손편지", teaser: "따뜻해진 방에서 도착한 편지 한 통",
    icon: Mail, type: "letter",
    lines: ["산타 언니, 오빠들에게", "요즘 우리 집 방이 조금 따뜻해졌어요.", "이불 밖으로 손 내밀어도 안 추워요.", "크리스마스에 저도 누군가를 도울래요!"],
    sign: "— 겨울을 좋아하게 된 아이가",
  },
  {
    title: "보온템 밸런스 게임", teaser: "둘 중 하나만 고른다면?",
    icon: Scale, type: "balance",
    rounds: [["전기장판", "온수매트"], ["수면양말", "털 실내화"], ["핫초코", "유자차"]],
    done: "어느 쪽이든 정답! 오늘 밤도 따뜻하게 보내요.",
  },
  {
    title: "에너지바우처 퀴즈", teaser: "추운 겨울을 돕는 제도, 함께 알아봐요",
    icon: Zap, type: "quiz",
    q: "‘에너지바우처’는 어떤 비용을 돕는 제도일까요?",
    options: ["교통비", "난방 같은 에너지 비용", "통신비"], answer: 1,
    explain: "취약계층 가구의 전기·가스·등유 같은 에너지 비용을 돕는 제도예요. 제도만으로 모자란 겨울을 우리의 온기가 채워요.",
  },
  {
    title: "자취방 핫초코 레시피", teaser: "자취방에서 5분이면 완성되는 핫초코",
    icon: CupSoda, type: "recipe",
    steps: ["우유 한 컵을 끓기 직전까지 데워요", "코코아 가루 2스푼, 설탕 1스푼을 넣어요", "덩어리 없이 잘 저어 녹여요", "마시멜로나 시나몬을 올리면 완성"],
    tip: "핫초코 한 잔을 만드는 동안, 아이의 방도 1℃ 따뜻해지길.",
  },
  { title: "우리 학교 응원전", teaser: "우리 학교를 핫초코 트럭 TOP 3로",
    icon: School, type: "school" },
  { title: "중간 점검", teaser: "지금까지 보낸 온기를 돌아봐요",
    icon: BarChart3, type: "recap" },
  {
    title: "동지, 가장 긴 밤", teaser: "가장 긴 밤에도 누군가의 방은 따뜻하도록",
    icon: Moon, type: "story",
    body: ["오늘은 1년 중 밤이 가장 긴 동지예요. 예부터 팥죽을 쑤어 이웃과 나눠 먹으며 긴 겨울밤을 함께 견뎠죠."],
    highlight: { label: "오늘의 마음", text: "가장 긴 밤에도, 누군가의 방은 따뜻하도록." },
  },
  { title: "아이에게 보내는 한 줄", teaser: "겨울을 버티는 아이에게 건네는 한 마디",
    icon: PenLine, type: "wish" },
  { title: "이브의 온기 릴레이", teaser: "친구 한 명에게 온기를 이어 주세요",
    icon: Send, type: "mission" },
  { title: "메리 크리스마스", teaser: "마지막 창문, 산타 인증서가 기다려요",
    icon: Gift, type: "finale" },
];

if (DAYS.length !== DATES.length) console.warn(`content.js: 콘텐츠 ${DAYS.length}개 / 날짜 ${DATES.length}일`);

export const CONTENT = DATES.map((date, i) => ({ ...DAYS[i % DAYS.length], date, index: i }));
