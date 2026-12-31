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
    ["A tricycle is being loaded onto a truck.", "세발자전거가 트럭에 실리고 있다."], ["Some bricks are being stacked on the curb.", "벽돌이 도로 턱에 쌓이고 있다."]],
    "세발자전거가 콘크리트 기둥에 사슬로 묶여 있고 타는 사람은 없어요. 트럭에 싣고 있는 사람도 보이지 않아요.", "chain", "사슬로 묶다"],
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
  [B, 319, "청재킷을 입은 사람이 두 손으로 카메라를 들고 있는 장면", ACT, [
    ["A person is holding a camera.", "한 사람이 카메라를 들고 있다."], ["A person is putting on a jacket.", "한 사람이 재킷을 입는 중이다."],
    ["A person is hanging a picture on a wall.", "한 사람이 벽에 그림을 걸고 있다."], ["A person is opening a suitcase.", "한 사람이 여행 가방을 열고 있다."]],
    "두 손으로 카메라를 잡고 있어요. 재킷은 이미 입고 있으므로 지금 입는 동작을 뜻하는 putting on은 맞지 않아요.", "put on", "입다(동작)"],
  [B, 366, "책상 위에 키보드와 머그잔이 있고 한 손이 마우스를 잡고 있는 장면", VIEW, [
    ["There is a cup next to a keyboard.", "키보드 옆에 컵이 있다."], ["A cup is being washed in a sink.", "컵이 싱크대에서 씻기고 있다."],
    ["Some papers are piled on a keyboard.", "서류가 키보드 위에 쌓여 있다."], ["A keyboard is being put in a box.", "키보드가 상자에 담기고 있다."]],
    "키보드 바로 뒤쪽에 머그잔이 놓여 있어요. 싱크대, 서류, 상자는 사진에 보이지 않아요.", "next to", "~ 옆에"],
  [B, 376, "높은 건물 사이 도로에 노란 택시들이 서 있는 장면", STATE, [
    ["There are some taxis on a city street.", "도시의 거리에 택시들이 있다."], ["A driver is washing the window of a taxi.", "운전사가 택시 창문을 닦고 있다."],
    ["Some people are getting out of a taxi.", "사람들이 택시에서 내리고 있다."], ["A road is covered with snow.", "도로가 눈으로 덮여 있다."]],
    "높은 건물 사이 도로에 노란 택시가 보여요. 차에서 내리거나 차를 닦는 사람은 없고, 도로에 눈도 없어요.", "get out of", "~에서 내리다"],
  [B, 349, "한 남자가 물가의 낮은 벽에 앉아 멀리 도시를 바라보는 장면", ACT, [
    ["A man is sitting by the water.", "남자가 물가에 앉아 있다."], ["A man is fishing from a boat.", "남자가 배에서 낚시하고 있다."],
    ["A man is jumping into the water.", "남자가 물에 뛰어들고 있다."], ["A man is tying his shoes.", "남자가 신발 끈을 묶고 있다."]],
    "남자가 물가 벽 위에 앉아 고개를 돌려 먼 곳을 보고 있어요. 배는 보이지 않고, 손은 신발이 아니라 바닥을 짚고 있어요.", "by the water", "물가에"],
  [B, 389, "한 사람이 노란 줄이 있는 계단을 올라가는 다리 모습", ACT, [
    ["A person is walking up some stairs.", "한 사람이 계단을 올라가고 있다."], ["A person is sweeping some stairs.", "한 사람이 계단을 쓸고 있다."],
    ["A person is sitting on some stairs.", "한 사람이 계단에 앉아 있다."], ["A person is taking off a shoe.", "한 사람이 신발 한 짝을 벗고 있다."]],
    "한 발은 계단을 딛고 다른 발은 들려 있어, 계단을 올라가는 모습이에요. 신발은 두 발에 모두 신고 있어요.", "walk up", "걸어 올라가다"],
  [I, 342, "배낭을 멘 사람과 스쿠터를 탄 사람들이 복잡한 거리에 있는 뒷모습", ACT, [
    ["One of the people is wearing a backpack.", "한 사람이 배낭을 메고 있다."], ["Some passengers are getting on a bus.", "승객들이 버스에 타고 있다."],
    ["They are taking off their helmets.", "그들은 헬멧을 벗고 있다."], ["A scooter is being lifted onto a truck.", "스쿠터가 트럭에 실리고 있다."]],
    "가운데 사람이 밝은색 배낭을 메고 있어요. 멀리 버스가 보이지만 타는 사람은 보이지 않고, 헬멧은 쓴 채로 있어요.", "backpack", "배낭"],
  [I, 364, "공항에 선 비행기 앞에 빨간 견인차가 붙어 있는 장면", STATE, [
    ["A vehicle is positioned in front of an airplane.", "차량 한 대가 비행기 앞에 자리하고 있다."], ["An airplane is taking off from a runway.", "비행기가 활주로에서 이륙하고 있다."],
    ["Some passengers are walking down the steps of an airplane.", "승객들이 비행기 계단을 내려오고 있다."], ["Some suitcases are being loaded onto a cart.", "여행 가방들이 수레에 실리고 있다."]],
    "비행기 바로 앞에 빨간 차량이 있어요. 비행기는 땅에 서 있고, 승객이나 여행 가방은 보이지 않아요.", "position", "(위치에) 두다"],
  [I, 378, "세 사람이 전망대의 큰 창가에 서 있고 창밖으로 도시가 보이는 장면", ACT, [
    ["Some people are standing near the windows.", "사람들이 창문 가까이에 서 있다."], ["Some people are wiping the windows with cloths.", "사람들이 천으로 창문을 닦고 있다."],
    ["The windows are covered with curtains.", "창문이 커튼으로 가려져 있다."], ["Some chairs are lined up along the windows.", "의자들이 창문을 따라 줄지어 있다."]],
    "세 사람이 큰 창가에 서 있어요. 창밖 도시가 그대로 보이므로 커튼은 없고, 의자도 보이지 않아요.", "line up", "줄지어 놓다"],
  [I, 409, "한 남자가 자전거를 타고 오래된 건물 앞을 지나가는 장면", ACT, [
    ["A man is riding a bicycle past a building.", "남자가 자전거를 타고 건물 앞을 지나고 있다."], ["A man is resting on a bench in front of a building.", "남자가 건물 앞 벤치에서 쉬고 있다."],
    ["A man is locking a bicycle to a pole.", "남자가 자전거를 기둥에 잠그고 있다."], ["Some windows are being replaced.", "창문이 교체되고 있다."]],
    "남자가 자전거를 타고 지나가고 있어요. 벤치와 기둥도 보이지만, 벤치는 비어 있고 기둥에 묶인 자전거는 없어요.", "past", "~을 지나서"],
  [I, 367, "풀밭에서 한 사람이 전자책 단말기를 손에 든 장면", ACT, [
    ["A person is holding an electronic device.", "한 사람이 전자 기기를 들고 있다."], ["A person is turning the pages of a magazine.", "한 사람이 잡지를 넘기고 있다."],
    ["Some books have been stacked on the grass.", "책들이 풀밭에 쌓여 있다."], ["A cord is being plugged into a device.", "전선이 기기에 꽂히고 있다."]],
    "손에 든 것은 글이 화면에 나오는 전자책 단말기예요. 종이책이나 잡지는 없고, 연결된 전선도 보이지 않아요.", "device", "기기, 장치"],
  [A, 42, "카페의 긴 나무 탁자 위에 커피잔 두 개와 휴대 전화가 놓인 장면", STATE, [
    ["Some cups have been left on a table.", "컵 몇 개가 탁자 위에 놓여 있다."], ["Some coffee is being poured into a cup.", "커피가 컵에 따라지고 있다."],
    ["Some chairs have been stacked in a corner.", "의자들이 구석에 쌓여 있다."], ["A painting is being taken down from a wall.", "그림이 벽에서 내려지고 있다."]],
    "앞쪽 탁자에 컵 두 개가 놓여 있어요. have been left는 놓인 상태를, is being poured는 지금 따르는 중을 뜻해요. 의자는 탁자를 따라 놓여 있고 그림은 벽에 걸려 있어요.", "be left", "(놓인 채) 남아 있다"],
  [A, 201, "나무 탁자 위 닫힌 노트북에 안경이 놓여 있고 옆에 마우스가 있는 장면", STATE, [
    ["A pair of glasses has been placed on a laptop.", "안경이 노트북 위에 놓여 있다."], ["A laptop has been left open on a table.", "노트북이 탁자 위에 열린 채 놓여 있다."],
    ["Someone is trying on a pair of glasses in a shop.", "누군가 가게에서 안경을 써 보고 있다."], ["A mouse has been put away in a drawer.", "마우스가 서랍에 치워져 있다."]],
    "안경이 닫힌 노트북 위에 놓여 있어요. 노트북은 열려 있지 않고, 마우스는 서랍이 아니라 탁자 위에 있어요.", "a pair of glasses", "안경 한 개"],
  [A, 395, "천장에 등이 달린 카페에서 손님들이 계산대 주위에 서 있는 장면", STATE, [
    ["Some light fixtures are hanging from the ceiling.", "조명 기구들이 천장에 매달려 있다."], ["A ceiling fan is being installed by a worker.", "인부가 천장 선풍기를 설치하고 있다."],
    ["Some signs are being removed from the wall.", "안내판들이 벽에서 떼어지고 있다."], ["The café is empty of customers.", "카페에 손님이 한 명도 없다."]],
    "등 여러 개가 천장에 매달려 있어요. 천장 선풍기는 이미 달려서 돌고 있고, 메뉴판도 벽에 그대로 걸려 있어요. 손님은 많이 보여요.", "light fixture", "조명 기구"],
  [A, 419, "돌이 깔린 거리의 선로 위에 노란 전차 두 대가 있는 장면", VIEW, [
    ["Some rails run along a paved street.", "선로가 포장된 거리를 따라 나 있다."], ["A bridge extends over some streetcars.", "다리가 전차들 위로 뻗어 있다."],
    ["Some streetcars are being painted.", "전차들이 칠해지고 있다."], ["Some trees are being trimmed along a road.", "길가의 나무들이 다듬어지고 있다."]],
    "돌로 포장된 길을 따라 선로가 이어져 있어요. 이때 run은 '달리다'가 아니라 '길게 이어지다'라는 뜻이에요. 전차 위로는 다리가 아니라 전선이 지나가요.", "run along", "~을 따라 이어지다"],
  [A, 58, "흐린 하늘 아래 바위로 둘러싸인 등대가 서 있는 장면", STATE, [
    ["Some rocks are piled around the base of a tower.", "바위들이 탑의 아랫부분 둘레에 쌓여 있다."], ["Some waves are crashing against the side of a tower.", "파도가 탑 옆면에 부딪치고 있다."],
    ["A ladder is leaning against a tower.", "사다리가 탑에 기대어 있다."], ["A railing is being installed at the top of a tower.", "탑 꼭대기에 난간이 설치되고 있다."]],
    "등대 아랫부분을 바위가 둘러싸고 있어요. 등대라고 하면 파도가 떠오르지만 물은 보이지 않고, 난간은 이미 설치되어 있어요.", "base", "아랫부분, 토대"],
];

