// 📝 내장 Part 6 문제 은행 (장문 빈칸): 지문 하나에 문제 4개, AI 없이 바로 푼다. 직접 쓴 고정 내용
// 정답은 항상 맨 앞에 적고, 낼 때 섞는다(해설에서 보기 위치를 말하지 않는다). bank 번호가 푼 기록에 남으니 새 세트는 끝에만 더한다.
// [수준, 지문, [[유형, [정답, 오답, 오답, 오답], 해설, 핵심 어휘, 뜻] × 4]]
const B = "basic", I = "intermediate", A = "advanced";

const RAW = [
  [B, `To: All staff
From: Daniel Reed, Building Manager
Subject: Parking area closed this weekend

The parking area behind our building (1) ------- this Saturday and Sunday. Workers will paint new lines and repair the lights. If you plan to come to the office on either day, please park on Hill Street (2) -------. It is only a three-minute walk from the main entrance.

(3) -------. If your car is still there on Saturday morning, it may be moved at your own cost.

The parking area will open again on Monday at 6 A.M. We are sorry for any (4) ------- this may cause. Please call me at extension 204 if you have questions.`, [
    ["시제", ["will be closed", "was closed", "has closed", "closing"], "뒤에 '이번 주 토요일과 일요일'이 나오고 공사도 앞으로 할 일이므로 미래 시제예요. 주차장은 닫히는 대상이라 수동태 will be closed가 맞고, closing만으로는 문장의 동사가 될 수 없어요.", "repair", "수리하다"],
    ["문맥 어휘", ["instead", "already", "together", "yet"], "뒤쪽 주차장을 못 쓰니 '대신' 힐 스트리트에 주차하라는 뜻이에요. already(이미), together(함께), yet(아직)은 흐름에 맞지 않아요.", "instead", "대신에"],
    ["문장 삽입", ["Please remove your car by Friday evening.", "The new lights were installed last month.", "Hill Street is closed to all traffic.", "Lunch will be served in the main lobby."], "바로 뒤 문장이 '토요일 아침에도 차가 그대로 있으면'이라서, 그 전에 차를 빼 달라는 부탁이 와야 이어져요. 전등은 이번 주말에 고칠 예정이고, 힐 스트리트는 주차하라고 알려 준 곳이에요. 점심 이야기는 주차장과 상관이 없어요.", "remove", "치우다, 옮기다"],
    ["문맥 어휘", ["inconvenience", "experience", "advantage", "difference"], "공사 안내에서 자주 쓰는 '불편을 드려 죄송합니다'라는 표현이에요. experience(경험), advantage(장점), difference(차이)는 사과할 대상이 아니에요.", "inconvenience", "불편"],
  ]],
  [B, `Dear Ms. Alvarez,

Thank you for your order from Green Leaf Books. We (1) ------- your payment on March 3, and your books were sent out the next day. They should arrive (2) ------- five business days.

Unfortunately, one of the items, The Home Garden Guide, is out of stock. (3) -------. If you do not want to wait, we can return your money for that book. Just reply to this e-mail and let (4) ------- know which you would like.

We are sorry for the delay, and we hope you enjoy your new books.

Sincerely,
Tom Baker
Customer Service, Green Leaf Books`, [
    ["시제", ["received", "receive", "will receive", "receiving"], "on March 3라는 지난 날짜가 있고 책도 '다음 날 발송되었다'고 했으므로 과거 시제 received예요. receiving은 혼자서 문장의 동사가 될 수 없어요.", "payment", "결제, 지불금"],
    ["전치사", ["within", "since", "until", "between"], "'영업일 5일 이내에'라는 기간이므로 within이에요. since는 시작 시점, until은 끝나는 시점 앞에 쓰고, between은 '둘 사이'에 써요.", "within", "~ 이내에"],
    ["문장 삽입", ["We expect to have more copies in two weeks.", "It is the best garden in our city.", "Your package has already been delivered.", "The store closes early on weekends."], "앞에서 한 권이 품절이라고 했고 뒤에서 '기다리고 싶지 않으시면'이라고 하므로, 언제 다시 들어오는지 알려 주는 문장이 필요해요. 책은 아직 배송 중이라 이미 배달되었다는 말은 맞지 않아요.", "out of stock", "품절된"],
    ["대명사", ["us", "we", "our", "ours"], "let + 목적어 + know 자리라서 목적격 us가 맞아요. we는 주어, our는 명사 앞, ours는 '우리의 것'이라는 뜻이에요.", "reply to", "~에 답장하다"],
  ]],
  [B, `NOTICE: Free Computer Classes at Westside Library

Would you like to learn more about computers? Westside Library is offering free classes for adults (1) ------- Tuesday evening in May. You do not need any experience. Our (2) ------- teachers will help you step by step.

Each class lasts one hour and begins at 7 P.M. (3) -------. If you have your own laptop, you may bring it and use it in class.

Seats are limited, (4) ------- please sign up early. You can do this at the front desk or on our Web site.`, [
    ["수 일치", ["every", "all", "many", "few"], "뒤에 단수 명사 Tuesday evening이 왔으므로 every예요. all, many, few는 셀 수 있는 명사의 복수형과 함께 써요.", "offer", "제공하다"],
    ["품사", ["friendly", "friend", "friends", "friendship"], "명사 teachers를 꾸미는 형용사 자리예요. friendly는 -ly로 끝나지만 '친절한'이라는 형용사이고, 나머지는 모두 명사예요.", "step by step", "차근차근"],
    ["문장 삽입", ["Computers will be provided by the library.", "The classes were held last year.", "All adults must pay a small fee.", "The library does not allow computers."], "바로 뒤에서 '자기 노트북이 있으면 가져와도 된다'고 하므로, 도서관이 컴퓨터를 제공한다는 말이 앞에 오면 자연스러워요. 무료 수업이라 돈을 낸다는 문장은 지문과 어긋나요.", "provide", "제공하다"],
    ["접속사", ["so", "but", "because", "or"], "자리가 한정되어 있다(원인), 그래서 일찍 신청하라(결과)는 관계라서 so예요. because는 뒤에 원인이 와야 해요.", "limited", "한정된"],
  ]],
  [I, `To: Sales Team
From: Priya Nair
Subject: New expense report system

Starting on September 1, all travel expenses must be submitted through our new online system. Paper forms will no longer be (1) ------- after that date.

With the new system, you will receive your payment much faster. (2) -------, you will be able to check the status of your payment at any time. In the past, employees often had to call the accounting office to get this information.

To help everyone prepare, the IT department (3) ------- two training sessions next week. The first is on Tuesday at 10 A.M., and the second is on Thursday at 3 P.M. (4) -------. You only need to attend one of them, so please choose the time that suits you best.`, [
    ["문맥 어휘", ["accepted", "expected", "invited", "repeated"], "9월 1일부터 온라인으로만 내야 하므로 종이 양식은 더 이상 '받지 않는다'는 뜻이에요. expected(기대되는), invited(초대된), repeated(반복된)는 양식과 어울리지 않아요.", "no longer", "더 이상 ~ 않다"],
    ["접속부사", ["In addition", "However", "For example", "Otherwise"], "돈을 더 빨리 받는다는 장점에 '언제든 상태를 확인할 수 있다'는 장점을 하나 더 보태므로 In addition이에요. 반대되는 내용이나 앞말의 예가 아니라서 However, For example은 맞지 않아요.", "status", "상태, 진행 상황"],
    ["시제", ["will be holding", "has held", "was holding", "had held"], "next week가 있으므로 앞으로 할 일이에요. will be holding은 예정된 일을 말할 때 자주 써요. 나머지는 모두 이미 지난 일을 나타내요.", "training session", "교육 (시간)"],
    ["문장 삽입", ["Both sessions will cover the same material.", "Neither session is open to the sales team.", "The first session was very well attended.", "Please bring your completed paper forms."], "뒤에 '하나만 참석하면 된다'는 말이 이어지므로, 두 교육의 내용이 같다는 문장이 그 이유가 돼요. 교육은 다음 주라서 이미 참석자가 많았다는 문장은 시점이 맞지 않아요.", "cover", "(내용을) 다루다"],
  ]],
  [I, `Dear Mr. Okafor,

We are pleased to inform you that your application for membership in the Riverton Business Association has been (1) -------. Your membership card is enclosed with this letter.

As a member, you may attend our monthly networking events free of charge. You will also receive our newsletter, (2) ------- contains news about local companies. (3) -------. To see the full list of participating shops and restaurants, please visit our Web site.

Our next event is on April 18 at the Grand Hotel. We hope to see you there, as it is an excellent (4) ------- to meet other business owners in the area.

Sincerely,
Laura Kim, Membership Director`, [
    ["문맥 어휘", ["approved", "delayed", "corrected", "withdrawn"], "회원증을 함께 보낸다고 했으므로 신청이 '승인되었다'는 뜻이에요. delayed(지연된)나 withdrawn(철회된)은 기쁜 소식이라는 앞말과 맞지 않아요.", "enclosed", "동봉된"],
    ["관계사", ["which", "who", "what", "where"], "앞의 사물 newsletter를 받으면서 뒤 동사 contains의 주어 역할을 하므로 which예요. who는 사람에 쓰고, what은 앞에 꾸밀 명사가 없을 때, where는 뒤에 완전한 문장이 올 때 써요.", "contain", "담고 있다"],
    ["문장 삽입", ["In addition, members enjoy discounts at many local businesses.", "Your application was unfortunately received after the deadline.", "The restaurant at the Grand Hotel is closed for repairs.", "Membership fees will be higher than they were last year."], "바로 뒤에 '참여하는 상점과 식당 전체 목록'이 나오므로, 지역 업체에서 할인을 받는다는 문장이 앞에 있어야 해요. 다른 문장은 이 목록과 이어지지 않아요.", "participating", "참여하는"],
    ["문맥 어휘", ["opportunity", "instruction", "requirement", "appointment"], "다른 사업주를 만날 좋은 '기회'라는 뜻이에요. an opportunity to do 형태로 자주 써요. instruction(지시), requirement(요건), appointment(약속)는 excellent와 이어지는 뜻이 어색해요.", "opportunity", "기회"],
  ]],
  [I, `Harbor Café to Reopen on Monday

After three months of construction, Harbor Café will open its doors again on Monday, June 5. The popular restaurant (1) ------- in March so that its kitchen could be made larger.

"We are very excited to welcome our customers back," said owner Marie Dupont. "The new kitchen allows us to prepare meals much more (2) -------."

(3) -------. Visitors can now choose from several vegetarian dishes and a wider range of desserts. Prices, (4) -------, will stay the same as before.

To celebrate the reopening, the café will give a free cup of coffee to the first 100 customers on Monday.`, [
    ["시제", ["closed", "closes", "will close", "to close"], "이미 지난 3월에 문을 닫은 일이므로 과거 시제 closed예요. to close는 문장의 동사가 될 수 없어요.", "construction", "공사"],
    ["품사", ["quickly", "quick", "quickness", "quickest"], "동사 prepare를 꾸미는 부사 자리예요. much more 뒤에 부사 원형을 써서 '훨씬 더 빠르게'라는 비교급이 돼요. quick은 형용사, quickness는 명사예요.", "prepare", "준비하다"],
    ["문장 삽입", ["The café has also expanded its menu.", "The café is looking for a new owner.", "Construction will begin early next year.", "Coffee is no longer sold at the café."], "바로 뒤에서 채식 요리와 디저트가 다양해졌다고 하므로, 메뉴를 늘렸다는 문장이 앞에 와야 해요. 공사는 이미 끝났고 커피는 개장일에 나눠 주므로 다른 문장은 지문과 어긋나요.", "expand", "늘리다, 확장하다"],
    ["접속부사", ["however", "therefore", "for instance", "in short"], "메뉴는 많아졌지만 가격은 그대로라는 반대 흐름이라 however예요. therefore(그러므로), for instance(예를 들어), in short(요컨대)는 이 관계를 나타내지 못해요.", "a wide range of", "다양한"],
  ]],
  [A, `To: Department Heads
From: Helen Schwartz, Chief Operating Officer
Subject: Remote work policy

Six months ago, we introduced a trial program that allowed employees to work from home two days a week. The results have been (1) -------. Productivity rose by eight percent, and fewer employees left the company than in the previous half year.

(2) -------. Beginning in January, all full-time staff who have completed their probationary period will be eligible. Employees (3) ------- to take part should submit a request to their supervisor by December 10.

Supervisors may decline a request only if the employee's duties cannot be performed off-site. In such cases, the reason must be (4) ------- explained in writing. Please direct any questions to Human Resources.`, [
    ["문맥 어휘", ["encouraging", "confidential", "temporary", "inconclusive"], "생산성이 오르고 퇴사자가 줄었다는 좋은 결과가 바로 뒤에 나오므로 '고무적인'이 맞아요. 숫자로 결과가 분명하므로 inconclusive(결론이 나지 않는)는 반대예요.", "productivity", "생산성"],
    ["문장 삽입", ["We have therefore decided to make the program permanent.", "The trial program will unfortunately end without a replacement.", "Several departments have yet to take part in the survey.", "Employees must return all company laptops by that date."], "앞에는 시범 운영의 좋은 결과가, 뒤에는 1월부터 누가 대상이 되는지가 나오므로 정식 제도로 만들기로 했다는 결정이 들어가야 해요. 끝난다는 문장은 뒤의 신청 안내와 맞지 않아요.", "permanent", "영구적인, 상설의"],
    ["동사 형태", ["wishing", "wish", "wished", "wishes"], "문장의 동사는 should submit이므로, 빈칸은 Employees를 뒤에서 꾸미는 분사예요. 직원이 '바라는' 쪽이라 능동의 wishing이고, 동사 형태인 wish나 wishes가 오면 동사가 둘이 돼요.", "eligible", "자격이 있는"],
    ["품사", ["clearly", "clear", "clarity", "clearer"], "be동사와 과거분사 explained 사이에서 동사를 꾸미는 부사 자리예요. clear와 clearer는 형용사, clarity는 명사예요.", "decline", "거절하다"],
  ]],
  [A, `Dear Valued Customer,

During a routine inspection, our engineers discovered a fault in the power cord of the BrewMaster 300 coffee maker. Although no injuries (1) -------, the cord can overheat if the machine is left on for long periods. We are therefore asking all owners of this model to stop using it immediately.

(2) -------. Simply enter the serial number printed on the bottom of the machine at www.brewmaster.example/recall, and a new cord will be mailed to you at no cost. (3) ------- you would prefer a full refund, please return the machine to the store where you bought it.

Customer safety is our highest priority. We apologize for this problem and appreciate your (4) -------.

BrewMaster Home Products`, [
    ["시제", ["have been reported", "have reported", "are reporting", "will be reported"], "부상은 '보고되는' 대상이라 수동태이고, 지금까지 없었다는 뜻이라 현재완료 have been reported예요. have reported와 are reporting은 부상이 스스로 보고한다는 말이 돼요.", "routine inspection", "정기 점검"],
    ["문장 삽입", ["Replacement cords are available free of charge.", "The BrewMaster 300 comes in three different colors.", "Our stores will be closed during the inspection.", "Regular cleaning will improve the taste of your coffee."], "뒤에서 일련번호를 입력하면 새 코드를 무료로 보내 준다고 방법을 설명하므로, 교체용 코드를 무료로 받을 수 있다는 문장이 먼저 와야 해요. 나머지는 안전 문제와 관계가 없어요.", "replacement", "교체품"],
    ["접속사", ["If", "Unless", "Whereas", "So that"], "전액 환불을 '원하신다면' 기계를 돌려 달라는 조건이므로 If예요. Unless는 '~하지 않는다면'이라 뜻이 반대가 되고, Whereas(반면에)와 So that(~하도록)은 조건을 나타내지 않아요.", "refund", "환불"],
    ["문맥 어휘", ["cooperation", "competition", "recommendation", "qualification"], "고객에게 사용 중단과 교환을 부탁하는 글이므로 '협조'에 감사한다는 마무리가 자연스러워요. competition(경쟁)은 모양만 비슷하고, 추천이나 자격은 지문에 나오지 않아요.", "priority", "우선순위"],
  ]],
  [A, `Lindqvist Named President of Norland Shipping

OSLO (May 14) — Norland Shipping announced yesterday that Astrid Lindqvist will become its next president. She will (1) ------- Karl Berg, who is retiring after fourteen years in the position.

Ms. Lindqvist joined the company as an analyst in 2009 and (2) ------- several senior roles since then. Most recently, she led the firm's expansion into Southeast Asia. (3) -------.

Industry observers expect her to focus on reducing fuel costs. (4) ------- her new duties officially begin on July 1, she is already meeting with shipbuilders to discuss more efficient vessels. "Our customers want cleaner transportation, and we intend to provide it," she told reporters.`, [
    ["문맥 어휘", ["succeed", "accompany", "nominate", "persuade"], "은퇴하는 전임자의 자리를 '이어받는다'는 뜻의 succeed예요. succeed에는 '성공하다' 말고 '뒤를 잇다'라는 뜻도 있어요. accompany(동행하다), nominate(지명하다)는 상황과 맞지 않아요.", "succeed", "뒤를 잇다, 후임이 되다"],
    ["시제", ["has held", "holds", "will hold", "was held"], "since then(그 이후로)이 있으므로 과거부터 지금까지를 나타내는 현재완료 has held예요. was held는 직책이 아니라 그녀가 '붙잡혔다'는 수동의 뜻이 돼요.", "senior role", "고위 직책"],
    ["문장 삽입", ["That region now accounts for a third of the company's revenue.", "She will decide this summer whether to apply for the position.", "The company has never operated outside of Northern Europe.", "Mr. Berg plans to remain president for another five years."], "바로 앞의 동남아시아 진출을 That region으로 받아 성과를 설명하는 문장이 이어져요. 북유럽 밖에서 사업한 적이 없다거나 베르그 씨가 계속 맡는다는 말은 지문과 정면으로 어긋나요.", "account for", "(비율을) 차지하다"],
    ["접속사", ["Although", "Because", "Once", "As if"], "업무는 7월에 시작하지만 벌써 조선소와 만나고 있다는 반대 관계라서 Although예요. Because는 원인, Once는 '일단 ~하면'이라 '이미 만나고 있다'와 이어지지 않아요.", "vessel", "선박"],
  ]],
  [B, `Dear Guest,

Welcome to the Seaview Hotel! We are happy to have you with us. Breakfast (1) ------- in the dining room on the first floor every morning from 6:30 to 10:00.

Our swimming pool and gym are on the fifth floor. (2) -------. Just show your room key at the door.

If you need more towels or pillows, please call the front desk. Someone will bring them to your room (3) -------.

Checkout time is 11 A.M. If you would like to stay in your room (4) ------- than that, please let us know the night before.

We hope you have a wonderful stay.

The Seaview Hotel Team`, [
    ["시제", ["is served", "serves", "serving", "to serve"], "아침 식사는 '제공되는' 대상이고 매일 있는 일이므로 현재 시제 수동태 is served예요. serves는 식사가 무언가를 제공한다는 뜻이 되고, 나머지는 문장의 동사가 될 수 없어요.", "serve", "(음식을) 제공하다"],
    ["문장 삽입", ["Guests may use both for free.", "The dining room is now closed.", "Breakfast costs ten dollars a day.", "The hotel has only four floors."], "앞에서 수영장과 체육관을 소개했고 뒤에서 '문에서 방 열쇠만 보여 주면 된다'고 하므로, 둘 다(both) 무료라는 문장이 이어져요. 5층에 시설이 있으니 4층뿐이라는 말은 맞지 않아요.", "for free", "무료로"],
    ["문맥 어휘", ["shortly", "formerly", "rarely", "loudly"], "전화하면 '곧' 가져다준다는 뜻이에요. formerly(예전에), rarely(드물게), loudly(시끄럽게)는 손님에게 약속하는 말로 맞지 않아요.", "shortly", "곧"],
    ["비교", ["later", "late", "latest", "lately"], "뒤에 than이 있으므로 비교급 later예요. lately는 '최근에'라는 다른 뜻의 부사예요.", "checkout", "퇴실, 체크아웃"],
  ]],
  [B, `To: All Staff
From: Grace Miller, Office Manager
Subject: New coffee machine

A new coffee machine was put in the third-floor kitchen this morning. It can make coffee, tea, and hot chocolate, and it is very easy (1) -------. Simply choose a drink and press the green button.

Please remember to keep the machine clean. (2) ------- you finish, empty the small tray under the cup. Paper cups are in the cabinet above the sink. (3) -------. This will help us reduce waste.

If the machine stops working, do not try to fix it (4) -------. Please call me at extension 310, and I will contact the repair company.`, [
    ["동사 형태", ["to use", "use", "used", "uses"], "easy to do는 '~하기 쉬운'이라는 뜻이에요. 형용사 easy 뒤에는 to부정사가 와서 무엇이 쉬운지 알려 줘요.", "press", "누르다"],
    ["접속사", ["After", "Although", "Unless", "Than"], "다 쓴 '뒤에' 작은 받침을 비우라는 순서이므로 After예요. Although(비록)와 Unless(~하지 않으면)는 뜻이 맞지 않고, Than은 비교할 때 써요.", "empty", "비우다"],
    ["문장 삽입", ["However, please bring your own cup if you can.", "The kitchen will be painted next week.", "The machine cannot make hot chocolate.", "Our office is on the third floor."], "바로 뒤 문장이 '쓰레기를 줄이는 데 도움이 된다'이므로, 종이컵 대신 자기 컵을 가져오라는 말이 앞에 와야 해요. 코코아도 만들 수 있다고 했으니 그 반대 문장은 틀려요.", "waste", "쓰레기, 낭비"],
    ["대명사", ["yourself", "your", "yours", "you"], "'직접' 고치려 하지 말라는 강조이므로 재귀대명사 yourself예요. your 뒤에는 명사가 필요하고, yours는 '당신의 것'이라는 뜻이에요.", "extension", "내선 번호"],
  ]],
  [B, `Dear Mr. Santos,

Thank you for visiting our office last Thursday. We enjoyed (1) ------- to you about the sales assistant job, and we think you will be a great member of our team.

We are happy to offer you the position. Your first day will be Monday, October 2. (2) ------- arrive at 9 A.M. and ask for Ms. Chen at the front desk. She will show you around the office and introduce you (3) ------- your new coworkers.

A copy of your work contract is in this envelope. (4) -------. If you have any questions about it, please call me at 555-0163.

We look forward to working with you.

Sincerely,
Peter Novak
Human Resources`, [
    ["동사 형태", ["talking", "talk", "to talk", "talked"], "enjoy 뒤에는 동명사(-ing)가 와요. enjoy to talk라고는 쓰지 않으니 묶어서 외워 두세요.", "enjoy -ing", "~하는 것을 즐기다"],
    ["문맥 어휘", ["Please", "Seldom", "Almost", "Ago"], "동사원형 arrive로 시작하는 부탁이므로 Please예요. Seldom(거의 ~않다), Almost(거의), Ago(~ 전에)는 부탁하는 문장 앞에 올 수 없어요.", "ask for", "~을 찾다, 요청하다"],
    ["전치사", ["to", "from", "of", "by"], "'~를 …에게 소개하다'는 introduce ~ to …로 써요. 소개받는 사람 앞에 to가 필요해요.", "introduce", "소개하다"],
    ["문장 삽입", ["Please sign it and bring it on your first day.", "We have not chosen anyone for the job yet.", "Ms. Chen will leave the company in September.", "Your interview will be held next Thursday."], "앞의 a copy of your work contract를 it으로 받아 서명해서 가져오라는 말이 자연스러워요. 면접은 이미 끝났고 채용도 정해졌으므로 다른 문장은 지문과 어긋나요.", "contract", "계약(서)"],
  ]],
  [I, `Bike-Share Program Arrives in Linwood

Starting next month, people in Linwood will have a new way to get around. The city will (1) ------- 200 bicycles at twenty stations across the downtown area. Riders can unlock a bicycle with a mobile app and return it to (2) ------- station they like.

(3) -------. A single ride of up to thirty minutes will be two dollars, while a monthly pass will be fifteen dollars.

City officials hope that the program will reduce traffic. "Parking downtown has become very difficult," said Mayor Ellen Ortiz. "Many short trips can easily be made by bicycle (4) ------- by car."

The first stations will open on April 3.`, [
    ["문맥 어휘", ["place", "prevent", "borrow", "remind"], "시가 정류장에 자전거를 '놓는다'는 뜻의 place예요. 빌리는 쪽은 시민이지 시가 아니므로 borrow는 맞지 않아요.", "get around", "돌아다니다"],
    ["한정사", ["any", "few", "all", "both"], "뒤에 단수 명사 station이 있고 '원하는 어느 정류장에나'라는 뜻이므로 any예요. few, all, both는 뒤에 복수 명사가 와요.", "unlock", "잠금을 풀다"],
    ["문장 삽입", ["The service will be affordable.", "The app is no longer available.", "Most residents already own a car.", "The bicycles were made in Linwood."], "바로 뒤에서 한 번에 2달러, 한 달에 15달러라고 요금을 설명하므로, 부담 없는 가격이라는 문장이 앞에 와야 해요. 앱으로 자전거를 빌린다고 했으니 앱을 쓸 수 없다는 말은 틀려요.", "affordable", "(가격이) 부담 없는"],
    ["문맥 어휘", ["instead of", "in case of", "on behalf of", "because of"], "차로 가는 '대신' 자전거로 갈 수 있다는 뜻이라 instead of예요. on behalf of는 '~을 대표하여', in case of는 '~의 경우에'라서 뜻이 통하지 않아요.", "official", "공무원, 관계자"],
  ]],
  [I, `Dear Dr. Hassan,

Thank you for agreeing to speak at the Green Building Conference on November 12. Your talk (1) ------- for 2 P.M. in Hall A, which seats about 250 people.

Could you please send us a short biography and a recent photograph by October 1? We would like to include (2) ------- in the conference program. (3) -------. If you plan to show any videos, please let us know so that our technicians can test them beforehand.

We have reserved a room for you at the Astor Hotel, which is within walking (4) ------- of the conference center. The hotel will be paid for by our organization.

Please contact me if you need anything else.

Best regards,
Mei Tanaka, Event Coordinator`, [
    ["시제", ["has been scheduled", "is scheduling", "has scheduled", "will schedule"], "강연은 일정이 '잡힌' 대상이므로 수동태예요. 이미 정해진 일이라 현재완료 수동태 has been scheduled가 맞고, 나머지는 모두 능동이에요.", "seat", "(인원을) 수용하다"],
    ["대명사", ["them", "it", "him", "us"], "앞에 나온 약력과 사진 두 가지를 받으므로 복수 them이에요. it은 하나만 가리킬 때 써요.", "biography", "약력"],
    ["문장 삽입", ["A computer and a large screen will be available in the hall.", "The program was mailed to all participants last week.", "Unfortunately, your talk had to be canceled.", "Photographs may not be taken during the conference."], "뒤에서 영상을 틀 계획이 있으면 미리 알려 달라고 하므로, 발표 장비를 안내하는 문장이 앞에 와야 해요. 프로그램에 약력을 넣을 예정이니 이미 발송했다는 말은 맞지 않아요.", "beforehand", "미리"],
    ["문맥 어휘", ["distance", "length", "speed", "route"], "within walking distance는 '걸어갈 수 있는 거리에'라는 굳은 표현이에요. length(길이)나 route(경로)는 이 표현에 쓰지 않아요.", "within walking distance", "걸어갈 수 있는 거리에"],
  ]],
  [I, `To: Residents of Maple Court
From: Building Management
Subject: Package room

Because of the growing number of deliveries, we have created a package room next to the mailboxes. From June 10, delivery drivers will leave all packages there (1) ------- in the lobby.

When a package arrives, you will receive a text message with a four-digit code. Enter the code on the keypad to open the door. (2) -------, please do not share it with anyone outside your household.

Packages should be picked up (3) ------- three days. The room is small, and we need to keep space free for new deliveries. (4) -------. In that case, please call the management office, and we will hold your package for up to two weeks.

Thank you for your cooperation.`, [
    ["문맥 어휘", ["rather than", "in addition", "as long as", "even though"], "로비가 '아니라' 택배실에 둔다는 뜻이므로 rather than이에요. as long as와 even though 뒤에는 주어와 동사가 필요해요.", "delivery", "배달(물)"],
    ["문맥 어휘", ["For security reasons", "On the other hand", "As a result", "In other words"], "번호를 남에게 알려 주지 말라는 이유는 '보안' 때문이에요. 반대, 결과, 바꿔 말하기를 나타내는 표현은 이 부탁과 이어지지 않아요.", "household", "가구, 가정"],
    ["전치사", ["within", "among", "toward", "besides"], "'3일 이내에' 찾아가라는 기한이므로 within이에요. among(~ 사이에), toward(~ 쪽으로), besides(~ 외에)는 기간과 함께 쓰지 않아요.", "pick up", "찾아가다"],
    ["문장 삽입", ["We understand that you may sometimes be away from home.", "The lobby will be painted in a lighter color.", "Drivers must enter the building through the back door.", "The mailboxes were replaced earlier this year."], "바로 뒤의 In that case(그런 경우에는)가 받을 상황이 필요해요. 집을 비우는 때가 있을 수 있다는 문장이 와야 '전화하면 보관해 준다'는 말과 이어져요.", "hold", "보관하다"],
  ]],
  [A, `Alder Foods to Acquire Fenwick Dairy

Alder Foods has reached an agreement to purchase Fenwick Dairy, the two companies announced on Tuesday. The deal, (1) ------- at $85 million, is expected to be completed by the end of September.

Fenwick, a family-owned business founded in 1948, produces cheese and yogurt at two plants in the north of the country. (2) -------. "Customers love these products just as they are," said Alder's chief executive, Ruth Calloway.

The purchase will (3) ------- Alder to enter the dairy market for the first time. No jobs will be lost, according to Ms. Calloway. (4) -------, the company plans to hire around sixty additional workers to meet rising demand.`, [
    ["동사 형태", ["valued", "valuing", "values", "value"], "거래는 금액이 '매겨지는' 대상이므로 과거분사 valued예요. 쉼표 사이에서 The deal을 꾸미고, 문장의 동사는 뒤의 is expected예요.", "acquire", "인수하다"],
    ["문장 삽입", ["Its brand names and recipes will remain unchanged.", "The family has decided not to sell the business.", "Both plants were closed several years ago.", "Alder has been making cheese for decades."], "바로 뒤에서 '고객은 이 제품을 있는 그대로 좋아한다'고 하므로, 상표와 제조법을 바꾸지 않는다는 문장이 필요해요. 앨더는 유제품 시장에 처음 들어간다고 했으니 치즈를 오래 만들었다는 말은 틀려요.", "recipe", "제조법, 조리법"],
    ["문맥 어휘", ["enable", "prohibit", "resemble", "oblige"], "인수 덕분에 새 시장에 들어갈 수 '있게 된다'는 뜻이므로 enable A to do예요. prohibit(금지하다)는 뜻이 반대이고, oblige(의무를 지우다)는 스스로 고른 인수와 맞지 않아요.", "enable", "~할 수 있게 하다"],
    ["접속부사", ["On the contrary", "Nevertheless", "Similarly", "Afterward"], "일자리가 줄지 않을 뿐 아니라 '오히려' 60명을 더 뽑는다는 흐름이라 On the contrary예요. Nevertheless(그럼에도)는 앞말과 어긋나는 내용이 올 때 쓰는데, 두 문장은 같은 방향이에요.", "meet demand", "수요를 맞추다"],
  ]],
  [A, `To: All Employees
From: Victor Osei, Information Security
Subject: Suspicious e-mails

Several employees have recently received e-mails that appear to come from our payroll department. The messages ask readers to click a link and (1) ------- their bank details. These e-mails are fraudulent, and our payroll staff did not send them.

(2) -------. Check the sender's full address, not just the name that is displayed. Be wary of any message that demands immediate action or contains unusual spelling errors.

If you have already clicked the link, change your password at once and report the incident to my team. You will not be blamed; the sooner we know, the (3) ------- we can protect your account.

We will be offering a short online course on this topic in May. Attendance is mandatory for all staff, (4) ------- of position.`, [
    ["동사 형태", ["confirm", "confirming", "confirmed", "confirmation"], "ask readers to click ~ and ~에서 and가 click과 동사원형을 나란히 이어요. 그래서 같은 모양인 confirm이 맞아요.", "fraudulent", "사기의"],
    ["문장 삽입", ["There are a few simple ways to recognize such messages.", "The payroll department has moved to another floor.", "All employees will be paid one day earlier this month.", "We are pleased with the new e-mail system."], "뒤에 보낸 사람 주소 확인하기, 급한 행동을 요구하는 메일 조심하기처럼 알아보는 방법이 이어지므로 그것을 소개하는 문장이 와야 해요.", "wary of", "~을 조심하는"],
    ["비교", ["better", "best", "well", "good"], "the + 비교급, the + 비교급은 '~할수록 더 ~하다'라는 뜻이에요. 앞에 the sooner가 있으므로 뒤도 비교급 better가 짝이 돼요.", "incident", "사건, 사고"],
    ["문맥 어휘", ["regardless", "instead", "ahead", "aware"], "regardless of는 '~에 상관없이'라는 뜻으로, 직위에 상관없이 모두 들어야 한다는 말이에요. instead of는 '~ 대신', ahead of는 '~보다 앞서'라서 뜻이 통하지 않아요.", "mandatory", "의무적인"],
  ]],
  [A, `Dear Ms. Whitaker,

Your lease for the office at 48 Carver Street is due to expire on August 31. We have valued your tenancy over the past five years and would be delighted if you (1) ------- to stay.

We are able to offer you a new three-year lease at a monthly rent of $3,400. (2) ------- this represents a small increase, it is still well below the average for comparable properties in the area. (3) -------. The work, which includes new windows and a modern heating system, should lower your energy bills considerably.

Should you wish to accept this offer, please sign the enclosed agreement and return it by June 30. After that date, we will be obliged to advertise the space to other (4) ------- tenants.

Yours sincerely,
Graham Pike, Pike Property Management`, [
    ["가정법", ["chose", "choose", "have chosen", "will choose"], "would be delighted와 짝을 이루는 가정법 과거이므로 if 뒤에 과거형 chose가 와요. '머물기로 하신다면 기쁘겠다'는 공손한 표현이에요.", "lease", "임대차 계약"],
    ["접속사", ["While", "Until", "Given that", "Provided that"], "조금 올랐지'만' 여전히 평균보다 낮다는 대조이므로 While이에요. Given that(~을 고려하면)과 Provided that(~라는 조건으로)은 대조를 나타내지 않아요.", "comparable", "비슷한, 견줄 만한"],
    ["문장 삽입", ["Moreover, we will be renovating the building this autumn.", "Regrettably, the building will be demolished in September.", "Your rent has not been received for the past two months.", "We are therefore unable to renew your current agreement."], "바로 뒤의 The work가 새 창문과 난방 시설 공사를 가리키므로, 건물을 보수한다는 문장이 앞에 있어야 해요. 새 계약을 제안하는 편지라서 갱신할 수 없다거나 철거한다는 말은 맞지 않아요.", "renovate", "보수하다, 개조하다"],
    ["문맥 어휘", ["prospective", "respective", "protective", "productive"], "'앞으로 세입자가 될 수도 있는' 사람에게 광고한다는 뜻이라 prospective예요. respective(각각의)와 protective(보호하는)는 모양이 비슷한 함정이에요.", "prospective", "장래의, 예비의"],
  ]],
];

export const PART6 = RAW.map(([level, passage, qs], i) => ({
  bank: `6-${i + 1}`, level, passage,
  questions: qs.map(([category, choices, explanation_ko, key_word, key_word_ko], k) =>
    ({ question: `Blank (${k + 1})`, category, choices, answer_index: 0, explanation_ko, key_word, key_word_ko })),
}));
