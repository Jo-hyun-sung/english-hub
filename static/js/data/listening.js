// 🎧 내장 듣기 문제 은행 (LC Part 1~4): AI 없이 바로 푼다. 직접 쓴 고정 내용이고, 소리는 브라우저가 대본을 읽어서 낸다
// 정답은 항상 맨 앞에 적고, 낼 때 섞는다(해설에서 보기 위치를 말하지 않는다). bank 번호가 푼 기록에 남으니 새 문제는 끝에만 더한다.
const B = "basic", I = "intermediate", A = "advanced";

// ---------------------------------------------------------------------------
// Part 1 사진 묘사: 사진은 static/img/part1 (출처는 README)
// [수준, 사진 번호, 장면, 유형, [[정답, 해석], [오답, 해석] × 3], 해설, 핵심 어휘, 뜻]
// ---------------------------------------------------------------------------
const ACT = "인물 동작", STATE = "사물 상태", VIEW = "풍경·위치";
const RAW1 = [
  [B, 5, "야외 나무 탁자에서 한 남자가 노트북을 쓰고 있는 장면", ACT, [
    ["A man is typing on a laptop.", "남자가 노트북으로 타자를 치고 있다."], ["A man is talking on the phone.", "남자가 통화하고 있다."],
    ["A man is writing in a notebook.", "남자가 공책에 쓰고 있다."], ["A man is wiping a table.", "남자가 탁자를 닦고 있다."]],
    "두 손을 노트북 자판 위에 올리고 있어요. 전화기와 공책도 보이지만 탁자에 놓여 있을 뿐이에요. 사진에 있는 물건 이름만 듣고 고르면 안 돼요.", "type", "타자를 치다"],
  [B, 22, "정장을 입은 남자가 차선이 그려진 도로를 걷고 있는 장면", ACT, [
    ["A man is walking across a road.", "남자가 길을 건너고 있다."], ["A man is getting into a car.", "남자가 차에 타고 있다."],
    ["A man is painting lines on a road.", "남자가 도로에 선을 칠하고 있다."], ["A man is waiting at a bus stop.", "남자가 버스 정류장에서 기다리고 있다."]],
    "남자가 넓은 도로 위를 걸어가고 있어요. 도로의 선은 이미 그려져 있고, 차나 정류장은 보이지 않아요.", "walk across", "걸어서 건너다"],
  [B, 76, "낡은 나무 건물 앞에 초록색 자전거가 서 있는 장면", STATE, [
    ["A bicycle is parked next to a building.", "자전거가 건물 옆에 세워져 있다."], ["A man is repairing a bicycle.", "남자가 자전거를 고치고 있다."],
    ["A bicycle is lying on the grass.", "자전거가 풀밭에 쓰러져 있다."], ["Some workers are painting a wall.", "인부들이 벽을 칠하고 있다."]],
    "초록색 자전거가 나무 건물 앞에 똑바로 세워져 있어요. 사람은 한 명도 없으므로 사람이 주어인 문장은 모두 답이 아니에요.", "park", "세워 두다, 주차하다"],
  [B, 85, "들판에서 트랙터가 둥근 건초 더미를 실은 수레를 끌고 있는 장면", STATE, [
    ["A tractor is pulling a load of hay.", "트랙터가 건초 더미를 끌고 있다."], ["A farmer is feeding some animals.", "농부가 동물에게 먹이를 주고 있다."],
    ["Some trees are being planted.", "나무가 심어지고 있다."], ["A truck is parked in front of a barn.", "트럭이 헛간 앞에 주차되어 있다."]],
    "트랙터 뒤에 건초를 실은 수레가 이어져 있어요. 동물, 나무, 헛간은 사진에 보이지 않아요.", "pull", "끌다"],
  [B, 129, "두 사람이 물가의 긴 의자에 앉아 있는 뒷모습", ACT, [
    ["Two people are sitting on a bench.", "두 사람이 벤치에 앉아 있다."], ["Two people are walking by the water.", "두 사람이 물가를 걷고 있다."],
    ["A man is standing behind a bench.", "남자가 벤치 뒤에 서 있다."], ["Some people are swimming in the sea.", "사람들이 바다에서 수영하고 있다."]],
    "두 사람이 나란히 벤치에 앉아 물을 바라보고 있어요. 걷거나 서 있는 사람은 없어요.", "bench", "긴 의자"],
  [I, 7, "나무 탁자에 마주 앉은 두 사람의 손과 공책, 물잔, 커피가 보이는 장면", ACT, [
    ["One of the people is writing in a notebook.", "한 사람이 공책에 쓰고 있다."], ["A server is pouring water into a glass.", "종업원이 잔에 물을 따르고 있다."],
    ["They are shaking hands across the table.", "그들은 탁자 너머로 악수하고 있다."], ["A bag has been placed on the floor.", "가방이 바닥에 놓여 있다."]],
    "왼쪽 사람이 펜을 들고 공책에 적고 있어요. 물은 이미 따라져 있고, 가방은 바닥이 아니라 탁자 위에 있어요.", "pour", "따르다, 붓다"],
  [I, 91, "야외에서 두 손으로 오래된 카메라를 들고 있는 사람", ACT, [
    ["A person is holding a camera with both hands.", "한 사람이 두 손으로 카메라를 들고 있다."], ["A person is putting on a sweater.", "한 사람이 스웨터를 입는 중이다."],
    ["A camera has been set up on a tripod.", "카메라가 삼각대에 설치되어 있다."], ["Some pictures are being hung on a wall.", "그림이 벽에 걸리고 있다."]],
    "카메라를 두 손으로 받쳐 들고 있어요. 스웨터는 이미 입은 상태(wearing)라서, 입는 동작인 putting on은 틀려요. 토익에 아주 자주 나오는 함정이에요.", "put on", "(옷을) 입다 (동작)"],
  [I, 133, "노란 차고 문 두 개 앞에 오래된 자동차 두 대가 나란히 서 있는 장면", STATE, [
    ["Two cars are parked side by side.", "차 두 대가 나란히 주차되어 있다."], ["One of the cars is being washed.", "차 한 대가 세차되고 있다."],
    ["The garage doors have been left open.", "차고 문이 열려 있다."], ["Some cars are stopped at a traffic light.", "차들이 신호등 앞에 멈춰 있다."]],
    "차 두 대가 닫힌 차고 문 앞에 나란히 서 있어요. is being washed는 지금 누가 씻고 있어야 쓸 수 있는데 사람이 없어요.", "side by side", "나란히"],
  [I, 177, "큰 배낭을 멘 등산객이 산봉우리를 바라보며 서 있는 장면", ACT, [
    ["A hiker is carrying a large backpack.", "등산객이 큰 배낭을 메고 있다."], ["A hiker is setting up a tent.", "등산객이 텐트를 치고 있다."],
    ["Some people are resting by a campfire.", "사람들이 모닥불 옆에서 쉬고 있다."], ["A hiker is climbing over a fence.", "등산객이 울타리를 넘고 있다."]],
    "한 사람이 큰 배낭을 메고 산을 향해 서 있어요. 텐트, 모닥불, 울타리는 보이지 않아요.", "carry", "들고(메고) 있다"],
  [I, 180, "나무 책상 위에 노트북, 펼친 공책과 펜, 카메라가 놓인 장면", STATE, [
    ["A pen is lying on an open notebook.", "펜이 펼쳐진 공책 위에 놓여 있다."], ["The laptop has been closed.", "노트북이 닫혀 있다."],
    ["A camera is being taken out of a bag.", "카메라가 가방에서 꺼내지고 있다."], ["Some books are arranged on a shelf.", "책이 책꽂이에 정리되어 있다."]],
    "펼친 공책 위에 펜이 놓여 있어요. 노트북은 화면이 켜진 채 열려 있고, 카메라는 책상에 놓여 있을 뿐이에요.", "lie", "놓여 있다"],
  [A, 77, "바다 위로 길게 뻗은 나무 다리 끝에 지붕 있는 쉼터가 보이는 장면", VIEW, [
    ["A wooden walkway extends out over the water.", "나무 통로가 물 위로 뻗어 있다."], ["The walkway is crowded with tourists.", "통로가 관광객으로 붐빈다."],
    ["Boats are lined up along the shore.", "배들이 해안을 따라 늘어서 있다."], ["A roof is being removed from a structure.", "구조물에서 지붕이 철거되고 있다."]],
    "나무 통로가 바다 쪽으로 길게 이어져 있어요. 통로는 비어 있고 배도 보이지 않아요. 통로 끝 쉼터의 지붕은 그대로 있어요.", "extend", "뻗다, 이어지다"],
  [A, 146, "건물 앞 인도에 빨간 세발자전거가 사슬로 묶여 있는 장면", STATE, [
    ["A tricycle has been chained to a post.", "세발자전거가 기둥에 사슬로 묶여 있다."], ["A child is riding along the sidewalk.", "아이가 인도를 따라 타고 가고 있다."],
    ["A wheel has been removed from a tricycle.", "세발자전거에서 바퀴가 빠져 있다."], ["Some bricks are being stacked on the curb.", "벽돌이 도로 턱에 쌓이고 있다."]],
    "세발자전거가 콘크리트 기둥에 사슬로 묶여 있고 타는 사람은 없어요. 바퀴는 모두 달려 있어요.", "chain", "사슬로 묶다"],
  [A, 163, "야외 식당 탁자에 꽃 화분과 잡지가 놓이고 의자가 둘러 있는 장면", STATE, [
    ["A potted plant has been placed on a table.", "화분이 탁자 위에 놓여 있다."], ["Diners are seated around an outdoor table.", "손님들이 야외 탁자에 둘러앉아 있다."],
    ["The chairs have been stacked against a wall.", "의자가 벽에 기대어 쌓여 있다."], ["A menu is being written on a board.", "메뉴가 칠판에 적히고 있다."]],
    "꽃이 핀 화분이 탁자 위에 있어요. 의자는 탁자 둘레에 놓여 있고 손님은 없어요. 칠판 글씨는 이미 적혀 있으므로 is being written은 틀려요.", "potted plant", "화분에 심은 식물"],
  [A, 164, "수로를 따라 오래된 건물이 늘어서고 작은 배가 떠 있는 장면", VIEW, [
    ["A row of buildings overlooks a canal.", "줄지어 선 건물이 수로를 내려다보고 있다."], ["Passengers are boarding a large ferry.", "승객들이 큰 여객선에 타고 있다."],
    ["A boat is being lifted out of the water.", "배가 물 밖으로 들어 올려지고 있다."], ["A bridge is reflected in a shop window.", "다리가 상점 창에 비치고 있다."]],
    "건물들이 수로를 따라 늘어서 있어요. overlook은 건물이나 창이 어떤 곳을 '내려다보는 위치에 있다'는 뜻으로 Part 1에 자주 나와요.", "overlook", "내려다보다"],
  [A, 203, "물가 벤치 옆에 자전거가 서 있고 한 사람이 그 옆을 걷는 장면", STATE, [
    ["A bicycle has been left beside a bench.", "자전거가 벤치 옆에 세워져 있다."], ["A cyclist is riding along the waterfront.", "자전거 탄 사람이 물가를 달리고 있다."],
    ["Some people are seated on a bench.", "사람들이 벤치에 앉아 있다."], ["A man is leaning over a railing.", "남자가 난간 너머로 몸을 기울이고 있다."]],
    "자전거는 벤치 옆에 서 있고, 사람은 타지 않고 걸어가고 있어요. 벤치에는 아무도 앉아 있지 않아요.", "leave", "(놓아) 두다"],
];

