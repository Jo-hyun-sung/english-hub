// 📖 내장 Part 7 문제 은행 (독해): 지문 하나에 문제 5개, AI 없이 바로 푼다. 직접 쓴 고정 내용
// 정답은 항상 맨 앞에 적고, 낼 때 섞는다(해설에서 보기 위치를 말하지 않는다). bank 번호가 푼 기록에 남으니 새 지문은 끝에만 더한다.
// 화면에서 2·3·5문제 중 고르므로, 문제끼리 서로 기대지 않게 쓴다.
// [수준, 지문, [[유형, 질문, [정답, 오답, 오답, 오답], 해설, 핵심 어휘, 뜻] × 5]]
const B = "basic", I = "intermediate", A = "advanced";
const SPOT = "문장 위치"; // [SPOT, 넣을 문장, 자리 번호, 해설, 핵심 어휘, 뜻]. 지문에는 — [1] — … — [4] —를 적는다 (이 문제를 내지 않을 때는 지운다)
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
    ["세부사항", "What is the regular price for cleaning an apartment with three rooms?", ["$90", "$60", "$115", "$130"], "가격표에서 방 3~4개인 큰 아파트는 90달러예요. 60달러는 방 1~2개, 130달러부터는 주택 가격이에요.", "regular price", "정가"],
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

Thank you for staying at the Marlow Hotel from May 6 to May 9. We were sorry to read in your online review that the air conditioner in your room was noisy and that you had difficulty sleeping on your first night. — [1] —

We take comments like yours seriously. Our maintenance team examined the unit the day after your message was posted and found that a small part was worn out. It has since been replaced. We are also checking the air conditioners in all of the other rooms on the fourth floor. — [2] —

You mentioned that our front desk staff were kind but were not able to move you to another room. As the hotel was fully booked that night because of a medical conference, there were unfortunately no rooms left. — [3] —

To make up for the trouble, we would like to offer you one free night on your next visit. Please mention the code MH0506 when you book. The offer is good until the end of this year. — [4] —

