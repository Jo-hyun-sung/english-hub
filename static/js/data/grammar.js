// 📘 문법 레슨 (직접 쓴 고정 내용: 빠르고 정확하며 AI 사용량이 들지 않는다)
// 표기: **강조** → 형광펜. 각 레슨은 설명 → 실수 → 해석할 때 → 확인 문제 → 써 보기 → 토익 연습으로 이어진다.
//
// points: [{ h, body, ex: [[영어, 한국어], ...] }]
// mistakes: [[틀린 문장, 맞는 문장, 이유]]
// read: { tip, chunks: [[영어 덩어리, 뜻]], natural }  ← 해석(읽기)와 연결
// write: [[한국어, 모범 답안, 힌트]]                     ← 쓰기와 연결
// quiz: [[문제, [보기], 정답 번호, 해설]]
// focus: 토익 Part 5 집중 유형, keys: 다른 화면에서 이 레슨을 찾을 때 쓰는 낱말

export const STAGES = [
  ["basic", "1단계", "문장의 기본", "영어 문장이 어떻게 생겼는지부터"],
  ["verb", "2단계", "동사 익히기", "언제, 어떻게 했는지 동사로 말하기"],
  ["toeic", "3단계", "토익 단골 문법", "Part 5에 가장 많이 나오는 것들"],
  ["expand", "4단계", "문장 넓히기", "긴 문장을 읽고 쓰는 힘"],
];