export const LC1 = RAW1.map(([level, photo, scene_ko, category, choices, explanation_ko, key_word, key_word_ko], i) => ({
  bank: `lc1-${i + 1}`, level, photoUrl: `/static/img/part1/${photo}.jpg`, scene_ko, category,
  choices: choices.map((c) => c[0]), choices_ko: choices.map((c) => c[1]), answer_index: 0, explanation_ko, key_word, key_word_ko,
}));

// ---------------------------------------------------------------------------
// Part 2 질문-응답: [수준, 유형, [질문, 해석], [[정답, 해석], [오답, 해석] × 2], 해설, 핵심 어휘, 뜻]
// ---------------------------------------------------------------------------
const YN = "일반 의문문", TAG = "부정·부가 의문문", OR = "선택 의문문", ASK = "요청·제안", SAY = "평서문";
const wh = (w) => `${w} 의문문`;
const RAW2 = [
  [B, wh("Where"), ["Where is the meeting room?", "회의실이 어디예요?"], [["On the third floor.", "3층에 있어요."], ["At three o'clock.", "3시에요."], ["Yes, I met him.", "네, 그를 만났어요."]],
    "Where는 장소를 물어요. 시간을 말한 답은 When에 맞고, Where 질문에는 Yes로 답할 수 없어요.", "floor", "층"],
  [B, wh("When"), ["When does the store open?", "가게는 언제 열어요?"], [["At nine in the morning.", "아침 9시에요."], ["Next to the bank.", "은행 옆이에요."], ["It's a large store.", "큰 가게예요."]],
    "When은 시간을 물어요. '은행 옆'은 Where의 답이고, store를 되풀이한 답은 같은 소리로 헷갈리게 하는 함정이에요.", "next to", "~ 옆에"],
  [B, wh("Who"), ["Who is the new manager?", "새 매니저가 누구예요?"], [["Ms. Park from the sales team.", "영업팀의 박 씨예요."], ["In the manager's office.", "매니저 사무실에요."], ["Last Monday.", "지난 월요일에요."]],
    "Who는 사람을 물으므로 이름을 말한 답이 맞아요. manager를 되풀이한 답은 장소를 말하고 있어요.", "sales", "영업"],
  [B, wh("What"), ["What time is your flight?", "비행기가 몇 시예요?"], [["It leaves at six thirty.", "6시 30분에 떠나요."], ["To Singapore.", "싱가포르로요."], ["A window seat, please.", "창가 자리로 주세요."]],
    "What time은 시각을 물어요. 목적지나 좌석은 비행기와 관계있는 말이지만 묻는 내용이 아니에요.", "flight", "항공편"],
  [B, wh("How"), ["How did you get to work today?", "오늘 어떻게 출근했어요?"], [["I took the bus.", "버스를 탔어요."], ["At eight thirty.", "8시 30분에요."], ["Yes, it works well.", "네, 잘 작동해요."]],
    "How did you get to ~는 가는 방법(교통수단)을 물어요. works는 질문의 work와 소리만 같은 함정이에요.", "get to work", "출근하다"],
  [B, wh("Why"), ["Why is the office so cold today?", "오늘 사무실이 왜 이렇게 추워요?"], [["The heater is broken.", "난방기가 고장 났어요."], ["I'd like a cold drink.", "차가운 음료를 주세요."], ["Near the elevator.", "엘리베이터 근처예요."]],
    "Why는 이유를 물어요. 난방기가 고장 난 것이 추운 이유예요. cold를 되풀이한 답은 음료 이야기예요.", "broken", "고장 난"],
  [B, YN, ["Did you send the e-mail to Mr. Lee?", "이 씨에게 이메일을 보냈어요?"], [["Yes, I sent it this morning.", "네, 오늘 아침에 보냈어요."], ["The mail room is downstairs.", "우편실은 아래층이에요."], ["He's very friendly.", "그는 아주 친절해요."]],
    "Did you ~? 질문에 Yes로 답하고 언제 보냈는지 덧붙였어요. mail room은 mail 소리를 되풀이한 함정이에요.", "send", "보내다"],
  [B, ASK, ["Could you help me with these boxes?", "이 상자들 좀 도와주시겠어요?"], [["Sure, where should I put them?", "그럼요, 어디에 둘까요?"], ["The box office is closed.", "매표소는 닫혔어요."], ["Yes, it was helpful.", "네, 도움이 됐어요."]],
    "도와 달라는 부탁에 Sure로 받아들이고 어디에 둘지 되물었어요. box office와 helpful은 비슷한 소리를 이용한 함정이에요.", "put", "두다, 놓다"],
  [B, OR, ["Would you like coffee or tea?", "커피로 하실래요, 차로 하실래요?"], [["Tea, please.", "차로 주세요."], ["At the café.", "카페에서요."], ["Yes, I made a copy.", "네, 복사했어요."]],
    "A or B로 물으면 하나를 골라 답해요. copy는 coffee와 소리가 비슷한 함정이고, 선택을 묻는 말에 Yes로 답하면 어색해요.", "Would you like ~?", "~하시겠어요?"],
  [B, SAY, ["The printer is out of paper.", "프린터에 종이가 떨어졌어요."], [["I'll get some more.", "제가 더 가져올게요."], ["It's a daily newspaper.", "일간 신문이에요."], ["No, she's in the office.", "아니요, 그녀는 사무실에 있어요."]],
    "문제를 알리는 말에 해결하겠다고 답했어요. newspaper는 paper 소리를 되풀이한 함정이에요.", "out of", "~이 떨어진"],
  [B, TAG, ["You're coming to the party, aren't you?", "파티에 오실 거죠?"], [["Yes, I'll be there at seven.", "네, 7시에 갈게요."], ["It's part of the project.", "그건 프로젝트의 일부예요."], ["She came from Canada.", "그녀는 캐나다에서 왔어요."]],
    "aren't you?는 확인하는 꼬리말이라 가면 Yes로 답해요. part는 party와 소리가 비슷한 함정이에요.", "be there", "가다, 참석하다"],
  [B, wh("How"), ["How much is this jacket?", "이 재킷은 얼마예요?"], [["It's fifty dollars.", "50달러예요."], ["In the closet.", "옷장 안에요."], ["I have five of them.", "다섯 개 있어요."]],
    "How much는 가격을 물어요. 개수를 말한 답은 How many에 맞아요.", "How much", "얼마"],

  [I, wh("Who"), ["Who should I contact about the broken window?", "깨진 창문은 누구에게 연락해야 해요?"], [["Try the maintenance office.", "시설 관리실에 연락해 보세요."], ["It broke last night.", "어젯밤에 깨졌어요."], ["I'd prefer a window seat.", "창가 자리가 더 좋아요."]],
    "연락할 사람을 물었고 담당 부서를 알려 줬어요. Who에 꼭 사람 이름으로 답하는 것은 아니에요. 언제 깨졌는지는 묻지 않았어요.", "maintenance", "시설 관리, 유지 보수"],
  [I, wh("When"), ["When will the new catalog be ready?", "새 카탈로그는 언제 준비돼요?"], [["Sometime next week, I think.", "아마 다음 주 중일 거예요."], ["In the storage room.", "창고에요."], ["It has about forty pages.", "40쪽쯤 돼요."]],
    "언제 되느냐는 질문에 대략의 시점을 말했어요. 장소나 쪽수는 다른 질문의 답이에요.", "sometime", "언젠가, ~ 중에"],
  [I, wh("Where"), ["Where can I pick up my conference badge?", "콘퍼런스 명찰은 어디에서 받아요?"], [["At the registration desk.", "등록 데스크에서요."], ["Yes, I'll pick you up.", "네, 제가 태우러 갈게요."], ["It starts at nine thirty.", "9시 30분에 시작해요."]],
    "받는 장소를 물었어요. pick up은 '찾아오다'와 '차로 태우러 가다'라는 두 뜻이 있어서 자주 함정으로 나와요.", "registration", "등록"],
  [I, wh("Why"), ["Why was the shipment delayed?", "배송이 왜 늦어졌어요?"], [["There was a storm at the port.", "항구에 폭풍이 있었어요."], ["Two large containers.", "큰 컨테이너 두 개요."], ["No, by cargo plane.", "아니요, 화물기로요."]],
    "Why에 Because 없이 이유만 말하는 답이 자주 나와요. 수량이나 운송 수단은 이유가 아니에요.", "shipment", "배송(품)"],
  [I, wh("How"), ["How often do you back up your files?", "파일을 얼마나 자주 백업해요?"], [["At the end of every week.", "매주 말에요."], ["About thirty files.", "파일 30개쯤이요."], ["They're back in the cabinet.", "캐비닛에 다시 넣었어요."]],
    "How often은 빈도를 물어요. files와 back을 되풀이한 답은 소리만 같은 함정이에요.", "back up", "백업하다"],
  [I, wh("What"), ["What did you think of the presentation?", "발표 어땠어요?"], [["It was very informative.", "아주 유익했어요."], ["In conference room B.", "B 회의실에서요."], ["It's a present for my sister.", "여동생에게 줄 선물이에요."]],
    "What did you think of ~?는 의견을 물어요. present는 presentation과 소리가 비슷한 함정이에요.", "informative", "유익한, 정보가 많은"],
  [I, YN, ["Has the client signed the contract yet?", "고객이 계약서에 서명했어요?"], [["No, she's still reviewing it.", "아니요, 아직 검토하고 있어요."], ["There's a sign by the door.", "문 옆에 표지판이 있어요."], ["You can contact me by phone.", "전화로 연락하시면 돼요."]],
    "아직이라고 답하고 지금 상태를 덧붙였어요. sign은 '서명하다'와 '표지판', contact는 contract와 비슷한 소리를 이용한 함정이에요.", "contract", "계약(서)"],
  [I, ASK, ["Would you mind turning down the music?", "음악 소리 좀 줄여 주시겠어요?"], [["Not at all. Sorry about that.", "그럼요. 죄송해요."], ["Turn left at the corner.", "모퉁이에서 왼쪽으로 도세요."], ["I enjoyed the concert.", "콘서트 즐거웠어요."]],
    "Would you mind ~?는 '꺼리시나요?'라는 뜻이라, 들어주겠다는 답이 Not at all(전혀요)이에요.", "turn down", "(소리를) 줄이다"],
  [I, OR, ["Should we meet today or wait until tomorrow?", "오늘 만날까요, 아니면 내일까지 기다릴까요?"], [["Tomorrow works better for me.", "저는 내일이 더 좋아요."], ["It was nice to meet you.", "만나서 반가웠어요."], ["I waited for an hour.", "한 시간 기다렸어요."]],
    "둘 중 내일을 골랐어요. ~ works for me는 시간이 괜찮다는 뜻이에요. meet, wait를 되풀이한 답은 지난 일을 말하고 있어요.", "work for", "~에게 (일정이) 맞다"],
  [I, TAG, ["Isn't the library open on Sundays?", "도서관은 일요일에 열지 않나요?"], [["Only until noon.", "정오까지만요."], ["I borrowed two books.", "책 두 권을 빌렸어요."], ["Yes, it was a sunny day.", "네, 화창한 날이었어요."]],
    "Yes를 생략하고 '정오까지만 연다'고 답했어요. sunny day는 Sundays와 소리가 비슷한 함정이에요.", "borrow", "빌리다"],
  [I, SAY, ["I can't find the invoice from last month.", "지난달 송장을 못 찾겠어요."], [["Did you check the blue folder?", "파란 폴더는 확인했어요?"], ["The invitation looks nice.", "초대장이 멋지네요."], ["It took about a month.", "한 달쯤 걸렸어요."]],
    "못 찾겠다는 말에 찾아볼 곳을 되물어 도와줬어요. 평서문에는 질문으로 답하는 경우가 많아요. invitation은 invoice와 앞소리가 비슷해요.", "invoice", "송장, 청구서"],
  [I, wh("What"), ["What's the fastest way to the airport?", "공항까지 가장 빠른 방법이 뭐예요?"], [["Take the express train.", "급행열차를 타세요."], ["A round-trip ticket.", "왕복표요."], ["It seats three hundred people.", "300명이 앉을 수 있어요."]],
    "가는 방법을 물었으므로 교통수단을 권한 답이 맞아요. 표나 좌석 수는 공항이 떠오르는 말일 뿐이에요.", "express train", "급행열차"],

  [A, wh("When"), ["When is the budget report due?", "예산 보고서 마감이 언제예요?"], [["Didn't you get the e-mail about the extension?", "기한이 연장됐다는 이메일 못 받았어요?"], ["It's due to heavy traffic.", "교통 체증 때문이에요."], ["Mostly travel expenses.", "대부분 출장비예요."]],
    "날짜 대신 '연장됐다는 이메일을 못 받았느냐'고 되물어 마감이 바뀌었음을 알려 줬어요. due to(~ 때문에)는 due 소리를 되풀이한 함정이에요.", "extension", "(기한) 연장"],
  [A, wh("Who"), ["Who's going to lead the workshop on Thursday?", "목요일 워크숍은 누가 진행해요?"], [["Actually, it's been canceled.", "사실 취소됐어요."], ["The shop closes at six.", "가게는 6시에 닫아요."], ["In the main hall.", "본관 홀에서요."]],
    "취소되었으니 진행할 사람이 없다는 간접 대답이에요. shop은 workshop 소리를 되풀이한 함정이고 장소는 묻지 않았어요.", "cancel", "취소하다"],
  [A, wh("Where"), ["Where should I put these product samples?", "이 제품 견본은 어디에 둘까요?"], [["Let me clear off that shelf.", "저 선반을 치워 드릴게요."], ["They're quite simple to use.", "사용하기 꽤 간단해요."], ["The production manager.", "생산 매니저요."]],
    "선반을 치워 주겠다는 말은 거기에 두라는 뜻이에요. simple과 production은 samples, product와 소리가 비슷한 함정이에요.", "clear off", "(위에 있는 것을) 치우다"],
  [A, YN, ["Are you going to the trade fair in Berlin?", "베를린 무역 박람회에 가세요?"], [["My supervisor hasn't decided yet.", "상사가 아직 정하지 않았어요."], ["That seems like a fair price.", "적당한 가격 같네요."], ["The train from Berlin.", "베를린에서 오는 기차요."]],
    "Yes나 No 대신 아직 모른다는 뜻으로 답했어요. fair는 '박람회'와 '적당한', 두 뜻을 이용한 함정이에요.", "trade fair", "무역 박람회"],
  [A, wh("How"), ["How do I get reimbursed for my taxi fare?", "택시비는 어떻게 돌려받아요?"], [["Karen handles those requests.", "그런 신청은 캐런이 처리해요."], ["It isn't far from here.", "여기서 멀지 않아요."], ["About twenty minutes.", "20분쯤이요."]],
    "담당자를 알려 주어 그 사람에게 가 보라는 뜻이에요. far는 fare와 소리가 비슷하고, 20분은 걸리는 시간을 물을 때의 답이에요.", "reimburse", "(쓴 돈을) 돌려주다"],
  [A, wh("Why"), ["Why hasn't the new software been installed?", "새 소프트웨어가 왜 아직 설치되지 않았어요?"], [["The technician is out sick this week.", "기술자가 이번 주에 아파서 못 나왔어요."], ["It feels much softer now.", "이제 훨씬 부드러워요."], ["At the installation site.", "설치 현장에서요."]],
    "설치할 사람이 없다는 이유를 말했어요. softer와 installation은 비슷한 소리를 되풀이한 함정이에요.", "out sick", "아파서 결근한"],
  [A, OR, ["Would you rather review the résumés now or after lunch?", "이력서를 지금 검토할래요, 점심 뒤에 할래요?"], [["I've already gone through them.", "이미 다 살펴봤어요."], ["The lunch menu looks good.", "점심 메뉴가 좋아 보여요."], ["She has a lot of experience.", "그녀는 경험이 많아요."]],
    "둘 중 하나를 고르지 않고 이미 끝냈다고 답했어요. 선택 의문문의 어려운 문제에는 '둘 다 아님'이 정답으로 자주 나와요.", "go through", "살펴보다, 검토하다"],
  [A, TAG, ["Shouldn't we order more chairs for the seminar?", "세미나에 쓸 의자를 더 주문해야 하지 않나요?"], [["Only thirty people signed up.", "신청한 사람이 30명뿐이에요."], ["He's the chair of the committee.", "그는 위원회 의장이에요."], ["In alphabetical order.", "알파벳순으로요."]],
    "신청자가 적으니 더 주문하지 않아도 된다는 뜻이에요. chair(의장)와 order(순서)는 같은 소리의 다른 뜻을 이용한 함정이에요.", "sign up", "신청하다"],
  [A, TAG, ["The elevator was repaired last night, wasn't it?", "엘리베이터는 어젯밤에 고쳤죠?"], [["Someone's working on it right now.", "지금 고치는 중이에요."], ["A pair of safety gloves.", "안전 장갑 한 켤레요."], ["No, on the fifth floor.", "아니요, 5층에요."]],
    "지금 작업 중이라는 말은 아직 안 고쳐졌다는 뜻이에요. a pair는 repaired와 소리가 비슷한 함정이에요.", "work on", "~을 작업하다"],
  [A, SAY, ["The projector in this room isn't working.", "이 방 프로젝터가 작동하지 않아요."], [["Room 204 is free right now.", "204호가 지금 비어 있어요."], ["The project went smoothly.", "프로젝트는 순조로웠어요."], ["I work in marketing.", "저는 마케팅 부서에서 일해요."]],
    "다른 방이 비었다는 말로 방을 옮기자고 제안했어요. project와 work는 비슷한 소리를 되풀이한 함정이에요.", "free", "비어 있는"],
  [A, ASK, ["Can you look over my proposal before noon?", "정오 전에 제 제안서를 검토해 주실 수 있어요?"], [["I'm about to leave for a meeting.", "막 회의하러 나가려던 참이에요."], ["The room overlooks the river.", "그 방은 강이 내려다보여요."], ["I suppose it was his.", "그의 것이었던 것 같아요."]],
    "곧 나가야 한다는 말로 부탁을 돌려서 거절했어요. overlooks와 suppose는 look over, proposal과 소리가 비슷한 함정이에요.", "look over", "검토하다"],
  [A, wh("What"), ["What's the status of the Hanson account?", "핸슨 고객 건은 어떻게 되고 있어요?"], [["Let me check with Elena.", "엘레나에게 확인해 볼게요."], ["He's a certified accountant.", "그는 공인 회계사예요."], ["At the state bank.", "주립 은행에서요."]],
    "바로 답할 수 없을 때 '확인해 보겠다'는 말은 거의 모든 질문에 어울려요. accountant와 state는 account, status와 소리가 비슷해요.", "status", "진행 상황"],
];

