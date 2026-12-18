/*
 * 台科大全校共同的畢業規則（各系都一樣）：國文、英文、英文能力檢測、通識、體育、社會實踐。
 * 來源：學生必修課程查詢頁（113 學年度入學）。
 */
window.NTUST_COMMON = {
  chineseReading: [ // 閱讀課程四選一（3 學分）
    { id: "zh_r1", name: "表達與文學閱讀", credits: 3, sem: "一" },
    { id: "zh_r2", name: "表達與經典閱讀", credits: 3, sem: "一" },
    { id: "zh_r3", name: "創意與文學閱讀", credits: 3, sem: "一" },
    { id: "zh_r4", name: "創意與經典閱讀", credits: 3, sem: "一" },
  ],
  chineseWriting: { id: "zh_w", name: "新生中文說寫專題", credits: 3, sem: "一" },
  chineseCredits: 6,
  englishTest: { id: "eng_test", name: "校定英文能力檢測", credits: 0, sem: "一上" },
  englishCredits: 12,
  genedCredits: 15,
  genedDimsNeeded: 4,
  genedDims: {
    A: "人文素養", B: "當代文明", C: "美感與人生探索",
    D: "社會與歷史文化", E: "群己與制度發展", F: "自然與生命科學", G: "自主學習",
  },
  genedCountedDims: ["A", "B", "C", "D", "E", "F"], // G 不算在「四個向度」內
  peTimes: 6,
  socialCredits: 1,

  // 科系選單的分組順序，科系規則檔的 college 要是其中之一
  colleges: ["工程學院", "電資學院", "管理學院", "設計學院", "人文社會學院", "學位學程"],

  // 使用者可自行新增課程的類別
  customCategories: {
    english: { label: "英文", hint: "語言中心英文課程" },
    gened: { label: "通識", hint: "課碼第三碼為 G 的課程，記得選向度" },
    social: { label: "社會實踐", hint: "通識中心社會實踐課程" },
    elective: { label: "專業選修", hint: "清單外的系上選修課程" },
    free: { label: "其他選修", hint: "外系、學程等，只算畢業總學分" },
  },
};

// 各系規則檔會把自己登記到這裡：window.DEPARTMENTS.ee = {...}
window.DEPARTMENTS = window.DEPARTMENTS || {};
