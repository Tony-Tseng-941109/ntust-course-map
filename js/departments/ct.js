/*
 * 營建工程系
 * 來源：課程地圖（20261218）/台科大營建工程系_課程地圖.jpg（114 學年度起適用）
 *
 * - 畢業總學分 134（其他系為 133）。
 * - 圖上合併的課拆成兩門：微積分 4＋4、物理 3＋3、物理實習 1＋1。
 * - 「土壤力學試驗」圖上二年級（甲班）、三年級（乙班）各列一次，是同一門課分班開，只算一門 1 學分，
 *   這樣必修合計剛好 70 學分。
 * - 「營建工程職涯發展與工程倫理」（0 學分）三、四年級各列一次，視為兩學期都要修。
 * - 圖上的領域標記（＊材料、＊大地、＊結構、＊管理）和學程顏色（韌性結構、坡地防災、智慧管理與施工、
 *   適地永續工程）放在課程的 note，顯示在方塊上。
 * - 專業選修：「環境工程」二、三年級重複列出，只留二年級；「營建工程校外實習」三、四年級重複，只留一個，
 *   學分依實習時數不同（圖上四年級標「!」），實際學分不同時請改用「＋ 新增專業選修課程」。
 * - 專業選修不檢查課碼。格式說明見 ee.js 開頭；note：顯示在課程方塊上的補充說明。
 */