export const LC2 = RAW2.map(([level, category, [question, question_ko], choices, explanation_ko, key_word, key_word_ko], i) => ({
  bank: `lc2-${i + 1}`, level, category, question, question_ko,
  choices: choices.map((c) => c[0]), choices_ko: choices.map((c) => c[1]), answer_index: 0, explanation_ko, key_word, key_word_ko,
}));

// ---------------------------------------------------------------------------
// Part 3 대화 · Part 4 담화: [수준, 상황, [[화자, 대본, 해석] …], [[유형, 질문, [정답, 오답 × 3], 해설, 핵심 어휘, 뜻] × 3]]
// ---------------------------------------------------------------------------
const MAIN = "주제/목적", DETAIL = "세부사항", INFER = "추론", NEXT = "다음 행동", MEAN = "의도 파악";
const RAW3 = [
  [B, "식당 - 예약 변경", [
    ["W", "Good afternoon, Bella Restaurant. How can I help you?", "안녕하세요, 벨라 식당입니다. 무엇을 도와드릴까요?"],
    ["M", "Hi, this is Paul Reed. I have a table for four tomorrow at six.", "안녕하세요, 폴 리드예요. 내일 6시에 네 명 자리를 예약했어요."],
    ["W", "Yes, Mr. Reed. I see it here.", "네, 리드 씨. 여기 있네요."],
    ["M", "Two more people are coming. Can we have a bigger table?", "두 명이 더 와요. 더 큰 자리로 할 수 있을까요?"],
    ["W", "We don't have a table for six at that time, but we have one at seven thirty.", "그 시간에는 여섯 명 자리가 없지만, 7시 30분에는 있어요."],
    ["M", "Seven thirty is fine. Thank you.", "7시 30분 괜찮아요. 감사합니다."],
    ["W", "Great. Could you give me your phone number, please?", "좋습니다. 전화번호를 알려 주시겠어요?"]], [
    [MAIN, "Why is the man calling?", ["To change a reservation", "To order some food", "To ask for directions", "To cancel a dinner"], "이미 예약한 자리를 더 큰 자리로 바꾸려고 전화했어요. 취소하는 것이 아니에요.", "reservation", "예약"],
    [DETAIL, "How many people will come to the restaurant?", ["Six", "Two", "Four", "Seven"], "원래 네 명이었는데 두 명이 더 와서 여섯 명이에요. 들린 숫자 하나만 고르면 틀리기 쉬워요.", "more", "더"],
    [NEXT, "What will the man probably do next?", ["Give his phone number", "Go to the restaurant", "Choose from a menu", "Call his friends"], "여자가 마지막에 전화번호를 알려 달라고 했으므로 번호를 말해 줄 거예요.", "phone number", "전화번호"]]],
  [B, "사무실 - 프린터 고장", [
    ["M", "Hi, Anna. Is the printer on this floor working?", "안녕, 애나. 이 층 프린터 돼요?"],
    ["W", "No, it stopped working this morning. Someone is coming to fix it at two.", "아니요, 오늘 아침에 멈췄어요. 2시에 고치러 사람이 와요."],
    ["M", "Oh, no. I need twenty copies of this report for my meeting at one.", "이런. 1시 회의에 이 보고서 20부가 필요한데요."],
    ["W", "You can use the printer on the second floor. It's next to the kitchen.", "2층 프린터를 쓰면 돼요. 주방 옆에 있어요."],
    ["M", "Good idea. Do I need a password?", "좋은 생각이네요. 비밀번호가 필요해요?"],
    ["W", "Yes. I'll write it down for you.", "네. 제가 적어 줄게요."]], [
    [MAIN, "What is the problem?", ["A machine is broken.", "A report is missing.", "A meeting was canceled.", "A room is locked."], "이 층의 프린터가 아침에 멈췄다고 했어요. machine은 printer를 바꿔 말한 거예요.", "fix", "고치다"],
    [DETAIL, "What time is the man's meeting?", ["At 1:00", "At 2:00", "At 12:00", "At 3:00"], "남자가 1시 회의라고 했어요. 2시는 프린터를 고치러 오는 시간이에요.", "copy", "한 부, 사본"],
    [NEXT, "What will the woman do for the man?", ["Write down a password", "Print his report", "Call a repair person", "Go to the kitchen"], "비밀번호가 필요하냐는 물음에 적어 주겠다고 했어요.", "write down", "적다"]]],
  [B, "가게 - 신발 교환", [
    ["M", "Hello. I bought these shoes yesterday, but they are too small.", "안녕하세요. 어제 이 신발을 샀는데 너무 작아요."],
    ["W", "I'm sorry to hear that. Do you have the receipt?", "죄송합니다. 영수증 있으세요?"],
    ["M", "Yes, here it is. I'd like the same shoes in a larger size.", "네, 여기요. 같은 신발로 더 큰 치수를 원해요."],
    ["W", "Let me see. We don't have black ones in your size, but we have brown ones.", "잠시만요. 손님 치수로 검은색은 없고 갈색은 있어요."],
    ["M", "I really want black. Will you get more?", "꼭 검은색이 좋은데요. 더 들어오나요?"],
    ["W", "Yes, on Friday. I can keep a pair for you.", "네, 금요일에요. 한 켤레 따로 빼 놓을게요."],
    ["M", "That would be great. I'll come back then.", "좋아요. 그때 다시 올게요."]], [
    [DETAIL, "What is wrong with the shoes?", ["They are the wrong size.", "They are the wrong color.", "They are damaged.", "They cost too much."], "너무 작다고 했으므로 치수가 맞지 않는 거예요. 색은 새로 고를 때 나온 이야기예요.", "receipt", "영수증"],
    [DETAIL, "What does the woman ask for?", ["A receipt", "A credit card", "A phone number", "A shopping bag"], "여자가 'Do you have the receipt?'라고 물었어요.", "ask for", "요청하다"],
    [INFER, "When will the man probably return to the store?", ["On Friday", "Tomorrow", "This afternoon", "On Monday"], "검은색 신발이 금요일에 들어온다고 했고, 남자가 그때 다시 오겠다고 했어요.", "come back", "다시 오다"]]],
  [I, "사무실 - 발표 준비", [
    ["W", "Kevin, have you finished the slides for Thursday's client presentation?", "케빈, 목요일 고객 발표 슬라이드 다 만들었어요?"],
    ["M", "Almost. I'm still waiting for the latest sales figures from accounting.", "거의요. 회계팀의 최신 매출 수치를 아직 기다리고 있어요."],
    ["W", "Oh, didn't you hear? The client asked to move the meeting up to Wednesday.", "아, 못 들었어요? 고객이 회의를 수요일로 앞당겨 달라고 했어요."],
    ["M", "Wednesday? That only gives me one more day.", "수요일이요? 그럼 하루밖에 안 남았네요."],
    ["W", "I know it's short notice. I could write the introduction if that would help.", "갑작스러운 거 알아요. 도움이 된다면 제가 도입부를 쓸 수 있어요."],
    ["M", "That would be a big help. In the meantime, I'll call accounting and ask them to hurry.", "큰 도움이 되겠어요. 그동안 저는 회계팀에 전화해서 서둘러 달라고 할게요."]], [
    [MAIN, "What are the speakers discussing?", ["Preparing for a meeting", "Hiring an accountant", "Reviewing a sales contract", "Planning a business trip"], "고객 발표 슬라이드와 앞당겨진 회의 날짜를 이야기하고 있어요. 회계팀은 자료를 받을 곳으로만 나와요.", "sales figures", "매출 수치"],
    [DETAIL, "What did the client request?", ["An earlier date", "A lower price", "A shorter presentation", "A different location"], "move the meeting up은 회의를 앞당긴다는 뜻이고, 목요일에서 수요일로 바뀌었어요.", "move up", "(일정을) 앞당기다"],
    [NEXT, "What does the woman offer to do?", ["Write part of a presentation", "Call the accounting department", "Contact the client", "Check some sales figures"], "여자가 도입부를 쓰겠다고 했어요. 회계팀에 전화하는 사람은 남자예요. 누가 하는지 주의해서 들으세요.", "introduction", "도입부"]]],
  [I, "아파트 - 수리 요청", [
    ["M", "Parkview Apartments, this is Luis speaking.", "파크뷰 아파트의 루이스입니다."],
    ["W", "Hi, I'm in apartment 5C. Water has been leaking from under my kitchen sink since last night.", "안녕하세요, 5C호예요. 어젯밤부터 부엌 싱크대 아래에서 물이 새요."],
    ["M", "I'm sorry about that. Have you turned off the water supply?", "죄송합니다. 물은 잠그셨나요?"],
    ["W", "Yes, but now I can't use the kitchen at all. Could someone come today?", "네, 그런데 이제 부엌을 전혀 못 써요. 오늘 누가 와 주실 수 있나요?"],
    ["M", "Our plumber is finishing a job in another building. He could be there around three.", "배관공이 다른 건물 작업을 마무리하는 중이에요. 3시쯤 갈 수 있어요."],
    ["W", "I have to leave for work at two, though.", "그런데 저는 2시에 출근해야 해요."],
    ["M", "That's all right. If you give us permission, he can use the office key.", "괜찮아요. 허락해 주시면 사무실 열쇠로 들어갈 수 있어요."],
    ["W", "Fine. I'll move everything out from under the sink before I go.", "좋아요. 나가기 전에 싱크대 밑 물건을 다 치워 놓을게요."]], [
    [MAIN, "Why is the woman calling?", ["To report a leak", "To rent an apartment", "To ask for a new key", "To complain about noise"], "싱크대 아래에서 물이 샌다고 알리는 전화예요. 열쇠는 수리공이 들어가는 방법으로만 나와요.", "leak", "새다; 누수"],
    [INFER, "What will most likely happen at three o'clock?", ["A repair person will visit.", "The woman will go to work.", "The water will be turned off.", "The office will close."], "배관공이 3시쯤 갈 수 있다고 했어요. 여자는 2시에 출근하고, 물은 이미 잠갔어요.", "plumber", "배관공"],
    [NEXT, "What does the woman say she will do before leaving?", ["Clear a space", "Leave a key at the office", "Clean the kitchen floor", "Call the plumber"], "싱크대 밑 물건을 모두 치워 놓겠다고 했어요. 열쇠는 사무실에 이미 있어요.", "permission", "허락"]]],
  [I, "공항 - 놓친 연결편", [
    ["W", "Excuse me. My flight from Denver landed late, and I missed my connection to Boston.", "실례합니다. 덴버발 비행기가 늦게 도착해서 보스턴행 연결편을 놓쳤어요."],
    ["M", "I can help you with that. May I see your passport and boarding pass?", "도와드리겠습니다. 여권과 탑승권을 보여 주시겠어요?"],
    ["W", "Here you are. Is there another flight tonight? I have an interview tomorrow morning.", "여기요. 오늘 밤에 다른 비행기가 있나요? 내일 아침에 면접이 있어요."],
    ["M", "The nine o'clock flight is full, but there are seats on the one at ten forty.", "9시 비행기는 만석이지만 10시 40분 비행기에는 자리가 있어요."],
    ["W", "I'll take it. Is there an extra charge?", "그걸로 할게요. 추가 요금이 있나요?"],
    ["M", "No, since the delay was our fault. I'll also give you a meal voucher.", "아니요, 저희 잘못으로 늦었으니까요. 식사권도 드리겠습니다."],
    ["W", "Thank you. What about my suitcase?", "감사합니다. 제 여행 가방은요?"],
    ["M", "It will be sent to Boston on the same plane.", "같은 비행기로 보스턴에 보내 드립니다."]], [
    [INFER, "Who most likely is the man?", ["An airline employee", "A travel writer", "A job interviewer", "A restaurant manager"], "탑승권을 확인하고 다른 비행기 자리를 찾아 주므로 항공사 직원이에요. 면접은 여자의 내일 일정이에요.", "boarding pass", "탑승권"],
    [DETAIL, "Why must the woman reach Boston by tomorrow morning?", ["She has an interview.", "She is starting a vacation.", "She is giving a speech.", "She has to pick up a suitcase."], "'I have an interview tomorrow morning'이라고 했어요.", "connection", "연결편"],
    [DETAIL, "What will the woman receive?", ["A free meal", "A seat upgrade", "A new suitcase", "A hotel room"], "meal voucher(식사권)를 준다고 했어요. 항공사 잘못으로 늦었기 때문이에요.", "voucher", "이용권, 쿠폰"]]],
  [A, "사무실 - 납품업체 변경 논의", [
    ["W", "Have you had a chance to look at the quote from Delmar Packaging?", "델마 패키징 견적서 볼 시간 있었어요?"],
    ["M", "I have. Their prices are twelve percent lower than what we're paying now.", "봤어요. 지금 내는 것보다 12퍼센트 싸더라고요."],
    ["W", "It's tempting, but I called two of their customers, and both mentioned late deliveries.", "솔깃하긴 한데, 그쪽 고객 두 곳에 전화했더니 둘 다 배송이 늦는다고 했어요."],
    ["M", "Hmm. With the holiday season coming up, that's not a risk I'd want to take.", "음. 연휴 시즌이 다가오는데 감수하고 싶은 위험은 아니네요."],
    ["W", "Neither would I. But we could use the quote when we renew with our current supplier.", "저도요. 하지만 지금 업체와 재계약할 때 이 견적을 쓸 수 있어요."],
    ["M", "You mean, ask them to match it? They might at least meet us halfway.", "가격을 맞춰 달라고 하자는 거죠? 적어도 절반쯤은 맞춰 줄지도 모르겠네요."],
    ["W", "Exactly. I'll set up a call with them for early next week.", "바로 그거예요. 다음 주 초에 통화 일정을 잡을게요."]], [
    [DETAIL, "What concern does the woman raise about Delmar Packaging?", ["Its deliveries are not reliable.", "Its prices have gone up.", "Its products are poorly made.", "Its staff are hard to contact."], "고객 두 곳이 배송이 늦는다고 말했다고 했어요. 가격은 오히려 지금보다 낮아요.", "reliable", "믿을 만한"],
    [MEAN, `What does the woman imply when she says, "Neither would I"?`, ["She agrees that they should not change suppliers now.", "She has not read the quote either.", "She does not want to work during the holidays.", "She thinks the prices are still too high."], "남자가 연휴를 앞두고 그 위험은 감수하고 싶지 않다고 한 말에 동의한 거예요. 즉 지금 업체를 바꾸지 말자는 뜻이에요.", "take a risk", "위험을 감수하다"],
    [INFER, "What do the speakers plan to do?", ["Negotiate with their current supplier", "Visit Delmar Packaging next week", "Order supplies before the holidays", "Look for a third company"], "델마의 견적을 근거로 지금 업체에 가격을 낮춰 달라고 할 계획이에요. 다음 주에 하는 것은 방문이 아니라 통화예요.", "match", "(가격을) 맞추다"]]],
  [A, "회사 - 신입 직원 교육 (세 사람)", [
    ["M", "Thanks for joining me, both of you. I'd like your thoughts on training the new hires.", "두 분 다 와 주셔서 감사해요. 신입 교육에 대한 의견을 듣고 싶어요."],
    ["W", "Last year we put everything into one week. People told me they'd forgotten half of it a month later.", "작년에는 일주일에 다 몰아넣었어요. 한 달 뒤에는 절반을 잊어버렸다고들 하더라고요."],
    ["W2", "I heard the same thing. What if we spread the sessions over two months?", "저도 같은 말을 들었어요. 교육을 두 달에 나눠서 하면 어떨까요?"],
    ["M", "That could work, but the managers may not like losing their staff every Friday.", "괜찮을 것 같은데, 매니저들이 금요일마다 직원을 빼는 걸 싫어할 수도 있어요."],
    ["W", "We could record the basic lessons. Then only the practical ones would need to be in person.", "기초 수업은 녹화하면 돼요. 그러면 실습만 직접 모여서 하면 되죠."],
    ["M", "I like that. Mina, you made the videos for our safety course, didn't you?", "좋네요. 미나, 안전 교육 영상을 만들었죠?"],
    ["W2", "I did, and I still have the equipment. I can draft a schedule by Monday.", "네, 장비도 아직 갖고 있어요. 월요일까지 일정 초안을 만들 수 있어요."]], [
    [DETAIL, "What was the problem with last year's training?", ["Too much was taught at once.", "It cost more than expected.", "Few employees attended it.", "The videos were out of date."], "일주일에 모두 몰아넣어서 절반을 잊어버렸다고 했어요. 비용이나 참석자 수는 말하지 않았어요.", "new hire", "신입 직원"],
    [DETAIL, "What is the man concerned about?", ["The reaction of managers", "The quality of a recording", "The safety of new employees", "The size of a classroom"], "매니저들이 금요일마다 직원을 빼는 것을 싫어할 수 있다고 걱정했어요.", "in person", "직접 (만나서)"],
    [INFER, "What is suggested about Mina?", ["She has experience making videos.", "She was hired last year.", "She manages the safety department.", "She will be away on Monday."], "안전 교육 영상을 만들었고 장비도 있다고 했으므로 영상을 만든 경험이 있어요. 월요일은 일정 초안의 기한이에요.", "draft", "초안을 만들다"]]],
  [A, "행사장 - 장소 답사", [
    ["M", "So this is the main ballroom. It holds up to three hundred guests.", "여기가 대연회장입니다. 최대 300명까지 들어갑니다."],
    ["W", "It's beautiful, but we're only expecting about a hundred and twenty for the awards dinner.", "아름답네요. 그런데 시상식 만찬에는 120명쯤만 올 거예요."],
    ["M", "In that case, you might prefer the Garden Room. It opens onto the terrace.", "그렇다면 가든 룸이 더 나을 수도 있겠네요. 테라스로 바로 이어져요."],
    ["W", "Does it have a stage? We'll be presenting awards to eight employees.", "무대가 있나요? 직원 여덟 명에게 상을 줄 거예요."],
    ["M", "There isn't a permanent one, but we can put up a platform at no extra cost.", "고정 무대는 없지만 추가 비용 없이 단을 설치해 드릴 수 있어요."],
    ["W", "Good. And is October ninth still open?", "좋아요. 10월 9일은 아직 비어 있나요?"],
    ["M", "It was as of this morning. I'd put down a deposit soon, though. Autumn weekends go quickly.", "오늘 아침까지는요. 그래도 계약금을 빨리 거시는 게 좋아요. 가을 주말은 금방 차거든요."],
    ["W", "Let me see the Garden Room first, and then I'll call my director.", "먼저 가든 룸을 보고, 그다음에 이사님께 전화할게요."]], [
    [DETAIL, "What kind of event is the woman planning?", ["An awards ceremony", "A wedding reception", "A retirement party", "A garden tour"], "awards dinner라고 했고 직원 여덟 명에게 상을 준다고 했어요. Garden은 방 이름이에요.", "present an award", "상을 수여하다"],
    [INFER, "Why does the man recommend the Garden Room?", ["It is better suited to the size of the group.", "It is less expensive than the ballroom.", "It has a permanent stage.", "It is the only room available in October."], "120명만 온다는 말에 In that case라며 권했으므로 인원에 맞는 크기라서예요. 고정 무대는 없고 가격 비교는 나오지 않아요.", "suited to", "~에 알맞은"],
    [MEAN, `What does the man mean when he says, "Autumn weekends go quickly"?`, ["The date may be booked by someone else.", "The event should be kept short.", "The weather may change suddenly.", "The deposit will increase soon."], "계약금을 빨리 걸라고 권한 뒤에 한 말이므로, 가을 주말은 예약이 금방 찬다는 뜻이에요.", "deposit", "계약금, 보증금"]]],
];

