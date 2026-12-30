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
    ["문장 삽입", ["Please remove your car by Friday evening.", "The new lights were installed last month.", "Hill Street is closed to all traffic.", "Lunch will be served in the main lobby."], "바로 뒤 문장이 '토요일 아침에도 차가 그대로 있으면'이라서, 그 전에 차를 빼 달라는 부탁이 와야 이어져요. 전등은 이번 주말에 고칠 예정이고, 힐 스트리트에는 주차하라고 했으니 나머지 두 문장은 지문과 어긋나요.", "remove", "치우다, 옮기다"],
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

The new system is much faster. (2) -------, you will be able to check the status of your payment at any time. In the past, employees often had to call the accounting office to get this information.

To help everyone prepare, the IT department (3) ------- two training sessions next week. The first is on Tuesday at 10 A.M., and the second is on Thursday at 3 P.M. (4) -------. You only need to attend one of them, so please choose the time that suits you best.`, [
    ["문맥 어휘", ["accepted", "expected", "invited", "repeated"], "9월 1일부터 온라인으로만 내야 하므로 종이 양식은 더 이상 '받지 않는다'는 뜻이에요. expected(기대되는), invited(초대된), repeated(반복된)는 양식과 어울리지 않아요.", "no longer", "더 이상 ~ 않다"],
    ["접속부사", ["In addition", "However", "For example", "Otherwise"], "더 빠르다는 장점에 '언제든 상태를 확인할 수 있다'는 장점을 하나 더 보태므로 In addition이에요. 반대되는 내용이나 앞말의 예가 아니라서 However, For example은 맞지 않아요.", "status", "상태, 진행 상황"],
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
];

export const PART6 = RAW.map(([level, passage, qs], i) => ({
  bank: `6-${i + 1}`, level, passage,
  questions: qs.map(([category, choices, explanation_ko, key_word, key_word_ko], k) =>
    ({ question: `Blank (${k + 1})`, category, choices, answer_index: 0, explanation_ko, key_word, key_word_ko })),
}));