window.DEPARTMENTS.ct = {
  id: "ct",
  name: "營建工程系",
  short: "營建系",
  college: "工程學院",
  basis: "營建工程系課程地圖（114 學年度起適用）",
  totalCredits: 134,

  required: {
    credits: 70,
    note: "全部必修；＊材料、＊大地、＊結構、＊管理為領域標記",
    years: [
      { year: 1, items: [
        { id: "ct_chemlab", name: "化學實習", credits: 1, sem: "一" },
        { id: "ct_calc1", name: "微積分(上)", credits: 4, sem: "一上" },
        { id: "ct_calc2", name: "微積分(下)", credits: 4, sem: "一下" },
        { id: "ct_phys1", name: "物理(上)", credits: 3, sem: "一上" },
        { id: "ct_phys2", name: "物理(下)", credits: 3, sem: "一下" },
        { id: "ct_physlab1", name: "物理實習(上)", credits: 1, sem: "一上" },
        { id: "ct_physlab2", name: "物理實習(下)", credits: 1, sem: "一下" },
        { id: "ct_chem", name: "化學", credits: 3, sem: "一" },
        { id: "ct_premath", name: "初階數學", credits: 0, sem: "一" },
        { id: "ct_concept", name: "營建工程概念設計", credits: 3, sem: "一", note: "營建素養" },
        { id: "ct_statics", name: "工程靜力學", credits: 3, sem: "一", note: "營建素養" },
        { id: "ct_basicdesign", name: "營建工程初階設計與實作", credits: 3, sem: "一", note: "營建素養" },
        { id: "ct_mechmat", name: "材料力學", credits: 3, sem: "一", note: "營建素養・＊結構" },
      ]},
      { year: 2, items: [
        { id: "ct_engmath1", name: "工程數學(一)", credits: 3, sem: "二" },
        { id: "ct_material", name: "工程材料", credits: 3, sem: "二", note: "＊材料" },
        { id: "ct_prog", name: "C/VB程式與應用", credits: 3, sem: "二" },
        { id: "ct_concreteqc", name: "混凝土品質控制", credits: 3, sem: "二", note: "＊材料" },
        { id: "ct_concretetest", name: "混凝土試驗", credits: 1, sem: "二" },
        { id: "ct_soiltest", name: "土壤力學試驗", credits: 1, sem: "二", note: "二年級甲班或三年級乙班" },
        { id: "ct_soil", name: "土壤力學", credits: 3, sem: "二", note: "坡地防災・＊大地" },
        { id: "ct_struct", name: "結構學", credits: 3, sem: "二", note: "韌性結構・＊結構" },
        { id: "ct_rc", name: "鋼筋混凝土設計", credits: 3, sem: "二", note: "韌性結構・＊結構" },
      ]},
      { year: 3, items: [
        { id: "ct_career1", name: "營建工程職涯發展與工程倫理(三年級)", credits: 0, sem: "三" },
        { id: "ct_foundation", name: "基礎工程", credits: 3, sem: "三", note: "坡地防災・＊大地" },
        { id: "ct_steel", name: "鋼結構設計", credits: 3, sem: "三", note: "韌性結構・＊結構" },
        { id: "ct_mgmt", name: "工程管理", credits: 3, sem: "三", note: "智慧管理與施工・＊管理" },
        { id: "ct_planning", name: "工程規劃與控制", credits: 3, sem: "三", note: "智慧管理與施工・＊管理" },
      ]},
      { year: 4, items: [
        { id: "ct_capstone", name: "營建工程整合設計實務", credits: 3, sem: "四" },
        { id: "ct_career2", name: "營建工程職涯發展與工程倫理(四年級)", credits: 0, sem: "四" },
      ]},
    ],
    groups: [],
  },

  elective: {
    credits: 24,
    codePrefixes: [],
    note: "課程地圖列出的建議課；營建工程校外實習依實習時數學分不同，請另行確認。方塊上的韌性結構、坡地防災、智慧管理與施工、適地永續工程為學程分類",
    years: [
      { year: 1, items: [
        { id: "cte_drawing", name: "工程圖學", credits: 3, sem: "一" },
        { id: "cte_dynamics", name: "工程動力學", credits: 3, sem: "一" },
        { id: "cte_mechmatcalc", name: "材料力學演算", credits: 1, sem: "一" },
      ]},
      { year: 2, items: [
        { id: "cte_engmath2", name: "工程數學(二)", credits: 3, sem: "二" },
        { id: "cte_advmech", name: "中等材料力學", credits: 3, sem: "二" },
        { id: "cte_advmechcalc", name: "中等材料力學演算", credits: 1, sem: "二" },
        { id: "cte_env", name: "環境工程", credits: 3, sem: "二", note: "適地永續工程" },
        { id: "cte_survey", name: "測量學", credits: 3, sem: "二" },
        { id: "cte_surveylab", name: "測量實習", credits: 1, sem: "二" },
        { id: "cte_design", name: "工程設計", credits: 3, sem: "二", note: "適地永續工程" },
        { id: "cte_structcalc", name: "結構學演算", credits: 1, sem: "二" },
      ]},
      { year: 3, items: [
        { id: "cte_stats", name: "工程統計", credits: 3, sem: "三" },
        { id: "cte_structsys", name: "結構系統", credits: 3, sem: "三" },
        { id: "cte_econ", name: "工程經濟", credits: 3, sem: "三", note: "智慧管理與施工" },
        { id: "cte_hydraulic", name: "水利工程", credits: 3, sem: "三", note: "適地永續工程" },
        { id: "cte_transport", name: "運輸工程", credits: 3, sem: "三", note: "適地永續工程" },
        { id: "cte_geology", name: "工程地質", credits: 3, sem: "三", note: "坡地防災" },
        { id: "cte_fluid", name: "流體力學", credits: 3, sem: "三" },
        { id: "cte_hydrology", name: "水文學", credits: 3, sem: "三" },
        { id: "cte_ecology", name: "應用生態學", credits: 3, sem: "三" },
        { id: "cte_value", name: "價值工程", credits: 3, sem: "三" },
        { id: "cte_structdyn", name: "結構動力學", credits: 3, sem: "三" },
        { id: "cte_advsoil", name: "中等土壤力學", credits: 3, sem: "三", note: "坡地防災" },
        { id: "cte_building", name: "房屋結構設計", credits: 3, sem: "三", note: "韌性結構" },
        { id: "cte_bridgeconcept", name: "橋梁概念設計", credits: 3, sem: "三" },
        { id: "cte_bridgepractice", name: "橋梁工程實務", credits: 3, sem: "三" },
        { id: "cte_finance", name: "工程財務管理", credits: 3, sem: "三" },
        { id: "cte_estimate", name: "施工估價實務", credits: 3, sem: "三", note: "智慧管理與施工" },
        { id: "cte_project1", name: "實務專題(上)", credits: 3, sem: "三" },
        { id: "cte_construction1", name: "土木施工學(一)", credits: 3, sem: "三" },
        { id: "cte_hydrauliccalc", name: "水利工程演算", credits: 0.5, sem: "三" },
        { id: "cte_seismic", name: "地震工程概論", credits: 3, sem: "三", note: "韌性結構" },
        { id: "cte_soilconserve", name: "水土保持工程", credits: 3, sem: "三", note: "坡地防災" },
        { id: "cte_steelcalc", name: "鋼結構設計演算", credits: 0.5, sem: "三" },
        { id: "cte_bim", name: "BIM理論與實務", credits: 3, sem: "三", note: "智慧管理與施工" },
        { id: "cte_contract", name: "工程契約與法律", credits: 3, sem: "三" },
        { id: "cte_energy", name: "建築節能工程實作", credits: 3, sem: "三" },
        { id: "cte_slope", name: "山坡地工程實務", credits: 3, sem: "三", note: "坡地防災" },
        { id: "cte_wind", name: "風工程概論", credits: 3, sem: "三", note: "韌性結構" },
        { id: "cte_envcalc", name: "環境工程演算", credits: 0.5, sem: "三" },
        { id: "cte_pm", name: "專案管理實務", credits: 3, sem: "三" },
        { id: "cte_bimpractice", name: "BIM工程實務專論", credits: 3, sem: "三" },
        { id: "cte_intern", name: "營建工程校外實習", credits: 3, sem: "三、四", note: "學分依實習時數而定" },
        { id: "cte_prob", name: "或然率在工程上之應用", credits: 3, sem: "三" },
        { id: "cte_advrc", name: "高等鋼筋混凝土設計", credits: 3, sem: "三", note: "韌性結構" },
        { id: "cte_param", name: "參數化建築建模與結構分析", credits: 3, sem: "三", note: "韌性結構" },
        { id: "cte_highway", name: "公路工程與線形幾何設計", credits: 3, sem: "三" },
        { id: "cte_bimmep", name: "BIM於建築機水電工程上之應用", credits: 3, sem: "三" },
      ]},
      { year: 4, items: [
        { id: "cte_growth", name: "營建工程專業成長實習", credits: 3, sem: "四" },
        { id: "cte_matrix", name: "結構矩陣分析", credits: 3, sem: "四" },
        { id: "cte_ecoeng", name: "生態工法", credits: 3, sem: "四" },
        { id: "cte_equipment", name: "建築設備", credits: 3, sem: "四" },
        { id: "cte_construction", name: "土木施工學", credits: 3, sem: "四" },
      ]},
    ],
  },
};