const RAW4 = [
  [B, "가게 안내 방송 - 할인 행사", "W", [
    ["Good morning, shoppers, and welcome to Fresh Farm Market.", "고객 여러분, 안녕하세요. 프레시 팜 마켓에 오신 것을 환영합니다."],
    ["Today only, all fruit is half price.", "오늘 하루만 모든 과일이 반값입니다."],
    ["You can find apples, oranges, and bananas near the front door.", "사과, 오렌지, 바나나는 정문 근처에 있습니다."],
    ["Also, please try our new bread. Free samples are at the bakery counter.", "새로 나온 빵도 맛보세요. 빵 코너에 무료 시식이 있습니다."],
    ["Our store will close early today, at six o'clock. Thank you for shopping with us.", "오늘은 6시에 일찍 문을 닫습니다. 이용해 주셔서 감사합니다."]], [
    [INFER, "Where is this announcement being made?", ["At a supermarket", "At a restaurant", "At a farm", "At a train station"], "shoppers(쇼핑객)를 부르고 과일과 빵을 파는 곳이므로 슈퍼마켓이에요. Farm은 가게 이름에 들어간 말이에요.", "announcement", "안내 방송"],
    [DETAIL, "What is half price today?", ["Fruit", "Bread", "Vegetables", "Drinks"], "'all fruit is half price'라고 했어요. 빵은 무료로 맛볼 수 있을 뿐 할인한다는 말은 없어요.", "half price", "반값"],
    [DETAIL, "What is different about the store today?", ["It will close earlier.", "It has moved.", "It will open at six.", "It is giving away bags."], "오늘은 6시에 일찍 닫는다고 했어요. 6시는 여는 시간이 아니에요.", "early", "일찍"]]],
  [B, "음성 메시지 - 병원 예약", "W", [
    ["Hello, this message is for Mr. James Cole.", "안녕하세요, 제임스 콜 씨께 남기는 메시지입니다."],
    ["This is Susan from Dr. Lee's dental office.", "이 선생님 치과의 수전입니다."],
    ["You have an appointment on Tuesday at ten, but the doctor will be away that day.", "화요일 10시에 예약하셨는데, 그날 선생님이 안 계십니다."],
    ["Can you come on Wednesday at the same time?", "수요일 같은 시간에 오실 수 있나요?"],
    ["Please call me back at 555-0129. We are open until five. Thank you.", "555-0129로 전화해 주세요. 저희는 5시까지 엽니다. 감사합니다."]], [
    [INFER, "Where does the speaker work?", ["At a dentist's office", "At a hotel", "At a bank", "At a school"], "'Dr. Lee's dental office'라고 소개했으므로 치과예요.", "dental", "치과의"],
    [DETAIL, "Why must the appointment be changed?", ["The doctor will not be there.", "The patient is sick.", "The office is moving.", "The phone is not working."], "그날 의사가 자리에 없을 거라고(will be away) 했어요.", "appointment", "예약, 약속"],
    [DETAIL, "What time does the speaker suggest for Wednesday?", ["10:00", "5:00", "9:00", "12:00"], "수요일 '같은 시간'이라고 했고 원래 예약이 10시였어요. 5시는 문을 닫는 시간이에요.", "the same time", "같은 시간"]]],
  [B, "버스 관광 안내", "M", [
    ["Welcome to the City Bus Tour. My name is Ben, and I'm your guide.", "시티 버스 투어에 오신 것을 환영합니다. 저는 가이드 벤입니다."],
    ["First, we will visit the old market. You will have one hour to walk around.", "먼저 오래된 시장에 갑니다. 한 시간 동안 둘러보실 수 있어요."],
    ["After that, we will have lunch at a restaurant by the river.", "그다음 강가 식당에서 점심을 먹습니다."],
    ["In the afternoon, we will go to the art museum. You can't take pictures there.", "오후에는 미술관에 갑니다. 거기서는 사진을 찍을 수 없습니다."],
    ["It's cold today, so please keep your coat with you.", "오늘은 추우니 외투를 꼭 챙기세요."]], [
    [INFER, "Who is the speaker?", ["A tour guide", "A bus driver", "A cook", "An artist"], "'I'm your guide'라고 했어요. 버스 관광이지만 운전기사라는 말은 없어요.", "guide", "안내원"],
    [DETAIL, "Where will the group go first?", ["To a market", "To a museum", "To a restaurant", "To a river"], "First 뒤에 오래된 시장에 간다고 했어요. 식당과 미술관은 그 뒤에 가요.", "walk around", "둘러보다"],
    [DETAIL, "What are listeners told not to do at the museum?", ["Take photographs", "Wear a coat", "Eat lunch", "Walk around"], "미술관에서는 사진을 찍을 수 없다고 했어요. take pictures를 take photographs로 바꿔 말했어요.", "take a picture", "사진을 찍다"]]],
  [I, "라디오 광고 - 체육관", "M", [
    ["Are you looking for a gym that fits your busy schedule?", "바쁜 일정에 맞는 체육관을 찾으세요?"],
    ["At Peak Fitness, our doors are open twenty-four hours a day, seven days a week.", "피크 피트니스는 하루 24시간, 일주일 내내 열려 있습니다."],
    ["We've just added a swimming pool at our Main Street location, and every member can use it for free.", "메인 스트리트 지점에 수영장이 새로 생겼고, 회원은 누구나 무료로 쓸 수 있습니다."],
    ["Not sure if we're right for you? Come in for a free one-week trial.", "맞을지 잘 모르시겠다고요? 일주일 무료 체험을 해 보세요."],
    ["Sign up before the end of March, and we'll take thirty dollars off your first month.", "3월 말 전에 가입하시면 첫 달 요금에서 30달러를 깎아 드립니다."],
    ["Visit our Web site to find the location nearest you.", "가장 가까운 지점은 웹사이트에서 찾아보세요."]], [
    [MAIN, "What is being advertised?", ["A fitness center", "A swimming competition", "A sportswear store", "A scheduling app"], "gym, Peak Fitness, member라는 말에서 체육관 광고임을 알 수 있어요. 수영장은 새로 생긴 시설이에요.", "gym", "체육관"],
    [DETAIL, "What has the business recently done?", ["Opened a new facility", "Raised its membership fee", "Hired more trainers", "Changed its opening hours"], "'We've just added a swimming pool'이라고 했어요. 수영장을 facility(시설)로 바꿔 말했어요.", "facility", "시설"],
    [DETAIL, "How can listeners receive a discount?", ["By joining before April", "By visiting a Web site", "By bringing a friend", "By completing a trial"], "3월이 끝나기 전에 가입하면 30달러를 깎아 준다고 했어요. 웹사이트는 가까운 지점을 찾는 방법이에요.", "sign up", "가입하다"]]],
  [I, "회의 - 사무실 이전 안내", "W", [
    ["Before we finish, I have some news about our move to the new office.", "마치기 전에 새 사무실 이전에 대한 소식이 있어요."],
    ["The construction is ahead of schedule, so we'll be moving on May 2 instead of May 16.", "공사가 예정보다 빨리 진행되어서 5월 16일이 아니라 5월 2일에 옮깁니다."],
    ["Boxes will be delivered to each department this Thursday.", "이번 주 목요일에 부서마다 상자가 배달될 거예요."],
    ["Please pack your own desk, and write your name and new room number on every box.", "각자 책상을 싸고, 상자마다 이름과 새 방 번호를 적어 주세요."],
    ["Don't pack your computer. The IT team will take care of those.", "컴퓨터는 싸지 마세요. IT팀이 맡을 거예요."],
    ["If you'd like to see the new building first, Marco is giving a tour on Friday at noon.", "새 건물을 먼저 보고 싶으면 금요일 정오에 마르코가 안내합니다."]], [
    [DETAIL, "Why has the moving date been changed?", ["Some work is progressing quickly.", "Some boxes were not delivered.", "A department has grown.", "A building is too expensive."], "공사가 ahead of schedule(예정보다 빨리)이라서 날짜가 앞당겨졌어요.", "ahead of schedule", "예정보다 빨리"],
    [DETAIL, "What are employees asked to do?", ["Label their boxes", "Pack their computers", "Meet with the IT team", "Order new desks"], "상자마다 이름과 새 방 번호를 적으라고 했어요. 컴퓨터는 싸지 말라고 했으니 주의하세요.", "label", "이름표를 붙이다"],
    [NEXT, "What will happen on Friday?", ["A tour will be given.", "Boxes will arrive.", "The office will move.", "Marco will start a new job."], "금요일 정오에 마르코가 새 건물을 안내해요. 상자가 오는 날은 목요일이에요.", "tour", "견학, 안내"]]],
  [I, "공항 안내 방송 - 탑승구 변경", "W", [
    ["Attention, passengers on Pacific Air flight 482 to Vancouver.", "밴쿠버행 퍼시픽 에어 482편 승객께 알려 드립니다."],
    ["Your departure gate has been changed from gate 12 to gate 30.", "탑승구가 12번에서 30번으로 바뀌었습니다."],
    ["Because gate 30 is in the other terminal, please allow at least fifteen minutes to get there.", "30번 탑승구는 다른 터미널에 있으니 이동에 최소 15분을 잡아 주세요."],
    ["A shuttle bus leaves every five minutes from the exit next to the bookstore.", "서점 옆 출구에서 5분마다 셔틀버스가 떠납니다."],
    ["Boarding will begin at 3:20, as planned, and the flight is still expected to leave on time.", "탑승은 예정대로 3시 20분에 시작하며, 비행기도 제시간에 출발할 예정입니다."],
    ["We're sorry for the inconvenience.", "불편을 드려 죄송합니다."]], [
    [MAIN, "What is the purpose of the announcement?", ["To report a gate change", "To announce a flight delay", "To describe a new bookstore", "To ask for volunteers"], "탑승구가 12번에서 30번으로 바뀌었다는 안내예요. 비행기는 제시간에 떠난다고 했으므로 지연 안내가 아니에요.", "departure gate", "탑승구"],
    [DETAIL, "How are listeners advised to reach the other terminal?", ["By shuttle bus", "By train", "By taxi", "By moving walkway"], "서점 옆 출구에서 셔틀버스가 5분마다 떠난다고 했어요.", "terminal", "터미널"],
    [DETAIL, "What is said about the flight?", ["It is expected to leave on time.", "It has been overbooked.", "It will board at gate 12.", "It is arriving from Vancouver."], "탑승 시간과 출발 모두 예정대로라고 했어요. 밴쿠버는 출발지가 아니라 목적지예요.", "on time", "제시간에"]]],
  [A, "회의 - 고객 설문 결과", "M", [
    ["Let's turn to the results of last month's customer survey.", "지난달 고객 설문 결과로 넘어가겠습니다."],
    ["Overall satisfaction is up, and shoppers were especially positive about our redesigned app.", "전반적인 만족도는 올랐고, 고객들은 특히 새로 디자인한 앱을 좋게 평가했습니다."],
    ["The one area where we slipped was returns. Many people said the process takes too long.", "떨어진 부분은 반품이었습니다. 절차가 너무 오래 걸린다는 답이 많았어요."],
    ["Now, some of you may be thinking that we need more staff at the service desk.", "서비스 데스크에 직원이 더 필요하다고 생각하는 분도 있을 거예요."],
    ["But look at the chart on page four. Most of the waiting happens after an item reaches our warehouse.", "하지만 4쪽 표를 보세요. 기다리는 시간의 대부분은 물건이 창고에 도착한 뒤에 생깁니다."],
    ["So I've asked Dana, who runs the warehouse, to walk us through how returns are handled there.", "그래서 창고를 운영하는 데이나에게 그곳의 반품 처리 과정을 설명해 달라고 부탁했습니다."]], [
    [DETAIL, "What did customers complain about?", ["Slow returns", "A confusing app", "Rude employees", "High prices"], "반품 절차가 너무 오래 걸린다는 답이 많았어요. 앱은 오히려 좋은 평가를 받았어요.", "satisfaction", "만족(도)"],
    [MEAN, `Why does the speaker say, "But look at the chart on page four"?`, ["To correct a possible assumption", "To praise the work of a designer", "To point out a printing error", "To show that sales have increased"], "직원이 더 필요하다고 생각할 수 있지만 실제 원인은 창고에 있다는 것을 표로 보여 주려는 말이에요.", "assumption", "추측, 가정"],
    [NEXT, "What will most likely happen next?", ["A colleague will explain a process.", "The listeners will fill out a survey.", "New staff will be introduced.", "The group will visit a warehouse."], "창고 책임자 데이나에게 처리 과정을 설명해 달라고 했으므로(walk us through) 데이나가 말할 차례예요. 직접 창고에 가는 것은 아니에요.", "walk A through B", "A에게 B를 차근차근 설명하다"]]],
  [A, "음성 메시지 - 인테리어 공사", "M", [
    ["Hi, Ms. Ferraro, it's Colin from Northgate Interiors, calling about your restaurant.", "페라로 씨, 노스게이트 인테리어의 콜린입니다. 식당 건으로 전화드려요."],
    ["The floor tiles you picked have been discontinued, I'm afraid.", "고르신 바닥 타일이 아쉽게도 단종됐습니다."],
    ["I did find something very close to them in color, and it's actually a bit more durable.", "색이 아주 비슷한 제품을 찾았는데, 사실 조금 더 튼튼해요."],
    ["It does cost slightly more, but I can absorb the difference, since I should have checked earlier.", "가격이 조금 더 비싸지만, 제가 미리 확인했어야 했으니 차액은 제가 부담하겠습니다."],
    ["I've left a sample with your assistant manager.", "견본은 부매니저께 맡겨 두었습니다."],
    ["We'd need to place the order by Wednesday to finish before your reopening, so let me know what you think.", "재개장 전에 끝내려면 수요일까지 주문해야 하니 의견 부탁드립니다."]], [
    [MAIN, "What problem does the speaker mention?", ["A product is no longer made.", "A tile was damaged in delivery.", "A restaurant failed an inspection.", "A worker is unavailable."], "discontinued는 '생산이 중단된'이라는 뜻이라 no longer made와 같아요.", "discontinued", "단종된"],
    [DETAIL, "What does the speaker offer to do?", ["Cover an additional cost", "Repair the old floor", "Extend a deadline", "Send another designer"], "absorb the difference는 차액을 자기가 부담하겠다는 뜻이에요.", "absorb", "(비용을) 부담하다"],
    [INFER, "What does the speaker want Ms. Ferraro to do by Wednesday?", ["Approve a replacement", "Reopen her restaurant", "Return a sample", "Hire an assistant manager"], "수요일까지 주문해야 하니 의견을 달라고 했으므로, 대신 쓸 타일을 승인해 달라는 뜻이에요.", "replacement", "대체품"]]],
  [A, "라디오 뉴스 - 지역 교통", "W", [
    ["In local news, the city council voted last night to extend the Green Line to the university.", "지역 소식입니다. 시의회가 어젯밤 그린 라인을 대학교까지 연장하기로 의결했습니다."],
    ["The project had been on hold for three years because of a disagreement over funding.", "이 사업은 예산을 둘러싼 의견 차이로 3년 동안 멈춰 있었습니다."],
    ["That changed when the state agreed to pay forty percent of the cost.", "주 정부가 비용의 40퍼센트를 내기로 하면서 상황이 바뀌었습니다."],
    ["Business owners along the route remain divided. Some expect more customers, while others fear the noise of construction.", "노선 주변 상인들의 의견은 여전히 갈립니다. 손님이 늘 것으로 기대하는 사람도 있고, 공사 소음을 걱정하는 사람도 있습니다."],
    ["A public meeting will be held at the central library next Tuesday, where residents can view the plans.", "다음 주 화요일 중앙 도서관에서 주민이 계획을 볼 수 있는 공개 회의가 열립니다."],
    ["Stay tuned. Tom Riley is up next with the weekend weather.", "채널 고정하세요. 이어서 톰 라일리가 주말 날씨를 전해 드립니다."]], [
    [MAIN, "What is the news report mainly about?", ["The expansion of a train line", "The opening of a university", "The election of a city council", "The repair of a library"], "Green Line을 대학교까지 연장하기로 했다는 소식이에요. extend를 expansion으로 바꿔 말했어요.", "extend", "연장하다"],
    [DETAIL, "What allowed the project to move forward?", ["Financial support from the state", "A petition from business owners", "A change in the route", "The hiring of a new builder"], "주 정부가 비용의 40퍼센트를 내기로 하면서 바뀌었다고 했어요.", "funding", "자금 (지원)"],
    [NEXT, "What will listeners hear next?", ["A weather report", "An interview with a resident", "A traffic update", "A library announcement"], "톰 라일리가 이어서 주말 날씨를 전한다고 했어요. 공개 회의는 다음 주 화요일이에요.", "stay tuned", "채널을 고정하다"]]],
];

const questions = (qs) => qs.map(([category, question, choices, explanation_ko, key_word, key_word_ko]) =>
  ({ question, category, choices, answer_index: 0, explanation_ko, key_word, key_word_ko }));
const talk = (bank, level, setting_ko, lines, qs) => ({
  bank, level, setting_ko, lines: lines.map(([speaker, text]) => ({ speaker, text })),
  script_ko: lines.map(([speaker, , ko]) => `${speaker}: ${ko}`).join("\n"), questions: questions(qs),
});

export const LC3 = RAW3.map(([level, setting, lines, qs], i) => talk(`lc3-${i + 1}`, level, setting, lines, qs));
export const LC4 = RAW4.map(([level, setting, who, lines, qs], i) => talk(`lc4-${i + 1}`, level, setting, lines.map((l) => [who, ...l]), qs));
