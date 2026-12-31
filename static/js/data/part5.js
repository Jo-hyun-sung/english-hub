// 📝 내장 토익 Part 5 문제 은행: AI 키 없이 바로 푸는 120문제
// [수준(b 기초 · i 중급 · a 고급), 유형, 문제, [정답, 오답, 오답, 오답], 해설, 핵심 단어, 뜻]
// - 정답은 늘 첫 번째에 적고, 보여 줄 때 섞는다. 해설에는 (A)(B) 같은 위치를 쓰지 않는다.
// - 푼 기록이 문제 번호(순서)로 남으므로 새 문제는 맨 뒤에 더한다.
const RAW = [
  // 품사
  ["b", "품사", "The manager gave a ------- explanation of the new policy.", ["clear", "clearly", "clarity", "clarify"], "관사 a와 명사 explanation 사이는 명사를 꾸미는 형용사 자리예요. '명확한 설명'이 돼요.", "policy", "정책"],
  ["b", "품사", "Please read the instructions ------- before using the machine.", ["carefully", "careful", "care", "cared"], "'읽다'라는 동사 read를 꾸미는 말은 부사예요. '주의 깊게 읽다'는 read carefully예요.", "instructions", "설명서, 지시 사항"],
  ["b", "품사", "The ------- of the new store will be held on Saturday.", ["opening", "opened", "openly", "opens"], "관사 The와 전치사 of 사이는 명사 자리예요. opening은 '개점(식)'이라는 명사예요.", "opening", "개점, 개막"],
  ["b", "품사", "Our sales team responded ------- to the customer's request.", ["quickly", "quick", "quickness", "quicken"], "동사 responded를 꾸미므로 부사 quickly가 와요. '빠르게 응답했다'는 뜻이에요.", "respond", "응답하다"],
  ["b", "품사", "Ms. Lopez is a highly ------- accountant.", ["experienced", "experience", "experiences", "experiencing"], "부사 highly의 꾸밈을 받으면서 명사 accountant를 꾸미는 형용사 자리예요. experienced는 '경험이 많은'이에요.", "accountant", "회계사"],
  ["b", "품사", "The company received several ------- about the late deliveries.", ["complaints", "complain", "complained", "complaining"], "several 뒤에는 복수 명사가 와요. complaint는 '불만, 항의'라는 명사예요.", "complaint", "불만, 항의"],
  ["i", "품사", "The board made a ------- to expand into the Asian market.", ["decision", "decide", "decisive", "decisively"], "관사 a 뒤에서 made의 목적어가 되는 명사 자리예요. make a decision은 '결정을 내리다'예요.", "expand", "확장하다"],
  ["i", "품사", "Regular inspections are ------- to keep the equipment safe.", ["necessary", "necessarily", "necessity", "necessitate"], "be동사 are 뒤에서 주어를 설명하는 형용사 자리예요. '정기 점검이 필요하다'는 뜻이에요.", "inspection", "점검, 검사"],
  ["i", "품사", "The software is designed to make data entry more -------.", ["efficient", "efficiently", "efficiency", "efficiencies"], "make + 목적어 + 형용사 구조예요. 목적어 data entry의 상태를 설명하므로 부사가 아니라 형용사가 와요.", "efficient", "효율적인"],
  ["i", "품사", "All employees are expected to dress ------- when meeting clients.", ["professionally", "professional", "profession", "professionalism"], "동사 dress(옷을 입다)를 꾸미는 부사 자리예요. '전문가답게 옷을 입다'라는 뜻이에요.", "be expected to", "~해야 한다, ~할 것으로 기대되다"],
  ["i", "품사", "Thanks to her ------- to detail, Ms. Han rarely makes mistakes.", ["attention", "attentive", "attentively", "attend"], "소유격 her 뒤에는 명사가 와요. attention to detail은 '세부 사항에 대한 주의, 꼼꼼함'이에요.", "attention to detail", "꼼꼼함"],
  ["i", "품사", "The hotel offers ------- rooms at a reasonable price.", ["comfortable", "comfortably", "comfort", "comforts"], "명사 rooms를 앞에서 꾸미는 형용사 자리예요. '편안한 객실'이 돼요.", "reasonable", "합리적인, 적당한"],
  ["i", "품사", "Mr. Duarte spoke ------- about the company's plans for next year.", ["enthusiastically", "enthusiastic", "enthusiasm", "enthusiast"], "동사 spoke를 꾸미는 부사 자리예요. '열정적으로 말했다'는 뜻이에요.", "enthusiastic", "열정적인"],
  ["a", "품사", "The two proposals are ------- different in terms of cost.", ["considerably", "considerable", "consideration", "consider"], "형용사 different를 앞에서 꾸미는 부사 자리예요. considerably는 '상당히'예요.", "considerably", "상당히"],
  ["a", "품사", "The merger is ------- upon approval by the shareholders.", ["contingent", "contingency", "contingently", "contingencies"], "be contingent upon은 '~에 달려 있다'는 표현이에요. be동사 뒤 형용사 자리예요.", "contingent upon", "~에 달려 있는"],
  ["a", "품사", "Despite its ------- with younger shoppers, the brand is losing older customers.", ["popularity", "popular", "popularly", "popularize"], "소유격 its 뒤에서 전치사 Despite의 목적어가 되는 명사 자리예요.", "popularity", "인기"],
  ["a", "품사", "The consultant offered a ------- analysis of the company's spending habits.", ["thorough", "thoroughly", "thoroughness", "through"], "명사 analysis를 꾸미는 형용사 자리예요. thorough(철저한)와 전치사 through(~을 통해)는 철자가 비슷하니 조심하세요.", "thorough", "철저한"],
  ["a", "품사", "The new regulations are ------- aimed at reducing waste.", ["primarily", "primary", "primaries", "prime"], "are와 aimed 사이에서 동사를 꾸미는 부사 자리예요. primarily는 '주로'라는 뜻이에요.", "regulation", "규정"],

  // 동사 형태/시제
  ["b", "동사 형태/시제", "Ms. Kim ------- the new branch last Friday.", ["visited", "visits", "will visit", "is visiting"], "last Friday는 지난 시점이므로 과거 시제가 와요.", "branch", "지점"],
  ["b", "동사 형태/시제", "Next month, the company ------- a new office in Busan.", ["will open", "opened", "has opened", "opening"], "Next month는 미래를 나타내므로 will open이 맞아요. opening은 혼자서 동사 역할을 할 수 없어요.", "company", "회사"],
  ["b", "동사 형태/시제", "The technicians ------- the printer right now.", ["are repairing", "repaired", "repairs", "have repaired"], "right now는 '바로 지금'이므로 현재진행형이 와요.", "technician", "기술자"],
  ["i", "동사 형태/시제", "Mr. Shah ------- for the company since 2015.", ["has worked", "works", "is working", "will work"], "since 2015는 '2015년부터 지금까지'라서 현재완료(have + p.p.)와 함께 써요.", "work for", "~에서 일하다"],
  ["i", "동사 형태/시제", "By the time the guests arrived, the staff ------- the room.", ["had prepared", "has prepared", "prepares", "will prepare"], "손님이 도착한 과거보다 더 먼저 끝난 일이므로 과거완료(had + p.p.)를 써요.", "prepare", "준비하다"],
  ["i", "동사 형태/시제", "We ------- you as soon as the parts arrive.", ["will contact", "contacted", "have contacted", "contacting"], "as soon as 뒤의 현재형 arrive는 미래를 뜻해요. 그래서 주절에는 will contact가 와요.", "part", "부품"],
  ["a", "동사 형태/시제", "By the end of this year, the firm ------- more than fifty new employees.", ["will have hired", "has hired", "had hired", "hires"], "By the end of this year는 미래의 어느 시점까지 끝날 일을 나타내므로 미래완료(will have + p.p.)를 써요.", "firm", "회사"],
  ["a", "동사 형태/시제", "The committee recommended that the deadline ------- extended.", ["be", "is", "was", "has been"], "recommend처럼 제안·요구를 뜻하는 동사 뒤 that절에는 (should) + 동사원형이 와요.", "extend", "연장하다"],

  // 수동태
  ["b", "수동태", "The report ------- by the manager yesterday.", ["was written", "wrote", "writes", "has written"], "보고서는 '쓰이는' 대상이고 뒤에 by the manager가 있으므로 수동태(be + p.p.)예요.", "report", "보고서"],
  ["b", "수동태", "Lunch ------- in the main hall at noon tomorrow.", ["will be served", "will serve", "served", "serving"], "점심은 '제공되는' 대상이고 tomorrow가 있으므로 미래 수동태 will be served가 와요.", "serve", "(음식을) 제공하다"],
  ["i", "수동태", "All visitors must ------- by a staff member at all times.", ["be accompanied", "accompany", "accompanying", "accompanied"], "조동사 must 뒤에는 동사원형이 오고, 방문객이 직원에 의해 '동행되는' 것이므로 be accompanied예요.", "accompany", "동행하다"],
  ["i", "수동태", "The meeting has ------- until further notice.", ["been postponed", "postponed", "postpone", "be postponed"], "회의는 '연기되는' 대상이에요. 현재완료 수동태는 has been + p.p.예요.", "until further notice", "추후 공지가 있을 때까지"],
  ["a", "수동태", "Applicants will ------- of the results by e-mail.", ["be notified", "notify", "notifying", "have notified"], "notify A of B(A에게 B를 알리다)에서 A가 주어로 나온 수동태예요. 지원자는 통보를 '받는' 쪽이에요.", "notify", "알리다, 통지하다"],

  // to부정사 · 동명사
  ["b", "to부정사/동명사", "We plan ------- the office next year.", ["to move", "moving", "moved", "move"], "plan은 뒤에 to부정사를 써요. plan to do는 '~할 계획이다'예요.", "plan to", "~할 계획이다"],
  ["b", "to부정사/동명사", "Thank you for ------- our customer survey.", ["completing", "complete", "completed", "to complete"], "전치사 for 뒤에는 동명사(-ing)가 와요.", "survey", "설문 조사"],
  ["i", "to부정사/동명사", "Mr. Ito suggested ------- the meeting until Thursday.", ["postponing", "to postpone", "postpone", "postponed"], "suggest는 뒤에 동명사(-ing)를 써요. to부정사는 쓰지 않아요.", "postpone", "연기하다"],
  ["i", "to부정사/동명사", "The client agreed ------- the contract by Friday.", ["to sign", "signing", "sign", "signed"], "agree는 뒤에 to부정사를 써요. agree to do는 '~하기로 동의하다'예요.", "contract", "계약(서)"],
  ["a", "to부정사/동명사", "The staff is looking forward to ------- the new facility.", ["using", "use", "used", "be used"], "look forward to의 to는 전치사라서 뒤에 동명사(-ing)가 와요.", "facility", "시설"],
  ["a", "to부정사/동명사", "The company is committed to ------- its environmental impact.", ["reducing", "reduce", "reduced", "reduction"], "be committed to(~에 전념하다)의 to는 전치사예요. 뒤의 its environmental impact를 목적어로 받아야 하므로 명사가 아니라 동명사가 와요.", "be committed to", "~에 전념하다"],

  // 분사
  ["b", "분사", "The ------- documents contain information about the program.", ["attached", "attach", "attaching", "attaches"], "문서는 '첨부된' 것이므로 과거분사 attached가 명사를 꾸며요.", "attached", "첨부된"],
  ["i", "분사", "Many customers were ------- with the slow service.", ["disappointed", "disappointing", "disappoint", "disappointment"], "사람이 감정을 느낄 때는 -ed를 써요. disappointing은 '실망하게 만드는'이라는 뜻이에요.", "disappointed", "실망한"],
  ["i", "분사", "Customers ------- to return an item should bring the receipt.", ["wishing", "wished", "wish", "wishes"], "문장의 동사는 should bring이에요. 빈칸은 Customers를 뒤에서 꾸미는 현재분사 자리예요(= who wish).", "receipt", "영수증"],
  ["a", "분사", "------- in 1950, the bakery is still owned by the same family.", ["Established", "Establishing", "Establish", "Establishes"], "빵집은 '설립된' 것이므로 과거분사로 시작하는 분사구문이에요.", "establish", "설립하다"],
  ["a", "분사", "Anyone ------- in the volunteer program should contact Ms. Roy.", ["interested", "interesting", "interest", "interests"], "사람이 관심을 '느끼는' 것이므로 interested예요. Anyone (who is) interested in으로 이해하면 쉬워요.", "volunteer", "자원봉사자; 자원하다"],

  // 수 일치
  ["b", "수 일치", "The boxes on the shelf ------- empty.", ["are", "is", "was", "has"], "주어는 가까운 shelf가 아니라 복수 명사 The boxes예요.", "shelf", "선반"],
  ["b", "수 일치", "Each of the rooms ------- a private bathroom.", ["has", "have", "having", "are"], "Each of + 복수 명사는 '각각'이라서 단수로 취급해요.", "private", "개인의, 전용의"],
  ["i", "수 일치", "The list of participants ------- updated every morning.", ["is", "are", "were", "have been"], "주어는 participants가 아니라 단수 명사 The list예요.", "participant", "참가자"],
  ["i", "수 일치", "A number of employees ------- to work from home.", ["prefer", "prefers", "preferring", "preference"], "A number of + 복수 명사는 '많은 ~'이라는 뜻이고 복수로 취급해요.", "work from home", "재택근무하다"],
  ["a", "수 일치", "Neither the director nor the assistants ------- available this afternoon.", ["are", "is", "was", "has been"], "Neither A nor B는 동사와 가까운 B에 맞춰요. the assistants가 복수라서 are가 와요.", "available", "시간이 되는, 이용할 수 있는"],
  ["a", "수 일치", "The number of online orders ------- increased sharply this year.", ["has", "have", "are", "were"], "The number of ~는 '~의 수'라는 뜻이고 단수로 취급해요. '많은'을 뜻하는 A number of와 구별하세요.", "sharply", "급격히"],

  // 전치사
  ["b", "전치사", "The interview will take place ------- March 3.", ["on", "in", "at", "to"], "날짜 앞에는 on을 써요. 월·연도는 in, 시각은 at이에요.", "take place", "열리다, 일어나다"],
  ["b", "전치사", "The train to Busan leaves ------- 7 o'clock.", ["at", "on", "in", "to"], "7 o'clock 같은 시각 앞에는 at을 써요. 요일·날짜는 on, 월·연도는 in이에요.", "leave", "출발하다, 떠나다"],
  ["b", "전치사", "Please return the form ------- Friday at the latest.", ["by", "until", "during", "since"], "'늦어도 금요일까지' 한 번 끝내면 되는 마감이므로 by예요. until은 그때까지 계속되는 일에 써요.", "at the latest", "늦어도"],
  ["b", "전치사", "The museum was closed ------- three months for repairs.", ["for", "during", "since", "while"], "three months처럼 숫자로 나타낸 기간 앞에는 for를 써요. during 뒤에는 the summer 같은 특정 기간이 와요.", "repair", "수리"],
  ["b", "전치사", "Mr. Cole will talk ------- the new product at the meeting.", ["about", "at", "into", "among"], "talk about은 '~에 대해 이야기하다'예요.", "product", "제품"],
  ["i", "전치사", "------- the heavy rain, the outdoor event was a success.", ["Despite", "Although", "However", "Unless"], "뒤에 명사구 the heavy rain만 있으므로 전치사 Despite가 와요. Although 뒤에는 주어 + 동사가 필요해요.", "despite", "~에도 불구하고"],
  ["i", "전치사", "Employees must wear badges ------- their shift.", ["during", "while", "among", "between"], "뒤에 명사구 their shift가 있으므로 전치사 during이 와요. while 뒤에는 주어 + 동사가 와요.", "shift", "근무 시간, 교대 근무"],
  ["i", "전치사", "The store is located directly ------- from the train station.", ["across", "beside", "between", "toward"], "across from은 '~의 맞은편에'라는 표현이에요.", "be located", "위치하다"],
  ["i", "전치사", "The discount applies to all items ------- gift cards.", ["except", "unless", "despite", "until"], "'상품권을 제외한 모든 상품'이라는 뜻이므로 except가 와요.", "apply to", "~에 적용되다"],
  ["i", "전치사", "Ms. Baek was promoted ------- senior editor last month.", ["to", "at", "by", "with"], "be promoted to + 직책은 '~로 승진하다'예요.", "promote", "승진시키다"],
  ["a", "전치사", "The refund will be issued ------- receipt of the returned item.", ["upon", "among", "beside", "onto"], "upon receipt of는 '~을 받는 즉시'라는 표현이에요.", "issue", "발행하다, 지급하다"],
  ["a", "전치사", "The building will remain open ------- the renovation.", ["throughout", "between", "among", "while"], "throughout + 기간은 '~하는 동안 내내'예요. while은 접속사라서 뒤에 주어 + 동사가 필요해요.", "renovation", "보수 공사"],
  ["a", "전치사", "The contract may be terminated by either party ------- 30 days' written notice.", ["with", "among", "until", "between"], "with + 기간 + notice는 '~ 전에 통지하고'라는 뜻이에요. 계약서에 자주 나와요.", "terminate", "종료하다, 해지하다"],

  // 접속사
  ["b", "접속사", "The flight was delayed ------- the weather was bad.", ["because", "because of", "so", "during"], "뒤에 주어 + 동사(the weather was)가 있으므로 접속사 because가 와요. because of 뒤에는 명사가 와요.", "delay", "지연시키다"],
  ["b", "접속사", "------- the item is out of stock, we will send you a refund.", ["If", "But", "So", "Or"], "'만약 품절이면'이라는 조건을 나타내므로 If가 와요. 나머지는 두 문장 사이에서 앞뒤를 이어 줘요.", "out of stock", "품절된"],
  ["b", "접속사", "Ms. Nam reads the news ------- she has breakfast.", ["while", "during", "by", "with"], "뒤에 주어 + 동사(she has)가 있으므로 접속사 while이 와요. 나머지는 모두 전치사예요.", "while", "~하는 동안"],
  ["b", "접속사", "The room is small ------- very comfortable.", ["but", "because", "during", "than"], "small과 comfortable이라는 반대되는 느낌의 형용사를 이어 주므로 but이에요.", "comfortable", "편안한"],
  ["i", "접속사", "------- the budget was limited, the team completed the project on time.", ["Although", "Despite", "In spite of", "However"], "뒤에 주어 + 동사가 있고 '~에도 불구하고'라는 뜻이므로 접속사 Although예요. Despite와 In spite of 뒤에는 명사가 와요.", "budget", "예산"],
  ["i", "접속사", "You will receive a confirmation e-mail ------- your payment is processed.", ["once", "until", "during", "by"], "once는 '일단 ~하면, ~하자마자'라는 접속사예요. until(~할 때까지)은 뜻이 맞지 않아요.", "process", "처리하다"],
  ["i", "접속사", "Please save your work frequently ------- you do not lose any data.", ["so that", "in order to", "due to", "as well as"], "'~하도록'이라는 목적을 나타내고 뒤에 주어 + 동사가 있으므로 so that이에요. in order to 뒤에는 동사원형이 와요.", "frequently", "자주"],
  ["i", "접속사", "Both the design ------- the price were important to the buyers.", ["and", "or", "but", "nor"], "both A and B는 'A와 B 둘 다'예요. 짝으로 외워 두세요.", "buyer", "구매자"],
  ["i", "접속사", "Applications will not be accepted ------- they include a cover letter.", ["unless", "without", "despite", "regarding"], "unless는 '~하지 않으면'이라는 접속사예요. 나머지는 전치사라서 뒤에 주어 + 동사가 올 수 없어요.", "cover letter", "자기소개서"],
  ["a", "가정법", "------- you have any questions, please contact the help desk.", ["Should", "Would", "Could", "Whether"], "If you should have ~에서 If를 빼고 Should를 앞으로 보낸 도치 문장이에요. '혹시 질문이 있으시면'이라는 뜻이에요.", "contact", "연락하다"],
  ["a", "접속사", "------- the new system was introduced, productivity has risen by 20 percent.", ["Since", "Until", "By", "Unless"], "'~한 이후로 지금까지'라는 뜻의 접속사 Since예요. 주절의 현재완료 has risen이 단서예요.", "productivity", "생산성"],
  ["a", "접속사", "------- the shipment arrives late, we have extra stock in the warehouse.", ["In case", "In case of", "Regardless", "Due to"], "뒤에 주어 + 동사(the shipment arrives)가 있으므로 접속사 In case가 와요. In case of 뒤에는 명사가 와요.", "warehouse", "창고"],
  ["a", "접속사", "The manager asked ------- the report had been submitted on time.", ["whether", "that", "what", "which"], "ask 뒤에서 '~인지 아닌지'를 묻는 절을 이끄는 말은 whether예요.", "submit", "제출하다"],

  // 관계사
  ["b", "관계사", "The woman ------- called this morning wants to change her order.", ["who", "which", "whose", "what"], "앞의 The woman이 사람이고 뒤에 동사 called가 바로 나오므로 주격 관계대명사 who예요.", "order", "주문"],
  ["b", "관계사", "This is the café ------- serves free coffee on Mondays.", ["that", "who", "where", "whose"], "사물 the café를 꾸미고 뒤에 동사 serves가 바로 나오므로 주격 that이에요. where 뒤에는 완전한 문장이 와요.", "free", "무료의"],
  ["i", "관계사", "Customers ------- orders are over $50 receive free shipping.", ["whose", "who", "which", "that"], "'고객의 주문'이라는 소유 관계이고 바로 뒤에 명사 orders가 있으므로 whose예요.", "shipping", "배송"],
  ["i", "관계사", "The hotel ------- we stayed last year has been renovated.", ["where", "which", "who", "what"], "장소를 꾸미고 뒤에 완전한 문장 we stayed가 있으므로 관계부사 where예요(= in which).", "renovate", "보수하다"],
  ["i", "관계사", "The software ------- the company purchased is easy to use.", ["that", "who", "whose", "what"], "사물 The software를 꾸미고 purchased의 목적어가 빠져 있으므로 목적격 that이에요.", "purchase", "구매하다"],
  ["a", "관계사", "The speaker to ------- you were introduced is our chief engineer.", ["whom", "who", "which", "that"], "사람을 가리키면서 전치사 to 바로 뒤에 올 수 있는 것은 목적격 whom이에요. that은 전치사 뒤에 쓰지 않아요.", "introduce", "소개하다"],
  ["a", "관계사", "The city has five libraries, two of ------- were built last year.", ["which", "them", "that", "whom"], "접속사 없이 두 문장을 이으려면 관계대명사가 필요해요. 사물이고 전치사 of 뒤이므로 which예요.", "library", "도서관"],

  // 대명사
  ["b", "대명사", "Mr. Park asked us to call ------- after lunch.", ["him", "he", "his", "himself"], "동사 call의 목적어 자리이므로 목적격 him이에요. 전화하는 사람(us)과 받는 사람이 달라서 himself는 쓸 수 없어요.", "ask", "요청하다"],
  ["b", "대명사", "The employees must wear ------- uniforms at work.", ["their", "they", "them", "themselves"], "명사 uniforms 앞이므로 소유격 their가 와요.", "uniform", "유니폼, 제복"],
  ["i", "대명사", "Ms. Reed finished the entire presentation by -------.", ["herself", "her", "she", "hers"], "by oneself는 '혼자서, 혼자 힘으로'라는 표현이에요.", "entire", "전체의"],
  ["i", "대명사", "My laptop is old, but ------- is new.", ["yours", "your", "you", "yourself"], "'너의 것(= your laptop)'이라는 뜻으로 주어 자리에 혼자 올 수 있는 소유대명사 yours예요.", "laptop", "노트북 컴퓨터"],
  ["a", "대명사", "------- who wish to attend the seminar must register in advance.", ["Those", "They", "Them", "These"], "those who ~는 '~하는 사람들'이라는 표현이에요.", "in advance", "미리"],
  ["a", "대명사", "The two departments often share resources with -------.", ["each other", "other", "their", "they"], "전치사 with의 목적어 자리이고 '서로'라는 뜻이므로 each other예요. other는 혼자 쓰지 않고 뒤에 명사가 와요.", "resource", "자원, 자료"],

  // 비교
  ["b", "비교", "This printer is ------- than the previous one.", ["faster", "fast", "fastest", "as fast"], "뒤에 than이 있으므로 비교급 faster가 와요.", "previous", "이전의"],
  ["b", "비교", "Of the ten branches, the Seoul office is the -------.", ["largest", "larger", "large", "largely"], "열 곳 가운데 하나를 고르는 것이므로 the + 최상급이에요.", "large", "큰"],
  ["i", "비교", "The new model is not as ------- as the previous one.", ["expensive", "more expensive", "most expensive", "expensively"], "as와 as 사이에는 비교급이 아닌 원래 형태가 와요. be동사 뒤이므로 형용사예요.", "expensive", "비싼"],
  ["i", "비교", "Online advertising is ------- more effective than print advertising.", ["much", "very", "so", "too"], "비교급을 '훨씬'으로 강조할 때는 much, far, even 등을 써요. very는 비교급을 꾸밀 수 없어요.", "effective", "효과적인"],
  ["a", "비교", "The sooner you book, the ------- your ticket will be.", ["cheaper", "cheap", "cheapest", "cheaply"], "the + 비교급 ~, the + 비교급 …은 '~할수록 더 …하다'예요. be동사의 보어이므로 형용사 비교급이 와요.", "book", "예약하다"],

  // 어휘
  ["b", "어휘", "Please ------- the form and return it to the front desk.", ["fill out", "turn off", "run out", "look after"], "fill out은 '(양식을) 작성하다'예요. turn off는 끄다, run out은 다 떨어지다, look after는 돌보다예요.", "fill out", "(양식을) 작성하다"],
  ["b", "어휘", "The restaurant is full, so we need to make a ------- for tomorrow.", ["reservation", "recipe", "uniform", "receipt"], "make a reservation은 '예약하다'예요. recipe는 조리법, receipt는 영수증이에요.", "reservation", "예약"],
  ["i", "어휘", "The company plans to ------- its production costs by 10 percent.", ["reduce", "attend", "invite", "remind"], "'비용을 10퍼센트 줄이다'라는 뜻이므로 reduce예요. attend는 참석하다, remind는 상기시키다예요.", "reduce", "줄이다"],
  ["i", "어휘", "Due to high demand, the product is ------- unavailable.", ["temporarily", "carefully", "politely", "equally"], "수요가 많아 '일시적으로' 살 수 없다는 뜻이에요. politely는 공손하게, equally는 똑같이예요.", "demand", "수요"],
  ["i", "어휘", "Ms. Tran is ------- for training new employees.", ["responsible", "possible", "capable", "familiar"], "be responsible for는 '~을 책임지다'예요. capable은 of와, familiar는 with와 함께 써요.", "responsible for", "~을 책임지는"],
  ["a", "어휘", "The company will ------- customers for any damaged items.", ["reimburse", "assemble", "postpone", "launch"], "reimburse A for B는 'A에게 B에 대해 변상하다'예요. assemble은 조립하다, launch는 출시하다예요.", "reimburse", "변상하다, 환급하다"],
  ["a", "어휘", "The terms of the agreement must remain strictly -------.", ["confidential", "confident", "considerate", "consecutive"], "계약 조건은 '기밀로' 유지해야 하므로 confidential이에요. confident는 자신 있는, considerate는 사려 깊은, consecutive는 연속된이에요.", "confidential", "기밀의"],
  ["a", "어휘", "The technician's quick response ------- a major system failure.", ["prevented", "persuaded", "participated", "preferred"], "빠른 대응이 고장을 '막았다'는 뜻이므로 prevented예요. persuade는 설득하다, participate는 참가하다예요.", "prevent", "막다, 예방하다"],
  // 어휘 (3.14에서 더함)
  ["b", "어휘", "Please ------- your name and phone number on this form.", ["write", "speak", "call", "arrive"], "양식에 이름과 전화번호를 '적다'라는 뜻이라 write예요. speak는 말하다, arrive는 도착하다예요.", "form", "양식"],
  ["b", "어휘", "The train to Boston will ------- from platform 4 at 9:15.", ["leave", "carry", "bring", "reach"], "4번 승강장'에서' 떠난다는 뜻이라 leave예요. reach는 '~에 도착하다'라서 from과 함께 쓰지 않아요.", "platform", "승강장"],
  ["b", "어휘", "Customers can ------- an item within 30 days if they keep the receipt.", ["return", "refuse", "invite", "repeat"], "영수증이 있으면 30일 안에 '반품할' 수 있다는 뜻이라 return이에요. refuse는 거절하다, repeat는 되풀이하다예요.", "return", "반품하다, 돌려주다"],
  ["b", "어휘", "The hotel offers free ------- every morning from 7 to 10.", ["breakfast", "furniture", "traffic", "weather"], "아침마다 무료로 주는 것은 breakfast(아침 식사)예요. furniture는 가구, traffic은 교통량이에요.", "offer", "제공하다"],
  ["b", "어휘", "Our office is ------- to the subway station, so many employees take the train.", ["close", "heavy", "early", "full"], "close to는 '~에 가까운'이에요. 역이 가까워서 전철을 탄다는 말이 자연스럽게 이어져요.", "close to", "~에 가까운"],
  ["b", "어휘", "Mr. Cole was late because there was a lot of ------- on the highway.", ["traffic", "advice", "luggage", "staff"], "고속도로에 '교통량'이 많아서 늦었다는 뜻이에요. advice는 조언, luggage는 짐, staff는 직원이에요.", "highway", "고속도로"],
  ["i", "어휘", "The store will offer a 20 percent ------- on all winter coats this weekend.", ["discount", "receipt", "account", "delivery"], "20 percent와 어울리는 말은 discount(할인)예요. receipt는 영수증, account는 계좌예요.", "discount", "할인"],
  ["i", "어휘", "Employees must obtain ------- from their manager before working from home.", ["approval", "arrival", "furniture", "distance"], "재택근무를 하기 전에 매니저의 '승인'을 받아야 한다는 뜻이에요. 모양이 비슷한 arrival은 도착이에요.", "obtain", "얻다, 받다"],
  ["i", "어휘", "The company has ------- a new marketing director to lead its online campaign.", ["appointed", "attended", "applied", "arrived"], "새 이사를 '임명했다'는 뜻이라 appointed예요. attend는 참석하다, apply는 지원하다예요.", "appoint", "임명하다"],
  ["i", "어휘", "Because of the storm, the outdoor concert has been ------- until next Saturday.", ["postponed", "reminded", "delivered", "replied"], "until next Saturday(다음 주 토요일까지)와 어울리는 말은 postponed(연기된)예요. remind는 상기시키다예요.", "postpone", "연기하다"],
  ["i", "어휘", "Please review the ------- document and sign the last page.", ["attached", "crowded", "employed", "delighted"], "이메일에 '첨부된' 문서를 말해요. crowded는 붐비는, employed는 고용된, delighted는 기쁜이에요.", "attached", "첨부된"],
  ["i", "어휘", "The new printer is reliable and ------- needs repairs.", ["rarely", "closely", "loudly", "kindly"], "믿을 만하다고 했으니 수리가 '거의 필요 없다'는 뜻의 rarely가 와요. closely는 면밀히, kindly는 친절하게예요.", "reliable", "믿을 만한"],
  ["i", "어휘", "All visitors must ------- an identification card at the front desk.", ["present", "prevent", "pretend", "predict"], "신분증을 '제시하다'라는 뜻의 present예요. 모양이 비슷한 prevent는 막다, pretend는 ~인 척하다예요.", "present", "제시하다"],
  ["a", "어휘", "The two companies reached a ------- agreement, but several details still have to be settled.", ["tentative", "fluent", "punctual", "spacious"], "아직 정할 세부 사항이 남았으니 '잠정적인' 합의예요. fluent는 유창한, punctual은 시간을 지키는, spacious는 널찍한이에요.", "tentative", "잠정적인"],
  ["a", "어휘", "Ms. Ortega's ------- knowledge of tax law makes her a valuable member of the team.", ["extensive", "expensive", "exhausted", "extinct"], "지식이 '폭넓다'는 뜻이라 extensive예요. 모양이 비슷한 expensive는 비싼, extinct는 멸종한이에요.", "extensive", "폭넓은, 광범위한"],
  ["a", "어휘", "The museum's new wing was made possible by a ------- donation from a local family.", ["generous", "talkative", "fluent", "punctual"], "새 건물을 지을 만큼 '후한' 기부라는 뜻이라 generous예요. talkative는 수다스러운, punctual은 시간을 지키는이에요.", "donation", "기부(금)"],
  ["a", "어휘", "Passengers should arrive early, as security checks may be ------- slow during the holidays.", ["unusually", "mutually", "formerly", "accidentally"], "연휴에는 검색이 '평소와 달리' 오래 걸릴 수 있다는 뜻이에요. mutually는 서로, formerly는 이전에, accidentally는 우연히예요.", "security check", "보안 검색"],
  ["a", "어휘", "The report ------- several ways in which the factory could reduce its energy use.", ["outlines", "outgrows", "overtakes", "undergoes"], "보고서가 방법을 '간략히 설명한다'는 뜻의 outline이에요. overtake는 따라잡다, undergo는 겪다예요.", "outline", "간략히 설명하다"],
  ["a", "어휘", "The new door system prevents ------- access to the laboratory.", ["unauthorized", "unanimous", "unemployed", "unfavorable"], "'허가받지 않은' 출입을 막는다는 뜻이라 unauthorized예요. unanimous는 만장일치의, unfavorable은 불리한이에요.", "unauthorized", "허가받지 않은"],
  ["a", "어휘", "Sales fell sharply in the first quarter but have since ------- to last year's level.", ["recovered", "resigned", "recruited", "resembled"], "떨어졌'지만' 그 뒤로 작년 수준을 '회복했다'는 뜻이에요. resign은 사임하다, resemble은 닮다예요.", "recover", "회복하다"],
];

const LEVEL = { b: "basic", i: "intermediate", a: "advanced" };
/** 정답은 choices[0] */
export const PART5 = RAW.map(([lv, category, question, choices, explanation_ko, key_word, key_word_ko], i) =>
  ({ bank: i + 1, level: LEVEL[lv], category, question, choices, answer_index: 0, explanation_ko, key_word, key_word_ko }));
