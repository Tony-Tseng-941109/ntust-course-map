/*
 * 114 學年度入學：修讀輔系各系應修科目表
 * 來源：114ass-sub.pdf
 *
 * 電機、電子、機械、建築四個輔系的內容和 113 學年度完全相同，直接沿用 113.js。
 * （113 → 114 只有企業管理系輔系有異動：新增必修「供應鏈管理」，最低學分 18 → 21。）
 */
window.MINORS = window.MINORS || {};
window.MINORS[114] = {
  source: "114 學年度本校學士班學生修讀輔系各系應修科目表",
  list: Object.assign({}, window.MINORS[113].list),
};