export const LESSONS = [
  // ─────────────────────────── 1단계 ───────────────────────────
  {
    id: "sentence", stage: "basic", title: "문장의 뼈대: 주어 + 동사",
    summary: "영어는 '누가 + 한다'를 먼저 말하고, 나머지는 뒤에 붙여요.",
    why: "한국어는 '나는 커피를 마신다'처럼 동사가 맨 끝이지만, 영어는 '나는 마신다 커피를'처럼 동사가 두 번째예요. 이 순서만 알아도 긴 문장이 훨씬 쉽게 보여요.",
    points: [
      { h: "기본 순서: 주어 → 동사 → 나머지", body: "영어 문장에는 주어(누가)와 동사(한다)가 반드시 하나씩 있어요. 목적어(무엇을)나 장소·시간은 동사 뒤에 와요.",
        ex: [["**I** **drink** coffee every morning.", "나는 / 마신다 / 커피를 / 매일 아침"], ["**The meeting** **starts** at 9.", "회의는 / 시작한다 / 9시에"]] },
      { h: "주어 자리에는 명사, 동사 자리에는 동사", body: "주어는 사람·사물 이름(명사)이나 I, she 같은 대명사예요. 동사는 '~하다, ~이다'에 해당하는 말이에요. 한 문장에 동사가 없으면 문장이 아니에요.",
        ex: [["**She** **works** at a bank.", "그녀는 은행에서 일한다."], ["**Our team** **finished** the project.", "우리 팀은 그 프로젝트를 끝냈다."]] },
      { h: "동사 뒤 두 가지 모양", body: "동사 뒤에는 '무엇을'(목적어)이 오거나, be동사처럼 주어를 설명하는 말(보어)이 와요.",
        ex: [["He **bought** **a new laptop**.", "그는 새 노트북을 샀다. (무엇을 → 목적어)"], ["The room **is** **quiet**.", "그 방은 조용하다. (주어 설명 → 보어)"]] },
    ],
    mistakes: [
      ["I coffee drink.", "I drink coffee.", "한국어 순서대로 쓰면 안 돼요. 동사(drink)는 주어 바로 뒤!"],
      ["Very busy today.", "I am very busy today.", "영어는 주어와 동사를 빼지 않아요. 한국어처럼 '오늘 바빠'라고 줄이지 않아요."],
    ],
    read: { tip: "긴 문장을 만나면 먼저 동사를 찾고, 그 앞을 주어로 묶으세요. 그다음 동사 뒤를 '무엇을 / 어디서 / 언제' 순서로 끊어 읽어요.",
      chunks: [["The new manager", "새 매니저는"], ["sent", "보냈다"], ["an email", "이메일을"], ["to all employees", "모든 직원에게"], ["yesterday.", "어제"]],
      natural: "새 매니저는 어제 모든 직원에게 이메일을 보냈다." },
    write: [["나는 매일 영어를 공부한다.", "I study English every day.", "주어 I → 동사 study → 무엇을"], ["그 가게는 10시에 문을 연다.", "The store opens at 10.", "주어가 the store 하나라 opens"], ["우리는 점심을 먹었다.", "We had lunch.", "먹었다 = had (또는 ate)"]],
    quiz: [
      ["알맞은 순서는?", ["I English like.", "I like English.", "Like I English.", "English I like."], 1, "주어(I) → 동사(like) → 목적어(English) 순서예요."],
      ["빈칸에 들어갈 말은? The bus ___ at 8.", ["leaves", "leaving", "to leave", "leave to"], 0, "문장에는 동사가 꼭 있어야 해요. 주어가 the bus 하나라 leaves."],
      ["이 문장의 동사는? Our office moved to Seoul last year.", ["office", "moved", "Seoul", "year"], 1, "'옮겼다'에 해당하는 moved가 동사예요. 그 앞 Our office가 주어."],
      ["문장으로 완성된 것은?", ["Very tired.", "The new printer.", "The printer works well.", "Works well."], 2, "주어(The printer)와 동사(works)가 모두 있어야 문장이에요."],
    ],
    focus: "문장 구조와 동사 자리", keys: ["문장 구조", "문장 성분", "주어", "어순", "5형식", "목적어", "보어"],
    toeic: "토익 Part 5에서 빈칸 문장에 동사가 없으면 정답은 동사예요. 먼저 '이 문장의 동사가 있나?'부터 확인하세요.",
  },
  {
    id: "be", stage: "basic", title: "be동사와 일반동사",
    summary: "'~이다/있다'는 be동사, '~하다'는 일반동사. 둘을 같이 쓰지 않아요.",
    why: "초보자가 가장 많이 하는 실수가 'I am go'처럼 두 동사를 겹쳐 쓰는 거예요. 둘의 역할만 구분하면 바로 고쳐져요.",
    points: [
      { h: "be동사: am / is / are (과거 was / were)", body: "주어가 '어떤 상태인지, 무엇인지, 어디 있는지' 말해요. I → am, he/she/it·한 개 → is, you·we·they·여러 개 → are.",
        ex: [["I **am** a student.", "나는 학생이다."], ["The files **are** on the desk.", "그 파일들은 책상 위에 있다."]] },
      { h: "일반동사: 행동을 나타내는 동사", body: "go, work, eat, like처럼 움직임·생각을 나타내요. 주어가 he/she/it이고 현재면 끝에 -s를 붙여요.",
        ex: [["I **work** in Seoul.", "나는 서울에서 일한다."], ["She **works** in Busan.", "그녀는 부산에서 일한다. (3인칭 단수 -s)"]] },
      { h: "한 문장에 주인공 동사는 하나", body: "be동사와 일반동사를 나란히 쓰지 않아요. 예외는 진행형(am going)과 수동태(is made)처럼 정해진 모양뿐이에요.",
        ex: [["I **go** to school.", "나는 학교에 간다. (I am go ✗)"], ["I **am going** to school.", "나는 학교에 가는 중이다. (진행형은 be + -ing)"]] },
    ],
    mistakes: [
      ["I am go to work.", "I go to work.", "go가 이미 동사라 am이 필요 없어요."],
      ["He is like music.", "He likes music.", "'좋아한다'는 일반동사 like. 3인칭 단수라 likes."],
      ["They is busy.", "They are busy.", "주어가 여러 명이면 are."],
    ],
    read: { tip: "is/are/was 뒤에 형용사나 명사가 오면 '~이다/~하다(상태)'로, 장소가 오면 '~에 있다'로 해석해요.",
      chunks: [["The conference room", "회의실은"], ["is", "있다"], ["on the third floor.", "3층에"]],
      natural: "회의실은 3층에 있다." },
    write: [["나는 피곤하다.", "I am tired.", "상태 → be동사"], ["그는 매일 운동한다.", "He exercises every day.", "행동 → 일반동사, he라서 -s"], ["그 상자들은 무겁다.", "The boxes are heavy.", "여러 개 → are"]],
    quiz: [
      ["빈칸에 알맞은 것은? My brother ___ a doctor.", ["am", "is", "are", "be"], 1, "my brother는 한 사람(3인칭 단수) → is"],
      ["올바른 문장은?", ["She is work here.", "She works here.", "She work here.", "She working here."], 1, "일반동사 work만 쓰고, 3인칭 단수라 works."],
      ["빈칸에 알맞은 것은? We ___ in the office yesterday.", ["was", "were", "are", "is"], 1, "어제(과거) + we → were"],
      ["올바른 문장은?", ["I am like coffee.", "I likes coffee.", "I like coffee.", "I am likes coffee."], 2, "like가 동사이므로 am은 빼요. 주어 I는 -s 없이 like."],
    ],
    focus: "be동사와 일반동사 구별", keys: ["be동사", "일반동사", "am", "is/are", "3인칭 단수"],
    toeic: "주어가 3인칭 단수(the company, each employee)면 현재 동사에 -s! 토익은 이 -s 하나로 정답을 가르는 문제가 많아요.",
  },
  {
    id: "negq", stage: "basic", title: "부정문과 의문문",
    summary: "부정은 not, 질문은 순서를 바꾸거나 do를 앞으로 보내요.",
    why: "회화의 절반은 질문하고 대답하기예요. 토익 LC Part 2도 전부 질문-응답이라, 질문 모양을 알면 듣기가 쉬워져요.",
    points: [
      { h: "be동사·조동사 문장: 뒤에 not, 앞으로 빼서 질문", body: "is, are, can, will 같은 말은 바로 뒤에 not을 붙이면 부정, 주어 앞으로 보내면 질문이 돼요.",
        ex: [["The report **is not** ready.", "보고서가 준비되지 않았다."], ["**Can** you **help** me?", "저를 도와줄 수 있나요?"]] },
      { h: "일반동사 문장: do / does / did의 도움", body: "일반동사는 do(현재), does(he/she/it 현재), did(과거)를 써요. 이때 뒤의 동사는 원래 모양(원형)으로 돌아가요.",
        ex: [["I **don't** **like** spicy food.", "나는 매운 음식을 좋아하지 않는다."], ["**Did** you **send** the file?", "그 파일 보냈어요? (sent ✗ → send)"]] },
      { h: "의문사 질문: 의문사 + 질문 순서", body: "Who(누가) What(무엇) When(언제) Where(어디) Why(왜) How(어떻게)를 맨 앞에 두고, 그 뒤는 보통 질문 순서예요.",
        ex: [["**Where** **is** the meeting?", "회의는 어디서 해요?"], ["**When** **did** she **arrive**?", "그녀는 언제 도착했어요?"]] },
    ],
    mistakes: [
      ["He don't know.", "He doesn't know.", "he/she/it이면 does + not."],
      ["Did you sent it?", "Did you send it?", "did가 과거를 맡으니 뒤 동사는 원형 send."],
      ["Where you live?", "Where do you live?", "일반동사 질문에는 do가 필요해요."],
    ],
    read: { tip: "질문은 맨 앞 의문사가 핵심이에요. 토익 듣기에서는 첫 단어(When/Where/Who)만 정확히 들어도 오답 2개를 지울 수 있어요.",
      chunks: [["Why", "왜"], ["did the client", "고객이"], ["cancel", "취소했나요"], ["the order?", "주문을"]],
      natural: "고객은 왜 주문을 취소했나요?" },
    write: [["나는 오늘 바쁘지 않다.", "I am not busy today.", "be동사 뒤에 not"], ["그녀는 고기를 먹지 않는다.", "She doesn't eat meat.", "she → doesn't + 원형"], ["당신은 어디서 일하나요?", "Where do you work?", "의문사 + do + 주어 + 동사"]],
    quiz: [
      ["빈칸에 알맞은 것은? She ___ like coffee.", ["don't", "doesn't", "isn't", "not"], 1, "she + 일반동사 부정 → doesn't"],
      ["올바른 질문은?", ["Called you him?", "Did you called him?", "Did you call him?", "Do you called him?"], 2, "Did + 주어 + 동사원형"],
      ["'When does the store open?'에 알맞은 대답은?", ["At the corner.", "At 9 a.m.", "Yes, it does.", "Mr. Park."], 1, "When(언제)에는 시간으로 대답해요. 토익 Part 2 핵심!"],
      ["빈칸에 알맞은 것은? ___ is responsible for the budget?", ["Who", "Where", "When", "How"], 0, "'누가 책임자인가요?' → Who"],
    ],
    focus: "의문문과 부정문", keys: ["의문문", "부정문", "의문사", "do/does", "조동사 도치", "질문"],
    toeic: "LC Part 2는 의문사로 시작하는 질문이 절반 가까이예요. When에 장소, Where에 시간으로 답한 보기는 바로 지우세요.", lc: "2",
  },
  {
    id: "noun", stage: "basic", title: "명사와 관사: a / an / the",
    summary: "셀 수 있는 명사 하나는 a/an, 서로 아는 그것은 the.",
    why: "한국어에는 관사가 없어서 가장 헷갈려요. 완벽할 필요는 없지만, 세 가지 규칙만 알면 대부분 맞힐 수 있어요.",
    points: [
      { h: "셀 수 있는 명사: 하나면 a/an, 여럿이면 -s", body: "book, desk, employee처럼 하나, 둘 셀 수 있으면 혼자 쓰지 않아요. a book 또는 books. 모음 소리로 시작하면 an (an hour, an email).",
        ex: [["I need **a pen**.", "펜이 하나 필요해요."], ["We hired **two engineers**.", "우리는 엔지니어 두 명을 채용했다."]] },
      { h: "셀 수 없는 명사: a도 -s도 없이", body: "information, advice, equipment, furniture, water처럼 덩어리로 보는 말은 a를 붙이지 않고 복수형도 없어요. 양은 much, a lot of, some으로.",
        ex: [["Thank you for **the information**.", "정보 감사합니다. (informations ✗)"], ["We bought **some new equipment**.", "새 장비를 좀 샀다."]] },
      { h: "the: 듣는 사람도 아는 '그것'", body: "이미 말한 것, 하나뿐인 것, 서로 아는 것에 the를 써요. 처음 꺼낼 때는 a, 다시 말할 때는 the.",
        ex: [["I ordered **a** laptop. **The** laptop arrived today.", "노트북을 하나 주문했다. 그 노트북이 오늘 왔다."], ["Please close **the** door.", "(이 방의) 문 좀 닫아 주세요."]] },
    ],
    mistakes: [
      ["I have question.", "I have a question.", "셀 수 있는 명사 하나는 a가 필요해요."],
      ["Can you give me some advices?", "Can you give me some advice?", "advice는 셀 수 없어서 -s를 붙이지 않아요."],
      ["She is a engineer.", "She is an engineer.", "engineer는 모음 소리로 시작 → an"],
    ],
    read: { tip: "a/an은 '어떤 하나의'라서 보통 해석하지 않아도 돼요. the는 '그'로 해석하면 앞 내용과 연결돼요.",
      chunks: [["A customer", "한 고객이"], ["left", "두고 갔다"], ["an umbrella.", "우산을"], ["The umbrella", "그 우산은"], ["is", "있다"], ["at the front desk.", "안내 데스크에"]],
      natural: "한 고객이 우산을 두고 갔다. 그 우산은 안내 데스크에 있다." },
    write: [["나는 차가 한 대 있다.", "I have a car.", "하나 → a"], ["그 정보는 유용했다.", "The information was useful.", "information은 셀 수 없음"], ["우리는 새 직원 세 명이 필요하다.", "We need three new employees.", "여럿 → -s"]],
    quiz: [
      ["빈칸에 알맞은 것은? I waited for ___ hour.", ["a", "an", "the", "(없음)"], 1, "hour는 h가 소리 나지 않아 '아워' → an"],
      ["올바른 것은?", ["many furnitures", "a furniture", "much furniture", "furnitures"], 2, "furniture는 셀 수 없어서 much와 써요."],
      ["빈칸에 알맞은 것은? Please send me ___ report you mentioned.", ["a", "an", "the", "(없음)"], 2, "'당신이 말한 그' 보고서 → 서로 아는 것이라 the"],
      ["올바른 문장은?", ["He is manager.", "He is a manager.", "He is an manager.", "He is managers."], 1, "셀 수 있는 명사 하나 → a manager"],
    ],
    focus: "명사와 관사", keys: ["관사", "셀 수 있는", "셀 수 없는", "가산명사", "불가산", "a/an", "단수/복수 명사"],
    toeic: "토익은 빈칸 앞에 a/an/the가 있으면 빈칸은 명사(또는 형용사+명사)예요. 관사는 '명사가 온다'는 신호!",
  },
  {
    id: "pronoun", stage: "basic", title: "대명사: I / my / me / mine / myself",
    summary: "같은 '나'도 자리에 따라 모양이 바뀌어요.",
    why: "토익 Part 5에 거의 매번 나오는 쉬운 점수 문제예요. 표 하나만 외우면 돼요.",
    points: [
      { h: "자리별 모양", body: "주어 자리 I/he/she/we/they, 명사 앞 my/his/her/our/their(~의), 동사·전치사 뒤 me/him/her/us/them(~을/에게), '~의 것' mine/his/hers/ours/theirs.",
        ex: [["**She** called **her** manager.", "그녀는 자기 매니저에게 전화했다."], ["The manager called **her**.", "매니저가 그녀에게 전화했다."]] },
      { h: "-self: 주어가 자기 자신에게 할 때, 또는 '직접'", body: "주어와 목적어가 같은 사람이면 myself, himself, themselves. by oneself는 '혼자서'.",
        ex: [["He introduced **himself**.", "그는 자기소개를 했다."], ["I fixed it **myself**.", "내가 직접 고쳤다."]] },
      { h: "it / its / it's 구별", body: "its는 '그것의', it's는 it is를 줄인 말이에요. 회사·제품은 보통 it으로 받아요.",
        ex: [["The company changed **its** logo.", "그 회사는 자사 로고를 바꿨다."], ["**It's** a great idea.", "좋은 생각이에요. (= It is)"]] },
    ],
    mistakes: [
      ["Me and my friend went there.", "My friend and I went there.", "주어 자리에는 I. 다른 사람을 먼저 쓰는 게 예의예요."],
      ["The company announced it's new product.", "The company announced its new product.", "'그 회사의' → its (it's = it is)"],
    ],
    read: { tip: "he, it, they를 보면 '앞에서 누구/무엇이었지?'를 바로 확인하세요. 독해 문제의 정답 근거가 대명사로 연결되는 경우가 많아요.",
      chunks: [["Ms. Lee", "이 씨는"], ["met", "만났다"], ["the clients", "고객들을"], ["and showed them", "그리고 그들에게 보여 주었다"], ["her plan.", "자신의 계획을"]],
      natural: "이 씨는 고객들을 만나 자신의 계획을 보여 주었다. (them = the clients, her = Ms. Lee)" },
    write: [["그는 그의 차를 팔았다.", "He sold his car.", "명사 앞 '~의' → his"], ["그녀가 우리를 도와주었다.", "She helped us.", "동사 뒤 → us"], ["이 가방은 내 것이다.", "This bag is mine.", "'~의 것' → mine"]],
    quiz: [
      ["빈칸에 알맞은 것은? Mr. Kim will present ___ ideas at the meeting.", ["he", "his", "him", "himself"], 1, "명사 ideas 앞 '그의' → his"],
      ["빈칸에 알맞은 것은? Please contact ___ if you have questions.", ["we", "our", "us", "ours"], 2, "동사 contact 뒤 목적어 → us"],
      ["빈칸에 알맞은 것은? The designers completed the project by ___.", ["they", "them", "their", "themselves"], 3, "by oneself = 혼자서/스스로 → by themselves"],
      ["빈칸에 알맞은 것은? The hotel is famous for ___ view.", ["it", "its", "it's", "itself"], 1, "'호텔의' 전망 → its"],
    ],
    focus: "대명사 격", keys: ["대명사", "소유격", "목적격", "재귀대명사", "인칭", "its"],
    toeic: "빈칸 뒤에 명사가 있으면 소유격(his/their), 동사·전치사 뒤 빈칸이면 목적격(him/them), by 뒤 빈칸은 -self가 정답인 경우가 많아요.",
  },

  // ─────────────────────────── 2단계 ───────────────────────────
  {
    id: "tense", stage: "verb", title: "기본 시제: 현재 · 과거 · 미래",
    summary: "동사 모양으로 '언제'를 말해요. 시간 표현이 힌트!",
    why: "한국어는 '-ㄴ다/-었다/-ㄹ 거다'로 시간을 바꾸듯, 영어는 동사 모양을 바꿔요. 토익 Part 5의 단골 유형이에요.",
    points: [
      { h: "현재: 습관, 늘 그런 일", body: "매일·보통 하는 일, 변하지 않는 사실. he/she/it이면 -s.",
        ex: [["She **takes** the subway every day.", "그녀는 매일 지하철을 탄다."], ["The store **opens** at 10.", "그 가게는 10시에 연다."]] },
      { h: "과거: 이미 끝난 일", body: "보통 -ed를 붙이고(worked), 불규칙 동사는 따로 외워요(go→went, buy→bought, send→sent, make→made).",
        ex: [["We **met** the client yesterday.", "우리는 어제 고객을 만났다."], ["The price **increased** last month.", "가격이 지난달에 올랐다."]] },
      { h: "미래: will 또는 be going to + 동사원형", body: "will은 '~할 것이다/~하겠다', be going to는 이미 계획된 일에 많이 써요. 뒤에는 항상 동사원형.",
        ex: [["I **will call** you tomorrow.", "내일 전화할게요."], ["They **are going to open** a new branch.", "그들은 새 지점을 열 예정이다."]] },
    ],
    mistakes: [
      ["I go there yesterday.", "I went there yesterday.", "yesterday(과거) → went"],
      ["He will comes tomorrow.", "He will come tomorrow.", "will 뒤는 항상 동사원형"],
      ["She work here.", "She works here.", "현재 + she → works"],
    ],
    read: { tip: "문장에서 yesterday, last, ago(과거) / every, usually(현재) / tomorrow, next, soon(미래) 같은 시간 표현을 먼저 찾으면 시제가 바로 보여요.",
      chunks: [["Last week,", "지난주에"], ["the company", "회사는"], ["launched", "출시했다"], ["a new app,", "새 앱을"], ["and it will add", "그리고 추가할 것이다"], ["more features", "더 많은 기능을"], ["next month.", "다음 달에"]],
      natural: "지난주 회사는 새 앱을 출시했고, 다음 달에 기능을 더 추가할 것이다." },
    write: [["나는 보통 7시에 일어난다.", "I usually get up at 7.", "습관 → 현재"], ["우리는 지난주에 회의를 했다.", "We had a meeting last week.", "have → had"], ["그녀는 내일 서울에 갈 것이다.", "She will go to Seoul tomorrow.", "will + 원형"]],
    quiz: [
      ["빈칸에 알맞은 것은? The shipment ___ two days ago.", ["arrives", "arrived", "will arrive", "arriving"], 1, "ago(전에) → 과거 arrived"],
      ["빈칸에 알맞은 것은? Ms. Park ___ the results next Monday.", ["announced", "announce", "will announce", "announcing"], 2, "next Monday(미래) → will announce"],
      ["빈칸에 알맞은 것은? The library usually ___ at 6 p.m.", ["close", "closes", "to close", "closing"], 1, "usually(습관) + 주어 단수 → closes"],
      ["올바른 문장은?", ["I buyed a ticket.", "I bought a ticket.", "I buy a ticket yesterday.", "I will bought a ticket."], 1, "buy의 과거는 불규칙 bought"],
    ],
    focus: "동사 시제", keys: ["시제", "과거", "미래", "현재형", "will", "tense"],
    toeic: "시제 문제는 보기만 보지 말고 문장 안의 시간 표현(last year, by next week, since 2020)을 찾으세요. 그게 정답 열쇠예요.",
  },
  {
    id: "perfect", stage: "verb", title: "진행형과 현재완료",
    summary: "be + -ing는 '하는 중', have + p.p.는 '과거부터 지금까지'.",
    why: "현재완료는 한국어에 딱 맞는 말이 없어서 어렵게 느껴져요. '과거 일이 지금까지 이어진다'는 그림 하나만 기억하면 돼요.",
    points: [
      { h: "진행형: be동사 + 동사-ing", body: "지금(또는 그때) 하고 있는 중인 일. 가까운 미래 계획에도 써요.",
        ex: [["I **am working** on the report now.", "지금 보고서 작업 중이에요."], ["We **are meeting** the client tomorrow.", "내일 고객을 만날 예정이에요."]] },
      { h: "현재완료: have/has + p.p.(과거분사)", body: "과거에 시작한 일이 지금까지 이어지거나, 과거 일의 결과가 지금 남아 있을 때. for(~동안), since(~부터), already, yet, ever와 자주 써요.",
        ex: [["She **has worked** here **for** five years.", "그녀는 5년 동안 여기서 일해 왔다. (지금도 일함)"], ["I **have** already **sent** the file.", "파일을 이미 보냈어요. (그래서 지금 그쪽에 있음)"]] },
      { h: "과거 vs 현재완료", body: "yesterday, last year, ago처럼 '끝난 때'가 분명하면 과거만 써요. 현재완료는 정확한 과거 시점과 함께 못 써요.",
        ex: [["I **lost** my key yesterday.", "어제 열쇠를 잃어버렸다. (have lost yesterday ✗)"], ["I **have lost** my key.", "열쇠를 잃어버렸다. (그래서 지금 없다)"]] },
    ],
    mistakes: [
      ["I have finished it yesterday.", "I finished it yesterday.", "yesterday처럼 끝난 시점이 있으면 과거"],
      ["She is work now.", "She is working now.", "진행형은 be + -ing"],
      ["I live here since 2020.", "I have lived here since 2020.", "since(~부터 지금까지) → 현재완료"],
    ],
    read: { tip: "has/have + p.p.는 '~해 왔다', '~했다(그래서 지금 ~이다)'로 해석해요. 'for + 기간'은 '~동안', 'since + 시점'은 '~부터'.",
      chunks: [["Sales", "매출이"], ["have increased", "증가해 왔다"], ["by 20 percent", "20퍼센트"], ["since January.", "1월 이후로"]],
      natural: "1월 이후로 매출이 20퍼센트 증가했다." },
    write: [["나는 지금 점심을 먹고 있다.", "I am having lunch now.", "be + -ing"], ["그는 3년 동안 영어를 공부해 왔다.", "He has studied English for three years.", "has + p.p. + for"], ["나는 이미 그 영화를 봤다.", "I have already seen the movie.", "see → seen"]],
    quiz: [
      ["빈칸에 알맞은 것은? Mr. Cho ___ at this company since 2018.", ["works", "worked", "has worked", "is work"], 2, "since(~부터 지금까지) → 현재완료"],
      ["빈칸에 알맞은 것은? Please be quiet. The manager ___ a call.", ["takes", "is taking", "has took", "take"], 1, "지금 하는 중 → 진행형"],
      ["빈칸에 알맞은 것은? We ___ the contract last Friday.", ["signed", "have signed", "are signing", "has signed"], 0, "last Friday(끝난 때) → 과거"],
      ["빈칸에 알맞은 것은? The team has ___ finished the design.", ["yet", "already", "ago", "since"], 1, "has already finished = 이미 끝냈다"],
    ],
    focus: "현재완료와 진행형 시제", keys: ["현재완료", "완료", "진행형", "have p.p", "since", "-ing 진행"],
    toeic: "since + 과거 시점, for + 기간, over the past ~ years가 보이면 현재완료(has p.p.)가 정답일 가능성이 높아요.",
  },
  {
    id: "modal", stage: "verb", title: "조동사: can · will · should · must · may",
    summary: "동사 앞에 붙어 '능력·의무·추측'을 더해요. 뒤에는 항상 동사원형.",
    why: "부탁하기(Could you~?), 제안하기(You should~)처럼 회화에서 매일 쓰는 표현이 모두 조동사예요.",
    points: [
      { h: "의미", body: "can 할 수 있다 / will ~할 것이다 / should ~하는 게 좋다 / must ~해야 한다(강한 의무) / may ~해도 된다, ~일지도 모른다.",
        ex: [["You **should** **check** your email.", "이메일을 확인하는 게 좋겠어요."], ["Employees **must** **wear** ID cards.", "직원은 신분증을 반드시 착용해야 한다."]] },
      { h: "규칙: 조동사 + 동사원형", body: "조동사 뒤에는 -s, -ed, to를 붙이지 않아요. 주어가 he여도 can은 그대로.",
        ex: [["She **can speak** Japanese.", "그녀는 일본어를 할 수 있다. (can speaks ✗)"], ["It **may rain** later.", "나중에 비가 올지도 몰라요."]] },
      { h: "공손한 부탁: Could / Would you ~?", body: "Can you보다 Could you, Would you가 더 공손해요. 회사 이메일에서는 이 표현을 많이 써요.",
        ex: [["**Could you send** me the file?", "파일 좀 보내 주실 수 있을까요?"], ["**Would you like** some coffee?", "커피 드시겠어요?"]] },
    ],
    mistakes: [
      ["He can drives.", "He can drive.", "조동사 뒤는 원형"],
      ["You must to finish it.", "You must finish it.", "must 뒤에 to를 쓰지 않아요. (have to는 to가 있어요)"],
    ],
    read: { tip: "조동사는 문장의 '말투'를 정해요. must는 규칙·공지, should는 조언, may는 추측으로 읽으면 글쓴이의 의도가 보여요.",
      chunks: [["All visitors", "모든 방문객은"], ["must sign in", "반드시 서명해야 한다"], ["at the front desk.", "안내 데스크에서"]],
      natural: "모든 방문객은 안내 데스크에서 반드시 방문 서명을 해야 한다." },
    write: [["나는 수영을 할 수 있다.", "I can swim.", "can + 원형"], ["너는 좀 쉬는 게 좋겠다.", "You should take a rest.", "조언 → should"], ["창문 좀 열어 주시겠어요?", "Could you open the window?", "공손한 부탁"]],
    quiz: [
      ["빈칸에 알맞은 것은? Applicants must ___ the form by Friday.", ["submit", "submits", "submitted", "to submit"], 0, "조동사 must 뒤 → 원형 submit"],
      ["'~해야 한다(규칙)'에 가장 알맞은 것은?", ["may", "can", "must", "would"], 2, "강한 의무·규칙 → must"],
      ["올바른 문장은?", ["She cans help you.", "She can helps you.", "She can help you.", "She can to help you."], 2, "can은 모양이 안 바뀌고 뒤는 원형"],
      ["가장 공손한 부탁은?", ["Give me the report.", "Could you give me the report?", "You give me the report.", "You must give me the report."], 1, "Could you ~? 가 공손한 부탁이에요."],
    ],
    focus: "조동사 뒤 동사원형", keys: ["조동사", "can", "should", "must", "may", "would", "could", "동사원형"],
    toeic: "빈칸 앞에 will, can, should, must 등이 있으면 정답은 동사원형이에요. 보기에서 -s, -ed, -ing를 지우세요.",
  },
  {
    id: "passive", stage: "verb", title: "수동태: be + p.p.",
    summary: "'~가 하다'가 아니라 '~되다, ~받다'를 말할 때.",
    why: "공지·안내문·뉴스는 '누가 했는지'보다 '무엇이 되었는지'가 중요해서 수동태를 아주 많이 써요. 토익 독해에도 계속 나와요.",
    points: [
      { h: "모양: be동사 + 과거분사(p.p.)", body: "주어가 행동을 '당하는' 쪽이면 수동태. 시제는 be동사로 표현해요(is made, was made, will be made).",
        ex: [["The office **is cleaned** every day.", "사무실은 매일 청소된다."], ["The meeting **was canceled**.", "회의가 취소되었다."]] },
      { h: "능동 vs 수동 고르기", body: "동사 뒤에 목적어(무엇을)가 있으면 능동, 없으면 수동일 가능성이 커요. 주어가 사람이 아니라 물건이면 수동을 의심하세요.",
        ex: [["The company **hired** ten people.", "회사가 10명을 채용했다. (목적어 ten people → 능동)"], ["Ten people **were hired**.", "10명이 채용되었다. (목적어 없음 → 수동)"]] },
      { h: "by + 행동한 사람", body: "누가 했는지 말하고 싶으면 by를 붙여요. 중요하지 않으면 생략해요.",
        ex: [["The report **was written by** Ms. Han.", "그 보고서는 한 씨가 작성했다."], ["English **is spoken** in many countries.", "영어는 많은 나라에서 쓰인다."]] },
    ],
    mistakes: [
      ["The package delivered yesterday.", "The package was delivered yesterday.", "소포는 스스로 배달하지 않아요 → 수동"],
      ["The rules are follow.", "The rules are followed.", "수동태는 be + p.p."],
    ],
    read: { tip: "be + p.p.는 '~되다/~받다'로 해석하고, by 뒤가 실제로 한 사람이에요. 해석이 어색하면 'by 뒤 사람이 ~했다'로 바꿔 읽어도 돼요.",
      chunks: [["The new policy", "새 정책은"], ["was approved", "승인되었다"], ["by the board", "이사회에 의해"], ["last week.", "지난주에"]],
      natural: "새 정책은 지난주 이사회에서 승인되었다." },
    write: [["이 다리는 1990년에 지어졌다.", "This bridge was built in 1990.", "build → built"], ["회의는 매주 월요일에 열린다.", "The meeting is held every Monday.", "hold → held"], ["그 문제는 곧 해결될 것이다.", "The problem will be solved soon.", "will be + p.p."]],
    quiz: [
      ["빈칸에 알맞은 것은? All orders ___ by our staff within 24 hours.", ["ship", "are shipped", "shipping", "are shipping"], 1, "주문은 '배송되는' 것 → 수동"],
      ["빈칸에 알맞은 것은? The manager ___ the new schedule this morning.", ["announced", "was announced", "is announced", "announcing"], 0, "뒤에 목적어(the new schedule)가 있고 매니저가 직접 발표 → 능동"],
      ["빈칸에 알맞은 것은? The building will be ___ next year.", ["renovate", "renovated", "renovating", "renovates"], 1, "will be + p.p."],
      ["빈칸에 알맞은 것은? The novel was written ___ a famous author.", ["by", "with", "at", "on"], 0, "행동한 사람 → by"],
    ],
    focus: "능동태와 수동태", keys: ["수동태", "수동", "능동", "be p.p", "과거분사", "passive"],
    toeic: "능동/수동 문제는 빈칸 뒤에 목적어가 있는지만 보세요. 목적어가 없으면 수동(be p.p.)일 확률이 높아요.",
  },
  {
    id: "agree", stage: "verb", title: "주어와 동사의 수 일치",
    summary: "동사는 '진짜 주어'에 맞춰요. 주어가 길어져도 속지 않기!",
    why: "토익은 주어와 동사 사이에 긴 말을 끼워 넣어서 헷갈리게 해요. 진짜 주어를 찾는 연습이 독해 실력도 올려 줘요.",
    points: [
      { h: "단수 주어 → 단수 동사(-s, is, was)", body: "주어가 하나면 is/was/has/동사-s, 여럿이면 are/were/have/동사원형.",
        ex: [["The **printer** **is** broken.", "그 프린터는 고장 났다."], ["The **printers** **are** broken.", "프린터들이 고장 났다."]] },
      { h: "주어 뒤에 붙은 꾸밈말은 건너뛰기", body: "of ~, in ~, with ~, who ~ 같은 꾸밈말을 괄호로 묶으면 진짜 주어가 보여요.",
        ex: [["The **list** (of new products) **is** ready.", "신제품 목록이 준비되었다. (products가 아니라 list에 맞춤)"], ["The **people** (in the office) **are** friendly.", "그 사무실 사람들은 친절하다."]] },
      { h: "each, every, everyone은 단수", body: "each employee, every room, everyone, someone은 하나로 봐서 단수 동사를 써요.",
        ex: [["**Every** room **has** a TV.", "모든 방에 TV가 있다."], ["**Each** of the members **receives** a gift.", "회원 각자가 선물을 받는다."]] },
    ],
    mistakes: [
      ["The price of the tickets are high.", "The price of the tickets is high.", "진짜 주어는 the price(단수)"],
      ["Everyone have a seat.", "Everyone has a seat.", "everyone은 단수"],
    ],
    read: { tip: "긴 주어는 '어디까지가 주어지?'가 핵심이에요. 동사(is, has, increased…)를 찾으면, 그 앞까지가 한 덩어리 주어예요.",
      chunks: [["The results", "결과는"], ["of the customer survey", "고객 설문의"], ["are", "있다"], ["on the website.", "웹사이트에"]],
      natural: "고객 설문 결과는 웹사이트에 있다." },
    write: [["그 상자 안의 서류들은 중요하다.", "The documents in the box are important.", "진짜 주어 documents(복수)"], ["모든 학생은 책이 한 권 있다.", "Every student has a book.", "every → 단수"], ["그 회사의 사장은 친절하다.", "The president of the company is kind.", "president(단수)에 맞춤"]],
    quiz: [
      ["빈칸에 알맞은 것은? The boxes in the storage room ___ empty.", ["is", "are", "was", "has"], 1, "진짜 주어는 the boxes(복수)"],
      ["빈칸에 알맞은 것은? The cost of the repairs ___ higher than expected.", ["was", "were", "are", "have"], 0, "진짜 주어는 the cost(단수)"],
      ["빈칸에 알맞은 것은? Each participant ___ a certificate.", ["receive", "receives", "are receiving", "have received"], 1, "each → 단수 동사"],
      ["빈칸에 알맞은 것은? The employees who work at night ___ extra pay.", ["gets", "get", "is getting", "has got"], 1, "주어 the employees(복수) → get"],
    ],
    focus: "주어와 동사의 수 일치", keys: ["수 일치", "수일치", "단수", "복수 동사", "주어-동사"],
    toeic: "주어와 동사 사이의 'of + 명사', 'who + ~'는 연필로 괄호를 치세요. 괄호 밖 명사가 진짜 주어예요.",
  },

  // ─────────────────────────── 3단계 ───────────────────────────
  {
    id: "adjadv", stage: "toeic", title: "형용사와 부사: 자리로 구별하기",
    summary: "명사를 꾸미면 형용사, 동사·형용사·문장을 꾸미면 부사(-ly).",
    why: "토익 Part 5에서 가장 많이 나오는 '품사 문제'예요. 뜻을 몰라도 자리만 보고 맞힐 수 있어서 점수 올리기 가장 쉬운 레슨이에요.",
    points: [
      { h: "형용사 자리: 명사 앞, be동사 뒤", body: "명사를 꾸미거나(a careful driver), be·become·seem 뒤에서 주어를 설명해요(He is careful).",
        ex: [["She is a **successful** designer.", "그녀는 성공한 디자이너다."], ["The instructions are **clear**.", "설명이 명확하다."]] },
      { h: "부사 자리: 동사 앞뒤, 형용사 앞, 문장 맨 앞", body: "대부분 형용사 + -ly(careful → carefully). '어떻게/얼마나'를 말해요. 문장이 이미 완성돼 있으면 빈칸은 부사일 가능성이 커요.",
        ex: [["Please read the contract **carefully**.", "계약서를 꼼꼼히 읽어 주세요."], ["The hotel is **extremely** popular.", "그 호텔은 굉장히 인기가 많다."]] },
      { h: "명사 자리도 함께 알기", body: "관사(a/the)나 소유격(my/its) 뒤, 전치사 뒤는 명사 자리예요. 명사 어미: -tion, -ment, -ness, -ity, -er/-or.",
        ex: [["We need your **approval**.", "당신의 승인이 필요합니다."], ["for the **improvement** of service", "서비스 개선을 위해"]] },
    ],
    mistakes: [
      ["He speaks English very good.", "He speaks English very well.", "동사(speaks)를 꾸밈 → 부사 well"],
      ["He drives careful.", "He drives carefully.", "동사(drives)를 꾸밈 → 부사"],
      ["She is very kindly.", "She is very kind.", "be동사 뒤 → 형용사"],
    ],
    read: { tip: "-ly 부사는 '~하게'로, 형용사는 '~한'으로 붙여 읽어요. 부사는 빼도 문장이 성립하니, 긴 문장에서는 부사를 잠깐 빼고 뼈대부터 보세요.",
      chunks: [["The new system", "새 시스템은"], ["has significantly", "상당히"], ["reduced", "줄였다"], ["processing time.", "처리 시간을"]],
      natural: "새 시스템은 처리 시간을 상당히 줄였다." },
    write: [["그는 조용한 사람이다.", "He is a quiet person.", "명사 앞 → 형용사"], ["그는 조용히 말했다.", "He spoke quietly.", "동사 꾸밈 → 부사"], ["이 문제는 정말 쉽다.", "This question is really easy.", "형용사 꾸밈 → 부사"]],
    quiz: [
      ["빈칸에 알맞은 것은? The staff responded ___ to the complaint.", ["quick", "quickly", "quickness", "quicker"], 1, "동사 responded를 꾸밈 → 부사"],
      ["빈칸에 알맞은 것은? We offer a ___ selection of products.", ["wide", "widely", "width", "widen"], 0, "a ___ selection: 명사 앞 → 형용사"],
      ["빈칸에 알맞은 것은? The new policy is very ___.", ["effect", "effective", "effectively", "effectiveness"], 1, "be동사 뒤 → 형용사"],
      ["빈칸에 알맞은 것은? Thank you for your ___.", ["patient", "patiently", "patience", "patients"], 2, "소유격 your 뒤 → 명사, '인내심' patience"],
    ],
    focus: "품사(형용사·부사·명사 자리)", keys: ["품사", "형용사", "부사", "-ly", "명사 자리", "어형"],
    toeic: "보기가 같은 단어의 모양만 다르다면(effect/effective/effectively) 품사 문제예요. 해석하지 말고 빈칸 앞뒤만 보세요.",
  },
  {
    id: "prep", stage: "toeic", title: "전치사: 시간과 장소",
    summary: "at은 점, on은 날·면, in은 넓은 기간·공간.",
    why: "전치사 하나로 뜻이 달라져요. 토익에서는 by/until, for/during 같은 짝을 구별하는 문제가 자주 나와요.",
    points: [
      { h: "at / on / in", body: "시간: at 3 p.m.(시각), on Monday / on May 5(요일·날짜), in May / in 2025 / in the morning(월·연도·하루 중). 장소: at the station(지점), on the wall(표면), in the room(안).",
        ex: [["The seminar starts **at** 2 p.m. **on** Friday.", "세미나는 금요일 오후 2시에 시작한다."], ["Our office is **in** Seoul.", "우리 사무실은 서울에 있다."]] },
      { h: "by vs until", body: "by는 '~까지 (끝내라)' 마감, until은 '~까지 (계속)' 지속.",
        ex: [["Submit the report **by** Friday.", "금요일까지 보고서를 제출하세요. (마감)"], ["The store is open **until** 10 p.m.", "가게는 밤 10시까지 연다. (계속)"]] },
      { h: "for vs during, 전치사 뒤에는 명사", body: "for + 숫자 기간(for two hours), during + 사건(during the meeting). 전치사 뒤에는 명사나 -ing가 와요.",
        ex: [["I waited **for** an hour.", "한 시간 동안 기다렸다."], ["Phones must be off **during** the meeting.", "회의 중에는 휴대폰을 꺼야 한다."]] },
    ],
    mistakes: [
      ["I'll see you in Monday.", "I'll see you on Monday.", "요일 → on"],
      ["Finish it until 5.", "Finish it by 5.", "마감 → by"],
      ["during three days", "for three days", "숫자 기간 → for"],
    ],
    read: { tip: "전치사는 뒤 명사와 한 덩어리로 묶어서 읽어요. 'in the meeting room'은 '회의실에서'처럼 한 번에!",
      chunks: [["The package", "소포는"], ["will arrive", "도착할 것이다"], ["at your office", "당신 사무실에"], ["by noon", "정오까지"], ["on Tuesday.", "화요일"]],
      natural: "소포는 화요일 정오까지 사무실에 도착할 것이다." },
    write: [["나는 7월에 휴가를 간다.", "I go on vacation in July.", "월 → in"], ["금요일까지 답장 주세요.", "Please reply by Friday.", "마감 → by"], ["그는 2주 동안 출장 중이었다.", "He was on a business trip for two weeks.", "숫자 기간 → for"]],
    quiz: [
      ["빈칸에 알맞은 것은? The workshop will be held ___ March 10.", ["in", "on", "at", "for"], 1, "날짜 → on"],
      ["빈칸에 알맞은 것은? Please return the form ___ the end of the week.", ["by", "until", "during", "since"], 0, "마감 → by"],
      ["빈칸에 알맞은 것은? No one may enter ___ the inspection.", ["for", "during", "while", "at"], 1, "사건(검사) 동안 → during. while은 뒤에 주어+동사"],
      ["빈칸에 알맞은 것은? The office will remain closed ___ Monday.", ["by", "until", "at", "in"], 1, "월요일까지 계속 닫음 → until"],
    ],
    focus: "전치사", keys: ["전치사", "at/on/in", "by", "until", "during", "for", "preposition"],
    toeic: "by(마감)와 until(지속)은 동사로 구별해요. submit, finish, return 같은 '끝내는' 동사면 by, remain, stay, be open이면 until.",
  },
  {
    id: "conj", stage: "toeic", title: "접속사: 문장과 문장 잇기",
    summary: "접속사 뒤에는 '주어 + 동사', 전치사 뒤에는 명사.",
    why: "두 문장을 이으면 긴 문장이 돼요. because와 because of처럼 뜻은 같은데 뒤 모양이 다른 짝이 토익 단골이에요.",
    points: [
      { h: "기본 접속사", body: "and(그리고) but(그러나) so(그래서) because(~때문에) although(~에도 불구하고) while(~하는 동안 / 반면) if(만약) when(~할 때) after/before(~후에/전에).",
        ex: [["I was tired, **so** I went home early.", "피곤해서 일찍 집에 갔다."], ["**Although** it rained, the event continued.", "비가 왔지만 행사는 계속되었다."]] },
      { h: "접속사 vs 전치사", body: "뜻이 같아도 뒤 모양이 달라요. because + 문장 / because of + 명사, although + 문장 / despite + 명사, while + 문장 / during + 명사.",
        ex: [["**Because** the road was closed, we were late.", "길이 막혀서 늦었다. (문장)"], ["**Because of** the closed road, we were late.", "막힌 길 때문에 늦었다. (명사)"]] },
      { h: "짝꿍 접속사", body: "both A and B(A와 B 둘 다), either A or B(A나 B 중 하나), neither A nor B(둘 다 아닌), not only A but also B(A뿐 아니라 B도).",
        ex: [["You can pay **either** by card **or** in cash.", "카드나 현금 중 하나로 낼 수 있어요."], ["She speaks **both** English **and** Chinese.", "그녀는 영어와 중국어 둘 다 한다."]] },
    ],
    mistakes: [
      ["Because of it was late, I took a taxi.", "Because it was late, I took a taxi.", "뒤에 주어+동사(it was) → because"],
      ["Despite it rained, we played.", "Although it rained, we played.", "문장이 오면 although"],
    ],
    read: { tip: "접속사가 나오면 문장이 둘로 나뉜다는 신호예요. 접속사 앞뒤를 각각 해석한 다음 although는 '~지만', because는 '~때문에'로 이어 붙이세요.",
      chunks: [["Although sales were low", "매출이 낮았지만"], ["in the first quarter,", "1분기에"], ["the company", "회사는"], ["made a profit", "이익을 냈다"], ["this year.", "올해"]],
      natural: "1분기 매출은 낮았지만 회사는 올해 이익을 냈다." },
    write: [["비가 와서 우리는 집에 있었다.", "Because it rained, we stayed home.", "because + 문장"], ["그는 아팠지만 출근했다.", "Although he was sick, he went to work.", "although + 문장"], ["교통 체증 때문에 늦었다.", "I was late because of the traffic.", "because of + 명사"]],
    quiz: [
      ["빈칸에 알맞은 것은? ___ the bad weather, the flight was delayed.", ["Because", "Because of", "Although", "So"], 1, "뒤에 명사(the bad weather) → because of"],
      ["빈칸에 알맞은 것은? ___ she was busy, she helped me.", ["Despite", "Although", "Because of", "During"], 1, "뒤에 문장, '바빴지만' → although"],
      ["빈칸에 알맞은 것은? You can choose either the blue one ___ the red one.", ["and", "nor", "or", "but"], 2, "either A or B"],
      ["빈칸에 알맞은 것은? Please turn off your phone ___ you are in the theater.", ["during", "while", "for", "by"], 1, "뒤에 주어+동사 → while"],
    ],
    focus: "접속사와 전치사 구별", keys: ["접속사", "접속부사", "because", "although", "despite", "while", "either", "neither", "연결어"],
    toeic: "빈칸 뒤를 보세요. 주어+동사가 있으면 접속사(because, although, while), 명사만 있으면 전치사(because of, despite, during).",
  },
  {
    id: "toing", stage: "toeic", title: "to부정사와 동명사(-ing)",
    summary: "동사를 명사처럼 쓰는 두 방법: to + 동사원형, 동사 + -ing.",
    why: "'~하는 것', '~하기 위해'를 말할 때 꼭 필요해요. 동사마다 짝이 정해져 있어서(want to, enjoy -ing) 자주 쓰는 것만 외우면 돼요.",
    points: [
      { h: "to부정사: '~하는 것, ~하기 위해, ~할'", body: "want, plan, decide, hope, need, agree 뒤에는 to + 원형. 문장 끝 to는 '~하려고'(목적)로 자주 쓰여요.",
        ex: [["We **plan to open** a store.", "우리는 매장을 열 계획이다."], ["I came here **to see** you.", "너를 보려고 여기 왔어."]] },
      { h: "동명사(-ing): '~하는 것'", body: "enjoy, finish, avoid, consider, suggest, mind 뒤에는 -ing. 전치사 뒤에도 -ing.",
        ex: [["I **enjoy reading** books.", "나는 책 읽는 것을 즐긴다."], ["Thank you **for coming**.", "와 주셔서 감사합니다. (전치사 for 뒤 -ing)"]] },
      { h: "자주 나오는 표현", body: "look forward to -ing(~을 고대하다, 여기 to는 전치사!), be used to -ing(~에 익숙하다), in order to + 원형(~하기 위해).",
        ex: [["I **look forward to hearing** from you.", "연락 기다리겠습니다."], ["**In order to save** time, we took a taxi.", "시간을 아끼려고 택시를 탔다."]] },
    ],
    mistakes: [
      ["I want going home.", "I want to go home.", "want 뒤 → to + 원형"],
      ["I finished to write the report.", "I finished writing the report.", "finish 뒤 → -ing"],
      ["I look forward to see you.", "I look forward to seeing you.", "look forward to 뒤는 -ing"],
    ],
    read: { tip: "문장 중간의 'to + 동사'는 먼저 '~하기 위해'로 해석해 보고, 어색하면 '~하는 것/~할'로 바꿔요.",
      chunks: [["The company", "회사는"], ["decided", "결정했다"], ["to hire", "채용하기로"], ["more staff", "더 많은 직원을"], ["to handle", "처리하기 위해"], ["the busy season.", "성수기를"]],
      natural: "회사는 성수기를 감당하기 위해 직원을 더 채용하기로 했다." },
    write: [["나는 영어를 배우고 싶다.", "I want to learn English.", "want to"], ["그는 담배 피우는 것을 그만두었다.", "He stopped smoking.", "stop -ing = ~하던 것을 멈추다"], ["뵙기를 고대합니다.", "I look forward to meeting you.", "to 뒤 -ing"]],
    quiz: [
      ["빈칸에 알맞은 것은? The manager agreed ___ the budget.", ["increase", "to increase", "increasing", "increased"], 1, "agree to + 원형"],
      ["빈칸에 알맞은 것은? Please avoid ___ your phone while driving.", ["use", "to use", "using", "used"], 2, "avoid + -ing"],
      ["빈칸에 알맞은 것은? We look forward to ___ with you.", ["work", "working", "worked", "works"], 1, "look forward to + -ing"],
      ["빈칸에 알맞은 것은? She went to the bank ___ money.", ["withdraw", "to withdraw", "withdrawing", "withdrawn"], 1, "'~하려고'(목적) → to + 원형"],
    ],
    focus: "to부정사와 동명사", keys: ["to부정사", "부정사", "동명사", "-ing", "to + 동사원형", "infinitive", "gerund"],
    toeic: "'want/plan/decide/hope' → to, 'enjoy/finish/avoid/consider' → -ing. 이 8개만 외워도 문제 대부분을 풀 수 있어요.",
  },
  {
    id: "participle", stage: "toeic", title: "분사: -ing와 -ed로 꾸미기",
    summary: "-ing는 '~하는(능동)', -ed(p.p.)는 '~된(수동)'.",
    why: "interesting/interested처럼 감정 단어를 틀리는 실수가 아주 많아요. 이메일에 자주 나오는 'the attached file'도 분사예요.",
    points: [
      { h: "명사를 꾸미는 -ing / -ed", body: "명사가 직접 하는 거면 -ing, 당하는 거면 -ed. a running man(달리는 남자), a broken window(깨진 창문).",
        ex: [["Please check **the attached file**.", "첨부된 파일을 확인해 주세요."], ["**The rising cost** is a problem.", "오르는 비용이 문제다."]] },
      { h: "감정: 원인은 -ing, 느끼는 사람은 -ed", body: "boring(지루하게 만드는) / bored(지루함을 느끼는). 사람이 느끼면 대부분 -ed.",
        ex: [["The movie was **boring**.", "영화가 지루했다."], ["I was **bored**.", "나는 지루했다."]] },
      { h: "명사 뒤에서 꾸미는 분사", body: "다른 말과 함께 길어지면 명사 뒤로 가요. the man standing there(저기 서 있는 남자), products made in Korea(한국에서 만들어진 제품).",
        ex: [["The woman **wearing a blue jacket** is my boss.", "파란 재킷을 입은 여자가 내 상사다."], ["Products **made in Korea** are popular.", "한국에서 만든 제품이 인기가 있다."]] },
    ],
    mistakes: [
      ["I am interesting in music.", "I am interested in music.", "내가 흥미를 느낌 → interested"],
      ["Please see the attaching document.", "Please see the attached document.", "문서는 첨부'된' 것 → attached"],
    ],
    read: { tip: "명사 바로 뒤에 -ing/-ed 덩어리가 오면 '~하는/~된'으로 명사를 꾸미게 해석해요. 앞에서부터 '명사, 그런데 ~하는'으로 읽어도 좋아요.",
      chunks: [["Customers", "고객들은"], ["waiting in line", "줄 서서 기다리는"], ["received", "받았다"], ["free drinks.", "무료 음료를"]],
      natural: "줄 서서 기다리던 고객들은 무료 음료를 받았다." },
    write: [["그 소식은 놀라웠다.", "The news was surprising.", "소식이 놀라게 함 → -ing"], ["나는 그 소식에 놀랐다.", "I was surprised at the news.", "내가 느낌 → -ed"], ["첨부된 일정표를 확인해 주세요.", "Please check the attached schedule.", "첨부된 → attached"]],
    quiz: [
      ["빈칸에 알맞은 것은? The results were very ___.", ["disappoint", "disappointing", "disappointed", "disappointment"], 1, "결과가 실망을 '주는' 것 → disappointing"],
      ["빈칸에 알맞은 것은? The ___ applicants will be contacted.", ["selection", "selecting", "selected", "selects"], 2, "지원자는 '선발된' 것 → selected"],
      ["빈칸에 알맞은 것은? The staff were ___ by the news.", ["excite", "exciting", "excited", "excitement"], 2, "직원들이 느낌 → excited"],
      ["빈칸에 알맞은 것은? Visitors ___ the factory must wear helmets.", ["enter", "entering", "entered", "entrance"], 1, "공장에 '들어가는' 방문객 → entering"],
    ],
    focus: "분사(-ing/-ed)", keys: ["분사", "현재분사", "과거분사", "-ed", "감정 형용사", "participle", "attached"],
    toeic: "꾸밈받는 명사가 '스스로 하나, 당하나'만 보세요. attached, enclosed, updated, qualified, experienced는 자주 나오는 -ed 정답이에요.",
  },

  // ─────────────────────────── 4단계 ───────────────────────────
  {
    id: "relative", stage: "expand", title: "관계대명사: who · which · that",
    summary: "명사 뒤에 문장을 붙여 '어떤 명사인지' 설명해요.",
    why: "영어 독해가 어려운 가장 큰 이유가 관계대명사예요. 한국어는 꾸미는 말이 앞에 오는데(내가 어제 산 책) 영어는 뒤에 와요(the book I bought yesterday).",
    points: [
      { h: "who(사람) / which(사물) / that(둘 다)", body: "명사 뒤에 붙어 '그런데 그 명사가 ~하는'이라는 설명을 이어요.",
        ex: [["I met a man **who** works at Google.", "구글에서 일하는 남자를 만났다."], ["This is the book **which** changed my life.", "이것이 내 인생을 바꾼 책이다."]] },
      { h: "whose: '그 명사의'", body: "뒤에 명사가 바로 와요. a company whose products are popular(제품이 인기 있는 회사).",
        ex: [["We hired a designer **whose** work won an award.", "작품이 상을 받은 디자이너를 채용했다."], ["I have a friend **whose** sister is a pilot.", "누나가 조종사인 친구가 있다."]] },
      { h: "목적어 역할이면 생략 가능", body: "뒤 문장에 주어가 따로 있으면 that/which를 빼도 돼요. the book (that) I bought.",
        ex: [["The report (**that**) you sent was helpful.", "당신이 보낸 보고서가 도움이 됐어요."], ["Is this the bag (**which**) you lost?", "이게 당신이 잃어버린 가방인가요?"]] },
    ],
    mistakes: [
      ["The man which called me is my boss.", "The man who called me is my boss.", "사람 → who"],
      ["The people who works here are kind.", "The people who work here are kind.", "who 뒤 동사는 앞 명사(people)에 맞춰요"],
    ],
    read: { tip: "관계대명사가 나오면 거꾸로 해석하지 말고 앞에서부터 끊어 읽으세요. 'the man / who works at Google' → '그 남자, 그런데 그는 구글에서 일해'. 빠르게 읽는 핵심 기술이에요.",
      chunks: [["Employees", "직원들은"], ["who want to attend", "참석하고 싶은"], ["the training", "연수에"], ["should register", "등록해야 한다"], ["by Friday.", "금요일까지"]],
      natural: "연수에 참석하려는 직원은 금요일까지 등록해야 한다." },
    write: [["나는 영어를 가르치는 친구가 있다.", "I have a friend who teaches English.", "사람 → who"], ["이것은 내가 어제 산 휴대폰이다.", "This is the phone (that) I bought yesterday.", "the phone + (that) + 주어 + 동사"], ["회의실에 있는 프린터가 고장 났다.", "The printer which is in the meeting room is broken.", "사물 → which"]],
    quiz: [
      ["빈칸에 알맞은 것은? The woman ___ is talking to Mr. Kim is our CEO.", ["which", "who", "whose", "what"], 1, "사람 → who"],
      ["빈칸에 알맞은 것은? This is the hotel ___ we stayed at last year.", ["who", "whose", "which", "what"], 2, "사물 → which (that도 가능)"],
      ["빈칸에 알맞은 것은? We need a supplier ___ prices are reasonable.", ["who", "which", "whose", "that"], 2, "뒤에 명사(prices) + '그 공급업체의' → whose"],
      ["빈칸에 알맞은 것은? Customers who ___ online receive a discount.", ["order", "orders", "ordering", "to order"], 0, "who 앞 명사 customers(복수) → order"],
    ],
    focus: "관계대명사", keys: ["관계대명사", "관계사", "who", "which", "whose", "관계절", "선행사"],
    toeic: "빈칸 앞 명사가 사람이면 who, 사물이면 which, 빈칸 뒤에 명사가 바로 오면 whose. 이 세 가지로 대부분 풀려요.",
  },
  {
    id: "compare", stage: "expand", title: "비교: -er than, the -est, as ~ as",
    summary: "둘을 비교하면 -er/more, 셋 이상 중 최고면 the -est/most.",
    why: "가격·실적·제품을 비교하는 말은 회사 이메일과 토익 그래프 문제에 계속 나와요.",
    points: [
      { h: "비교급: -er than / more ~ than", body: "짧은 단어는 -er(cheaper), 긴 단어는 more(more expensive). '~보다'는 than.",
        ex: [["This model is **cheaper than** that one.", "이 모델이 저것보다 싸다."], ["The new plan is **more effective than** the old one.", "새 계획이 예전 것보다 효과적이다."]] },
      { h: "최상급: the -est / the most", body: "셋 이상 중 가장 ~한. 보통 the가 붙고 in/of로 범위를 말해요.",
        ex: [["She is **the fastest** runner **in** the team.", "그녀는 팀에서 가장 빠른 선수다."], ["This is **the most popular** item.", "이것이 가장 인기 있는 상품이다."]] },
      { h: "as ~ as: '~만큼', 불규칙 모양", body: "as + 원래 모양 + as. 불규칙: good/well → better → best, bad → worse → worst, many/much → more → most.",
        ex: [["My bag is **as heavy as** yours.", "내 가방은 네 것만큼 무겁다."], ["Sales were **better** this year.", "올해 매출이 더 좋았다."]] },
    ],
    mistakes: [
      ["This is more cheaper.", "This is cheaper.", "-er와 more를 같이 쓰지 않아요"],
      ["He is taller than me in the class.", "He is the tallest in the class.", "반 전체 중 최고 → 최상급"],
    ],
    read: { tip: "than이 보이면 '~보다', the most/-est는 '가장 ~한'. 그래프 설명 글에서는 무엇과 무엇을 비교하는지 먼저 표시하세요.",
      chunks: [["Online sales", "온라인 매출은"], ["were", "였다"], ["twice as high as", "두 배만큼 높았다"], ["store sales", "매장 매출의"], ["last year.", "작년에"]],
      natural: "작년 온라인 매출은 매장 매출의 두 배였다." },
    write: [["오늘은 어제보다 춥다.", "Today is colder than yesterday.", "-er than"], ["이것이 가장 비싼 차다.", "This is the most expensive car.", "the most + 긴 단어"], ["그는 나만큼 키가 크다.", "He is as tall as me.", "as ~ as"]],
    quiz: [
      ["빈칸에 알맞은 것은? The new office is ___ than the old one.", ["large", "larger", "largest", "more large"], 1, "than → 비교급 larger"],
      ["빈칸에 알맞은 것은? It was the ___ day of the year.", ["hot", "hotter", "hottest", "more hot"], 2, "the + 최상급"],
      ["빈칸에 알맞은 것은? This version works ___ than the previous one.", ["good", "well", "better", "best"], 2, "than → 비교급, good/well → better"],
      ["빈칸에 알맞은 것은? The test was not as ___ as I expected.", ["difficult", "more difficult", "most difficult", "difficulty"], 0, "as ~ as 사이에는 원래 모양"],
    ],
    focus: "비교급과 최상급", keys: ["비교급", "최상급", "비교", "than", "as ~ as", "-er", "most"],
    toeic: "빈칸 뒤에 than이 있으면 비교급, 앞에 the가 있고 뒤에 in/of 범위가 있으면 최상급이에요.",
  },
  {
    id: "if", stage: "expand", title: "조건문과 가정법: if",
    summary: "실제로 일어날 수 있는 일은 현재형, 상상은 과거형 + would.",
    why: "'만약 ~하면'은 일정 조율, 제안, 부탁에 자주 써요. 가정법은 '~라면 좋을 텐데'처럼 감정을 부드럽게 말할 때도 쓰여요.",
    points: [
      { h: "조건문: If + 현재, will + 원형", body: "실제로 일어날 수 있는 일. if 쪽은 미래라도 현재형으로 써요(If it rains, ~).",
        ex: [["**If** you **have** questions, I **will help** you.", "질문이 있으면 도와드릴게요."], ["**If** it **rains** tomorrow, we **will cancel** the picnic.", "내일 비가 오면 소풍을 취소할 거예요. (will rain ✗)"]] },
      { h: "가정법 과거: If + 과거, would + 원형", body: "지금 사실이 아닌 상상. be동사는 주어와 상관없이 were를 많이 써요.",
        ex: [["**If** I **had** more time, I **would learn** Spanish.", "시간이 더 있으면 스페인어를 배울 텐데. (실제로는 시간이 없음)"], ["**If** I **were** you, I **would take** the job.", "내가 너라면 그 일을 맡겠어."]] },
      { h: "unless, as long as", body: "unless = if ~ not(~하지 않으면), as long as = ~하기만 하면.",
        ex: [["You can't enter **unless** you have a ticket.", "표가 없으면 들어갈 수 없다."], ["You can borrow it **as long as** you return it.", "돌려주기만 하면 빌려 가도 돼."]] },
    ],
    mistakes: [
      ["If it will rain, I will stay home.", "If it rains, I will stay home.", "if 쪽은 미래라도 현재형"],
      ["If I am rich, I would buy it.", "If I were rich, I would buy it.", "상상 → 과거형(were) + would"],
    ],
    read: { tip: "would가 보이면 '실제로는 아니지만 ~할 텐데'라는 상상이에요. 공지문의 if는 '~하는 경우' 조건으로 읽으면 자연스러워요.",
      chunks: [["If you need", "필요하시면"], ["more information,", "더 많은 정보가"], ["please contact", "연락해 주세요"], ["our support team.", "저희 지원팀에"]],
      natural: "더 많은 정보가 필요하시면 지원팀에 연락해 주세요." },
    write: [["네가 오면 나는 기쁠 거야.", "If you come, I will be happy.", "if + 현재, will"], ["내가 새라면 날아갈 텐데.", "If I were a bird, I would fly.", "상상 → were, would"], ["서두르지 않으면 늦을 거야.", "Unless you hurry, you will be late.", "unless = if not"]],
    quiz: [
      ["빈칸에 알맞은 것은? If the order ___ late, we will give you a refund.", ["arrives", "will arrive", "arrive", "arriving"], 0, "조건문의 if 쪽은 현재형"],
      ["빈칸에 알맞은 것은? If I ___ a car, I would drive to work.", ["have", "had", "will have", "having"], 1, "상상(가정법) → 과거형 had"],
      ["빈칸에 알맞은 것은? The event will be held outdoors ___ it rains.", ["if", "unless", "because", "although"], 1, "비가 오지 않으면 야외에서 → unless"],
      ["빈칸에 알맞은 것은? If I were you, I ___ apply for the position.", ["will", "would", "am", "did"], 1, "가정법 → would"],
    ],
    focus: "조건문과 가정법", keys: ["가정법", "조건문", "if", "unless", "would", "조건절"],
    toeic: "if 절에 will을 쓴 보기는 거의 항상 오답이에요. 'If + 과거형'이 보이면 뒤는 would, could예요.",
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l, i) => [l.id, { ...l, no: i + 1 }]));

/**
 * 다른 화면의 문법 설명(해석 분석의 핵심 문법, 영작 첨삭의 오류 유형, 토익 문제 유형)에서 관련 레슨을 찾는다.
 * keys 낱말이 들어 있으면 점수를 주고, 가장 높은 레슨을 돌려준다. 못 찾으면 null.
 */
export function matchLesson(text) {
  const t = String(text || "").toLowerCase();
  if (!t.trim()) return null;
  let best = null, bestScore = 0;
  for (const l of LESSONS) {
    let s = 0;
    for (const k of l.keys) {
      const key = k.toLowerCase();
      if (!t.includes(key)) continue;
      // 한국어 문법 용어는 강한 단서, 짧은 영어 단어는 약한 단서
      s += /[가-힣]/.test(key) ? 2 + key.length * 0.5 : key.length >= 4 ? 1.5 : 0.8;
    }
    if (s > bestScore) { bestScore = s; best = l; }
  }
  return bestScore >= 1.5 ? LESSON_BY_ID[best.id] : null;
}