Sincerely,
Olivia Grant
Guest Relations Manager`, [
    ["주제/목적", "Why was the letter written?", ["To respond to a complaint", "To confirm a reservation", "To request a review", "To announce a conference"], "투숙객이 후기에 쓴 불만(에어컨 소음)에 사과하고 조치를 알리는 답장이에요. 콘퍼런스는 방이 없던 이유로만 나와요.", "review", "후기, 평"],
    ["세부사항", "What was the problem with Mr. Tanaka's room?", ["A machine made too much noise.", "It was not cleaned properly.", "It was too far from the elevator.", "The lights did not work."], "에어컨이 시끄러워서 첫날 밤에 잠을 잘 못 잤다고 했어요. 청소나 조명 이야기는 없어요.", "have difficulty -ing", "~하는 데 어려움을 겪다"],
    ["추론", "What is suggested about the hotel on Mr. Tanaka's first night?", ["Every room was occupied.", "Its front desk was closed.", "Its fourth floor was being repaired.", "It lowered its prices."], "그날 밤 의학 콘퍼런스 때문에 fully booked였고 남은 방이 없었다고 했으므로 모든 방이 차 있었어요. 4층 점검은 후기가 올라온 뒤의 일이에요.", "fully booked", "예약이 꽉 찬"],
    ["세부사항", "What must Mr. Tanaka do to receive the offer?", ["Provide a code when booking", "Write another review", "Visit before the end of May", "Call the maintenance team"], "예약할 때 MH0506 코드를 말해 달라고 했어요. 기한은 5월이 아니라 올해 말까지예요.", "make up for", "~을 보상하다"],
    [SPOT, "We hope this will prevent the same problem in the future.", 2, "this는 바로 앞의 '4층 다른 방의 에어컨도 점검하고 있다'를 가리켜요. 같은 고장을 막으려는 일이라 그 뒤에 와야 이어져요.", "prevent", "막다, 예방하다"],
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

When Rosa Martinez opened Rosa's Oven in 2015, she sold bread to people who lived within a few blocks of her small shop on Pine Street. Today, her cookies are eaten in more than thirty cities. — [1] —

The change began four years ago, when a customer who was moving away asked whether Ms. Martinez could mail her a box of almond cookies every month. "I had never thought about shipping," Ms. Martinez recalled. "But I tried it, and they arrived in perfect condition." — [2] —

She soon built a simple Web site. Orders grew slowly at first and then jumped after a popular food writer praised the cookies. Ms. Martinez now employs twelve people and rents a second kitchen that is used only for online orders. — [3] —

In spite of this growth, she has no plans to close the original shop. "Talking with my neighbors every morning is still the best part of my day," she said. — [4] — Next spring, she will begin teaching weekend baking classes there.`, [
    ["주제/목적", "What is the article mainly about?", ["How a small business grew", "Why a bakery moved to another city", "How to bake almond cookies", "Where to find a good Web designer"], "동네 빵집이 온라인 판매로 서른 개가 넘는 도시까지 커진 과정을 소개하는 기사예요. 만드는 법은 나오지 않아요.", "success", "성공"],
    ["세부사항", "What gave Ms. Martinez the idea to mail her cookies?", ["A request from a customer", "Advice from a food writer", "An advertisement on a Web site", "A class that she attended"], "이사 가는 손님이 매달 쿠키를 부쳐 줄 수 있느냐고 물은 것이 시작이었어요. 음식 작가의 칭찬은 그 뒤에 주문이 늘어난 계기예요.", "ship", "배송하다"],
    ["세부사항", "What is the second kitchen used for?", ["Preparing online orders", "Teaching baking classes", "Testing new recipes", "Serving local customers"], "'used only for online orders'라고 했어요. 제빵 수업은 내년 봄에 원래 가게에서 할 예정이에요.", "rent", "임차하다, 빌리다"],
    ["추론", "What is suggested about the shop on Pine Street?", ["It will remain open.", "It has been sold.", "It is larger than before.", "It is closed in the morning."], "원래 가게를 닫을 계획이 없고 매일 아침 이웃과 이야기한다고 했으므로 계속 열려 있을 거예요. 커졌다는 말은 없어요.", "original", "원래의"],
    [SPOT, "It operates even on Sundays, when the shop is closed.", 3, "It은 바로 앞의 '온라인 주문에만 쓰는 두 번째 주방'을 가리켜요. 가게(the shop)는 따로 나오므로 It이 가게일 수는 없어요.", "operate", "운영되다, 가동하다"],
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
    ["추론", "What is implied about the premium envelopes?", ["Mr. Webb would not be charged extra for them.", "They are made by a different company.", "They will not be available until November 24.", "Mr. Webb has ordered them before."], "보통 15% 더 비싸지만 '원래 가격을 그대로 적용하겠다(honor the original price)'고 했으므로 추가로 낼 돈이 없어요. 11월 24일은 일반 봉투가 들어오는 날이에요.", "substitute A for B", "B 대신 A를 쓰다"],
    ["동의어", same("balance"), ["remainder", "stability", "payment", "comparison"], "320상자를 먼저 보내고 '나머지'를 나중에 보낸다는 뜻이라 remainder와 같아요. balance에는 균형, 잔액이라는 뜻도 있지만 여기서는 남은 물량이에요.", "balance", "나머지, 잔여분"],
    ["추론", "Why does Ms. Solberg mention the catalog?", ["To explain why one option may be better", "To ask for a copy of it", "To suggest changing its mailing date", "To apologize for a printing mistake"], "카탈로그를 11월 17일에 보내야 하는데 나머지 봉투는 24일 이후에나 오므로, 한 번에 다 받는 두 번째 방법이 나을 수 있다고 설명하려는 거예요.", "preferable", "더 나은, 선호할 만한"],
  ]],
  [A, `Notes from the Field: Why We Stopped Holding Monday Meetings
By Theo Laurent, Operations Director, Castell Design

For years, our entire staff gathered every Monday at nine. The meeting was meant to last thirty minutes; it rarely ended before ten. When I finally calculated what those hours cost us, the figure exceeded the annual budget for our training program. — [1] —

In February, we replaced the meeting with a short written update. Each team posts three sentences: what it finished, what it is working on, and where it needs help. Colleagues respond only if they have something useful to contribute. — [2] —

I expected complaints, and there were a few. Some people missed the chance to chat, so we now have an optional breakfast on the first Monday of the month. — [3] — What surprised me was the change in quieter employees. Several who had seldom spoken in the meeting turned out to have excellent ideas once they were able to write them down.

The approach is not perfect. Sensitive issues still call for a conversation, and new hires need more personal contact than a written message can offer. — [4] — Even so, when I asked the staff in June whether we should bring the meeting back, only two of our fifty-four employees said yes.`, [
    ["주제/목적", "What is the article mainly about?", ["Replacing a regular meeting with written updates", "Reducing the cost of a training program", "Hiring employees who write well", "Planning social events for a large staff"], "매주 월요일 회의를 짧은 글로 바꾼 경험을 소개하는 글이에요. 교육 예산은 회의 비용이 얼마나 컸는지 비교하려고 나왔어요.", "replace A with B", "A를 B로 바꾸다"],
    ["추론", "What is suggested about the Monday meetings?", ["They often ran longer than planned.", "They were attended only by managers.", "They were held in the training room.", "They usually began late."], "30분짜리로 계획했지만 10시 전에 끝나는 일이 드물었다고 했으므로 자주 길어졌어요. 전 직원이 모였고, 늦게 시작했다는 말은 없어요.", "rarely", "좀처럼 ~ 않다"],
    ["세부사항", "What did Mr. Laurent find surprising?", ["Quiet employees shared good ideas.", "Nobody complained about the change.", "Employees wrote very long updates.", "Few people came to the breakfast."], "What surprised me 뒤에, 회의에서 거의 말하지 않던 직원들이 글로는 훌륭한 생각을 냈다고 했어요. 불만은 몇 건 있었다고 했어요.", "seldom", "거의 ~ 않는"],
    ["추론", "What can be concluded about the staff in June?", ["Most of them preferred the new system.", "Most of them had recently been hired.", "They asked for more meetings.", "They were unhappy with the breakfast."], "54명 가운데 회의를 되살리자고 한 사람이 두 명뿐이었으므로 대부분 새 방식을 더 좋아한다고 볼 수 있어요.", "bring back", "되살리다"],
    [SPOT, "Around half of the staff usually attend it.", 3, "it은 바로 앞의 '원하는 사람만 오는 첫째 월요일 아침 식사'를 가리켜요. 예전 회의에는 전 직원이 모였으니 절반이라는 말과 맞지 않아요.", "attend", "참석하다"],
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
    ["세부사항", "What is indicated about people who volunteered last year?", ["They do not have to be interviewed.", "They do not have to fill out a form.", "They can apply after January 31.", "They will receive a larger discount."], "면접에는 오지 않아도 되지만 신청서는 작성해야 한다고 했어요. 기한이나 할인에 대한 예외는 나오지 않아요.", "need not", "~할 필요가 없다"],
  ]],
  [B, `HELP WANTED: Blue Door Café

Blue Door Café on Market Street is looking for two part-time servers. The work is fun, and our team is friendly.

What you will do
- Take orders and bring food to customers
- Clean the tables
- Help in the kitchen when it is busy

What you need
- You must be 18 or older.
- You must be able to work on weekends.
- You do not need experience. We will train you for one week.

The pay is $16 an hour, and workers get a free meal during each shift. Shifts are five hours long.

If you are interested, please come to the café between 2 P.M. and 4 P.M. on any weekday and speak with Carla, the manager. Bring a copy of your résumé with you. Please do not call or e-mail. We would like our new servers to start on July 1.`, [
    ["주제/목적", "What is the purpose of the notice?", ["To find new workers", "To advertise a new menu", "To announce a café opening", "To invite people to a class"], "제목이 '직원 구함'이라는 뜻(HELP WANTED)이고, 시간제 종업원 두 명을 찾고 있어요. 교육은 뽑힌 사람이 받는 것이에요.", "part-time", "시간제의"],
    ["세부사항", "What must workers be able to do?", ["Work on weekends", "Cook a meal", "Work full-time", "Drive a car"], "'You must be able to work on weekends'라고 했어요. 부엌일은 바쁠 때 돕는 것이고, 요리를 할 줄 알아야 한다는 말은 없어요.", "be able to", "~할 수 있다"],
    ["사실 확인", "What is true about the job?", ["Free meals are given.", "Experience is required.", "Training lasts one month.", "The pay is $18 an hour."], "근무 때마다 무료 식사가 나온다고 했어요. 경험은 필요 없고, 교육은 일주일이며, 시급은 16달러예요.", "shift", "근무 시간, 교대 근무"],
    ["세부사항", "How should people apply?", ["By visiting the café", "By sending an e-mail", "By calling Carla", "By filling out an online form"], "평일 오후 2시에서 4시 사이에 카페로 와서 매니저에게 말하라고 했어요. 전화나 이메일은 하지 말라고 했어요.", "apply", "지원하다"],
    ["동의어", same("busy"), ["crowded", "closed", "clean", "noisy"], "부엌이 바쁘다는 것은 손님과 주문이 많다는 뜻이므로 crowded(붐비는)와 가장 가까워요. 시끄럽다는 뜻은 아니에요.", "busy", "바쁜, 붐비는"],
  ]],
  [B, `To: Helen Brooks
From: Oak Street Library
Date: February 8
Subject: Your books

Dear Ms. Brooks,

The book you asked for, A Short History of Paris, is now at the library. We will keep it for you at the front desk for seven days. Please bring your library card when you come.

Also, two of the books you borrowed in January were due on February 5. They are:
- Easy Italian Cooking
- The Night Train

Please return them soon. The fee for late books is 20 cents a day for each book. You can use the return box outside the main door when the library is closed.

If you need more time with The Night Train, you can keep it for two more weeks. Just call us or go to our Web site. However, another reader is waiting for Easy Italian Cooking, so we cannot give you more time with that one.

Thank you,
Oak Street Library
555-0118`, [
    ["세부사항", "What does the library ask Ms. Brooks to bring?", ["Her library card", "A form of payment", "A copy of the e-mail", "A list of books"], "책을 찾으러 올 때 도서관 카드를 가져오라고 했어요. 이메일을 출력해 오라는 말은 없어요.", "library card", "도서관 카드"],
    ["추론", "What is suggested about Easy Italian Cooking?", ["Someone else wants to read it.", "Ms. Brooks has already returned it.", "It is being sold by the library.", "It was damaged in January."], "다른 사람이 기다리고 있어서(another reader is waiting) 더 빌려줄 수 없다고 했어요. 아직 돌려주지 않은 책이에요.", "borrow", "빌리다"],
    ["세부사항", "What can people do when the library is closed?", ["Leave books in a box", "Pick up books at the desk", "Pay a late fee by phone", "Read books in the lobby"], "문을 닫은 때에는 정문 밖의 반납함을 쓸 수 있다고 했어요. 예약한 책은 프런트에서 찾아야 해요.", "return", "반납하다"],
    ["세부사항", "How can Ms. Brooks keep The Night Train longer?", ["By calling the library", "By paying two dollars", "By visiting the front desk", "By returning another book"], "전화하거나 웹사이트에 가면 2주 더 볼 수 있다고 했어요. 돈을 낸다는 말은 늦게 돌려줄 때의 이야기예요.", "keep", "가지고 있다"],
    ["동의어", same("fee"), ["charge", "time", "reason", "letter"], "늦은 책에 내는 '요금'이라는 뜻이라 charge와 같아요.", "fee", "요금, 수수료"],
  ]],
  [B, `Kenji Mori (11:02 A.M.)
Hi, Lisa. I'm at the supermarket now. What do we need for the office party?

Lisa Grant (11:03 A.M.)
Hi! We need drinks and paper plates. The cake is coming from Rose Bakery at 2:00.

Kenji Mori (11:05 A.M.)
OK. How many people are coming?

Lisa Grant (11:06 A.M.)
About 25. Please get orange juice and water. Some people don't like soda.

Kenji Mori (11:10 A.M.)
Got it. They have fruit on sale, too. Should I buy some?

Lisa Grant (11:11 A.M.)
Why not? Mr. Adams loves strawberries, and it's his last day before he retires.

Kenji Mori (11:12 A.M.)
Great. Do you have a card for him?

Lisa Grant (11:13 A.M.)
Yes, it's on my desk. Please sign it when you get back. Everyone else has already signed it.

Kenji Mori (11:14 A.M.)
I will. See you in about 30 minutes.`, [
    ["세부사항", "Why is the party being held?", ["A coworker is leaving.", "A new office is opening.", "It is Ms. Grant's birthday.", "A bakery won a prize."], "애덤스 씨가 은퇴하기 전 마지막 날이라고 했어요. 케이크가 나오지만 생일이라는 말은 없어요.", "retire", "은퇴하다"],
    ["세부사항", "What will Mr. Mori NOT buy?", ["A cake", "Orange juice", "Paper plates", "Fruit"], "케이크는 로즈 베이커리에서 2시에 배달돼요. 주스와 접시, 과일은 모두 모리 씨가 사기로 했어요.", "on sale", "할인 중인"],
    ["의도 파악", `At 11:11 A.M., what does Ms. Grant mean when she writes, "Why not"?`, ["Mr. Mori should buy some fruit.", "She does not know the reason.", "The fruit is too expensive.", "Mr. Adams cannot come."], "과일을 살까 묻는 말에 '안 될 게 뭐 있어요?', 즉 좋다고 답한 거예요. 이유를 묻는 말이 아니에요.", "Why not?", "좋아요, 그러죠"],
    ["추론", "Where most likely is Ms. Grant?", ["At the office", "At a bakery", "At a supermarket", "At Mr. Adams's house"], "카드가 자기 책상 위에 있고 모리 씨에게 '돌아오면' 서명하라고 했으므로 사무실에 있을 거예요. 슈퍼마켓에 있는 사람은 모리 씨예요.", "get back", "돌아오다"],
    ["세부사항", "What will Mr. Mori do when he returns?", ["Sign a card", "Order a cake", "Clean a desk", "Call Mr. Adams"], "돌아오면 카드에 서명해 달라는 부탁에 그러겠다고 했어요.", "sign", "서명하다"],
  ]],
  [I, `Customer Review
Product: TrailLite 55 Suitcase
Rating: 4 out of 5 stars
Reviewed by: Nadia Farouk

I travel for work about twice a month, so I need a suitcase that can take some rough treatment. I bought the TrailLite 55 in March to replace an older bag whose handle had broken, and I have now taken it on nine trips.

The best thing about it is the weight. Even when it is full, I can lift it into the overhead bin without help. The wheels are quiet and move smoothly, and the front pocket is just the right size for my laptop.

My only complaint is the color. The suitcase looked dark blue in the photos online, but it is actually closer to purple. The company offered to take it back at no charge, but I needed it for a trip the next day, so I kept it. I have grown used to it since then.

It costs more than similar bags, but it comes with a ten-year guarantee. If you fly often, I think it is money well spent.`, [
    ["추론", "What is suggested about Ms. Farouk?", ["She often takes business trips.", "She works for a suitcase company.", "She bought the item as a gift.", "She prefers to travel by car."], "한 달에 두 번쯤 일 때문에 여행한다고 했어요. 이동은 비행기 선반(overhead bin)에 넣는다는 말에서 비행기임을 알 수 있어요.", "overhead bin", "(비행기) 머리 위 짐칸"],
    ["세부사항", "What does Ms. Farouk like most about the suitcase?", ["It is light.", "It is quiet.", "It is inexpensive.", "It is large."], "'The best thing about it is the weight'라고 했고 가득 차도 혼자 들 수 있다고 했어요. 바퀴가 조용한 것도 좋다고 했지만 가장 좋은 점은 아니에요.", "weight", "무게"],
    ["세부사항", "What problem does Ms. Farouk mention?", ["The color was not what she expected.", "The handle broke after nine trips.", "The front pocket is too small.", "The order arrived a day late."], "사진에서는 남색이었는데 실제로는 보라색에 가까웠다고 했어요. 손잡이가 부러진 것은 예전 가방이에요.", "complaint", "불만"],
    ["세부사항", "Why did Ms. Farouk decide not to return the suitcase?", ["She needed to use it right away.", "She would have had to pay a fee.", "She had lost the receipt.", "She preferred the new color."], "다음 날 여행에 필요해서 그냥 썼다고 했어요. 회사가 무료로 받아 주겠다고 했으므로 비용 때문이 아니에요.", "at no charge", "무료로"],
    ["동의어", same("rough"), ["harsh", "approximate", "unfinished", "uneven"], "rough treatment는 가방을 '거칠게' 다루는 것이라 harsh와 같아요. rough에는 '대략의(approximate)'라는 뜻도 있지만 여기서는 아니에요.", "rough", "거친"],
  ]],
  [I, `Farah Aziz (2:15 P.M.)
Hi, both. The printing company just called. The banners for Saturday's charity run won't be ready until Friday evening.

Doug Pell (2:17 P.M.)
That's cutting it close. We start setting up at 6 A.M. on Saturday, and the shop doesn't open until 9.

Farah Aziz (2:18 P.M.)
They close at 8 P.M. on Friday. Could one of you pick them up?

Sonia Reyes (2:20 P.M.)
I can. I'll be driving back from the airport around 7, and the shop is on my way.

Farah Aziz (2:21 P.M.)
You're a lifesaver, Sonia. They're already paid for, so just give them our organization's name.

Doug Pell (2:23 P.M.)
Will they fit in your car? The one for the finish line is four meters long.

Sonia Reyes (2:24 P.M.)
They come rolled up, don't they? I can put the back seats down.

Farah Aziz (2:26 P.M.)
Right. Doug, how are we doing with volunteers?

Doug Pell (2:28 P.M.)
We have 34, but I'd feel better with 40. I'm going to post another message on our Web site this afternoon.`, [
    ["주제/목적", "What are the writers mainly discussing?", ["Preparations for an event", "The cost of printing banners", "A trip to the airport", "The design of a Web site"], "토요일 자선 달리기 행사의 현수막과 자원봉사자를 이야기하고 있어요. 현수막 값은 이미 치렀다고만 했어요.", "charity", "자선"],
    ["의도 파악", `At 2:17 P.M., what does Mr. Pell imply when he writes, "That's cutting it close"?`, ["There will be little time to spare.", "The banners are not long enough.", "The shop is near the event site.", "The race should be shorter."], "금요일 저녁에 나오는데 토요일 새벽 6시부터 준비해야 하므로 시간이 아슬아슬하다는 뜻이에요. close를 '가까운 곳'으로 이해하면 함정에 빠져요.", "cut it close", "시간이 아슬아슬하다"],
    ["세부사항", "What will Ms. Reyes do on Friday?", ["Collect some items", "Pay for some banners", "Fly to another city", "Set up a finish line"], "공항에서 돌아오는 길에 현수막을 찾아오기로 했어요. 돈은 이미 냈고, 준비는 토요일에 해요.", "on one's way", "가는 길에"],
    ["추론", "What is indicated about the printing shop?", ["It opens too late on Saturday.", "It is located at the airport.", "It delivers large orders.", "It is sponsoring the race."], "준비는 6시에 시작하는데 가게는 9시에야 연다고 했으므로, 토요일에는 찾을 수 없어요.", "until", "~까지"],
    ["세부사항", "What does Mr. Pell plan to do this afternoon?", ["Look for more volunteers", "Measure a car", "Call the printing company", "Test a Web site"], "자원봉사자가 34명인데 40명이면 좋겠다며 웹사이트에 글을 또 올리겠다고 했어요.", "post", "(글을) 올리다"],
  ]],
  [I, `Kingsley Station to Get New Look

KINGSLEY (April 22) — Work to modernize Kingsley Station will begin on May 15, the Regional Rail Authority announced yesterday. The station, which was built in 1931, is used by almost 20,000 passengers a day, more than three times as many as when it opened.

The project will add two elevators, a larger waiting area, and a covered walkway to the bus terminal. The famous clock above the main entrance will be cleaned and repaired, but its appearance will not change. "People here feel strongly about that clock," said project director Ian Moffat. "We promised to leave it as it is."

Trains will continue to run throughout the project. However, platform 3 will be closed from June to August, and passengers are advised to check the departure boards carefully during that time. The ticket office will move to a temporary building in the north parking area.

The entire project should be finished by next March. It is being paid for by the national government and the city.`, [
    ["주제/목적", "What is the article mainly about?", ["Improvements to a train station", "The history of a clock", "A new train schedule", "The opening of a bus terminal"], "오래된 역을 현대식으로 고치는 공사를 알리는 기사예요. 시계와 버스 터미널은 그 일부로 나와요.", "modernize", "현대화하다"],
    ["추론", "What is suggested about the station?", ["It has become much busier over the years.", "It was moved to a new location in 1931.", "It is the largest station in the region.", "It has had elevators for a long time."], "하루 승객이 처음 열었을 때의 세 배가 넘는다고 했어요. 승강기는 이번에 새로 놓는 거예요.", "passenger", "승객"],
    ["사실 확인", "What is NOT part of the project?", ["A new parking area", "Two elevators", "A covered walkway", "A bigger waiting area"], "승강기, 지붕 있는 통로, 넓은 대기실은 모두 두 번째 문단에 있어요. 주차장은 임시 매표소가 들어설 자리일 뿐이에요.", "covered", "지붕이 있는"],
    ["세부사항", "What did Mr. Moffat promise about the clock?", ["It will look the same.", "It will be moved indoors.", "It will be replaced by March.", "It will be made larger."], "청소하고 고치지만 모습은 바꾸지 않겠다고 약속했어요(leave it as it is).", "appearance", "겉모습"],
    ["세부사항", "What will happen in June?", ["One platform will close.", "The ticket office will reopen.", "Trains will stop running.", "The project will be completed."], "3번 승강장을 6월부터 8월까지 닫는다고 했어요. 기차는 공사 내내 다니고, 공사는 내년 3월에 끝나요.", "platform", "승강장"],
  ]],
  [A, `Vegetables with a View
By Camille Duarte

Few shoppers at the Harrow Lane supermarket realize that the lettuce in their baskets was grown directly above their heads. The store's roof is home to a 2,000-square-meter greenhouse run by Skyline Greens, a company founded by former architect Joel Aberg. — [1] —

Mr. Aberg got the idea while designing office towers. "I kept drawing empty roofs," he said. "It struck me as a terrible waste." He spent two years persuading property owners to let him try. — [2] — Most were worried about the weight of the soil, so he developed a system in which plants grow in water instead.

The arrangement suits both parties. The supermarket pays no transportation costs, and heat from its refrigerators, which would otherwise be lost, keeps the greenhouse warm in winter. Skyline Greens, for its part, pays a modest rent. — [3] —

Not everything has gone according to plan. An early attempt to grow strawberries was abandoned after insects ruined the crop, and electricity bills remain stubbornly high. Still, the company turned a profit for the first time last year and has signed agreements for four more roofs, including that of a hospital. — [4] —`, [
    ["주제/목적", "What is the main topic of the article?", ["A business that grows food on rooftops", "A supermarket that sells its own brand", "An architect who designs hospitals", "A way to reduce electricity bills"], "슈퍼마켓 지붕의 온실에서 채소를 기르는 회사를 소개하는 기사예요. 전기 요금은 아직 풀지 못한 문제로 나와요.", "greenhouse", "온실"],
    ["세부사항", "Why did Mr. Aberg decide to grow plants in water?", ["To reduce the load on buildings", "To protect the plants from insects", "To save money on heating", "To make the plants grow faster"], "건물 주인들이 흙의 무게를 걱정했기 때문에 물에서 기르는 방식을 만들었어요. 벌레는 딸기를 포기한 이유예요.", "load", "하중, 무게"],
    ["추론", "What is implied about the supermarket's refrigerators?", ["They help to heat the greenhouse.", "They are owned by Skyline Greens.", "They need to be replaced soon.", "They are kept on the roof."], "냉장고에서 나오는 열이 겨울에 온실을 따뜻하게 해 준다고 했어요. 버려질 열을 다시 쓰는 셈이에요.", "otherwise", "그러지 않으면"],
    ["사실 확인", "What is true about Skyline Greens?", ["It plans to operate at more locations.", "It has made a profit every year.", "It pays nothing to use the roof.", "It is known for its strawberries."], "지붕 네 곳과 더 계약했다고 했어요. 이익은 작년에 처음 났고, 적지만 임대료를 내며, 딸기는 포기했어요.", "turn a profit", "이익을 내다"],
    [SPOT, "The first of these is scheduled to open in May.", 4, "these는 새로 계약한 지붕 네 곳을 가리켜요. '그중 첫 번째'라고 하려면 앞에 여러 개가 나와 있어야 해요.", "be scheduled to", "~할 예정이다"],
  ]],
  [A, `To: Accounts Department <accounts@brightwell.example>
From: Owen Garrity <ogarrity@garritydesign.example>
Date: May 19
Subject: Invoice 2286

To whom it may concern:

I am writing about invoice 2286, dated April 2, for the redesign of your company's product labels. According to our agreement, payment was due within thirty days. As of today, I have not received the $2,750 owed. — [1] —

I raised this with Ms. Lindgren on May 8, and she assured me that the matter would be looked into. She has since told me that the delay may stem from a change in your accounting software, which apparently failed to transfer several unpaid invoices. I have therefore attached a fresh copy. — [2] —

I have enjoyed working with Brightwell for six years, and this is the first time a payment has been late. For that reason, I will waive the late fee specified in our contract, provided that the full amount reaches me by May 31. — [3] —

I should also mention that I have been asked to begin work on your autumn catalog on June 3. I would prefer to have this settled before then. — [4] —

Thank you for your prompt attention.

Owen Garrity
Garrity Design`, [
    ["주제/목적", "Why did Mr. Garrity send the e-mail?", ["To request an overdue payment", "To apologize for a billing error", "To propose a new label design", "To cancel a contract"], "4월 2일자 청구서의 대금을 아직 받지 못했으니 지급해 달라는 글이에요. 디자인 일은 이미 끝났어요.", "overdue", "기한이 지난"],
    ["세부사항", "What might have caused the problem?", ["A new computer program", "An incorrect address", "An employee's absence", "A disagreement about a price"], "회계 소프트웨어를 바꾸면서 미납 청구서 몇 건이 옮겨지지 않은 것 같다고 했어요. software를 computer program으로 바꿔 말했어요.", "stem from", "~에서 생기다"],
    ["추론", "What is suggested about Brightwell?", ["It has usually paid Mr. Garrity on time.", "It hired Mr. Garrity in April.", "It has decided not to print a catalog.", "It recently merged with another firm."], "6년 동안 일하면서 늦은 것은 이번이 처음이라고 했으므로 평소에는 제때 냈어요.", "for that reason", "그런 이유로"],
    ["세부사항", "What will happen if Brightwell pays by May 31?", ["It will not be charged extra.", "It will receive a discount on a catalog.", "Its contract will be extended.", "Its labels will be delivered sooner."], "waive the late fee는 연체료를 받지 않겠다는 뜻이에요. 원래 금액은 그대로 내야 하니 할인은 아니에요.", "waive", "(요금을) 면제하다"],
    [SPOT, "Please let me know if you have any difficulty opening it.", 2, "it은 방금 첨부했다고 한 청구서 사본(a fresh copy)이에요. 열어 볼 수 있는 것은 첨부 파일뿐이에요.", "attach", "첨부하다"],
  ]],
  [A, `Hartley & Voss Consulting
Internal Mentoring Program: Information for Mentors

Thank you for volunteering. The following should answer most of your questions.

Matching. You will be paired with a junior colleague from a different department. This is deliberate: people speak more freely with someone who has no say in their performance review. — [1] —

Time. Pairs should meet for about an hour every three weeks between September and May. How you meet is up to you. In last year's survey, pairs who left the building, even just for a walk, rated their conversations more highly than those who stayed in a meeting room. — [2] —

Your role. Resist the urge to solve every problem. Mentors who mainly asked questions were described as more helpful than those who mainly gave advice. — [3] —

Confidentiality. What is said between you stays between you. The sole exception is a concern about someone's safety, which must be reported to Human Resources.

If a pairing does not work, tell the coordinator, Beatriz Lemos. No explanation is needed, and a new match will be arranged within two weeks. — [4] —

An introductory lunch for all participants will be held on September 4. Please inform Ms. Lemos of any dietary requirements by August 28.`, [
    ["추론", "For whom is the information most likely intended?", ["Experienced employees", "Newly hired workers", "Human Resources staff", "Clients of the firm"], "후배 직원(junior colleague)을 맡아 줄 멘토에게 쓴 글이므로 경험 있는 직원이 읽는 글이에요. 신입은 멘토를 받는 쪽이에요.", "mentor", "멘토, 조언자"],
    ["세부사항", "Why are pairs formed across departments?", ["To encourage open conversation", "To reduce the number of meetings", "To share technical knowledge", "To prepare staff for promotion"], "자기 평가에 영향을 주지 않는 사람과는 더 솔직하게 말하기 때문이라고 했어요. speak more freely를 open conversation으로 바꿔 말했어요.", "deliberate", "의도적인"],
    ["세부사항", "What did the survey reveal?", ["Meeting outside the office was more effective.", "Most mentors wanted to meet more often.", "Few pairs met for a full hour.", "Junior employees preferred direct advice."], "건물 밖으로 나간 짝이 대화를 더 좋게 평가했어요. 조언보다 질문을 많이 한 멘토가 더 도움이 됐다고도 했으니 마지막 내용은 반대예요.", "rate", "평가하다"],
    ["사실 확인", "What is stated about changing partners?", ["A reason does not have to be given.", "It is possible only after May.", "It must be approved by a manager.", "It usually takes a month."], "맞지 않으면 레모스 씨에게 말하면 되고 설명은 필요 없다고 했어요. 새 짝은 2주 안에 정해져요.", "pairing", "짝짓기, 조합"],
    [SPOT, "Let your colleague do most of the talking.", 3, "문제를 대신 풀어 주지 말고 질문을 많이 하라는 '역할' 문단에 이어지는 조언이에요. 다른 문단은 짝짓기, 시간, 짝 바꾸기 이야기예요.", "colleague", "동료"],
  ]],
];

export const PART7 = RAW.map(([level, passage, qs], i) => ({
  bank: `7-${i + 1}`, level, passage,
  questions: qs.map(([category, ...q]) => {
    if (category === SPOT) {
      const [sentence, no, explanation_ko, key_word, key_word_ko] = q;
      return { question: `In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "${sentence}"`, category,
        choices: ["[1]", "[2]", "[3]", "[4]"], answer_index: no - 1, fixed: true, explanation_ko, key_word, key_word_ko };
    }
    const [question, choices, explanation_ko, key_word, key_word_ko] = q;
    return { question, category, choices, answer_index: 0, explanation_ko, key_word, key_word_ko };
  }),
}));