export const LC1 = RAW1.map(([level, photo, scene_ko, category, choices, explanation_ko, key_word, key_word_ko], i) => ({
  bank: `lc1-${i + 1}`, level, photoUrl: `static/img/part1/${photo}.jpg`, scene_ko, category,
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

  [B, wh("Where"), ["Where did you park your car?", "차를 어디에 세웠어요?"], [["Behind the hotel.", "호텔 뒤에요."], ["The park is beautiful.", "공원이 아름다워요."], ["About two hours ago.", "두 시간쯤 전에요."]],
    "Where는 장소를 물어요. park는 질문에서는 '주차하다'이지만 다른 답에서는 '공원'이라는 뜻으로 쓴 함정이에요.", "behind", "~ 뒤에"],
  [B, wh("When"), ["When is your dentist appointment?", "치과 예약이 언제예요?"], [["Tomorrow afternoon.", "내일 오후예요."], ["On Main Street.", "메인가에 있어요."], ["She's a good dentist.", "그녀는 좋은 치과 의사예요."]],
    "When은 시간을 물어요. 거리 이름은 Where의 답이고, dentist를 되풀이한 답은 의사가 어떤지 말하고 있어요.", "appointment", "예약, 약속"],
  [B, wh("Who"), ["Who wrote this article?", "이 기사는 누가 썼어요?"], [["I think Ms. Rivera did.", "리베라 씨가 쓴 것 같아요."], ["It's about travel.", "여행에 관한 거예요."], ["On the right side.", "오른쪽에요."]],
    "Who는 사람을 물어요. right은 wrote와 소리가 비슷한 함정이고, 기사의 내용은 묻지 않았어요.", "article", "기사"],
  [B, wh("What"), ["What did you order for lunch?", "점심으로 뭘 주문했어요?"], [["A chicken sandwich.", "치킨 샌드위치요."], ["At twelve thirty.", "12시 30분에요."], ["They're in order of price.", "가격 순서대로예요."]],
    "What은 무엇을 주문했는지 물어요. order는 '주문하다'와 '순서', 두 뜻을 이용한 함정이에요.", "order", "주문하다"],
  [B, wh("How"), ["How many people are coming on the tour?", "투어에 몇 명이 와요?"], [["About twenty.", "스무 명쯤이요."], ["For two hours.", "두 시간 동안이요."], ["By train.", "기차로요."]],
    "How many는 수를 물어요. 걸리는 시간은 How long, 교통수단은 How의 답이에요.", "How many", "몇 (명, 개)"],
  [B, wh("Why"), ["Why are you leaving early?", "왜 일찍 나가세요?"], [["I have to see a doctor.", "병원에 가야 해요."], ["Leaves fall in October.", "10월에 잎이 떨어져요."], ["Through the front door.", "정문으로요."]],
    "Why는 이유를 물어요. 병원에 가야 하는 것이 일찍 나가는 이유예요. leaves(잎)는 leaving과 소리가 비슷한 함정이에요.", "leave", "떠나다"],
  [B, YN, ["Is there a pharmacy near here?", "이 근처에 약국이 있어요?"], [["Yes, it's across the street.", "네, 길 건너편에 있어요."], ["She works on a farm.", "그녀는 농장에서 일해요."], ["No, I can't hear you.", "아니요, 안 들려요."]],
    "있다고 답하고 위치를 알려 줬어요. farm은 pharmacy, hear는 here와 소리가 비슷하거나 같은 함정이에요.", "pharmacy", "약국"],
  [B, YN, ["Do you have this shirt in a smaller size?", "이 셔츠 더 작은 치수 있어요?"], [["Let me check for you.", "확인해 드릴게요."], ["It smells very nice.", "냄새가 아주 좋아요."], ["She wears it every day.", "그녀는 그걸 매일 입어요."]],
    "재고를 확인해 보겠다는 점원의 대답이에요. smells는 smaller와 소리가 비슷한 함정이에요.", "size", "치수"],
  [B, ASK, ["Can I borrow your pen?", "펜 좀 빌려도 돼요?"], [["Sure, here you go.", "그럼요, 여기 있어요."], ["It opens at ten.", "10시에 열어요."], ["The pan is too hot.", "팬이 너무 뜨거워요."]],
    "빌려 달라는 부탁에 물건을 건네며 하는 말이에요. opens와 pan은 pen과 소리가 비슷한 함정이에요.", "here you go", "여기 있어요"],
  [B, OR, ["Is the training on Tuesday or Wednesday?", "교육이 화요일이에요, 수요일이에요?"], [["It's on Wednesday.", "수요일이에요."], ["The train is on time.", "기차는 제시간에 와요."], ["Yes, twice a week.", "네, 일주일에 두 번이요."]],
    "둘 중 하루를 골라 답했어요. train은 training 소리를 되풀이한 함정이고, 둘 중 어느 날인지 묻는 말에 Yes로 답하면 어색해요.", "training", "교육"],
  [B, SAY, ["This soup is delicious.", "이 수프 맛있네요."], [["I'm glad you like it.", "마음에 드신다니 기뻐요."], ["The soap is by the sink.", "비누는 싱크대 옆에 있어요."], ["No, I bought two suits.", "아니요, 정장 두 벌을 샀어요."]],
    "칭찬을 듣고 기쁘다고 답했어요. soap과 suits는 soup과 소리가 비슷한 함정이에요.", "glad", "기쁜"],
  [B, TAG, ["The bus leaves at five, doesn't it?", "버스는 5시에 떠나죠?"], [["No, at five thirty.", "아니요, 5시 30분에요."], ["Five new employees.", "신입 사원 다섯 명이요."], ["He's very busy.", "그는 아주 바빠요."]],
    "확인하는 말에 아니라고 답하고 맞는 시각을 알려 줬어요. five를 되풀이한 답과 bus와 소리가 비슷한 busy는 함정이에요.", "employee", "직원"],

  [I, wh("Which"), ["Which desk is mine?", "어느 책상이 제 자리예요?"], [["The one by the window.", "창가에 있는 거요."], ["I don't mind at all.", "전혀 상관없어요."], ["They sell office furniture.", "그들은 사무용 가구를 팔아요."]],
    "Which로 물으면 The one ~으로 답하는 경우가 많아요. mind는 mine과 소리가 비슷한 함정이에요.", "the one", "(그중) ~한 것"],
  [I, wh("Whose"), ["Whose umbrella is this?", "이거 누구 우산이에요?"], [["Maybe it's Daniel's.", "대니얼 것일지도 몰라요."], ["It might rain later.", "나중에 비가 올지도 몰라요."], ["Under the table.", "탁자 밑에요."]],
    "Whose는 주인을 물으므로 이름 뒤에 's를 붙인 답이 맞아요. 비 이야기는 우산에서 떠오르는 말일 뿐이에요.", "whose", "누구의"],
  [I, wh("How"), ["How long will the renovation take?", "보수 공사는 얼마나 걸려요?"], [["Three weeks in total.", "모두 3주요."], ["It's ten meters long.", "길이가 10미터예요."], ["You can take one of mine.", "제 것 하나 가져가세요."]],
    "How long will ~ take?는 걸리는 기간을 물어요. 길이를 말한 답은 long의 다른 뜻을, 가져가라는 답은 take의 다른 뜻을 이용했어요.", "renovation", "보수, 개조"],
  [I, wh("When"), ["When are you moving to your new apartment?", "새 아파트로 언제 이사해요?"], [["As soon as the painting is finished.", "칠이 끝나는 대로요."], ["It was a very moving film.", "아주 감동적인 영화였어요."], ["There are two bedrooms.", "침실이 두 개예요."]],
    "날짜 대신 '~하는 대로'라는 때를 말했어요. moving은 '이사하는'과 '감동적인', 두 뜻을 이용한 함정이에요.", "as soon as", "~하자마자"],
  [I, wh("Why"), ["Why did you change your phone number?", "전화번호를 왜 바꿨어요?"], [["I was getting too many sales calls.", "광고 전화가 너무 많이 와서요."], ["Here's your change.", "거스름돈 여기 있어요."], ["A large number of visitors.", "아주 많은 방문객이요."]],
    "번호를 바꾼 이유를 말했어요. change(거스름돈)와 number(수)는 같은 단어의 다른 뜻을 이용한 함정이에요.", "sales call", "판매 권유 전화"],
  [I, YN, ["Have you tried the new Italian restaurant?", "새로 생긴 이탈리아 식당에 가 봤어요?"], [["Not yet, but I've heard good things.", "아직이요, 그런데 좋다고 들었어요."], ["You should get some rest.", "좀 쉬셔야겠어요."], ["These shoes are too tight.", "이 신발은 너무 꽉 껴요."]],
    "아직 안 가 봤지만 평이 좋다고 답했어요. rest는 restaurant, tight은 tried와 소리가 비슷한 함정이에요.", "try", "(한번) 해 보다, 가 보다"],
  [I, YN, ["Does this store accept returns?", "이 가게는 반품을 받아 주나요?"], [["Yes, if you have the receipt.", "네, 영수증이 있으면요."], ["He returns from Paris on Friday.", "그는 금요일에 파리에서 돌아와요."], ["Everyone except Mark.", "마크만 빼고 모두요."]],
    "Yes 뒤에 조건을 덧붙였어요. returns의 다른 뜻(돌아오다)과, accept와 소리가 비슷한 except가 함정이에요.", "receipt", "영수증"],
  [I, ASK, ["Why don't we take a short break?", "잠깐 쉬는 게 어때요?"], [["Good idea. I need some fresh air.", "좋아요. 바람 좀 쐬고 싶네요."], ["Because the brakes were old.", "브레이크가 낡아서요."], ["It's shorter than the other one.", "다른 것보다 짧아요."]],
    "Why don't we ~?는 이유를 묻는 말이 아니라 함께 하자는 제안이에요. 그래서 Because로 답하면 안 돼요. brakes는 break와 소리가 같은 함정이에요.", "Why don't we ~?", "~하는 게 어때요?"],
  [I, ASK, ["Could you proofread this letter for me?", "이 편지 교정 좀 봐 주시겠어요?"], [["I'll do it right after lunch.", "점심 먹고 바로 할게요."], ["The jacket is waterproof.", "그 재킷은 방수예요."], ["Sooner or later.", "조만간요."]],
    "언제 해 주겠다고 말하며 부탁을 받아들였어요. waterproof와 later는 proofread, letter와 소리가 비슷한 함정이에요.", "proofread", "교정을 보다"],
  [I, OR, ["Will you pay by cash or credit card?", "현금으로 내시겠어요, 카드로 내시겠어요?"], [["Cash, if that's all right.", "괜찮으면 현금으로요."], ["The cashier is over there.", "계산원은 저쪽에 있어요."], ["It's a birthday card.", "생일 카드예요."]],
    "둘 중 현금을 골랐어요. cashier와 birthday card는 질문의 cash, card 소리를 되풀이한 함정이에요.", "cash", "현금"],
  [I, TAG, ["You've worked with Mr. Tanaka before, haven't you?", "전에 다나카 씨와 일해 보셨죠?"], [["Yes, on the Osaka project.", "네, 오사카 프로젝트에서요."], ["The clock isn't working.", "시계가 작동하지 않아요."], ["Before the end of the month.", "이달 말 전에요."]],
    "함께 일한 적이 있으므로 Yes로 답하고 언제였는지 알려 줬어요. working과 before를 되풀이한 답은 다른 이야기를 해요.", "before", "전에"],
  [I, SAY, ["My flight has been delayed by two hours.", "제 비행기가 두 시간 늦어졌어요."], [["Then let's get something to eat.", "그럼 뭐 좀 먹으러 가요."], ["The light is too bright.", "불빛이 너무 밝아요."], ["Two tickets, please.", "표 두 장 주세요."]],
    "시간이 생겼으니 식사하자고 제안했어요. light는 flight와 소리가 비슷하고, two를 되풀이한 답은 표를 살 때 하는 말이에요.", "delay", "늦추다, 지연시키다"],

  [A, wh("Where"), ["Where did Ms. Ortiz put the signed lease?", "오티즈 씨가 서명한 임대 계약서를 어디에 뒀어요?"], [["She's at her desk if you want to ask.", "자리에 계시니 물어보세요."], ["At least three pages.", "적어도 세 쪽이요."], ["The sign was put up yesterday.", "표지판은 어제 세웠어요."]],
    "장소를 직접 말하지 않고 본인에게 물어보라고 했어요. least는 lease, sign은 signed와 소리가 비슷한 함정이에요.", "lease", "임대 계약(서)"],
  [A, wh("When"), ["When will the parking garage reopen?", "주차장은 언제 다시 열어요?"], [["There's a notice by the entrance.", "입구 옆에 공고가 있어요."], ["Yes, I parked on level two.", "네, 2층에 세웠어요."], ["Please open the package.", "소포를 열어 주세요."]],
    "공고를 보면 알 수 있다는 간접 대답이에요. When 질문에는 Yes로 답할 수 없고, open은 reopen 소리를 되풀이한 함정이에요.", "notice", "공고, 안내문"],
  [A, wh("Who"), ["Who approved this design change?", "이 디자인 변경은 누가 승인했어요?"], [["I just got back from vacation.", "저는 휴가에서 막 돌아왔어요."], ["Her English has improved.", "그녀의 영어가 늘었어요."], ["Exact change only, please.", "잔돈을 맞춰서 내 주세요."]],
    "자리에 없었으니 모른다는 뜻을 돌려서 말했어요. improved는 approved와 소리가 비슷하고, change는 '잔돈'이라는 다른 뜻으로 쓰였어요.", "approve", "승인하다"],
  [A, wh("How"), ["How did your job interview go?", "면접은 어떻게 됐어요?"], [["They want me to start in June.", "6월부터 일해 달래요."], ["The bus goes by the office.", "버스가 사무실 앞을 지나가요."], ["It has a view of the lake.", "호수가 보이는 전망이에요."]],
    "6월부터 일해 달라고 했으니 면접에 붙었다는 뜻이에요. goes는 go를, view는 interview 소리를 되풀이한 함정이에요.", "go", "(일이) 되어 가다"],
  [A, wh("Why"), ["Why is the marketing team still here?", "마케팅팀이 왜 아직 여기 있어요?"], [["The campaign launches tomorrow.", "내일 캠페인을 시작하거든요."], ["At the farmers' market.", "농산물 직판장에서요."], ["Yes, they can hear us.", "네, 우리 말이 들려요."]],
    "내일 시작할 일 때문에 늦게까지 남아 있다는 이유예요. market과 hear는 marketing, here와 소리가 비슷하거나 같은 함정이에요.", "launch", "시작하다, 출시하다"],
  [A, wh("What"), ["What should we serve at the retirement dinner?", "퇴임 만찬에 무슨 음식을 낼까요?"], [["Paula is handling the catering.", "음식은 폴라가 맡고 있어요."], ["He served as director for ten years.", "그는 10년간 이사로 일했어요."], ["The tires need to be replaced.", "타이어를 갈아야 해요."]],
    "음식 담당자가 따로 있으니 그 사람이 정한다는 뜻이에요. served(근무했다)와 tires는 serve, retirement의 소리를 이용한 함정이에요.", "catering", "음식 공급"],
  [A, YN, ["Do you know if the post office is still open?", "우체국이 아직 열려 있는지 아세요?"], [["Today is a public holiday.", "오늘은 공휴일이에요."], ["She posted the photos online.", "그녀가 사진을 온라인에 올렸어요."], ["The office chairs are comfortable.", "사무실 의자가 편해요."]],
    "공휴일이라는 말은 문을 열지 않았다는 뜻이에요. posted와 office를 되풀이한 답은 우체국과 관계없는 말이에요.", "public holiday", "공휴일"],
  [A, YN, ["Did the new desks arrive this morning?", "새 책상이 오늘 아침에 도착했어요?"], [["I've been in meetings all day.", "저는 종일 회의 중이었어요."], ["The drive took an hour.", "차로 한 시간 걸렸어요."], ["Ask the clerk at the front desk for a key.", "안내 데스크 직원에게 열쇠를 달라고 하세요."]],
    "종일 회의를 해서 모른다는 뜻이에요. drive는 arrive와 소리가 비슷하고, front desk는 가구가 아니라 안내 창구예요.", "all day", "하루 종일"],
  [A, TAG, ["We're supposed to wear name tags at the event, aren't we?", "행사에서 이름표를 달아야 하죠?"], [["I haven't seen anyone with one.", "단 사람을 한 명도 못 봤어요."], ["The price tag fell off.", "가격표가 떨어졌어요."], ["Eventually, he found it.", "결국 그가 찾았어요."]],
    "아무도 안 달고 있으니 꼭 달지 않아도 되는 것 같다는 뜻이에요. price tag와 eventually는 tags, event 소리를 되풀이한 함정이에요.", "be supposed to", "~하기로 되어 있다"],
  [A, OR, ["Should I book a hotel downtown or near the airport?", "호텔을 시내로 예약할까요, 공항 근처로 할까요?"], [["The company has already reserved rooms for us.", "회사에서 이미 방을 예약해 뒀어요."], ["I left my book on the plane.", "비행기에 책을 두고 내렸어요."], ["Slow down at the corner.", "모퉁이에서 속도를 줄이세요."]],
    "이미 예약되어 있으니 고를 필요가 없다는 뜻이에요. book은 '예약하다'와 '책', 두 뜻을 이용한 함정이에요.", "reserve", "예약하다"],
  [A, ASK, ["Would you like to join us for dinner tonight?", "오늘 저녁 식사 같이 하실래요?"], [["I have an early flight tomorrow.", "내일 아침 일찍 비행기를 타야 해요."], ["It tastes a bit salty.", "조금 짜네요."], ["He joined the company in May.", "그는 5월에 입사했어요."]],
    "내일 일찍 떠나야 한다는 말로 초대를 돌려서 거절했어요. joined는 join을 되풀이했지만 다른 사람의 입사 이야기예요.", "join", "함께하다"],
  [A, SAY, ["The copy machine on this floor keeps jamming.", "이 층 복사기에 종이가 자꾸 걸려요."], [["A technician is coming at two.", "2시에 기술자가 와요."], ["I prefer strawberry jam.", "저는 딸기잼이 더 좋아요."], ["The floor was just cleaned.", "바닥을 방금 닦았어요."]],
    "기술자가 와서 고칠 거라고 알려 줬어요. jam은 '종이가 걸리다'와 '잼', floor는 '층'과 '바닥'이라는 두 뜻이 있어요.", "jam", "(종이가) 걸리다"],
];

export const LC2 = RAW2.map(([level, category, [question, question_ko], choices, explanation_ko, key_word, key_word_ko], i) => ({
  bank: `lc2-${i + 1}`, level, category, question, question_ko,
  choices: choices.map((c) => c[0]), choices_ko: choices.map((c) => c[1]), answer_index: 0, explanation_ko, key_word, key_word_ko,
}));

// ---------------------------------------------------------------------------
// Part 3 대화 · Part 4 담화: [수준, 상황, [[화자, 대본, 해석] …], [[유형, 질문, [정답, 오답 × 3], 해설, 핵심 어휘, 뜻] × 3]]
// ---------------------------------------------------------------------------
const MAIN = "주제/목적", DETAIL = "세부사항", INFER = "추론", NEXT = "다음 행동", MEAN = "의도 파악", GRAPH = "표 보고 답하기"; // GRAPH 문제는 맨 뒤에 표를 붙인다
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
    [GRAPH, "Look at the graphic. What flight will the woman most likely take?", ["Flight 326", "Flight 214", "Flight 158", "Flight 407"], "9시 비행기는 만석이라 10시 40분 비행기를 타기로 했어요. 표에서 10시 40분에 떠나는 편은 326편이에요.", "connection", "연결편", { title: "Departures to Boston", rows: [["Flight", "Time"], ["158", "7:15 P.M."], ["214", "9:00 P.M."], ["326", "10:40 P.M."], ["407", "6:30 A.M."]] }],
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
    ["W2", "I heard the same thing. What if we held one session every Friday for two months?", "저도 같은 말을 들었어요. 두 달 동안 금요일마다 한 번씩 하면 어떨까요?"],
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
  [B, "호텔 - 체크인", [
    ["M", "Good evening. I have a room for two nights. My name is Tom Harris.", "안녕하세요. 이틀 묵을 방을 예약했어요. 톰 해리스입니다."],
    ["W", "Welcome, Mr. Harris. You're in room 508. Here is your key.", "어서 오세요, 해리스 씨. 508호입니다. 열쇠 여기 있습니다."],
    ["M", "Thank you. Is there a restaurant in the hotel?", "감사합니다. 호텔에 식당이 있나요?"],
    ["W", "Yes, but it closes at nine, and it's almost nine now.", "네, 그런데 9시에 닫는데 지금 거의 9시예요."],
    ["M", "Oh. Is there another place near here?", "아. 근처에 다른 곳이 있나요?"],
    ["W", "There's a good noodle shop across the street. It's open until eleven.", "길 건너에 좋은 국숫집이 있어요. 11시까지 열어요."],
    ["M", "Perfect. I'll take my bag upstairs and then go there.", "좋네요. 가방을 위층에 두고 가 볼게요."]], [
    [INFER, "Who most likely is the woman?", ["A hotel clerk", "A cook", "A taxi driver", "A tourist"], "방 번호를 알려 주고 열쇠를 주므로 호텔 직원이에요.", "key", "열쇠"],
    [DETAIL, "What does the man ask about?", ["A place to eat", "The price of a room", "A bus to the airport", "The time of breakfast"], "호텔에 식당이 있는지, 근처에 다른 곳이 있는지 물었어요.", "near here", "이 근처에"],
    [NEXT, "What will the man do first?", ["Take his bag to his room", "Go across the street", "Call a restaurant", "Pay for two nights"], "가방을 위층에 두고 '그다음에(then)' 국숫집에 간다고 했어요. 순서를 묻는 문제예요.", "upstairs", "위층으로"]]],
  [B, "사무실 - 점심 약속", [
    ["W", "Hi, Sam. Do you want to have lunch with us today?", "안녕, 샘. 오늘 우리랑 점심 먹을래요?"],
    ["M", "I'd love to, but I brought a sandwich from home. Where are you going?", "그러고 싶은데 집에서 샌드위치를 가져왔어요. 어디로 가요?"],
    ["W", "To the new Thai restaurant on King Street. Maria says it's very good.", "킹 스트리트에 새로 생긴 태국 식당이요. 마리아가 아주 맛있대요."],
    ["M", "I love Thai food! I can eat my sandwich tomorrow.", "태국 음식 정말 좋아해요! 샌드위치는 내일 먹으면 돼요."],
    ["W", "Great! We're leaving at twelve. Let's meet at the front door.", "좋아요! 12시에 나가요. 정문에서 만나요."],
    ["M", "OK. I'll finish this e-mail and come down.", "네. 이 이메일만 다 쓰고 내려갈게요."]], [
    [MAIN, "What are the speakers talking about?", ["Lunch plans", "A cooking class", "A new coworker", "A work trip"], "점심을 어디에서 먹을지 이야기하고 있어요. 마리아는 식당을 추천한 사람으로만 나와요.", "bring", "가져오다"],
    [DETAIL, "What did the man bring from home?", ["A sandwich", "Some Thai food", "A computer", "A menu"], "'I brought a sandwich from home'이라고 했어요. 태국 음식은 오늘 먹으러 가는 거예요.", "from home", "집에서"],
    [DETAIL, "Where will the speakers meet?", ["At the front door", "At the restaurant", "In the kitchen", "On King Street"], "12시에 정문에서 만나자고 했어요. 킹 스트리트는 식당이 있는 곳이에요.", "front door", "정문"]]],
  [B, "우체국 - 소포 보내기", [
    ["W", "Hello. I'd like to send this box to Canada.", "안녕하세요. 이 상자를 캐나다로 보내고 싶어요."],
    ["M", "Sure. What's in it?", "네. 안에 뭐가 들었나요?"],
    ["W", "Some books and a sweater. It's a birthday present for my son.", "책 몇 권이랑 스웨터요. 아들 생일 선물이에요."],
    ["M", "Regular mail is twenty dollars, and it takes two weeks. Express mail is forty-five dollars, and it takes four days.", "일반 우편은 20달러에 2주 걸리고, 빠른우편은 45달러에 나흘 걸려요."],
    ["W", "His birthday is next Friday, so I need the fast one.", "생일이 다음 주 금요일이라 빠른 걸로 해야겠네요."],
    ["M", "All right. Please write the address on this form.", "알겠습니다. 이 양식에 주소를 적어 주세요."]], [
    [INFER, "Where does the conversation take place?", ["At a post office", "At a bookstore", "At a clothing store", "At a birthday party"], "상자를 캐나다로 보내고 우편 요금을 묻고 있으므로 우체국이에요. 책과 스웨터는 상자 안의 물건이에요.", "send", "보내다"],
    [DETAIL, "How much will the woman most likely pay?", ["$45", "$20", "$4", "$14"], "빠른 것을 고르겠다고 했으므로 빠른우편 요금인 45달러예요. 20달러는 일반 우편 요금이에요.", "express mail", "빠른우편"],
    [NEXT, "What will the woman do next?", ["Fill out a form", "Open the box", "Buy a present", "Call her son"], "남자가 양식에 주소를 적어 달라고 했으므로 양식을 채울 거예요.", "address", "주소"]]],
  [I, "렌터카 - 차량 변경", [
    ["M", "Hi, I reserved a compact car under the name Fischer.", "안녕하세요, 피셔라는 이름으로 소형차를 예약했어요."],
    ["W", "Let me check. Yes, for five days. I'm afraid the last customer returned that car with a flat tire.", "확인해 볼게요. 네, 5일이네요. 죄송하지만 앞 손님이 그 차를 타이어가 펑크 난 채로 반납했어요."],
    ["M", "Oh. How long will it take to fix?", "아. 고치는 데 얼마나 걸려요?"],
    ["W", "A couple of hours. But I can give you a larger model right now for the same price.", "두어 시간이요. 하지만 같은 가격에 더 큰 차를 지금 바로 드릴 수 있어요."],
    ["M", "Doesn't a bigger car use a lot more gas?", "큰 차는 기름을 훨씬 많이 먹지 않나요?"],
    ["W", "This one's a hybrid, so you'll actually spend less.", "이 차는 하이브리드라서 오히려 덜 들 거예요."],
    ["M", "In that case, I'll take it. Can I drop it off at the airport?", "그렇다면 그걸로 할게요. 공항에서 반납해도 되나요?"],
    ["W", "Yes. Just follow the signs for rental returns.", "네. 렌터카 반납 표지판만 따라가시면 돼요."]], [
    [DETAIL, "Why is the reserved car unavailable?", ["It has a damaged tire.", "It has not been returned.", "It was given to another customer.", "It is being cleaned."], "앞 손님이 타이어가 펑크 난 채로 돌려주었다고 했어요. 차는 이미 돌아와 있어요.", "flat tire", "펑크 난 타이어"],
    [DETAIL, "What is the man concerned about?", ["The cost of fuel", "The size of the trunk", "The length of the rental", "The color of the car"], "큰 차가 기름을 훨씬 많이 쓰지 않느냐고 물었어요. gas를 fuel로 바꿔 말했어요.", "gas", "휘발유"],
    [GRAPH, "Look at the graphic. How much will the man most likely pay per day?", ["$38", "$45", "$52", "$70"], "소형차(compact)를 예약했고, 더 큰 차를 같은 값에 준다고 했어요. 그래서 큰 차를 타도 소형차 요금인 38달러를 내요.", "for the same price", "같은 가격에", { title: "Daily Rental Rates", rows: [["Car type", "Price"], ["Compact", "$38"], ["Midsize", "$45"], ["Full-size", "$52"], ["Van", "$70"]] }]]],
  [I, "회사 - 면접 일정", [
    ["W", "Hello, is this Mr. Ibrahim? This is Karen Doyle from Westbrook Publishing.", "안녕하세요, 이브라힘 씨인가요? 웨스트브룩 출판사의 캐런 도일입니다."],
    ["M", "Yes, speaking. Thank you for calling.", "네, 접니다. 전화 주셔서 감사합니다."],
    ["W", "We were impressed with your application for the editor position. Could you come in for an interview on Thursday?", "편집자 자리 지원서가 인상적이었습니다. 목요일에 면접하러 오실 수 있나요?"],
    ["M", "I'm teaching a class until three that day. Would four o'clock be possible?", "그날은 3시까지 수업을 해요. 4시도 가능할까요?"],
    ["W", "Four works. You'll meet with me and our senior editor. It should take about an hour.", "4시 괜찮습니다. 저와 선임 편집자를 만나시게 됩니다. 한 시간쯤 걸릴 거예요."],
    ["M", "Should I bring anything besides my résumé?", "이력서 말고 가져갈 것이 있나요?"],
    ["W", "Two samples of your work, please. I'll e-mail you directions to our office.", "작업하신 글 두 편을 부탁드려요. 사무실 오는 길은 이메일로 보내 드릴게요."]], [
    [MAIN, "Why is the woman calling?", ["To arrange an interview", "To offer a promotion", "To sell a magazine", "To sign up for a class"], "지원서를 보고 면접 날짜를 잡으려고 전화했어요. 수업은 남자의 목요일 일정이에요.", "application", "지원(서)"],
    [DETAIL, "Why does the man ask to meet at four o'clock?", ["He has to teach.", "He lives far away.", "He has another interview.", "He needs to prepare samples."], "그날 3시까지 수업을 한다고 했어요.", "speaking", "(전화에서) 접니다"],
    [NEXT, "What will the woman send to the man?", ["Directions", "A contract", "A book", "Writing samples"], "사무실 오는 길을 이메일로 보내 주겠다고 했어요. 글 견본은 남자가 가져갈 것이에요.", "directions", "길 안내"]]],
  [I, "가게 - 진열 바꾸기", [
    ["W", "Raj, sales of our winter boots have been slower than I expected this month.", "라지, 이번 달 겨울 부츠 판매가 예상보다 더디네요."],
    ["M", "I'm not surprised. They're at the back of the store, where nobody sees them.", "놀랍지 않아요. 아무도 못 보는 가게 뒤쪽에 있잖아요."],
    ["W", "Good point. What if we moved them into the front window?", "맞는 말이에요. 앞쪽 진열창으로 옮기면 어떨까요?"],
    ["M", "That would help. We could put the scarves and gloves next to them, too.", "도움이 될 거예요. 목도리와 장갑도 옆에 둘 수 있고요."],
    ["W", "I like that. The window still has the back-to-school display, though.", "좋네요. 그런데 진열창에 아직 신학기 진열이 있어요."],
    ["M", "I can take it down after we close tonight. It won't take long.", "오늘 밤 문 닫고 제가 치울게요. 오래 안 걸려요."],
    ["W", "Thanks. I'll come in early tomorrow and set up the new one.", "고마워요. 제가 내일 일찍 와서 새로 꾸밀게요."]], [
    [DETAIL, "According to the man, why are the boots not selling well?", ["Customers do not notice them.", "The weather has been warm.", "They are too expensive.", "Few sizes are available."], "가게 뒤쪽이라 아무도 못 본다고 했어요. 가격이나 날씨 이야기는 없어요.", "notice", "알아차리다"],
    [DETAIL, "What does the woman suggest?", ["Moving some products", "Lowering a price", "Ordering more scarves", "Closing the store early"], "부츠를 앞쪽 진열창으로 옮기자고 했어요. What if we ~?는 제안할 때 쓰는 말이에요.", "What if ~?", "~하면 어떨까요?"],
    [NEXT, "What will the man do tonight?", ["Remove a display", "Set up a window", "Count the boots", "Clean the back room"], "문을 닫은 뒤 신학기 진열을 치우겠다고 했어요. 새로 꾸미는 일은 여자가 내일 해요.", "take down", "치우다, 떼어 내다"]]],
  [A, "사무실 - 광고 예산", [
    ["M", "I've been going over the numbers for the spring campaign. We've already used seventy percent of the budget.", "봄 광고 수치를 살펴보고 있는데요. 벌써 예산의 70퍼센트를 썼어요."],
    ["W", "And it's only the middle of March. Where is it all going?", "아직 3월 중순인데요. 어디에 다 쓰인 거죠?"],
    ["M", "Mostly to the TV spots. They're expensive, and frankly, I can't tell whether they're working.", "대부분 TV 광고요. 비싸고, 솔직히 효과가 있는지도 모르겠어요."],
    ["W", "Whereas the online ads bring in orders we can actually count.", "반면에 온라인 광고는 실제로 셀 수 있는 주문을 가져오죠."],
    ["M", "Right. I'm inclined to drop television in April and put that money online.", "맞아요. 4월에는 TV를 빼고 그 돈을 온라인에 쓰고 싶어요."],
    ["W", "Hold on. Didn't we sign for three months with the network?", "잠깐만요. 방송국과 석 달 계약하지 않았나요?"],
    ["M", "You may be right. I'd better read the agreement before we go any further.", "그럴 수도 있겠네요. 더 진행하기 전에 계약서를 읽어 봐야겠어요."]], [
    [GRAPH, "Look at the graphic. How much of the budget has gone to the item the man wants to stop?", ["42%", "14%", "8%", "6%"], "남자는 4월부터 텔레비전 광고를 그만두고 싶다고 했어요. 표에서 텔레비전 광고는 42%예요. 온라인 광고(14%)는 돈을 더 쓰려는 항목이에요.", "drop", "그만두다, 빼다", { title: "Spring Campaign: Budget Used", rows: [["Item", "Share"], ["TV commercials", "42%"], ["Online ads", "14%"], ["Print ads", "8%"], ["Events", "6%"]] }],
    [MEAN, `Why does the woman say, "Didn't we sign for three months with the network"?`, ["To point out a possible obstacle", "To praise a business decision", "To ask for a copy of a schedule", "To suggest extending a campaign"], "4월에 TV 광고를 빼자는 말에, 석 달 계약이 있어서 그러지 못할 수도 있다고 짚어 준 거예요.", "obstacle", "장애물, 걸림돌"],
    [NEXT, "What will the man most likely do next?", ["Review a contract", "Call the television network", "Design an online ad", "Request a larger budget"], "더 진행하기 전에 계약서(agreement)를 읽어 봐야겠다고 했어요.", "go over", "살펴보다"]]],
  [A, "사무실 - 예약 시스템 문제 (세 사람)", [
    ["W", "Hi, Neil. This is Joanna from the clinic downstairs. She's been having trouble with the new booking system.", "안녕하세요, 닐. 이쪽은 아래층 병원의 조애나예요. 새 예약 시스템 때문에 고생하고 있대요."],
    ["M", "Nice to meet you. What seems to be the matter?", "반갑습니다. 어떤 문제인가요?"],
    ["W2", "Patients are getting two reminder messages for every appointment. Some of them think they've been booked twice.", "환자들이 예약마다 알림 문자를 두 번씩 받아요. 두 번 예약된 줄 아는 분도 있어요."],
    ["M", "Did this start after Monday's update, by any chance?", "혹시 월요일 업데이트 뒤에 시작됐나요?"],
    ["W2", "Now that you mention it, yes. It was fine last week.", "그러고 보니 그래요. 지난주에는 괜찮았어요."],
    ["M", "Then I have a pretty good idea what it is. The old system is probably still sending messages as well.", "그럼 뭔지 알 것 같네요. 아마 예전 시스템도 아직 문자를 보내고 있을 거예요."],
    ["W", "Can you switch it off from here?", "여기서 끌 수 있어요?"],
    ["M", "I can, but let me save the records first, so nothing gets lost.", "네, 하지만 아무것도 잃지 않게 기록부터 저장할게요."]], [
    [DETAIL, "What problem does Joanna describe?", ["Messages are being sent twice.", "Patients are missing appointments.", "A password does not work.", "Some records have been lost."], "환자들이 알림 문자를 두 번씩 받는다고 했어요. 기록은 잃지 않도록 미리 저장하려는 것이에요.", "reminder", "알림"],
    [INFER, "What does the man believe about the old system?", ["It is still running.", "It was easier to use.", "It was removed on Monday.", "It cannot be turned off."], "예전 시스템도 아직 문자를 보내고 있을 거라고 했어요. 여기서 끌 수 있다고도 했어요.", "switch off", "끄다"],
    [NEXT, "What will the man do before solving the problem?", ["Back up some data", "Visit the clinic", "Contact the patients", "Install an update"], "아무것도 잃지 않게 기록부터 저장하겠다고 했어요. save the records를 back up some data로 바꿔 말했어요.", "back up", "백업하다"]]],
  [A, "집 - 보험 청구 상담", [
    ["M", "Cartwright Insurance, claims department. How may I help you?", "카트라이트 보험 보상팀입니다. 무엇을 도와드릴까요?"],
    ["W", "Hi. A tree came down in Tuesday's storm and damaged the roof of my garage. I filed a claim online but haven't heard back.", "안녕하세요. 화요일 폭풍에 나무가 쓰러져 차고 지붕이 망가졌어요. 온라인으로 청구했는데 답이 없어서요."],
    ["M", "I'm sorry about the wait. We've had ten times the usual number of claims this week.", "기다리게 해 드려 죄송합니다. 이번 주에 청구가 평소의 열 배나 됩니다."],
    ["W", "I can imagine. My worry is that more rain is forecast, and there's a hole above my car.", "그렇겠네요. 걱정은 비가 더 온다는데 제 차 위에 구멍이 있다는 거예요."],
    ["M", "You don't have to wait for us to cover it. Have a temporary repair done, and keep the receipt.", "저희를 기다리지 않고 막으셔도 됩니다. 임시로 수리하시고 영수증을 보관하세요."],
    ["W", "And I'd get that money back?", "그 돈은 돌려받나요?"],
    ["M", "Up to five hundred dollars. Just be sure to photograph the damage before anyone touches it.", "500달러까지요. 다만 누가 손대기 전에 꼭 파손된 곳을 사진으로 찍어 두세요."],
    ["W", "I'll do that this minute.", "지금 바로 할게요."]], [
    [DETAIL, "Why has the woman not received a response?", ["The company has been unusually busy.", "Her form was not completed.", "Her policy has expired.", "The Web site was not working."], "이번 주 청구가 평소의 열 배라서 늦어졌다고 했어요. 청구서에 문제가 있다는 말은 없어요.", "claim", "(보험금) 청구"],
    [INFER, "What does the man suggest?", ["Having a quick repair made", "Parking the car elsewhere", "Submitting a second claim", "Waiting for an inspector"], "기다리지 말고 임시로 수리하고 영수증을 보관하라고 했어요.", "temporary", "임시의"],
    [NEXT, "What will the woman most likely do next?", ["Take some pictures", "Call a repair company", "Look for a receipt", "Check a weather forecast"], "손대기 전에 사진을 찍어 두라는 말에 '지금 바로 하겠다'고 했으므로 사진부터 찍을 거예요.", "photograph", "사진을 찍다"]]],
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
    ["Don't pack your computers. The IT team will take care of those.", "컴퓨터는 싸지 마세요. IT팀이 맡을 거예요."],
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
    [GRAPH, "Look at the graphic. How long does the step handled by Dana's team take?", ["6 days", "1 day", "2 days", "3 days"], "데이나는 창고(warehouse)를 맡고 있어요. 표에서 창고에서 하는 일은 물건을 확인하는 단계이고 6일이 걸려요.", "run", "운영하다, 맡다", { title: "Returns: Average Time per Step", rows: [["Step", "Time"], ["Drop-off at the service desk", "1 day"], ["Delivery to the warehouse", "2 days"], ["Check at the warehouse", "6 days"], ["Refund by the bank", "3 days"]] }]]],
  [A, "음성 메시지 - 인테리어 공사", "M", [
    ["Hi, Ms. Ferraro, it's Colin from Northgate Interiors, calling about your restaurant.", "페라로 씨, 노스게이트 인테리어의 콜린입니다. 식당 건으로 전화드려요."],
    ["The floor tiles you picked have been discontinued, I'm afraid.", "고르신 바닥 타일이 아쉽게도 단종됐습니다."],
    ["I did find something very close to them in color, and it's actually a bit more durable.", "색이 아주 비슷한 제품을 찾았는데, 사실 조금 더 튼튼해요."],
    ["It does cost slightly more, but I can absorb the difference, since I should have checked earlier.", "가격이 조금 더 비싸지만, 제가 미리 확인했어야 했으니 차액은 제가 부담하겠습니다."],
    ["I've left a sample with your assistant manager.", "견본은 부매니저께 맡겨 두었습니다."],
    ["We'd need to place the order by Wednesday to finish before your reopening, so let me know what you think.", "재개장 전에 끝내려면 수요일까지 주문해야 하니 의견 부탁드립니다."]], [
    [MAIN, "What problem does the speaker mention?", ["A product is no longer made.", "A tile was damaged in delivery.", "A restaurant failed an inspection.", "A worker is unavailable."], "discontinued는 '생산이 중단된'이라는 뜻이라 no longer made와 같아요.", "discontinued", "단종된"],
    [GRAPH, "Look at the graphic. What price will Ms. Ferraro most likely pay per square meter?", ["$32", "$36", "$24", "$41"], "새 타일이 조금 더 비싸지만 차액은 자기가 내겠다고 했어요. 그래서 페라로 씨는 처음에 고른 타일의 가격인 32달러를 내요.", "absorb", "(비용을) 떠안다", { title: "Tile Prices per Square Meter", rows: [["Tile", "Price"], ["Your first choice", "$32"], ["Replacement", "$36"], ["Kitchen wall tile", "$24"], ["Outdoor tile", "$41"]] }],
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
  [B, "기차역 안내 방송", "M", [
    ["Good afternoon, everyone. This is a message for passengers going to Brighton.", "안녕하세요, 여러분. 브라이턴행 승객께 알려 드립니다."],
    ["The two fifteen train will be twenty minutes late because of heavy snow.", "2시 15분 기차는 폭설 때문에 20분 늦어집니다."],
    ["It will now leave from platform six, not platform four.", "이제 4번이 아니라 6번 승강장에서 떠납니다."],
    ["The café on platform one is open if you would like a hot drink.", "따뜻한 음료를 원하시면 1번 승강장의 카페가 열려 있습니다."],
    ["We are sorry for the delay. Thank you for waiting.", "늦어져서 죄송합니다. 기다려 주셔서 감사합니다."]], [
    [DETAIL, "Why is the train late?", ["Because of the weather", "Because of an accident", "Because of a broken door", "Because of too many passengers"], "폭설 때문이라고 했어요. heavy snow를 weather로 바꿔 말했어요.", "heavy snow", "폭설"],
    [DETAIL, "Where should passengers go to get on the train?", ["Platform 6", "Platform 4", "Platform 1", "Platform 2"], "4번이 아니라 6번 승강장이라고 했어요. 1번 승강장에는 카페가 있어요.", "platform", "승강장"],
    [DETAIL, "What does the speaker say passengers can do?", ["Buy a hot drink", "Take a bus", "Get their money back", "Change their seats"], "카페가 열려 있으니 따뜻한 음료를 살 수 있다고 했어요. 환불 이야기는 없어요.", "delay", "지연"]]],
  [B, "요리 수업 첫날", "W", [
    ["Hello, and welcome to our cooking class. I'm Nora, and I'll be your teacher.", "안녕하세요, 요리 수업에 오신 것을 환영합니다. 저는 선생님 노라예요."],
    ["Today, we are going to make vegetable soup and bread.", "오늘은 채소 수프와 빵을 만들 거예요."],
    ["We will start with the bread because it takes more time.", "시간이 더 걸리는 빵부터 시작하겠습니다."],
    ["Before we begin, please wash your hands and put on an apron.", "시작하기 전에 손을 씻고 앞치마를 두르세요."],
    ["At the end of the class, we will sit down and eat together.", "수업이 끝나면 함께 앉아서 먹을 거예요."]], [
    [INFER, "Who most likely are the listeners?", ["Students in a class", "Workers at a bakery", "Customers at a restaurant", "Farmers at a market"], "요리 수업에 온 것을 환영한다고 했으므로 수업을 들으러 온 학생이에요.", "welcome to", "~에 온 것을 환영하다"],
    [DETAIL, "Why will they make the bread first?", ["It takes longer.", "It is easier.", "It is for lunch.", "It needs vegetables."], "빵이 시간이 더 걸리기 때문이라고 했어요. 채소는 수프 재료예요.", "take time", "시간이 걸리다"],
    [NEXT, "What will the listeners do next?", ["Wash their hands", "Eat some soup", "Cut some vegetables", "Clean the tables"], "시작하기 전에 손을 씻고 앞치마를 두르라고 했어요. 먹는 것은 수업이 끝난 뒤예요.", "apron", "앞치마"]]],
  [B, "라디오 - 날씨 예보", "M", [
    ["Good morning! This is Jack Wells with your weather report.", "좋은 아침입니다! 날씨를 전해 드리는 잭 웰스입니다."],
    ["It's sunny now, but it will start to rain this afternoon.", "지금은 맑지만 오후부터 비가 오기 시작하겠습니다."],
    ["Please take an umbrella with you when you leave the house.", "집을 나설 때 우산을 챙기세요."],
    ["Tomorrow will be cloudy and very windy.", "내일은 흐리고 바람이 아주 많이 불겠습니다."],
    ["But there's good news for the weekend. It will be warm and dry on both days.", "하지만 주말에는 좋은 소식이 있습니다. 이틀 모두 따뜻하고 비가 오지 않겠습니다."],
    ["Now, let's listen to some music.", "이제 음악을 듣겠습니다."]], [
    [DETAIL, "How will the weather change this afternoon?", ["It will become rainy.", "It will become sunny.", "It will become windy.", "It will become warm."], "지금은 맑지만 오후에 비가 온다고 했어요. 바람이 부는 날은 내일이에요.", "start to", "~하기 시작하다"],
    [DETAIL, "What does the speaker tell listeners to take?", ["An umbrella", "A warm coat", "A hat", "Some water"], "집을 나설 때 우산을 가져가라고 했어요.", "umbrella", "우산"],
    [NEXT, "What will listeners hear next?", ["Music", "Sports news", "A traffic report", "An interview"], "마지막에 이제 음악을 듣자고 했어요.", "listen to", "~을 듣다"]]],
  [I, "음성 메시지 - 채용 결과", "W", [
    ["Hi, Daniel. This is Yuko Sato at Lakeside Hospital.", "안녕하세요, 대니얼. 레이크사이드 병원의 사토 유코입니다."],
    ["I'm happy to say that we'd like to offer you the lab technician position.", "검사실 기사 자리를 제안하게 되어 기쁩니다."],
    ["Everyone on the hiring team was impressed by how clearly you explained your research.", "채용팀 모두 연구를 아주 명확하게 설명하신 점에 감명받았습니다."],
    ["I've just e-mailed you a letter with the salary and starting date.", "급여와 시작 날짜가 적힌 편지를 방금 이메일로 보냈습니다."],
    ["Please read it over and let me know your decision by next Tuesday.", "살펴보시고 다음 주 화요일까지 결정을 알려 주세요."],
    ["I'll be out of the office on Friday, but you can reach me on my cell phone.", "금요일에는 사무실에 없지만 휴대전화로 연락하시면 됩니다."]], [
    [MAIN, "What is the main purpose of the message?", ["To offer someone a job", "To schedule an interview", "To explain some research", "To change a starting date"], "검사실 기사 자리를 제안한다고 했어요. 면접은 이미 끝났고 연구 설명을 잘했다고 칭찬했어요.", "position", "자리, 직책"],
    [DETAIL, "What impressed the hiring team?", ["Daniel's communication skills", "Daniel's years of experience", "Daniel's computer skills", "Daniel's letter of recommendation"], "연구를 아주 명확하게 설명했다고 했으므로 전달하는 능력이에요. 경력 기간은 말하지 않았어요.", "impressed", "감명받은"],
    [DETAIL, "What is Daniel asked to do by next Tuesday?", ["Respond to an offer", "Visit the hospital", "Send his résumé", "Buy a cell phone"], "편지를 읽고 다음 주 화요일까지 결정을 알려 달라고 했어요.", "reach", "연락하다"]]],
  [I, "공장 견학 안내", "M", [
    ["Thanks for coming to the Orchard Lane juice factory. Our tour will take about forty-five minutes.", "오차드 레인 주스 공장에 와 주셔서 감사합니다. 견학은 45분쯤 걸립니다."],
    ["First, we'll watch the fruit being washed and sorted.", "먼저 과일을 씻고 고르는 과정을 보겠습니다."],
    ["Then we'll see the bottling line, which fills three hundred bottles a minute.", "그다음 1분에 300병을 채우는 병입 라인을 보겠습니다."],
    ["It's extremely loud in there, so you'll each be given a pair of ear protectors.", "그 안은 아주 시끄러워서 한 분씩 귀마개를 드리겠습니다."],
    ["Please stay behind the yellow line, and don't touch any of the machines.", "노란 선 뒤에 계시고 기계는 만지지 마세요."],
    ["We'll finish in the tasting room, where you can try a flavor that isn't in stores yet.", "마지막으로 시음실에서 아직 가게에 없는 맛을 드셔 보실 수 있습니다."]], [
    [DETAIL, "What does the factory produce?", ["Drinks", "Glass bottles", "Farm machines", "Safety equipment"], "주스 공장이라고 했어요. 병은 주스를 담는 데 쓰고 귀마개는 견학용이에요.", "produce", "생산하다"],
    [GRAPH, "Look at the graphic. When will listeners need ear protectors?", ["At 10:20", "At 10:00", "At 10:05", "At 10:35"], "병에 담는 곳(the bottling line)이 매우 시끄러워서 귀마개를 준다고 했어요. 일정표에서 그곳은 10시 20분에 가요.", "ear protectors", "귀마개", { title: "Factory Tour Schedule", rows: [["Time", "Stop"], ["10:00", "Entrance hall"], ["10:05", "Washing and sorting"], ["10:20", "Bottling line"], ["10:35", "Tasting room"]] }],
    [INFER, "What can listeners do at the end of the tour?", ["Try a new product", "Buy some fruit", "Meet the owner", "Take home a bottle"], "아직 가게에 없는 맛을 시음실에서 먹어 볼 수 있다고 했어요. 가져간다는 말은 없어요.", "flavor", "맛"]]],
  [I, "미술관 - 전시 소개", "W", [
    ["Welcome to the Harmon Gallery. I'm Denise, and I'll be showing you our newest exhibition.", "하먼 미술관에 오신 것을 환영합니다. 저는 데니스이고 새 전시를 안내하겠습니다."],
    ["The paintings you'll see today were all done by Arthur Bell, who was born in this very town.", "오늘 보실 그림은 모두 바로 이 마을에서 태어난 아서 벨의 작품입니다."],
    ["Bell worked as a mail carrier for thirty years and painted only in the evenings.", "벨은 30년 동안 집배원으로 일하며 저녁에만 그림을 그렸습니다."],
    ["Nobody outside his family knew about his art until his daughter gave it to us last year.", "작년에 딸이 저희에게 기증할 때까지 가족 말고는 아무도 그의 그림을 몰랐습니다."],
    ["You're welcome to take photos, but please turn off your flash.", "사진을 찍으셔도 되지만 플래시는 꺼 주세요."],
    ["Let's begin in the room on the left with his earliest works.", "왼쪽 방의 초기 작품부터 시작하겠습니다."]], [
    [DETAIL, "What was Arthur Bell's job?", ["He delivered mail.", "He taught painting.", "He managed a gallery.", "He took photographs."], "30년 동안 mail carrier(집배원)로 일했다고 했어요. 그림은 저녁에만 그렸어요.", "mail carrier", "집배원"],
    [DETAIL, "How did the gallery get the paintings?", ["From a family member", "From another museum", "From an online sale", "From the artist himself"], "작년에 딸이 기증했다고 했어요. daughter를 family member로 바꿔 말했어요.", "exhibition", "전시회"],
    [DETAIL, "What are listeners asked to do?", ["Turn off a camera feature", "Leave their bags at the door", "Speak quietly", "Stay with a partner"], "사진은 찍어도 되지만 플래시는 끄라고 했어요. 플래시는 카메라의 기능이에요.", "flash", "(카메라) 플래시"]]],
  [A, "직원 회의 - 회사 합병", "W", [
    ["I know there's been a lot of talk about our merger with Denholm Software, so I'd like to clear a few things up.", "덴홀름 소프트웨어와의 합병에 대해 말이 많은 것을 압니다. 그래서 몇 가지를 분명히 하고 싶습니다."],
    ["First, nobody's job is at risk. We're joining forces because our products complement each other.", "우선, 누구의 일자리도 위험하지 않습니다. 두 회사의 제품이 서로를 보완하기 때문에 힘을 합치는 것입니다."],
    ["Second, our name will stay the same, at least through the end of next year.", "둘째, 우리 회사 이름은 적어도 내년 말까지 그대로입니다."],
    ["What will change is where some of you sit. The two design teams will share the fourth floor from June.", "바뀌는 것은 일부의 자리입니다. 6월부터 두 디자인팀이 4층을 함께 씁니다."],
    ["You're bound to have questions I haven't covered.", "제가 말씀드리지 않은 질문이 분명히 있을 겁니다."],
    ["Write them on the cards in front of you, and I'll go through them after the break.", "앞에 있는 카드에 적어 주시면 쉬는 시간 뒤에 답하겠습니다."]], [
    [MAIN, "Why is the speaker addressing the listeners?", ["To respond to rumors", "To introduce a new product", "To announce job openings", "To explain a design problem"], "합병에 대해 말이 많아서 분명히 하고 싶다고 했어요. 떠도는 소문에 답하려는 거예요.", "clear up", "(오해를) 풀다"],
    [DETAIL, "What does the speaker say will happen in June?", ["Two teams will work in the same area.", "The company will get a new name.", "A building will be sold.", "Some positions will be cut."], "두 디자인팀이 6월부터 4층을 함께 쓴다고 했어요. 이름은 내년 말까지 그대로이고 일자리도 안전해요.", "merger", "합병"],
    [NEXT, "What are listeners asked to do?", ["Submit questions in writing", "Return to their desks", "Vote on a new name", "Read a report during the break"], "앞에 있는 카드에 질문을 적으라고 했어요. 답은 쉬는 시간 뒤에 해 준다고 했어요.", "go through", "하나씩 살펴보다"]]],
  [A, "팟캐스트 - 초대 손님 소개", "M", [
    ["You're listening to Open for Business, the podcast for people who run small companies.", "작은 회사를 운영하는 분들을 위한 팟캐스트 '오픈 포 비즈니스'입니다."],
    ["My guest today is Leila Haddad, whose soap company nearly went under four years ago.", "오늘 손님은 4년 전 비누 회사가 문을 닫을 뻔했던 레일라 하다드 씨입니다."],
    ["At the time, she was selling more than sixty products, and most of them were losing money.", "당시 60가지가 넘는 제품을 팔았는데 대부분 손해를 보고 있었죠."],
    ["So she did something that sounded crazy: she stopped making all but five.", "그래서 말도 안 되는 것 같은 일을 했습니다. 다섯 가지만 남기고 모두 그만 만들었어요."],
    ["Today, she ships to eleven countries, and her new book tells the whole story.", "지금은 11개국에 수출하고, 새 책에 그 이야기를 모두 담았습니다."],
    ["We'll get to that conversation in a moment, but first, a word from our sponsor.", "잠시 뒤 이야기를 나누겠습니다. 먼저 후원사의 광고를 들으시죠."]], [
    [INFER, "Who is the podcast intended for?", ["Business owners", "Book publishers", "Travel agents", "Soap collectors"], "작은 회사를 운영하는 사람들을 위한 방송이라고 했어요. 비누는 오늘 손님이 만드는 제품이에요.", "run", "운영하다"],
    [DETAIL, "How did Ms. Haddad save her company?", ["By offering fewer products", "By raising her prices", "By borrowing money", "By moving to another country"], "다섯 가지만 남기고 모두 그만 만들었다고 했어요. all but five는 '다섯을 뺀 전부'라는 뜻이에요.", "go under", "망하다"],
    [NEXT, "What will listeners most likely hear next?", ["An advertisement", "An interview", "A chapter of a book", "A list of countries"], "a word from our sponsor는 후원사 광고를 뜻해요. 대화는 그 뒤에 나와요.", "sponsor", "후원사"]]],
  [A, "은퇴 기념 연설", "M", [
    ["Good evening, everyone. We're here tonight to celebrate Margaret Lowe.", "안녕하세요, 여러분. 오늘 밤 우리는 마거릿 로를 축하하러 모였습니다."],
    ["When she joined us twenty-six years ago, this airline had four planes and one telephone.", "26년 전 입사했을 때 우리 항공사에는 비행기 네 대와 전화 한 대가 있었습니다."],
    ["She answered that phone. Within ten years, she was running our entire customer service operation.", "그 전화를 받던 사람이 마거릿입니다. 10년 안에 고객 서비스 전체를 이끌게 되었죠."],
    ["Many of you were trained by her, and I suspect you still hear her voice when a customer raises theirs.", "많은 분이 마거릿에게 교육을 받았죠. 고객이 목소리를 높이면 아직도 마거릿의 목소리가 들릴 겁니다."],
    ["Margaret tells me she's going to spend the summer sailing. I'd say she has earned it.", "마거릿은 여름 내내 배를 탈 거라고 합니다. 그럴 자격이 충분하죠."],
    ["Before we invite her up here, let's watch a short video that her team has put together.", "마거릿을 모시기 전에 팀이 준비한 짧은 영상을 보겠습니다."]], [
    [MAIN, "What is the purpose of the speech?", ["To honor a retiring employee", "To welcome a new manager", "To train customer service staff", "To celebrate the purchase of a plane"], "26년 일한 마거릿을 축하하는 자리이고 여름 계획까지 말하므로 은퇴 기념 연설이에요.", "celebrate", "축하하다, 기념하다"],
    [INFER, "What does the speaker imply about the airline?", ["It has grown a great deal.", "It has moved its headquarters.", "It has too few telephones.", "It is changing its name."], "예전에는 비행기 네 대와 전화 한 대뿐이었다고 했어요. 지금은 훨씬 커졌다는 뜻이 담겨 있어요.", "operation", "운영 (부문)"],
    [NEXT, "What will happen next?", ["A video will be shown.", "A dinner will be served.", "Ms. Lowe will give a talk.", "A prize will be awarded."], "마거릿을 부르기 전에(Before) 짧은 영상을 보자고 했으므로 영상이 먼저예요.", "put together", "만들다, 준비하다"]]],
];

const questions = (qs) => qs.map(([category, question, choices, explanation_ko, key_word, key_word_ko, graphic]) =>
  ({ question, category, choices, answer_index: 0, explanation_ko, key_word, key_word_ko, ...(graphic && { graphic }) }));
const talk = (bank, level, setting_ko, lines, qs) => ({
  bank, level, setting_ko, lines: lines.map(([speaker, text]) => ({ speaker, text })),
  script_ko: lines.map(([speaker, , ko]) => `${speaker}: ${ko}`).join("\n"), questions: questions(qs),
});

export const LC3 = RAW3.map(([level, setting, lines, qs], i) => talk(`lc3-${i + 1}`, level, setting, lines, qs));
export const LC4 = RAW4.map(([level, setting, who, lines, qs], i) => talk(`lc4-${i + 1}`, level, setting, lines.map((l) => [who, ...l]), qs));
