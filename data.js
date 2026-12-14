/* ==========================================================================
   TOEIC Master Pro — Relational Knowledge Graph, Question Bank & Vocabulary
   ========================================================================== */

window.TOEIC_DATA = {
  concepts: {
    "prep-by-until": {
      id: "prep-by-until",
      category: "介系詞與連接詞",
      title: "截止與持續時間：by vs. until",
      rule: "by + 時間點 表示「在…截止期限前（完成某單次動作，如提交、報名、付款）」；until + 時間點 表示「某持續狀態一直延續到…為止（如營業、關閉、等待）」。"
    },
    "prep-for-since-during": {
      id: "prep-for-since-during",
      category: "介系詞與連接詞",
      title: "時間區間介系詞：for / since / during",
      rule: "for + 數字時間長度（for five years）；since + 過去起始時間點（since 2021，常配完成式）；during + 特定事件或時期名詞（during the conference）。"
    },
    "conj-despite-although": {
      id: "conj-despite-although",
      category: "介系詞與連接詞",
      title: "讓步語氣：Despite / In spite of vs. Although",
      rule: "Despite 與 In spite of 為「介系詞」，後面接名詞片語或 V-ing；Although / Even though 為「從屬連接詞」，後面必須接完整子句（S + V）。"
    },
    "pos-word-family": {
      id: "pos-word-family",
      category: "詞性與構詞",
      title: "詞性辨析：名詞 / 形容詞 / 副詞位置",
      rule: "冠詞(a/the)與所有格後接「名詞」（或 Adv + Adj + N）；連綴動詞(be/remain/become)後接「形容詞」；修飾一般動詞、形容詞或過去分詞(V-ed)用「副詞(-ly)」。"
    },
    "subj-verb-agreement": {
      id: "subj-verb-agreement",
      category: "文法結構",
      title: "主詞動詞一致與對等連接詞就近原則",
      rule: "Neither A nor B / Either A or B / Not only A but also B 動詞單複數依「靠近動詞的 B」決定；A as well as B / A along with B 則依「前面的主詞 A」決定。"
    },
    "tense-time-condition": {
      id: "tense-time-condition",
      category: "時態與語態",
      title: "時間與條件副詞子句：現在式代未來式",
      rule: "由 when, as soon as, before, after, once, if, unless 引導的副詞子句指未來事件時，子句內用「現在簡單式」代替未來式，主要子句維持 will + V 或祈使句。"
    },
    "participle-clauses": {
      id: "participle-clauses",
      category: "文法結構",
      title: "分詞形容詞與分詞構句：V-ing vs. V-ed",
      rule: "修飾事物時：令人感到…用 V-ing（如 convincing 具說服力的），人感到…用 V-ed；後位修飾或分詞構句中，主動進行且後常接受詞用 V-ing，被動承受用 V-ed。"
    },
    "subjunctive-mandative": {
      id: "subjunctive-mandative",
      category: "文法結構",
      title: "建議與要求動詞之假設語氣（省略 should）",
      rule: "recommend, suggest, request, require, insist, ask + that + S + (should) + 原形動詞（即使主詞為第三人稱單數或過去時態，仍用原形動詞或 be + V-ed）。"
    },
    "relative-clauses": {
      id: "relative-clauses",
      category: "文法結構",
      title: "關係子句：who / whom / whose / which / where",
      rule: "空格後接「無冠詞名詞」且與先行詞具所屬關係時選 whose；先行詞為地點且後接完整子句選 where（= in which），若缺主詞或受詞則選 which。"
    },
    "comparison-modifiers": {
      id: "comparison-modifiers",
      category: "文法結構",
      title: "比較級與最高級修飾語",
      rule: "句中有 than 時用比較級，可用 much, far, even, significantly 加強修飾（不可用 very 修飾比較級）；範圍限定（of all / ever / in the region）常配最高級。"
    },
    "vocab-finance-budget": {
      id: "vocab-finance-budget",
      category: "商務字彙情境",
      title: "商務情境：財務預算、報銷與營收",
      rule: "多益高頻財務搭配：reimburse expenses（報銷費用）、review the proposed budget（審查預算提案）、annual revenue（年營收）、cost-effective（符合成本效益的）。"
    },
    "vocab-hr-operations": {
      id: "vocab-hr-operations",
      category: "商務字彙情境",
      title: "商務情境：人事招募、晉升與規範",
      rule: "人事核心搭配：be promoted to + 職位（晉升）、eligible for benefits（符合福利資格）、mandatory training（必修訓練）、confidential data（機密資料）。"
    },
    "vocab-travel-events": {
      id: "vocab-travel-events",
      category: "商務字彙情境",
      title: "商務情境：差旅行程、會議延期與飯店服務",
      rule: "差旅會議高頻詞：complimentary shuttle/breakfast（免費接駁／早餐）、postpone/reschedule（延期／改期）、itinerary（行程表）、accommodate guests（容納賓客）。"
    },
    "vocab-supply-retail": {
      id: "vocab-supply-retail",
      category: "商務字彙情境",
      title: "商務情境：訂單採購、保固與庫存物流",
      rule: "採購客服搭配：out of stock / backordered（缺貨）、defective merchandise（瑕疵商品）、valid warranty（有效保固）、expedite shipment（加速出貨）。"
    },
    "listening-part2-indirect": {
      id: "listening-part2-indirect",
      category: "聽力應答技巧",
      title: "Part 2 聽力：Wh-問句與「間接回答」高分關鍵",
      rule: "多益 Part 2 常考「不直接給答案」的真實職場回應，例如回答「I haven't checked the schedule yet / Ask Ms. Lin」；且發音相似字（如 train vs. rain）90% 為誘答陷阱！"
    },
    "listening-part2-request": {
      id: "listening-part2-request",
      category: "聽力應答技巧",
      title: "Part 2 聽力：提議、請求與選擇問句應答",
      rule: "Why don't we... / Would you mind... 為提議或請求（注意 Would you mind 回答 Not at all 代表「不介意＝樂意幫忙」）；A or B 選擇問句常回答偏好或「Either is fine」。"
    },
    "listening-dialogue-context": {
      id: "listening-dialogue-context",
      category: "聽力應答技巧",
      title: "Part 3/4 聽力：職場問題解決與下一步行動",
      rule: "對話中聽到 However / Actually / Unfortunately 後面往往是問題核心；結尾處 I'll... / Why don't you... 則是「What will the speaker do next?」的出題位置。"
    },
    "reading-paraphrase-inference": {
      id: "reading-paraphrase-inference",
      category: "閱讀理解技巧",
      title: "Part 6/7 閱讀：同義改寫、句子插入與雙篇交叉推論",
      rule: "正確選項極少照抄原文，而是同義替換（如 remove personal items → empty the fridge；500 instead of 600 points → fewer points）；雙篇閱讀需比對兩篇的日期、編號或條件。"
    }
  },

  questions: [
    // ==================== LISTENING PART 2 (3 choices A/B/C) ====================
    {
      id: "Q-P2-01",
      part: "part2",
      level: "600",
      source: "builtin",
      conceptIds: ["listening-part2-indirect", "vocab-travel-events"],
      vocabRefs: ["itinerary", "postpone"],
      audioScript: [
        { speaker: "Q", text: "When will the final conference itinerary be sent out?" },
        { speaker: "A", text: "(A) In the main conference hall." },
        { speaker: "B", text: "(B) Ms. Patel is still waiting for one keynote speaker to confirm." },
        { speaker: "C", text: "(C) Yes, the trip went very smoothly." }
      ],
      stem: "When will the final conference itinerary be sent out?",
      options: [
        "In the main conference hall.",
        "Ms. Patel is still waiting for one keynote speaker to confirm.",
        "Yes, the trip went very smoothly."
      ],
      answer: 1,
      translation: "問句：最終版的研討會行程表什麼時候會寄出？",
      optionExplanations: [
        "(A) 回答地點（In the...），屬於針對 Where 的答非所問，且重複問句中的 conference 作為聽音誘答。",
        "(B) 正解！標準多益「間接回答」：說明 Patel 女士還在等一位主講人確認，暗示因此尚未寄出最終行程表。",
        "(C) Wh- 問句不可用 Yes / No 開頭回答。"
      ]
    },
    {
      id: "Q-P2-02",
      part: "part2",
      level: "780",
      source: "builtin",
      conceptIds: ["listening-part2-indirect", "vocab-finance-budget"],
      vocabRefs: ["reimburse", "budget"],
      audioScript: [
        { speaker: "Q", text: "Who approved the additional travel budget for the Seoul trade show?" },
        { speaker: "A", text: "(A) The finance director signed off on it yesterday." },
        { speaker: "B", text: "(B) To reimburse your hotel expenses." },
        { speaker: "C", text: "(C) No, tickets are already sold out." }
      ],
      stem: "Who approved the additional travel budget for the Seoul trade show?",
      options: [
        "The finance director signed off on it yesterday.",
        "To reimburse your hotel expenses.",
        "No, tickets are already sold out."
      ],
      answer: 0,
      translation: "問句：是誰核准了首爾商展的額外差旅預算？",
      optionExplanations: [
        "(A) 正解！Who 問「誰核准」，回答「財務總監昨天簽核同意了（signed off on it = approved it）」。",
        "(B) To + V 回答的是目的（Why），而非人選（Who）。",
        "(C) Wh- 問句不可用 No 回答，且 show 與 sold out 為情境聯想誘答。"
      ]
    },
    {
      id: "Q-P2-03",
      part: "part2",
      level: "780",
      source: "builtin",
      conceptIds: ["listening-part2-request", "vocab-supply-retail"],
      vocabRefs: ["expedite", "merchandise"],
      audioScript: [
        { speaker: "Q", text: "Would you mind calling the warehouse to expedite Order 408?" },
        { speaker: "A", text: "(A) Not at all, I'll phone them right after this meeting." },
        { speaker: "B", text: "(B) About forty-eight boxes of merchandise." },
        { speaker: "C", text: "(C) Yes, the warehouse is adjacent to the highway." }
      ],
      stem: "Would you mind calling the warehouse to expedite Order 408?",
      options: [
        "Not at all, I'll phone them right after this meeting.",
        "About forty-eight boxes of merchandise.",
        "Yes, the warehouse is adjacent to the highway."
      ],
      answer: 0,
      translation: "問句：你介意打電話給倉庫請他們加速處理 408 號訂單嗎？",
      optionExplanations: [
        "(A) 正解！Would you mind... 問「你介意…嗎？」，回答 Not at all（一點也不介意）並補充「開完會馬上打電話」，是高頻必考應答。",
        "(B) 利用 forty-eight 與 408 (four-oh-eight) 的諧音設計聽力陷阱。",
        "(C) 若回答 Yes 代表「我很介意（拒絕）」，且後句講倉庫位置完全無關。"
      ]
    },
    {
      id: "Q-P2-04",
      part: "part2",
      level: "600",
      source: "builtin",
      conceptIds: ["listening-part2-request", "vocab-travel-events"],
      vocabRefs: ["accommodate", "tentative"],
      audioScript: [
        { speaker: "Q", text: "Should we reserve Room B or the main auditorium for Friday's workshop?" },
        { speaker: "A", text: "(A) Yes, it was a productive workshop." },
        { speaker: "B", text: "(B) Over sixty people signed up, so we'd better use the auditorium." },
        { speaker: "C", text: "(C) A tentative schedule for next month." }
      ],
      stem: "Should we reserve Room B or the main auditorium for Friday's workshop?",
      options: [
        "Yes, it was a productive workshop.",
        "Over sixty people signed up, so we'd better use the auditorium.",
        "A tentative schedule for next month."
      ],
      answer: 1,
      translation: "問句：週五的工作坊我們應該預約 B 會議室還是主禮堂？",
      optionExplanations: [
        "(A) A or B 選擇問句不可回答 Yes/No，且重複 workshop 為誘答。",
        "(B) 正解！說明報名人數超過 60 人，因此選擇空間較大的主禮堂（auditorium）。",
        "(C) 名詞片語無法回應「該選哪一間場地」的選擇問句。"
      ]
    },

    // ==================== LISTENING PART 3 (Dialogue Set) ====================
    {
      id: "Q-P3-01",
      part: "part3",
      groupId: "GRP-P3-A",
      level: "780",
      source: "builtin",
      conceptIds: ["listening-dialogue-context", "vocab-supply-retail"],
      vocabRefs: ["defective", "expedite", "complimentary"],
      passageTitle: "Part 3 商務對話：展覽印刷品瑕疵緊急處理",
      audioScript: [
        { speaker: "Woman", text: "Hi Marcus, I just opened the boxes of product brochures from Apex Printing for Thursday's trade fair. Unfortunately, the pricing chart on page four is blurry and hard to read." },
        { speaker: "Man", text: "Oh no, the trade fair is only two days away. Did you contact Apex Printing already?" },
        { speaker: "Woman", text: "Yes, I spoke with their account manager. Since it was a calibration error on their press, they agreed to reprint five hundred copies at no extra charge and expedite delivery by tomorrow afternoon." },
        { speaker: "Man", text: "That's a relief. Let's hold off on assembling the welcome folders until the new batch arrives." }
      ],
      stem: "What problem does the woman mention about the brochures?",
      options: [
        "Fewer copies were delivered than ordered.",
        "The company logo was printed in the wrong color.",
        "A chart inside the brochure is not printed clearly.",
        "The boxes arrived after the trade fair ended."
      ],
      answer: 2,
      translation: "對話重點：女方發現後天商展要用的產品手冊第 4 頁價格表印刷模糊（blurry）。印刷廠承認是機器校準失誤，同意免費重印 500 份並加速於明天下午送達。男方建議等新批次到貨再組裝迎賓資料夾。\n題目：女方提到手冊有什麼問題？",
      optionExplanations: [
        "(A) 對話提到重印 500 份，並非原本送來的數量短少。",
        "(B) 未提及公司標誌顏色錯誤。",
        "(C) 正解！原文 the pricing chart on page four is blurry and hard to read 同義改寫為 A chart... is not printed clearly。",
        "(D) 商展在兩天後（週四）才舉行，尚未結束。"
      ]
    },
    {
      id: "Q-P3-02",
      part: "part3",
      groupId: "GRP-P3-A",
      level: "780",
      source: "builtin",
      conceptIds: ["listening-dialogue-context", "vocab-supply-retail"],
      vocabRefs: ["expedite", "defective"],
      passageTitle: "Part 3 商務對話：展覽印刷品瑕疵緊急處理",
      audioScript: [
        { speaker: "Woman", text: "Hi Marcus, I just opened the boxes of product brochures from Apex Printing for Thursday's trade fair. Unfortunately, the pricing chart on page four is blurry and hard to read." },
        { speaker: "Man", text: "Oh no, the trade fair is only two days away. Did you contact Apex Printing already?" },
        { speaker: "Woman", text: "Yes, I spoke with their account manager. Since it was a calibration error on their press, they agreed to reprint five hundred copies at no extra charge and expedite delivery by tomorrow afternoon." },
        { speaker: "Man", text: "That's a relief. Let's hold off on assembling the welcome folders until the new batch arrives." }
      ],
      stem: "What will the speakers wait to do until tomorrow afternoon?",
      options: [
        "Pay the invoice from Apex Printing",
        "Put together the welcome folders",
        "Reserve a booth at the trade fair",
        "Revise the pricing numbers"
      ],
      answer: 1,
      translation: "題目：講者們會等到明天下午才做什麼事？",
      optionExplanations: [
        "(A) 重印免費（at no extra charge），未提到等明天才付帳單。",
        "(B) 正解！男方結尾說 hold off on assembling the welcome folders until the new batch arrives（assembling 同義改寫為 Put together）。",
        "(C) 未提及預約攤位。",
        "(D) 是印刷模糊而非價格數字本身有錯。"
      ]
    },

    // ==================== READING PART 5 (20 Relational Items) ====================
    {
      id: "Q-P5-01",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["prep-by-until", "vocab-finance-budget"],
      vocabRefs: ["reimburse"],
      stem: "All employees must submit their travel receipts _______ Friday at 5:00 P.M. to be reimbursed in this month's payroll.",
      options: ["until", "by", "during", "since"],
      answer: 1,
      translation: "所有員工都必須在週五下午五點「之前」提交差旅收據，才能在本月薪資中獲得報銷。",
      optionExplanations: [
        "(A) until 表示動作或狀態「持續到…為止」，但「提交收據（submit）」是單次截止動作，不可用 until。",
        "(B) 正解！by + 截止時間點 表示「不遲於…之前完成某動作」。",
        "(C) during 後接「一段期間或活動名稱（如 during the trip）」，不接幾點幾分。",
        "(D) since 表示「自從過去某時間點以來」，與未來截止要求不符。"
      ]
    },
    {
      id: "Q-P5-02",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["prep-by-until", "vocab-supply-retail"],
      vocabRefs: ["warranty"],
      stem: "The downtown flagship store will remain open _______ 10:00 P.M. throughout the holiday shopping season.",
      options: ["by", "until", "within", "for"],
      answer: 1,
      translation: "在整個假日購物季期間，市中心旗艦店將持續營業「直到」晚上十點。",
      optionExplanations: [
        "(A) by 表示在某時間點前「完成單一動作」，不能搭配 remain open（維持營業的持續狀態）。",
        "(B) 正解！remain open 為持續性狀態，搭配 until + 時間點 表示「一直持續營業到十點為止」。可與 Q-P5-01 的 submit... by Friday 對照記憶！",
        "(C) within 後接「時間長度（如 within two days）」，不接特定時刻 10:00 P.M.。",
        "(D) for 後接「時間長度（如 for twelve hours）」，不接時刻。"
      ]
    },
    {
      id: "Q-P5-03",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["prep-for-since-during"],
      vocabRefs: ["revenue"],
      stem: "Ms. Lin has been leading the regional sales division _______ more than seven years.",
      options: ["since", "for", "during", "while"],
      answer: 1,
      translation: "林女士領導區域業務部門已經超過七年了。",
      optionExplanations: [
        "(A) since 後接「過去起始時間點（如 since 2019）」，不接時間長度。",
        "(B) 正解！現在完成進行式（has been leading）搭配「一段時間長度（more than seven years）」須用介系詞 for。",
        "(C) during 後接特定事件名詞（如 during the quarter），不與數詞時間長度連用。",
        "(D) while 為連接詞，後須接子句或 V-ing。"
      ]
    },
    {
      id: "Q-P5-04",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["prep-for-since-during", "vocab-travel-events"],
      vocabRefs: ["complimentary"],
      stem: "Photography and audio recording are strictly prohibited _______ the keynote presentation.",
      options: ["for", "while", "during", "since"],
      answer: 2,
      translation: "在主題演講「期間」，嚴格禁止拍照與錄音。",
      optionExplanations: [
        "(A) for 後接計量時間長度（如 for two hours）。",
        "(B) while 為連接詞，後不可直接放單純名詞片語 the keynote presentation。",
        "(C) 正解！during + 活動／事件名詞 表示「在…活動期間」。可與 Q-P5-03 的 for + 時間長度 對照！",
        "(D) since 表示「自從…以來」，句意與時態皆不合。"
      ]
    },
    {
      id: "Q-P5-05",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["conj-despite-although", "vocab-finance-budget"],
      vocabRefs: ["fluctuate", "revenue"],
      stem: "_______ the sharp rise in shipping costs, Orion Electronics achieved record quarterly revenue.",
      options: ["Although", "Despite", "However", "Even"],
      answer: 1,
      translation: "「儘管」運輸成本大幅上漲，Orion 電子仍創下單季營收新高。",
      optionExplanations: [
        "(A) Although 為連接詞，後須接完整子句（S + V），但空格後僅有名詞片語 the sharp rise...。",
        "(B) 正解！Despite 為介系詞（= In spite of），後接名詞片語表示讓步「儘管」。",
        "(C) However 為轉折副詞，通常後接逗號並引導完整句子。",
        "(D) Even 單獨使用為副詞，須寫成 Even though + 子句 才能表讓步連接。"
      ]
    },
    {
      id: "Q-P5-06",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["conj-despite-although", "vocab-hr-operations"],
      vocabRefs: ["eligible"],
      stem: "_______ Mr. Gomez joined the firm only six months ago, he has already exceeded his annual sales target.",
      options: ["Despite", "In spite of", "Although", "Regardless of"],
      answer: 2,
      translation: "「雖然」Gomez 先生半年前才加入公司，但他已經超越了年度業績目標。",
      optionExplanations: [
        "(A) Despite 為介系詞，不可接子句 Mr. Gomez joined...。",
        "(B) In spite of 與 Despite 相同皆為介系詞，後不可接子句。",
        "(C) 正解！空格後 Mr. Gomez joined... 為含主詞與動詞的完整子句，故選從屬連接詞 Although。與 Q-P5-05 形成經典對照！",
        "(D) Regardless of（不論）也是介系詞片語，後接名詞。"
      ]
    },
    {
      id: "Q-P5-07",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["pos-word-family", "vocab-hr-operations"],
      vocabRefs: ["confidential"],
      stem: "Access to client financial records is _______ restricted to authorized accounting personnel.",
      options: ["strict", "strictly", "strictness", "strictest"],
      answer: 1,
      translation: "客戶財務紀錄的存取權限「嚴格地」僅限於獲授權的會計人員。",
      optionExplanations: [
        "(A) strict 為形容詞，不能夾在 be 動詞 is 與過去分詞 restricted 之間修飾動作。",
        "(B) 正解！be + Adv + V-ed 為多益最常考結構，用副詞 strictly 修飾過去分詞 restricted。",
        "(C) strictness 為名詞，不符合句構。",
        "(D) strictest 為形容詞最高級，無法修飾 restricted。"
      ]
    },
    {
      id: "Q-P5-08",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["pos-word-family", "vocab-supply-retail"],
      vocabRefs: ["implement"],
      stem: "The _______ of the automated inventory system reduced order processing errors by 40 percent.",
      options: ["implement", "implemented", "implementing", "implementation"],
      answer: 3,
      translation: "自動化庫存系統的「實施」，使訂單處理錯誤率降低了 40%。",
      optionExplanations: [
        "(A) implement 為原形動詞，不可置於 The 與 of 之間。",
        "(B) implemented 為過去式或過去分詞。",
        "(C) 當已有專屬抽象名詞時，The + N + of 優先選正式名詞而非動名詞 implementing（動名詞後直接接名詞受詞，不加 of）。",
        "(D) 正解！The + 名詞 + of 標準結構，implementation（實施、推行）作為全句主詞。"
      ]
    },
    {
      id: "Q-P5-09",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["subj-verb-agreement"],
      vocabRefs: ["tentative"],
      stem: "Neither the project director nor the software engineers _______ satisfied with the tentative launch date.",
      options: ["is", "was", "are", "has been"],
      answer: 2,
      translation: "專案總監與軟體工程師們對暫定的上線日期都感到不滿意。",
      optionExplanations: [
        "(A) is 為單數動詞，誤以前面的 director 判斷就會選錯。",
        "(B) was 為單數過去式動詞。",
        "(C) 正解！Neither A nor B 採「就近原則」，靠近空格的主詞 engineers 為複數，故選複數動詞 are。",
        "(D) has been 為單數完成式。"
      ]
    },
    {
      id: "Q-P5-10",
      part: "part5",
      level: "900",
      source: "builtin",
      conceptIds: ["subj-verb-agreement", "vocab-travel-events"],
      vocabRefs: ["itinerary", "accommodate"],
      stem: "The keynote speaker, along with two research assistants, _______ arriving on the evening flight from Zurich.",
      options: ["are", "were", "is", "have been"],
      answer: 2,
      translation: "主講人偕同兩位研究助理，將搭乘來自蘇黎世的晚間班機抵達。",
      optionExplanations: [
        "(A) 陷阱！along with 並非對等連接詞，不能看 assistants 選複數 are。",
        "(B) 複數過去式，主詞單複數不符。",
        "(C) 正解！A, along with / as well as / together with B 結構中，真正主詞為最前面的單數名詞 The keynote speaker，故配單數動詞 is。請與 Q-P5-09 的 Neither...nor 對照！",
        "(D) 複數完成式，主詞不符。"
      ]
    },
    {
      id: "Q-P5-11",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["tense-time-condition"],
      vocabRefs: ["inspect"],
      stem: "Our quality assurance team will ship the replacement parts as soon as the supervisor _______ the final inspection.",
      options: ["completes", "will complete", "completed", "completing"],
      answer: 0,
      translation: "主管「一」完成最終檢驗，我們的品保團隊就會寄出替換零件。",
      optionExplanations: [
        "(A) 正解！as soon as 引導「時間副詞子句」指未來動作時，須以現在簡單式（主詞第三人稱單數 completes）代替未來式。",
        "(B) 時間副詞子句內不可用未來式 will complete。",
        "(C) 主要子句為未來式 will ship，從屬子句不可用過去式 completed。",
        "(D) 缺少助動詞，completing 不能單獨作子句限定動詞。"
      ]
    },
    {
      id: "Q-P5-12",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["tense-time-condition", "vocab-supply-retail"],
      vocabRefs: ["warranty"],
      stem: "The extended warranty will not take effect unless the customer _______ the product online within 30 days.",
      options: ["will register", "registers", "registered", "registering"],
      answer: 1,
      translation: "除非顧客在 30 天內於線上註冊產品，否則延長保固不會生效。",
      optionExplanations: [
        "(A) unless（除非 = if... not）引導條件副詞子句，不可使用 will register。",
        "(B) 正解！條件副詞子句以現在簡單式 registers（主詞 the customer 為單數）表達未來條件。",
        "(C) 時態不一致。",
        "(D) 分詞無法作子句動詞。"
      ]
    },
    {
      id: "Q-P5-13",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["participle-clauses"],
      vocabRefs: ["eligible"],
      stem: "Employees _______ to enroll in the leadership seminar should obtain written approval from their department heads.",
      options: ["wish", "wished", "wishing", "wishes"],
      answer: 2,
      translation: "「有意願」報名領導力研討會的員工，應先取得部門主管的書面核准。",
      optionExplanations: [
        "(A) 本句已有主要動詞 should obtain，不可直接放原形動詞 wish。",
        "(B) wish 為「主動想要」，員工並非「被希望」，故不用過去分詞 wished。",
        "(C) 正解！原關係子句 Employees [who wish to enroll...] 省略 who 後改為主動現在分詞 wishing 後位修飾 Employees。",
        "(D) 同 (A)，一山不容二虎，不能再放限定動詞 wishes。"
      ]
    },
    {
      id: "Q-P5-14",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["participle-clauses", "vocab-finance-budget"],
      vocabRefs: ["budget", "propose"],
      stem: "Please review the budget figures _______ in the attached spreadsheet before tomorrow's board meeting.",
      options: ["list", "listing", "listed", "lists"],
      answer: 2,
      translation: "明天的董事會之前，請先審閱隨附試算表中「所列出的」預算數字。",
      optionExplanations: [
        "(A) 祈使句主要動詞已是 Please review，不可再接原形動詞。",
        "(B) budget figures（預算數字）是「被列出」，且空格後無受詞而是介系詞 in，不可用主動 listing。",
        "(C) 正解！原句 figures [which are listed in...] 簡化為過去分詞 listed 表被動修飾。與 Q-P5-13 的主動 wishing 對照！",
        "(D) 動詞詞性錯誤。"
      ]
    },
    {
      id: "Q-P5-15",
      part: "part5",
      level: "900",
      source: "builtin",
      conceptIds: ["subjunctive-mandative", "vocab-hr-operations"],
      vocabRefs: ["mandatory", "confidential"],
      stem: "The security committee recommended that every contractor _______ a nondisclosure agreement prior to system access.",
      options: ["signs", "signed", "sign", "signing"],
      answer: 2,
      translation: "資安委員會建議，每位約聘人員在存取系統前都必須簽署保密協議（NDA）。",
      optionExplanations: [
        "(A) 高頻陷阱！雖然 every contractor 是單數，但受 recommended that 影響不可加 -s。",
        "(B) 同樣不可因為前面 recommended 是過去式就跟著選過去式 signed。",
        "(C) 正解！建議／要求動詞（recommend / request / insist / require）+ that + S + (should) + 原形動詞，should 省略後須維持原形 sign！",
        "(D) that 子句缺完整動詞，不可放分詞 signing。"
      ]
    },
    {
      id: "Q-P5-16",
      part: "part5",
      level: "900",
      source: "builtin",
      conceptIds: ["subjunctive-mandative"],
      vocabRefs: ["defective"],
      stem: "City inspectors insisted that the malfunctioning elevator _______ taken out of service immediately.",
      options: ["is", "was", "be", "been"],
      answer: 2,
      translation: "市府稽查員堅持，故障的電梯必須立即停止運作。",
      optionExplanations: [
        "(A) 受 insisted that 要求語氣支配，不用現在式 is。",
        "(B) 不用過去式 was。",
        "(C) 正解！insisted that + S + (should) + 原形 be 動詞（be taken out of service 被動原形）。與 Q-P5-15 為同一考點的被動變化題！",
        "(D) been 須搭配助動詞 have/has/had。"
      ]
    },
    {
      id: "Q-P5-17",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["relative-clauses"],
      vocabRefs: ["warranty"],
      stem: "GreenTech Solutions is seeking a bilingual consultant _______ experience includes cross-border mergers.",
      options: ["who", "whom", "whose", "which"],
      answer: 2,
      translation: "GreenTech 公司正在尋找一位「其」經歷包含跨國併購的雙語顧問。",
      optionExplanations: [
        "(A) who 後應接動詞（缺主詞），但空格後緊接無冠詞名詞 experience + 動詞 includes。",
        "(B) whom 作受格，後接主詞＋及物動詞，不接所屬名詞。",
        "(C) 正解！consultant [whose experience includes...]，「顧問的經歷」，空格前後為所屬關係且 experience 無冠詞，必選所有格關代 whose。",
        "(D) 先行詞為人且表所有格，不用 which。"
      ]
    },
    {
      id: "Q-P5-18",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["comparison-modifiers"],
      vocabRefs: ["implement"],
      stem: "The upgraded cloud platform processes customer inquiries _______ faster than our legacy server did.",
      options: ["very", "so", "much", "too"],
      answer: 2,
      translation: "升級後的雲端平台處理客戶查詢的速度，比舊伺服器快得「多」。",
      optionExplanations: [
        "(A) very 只能修飾原級（very fast），絕對不可修飾比較級 faster！",
        "(B) so 同樣修飾原級（so fast）。",
        "(C) 正解！比較級 faster 前面須用 much / far / even / significantly 修飾，表「快得多」。",
        "(D) too 修飾原級（too fast）。"
      ]
    },
    {
      id: "Q-P5-19",
      part: "part5",
      level: "600",
      source: "builtin",
      conceptIds: ["vocab-travel-events"],
      vocabRefs: ["complimentary", "accommodate"],
      stem: "Grand Harbor Hotel provides _______ airport shuttle service and buffet breakfast for all registered conference guests.",
      options: ["complimentary", "confidential", "consecutive", "competitive"],
      answer: 0,
      translation: "Grand Harbor 飯店為所有已登記的研討會房客提供「免費的」機場接駁服務與自助式早餐。",
      optionExplanations: [
        "(A) 正解！complimentary 在多益飯店／航空情境高頻表「免費招待的（= free of charge）」。注意別與 complementary（互補的）拼字混淆！",
        "(B) confidential 意為「機密的」。",
        "(C) consecutive 意為「連續不斷的（如 three consecutive days）」。",
        "(D) competitive 意為「具競爭力的（常接 prices / salary）」。"
      ]
    },
    {
      id: "Q-P5-20",
      part: "part5",
      level: "780",
      source: "builtin",
      conceptIds: ["vocab-hr-operations"],
      vocabRefs: ["promoted", "eligible", "mandatory"],
      stem: "Only full-time staff members who have completed one year of service are _______ for tuition reimbursement.",
      options: ["eligible", "mandatory", "tentative", "adjacent"],
      answer: 0,
      translation: "只有服務滿一年的全職員工才「符合資格」申請學費補助報銷。",
      optionExplanations: [
        "(A) 正解！be eligible for + N / to V 為多益超高頻片語，意為「有資格獲得…、符合…條件的」。",
        "(B) mandatory 意為「強制規定的（如 mandatory training）」。",
        "(C) tentative 意為「暫定的（如 tentative schedule）」。",
        "(D) adjacent 意為「毗鄰的（常配 adjacent to）」。"
      ]
    },

    // ==================== READING PART 6 (Text Completion Set) ====================
    {
      id: "Q-P6-01",
      part: "part6",
      groupId: "GRP-P6-A",
      level: "780",
      source: "builtin",
      conceptIds: ["vocab-travel-events", "pos-word-family"],
      vocabRefs: ["postpone", "accommodate"],
      passageTitle: "Part 6 段落填空：員工健康講座改期通知",
      passageText: `To: All Seattle Office Personnel
From: Human Resources
Date: March 4
Subject: Schedule Update — Annual Wellness Workshop

Please note that the Annual Wellness Workshop originally scheduled for March 10 has been [ 1 ] until Wednesday, March 18. Because registration numbers were much higher than anticipated, our third-floor training room cannot [ 2 ] everyone comfortably. 

[ 3 ]. Moving the event by one week allows us to use the Grand Ballroom at the adjacent Riverside Hotel. All employees who already signed up do not need to register again; [ 4 ], if the new date conflicts with your schedule, please cancel your seat via the HR portal by March 13.`,
      stem: "Select the best word for blank [ 1 ]:",
      options: ["postponed", "reimbursed", "negotiated", "inspected"],
      answer: 0,
      translation: "段落第 [ 1 ] 格：原定於 3 月 10 日舉行的年度健康工作坊已「延期」至 3 月 18 日週三。",
      optionExplanations: [
        "(A) 正解！日期從 3 月 10 日往後移到 3 月 18 日（until March 18），選 postponed（延期）。",
        "(B) reimbursed 意為「報銷費用」。",
        "(C) negotiated 意為「談判協商」。",
        "(D) inspected 意為「檢查、視察」。"
      ]
    },
    {
      id: "Q-P6-02",
      part: "part6",
      groupId: "GRP-P6-A",
      level: "780",
      source: "builtin",
      conceptIds: ["vocab-travel-events"],
      vocabRefs: ["accommodate", "adjacent"],
      passageTitle: "Part 6 段落填空：員工健康講座改期通知",
      passageText: `To: All Seattle Office Personnel
From: Human Resources
Date: March 4
Subject: Schedule Update — Annual Wellness Workshop

Please note that the Annual Wellness Workshop originally scheduled for March 10 has been [ 1: postponed ] until Wednesday, March 18. Because registration numbers were much higher than anticipated, our third-floor training room cannot [ 2 ] everyone comfortably. 

[ 3 ]. Moving the event by one week allows us to use the Grand Ballroom at the adjacent Riverside Hotel. All employees who already signed up do not need to register again; [ 4 ], if the new date conflicts with your schedule, please cancel your seat via the HR portal by March 13.`,
      stem: "Select the best word for blank [ 2 ]:",
      options: ["fluctuate", "accommodate", "expedite", "implement"],
      answer: 1,
      translation: "段落第 [ 2 ] 格：由於報名人數遠高於預期，三樓訓練室無法舒適地「容納」所有人。",
      optionExplanations: [
        "(A) fluctuate 意為「波動（不及物動詞）」。",
        "(B) 正解！accommodate + 人數／賓客 意為「容納（空間足夠提供座位）」。",
        "(C) expedite 意為「加速處理」。",
        "(D) implement 意為「實施政策／系統」。"
      ]
    },
    {
      id: "Q-P6-03",
      part: "part6",
      groupId: "GRP-P6-A",
      level: "900",
      source: "builtin",
      conceptIds: ["reading-paraphrase-inference"],
      vocabRefs: ["adjacent", "accommodate"],
      passageTitle: "Part 6 段落填空：員工健康講座改期通知",
      passageText: `To: All Seattle Office Personnel
From: Human Resources
Date: March 4
Subject: Schedule Update — Annual Wellness Workshop

Please note that the Annual Wellness Workshop originally scheduled for March 10 has been [ 1: postponed ] until Wednesday, March 18. Because registration numbers were much higher than anticipated, our third-floor training room cannot [ 2: accommodate ] everyone comfortably. 

[ 3 ]. Moving the event by one week allows us to use the Grand Ballroom at the adjacent Riverside Hotel. All employees who already signed up do not need to register again; [ 4 ], if the new date conflicts with your schedule, please cancel your seat via the HR portal by March 13.`,
      stem: "Select the best sentence for blank [ 3 ]:",
      options: [
        "Lunch vouchers will no longer be distributed this year.",
        "Therefore, we decided to secure a larger venue nearby.",
        "The hotel requires a minimum two-night stay for corporate rates.",
        "Parking on the third floor has been permanently closed."
      ],
      answer: 1,
      translation: "段落第 [ 3 ] 格句子插入題：前句講「三樓訓練室塞不下」，後句講「順延一週讓我們能使用隔壁 Riverside 飯店的大宴會廳」。",
      optionExplanations: [
        "(A) 上下文完全未提及午餐券。",
        "(B) 正解！承上（空間不足）啟下（改到隔壁飯店大宴會廳 = a larger venue nearby），邏輯完美銜接！",
        "(C) 只是借用宴會廳辦講座，與住宿兩晚無關。",
        "(D) 三樓是訓練室而非停車場。"
      ]
    },
    {
      id: "Q-P6-04",
      part: "part6",
      groupId: "GRP-P6-A",
      level: "780",
      source: "builtin",
      conceptIds: ["conj-despite-although", "prep-by-until"],
      vocabRefs: ["adjacent"],
      passageTitle: "Part 6 段落填空：員工健康講座改期通知",
      passageText: `To: All Seattle Office Personnel
From: Human Resources
Date: March 4
Subject: Schedule Update — Annual Wellness Workshop

Please note that the Annual Wellness Workshop originally scheduled for March 10 has been [ 1: postponed ] until Wednesday, March 18. Because registration numbers were much higher than anticipated, our third-floor training room cannot [ 2: accommodate ] everyone comfortably. 

[ 3: Therefore, we decided to secure a larger venue nearby ]. Moving the event by one week allows us to use the Grand Ballroom at the adjacent Riverside Hotel. All employees who already signed up do not need to register again; [ 4 ], if the new date conflicts with your schedule, please cancel your seat via the HR portal by March 13.`,
      stem: "Select the best transition word for blank [ 4 ]:",
      options: ["however", "similarly", "for instance", "consequently"],
      answer: 0,
      translation: "段落第 [ 4 ] 格：已報名的員工無須重新報名；「然而」，若新日期與您的行程衝突，請在 3 月 13 日前至人資系統取消座位。",
      optionExplanations: [
        "(A) 正解！前半句說「不用做任何動作」，後半句轉折補充「但若時間衝突則請取消」，語意對比選轉折副詞 however。",
        "(B) similarly 表「同樣地」，無對比關係。",
        "(C) for instance 表「舉例來說」。",
        "(D) consequently 表「因此（因果關係）」，不符合語意。"
      ]
    },

    // ==================== READING PART 7 (Double Passage Set!) ====================
    {
      id: "Q-P7-01",
      part: "part7",
      groupId: "GRP-P7-DOUBLE",
      level: "780",
      source: "builtin",
      conceptIds: ["reading-paraphrase-inference", "vocab-supply-retail"],
      vocabRefs: ["warranty", "defective", "reimburse", "merchandise"],
      passageTitle: "Part 7 雙篇閱讀：商用咖啡機保固條款與客訴信件",
      passageText: `[Document 1: Warranty Policy — BaristaPro Commercial Espresso Machines]
Thank you for purchasing a BaristaPro machine. Every unit is covered by a standard 12-month limited warranty from the date of delivery:
• Tier A (Within 60 days of delivery): Free replacement unit OR full refund for any manufacturing defect, plus complimentary return shipping.
• Tier B (61 days to 12 months): Free repair service and replacement parts at an authorized service center; customer covers one-way shipping ($35 flat fee).
• Exclusions: Damage caused by unapproved water filters or failure to descale monthly is not covered.

--------------------------------------------------
[Document 2: Email]
To: support@baristapro.com
From: kenji.sato@morningbrewcafe.com
Date: November 18
Subject: Model BP-900 Pressure Gauge Issue (Order #88412)

Hello Support Team,
We took delivery of our Model BP-900 espresso machine on October 5 for our café in Portland. Everything worked well during the first month, and we followed the monthly descaling instructions using official BaristaPro filters. However, yesterday morning the steam pressure gauge stopped functioning completely.

Because our café relies heavily on espresso drinks during the morning rush, waiting two weeks for a repair center turnaround would hurt our business. Under your policy, we would like to request a replacement unit right away. Please send us the prepaid shipping label so we can return the defective machine.`,
      stem: "Why is Mr. Sato entitled to a free replacement unit and free return shipping?",
      options: [
        "He purchased an extended three-year VIP service plan.",
        "His machine was delivered fewer than 60 days ago.",
        "He already paid the $35 flat shipping fee online.",
        "His café ordered more than five machines at once."
      ],
      answer: 1,
      translation: "雙篇交叉推論題：為什麼佐藤先生有資格獲得免費換新機與免費退貨運費？\n（比對第 1 篇 Tier A 規定「交貨 60 天內享免費換機＋免費退貨運費」，以及第 2 篇交貨日 10 月 5 日 → 寄信日 11 月 18 日，僅經過 44 天！）",
      optionExplanations: [
        "(A) 文中僅提到標準 12 個月有限保固，未買三年方案。",
        "(B) 正解！跨篇計算日期：10 月 5 日交貨（took delivery）至 11 月 18 日報修共 44 天，在 60 天內（Tier A），且使用官方濾芯並按月除垢，完全符合免費換機與免運（prepaid shipping label = complimentary return shipping）資格！",
        "(C) $35 運費適用於 61 天～12 個月的 Tier B 維修方案。",
        "(D) 信中僅提購買一台（our Model BP-900）。"
      ]
    },
    {
      id: "Q-P7-02",
      part: "part7",
      groupId: "GRP-P7-DOUBLE",
      level: "900",
      source: "builtin",
      conceptIds: ["reading-paraphrase-inference", "vocab-supply-retail"],
      vocabRefs: ["warranty", "defective"],
      passageTitle: "Part 7 雙篇閱讀：商用咖啡機保固條款與客訴信件",
      passageText: `[Document 1: Warranty Policy — BaristaPro Commercial Espresso Machines]
Thank you for purchasing a BaristaPro machine. Every unit is covered by a standard 12-month limited warranty from the date of delivery:
• Tier A (Within 60 days of delivery): Free replacement unit OR full refund for any manufacturing defect, plus complimentary return shipping.
• Tier B (61 days to 12 months): Free repair service and replacement parts at an authorized service center; customer covers one-way shipping ($35 flat fee).
• Exclusions: Damage caused by unapproved water filters or failure to descale monthly is not covered.

--------------------------------------------------
[Document 2: Email]
To: support@baristapro.com
From: kenji.sato@morningbrewcafe.com
Date: November 18
Subject: Model BP-900 Pressure Gauge Issue (Order #88412)

Hello Support Team,
We took delivery of our Model BP-900 espresso machine on October 5 for our café in Portland. Everything worked well during the first month, and we followed the monthly descaling instructions using official BaristaPro filters. However, yesterday morning the steam pressure gauge stopped functioning completely.

Because our café relies heavily on espresso drinks during the morning rush, waiting two weeks for a repair center turnaround would hurt our business. Under your policy, we would like to request a replacement unit right away. Please send us the prepaid shipping label so we can return the defective machine.`,
      stem: "Why does Mr. Sato mention using official BaristaPro filters and descaling the machine?",
      options: [
        "To request a discount on his next filter subscription",
        "To show that the defect is not excluded from warranty coverage",
        "To complain that the cleaning instructions were confusing",
        "To ask for a refund on the descaling solution"
      ],
      answer: 1,
      translation: "題目：為什麼佐藤先生要特別提到他使用官方濾芯並按月除垢？",
      optionExplanations: [
        "(A) 信中未要求濾芯折扣。",
        "(B) 正解！對照第 1 篇的 Exclusions（除外條款：使用非認證濾芯或未每月除垢造成的損壞不在保固內），佐藤先生主動說明自己皆遵守規範，證明此故障不屬於保固除外範圍！",
        "(C) 他表示第一個月運作良好且依指示操作，未抱怨說明書難懂。",
        "(D) 未要求退還除垢劑費用。"
      ]
    }
  ],

  vocab: [
    { word: "accommodate", phonetic: "/əˈkɑːmədeɪt/", pos: "v.", theme: "差旅與飯店", meaning: "容納；提供住宿；配合（需求）", collocations: "accommodate up to 200 guests / accommodate special requests", example: "The renovated ballroom can accommodate up to 300 attendees.", exampleZh: "翻新後的宴會廳最多可容納 300 名與會者。" },
    { word: "complimentary", phonetic: "/ˌkɑːmplɪˈmentri/", pos: "adj.", theme: "差旅與飯店", meaning: "免費招待的；讚賞的", collocations: "complimentary shuttle service / complimentary breakfast", example: "All hotel guests receive complimentary high-speed Wi-Fi.", exampleZh: "所有飯店房客皆享有免費高速無線網路。" },
    { word: "itinerary", phonetic: "/aɪˈtɪnəreri/", pos: "n.", theme: "差旅與飯店", meaning: "行程表、旅行路線", collocations: "final travel itinerary / revise the itinerary", example: "Your flight details are listed on the attached itinerary.", exampleZh: "您的航班資訊已列在隨附的行程表上。" },
    { word: "postpone", phonetic: "/poʊˈspoʊn/", pos: "v.", theme: "差旅與飯店", meaning: "延期、推遲（= put off / delay）", collocations: "postpone the seminar until Friday", example: "Due to severe weather, the outdoor concert was postponed.", exampleZh: "由於天候惡劣，戶外音樂會已延期。" },
    { word: "adjacent", phonetic: "/əˈdʒeɪsnt/", pos: "adj.", theme: "差旅與飯店", meaning: "毗鄰的、緊鄰的", collocations: "adjacent to the convention center", example: "Visitor parking is located in the lot adjacent to Building B.", exampleZh: "訪客停車位位於緊鄰 B 棟的停車場。" },
    { word: "tentative", phonetic: "/ˈtentətɪv/", pos: "adj.", theme: "人事與行政", meaning: "暫定的、初步的", collocations: "tentative schedule / tentative agreement", example: "We have set a tentative launch date for mid-October.", exampleZh: "我們已將暫定上線日期設在十月中旬。" },
    { word: "mandatory", phonetic: "/ˈmændətɔːri/", pos: "adj.", theme: "人事與行政", meaning: "強制性的、必備的", collocations: "mandatory safety orientation", example: "Wearing protective eyewear is mandatory inside the laboratory.", exampleZh: "在實驗室內佩戴護目鏡是強制規定。" },
    { word: "eligible", phonetic: "/ˈelɪdʒəbl/", pos: "adj.", theme: "人事與行政", meaning: "有資格的、符合條件的", collocations: "be eligible for promotion / tuition reimbursement", example: "Part-time interns are not eligible for paid annual leave.", exampleZh: "兼職實習生不符合支薪特休資格。" },
    { word: "confidential", phonetic: "/ˌkɑːnfɪˈdenʃl/", pos: "adj.", theme: "人事與行政", meaning: "機密的、保密的", collocations: "strictly confidential documents", example: "Salary records must be kept strictly confidential.", exampleZh: "薪資紀錄必須嚴格保密。" },
    { word: "promoted", phonetic: "/prəˈmoʊtɪd/", pos: "v./adj.", theme: "人事與行政", meaning: "晉升（be promoted to）；促銷", collocations: "be promoted to regional manager", example: "Ms. Cho was promoted to vice president of operations.", exampleZh: "趙女士被晉升為營運副總裁。" },
    { word: "reimburse", phonetic: "/ˌriːɪmˈbɜːrs/", pos: "v.", theme: "財務與會計", meaning: "報銷、償還（代墊費用）", collocations: "reimburse employees for travel expenses", example: "Keep all original receipts so accounting can reimburse you.", exampleZh: "請保留所有收據正本以便會計部門為您報銷。" },
    { word: "budget", phonetic: "/ˈbʌdʒɪt/", pos: "n./v.", theme: "財務與會計", meaning: "預算；編列預算", collocations: "approve the annual budget / within budget", example: "The renovation project was completed on time and under budget.", exampleZh: "整修專案準時完成且低於預算。" },
    { word: "revenue", phonetic: "/ˈrevənjuː/", pos: "n.", theme: "財務與會計", meaning: "營收、財政收入", collocations: "quarterly revenue growth / generate revenue", example: "Online subscriptions account for 60% of our total revenue.", exampleZh: "線上訂閱占我們總營收的 60%。" },
    { word: "fluctuate", phonetic: "/ˈflʌktʃueɪt/", pos: "v.", theme: "財務與會計", meaning: "波動、起伏不定", collocations: "currency exchange rates fluctuate", example: "Raw material costs tend to fluctuate seasonally.", exampleZh: "原物料成本往往隨季節波動。" },
    { word: "propose", phonetic: "/prəˈpoʊz/", pos: "v.", theme: "行銷與業務", meaning: "提議、提出（計畫或預算）", collocations: "the proposed merger / propose a strategy", example: "The marketing director proposed expanding into Southeast Asia.", exampleZh: "行銷總監提議拓展東南亞市場。" },
    { word: "implement", phonetic: "/ˈɪmplɪment/", pos: "v.", theme: "行銷與業務", meaning: "實施、貫徹執行", collocations: "implement a new policy / software", example: "New quality standards will be implemented next quarter.", exampleZh: "新的品質標準將於下一季實施。" },
    { word: "negotiate", phonetic: "/nɪˈɡoʊʃieɪt/", pos: "v.", theme: "行銷與業務", meaning: "談判、協商議價", collocations: "negotiate favorable contract terms", example: "Our procurement team negotiated a 12% bulk discount.", exampleZh: "我們的採購團隊協商談到了 88 折的大宗採購優惠。" },
    { word: "merchandise", phonetic: "/ˈmɜːrtʃəndaɪz/", pos: "n.", theme: "採購與製造", meaning: "商品、貨品（不可數名詞）", collocations: "display seasonal merchandise / defective merchandise", example: "Unopened merchandise may be returned within 14 days.", exampleZh: "未拆封的商品可於 14 天內退貨。" },
    { word: "defective", phonetic: "/dɪˈfektɪv/", pos: "adj.", theme: "採購與製造", meaning: "有瑕疵的、故障損壞的", collocations: "replace a defective component", example: "Any defective units will be replaced free of charge.", exampleZh: "任何有瑕疵的機台都將免費更換。" },
    { word: "warranty", phonetic: "/ˈwɔːrənti/", pos: "n.", theme: "採購與製造", meaning: "保固書、保固期", collocations: "under warranty / 12-month limited warranty", example: "Repairs are free as long as your laptop is still under warranty.", exampleZh: "只要您的筆電仍在保固期內，維修皆為免費。" },
    { word: "expedite", phonetic: "/ˈekspədaɪt/", pos: "v.", theme: "採購與製造", meaning: "加速處理、促成（出貨或審批）", collocations: "expedite international shipping", example: "We paid an express fee to expedite customs clearance.", exampleZh: "我們支付了急件費以加速報關流程。" },
    { word: "inspect", phonetic: "/ɪnˈspekt/", pos: "v.", theme: "採購與製造", meaning: "檢查、檢驗、視察", collocations: "inspect the facility / final quality inspection", example: "Technicians inspect every turbine before shipment.", exampleZh: "技師在出貨前會檢驗每一台渦輪機。" }
  ],

  // Fallback offline relational AI generator templates (dynamically bound to user's actual wrong question/concept if no API key yet!)
  offlineAdaptiveTemplates: {
    "prep-by-until": {
      part: "part5",
      level: "780",
      conceptIds: ["prep-by-until", "vocab-hr-operations"],
      vocabRefs: ["eligible"],
      stem: "Candidates wishing to be considered for the management trainee program must upload their portfolios _______ midnight on October 31.",
      options: ["until", "by", "during", "for"],
      answer: 1,
      translation: "有意申請儲備幹部計畫的應徵者，必須在 10 月 31 日午夜「之前」上傳作品集。",
      optionExplanations: [
        "(A) until 用於持續動作（如網站開放到午夜），但主詞是應徵者「上傳（upload）」單次完成動作，不可用 until。",
        "(B) 正解！upload 為單次截止動作，搭配 by + 截止時間點 midnight on October 31。",
        "(C) during 後接活動期間名詞。",
        "(D) for 後接時間長度。"
      ]
    },
    "conj-despite-although": {
      part: "part5",
      level: "780",
      conceptIds: ["conj-despite-although", "vocab-supply-retail"],
      vocabRefs: ["expedite"],
      stem: "_______ the warehouse staff worked overtime to expedite packing, severe port congestion delayed the overseas shipment.",
      options: ["Despite", "In spite of", "Even though", "Due to"],
      answer: 2,
      translation: "「儘管」倉庫人員加班加速打包，嚴重的港口壅塞仍延誤了海外出貨。",
      optionExplanations: [
        "(A) Despite 為介系詞，後不可接完整子句（the warehouse staff worked...）。",
        "(B) In spite of 同為介系詞，後接名詞片語。",
        "(C) 正解！空格後有主詞 the warehouse staff 與動詞 worked，為完整子句，故選從屬連接詞 Even though（= Although）。",
        "(D) Due to 為介系詞片語且表因果而非轉折讓步。"
      ]
    },
    "subjunctive-mandative": {
      part: "part5",
      level: "900",
      conceptIds: ["subjunctive-mandative", "vocab-finance-budget"],
      vocabRefs: ["reimburse", "budget"],
      stem: "Corporate accounting guidelines require that every department head _______ expenditures exceeding $2,000 in advance.",
      options: ["approves", "approved", "approve", "approving"],
      answer: 2,
      translation: "企業會計準則規定，每位部門主管對於超過 2,000 美元的支出都必須事先核准。",
      optionExplanations: [
        "(A) 陷阱！不可因 every department head 為單數就加 -s。",
        "(B) 時態與假設語氣規則不符。",
        "(C) 正解！require that + S + (should) + 原形動詞 approve，測試你是否真正掌握省略 should 的要求假設語氣！",
        "(D) 分詞不可單獨作 that 子句動詞。"
      ]
    },
    "default": {
      part: "part5",
      level: "780",
      conceptIds: ["pos-word-family", "vocab-finance-budget"],
      vocabRefs: ["budget", "propose"],
      stem: "The chief financial officer found Ms. Takeda's cost-reduction proposal highly _______ and approved a pilot trial.",
      options: ["persuade", "persuasion", "persuasive", "persuasively"],
      answer: 2,
      translation: "財務長認為武田女士的降低成本提案極具「說服力」，並核准了試行計畫。",
      optionExplanations: [
        "(A) persuade 為原形動詞。",
        "(B) persuasion 為名詞，但此處為 find + 受詞(proposal) + 受詞補語(Adj)，且前有副詞 highly 修飾形容詞。",
        "(C) 正解！find + O + OC 結構中，用形容詞 persuasive（具說服力的）說明 proposal 的特質，並受副詞 highly 修飾。",
        "(D) persuasively 為副詞，不能當受詞 proposal 的補語。"
      ]
    }
  }
};
