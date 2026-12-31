// 📚 내장 Part 7 다중 지문 (지문 2~3개를 함께 읽고 푸는 문제 5개). 직접 쓴 고정 내용
// 정답은 항상 맨 앞에 적고, 낼 때 섞는다(해설에서 보기 위치를 말하지 않는다). bank 번호가 푼 기록에 남으니 새 세트는 끝에만 더한다.
// '연계' 문제는 두 지문의 정보를 합쳐야 풀린다. 세트마다 두 개 이상 넣는다.
// [수준, [지문 2~3개], [[유형, 질문, [정답, 오답, 오답, 오답], 해설, 핵심 어휘, 뜻] × 5]]
const B = "basic", I = "intermediate", A = "advanced";
const same = (w, where) => `In the ${where}, the word "${w}" is closest in meaning to`;

/** 지문 사이를 나누는 줄. 지문은 한 글자열로 다뤄서 오답 노트와 질문하기에서도 그대로 쓴다 */
export const DOC_BREAK = "\n\n* * *\n\n";

const RAW = [
  // ---------------------------------------------------------------- 기초
  [B, [`GREEN STREET COOKING SCHOOL
June Classes

Italian Pasta: Mondays, 6 P.M. to 8 P.M., $40, Chef Rossi
Baking Bread: Tuesdays, 10 A.M. to noon, $35, Chef Kim
Thai Dishes: Thursdays, 6 P.M. to 8 P.M., $45, Chef Suda
Cakes and Cookies: Saturdays, 1 P.M. to 3 P.M., $30, Chef Kim

Prices are for one class and include all ingredients. Students who sign up for two or more classes get 10 percent off. Please bring your own apron. To join a class in June, register by May 25.`,
  `To: Green Street Cooking School
From: Daniel Reed
Date: May 20
Subject: June classes

Hello,

I would like to take a class in June. I work until 5 P.M., so I can only come in the evening. I took the class with Chef Rossi last year and enjoyed it very much, but this time I want to learn something different.

My sister would like to come with me. She does not eat meat. Could the chef change the recipe a little for her? Also, do you sell aprons at the school? I do not have one.

Thank you,
Daniel Reed`], [
    ["세부사항", "What is included in the price of a class?", ["The food used for cooking", "An apron for each student", "A book of recipes", "A drink after the class"], "광고에 가격에는 모든 재료(all ingredients)가 포함된다고 했어요. 앞치마는 각자 가져와야 해요.", "ingredient", "재료"],
    ["세부사항", "How can students pay less?", ["By taking more than one class", "By registering before May 20", "By bringing a family member", "By coming in the morning"], "두 개 이상의 수업에 등록하면 10퍼센트를 깎아 준다고 했어요. 가족 할인 이야기는 없어요.", "sign up for", "~에 등록하다"],
    ["연계", "Which class will Mr. Reed most likely take?", ["Thai Dishes", "Italian Pasta", "Baking Bread", "Cakes and Cookies"], "이메일에서 저녁에만 올 수 있다고 했으니 월요일과 목요일 수업만 남아요. 로시 셰프의 파스타 수업은 작년에 들어서 다른 것을 원하니 태국 요리예요.", "different", "다른"],
    ["세부사항", "What does Mr. Reed ask the school to do for his sister?", ["Make a change to a recipe", "Give her a lower price", "Teach her in the daytime", "Save her a seat near the chef"], "여동생이 고기를 먹지 않으니 요리법을 조금 바꿔 줄 수 있는지 물었어요.", "recipe", "요리법"],
    ["사실 확인", "What is true about Mr. Reed?", ["He has been a student at the school before.", "He works at a restaurant.", "He is a friend of Chef Kim.", "He has already bought an apron."], "작년에 로시 셰프의 수업을 들었다고 했으니 전에 이 학교 학생이었어요. 앞치마는 없어서 파는지 묻고 있어요.", "enjoy", "즐기다"],
  ]],
  [B, [`CITY OFFICE STORE
Order Number: 5521
Customer: Hana Mori, Bluebird Travel
Order Date: March 3
Delivery Date: March 6

Copy paper, 10 boxes at $5 each: $50
Desk lamp, 2 at $30 each: $60
Pens, 5 packs at $4 each: $20
Office chair, 1 at $120 each: $120
Total: $250
Delivery: Free

Delivery is free for orders of more than $200. For smaller orders, the cost is $10.`,
  `To: City Office Store
From: Hana Mori
Date: March 7
Subject: Order 5521

Hello,

Our order arrived yesterday. Thank you for the fast delivery. However, there is a problem with the lamps. We asked for black ones, but you sent white ones. The color is fine, so we will keep them. But one of the lamps does not turn on. Could you send us a new one and tell us how to return the broken one?

Please send the new lamp to our office on King Road. We will move to 14 Hill Road next month, so please use that address for our orders after April 1.

Thank you,
Hana Mori`], [
    ["주제/목적", "Why did Ms. Mori write the e-mail?", ["To report a broken item", "To order more lamps", "To complain about a late delivery", "To ask for a different color"], "전등 하나가 켜지지 않아서 새것을 보내 달라고 쓴 이메일이에요. 색이 다른 것은 괜찮다고 했고, 배송은 빨랐다고 했어요.", "turn on", "켜지다"],
    ["세부사항", "Why did Ms. Mori not pay for delivery?", ["Her order was more than $200.", "It was her first order.", "She picked up the items herself.", "The delivery was late."], "주문서에 200달러가 넘는 주문은 배송이 무료라고 되어 있고, 합계가 250달러예요.", "delivery", "배송"],
    ["연계", "How much did the broken item cost?", ["$30", "$60", "$20", "$120"], "이메일에서 고장 난 것은 전등 두 개 중 하나예요. 주문서에서 전등은 하나에 30달러이고, 60달러는 두 개 값이에요.", "each", "하나에, 각각"],
    ["세부사항", "What will Ms. Mori do with the white lamp that works?", ["Keep it", "Send it back", "Paint it black", "Give it to a friend"], "색은 괜찮으니 그대로 쓰겠다(we will keep them)고 했어요. 돌려보낼 것은 켜지지 않는 전등뿐이에요.", "keep", "그대로 가지고 있다"],
    ["사실 확인", "What does Ms. Mori say about her office?", ["It will move to a new address.", "It is closed in April.", "It is next to City Office Store.", "It needs ten new chairs."], "다음 달에 힐 로드 14번지로 이사한다고 했어요. 새 전등은 아직 지금 주소로 보내 달라고 했어요.", "address", "주소"],
  ]],
  [B, [`CITY BUS TOURS
Summer Schedule

Old Town Tour: starts at 9 A.M., 3 hours, $25
River and Parks Tour: starts at 11 A.M., 2 hours, $18
Night Lights Tour: starts at 7 P.M., 2 hours, $22
Full Day Tour: starts at 9 A.M., 8 hours, $50 (with lunch)

All tours leave from Central Station. Children under 12 pay half price.`,
  `To: City Bus Tours
From: Paula Grant
Date: July 1
Subject: Tour on July 8

Hello,

I would like to book a tour for July 8. There will be three of us: my husband, our daughter, and me. Our daughter is eight years old.

Our train gets to Central Station at 10 A.M., and we must be at a restaurant at 6 P.M. for dinner. We would like a tour between those times.

Thank you,
Paula Grant`,
  `Customer Review

My family took a tour on July 8, and we had a wonderful time. Our guide, Leo, knew a lot about the city and told funny stories. The bus was clean and comfortable.

The tour started 30 minutes late because of heavy rain, but everyone got a free drink while we waited. We sat on the top deck of the bus. It was quite cold and windy there, so I think you should take a jacket even in summer.

Paula Grant`], [
    ["연계", "Which tour did Ms. Grant's family most likely take?", ["River and Parks Tour", "Old Town Tour", "Night Lights Tour", "Full Day Tour"], "기차가 오전 10시에 도착하고 저녁 6시에 식당에 가야 하니, 그사이에 출발해서 끝나는 것은 11시에 시작하는 강과 공원 투어뿐이에요.", "between", "~ 사이에"],
    ["연계", "How much did Ms. Grant's family pay in total?", ["$45", "$36", "$54", "$63"], "강과 공원 투어는 18달러이고 12살이 안 된 아이는 반값이에요. 어른 두 명 36달러에 여덟 살 딸 9달러를 더하면 45달러예요.", "half price", "반값"],
    ["사실 확인", "What is indicated about the Full Day Tour?", ["It includes a meal.", "It starts in the afternoon.", "It is only for adults.", "It leaves from a hotel."], "일정표에 종일 투어는 점심이 포함(with lunch)된다고 되어 있어요. 모든 투어는 중앙역에서 떠나요.", "leave from", "~에서 출발하다"],
    ["세부사항", "Why did the tour start late?", ["The weather was bad.", "The guide was sick.", "The bus needed cleaning.", "A train did not arrive."], "후기에서 비가 많이 와서 30분 늦게 시작했다고 했어요.", "heavy rain", "많은 비"],
    ["세부사항", "What does Ms. Grant advise other people to do?", ["Bring warm clothes", "Sit on the lower deck", "Buy a drink before the tour", "Ask for a different guide"], "버스 위층이 춥고 바람이 불었다며 여름에도 겉옷을 가져가라고 했어요. 음료는 기다리는 동안 무료로 받았어요.", "jacket", "겉옷, 재킷"],
  ]],
  [B, [`CORNER CAFE
Part-Time Servers Wanted

We are looking for friendly people to work at our two cafes.

Main Street Cafe: open from 7 A.M. to 3 P.M.
Station Cafe: open from 7 A.M. to 10 P.M.

You must be able to work on weekends. You do not need any experience because we will train you. The pay is $15 an hour, or $17 an hour after 6 P.M.

Send an e-mail to Maria Santos by April 10. Interviews will be on April 14.`,
  `To: Maria Santos
From: Ben Carter
Date: April 8
Subject: Server job

Dear Ms. Santos,

I am a student at Lake College, and I would like to work at Corner Cafe. I have classes until 3 P.M. from Monday to Friday, but I can work in the evening and on weekends. Last summer, I worked at a bookstore, so I am used to helping customers.

I have a test on the morning of April 14, but I am free after 1 P.M. that day.

Ben Carter`,
  `To: Ben Carter
From: Maria Santos
Date: April 9
Subject: Re: Server job

Dear Mr. Carter,

Thank you for your e-mail. Please come to the Main Street Cafe on April 14 at 2 P.M. and ask for Tom Lin, the manager. Please bring your student ID.

If you get the job, your first day will be April 20. You will work at the cafe that is open in the evening.

Good luck with your test!
Maria Santos`], [
    ["세부사항", "What is NOT needed for the job?", ["Work experience", "Being free on weekends", "Being friendly", "Sending an e-mail"], "광고에서 교육을 해 주니 경험은 필요 없다고 했어요. 주말 근무는 꼭 할 수 있어야 해요.", "experience", "경험, 경력"],
    ["세부사항", "What will Mr. Carter do on the morning of April 14?", ["Take a test", "Meet Mr. Lin", "Work at a bookstore", "Start a new job"], "4월 14일 오전에는 시험이 있고 1시 이후에 시간이 된다고 했어요. 린 씨는 오후 2시에 만나요.", "be free", "시간이 있다"],
    ["연계", "Where will Mr. Carter work if he gets the job?", ["At the Station Cafe", "At the Main Street Cafe", "At Lake College", "At a bookstore"], "산토스 씨가 저녁에 여는 카페에서 일한다고 했고, 광고에서 밤 10시까지 여는 곳은 스테이션 카페예요. 메인 스트리트 카페는 면접 장소일 뿐이에요.", "in the evening", "저녁에"],
    ["세부사항", "What should Mr. Carter bring to the interview?", ["His student ID", "His test results", "A letter from a teacher", "A list of his classes"], "산토스 씨가 학생증을 가져오라고 했어요.", "bring", "가져오다"],
    ["연계", "If Mr. Carter gets the job, how much will he be paid per hour after 6 P.M.?", ["$17", "$15", "$14", "$20"], "광고에 시급은 15달러이고 저녁 6시 이후에는 17달러라고 했어요. 카터 씨는 저녁까지 여는 카페에서 일하니 6시부터는 17달러를 받아요.", "pay", "급여"],
  ]],

  // ---------------------------------------------------------------- 중급
  [I, [`MEMO
To: All staff, floors 2 to 5
From: Owen Blake, Facilities
Date: July 24
Subject: New carpets

The carpets on floors 2 to 5 will be replaced in August. Each floor will be closed for two days, as follows.

Floor 2, Accounting: August 4 and 5
Floor 3, Marketing: August 6 and 7
Floor 4, Customer Support: August 11 and 12
Floor 5, Legal: August 13 and 14

While your floor is closed, you may work from home or use one of the 20 shared desks on the first floor. Desks can be booked on the staff website. Please put your personal items in the boxes provided by the end of the day before the work begins. Do not unplug your computers. The IT team will move them for you.`,
  `To: Owen Blake
From: Priya Nair
Date: July 28
Subject: Carpet work

Hi Owen,

Thank you for the schedule. I have one concern. The twelve people on my team answer customers' calls all day, and our phone system only works inside the building, so working from home is not possible for us. The shared desks may also be too noisy for calls. Could you hold the large meeting room on the first floor for us on both days?

I will be on vacation from August 6 to 15. Luis Romero will lead the team while I am away, so please contact him about the details.

Best,
Priya`], [
    ["주제/목적", "What is the purpose of the memo?", ["To explain a plan for new flooring", "To introduce a work-from-home policy", "To announce that a department will move out", "To ask for help with packing boxes"], "2층부터 5층까지 카펫을 언제 바꾸는지 알리는 글이에요. 재택근무는 공사하는 동안의 선택일 뿐이에요.", "replace", "교체하다"],
    ["세부사항", "What are employees asked NOT to do?", ["Disconnect their computers", "Use the desks on the first floor", "Put their belongings in boxes", "Work from home"], "컴퓨터의 선을 뽑지 말라고 했어요. IT팀이 옮겨 줘요. 개인 물건은 상자에 넣어야 해요.", "unplug", "플러그를 뽑다"],
    ["연계", "When will the carpet in Ms. Nair's work area be replaced?", ["On August 11 and 12", "On August 4 and 5", "On August 6 and 7", "On August 13 and 14"], "나이르 씨의 팀은 하루 종일 고객 전화를 받으니 고객 지원 부서예요. 일정표에서 고객 지원이 있는 4층은 8월 11일과 12일이에요.", "as follows", "다음과 같이"],
    ["동의어", same("hold", "e-mail"), ["reserve", "carry", "delay", "contain"], "회의실을 이틀 동안 '잡아 달라'는 부탁이라 reserve(예약하다)와 같아요. 손에 드는 것이 아니에요.", "hold", "(자리 등을) 잡아 두다"],
    ["연계", "What is suggested about Ms. Nair?", ["She will be away when the work is done on her floor.", "She has already booked twelve desks.", "She will answer calls from her home.", "She used to work with the IT team."], "휴가가 8월 6일부터 15일까지인데 4층 공사는 11일과 12일이에요. 그래서 로메로 씨에게 연락하라고 했어요.", "be away", "자리를 비우다"],
  ]],
  [I, [`Harlow Bread to Build Plant in Denton

DENTON, September 2 — Harlow Bread announced yesterday that it will build a new plant on the north side of Denton. The plant is expected to open next spring and will create about 120 jobs. Hiring will begin in January.

Harlow Bread was started in 1998 by Ellen Harlow, who sold bread from a small shop on Pine Street. The company is now run by her son, Marcus Harlow, and has 14 shops in three cities. "Our shops can no longer bake enough bread for all our customers," Mr. Harlow said. "The new plant will solve that problem."

Some people who live near the site are worried that there will be more traffic. Mr. Harlow said that the company's trucks will use a new road and will stay away from the center of town.`,
  `To: Marcus Harlow
From: Grace Obi
Date: September 9
Subject: Your new plant

Dear Mr. Harlow,

Congratulations on your plans for Denton. I was especially happy to read the news because I worked with your mother at the Pine Street shop for several years. She taught me a great deal.

I am now the director of Denton Technical College. We offer a one-year course in food production, and this year's 35 students will finish it in December. I believe that many of them would be a good match for your new plant.

Would you like to visit the college and meet some of them? October 12 would be a good day for us because the students will be presenting their projects.

Sincerely,
Grace Obi`], [
    ["주제/목적", "What is the article mainly about?", ["A company's plan to grow", "The history of a small town", "A change in a company's leadership", "The opening of a new road"], "빵 회사가 덴턴에 새 공장을 짓는다는 소식이에요. 새 도로는 공장 트럭이 다닐 길로만 나와요.", "plant", "공장"],
    ["세부사항", "What are some people in Denton worried about?", ["An increase in traffic", "The loss of local shops", "The smell from the plant", "A lack of new jobs"], "공장 근처 주민들은 차가 더 많아질까 봐 걱정해요. 일자리는 약 120개가 생긴다고 했어요.", "traffic", "교통량"],
    ["동의어", same("run", "article"), ["managed", "hurried", "printed", "visited"], "지금은 아들이 회사를 '운영한다'는 뜻이라 managed와 같아요.", "run", "운영하다"],
    ["연계", "What is indicated about Ms. Obi?", ["She worked with the person who started Harlow Bread.", "She was Mr. Harlow's teacher.", "She will apply for a job at the plant.", "She lives near the site of the plant."], "이메일에서 할로 씨의 어머니와 파인 스트리트 가게에서 일했다고 했고, 기사에서 그 어머니 엘런 할로가 회사를 세운 사람이에요.", "several years", "여러 해"],
    ["연계", "Why might the timing of the course be good for Harlow Bread?", ["The students will finish just before hiring begins.", "The course starts when the plant opens.", "The students can work during the summer.", "The students will be free to work until spring only."], "학생들은 12월에 과정을 마치고, 기사에서 채용은 1월에 시작한다고 했어요. 그래서 바로 지원할 수 있어요.", "hiring", "채용"],
  ]],
  [I, [`REGIONAL RETAIL FORUM
September 18, Harbor Hotel

9:30 A.M. Store Layouts That Sell, Julia Brandt, Room A
11:00 A.M. Hiring Seasonal Staff, Omar Haddad, Room B
1:30 P.M. Selling Online for Small Shops, Wei Zhang, Room A
3:00 P.M. Reducing Waste in Food Stores, Nina Kovacs, Room C

Tickets are $90 per person, or $70 if you register before September 1. Groups of four or more pay $60 per person. Videos of all sessions will be sent to everyone who registered one week after the event.`,
  `To: Jin Park
From: Tara Wells
Date: August 20
Subject: Retail forum

Hi Jin,

I have just registered the two of us for the forum on September 18. I have to leave at 1 P.M. to catch a flight, so I will go to the two morning sessions. Since you take care of our Web site, please do not miss the session about that. I will watch the video later.

The hotel's parking area is small, so let's take the train. The station is just across the street.

Tara`,
  `To: All registered guests
From: Regional Retail Forum
Date: September 17
Subject: Changes for tomorrow

Dear guests,

Please note two changes to tomorrow's program. Ms. Brandt is ill and cannot travel. In her place, Carl Jensen will give a talk called "Window Displays on a Small Budget" at the same time and in the same room. In addition, the air conditioner in Room C is being repaired, so the 3:00 P.M. session will take place in Room B.

Lunch will be served in the garden at 12:15 P.M. We look forward to seeing you.`], [
    ["연계", "How much did Ms. Wells pay for each ticket?", ["$70", "$90", "$60", "$140"], "8월 20일에 두 명을 등록했으니 9월 1일 전 가격인 70달러예요. 60달러는 네 명 이상일 때만이에요.", "register", "등록하다"],
    ["연계", "Whose session does Ms. Wells want Mr. Park to attend?", ["Wei Zhang's", "Omar Haddad's", "Nina Kovacs's", "Julia Brandt's"], "박 씨는 회사 웹사이트를 맡고 있으니 그에 관한 발표를 놓치지 말라고 했어요. 일정표에서 온라인 판매를 다루는 사람은 웨이 장이에요.", "take care of", "~을 맡다"],
    ["연계", "What will Ms. Wells most likely do on September 18?", ["Listen to Mr. Jensen's talk", "Drive to the Harbor Hotel", "Learn about reducing waste", "Have a meeting in Room C"], "웰스 씨는 오전 발표 두 개를 듣는데, 9시 30분 발표를 브란트 씨 대신 옌센 씨가 하게 됐어요. 호텔에는 기차로 가요.", "in one's place", "~을 대신하여"],
    ["세부사항", "Why was the 3:00 P.M. session moved to another room?", ["Some equipment is being fixed.", "Too many people registered.", "The speaker is ill.", "Lunch will be served there."], "C실의 에어컨을 고치는 중이라 B실로 옮긴다고 했어요. 아픈 사람은 9시 30분 발표자였어요.", "repair", "수리하다"],
    ["세부사항", "What will everyone who registered receive after the event?", ["Videos of the talks", "A discount on a hotel room", "A list of local shops", "Copies of the speakers' books"], "행사 일주일 뒤에 모든 발표의 영상을 보내 준다고 했어요.", "session", "(발표·수업) 시간"],
  ]],
  [I, [`TRAILPRO BAGS: OUR PROMISE TO YOU

We repair any problem with our bags for free during the warranty period.

Cloth and straps: two years
Zippers: one year

The warranty covers only bags bought directly from TrailPro. You will need to send us a copy of your receipt. You pay the cost of sending the bag to us, and we pay the cost of sending it back. Repairs usually take about three weeks.`,
  `To: TrailPro Customer Service
From: Leo Martins
Date: May 4
Subject: Ridge 40 backpack

Hello,

I bought a Ridge 40 backpack from your Web site in March of last year. I have used it on many trips and have been very happy with it. Last week, however, the main zipper broke, and I also found a small hole in the cloth of a side pocket. Could you repair both? A copy of my receipt is attached.

I leave for a walking trip on May 20, and I need a backpack for it.

Thank you,
Leo Martins`,
  `To: Leo Martins
From: Anita Rao, TrailPro
Date: May 5
Subject: Re: Ridge 40 backpack

Dear Mr. Martins,

Thank you for your message. We will repair the hole at no cost. The other repair is no longer covered, so there will be a charge of $15.

We cannot finish the work before you leave. However, we would be glad to lend you a similar backpack for your trip, free of charge. If you would like to accept this offer, please let me know by Friday, and I will send it right away.

Best wishes,
Anita Rao`], [
    ["연계", "Why does Mr. Martins have to pay $15?", ["His zipper is more than one year old.", "He lost his receipt.", "He needs the repair to be done quickly.", "He bought the bag from another store."], "지난해 3월에 샀으니 1년이 넘었고, 지퍼의 보증 기간은 1년이에요. 천은 2년이라 구멍은 무료로 고쳐 줘요.", "cover", "(보증이) 적용되다"],
    ["세부사항", "According to the Web page, what do customers have to pay for?", ["Sending the bag to TrailPro", "Getting the bag back from TrailPro", "A copy of the receipt", "New straps in the first year"], "고객은 가방을 보내는 비용만 내고, 돌려받는 비용은 회사가 낸다고 했어요.", "cost", "비용"],
    ["연계", "Why can TrailPro not finish the work before Mr. Martins leaves?", ["Repairs take about three weeks.", "The bag is no longer made.", "The shop is closed until May 20.", "The parts have not been ordered."], "수리는 보통 3주쯤 걸리는데, 5월 5일부터 여행을 떠나는 20일까지는 15일뿐이에요.", "usually", "보통"],
    ["세부사항", "What does Ms. Rao offer Mr. Martins?", ["The use of another backpack", "A new zipper for free", "A discount on his next order", "A longer warranty"], "여행 동안 쓸 비슷한 배낭을 무료로 빌려주겠다고 했어요.", "lend", "빌려주다"],
    ["사실 확인", "What does Mr. Martins say about his backpack?", ["He was satisfied with it until recently.", "It was a gift from a friend.", "It was too small for his trips.", "He has never used it on a trip."], "여러 여행에서 썼고 아주 만족했는데 지난주에 지퍼가 고장 났다고 했어요.", "be happy with", "~에 만족하다"],
  ]],

  // ---------------------------------------------------------------- 고급
  [A, [`MEMO
To: Executive Committee
From: Helena Voss, Purchasing
Date: October 14
Subject: Packaging suppliers

We currently buy our packaging from five suppliers, which makes it difficult to negotiate good prices. I propose that we keep only two of them.

Norpak would supply about 80 percent of what we need. Its prices are the lowest we have been offered, although orders take six weeks to arrive. Elmira, a local firm, would supply the rest. It charges more, but it can deliver within three days, which would protect us when demand rises suddenly.

I estimate that this change would save us $85,000 a year. Norpak is asking for a two-year contract, which either side could end after twelve months. Its offer is valid until October 31, so an early decision would be appreciated.`,
  `To: Helena Voss
From: Raymond Ochoa
Date: October 22
Subject: Re: Packaging suppliers

Dear Helena,

The committee discussed your proposal this morning. Most members support it, but we have some reservations.

First, because of Norpak's delivery times, we would have to keep far more packaging in stock, and our warehouse is almost full. Please work out what additional storage would cost, since it could cancel out part of the savings. Second, we would prefer to be able to leave the contract after six months.

We will make a final decision at our next meeting on November 5. In the meantime, please ask Norpak whether it would extend its offer by a week.

Raymond`], [
    ["주제/목적", "What does Ms. Voss recommend?", ["Buying from fewer companies", "Making packaging in-house", "Moving to a larger warehouse", "Raising the price of a product"], "공급업체를 다섯 곳에서 두 곳으로 줄이자는 제안이에요. 창고 이야기는 답장에서 문제로 나와요.", "supplier", "공급업체"],
    ["세부사항", "What is mentioned as an advantage of Elmira?", ["It can deliver at short notice.", "It offers the lowest prices.", "It has a large warehouse.", "It does not require a contract."], "엘미라는 더 비싸지만 사흘 안에 배송할 수 있다고 했어요. 가장 싼 곳은 노르팍이에요.", "demand", "수요"],
    ["동의어", same("reservations", "e-mail"), ["doubts", "bookings", "supplies", "agreements"], "대부분 찬성하지만(but) 걱정되는 점이 있다는 뜻이라 doubts(의구심)와 같아요. 여기서는 예약이 아니에요.", "reservation", "의구심, 유보하는 마음"],
    ["연계", "What does Mr. Ochoa think could reduce the $85,000 in savings?", ["The cost of storing more packaging", "A rise in Elmira's prices", "A fee for ending the contract early", "The cost of training warehouse staff"], "노르팍은 배송에 6주가 걸려서 재고를 훨씬 많이 두어야 하고, 추가 보관 비용이 절약분을 깎아 먹을 수 있다고 했어요.", "cancel out", "상쇄하다"],
    ["연계", "Why is Ms. Voss asked to contact Norpak?", ["Its offer will end before the committee meets again.", "Its contract contains a mistake.", "It has not yet given a price.", "It wants to supply all of the packaging."], "제안은 10월 31일까지 유효한데 최종 결정은 11월 5일 회의에서 해요. 그래서 일주일 늘려 달라고 물어보라는 거예요.", "valid", "유효한"],
  ]],
  [A, [`Old Mill Opens Its Doors as Arts Center

MARLOW, March 16 — After four years of work, the former Tiller textile mill reopened on Saturday as The Loom, a center for the arts. Architect Ingrid Sole kept the brick walls and wooden roof beams of the 1890s building while adding a glass entrance hall.

The project cost $9 million. Private donors contributed two-thirds of the total, and the city paid the remainder. The center has a 300-seat theater, a gallery, and 24 studios, which are rented to local artists at reduced rates.

Reaction to the building has been largely positive. Some visitors, however, complained on opening day that there was nowhere to park. Director Paul Adeyemi expects 80,000 visitors in the first year.`,
  `Letter to the Editor
March 20

Thank you for your generous article about The Loom. I would like to correct one detail and answer a question that we have received many times this week.

Your article stated that our theater has 300 seats. That figure came from an early plan. The finished theater seats 220, which allows more space on stage.

As for cars, anyone holding a ticket for an evening performance can now leave a vehicle in the Canal Street garage at no charge. We are also talking with the city about more frequent buses.

Finally, I am pleased to say that all of our studios were taken within three days of the opening. Artists who are still interested may add their names to a waiting list on our Web site.

Paul Adeyemi`], [
    ["세부사항", "According to the article, how was most of the money for the project obtained?", ["From private gifts", "From the city", "From ticket sales", "From studio rents"], "개인 기부자들이 전체의 3분의 2를 냈고 나머지를 시가 냈다고 했어요.", "contribute", "기부하다, 내다"],
    ["사실 확인", "What is indicated about the building?", ["Parts of the original structure were preserved.", "It was built four years ago.", "It is still used to make cloth.", "Its entrance hall is made of brick."], "건축가가 1890년대 건물의 벽돌 벽과 나무 지붕 들보를 남겼다고 했어요. 새로 더한 입구 홀은 유리예요.", "former", "이전의"],
    ["동의어", same("figure", "letter"), ["number", "person", "shape", "drawing"], "300석이라는 '수치'가 초기 계획에서 나왔다는 뜻이라 number와 같아요.", "figure", "수치"],
    ["연계", "Which concern mentioned in the article does Mr. Adeyemi respond to?", ["A lack of parking", "The high cost of the project", "The loss of an old building", "The price of tickets"], "기사에서 개관일에 주차할 곳이 없었다는 불만이 나왔고, 편지에서 저녁 공연 표가 있으면 차고를 무료로 쓸 수 있다고 답했어요.", "at no charge", "무료로"],
    ["연계", "What is suggested about the center's 24 studios?", ["None of them is available at the moment.", "They will be made larger next year.", "Artists from other cities prefer them.", "Their rent has recently gone up."], "편지에서 작업실이 문을 연 지 사흘 만에 모두 나갔다고 했으니 기사에 나온 24개가 다 찼어요. 지금은 대기자 명단에만 올릴 수 있어요.", "waiting list", "대기자 명단"],
  ]],
  [A, [`VELTMAN CONSULTING: TRAVEL POLICY

Flights: Employees normally fly in economy class. Business class is permitted on flights of more than eight hours if a department director signs the travel form.

Hotels: The limit is $180 per night, or $240 per night in London, New York, and Tokyo.

Meals: The limit is $60 per day. A receipt is required for any meal that costs more than $25.

Claims must be submitted within 30 days of the end of the trip. Late claims must be accompanied by a written explanation.`,
  `EXPENSE CLAIM
Employee: Simone Adler
Destination: Tokyo
Dates of travel: February 3 to February 7
Claim submitted: March 2

Flights, business class, 12 hours each way: $3,900
Hotel, 4 nights at $230: $920
Meals, 5 days: $285
Taxis: $64
Total: $5,169`,
  `To: Simone Adler
From: Derek Hsu, Accounting
Date: March 4
Subject: Your expense claim

Dear Simone,

I have checked your claim for the Tokyo trip, and nearly everything is in order. Two matters need your attention.

First, your travel form has not been signed. Please ask Ms. Tanaka to sign it so that I can approve the cost of the flights. Second, there is no receipt for your dinner on February 5, which came to $41. If you cannot find it, I will have to deduct that amount.

If I receive everything by March 15, you will be paid together with your March salary.

Derek`], [
    ["연계", "What is most likely Ms. Tanaka's position?", ["Department director", "Travel agent", "Hotel manager", "Accounting assistant"], "비즈니스석은 부서장이 출장 양식에 서명해야 허용돼요. 서명할 사람이 다나카 씨이니 부서장이에요.", "permit", "허용하다"],
    ["연계", "Why was the cost of the hotel accepted?", ["A higher limit applies to Tokyo.", "Ms. Adler stayed for only two nights.", "Ms. Tanaka chose the hotel.", "Breakfast was included in the price."], "1박 230달러는 일반 한도 180달러를 넘지만, 도쿄는 한도가 240달러예요.", "limit", "한도"],
    ["연계", "What is true about Ms. Adler's claim?", ["It was submitted on time.", "It included a written explanation.", "It was for more than one trip.", "It went over the daily limit for meals."], "출장이 2월 7일에 끝나고 3월 2일에 냈으니 30일 안이에요. 식비는 5일에 285달러라 하루 60달러를 넘지 않아요.", "submit", "제출하다"],
    ["세부사항", "What will happen if Ms. Adler does not find a receipt?", ["She will not be paid back for one meal.", "She will have to fill out a new form.", "Her March salary will be delayed.", "Her flights will not be approved."], "영수증을 못 찾으면 2월 5일 저녁 식사비 41달러를 뺄 수밖에 없다고 했어요. 항공료는 서명 문제예요.", "receipt", "영수증"],
    ["동의어", same("deduct", "e-mail"), ["subtract", "estimate", "repeat", "collect"], "그 금액을 지급액에서 '빼겠다'는 뜻이라 subtract와 같아요.", "deduct", "공제하다, 빼다"],
  ]],
  [A, [`KINGSGATE BUSINESS PARK: OFFICES TO RENT

Unit 1D: 200 square meters, $5,000 per month, 4 parking spaces, available July 1
Unit 2A: 180 square meters, $4,200 per month, no parking, available now
Unit 5C: 240 square meters, $5,600 per month, 6 parking spaces, available June 1
Unit 7B: 310 square meters, $6,900 per month, 10 parking spaces, available now

The minimum lease is three years. Tenants who sign a lease of five years or longer pay no rent for the first month. A deposit equal to two months' rent is required for all units.`,
  `To: Stefan Iliev, Kingsgate Business Park
From: Camille Duarte, Brightline Design
Date: April 7
Subject: Office space

Dear Mr. Iliev,

Brightline Design is looking for a new office. We have 22 employees and expect to have about 30 by next year, so we need at least 220 square meters. We can spend up to $6,000 a month, and we would like at least five parking spaces.

The lease on our present office ends on June 30. We would be willing to sign for five years if the terms are right.

Could we arrange a visit next week?

Camille Duarte`,
  `To: Camille Duarte
From: Stefan Iliev
Date: April 9
Subject: Re: Office space

Dear Ms. Duarte,

One of our units fits your needs very well, and I can show it to you on Thursday at 3 P.M.

I have also spoken with the owner. Because you are considering a five-year lease, she is willing to build two meeting rooms at her own expense before you arrive. In return, she would ask for a deposit equal to three months' rent. The work would take three weeks, so you could move in on June 22, which is still before you have to leave your present office.

Stefan Iliev`], [
    ["연계", "Which unit will Ms. Duarte most likely see on Thursday?", ["Unit 5C", "Unit 1D", "Unit 2A", "Unit 7B"], "220제곱미터 이상, 월 6,000달러 이하, 주차 다섯 대 이상을 모두 채우는 것은 5C뿐이에요. 7B 사무실은 넓지만 월세가 6,900달러예요.", "fit", "~에 맞다"],
    ["사실 확인", "What is indicated about Brightline Design?", ["It plans to hire more people.", "It owns its present office.", "It has recently changed its name.", "It wants a smaller office."], "직원이 지금 22명인데 내년에는 30명쯤 될 것으로 본다고 했어요. 지금 사무실은 임차 계약이 6월 30일에 끝나요.", "expect to", "~할 것으로 예상하다"],
    ["동의어", same("terms", "first e-mail"), ["conditions", "periods", "words", "names"], "계약 '조건'이 맞으면 5년 계약을 하겠다는 뜻이라 conditions와 같아요.", "terms", "(계약) 조건"],
    ["연계", "How is the owner's request different from the usual rules?", ["She wants a larger deposit.", "She wants a longer lease.", "She wants a higher monthly rent.", "She wants to be paid before the visit."], "보증금은 원래 두 달 치 월세인데, 회의실을 지어 주는 대신 석 달 치를 달라고 했어요.", "deposit", "보증금"],
    ["연계", "What will Brightline Design receive if it signs a five-year lease?", ["One month without rent", "Two extra parking spaces", "New furniture for the office", "Help with moving"], "안내문에 5년 이상 계약하면 첫 달 월세를 내지 않는다고 되어 있어요. 회의실 두 개도 지어 주지만 가구 이야기는 없어요.", "lease", "임대차 계약"],
  ]],
];

export const PART7M = RAW.map(([level, passages, qs], i) => ({
  bank: `7m-${i + 1}`, level, passage: passages.join(DOC_BREAK),
  questions: qs.map(([category, question, choices, explanation_ko, key_word, key_word_ko]) =>
    ({ question, category, choices, answer_index: 0, explanation_ko, key_word, key_word_ko })),
}));
