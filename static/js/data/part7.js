// 📖 내장 Part 7 문제 은행 (독해): 지문 하나에 문제 5개, AI 없이 바로 푼다. 직접 쓴 고정 내용
// 정답은 항상 맨 앞에 적고, 낼 때 섞는다(해설에서 보기 위치를 말하지 않는다). bank 번호가 푼 기록에 남으니 새 지문은 끝에만 더한다.
// 화면에서 2·3·5문제 중 고르므로, 문제끼리 서로 기대지 않게 쓴다.
// [수준, 지문, [[유형, 질문, [정답, 오답, 오답, 오답], 해설, 핵심 어휘, 뜻] × 5]]
const B = "basic", I = "intermediate", A = "advanced";
const same = (w) => `The ${w.includes(" ") ? "phrase" : "word"} "${w}" in the passage is closest in meaning to`;

const RAW = [
  [B, `To: All Employees
From: Sandra Lopez, Human Resources
Date: June 2
Subject: Summer picnic

Our company picnic will be held on Saturday, June 21, at Lakeside Park. The event starts at 11 A.M. and ends at 4 P.M. You are welcome to bring your family.

Lunch and drinks will be provided, so you do not need to bring any food. There will also be games for children and a soccer match between the sales and marketing teams.

A free bus will leave from our office at 10:30 A.M. If you would like a seat on the bus, please e-mail me by June 13. There are only 40 seats. Parking at the park is also free, but the parking area is small.

If it rains, we will hold the picnic on Saturday, June 28, instead. I hope to see you all there!`, [
    ["주제/목적", "What is the purpose of the e-mail?", ["To give details about a company event", "To ask employees to work on a weekend", "To announce a change in office hours", "To introduce a new sales manager"], "회사 야유회의 날짜, 장소, 점심, 버스를 알려 주는 글이에요. 토요일에 열리지만 일을 하라는 내용은 아니에요.", "be held", "(행사가) 열리다"],
    ["사실 확인", "What is NOT mentioned as part of the event?", ["A music performance", "A sports match", "A free lunch", "Games for children"], "축구 경기, 점심, 어린이 놀이는 모두 두 번째 문단에 나오지만 음악 공연 이야기는 없어요. NOT 문제는 지문에 있는 것을 하나씩 지우면 돼요.", "match", "경기"],
    ["세부사항", "Why should some employees contact Ms. Lopez by June 13?", ["To get a seat on a bus", "To order a special meal", "To reserve a parking space", "To join a soccer team"], "'버스 자리를 원하면 6월 13일까지 이메일을 보내 달라'고 했어요. 주차는 무료라고만 했고 예약 이야기는 없어요.", "seat", "좌석"],
    ["세부사항", "What will happen if it rains on June 21?", ["The picnic will be held a week later.", "The picnic will move to the office.", "The picnic will end early.", "The picnic will be canceled."], "마지막 문단에서 비가 오면 6월 28일 토요일에 대신 연다고 했어요. 6월 21일에서 꼭 일주일 뒤예요.", "instead", "대신에"],
    ["동의어", same("provided"), ["supplied", "tasted", "ordered", "counted"], "점심과 음료가 '제공될' 것이라는 뜻이라 supplied(공급된)와 같아요. 주문하는 것과 제공받는 것은 달라서 ordered는 맞지 않아요.", "provide", "제공하다"],
  ]],
  [B, `SUNNY DAY CLEANING
Clean homes, happy families!

Are you too busy to clean your house? Let us do the work for you. Sunny Day Cleaning has served families in Brookfield for more than 15 years. Our workers are trained, careful, and always on time.

Our prices
- Small apartment (1–2 rooms): $60
- Large apartment (3–4 rooms): $90
- House: $130 and up

We bring our own cleaning tools and products. All of our products are safe for children and pets.

SPECIAL OFFER: New customers get 20% off their first visit in October!

We are open Monday through Saturday, from 8 A.M. to 6 P.M. To make an appointment, call 555-0142 or visit www.sunnyday.example. Please call at least two days before you need us. Window cleaning is also available for an extra $25.`, [
    ["주제/목적", "What is being advertised?", ["A house cleaning service", "Cleaning products for sale", "Apartments for rent", "A job at a cleaning company"], "바쁜 사람을 대신해 집을 청소해 준다는 광고예요. 청소 용품은 직접 가져온다고 했을 뿐 파는 것이 아니에요.", "serve", "서비스를 제공하다"],
    ["세부사항", "How much is the regular price to clean an apartment with three rooms?", ["$90", "$60", "$115", "$130"], "가격표에서 방 3~4개인 큰 아파트는 90달러예요. 60달러는 방 1~2개, 130달러부터는 주택 가격이에요.", "regular price", "정가"],
    ["사실 확인", "What is true about the company?", ["It brings its own tools.", "It opened in October.", "It is open every day.", "It cleans only houses."], "'We bring our own cleaning tools and products'라고 했어요. 일요일에는 쉬고, 15년 넘게 일했으며, 아파트도 청소해요.", "tool", "도구"],
    ["세부사항", "What can new customers receive in October?", ["A lower price", "Free window cleaning", "A gift for their pets", "A second visit for free"], "10월에 처음 이용하는 고객은 20% 할인을 받아요. 창문 청소는 25달러를 더 내야 하는 추가 서비스예요.", "special offer", "특별 할인"],
    ["동의어", same("extra"), ["additional", "excellent", "monthly", "small"], "창문 청소에 25달러를 '추가로' 낸다는 뜻이라 additional과 같아요. 금액이 작다는 뜻은 들어 있지 않아요.", "extra", "추가의"],
  ]],
  [B, `Emma Clark (9:12 A.M.)
Hi, Jun. Are you at the office yet? I have a small problem.

Jun Park (9:13 A.M.)
Yes, I just got here. What happened?

Emma Clark (9:14 A.M.)
My train stopped, and I'm still at Grove Station. I'll be about 30 minutes late. But Mr. Hill from Dalton Foods is coming at 9:30.

Jun Park (9:15 A.M.)
Don't worry. I can meet him in the lobby and show him to the meeting room.

Emma Clark (9:16 A.M.)
Thank you! Could you also give him some coffee? The sample menus are on my desk. He might want to look at them while he waits.

Jun Park (9:17 A.M.)
No problem. Do you need me to print anything?

Emma Clark (9:18 A.M.)
No, everything is ready. The train is moving now. See you soon!

Jun Park (9:18 A.M.)
Great. Take your time.`, [
    ["세부사항", "Why will Ms. Clark be late?", ["Her train was delayed.", "She missed a meeting.", "She went to the wrong station.", "Her car would not start."], "기차가 멈춰서 아직 그로브 역에 있다고 했어요. 역을 잘못 간 것이 아니라 가는 길에 멈춘 거예요.", "late", "늦은"],
    ["추론", "Who most likely is Mr. Hill?", ["A visitor from another company", "Ms. Clark's supervisor", "A train station worker", "A new employee"], "'Mr. Hill from Dalton Foods'라고 했고 로비에서 맞아 회의실로 안내한다고 했으므로 다른 회사에서 온 손님이에요.", "lobby", "로비"],
    ["세부사항", "Where are the sample menus?", ["On Ms. Clark's desk", "In the meeting room", "In the lobby", "On the train"], "엠마가 'The sample menus are on my desk'라고 했으므로 클라크 씨의 책상 위에 있어요. 회의실은 손님을 안내할 곳이에요.", "sample", "견본"],
    ["의도 파악", `At 9:17 A.M., what does Mr. Park mean when he writes, "No problem"?`, ["He will do what Ms. Clark asked.", "He has already met Mr. Hill.", "He thinks the menus are correct.", "He does not need any coffee."], "바로 앞에서 커피를 드리고 메뉴도 보여 달라고 부탁했고, 그 말에 '문제없다'고 답했으므로 부탁을 들어주겠다는 뜻이에요.", "No problem", "문제없어요, 그럴게요"],
    ["추론", "What will Mr. Park most likely do next?", ["Meet a guest in the lobby", "Go to Grove Station", "Print some documents", "Call Dalton Foods"], "힐 씨가 9시 30분에 오고 파크 씨가 로비에서 맞겠다고 했으므로 손님을 맞을 거예요. 인쇄할 것은 없다고 했어요.", "show A to B", "A를 B로 안내하다"],
  ]],
  [I, `Dear Mr. Tanaka,

Thank you for staying at the Marlow Hotel from May 6 to May 9. We were sorry to read in your online review that the air conditioner in your room was noisy and that you had difficulty sleeping on your first night.

We take comments like yours seriously. Our maintenance team examined the unit the day after your message was posted and found that a small part was worn out. It has since been replaced. We are also checking the air conditioners in all of the other rooms on the fourth floor.

You mentioned that our front desk staff were kind but were not able to move you to another room. As the hotel was fully booked that night because of a medical conference, there were unfortunately no rooms left.

To make up for the trouble, we would like to offer you one free night on your next visit. Please mention the code MH0506 when you book. The offer is good until the end of this year.

Sincerely,
Olivia Grant
Guest Relations Manager`, [
    ["주제/목적", "Why was the letter written?", ["To respond to a complaint", "To confirm a reservation", "To request a review", "To announce a conference"], "투숙객이 후기에 쓴 불만(에어컨 소음)에 사과하고 조치를 알리는 답장이에요. 콘퍼런스는 방이 없던 이유로만 나와요.", "review", "후기, 평"],
    ["세부사항", "What was the problem with Mr. Tanaka's room?", ["A machine made too much noise.", "It was not cleaned properly.", "It was too far from the elevator.", "The lights did not work."], "에어컨이 시끄러워서 첫날 밤에 잠을 잘 못 잤다고 했어요. 청소나 조명 이야기는 없어요.", "have difficulty -ing", "~하는 데 어려움을 겪다"],
    ["추론", "What is suggested about the hotel on Mr. Tanaka's first night?", ["Every room was occupied.", "Its front desk was closed.", "Its fourth floor was being repaired.", "It lowered its prices."], "그날 밤 의학 콘퍼런스 때문에 fully booked였고 남은 방이 없었다고 했으므로 모든 방이 차 있었어요. 4층 점검은 후기가 올라온 뒤의 일이에요.", "fully booked", "예약이 꽉 찬"],
    ["세부사항", "What must Mr. Tanaka do to receive the offer?", ["Provide a code when booking", "Write another review", "Visit before the end of May", "Call the maintenance team"], "예약할 때 MH0506 코드를 말해 달라고 했어요. 기한은 5월이 아니라 올해 말까지예요.", "make up for", "~을 보상하다"],
    ["동의어", same("good"), ["valid", "skillful", "pleasant", "healthy"], "The offer is good until ~에서 good은 '유효한'이라는 뜻이라 valid와 같아요. 자주 아는 뜻(좋은)으로 pleasant를 고르게 만드는 함정이에요.", "valid", "유효한"],
  ]],
  [I, `Millbrook City Council
NOTICE OF ROAD WORK: Bridge Street

Beginning on Monday, August 4, a section of Bridge Street between Oak Avenue and the river will be closed to all vehicles while old water pipes are replaced. The work is expected to take three weeks.

- Drivers should use Canal Road during this period. Signs will be posted.
- The number 12 bus will not stop on Bridge Street. Passengers can use the temporary stop in front of the post office on Oak Avenue.
- Sidewalks will remain open, and all shops can be reached on foot.
- Water service to some buildings will be interrupted on August 6 from 9 A.M. to noon. Residents who will be affected will receive a separate letter.

Work will take place only between 7 A.M. and 6 P.M. on weekdays in order to limit noise. For updates, visit www.millbrook.example/roads or call the Public Works Office at 555-0177. We thank you for your patience.`, [
    ["주제/목적", "What is the notice mainly about?", ["A temporary street closure", "The opening of a new bridge", "An increase in bus fares", "A plan to build new shops"], "수도관 교체 때문에 브리지 스트리트 일부를 3주 동안 막는다는 안내예요. Bridge는 다리가 아니라 길 이름이에요.", "section", "구간, 부분"],
    ["세부사항", "Why is the work being done?", ["To replace old pipes", "To widen the sidewalks", "To repair a bus stop", "To reduce traffic noise"], "'while old water pipes are replaced'라고 했으므로 오래된 수도관을 바꾸는 공사예요. 소음은 공사 시간을 제한하는 이유로 나와요.", "replace", "교체하다"],
    ["세부사항", "Where should passengers of the number 12 bus go?", ["To Oak Avenue", "To Canal Road", "To the Public Works Office", "To the river"], "임시 정류장이 오크 애비뉴의 우체국 앞에 있다고 했어요. 커낼 로드는 버스 승객이 아니라 운전자가 돌아갈 길이에요.", "temporary", "임시의"],
    ["추론", "What is indicated about the shops on Bridge Street?", ["Customers can still walk to them.", "They will close at noon.", "They will receive a letter.", "They must move to Oak Avenue."], "인도는 계속 열려 있고 모든 상점에 걸어서 갈 수 있다고 했어요. 편지는 단수가 되는 건물의 주민이 받아요.", "on foot", "걸어서"],
    ["사실 확인", "What is true about the road work?", ["It will not be done on weekends.", "It will be finished in one week.", "It will continue through the night.", "It will begin on August 6."], "평일 오전 7시부터 오후 6시까지만 한다고 했으므로 주말에는 하지 않아요. 8월 6일은 물이 잠시 끊기는 날이고 공사는 8월 4일에 시작해요.", "take place", "진행되다, 일어나다"],
  ]],
  [I, `Local Bakery Finds Success Online

When Rosa Martinez opened Rosa's Oven in 2015, she sold bread to people who lived within a few blocks of her small shop on Pine Street. Today, her cookies are eaten in more than thirty cities.

The change began four years ago, when a customer who was moving away asked whether Ms. Martinez could mail her a box of almond cookies every month. "I had never thought about shipping," Ms. Martinez recalled. "But I tried it, and they arrived in perfect condition."

She soon built a simple Web site. Orders grew slowly at first and then jumped after a popular food writer praised the cookies. Ms. Martinez now employs twelve people and rents a second kitchen that is used only for online orders.

In spite of this growth, she has no plans to close the original shop. "Talking with my neighbors every morning is still the best part of my day," she said. Next spring, she will begin teaching weekend baking classes there.`, [
    ["주제/목적", "What is the article mainly about?", ["How a small business grew", "Why a bakery moved to another city", "How to bake almond cookies", "Where to find a good Web designer"], "동네 빵집이 온라인 판매로 서른 개가 넘는 도시까지 커진 과정을 소개하는 기사예요. 만드는 법은 나오지 않아요.", "success", "성공"],
    ["세부사항", "What gave Ms. Martinez the idea to mail her cookies?", ["A request from a customer", "Advice from a food writer", "An advertisement on a Web site", "A class that she attended"], "이사 가는 손님이 매달 쿠키를 부쳐 줄 수 있느냐고 물은 것이 시작이었어요. 음식 작가의 칭찬은 그 뒤에 주문이 늘어난 계기예요.", "ship", "배송하다"],
    ["세부사항", "What is the second kitchen used for?", ["Preparing online orders", "Teaching baking classes", "Testing new recipes", "Serving local customers"], "'used only for online orders'라고 했어요. 제빵 수업은 내년 봄에 원래 가게에서 할 예정이에요.", "rent", "임차하다, 빌리다"],
    ["추론", "What is suggested about the shop on Pine Street?", ["It will remain open.", "It has been sold.", "It is larger than before.", "It is closed in the morning."], "원래 가게를 닫을 계획이 없고 매일 아침 이웃과 이야기한다고 했으므로 계속 열려 있을 거예요. 커졌다는 말은 없어요.", "original", "원래의"],
    ["동의어", same("jumped"), ["increased", "moved", "attacked", "skipped"], "천천히 늘던 주문이 '갑자기 크게 늘었다'는 뜻이라 increased와 가까워요. 몸을 움직이는 뜻이 아니므로 moved나 skipped는 맞지 않아요.", "praise", "칭찬하다"],
  ]],
  [A, `To: Marcus Webb <mwebb@fairline.example>
From: Ingrid Solberg <isolberg@nordicpaper.example>
Date: November 3
Subject: Your order no. 7741

Dear Mr. Webb,

I am writing in regard to the 500 boxes of recycled envelopes that you ordered on October 28. Owing to a fire at our supplier's warehouse, we currently have only 320 boxes on hand, and we do not anticipate receiving further stock before November 24.

I see two ways to proceed. We could ship the 320 boxes immediately and send the balance as soon as it reaches us, with no additional delivery charge. Alternatively, we could fill the entire order now by substituting our premium envelopes for the missing 180 boxes. These normally cost 15 percent more, but we would honor the original price.

I am aware that your winter catalog is scheduled to be mailed on November 17. If you need all of the envelopes by that date, the second option may be preferable. Samples of the premium envelopes were sent to you by courier this morning so that you can judge the quality for yourself.

Please let me know your decision by Friday, and I will make the arrangements personally.

Kind regards,
Ingrid Solberg
Account Manager, Nordic Paper`, [
    ["주제/목적", "What is the main purpose of the e-mail?", ["To propose solutions to a supply problem", "To request payment for a recent order", "To advertise a new line of envelopes", "To report damage to a shipment"], "재고가 모자라게 된 사정을 알리고 두 가지 해결 방법을 제안하는 글이에요. 고급 봉투는 대안으로 나올 뿐 광고가 목적이 아니에요.", "owing to", "~ 때문에"],
    ["세부사항", "What caused the shortage?", ["An accident at a supplier's facility", "An error in an order form", "A delay by a courier company", "An unexpected rise in prices"], "공급업체 창고의 화재 때문이라고 했어요. fire를 accident, warehouse를 facility로 바꿔 말한 정답이에요.", "warehouse", "창고"],
    ["추론", "What is implied about the premium envelopes?", ["Mr. Webb would not pay extra for them.", "They are made by a different company.", "They will not be available until November 24.", "Mr. Webb has ordered them before."], "보통 15% 더 비싸지만 '원래 가격을 그대로 적용하겠다(honor the original price)'고 했으므로 추가로 낼 돈이 없어요. 11월 24일은 일반 봉투가 들어오는 날이에요.", "substitute A for B", "B 대신 A를 쓰다"],
    ["동의어", same("balance"), ["remainder", "stability", "payment", "comparison"], "320상자를 먼저 보내고 '나머지'를 나중에 보낸다는 뜻이라 remainder와 같아요. balance에는 균형, 잔액이라는 뜻도 있지만 여기서는 남은 물량이에요.", "balance", "나머지, 잔여분"],
    ["추론", "Why does Ms. Solberg mention the catalog?", ["To explain why one option may be better", "To ask for a copy of it", "To suggest changing its mailing date", "To apologize for a printing mistake"], "카탈로그를 11월 17일에 보내야 하는데 나머지 봉투는 24일 이후에나 오므로, 한 번에 다 받는 두 번째 방법이 나을 수 있다고 설명하려는 거예요.", "preferable", "더 나은, 선호할 만한"],
  ]],
  [A, `Notes from the Field: Why We Stopped Holding Monday Meetings
By Theo Laurent, Operations Director, Castell Design

For years, our entire staff gathered every Monday at nine. The meeting was meant to last thirty minutes; it rarely ended before ten. When I finally calculated what those hours cost us, the figure exceeded the annual budget for our training program.

In February, we replaced the meeting with a short written update. Each team posts three sentences: what it finished, what it is working on, and where it needs help. Colleagues respond only if they have something useful to contribute.

I expected complaints, and there were a few. Some people missed the chance to chat, so we now have an optional breakfast on the first Monday of the month. What surprised me was the change in quieter employees. Several who had seldom spoken in the meeting turned out to have excellent ideas once they were able to write them down.

The approach is not perfect. Sensitive issues still call for a conversation, and new hires need more personal contact than a written message can offer. Even so, when I asked the staff in June whether we should bring the meeting back, only two of our fifty-four employees said yes.`, [
    ["주제/목적", "What is the article mainly about?", ["Replacing a regular meeting with written updates", "Reducing the cost of a training program", "Hiring employees who write well", "Planning social events for a large staff"], "매주 월요일 회의를 짧은 글로 바꾼 경험을 소개하는 글이에요. 교육 예산은 회의 비용이 얼마나 컸는지 비교하려고 나왔어요.", "replace A with B", "A를 B로 바꾸다"],
    ["추론", "What is suggested about the Monday meetings?", ["They often ran longer than planned.", "They were attended only by managers.", "They were held in the training room.", "They usually began late."], "30분짜리로 계획했지만 10시 전에 끝나는 일이 드물었다고 했으므로 자주 길어졌어요. 전 직원이 모였고, 늦게 시작했다는 말은 없어요.", "rarely", "좀처럼 ~ 않다"],
    ["세부사항", "What did Mr. Laurent find surprising?", ["Quiet employees shared good ideas.", "Nobody complained about the change.", "Employees wrote very long updates.", "Few people came to the breakfast."], "What surprised me 뒤에, 회의에서 거의 말하지 않던 직원들이 글로는 훌륭한 생각을 냈다고 했어요. 불만은 몇 건 있었다고 했어요.", "seldom", "거의 ~ 않는"],
    ["동의어", same("call for"), ["require", "telephone", "announce", "invite"], "민감한 문제에는 여전히 대화가 '필요하다'는 뜻이라 require와 같아요. call만 보고 telephone(전화하다)을 고르지 않도록 조심하세요.", "call for", "~을 필요로 하다"],
    ["추론", "What can be concluded about the staff in June?", ["Most of them preferred the new system.", "Most of them had recently been hired.", "They asked for more meetings.", "They were unhappy with the breakfast."], "54명 가운데 회의를 되살리자고 한 사람이 두 명뿐이었으므로 대부분 새 방식을 더 좋아한다고 볼 수 있어요.", "bring back", "되살리다"],
  ]],
  [A, `Westfield Museum of Science
Volunteer Guide Program

The museum is seeking volunteer guides for its new exhibition, Oceans of Tomorrow, which opens on March 15. Guides lead groups of up to fifteen visitors and answer questions about the displays.

Requirements
Applicants must be at least 18 years old and able to commit to one four-hour shift per week for a minimum of six months. A background in science is helpful but by no means essential, as all guides complete a short online course followed by two days of on-site practice. Fluency in a second language is a particular advantage, since nearly a third of our visitors come from abroad.

Benefits
Volunteers receive free admission for themselves and one guest, a 25 percent discount in the museum shop, and invitations to lectures by visiting researchers. Travel expenses are not reimbursed.

How to apply
Submit the form on our Web site by January 31. Suitable applicants will be invited to a group interview in the second week of February. Those who volunteered with us last year need not attend the interview but must still complete the form.`, [
    ["세부사항", "What are volunteer guides expected to do?", ["Show groups around an exhibition", "Conduct scientific research", "Work in the museum shop", "Translate signs for visitors"], "최대 15명의 관람객을 이끌고 전시물에 대한 질문에 답한다고 했어요. 외국어 능력은 장점이지만 번역을 시킨다는 말은 없어요.", "exhibition", "전시회"],
    ["사실 확인", "What is required of all applicants?", ["Being available every week", "Having a degree in science", "Speaking a second language", "Owning a car"], "일주일에 한 번 4시간씩, 최소 6개월을 약속할 수 있어야 해요. 과학 지식과 외국어는 있으면 좋은 조건일 뿐이에요.", "commit to", "~을 (하기로) 약속하다"],
    ["추론", "What is suggested about the museum?", ["Many of its visitors are from other countries.", "It offers free admission in March.", "It has recently moved to a new building.", "Its guides are all professional scientists."], "관람객의 거의 3분의 1이 해외에서 온다고 했어요. 무료 입장은 자원봉사자와 동반 한 명에게만 주는 혜택이에요.", "from abroad", "해외에서 온"],
    ["사실 확인", "What is NOT offered to volunteers?", ["Payment of travel costs", "Reduced prices in a shop", "Invitations to lectures", "Free entry for a guest"], "'Travel expenses are not reimbursed'라고 했으므로 교통비는 주지 않아요. 할인, 강연 초대, 동반자 무료 입장은 모두 혜택에 있어요.", "reimburse", "(쓴 돈을) 돌려주다"],
    ["세부사항", "What is indicated about people who volunteered last year?", ["They do not have to be interviewed.", "They do not have to fill out a form.", "They can apply after January 31.", "They must repeat the online course."], "면접에는 오지 않아도 되지만 신청서는 작성해야 한다고 했어요. 기한이나 교육에 대한 예외는 나오지 않아요.", "need not", "~할 필요가 없다"],
  ]],
];

export const PART7 = RAW.map(([level, passage, qs], i) => ({
  bank: `7-${i + 1}`, level, passage,
  questions: qs.map(([category, question, choices, explanation_ko, key_word, key_word_ko]) =>
    ({ question, category, choices, answer_index: 0, explanation_ko, key_word, key_word_ko })),
}));
