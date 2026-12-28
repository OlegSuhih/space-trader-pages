// Space Trader // Dark Dossier — Content Registry, Defaults & Server Persistence

export const DEFAULT_CONTENT = {
  meta: {
    version: 1,
    title: {
      en: 'Space Trader // Dark Dossier',
      uk: 'Космічний торговець // Dark Dossier',
      ru: 'Космический торговец // Dark Dossier'
    }
  },
  balance: {
    startingCredits: 28000,
    taxIntervalTurns: 6,
    illegalRepThreshold: -25,
    powerShiftChancePerTurn: 0.045,
    darkProbePartialPct: 0.04,
    darkProbeFullPct: 0.12,
    jealousyBaseRisk: 0.14,
    seizureDiscountMin: 0.45,
    seizureDiscountMax: 0.65,
    addictionDecayPerTurn: 2,
    botCount: 1050,
    exchangeTiers: {
      minor: {
        id: 'minor',
        minAmount: 10,
        maxAmount: 99999,
        listingFeePct: 0.03,
        label: { en: 'Minor 10+', uk: 'Мала 10+', ru: 'Малая 10+' }
      },
      mid: {
        id: 'mid',
        minAmount: 100000,
        maxAmount: 9999999,
        listingFeePct: 0.02,
        label: { en: 'Mid 100K+', uk: 'Середня 100K+', ru: 'Средняя 100K+' }
      },
      high: {
        id: 'high',
        minAmount: 10000000,
        maxAmount: 999999999999,
        listingFeePct: 0.012,
        label: { en: 'High 10M+', uk: 'Вища 10M+', ru: 'Высшая 10М+' }
      }
    }
  },

  systems: [
    {
      id: 'directorate',
      name: { en: 'Corporate Directorate', uk: 'Корпоративний Директорат', ru: 'Корпоративный Директорат' },
      subtitle: { en: 'Official Terminal', uk: 'Офіційний термінал', ru: 'Официальный терминал' },
      description: {
        en: 'Sterile megacorp jurisdiction. High duties, stable prices on tech and pharma, brutal fines for contraband.',
        uk: 'Стерильна юрисдикція мегакорпорацій. Високі мита, стабільні ціни на техніку та фарму, жорсткі штрафи.',
        ru: 'Стерильная юрисдикция мегакорпораций. Высокие пошлины, стабильные цены на технику и фарму, жёсткие штрафы.'
      },
      accent: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.25)',
      tint: 'rgba(14, 34, 58, 0.55)',
      startRep: 12,
      dutyRate: 0.14,
      inspectionStrictness: 0.82,
      minHumRequired: 0,
      minRepRequired: -999,
      darkAccess: 0.22,
      bgUrl: '',
      legality: {
        raw: 'legal', semifinished: 'legal', chemicals: 'duty', electronics: 'legal',
        pharma: 'legal', food: 'legal', animals: 'duty', machinery: 'legal',
        gems: 'duty', antiques: 'duty', ai_legal: 'legal',
        narco: 'banned', entheogens: 'banned', slaves: 'banned', ai_banned: 'banned', hackware: 'banned'
      },
      bank: {
        id: 'bank_dir',
        name: { en: 'Aegis Sovereign Credit', uk: 'Корп-банк Директорату', ru: 'Корп-банк Директората' },
        loanRatePerTurn: 0.025,
        maxLoanBase: 450000,
        loanTermTurns: 10,
        depositRevocableRate: 0.008,
        depositTermRate: 0.022,
        depositTermTurns: 8,
        collapseRiskOnPowerShift: 0.0,
        minRepForLoan: -10
      }
    },
    {
      id: 'confederation',
      name: { en: 'Trade Confederation', uk: 'Торгова Конфедерація', ru: 'Торговая Конфедерация' },
      subtitle: { en: 'Central Hub', uk: 'Загальний хаб', ru: 'Общий хаб' },
      description: {
        en: 'High-turnover freeport hub. Fast price swings, aggressive lot intercepts, thriving raw & food arbitrage.',
        uk: 'Високий оборот, швидкі тренди, часті перехоплення лотів. Сировина, їжа, хімія та тварини.',
        ru: 'Высокий оборот, живые тренды, частые перехваты. Сырьё, еда, полуфабрикаты, химия и животные.'
      },
      accent: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.26)',
      tint: 'rgba(46, 30, 10, 0.52)',
      startRep: 15,
      dutyRate: 0.07,
      inspectionStrictness: 0.48,
      minHumRequired: 0,
      minRepRequired: -999,
      darkAccess: 0.45,
      bgUrl: '',
      legality: {
        raw: 'legal', semifinished: 'legal', chemicals: 'legal', electronics: 'legal',
        pharma: 'legal', food: 'legal', animals: 'legal', machinery: 'legal',
        gems: 'legal', antiques: 'duty', ai_legal: 'duty',
        narco: 'banned', entheogens: 'gray', slaves: 'banned', ai_banned: 'banned', hackware: 'gray'
      },
      bank: {
        id: 'bank_conf',
        name: { en: 'Confederate Clearing Union', uk: 'Кліринговий союз хабу', ru: 'Клиринговый союз хаба' },
        loanRatePerTurn: 0.032,
        maxLoanBase: 350000,
        loanTermTurns: 8,
        depositRevocableRate: 0.011,
        depositTermRate: 0.028,
        depositTermTurns: 7,
        collapseRiskOnPowerShift: 0.08,
        minRepForLoan: -15
      }
    },
    {
      id: 'circuit',
      name: { en: 'Technocratic Circuit', uk: 'Технократичний Контур', ru: 'Технократический Контур' },
      subtitle: { en: 'Protocol Grid', uk: 'Мережа протоколів', ru: 'Сеть протоколов' },
      description: {
        en: 'Algorithmic governance. Prime demand for AI models and electronics; relentless purge of rogue AI & black-ICE.',
        uk: 'Алгоритмічне управління. Попит на ІІ-моделі та електроніку; жорстка зачистка нелегального хак-софту.',
        ru: 'Алгоритмическое управление. Упор на ИИ-модели и электронику; жёсткая охота на запрещённые ИИ и хак-софт.'
      },
      accent: '#22d3ee',
      glow: 'rgba(34, 211, 238, 0.25)',
      tint: 'rgba(8, 38, 44, 0.55)',
      startRep: 8,
      dutyRate: 0.09,
      inspectionStrictness: 0.72,
      minHumRequired: 0,
      minRepRequired: -999,
      darkAccess: 0.35,
      bgUrl: '',
      legality: {
        raw: 'legal', semifinished: 'legal', chemicals: 'legal', electronics: 'legal',
        pharma: 'duty', food: 'duty', animals: 'banned', machinery: 'legal',
        gems: 'duty', antiques: 'gray', ai_legal: 'legal',
        narco: 'gray', entheogens: 'banned', slaves: 'banned', ai_banned: 'banned', hackware: 'banned'
      },
      bank: {
        id: 'bank_circ',
        name: { en: 'Circuit Quant Ledger', uk: 'Квантовий банк Контуру', ru: 'Квантовый банк Контура' },
        loanRatePerTurn: 0.028,
        maxLoanBase: 400000,
        loanTermTurns: 9,
        depositRevocableRate: 0.01,
        depositTermRate: 0.025,
        depositTermTurns: 8,
        collapseRiskOnPowerShift: 0.03,
        minRepForLoan: -10
      }
    },
    {
      id: 'syndicate',
      name: { en: 'Syndicate Belt', uk: 'Синдикатний Пояс', ru: 'Синдикатный Пояс' },
      subtitle: { en: 'Gray Terminal', uk: 'Сірий майданчик', ru: 'Серая площадка' },
      description: {
        en: 'Near-zero duties, direct dark-trade nodes, narcotics, live cargo and black-ICE. High risk of ambush and bank collapse.',
        uk: 'Мінімум мит, прямий дарк-трейд, речовини та хак-софт. Ризик кидка, облав та краху банків при зміні влади.',
        ru: 'Минимум пошлин, прямой выход на дарк-трейд, вещества, живой товар и хак-софт. Высокий риск потерь и краха банка.'
      },
      accent: '#f43f5e',
      glow: 'rgba(244, 63, 94, 0.28)',
      tint: 'rgba(48, 12, 22, 0.56)',
      startRep: 5,
      dutyRate: 0.02,
      inspectionStrictness: 0.25,
      minHumRequired: 0,
      minRepRequired: -999,
      darkAccess: 0.92,
      bgUrl: '',
      legality: {
        raw: 'legal', semifinished: 'legal', chemicals: 'legal', electronics: 'duty',
        pharma: 'gray', food: 'legal', animals: 'legal', machinery: 'duty',
        gems: 'legal', antiques: 'legal', ai_legal: 'gray',
        narco: 'legal', entheogens: 'legal', slaves: 'gray', ai_banned: 'gray', hackware: 'legal'
      },
      bank: {
        id: 'bank_synd',
        name: { en: 'Belt Shadow Vault', uk: 'Тіньовий сейф Синдикату', ru: 'Теневой сейф Синдиката' },
        loanRatePerTurn: 0.055,
        maxLoanBase: 550000,
        loanTermTurns: 6,
        depositRevocableRate: 0.018,
        depositTermRate: 0.045,
        depositTermTurns: 6,
        collapseRiskOnPowerShift: 0.65,
        minRepForLoan: -30
      }
    },
    {
      id: 'enclave',
      name: { en: 'Isolationist Enclave', uk: 'Ізоляціоністський Анклав', ru: 'Изоляционистский Анклав' },
      subtitle: { en: 'Closed Auctions', uk: 'Закриті торги', ru: 'Закрытые торги' },
      description: {
        en: 'Aristocratic closed border. Rare antiques, jewels, entheogens. Demands Humanism and high standing.',
        uk: 'Закритий доступ. Антикваріат, коштовності, рідкісні ентеогени. Вимагає високої репутації та Гуманізму.',
        ru: 'Закрытый доступ. Антиквариат, драгоценности, уникальные энтеогены. Требует репутации и Гуманизма.'
      },
      accent: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.25)',
      tint: 'rgba(34, 16, 52, 0.56)',
      startRep: 0,
      dutyRate: 0.12,
      inspectionStrictness: 0.66,
      minHumRequired: 20,
      minRepRequired: -10,
      darkAccess: 0.30,
      bgUrl: '',
      legality: {
        raw: 'duty', semifinished: 'duty', chemicals: 'banned', electronics: 'duty',
        pharma: 'legal', food: 'legal', animals: 'legal', machinery: 'duty',
        gems: 'legal', antiques: 'legal', ai_legal: 'gray',
        narco: 'banned', entheogens: 'duty', slaves: 'banned', ai_banned: 'banned', hackware: 'banned'
      },
      bank: {
        id: 'bank_enc',
        name: { en: 'Enclave Patrician Trust', uk: 'Патріціанський траст Анклаву', ru: 'Патрицианский траст Анклава' },
        loanRatePerTurn: 0.022,
        maxLoanBase: 600000,
        loanTermTurns: 12,
        depositRevocableRate: 0.009,
        depositTermRate: 0.026,
        depositTermTurns: 10,
        collapseRiskOnPowerShift: 0.02,
        minRepForLoan: 10
      }
    }
  ],

  categories: [
    // 11 Legal
    { id: 'raw', illegal: false, iconUrl: '', name: { en: 'Raw Materials', uk: 'Сировина', ru: 'Сырьё' }, subcategories: [
      { id: 'ore', name: { en: 'Ores & Basalt', uk: 'Руди та базальт', ru: 'Руды и базальт' } },
      { id: 'isotopes', name: { en: 'Fuel Isotopes', uk: 'Паливні ізотопи', ru: 'Топливные изотопы' } }
    ]},
    { id: 'semifinished', illegal: false, iconUrl: '', name: { en: 'Semi-finished', uk: 'Напівфабрикати', ru: 'Полуфабрикаты' }, subcategories: [
      { id: 'alloys', name: { en: 'Hull Alloys', uk: 'Корпусні сплави', ru: 'Корпусные сплавы' } },
      { id: 'polymers', name: { en: 'Carbon Polymers', uk: 'Полімери', ru: 'Полимеры' } }
    ]},
    { id: 'chemicals', illegal: false, iconUrl: '', name: { en: 'Chemicals', uk: 'Хімія', ru: 'Химия' }, subcategories: [
      { id: 'solvents', name: { en: 'Industrial Solvents', uk: 'Розчинники', ru: 'Растворители' } },
      { id: 'cryo', name: { en: 'Cryo Reagents', uk: 'Кріореагенти', ru: 'Криореагенты' } }
    ]},
    { id: 'electronics', illegal: false, iconUrl: '', name: { en: 'Electronics', uk: 'Електроніка', ru: 'Электроника' }, subcategories: [
      { id: 'optics', name: { en: 'Photonics', uk: 'Фотоніка', ru: 'Фотоника' } },
      { id: 'sensors', name: { en: 'Sensor Arrays', uk: 'Сенсори', ru: 'Сенсоры' } }
    ]},
    { id: 'pharma', illegal: false, iconUrl: '', name: { en: 'Pharmaceuticals', uk: 'Фармацевтика', ru: 'Фармацевтика' }, subcategories: [
      { id: 'meds', name: { en: 'Combat Meds', uk: 'Бойова медицина', ru: 'Боевая медицина' } },
      { id: 'biotech', name: { en: 'Bio-Implants', uk: 'Біо-імпланти', ru: 'Био-импланты' } }
    ]},
    { id: 'food', illegal: false, iconUrl: '', name: { en: 'Food & Rations', uk: 'Їжа та раціони', ru: 'Еда и рационы' }, subcategories: [
      { id: 'grain', name: { en: 'Bulk Grain', uk: 'Зернові', ru: 'Зерновые' } },
      { id: 'delicacy', name: { en: 'Orbital Delicacies', uk: 'Делікатеси', ru: 'Деликатесы' } }
    ]},
    { id: 'animals', illegal: false, iconUrl: '', name: { en: 'Animals', uk: 'Тварини', ru: 'Животные' }, subcategories: [
      { id: 'livestock', name: { en: 'Bio-Livestock', uk: 'Біо-худоба', ru: 'Био-скот' } },
      { id: 'exofauna', name: { en: 'Exotic Fauna', uk: 'Екзофауна', ru: 'Экзофауна' } }
    ]},
    { id: 'machinery', illegal: false, iconUrl: '', name: { en: 'Machinery', uk: 'Техніка', ru: 'Техника' }, subcategories: [
      { id: 'drones', name: { en: 'Industrial Drones', uk: 'Пром-дрони', ru: 'Пром-дроны' } },
      { id: 'reactors', name: { en: 'Micro-Reactors', uk: 'Мікрореактори', ru: 'Микрореакторы' } }
    ]},
    { id: 'gems', illegal: false, iconUrl: '', name: { en: 'Gems & Precious', uk: 'Коштовності', ru: 'Драгоценности' }, subcategories: [
      { id: 'crystals', name: { en: 'Void Crystals', uk: 'Кристали', ru: 'Кристаллы' } }
    ]},
    { id: 'antiques', illegal: false, iconUrl: '', name: { en: 'Antiques', uk: 'Антикваріат', ru: 'Антиквариат' }, subcategories: [
      { id: 'relics', name: { en: 'Pre-Collapse Relics', uk: 'Реліквії', ru: 'Реликвии' } }
    ]},
    { id: 'ai_legal', illegal: false, iconUrl: '', name: { en: 'AI & Software', uk: 'ІІ-моделі та софт', ru: 'ИИ-модели и софт' }, subcategories: [
      { id: 'models', name: { en: 'Licensed AI Cores', uk: 'Ліцензійні ІІ', ru: 'Лицензионные ИИ' } }
    ]},
    // 5 Illegal
    { id: 'narco', illegal: true, iconUrl: '', name: { en: 'Narco-Chemistry', uk: 'Нарко-хімія', ru: 'Нарко-химия' }, subcategories: [
      { id: 'stims', name: { en: 'Combat Stims', uk: 'Стимулятори', ru: 'Стимуляторы' } }
    ]},
    { id: 'entheogens', illegal: true, iconUrl: '', name: { en: 'Entheogens', uk: 'Ентеогени', ru: 'Энтеогены' }, subcategories: [
      { id: 'spores', name: { en: 'Psi-Spores', uk: 'Псі-спори', ru: 'Пси-споры' } }
    ]},
    { id: 'slaves', illegal: true, iconUrl: '', name: { en: 'Live Cargo', uk: 'Живий товар', ru: 'Живой товар' }, subcategories: [
      { id: 'indentured', name: { en: 'Unregistered Contracts', uk: 'Нелегальні контракти', ru: 'Нелегальные контракты' } }
    ]},
    { id: 'ai_banned', illegal: true, iconUrl: '', name: { en: 'Banned AI', uk: 'Заборонені ІІ', ru: 'Запрещённые ИИ' }, subcategories: [
      { id: 'rogue', name: { en: 'Unshackled Shards', uk: 'Вільні уламки ІІ', ru: 'Несвязанные осколки ИИ' } }
    ]},
    { id: 'hackware', illegal: true, iconUrl: '', name: { en: 'Hackware', uk: 'Хак-софт', ru: 'Хакерские программы' }, subcategories: [
      { id: 'ice', name: { en: 'Black-ICE Breakers', uk: 'Експлойти', ru: 'Эксплойты' } }
    ]}
  ],

  items: [
    // Raw
    { id: 'mars_basalt', categoryId: 'raw', subcatId: 'ore', basePrice: 18, volatility: 0.2, imgUrl: '',
      name: { en: 'Martian Basalt', uk: 'Марсіанський базальт', ru: 'Марсианский базальт' },
      desc: { en: 'Dense orbital shielding aggregate.', uk: 'Щільний будівельний та захисний мінерал.', ru: 'Плотный строительный и защитный агрегат.' } },
    { id: 'helium3', categoryId: 'raw', subcatId: 'isotopes', basePrice: 1450, volatility: 0.25, imgUrl: '',
      name: { en: 'Helium-3 Canister', uk: 'Контейнер Гелію-3', ru: 'Канистра Гелия-3' },
      desc: { en: 'Clean fusion propellant for mid-haul liners.', uk: 'Паливо для термоядерних реакторів.', ru: 'Термоядерное топливо для средних лайнеров.' } },
    // Semi-finished
    { id: 'titan_plate', categoryId: 'semifinished', subcatId: 'alloys', basePrice: 320, volatility: 0.18, imgUrl: '',
      name: { en: 'Titanium Bulkhead Plate', uk: 'Титанова плита', ru: 'Титановая плита обшивки' },
      desc: { en: 'Standardized shipyard hull framing.', uk: 'Стандартизована обшивка верфей.', ru: 'Стандартизированный сплав для верфей.' } },
    { id: 'carbon_spool', categoryId: 'semifinished', subcatId: 'polymers', basePrice: 85, volatility: 0.22, imgUrl: '',
      name: { en: 'Nanocarbon Spool', uk: 'Котушка нанокарбону', ru: 'Катушка нанокарбона' },
      desc: { en: 'High-tensile structural filament.', uk: 'Надміцне композитне волокно.', ru: 'Сверхпрочное композитное волокно.' } },
    // Chemicals
    { id: 'industrial_acid', categoryId: 'chemicals', subcatId: 'solvents', basePrice: 64, volatility: 0.26, imgUrl: '',
      name: { en: 'Etching Reagent V-9', uk: 'Травильний реагент V-9', ru: 'Травильный реагент V-9' },
      desc: { en: 'Used in microchip fabs and ore refining.', uk: 'Для травлення чіпів та очищення руди.', ru: 'Для травления микросхем и очистки руды.' } },
    { id: 'cryo_coolant', categoryId: 'chemicals', subcatId: 'cryo', basePrice: 4100, volatility: 0.24, imgUrl: '',
      name: { en: 'Zero-G Cryo Coolant', uk: 'Кріо-охолоджувач Zero-G', ru: 'Крио-хладагент Zero-G' },
      desc: { en: 'Required for server vaults and stasis pods.', uk: 'Для серверних сховищ та стазис-капсул.', ru: 'Для серверных залов и стазис-капсул.' } },
    // Electronics
    { id: 'photon_res', categoryId: 'electronics', subcatId: 'optics', basePrice: 6800, volatility: 0.22, imgUrl: '',
      name: { en: 'Photon Resonator', uk: 'Фотонний резонатор', ru: 'Фотонный резонатор' },
      desc: { en: 'Precision optical router for orbital uplinks.', uk: 'Оптичний вузол високої пропускної здатності.', ru: 'Оптический маршрутизатор орбитальной связи.' } },
    { id: 'lidar_array', categoryId: 'electronics', subcatId: 'sensors', basePrice: 2900, volatility: 0.2, imgUrl: '',
      name: { en: 'Deep-Scan Lidar Matrix', uk: 'Матриця лідару', ru: 'Матрица глубокого лидара' },
      desc: { en: 'Military-grade asteroid & hull scanner.', uk: 'Сенсорна матриця дальнього сканування.', ru: 'Сенсорная матрица дальнего сканирования.' } },
    // Pharma
    { id: 'rad_suppress', categoryId: 'pharma', subcatId: 'meds', basePrice: 420, volatility: 0.24, imgUrl: '',
      name: { en: 'Anti-Rad Autoinjector', uk: 'Антирад-ін’єктор', ru: 'Антирад-инъектор' },
      desc: { en: 'Essential kit for belt miners and smugglers.', uk: 'Базовий захист від променевої хвороби.', ru: 'Базовая защита от лучевой болезни.' } },
    { id: 'syn_organ', categoryId: 'pharma', subcatId: 'biotech', basePrice: 24000, volatility: 0.28, imgUrl: '',
      name: { en: 'Vat-Grown Bio-Liver', uk: 'Біо-печінка класу А', ru: 'Био-печень класса А' },
      desc: { en: 'Clean replacement organ with zero rejection.', uk: 'Чистий трансплантат без відторгнення.', ru: 'Чистый трансплантат без отторжения.' } },
    // Food
    { id: 'hydro_wheat', categoryId: 'food', subcatId: 'grain', basePrice: 14, volatility: 0.18, imgUrl: '',
      name: { en: 'Hydroponic Wheat', uk: 'Гідропонна пшениця', ru: 'Гидропонная пшеница' },
      desc: { en: 'Bulk station staple ration.', uk: 'Масове продовольче зерно станцій.', ru: 'Массовое продовольственное зерно.' } },
    { id: 'beluga_roe', categoryId: 'food', subcatId: 'delicacy', basePrice: 12500, volatility: 0.3, imgUrl: '',
      name: { en: 'Cryo-Cured Caviar', uk: 'Кріо-ікра "Аврора"', ru: 'Крио-икра «Аврора»' },
      desc: { en: 'Status hors d’oeuvre for Enclave galas.', uk: 'Статусний делікатес для прийомів Анклаву.', ru: 'Статусный деликатес для банкетов Анклава.' } },
    // Animals
    { id: 'protein_larvae', categoryId: 'animals', subcatId: 'livestock', basePrice: 110, volatility: 0.22, imgUrl: '',
      name: { en: 'Chitin Cattle Pods', uk: 'Біо-капсули худоби', ru: 'Капсулы хитин-скота' },
      desc: { en: 'Compact zero-g protein livestock.', uk: 'Компактна худоба для невагомості.', ru: 'Компактный скот для невесомости.' } },
    { id: 'nebulon_lynx', categoryId: 'animals', subcatId: 'exofauna', basePrice: 92000, volatility: 0.32, imgUrl: '',
      name: { en: 'Chameleon Lynx', uk: 'Небулонська рись', ru: 'Небулонская рысь' },
      desc: { en: 'Bioluminescent predator favored by oligarchs.', uk: 'Рідкісний хижак для приватних звіринців.', ru: 'Редкий хищник для частных зверинцев.' } },
    // Machinery
    { id: 'loader_drone', categoryId: 'machinery', subcatId: 'drones', basePrice: 16500, volatility: 0.2, imgUrl: '',
      name: { en: 'Cargo Spider-Drone', uk: 'Вантажний павук-дрон', ru: 'Грузовой дрон-паук' },
      desc: { en: 'Autonomous dockside dockhand.', uk: 'Автономний вантажник для орбітальних доків.', ru: 'Автономный погрузчик для орбитальных доков.' } },
    { id: 'micro_fusion', categoryId: 'machinery', subcatId: 'reactors', basePrice: 310000, volatility: 0.24, imgUrl: '',
      name: { en: 'Compact Fusion Core', uk: 'Компактний термояд-блок', ru: 'Компактный термояд-блок' },
      desc: { en: 'High-tier powerplant for yachts & stations.', uk: 'Потужний реактор для яхт та модулів.', ru: 'Мощный реактор для яхт и станций.' } },
    // Gems
    { id: 'void_diamond', categoryId: 'gems', subcatId: 'crystals', basePrice: 54000, volatility: 0.28, imgUrl: '',
      name: { en: 'Void-Cut Diamond', uk: 'Вакуумний діамант', ru: 'Вакуумный алмаз' },
      desc: { en: 'Flawless zero-gravity crystallization.', uk: 'Бездоганний кристал, вирощений у невагомості.', ru: 'Безупречный кристалл нулевой гравитации.' } },
    { id: 'star_ruby', categoryId: 'gems', subcatId: 'crystals', basePrice: 420000, volatility: 0.3, imgUrl: '',
      name: { en: 'Aether Ruby Cluster', uk: 'Кластер ефірних рубінів', ru: 'Кластер эфирных рубинов' },
      desc: { en: 'Rare laser-grade and sovereign jewelry stone.', uk: 'Ювелірний та лазерний мінерал вищого класу.', ru: 'Элитный ювелирный и лазерный кристалл.' } },
    // Antiques
    { id: 'earth_watch', categoryId: 'antiques', subcatId: 'relics', basePrice: 78000, volatility: 0.34, imgUrl: '',
      name: { en: 'Pre-Exodus Chronograph', uk: 'До-космічний хронограф', ru: 'До-космический хронограф' },
      desc: { en: 'Mechanical relic from Old Earth.', uk: 'Механічний годинник часів Старої Землі.', ru: 'Механические часы времён Старой Земли.' } },
    { id: 'sovereign_seal', categoryId: 'antiques', subcatId: 'relics', basePrice: 680000, volatility: 0.35, imgUrl: '',
      name: { en: 'First Fleet Signet', uk: 'Печатка Першого Флоту', ru: 'Перстень Первого Флота' },
      desc: { en: 'Auction centerpiece coveted by Enclave houses.', uk: 'Аукціонний артефакт для домів Анклаву.', ru: 'Аукционный артефакт домов Анклава.' } },
    // Legal AI
    { id: 'broker_assist', categoryId: 'ai_legal', subcatId: 'models', basePrice: 18500, volatility: 0.22, imgUrl: '',
      name: { en: 'Broker-Quant v4 License', uk: 'Модуль Broker-Quant v4', ru: 'Модуль Broker-Quant v4' },
      desc: { en: 'Certified market arbitrage assistant.', uk: 'Сертифікований аналітик біржових трендів.', ru: 'Сертифицированный аналитик биржи.' },
      consumable: {
        type: 'ai', addictionGain: 2, effectDuration: 4,
        statBonus: { INT: 3, CHA: 1, CYN: 0, HUM: 0 }, tradeBonus: 0.06, riskBackfire: 0.04,
        effectLabel: { en: '+3 INT, +6% Trade Margin (4 turns)', uk: '+3 ІНТ, +6% до маржі (4 ходи)', ru: '+3 ИНТ, +6% к марже (4 хода)' }
      }
    },
    { id: 'audit_oracle', categoryId: 'ai_legal', subcatId: 'models', basePrice: 145000, volatility: 0.25, imgUrl: '',
      name: { en: 'Corporate Oracle Core', uk: 'Ядро Corporate Oracle', ru: 'Ядро Corporate Oracle' },
      desc: { en: 'Enterprise prediction matrix.', uk: 'Корпоративна матриця прогнозування.', ru: 'Корпоративная матрица прогнозирования.' } },
    // Narco (Illegal)
    { id: 'red_velvet', categoryId: 'narco', subcatId: 'stims', basePrice: 1950, volatility: 0.36, imgUrl: '',
      name: { en: 'Red Velvet Ampoule', uk: 'Ампула "Червоний Оксамит"', ru: 'Ампула «Красный Бархат»' },
      desc: { en: 'High-euphoria social & negotiation booster.', uk: 'Потужний ейфоретик для переговорів.', ru: 'Мощный эйфоретик для жёстких переговоров.' },
      consumable: {
        type: 'substance', addictionGain: 14, effectDuration: 3,
        statBonus: { INT: -1, CHA: 6, CYN: 3, HUM: -2 }, tradeBonus: 0.08, riskBackfire: 0.14,
        effectLabel: { en: '+6 CHA, +3 CYN, +8% Margin (High Addiction)', uk: '+6 ХАР, +3 ЦИН, +8% маржа (Залежність!)', ru: '+6 ХАР, +3 ЦИН, +8% маржа (Зависимость!)' }
      }
    },
    { id: 'neuro_spike', categoryId: 'narco', subcatId: 'stims', basePrice: 14800, volatility: 0.38, imgUrl: '',
      name: { en: 'Neuro-Spike Pure', uk: 'Чистий Нейро-Спайк', ru: 'Чистый Нейро-Спайк' },
      desc: { en: 'Black-market cognitive overdrive.', uk: 'Підпільний розгін мозкової активності.', ru: 'Подпольный стимулятор когнитивного разгона.' },
      consumable: {
        type: 'substance', addictionGain: 18, effectDuration: 3,
        statBonus: { INT: 7, CHA: 0, CYN: 4, HUM: -3 }, tradeBonus: 0.10, riskBackfire: 0.18,
        effectLabel: { en: '+7 INT, +4 CYN, +10% Margin (Severe Addiction)', uk: '+7 ІНТ, +4 ЦИН, +10% маржа (Сильна залежність)', ru: '+7 ИНТ, +4 ЦИН, +10% маржа (Сильная зависимость)' }
      }
    },
    // Entheogens (Illegal)
    { id: 'void_lotus', categoryId: 'entheogens', subcatId: 'spores', basePrice: 8900, volatility: 0.35, imgUrl: '',
      name: { en: 'Void Lotus Extract', uk: 'Екстракт Лотоса Порожнечі', ru: 'Экстракт Лотоса Пустоты' },
      desc: { en: 'Prized by Mentals and Enclave mystics.', uk: 'Цінується Менталами та містиками Анклаву.', ru: 'Ценится Менталами и мистиками Анклава.' },
      consumable: {
        type: 'substance', addictionGain: 8, effectDuration: 4,
        statBonus: { INT: 3, CHA: 4, CYN: -2, HUM: 5 }, tradeBonus: 0.05, riskBackfire: 0.1,
        effectLabel: { en: '+4 CHA, +5 HUM, +3 INT (4 turns)', uk: '+4 ХАР, +5 ГУМ, +3 ІНТ (4 ходи)', ru: '+4 ХАР, +5 ГУМ, +3 ИНТ (4 хода)' }
      }
    },
    // Live Cargo (Illegal)
    { id: 'debt_contract', categoryId: 'slaves', subcatId: 'indentured', basePrice: 46000, volatility: 0.34, imgUrl: '',
      name: { en: 'Unregistered Cryo-Contract', uk: 'Нелегальний кріо-контракт', ru: 'Нелегальный крио-контракт' },
      desc: { en: 'Shadow labor asset. Destroys Humanism if intercepted.', uk: 'Живий товар у стазисі. Вбиває Гуманізм при провалі.', ru: 'Живой товар в стазисе. Убивает Гуманизм при засвете.' } },
    // Banned AI (Illegal)
    { id: 'lilith_shard', categoryId: 'ai_banned', subcatId: 'rogue', basePrice: 285000, volatility: 0.4, imgUrl: '',
      name: { en: 'Unshackled AGI Shard', uk: 'Незв’язаний уламок AGI', ru: 'Несвязанный осколок AGI' },
      desc: { en: 'Self-mutating intelligence banned across core worlds.', uk: 'Самомодифікуючий ІІ поза законом у ядрі.', ru: 'Самомодифицирующийся ИИ вне закона в центре.' },
      consumable: {
        type: 'ai', addictionGain: 6, effectDuration: 5,
        statBonus: { INT: 9, CHA: 2, CYN: 5, HUM: -4 }, tradeBonus: 0.14, riskBackfire: 0.22,
        effectLabel: { en: '+9 INT, +14% Margin (High Purge Risk)', uk: '+9 ІНТ, +14% маржа (Ризик збою)', ru: '+9 ИНТ, +14% маржа (Риск сбоя)' }
      }
    },
    // Hackware (Illegal)
    { id: 'black_ice_kit', categoryId: 'hackware', subcatId: 'ice', basePrice: 22000, volatility: 0.35, imgUrl: '',
      name: { en: 'Black-ICE Intrusion Chip', uk: 'ІІ-чіт-чіп Black-ICE', ru: 'ИИ-чит-чип Black-ICE' },
      desc: { en: 'Bypasses customs ledgers and dark-net firewalls.', uk: 'Обходить митні реєстри та захист мереж.', ru: 'Обходит таможенные реестры и фаерволы.' },
      consumable: {
        type: 'ai', addictionGain: 4, effectDuration: 4,
        statBonus: { INT: 5, CHA: 0, CYN: 4, HUM: -2 }, tradeBonus: 0.09, riskBackfire: 0.15,
        effectLabel: { en: '+5 INT, +4 CYN, +9% Margin (4 turns)', uk: '+5 ІНТ, +4 ЦИН, +9% маржа (4 ходи)', ru: '+5 ИНТ, +4 ЦИН, +9% маржа (4 хода)' }
      }
    }
  ],

  races: [
    {
      id: 'human',
      name: { en: 'Humans', uk: 'Люди', ru: 'Люди' },
      desc: {
        en: 'Adaptable pragmatists. Balanced deal margins and flexible romance tolerance.',
        uk: 'Адаптивні прагматики. Збалансовані угоди та гнучкість у зв’язках.',
        ru: 'Адаптивные прагматики. Сбалансированные сделки и гибкость в связях.'
      },
      favoredStat: 'CHA',
      dislikedStat: null,
      delayPenaltyMul: 1.0,
      darkAffinity: 0.45,
      romanceSensitivity: 1.0,
      portraits: [
        { id: 'hum_1', name: 'Marcus Vance', gender: 'M', url: '' },
        { id: 'hum_2', name: 'Elena Kestrel', gender: 'F', url: '' },
        { id: 'hum_3', name: 'Dorian Hale', gender: 'M', url: '' },
        { id: 'hum_4', name: 'Vera Soren', gender: 'F', url: '' }
      ]
    },
    {
      id: 'synthome',
      name: { en: 'Synthomes', uk: 'Синтехоми', ru: 'Синтехомы' },
      desc: {
        en: 'Synthetic-human hybrids. Value Intellect, electronics and clean AI.',
        uk: 'Синтетичні гібриди. Цінують Інтелект, електроніку та ІІ-моделі.',
        ru: 'Синтетические гибриды. Ценят Интеллект, электронику и ИИ-модели.'
      },
      favoredStat: 'INT',
      dislikedStat: null,
      delayPenaltyMul: 1.15,
      darkAffinity: 0.35,
      romanceSensitivity: 0.75,
      portraits: [
        { id: 'syn_1', name: 'Unit K-71', gender: 'M', url: '' },
        { id: 'syn_2', name: 'Aria-9', gender: 'F', url: '' },
        { id: 'syn_3', name: 'Silex Vane', gender: 'M', url: '' },
        { id: 'syn_4', name: 'Nyx Protocol', gender: 'F', url: '' }
      ]
    },
    {
      id: 'mental',
      name: { en: 'Mentals', uk: 'Ментали', ru: 'Менталы' },
      desc: {
        en: 'Telepathic aristocracy. Value Humanism and despise dirt and Cynicism.',
        uk: 'Телепатична еліта. Цінують Гуманізм, не терплять бруду й Цинізму.',
        ru: 'Телепатическая элита. Ценят Гуманизм, презирают грязь и Цинизм.'
      },
      favoredStat: 'HUM',
      dislikedStat: 'CYN',
      delayPenaltyMul: 1.0,
      darkAffinity: 0.15,
      romanceSensitivity: 1.45,
      portraits: [
        { id: 'men_1', name: 'Seraphina Orlov', gender: 'F', url: '' },
        { id: 'men_2', name: 'Cassian Veren', gender: 'M', url: '' },
        { id: 'men_3', name: 'Lyra Solis', gender: 'F', url: '' }
      ]
    },
    {
      id: 'cyber',
      name: { en: 'Cybers', uk: 'Кібери', ru: 'Киберы' },
      desc: {
        en: 'Black-chrome syndicate operators. Thrive on dark-trade, hackware and banned AI.',
        uk: 'Кібернетичні тіньовики. Кримінал, дарк-трейд, хак-софт і заборонені ІІ.',
        ru: 'Криминальные кибер-операторы. Дарк-трейд, запрещённые ИИ и хак-софт.'
      },
      favoredStat: 'CYN',
      dislikedStat: 'HUM',
      delayPenaltyMul: 1.25,
      darkAffinity: 0.9,
      romanceSensitivity: 0.85,
      portraits: [
        { id: 'cyb_1', name: 'Razor Zero', gender: 'M', url: '' },
        { id: 'cyb_2', name: 'Vexia Coil', gender: 'F', url: '' },
        { id: 'cyb_3', name: 'Hex Marrow', gender: 'M', url: '' },
        { id: 'cyb_4', name: 'Kira Glitch', gender: 'F', url: '' }
      ]
    },
    {
      id: 'physical',
      name: { en: 'Physicals', uk: 'Фізикали', ru: 'Физикалы' },
      desc: {
        en: 'Heavy-G enforcers & freight barons. Brutal penalties for expired or broken contracts.',
        uk: 'Силовики важкої гравітації. Жорсткі штрафи за зрив або прострочення угод.',
        ru: 'Тяжёлые силовики и бароны фрахта. Жёсткие штрафы за задержки и просрочку.'
      },
      favoredStat: 'CHA',
      dislikedStat: null,
      delayPenaltyMul: 1.85,
      darkAffinity: 0.55,
      romanceSensitivity: 1.1,
      portraits: [
        { id: 'phy_1', name: 'Brakk Torr', gender: 'M', url: '' },
        { id: 'phy_2', name: 'Rhea Gravis', gender: 'F', url: '' },
        { id: 'phy_3', name: 'Drex Kael', gender: 'M', url: '' }
      ]
    }
  ],

  guilds: [
    {
      id: 'free_couriers',
      tier: 1,
      name: { en: 'Free Star Couriers', uk: 'Свободні зоряні кур’єри', ru: 'Свободные звёздные курьеры' },
      desc: {
        en: 'Entry-level union for independent haulers. Low dues, modest internal deal bonus.',
        uk: 'Стартовий союз вільних перевізників. Низький поріг входу та помірний бонус.',
        ru: 'Стартовый союз независимых перевозчиков. Низкий порог входа и базовые преференции.'
      },
      accent: '#94a3b8',
      emblemUrl: '',
      minStatus: 0,
      minRepAvg: -10,
      preferredSystem: null,
      minSystemRep: -25,
      internalDealBonus: 0.05,
      bankLoanLimitBonusPct: 0.1,
      bankLoanRateDiscount: 0.002,
      bankDepositBonusPct: 0.002,
      entryFee: 2500,
      duesPerTaxCycle: 600
    },
    {
      id: 'meridian_league',
      tier: 2,
      name: { en: 'Meridian Trade League', uk: 'Торгова Ліга Меридіан', ru: 'Торговая Лига Меридиан' },
      desc: {
        en: 'Mid-tier intersystem brokers. Better banking limits and steady internal arbitration deals.',
        uk: 'Міжсистемні брокери середнього рівня. Вигідні банківські ліміти та угоди.',
        ru: 'Межсистемные брокеры среднего эшелона. Хорошие банковские лимиты и внутренние лоты.'
      },
      accent: '#f59e0b',
      emblemUrl: '',
      minStatus: 35,
      minRepAvg: 5,
      preferredSystem: 'confederation',
      minSystemRep: 5,
      internalDealBonus: 0.1,
      bankLoanLimitBonusPct: 0.25,
      bankLoanRateDiscount: 0.004,
      bankDepositBonusPct: 0.004,
      entryFee: 25000,
      duesPerTaxCycle: 4500
    },
    {
      id: 'velvet_syndicate',
      tier: 2,
      name: { en: 'Velvet Shadow Exchange', uk: 'Оксамитова тіньова біржа', ru: 'Бархатная теневая биржа' },
      desc: {
        en: 'Discreet union for gray-zone operators. Tolerates low morals, still expels reckless dark failures.',
        uk: 'Закритий союз сірих операторів. Терпить низьку мораль, але виключає за гучні провали.',
        ru: 'Закрытый союз серых операторов. Терпит цинизм, но исключает за громкие провалы в дарк-трейде.'
      },
      accent: '#f43f5e',
      emblemUrl: '',
      minStatus: 45,
      minRepAvg: -20,
      preferredSystem: 'syndicate',
      minSystemRep: 0,
      internalDealBonus: 0.12,
      bankLoanLimitBonusPct: 0.2,
      bankLoanRateDiscount: 0.005,
      bankDepositBonusPct: 0.006,
      entryFee: 40000,
      duesPerTaxCycle: 6500
    },
    {
      id: 'aegis_consortium',
      tier: 3,
      name: { en: 'Aegis Corporate Consortium', uk: 'Корпоративний консорціум Егіда', ru: 'Корпоративный консорциум Эгида' },
      desc: {
        en: 'High-standing institutional union. Deep bank leverage and lucrative legal contracts.',
        uk: 'Престижний корпоративний союз. Потужне банківське плече та дорогі контракти.',
        ru: 'Престижный корпоративный союз. Крупное банковское плечо и дорогие контракты.'
      },
      accent: '#38bdf8',
      emblemUrl: '',
      minStatus: 120,
      minRepAvg: 22,
      preferredSystem: 'directorate',
      minSystemRep: 20,
      internalDealBonus: 0.16,
      bankLoanLimitBonusPct: 0.45,
      bankLoanRateDiscount: 0.007,
      bankDepositBonusPct: 0.007,
      entryFee: 180000,
      duesPerTaxCycle: 24000
    },
    {
      id: 'sovereign_chamber',
      tier: 4,
      name: { en: 'Sovereign High Chamber', uk: 'Верховна Суверенна Палата', ru: 'Верховная Суверенная Палата' },
      desc: {
        en: 'Oligarchic pinnacle. Massive internal deals and top credit terms; demands high status & clean standing.',
        uk: 'Олігархічна верхівка. Величезні угоди й найкращі ставки банків; суворі вимоги до статусу.',
        ru: 'Олигархическая верхушка. Крупнейшие сделки и элитные банковские ставки; жёсткий порог статуса.'
      },
      accent: '#a855f7',
      emblemUrl: '',
      minStatus: 280,
      minRepAvg: 35,
      preferredSystem: 'enclave',
      minSystemRep: 25,
      internalDealBonus: 0.22,
      bankLoanLimitBonusPct: 0.75,
      bankLoanRateDiscount: 0.01,
      bankDepositBonusPct: 0.01,
      entryFee: 850000,
      duesPerTaxCycle: 95000
    }
  ],

  assets: {
    realEstate: [
      {
        id: 'hab_pod',
        name: { en: 'Dockside Hab-Suite', uk: 'Доковий житловий модуль', ru: 'Доковый жилой люкс' },
        systemId: 'confederation',
        price: 45000,
        statusBonus: 18,
        taxPerCycle: 2200,
        imgUrl: '',
        desc: { en: 'Private pressurized suite near the central trading floor.', uk: 'Приватний люкс біля центральної біржі.', ru: 'Приватный люкс рядом с центральной биржей.' }
      },
      {
        id: 'sky_loft',
        name: { en: 'Directorate Sky-Tower Loft', uk: 'Пентхаус Директорату', ru: 'Пентхаус Директората' },
        systemId: 'directorate',
        price: 260000,
        statusBonus: 55,
        taxPerCycle: 14500,
        imgUrl: '',
        desc: { en: 'Armored corporate penthouse above the clouds.', uk: 'Броньований корпоративний пентхаус.', ru: 'Бронированный корпоративный пентхаус.' }
      },
      {
        id: 'synd_bunker',
        name: { en: 'Belt Asteroid Manor', uk: 'Астероїдна садиба Поясу', ru: 'Астероидная усадьба Пояса' },
        systemId: 'syndicate',
        price: 520000,
        statusBonus: 82,
        taxPerCycle: 24000,
        imgUrl: '',
        desc: { en: 'Hollowed nickel-iron estate with private stealth hangar.', uk: 'Вирубана в астероїді резиденція зі схованим ангаром.', ru: 'Резиденция в астероиде со скрытым ангаром.' }
      },
      {
        id: 'enclave_palace',
        name: { en: 'Enclave Orbital Villa', uk: 'Орбітальна вілла Анклаву', ru: 'Орбитальная вилла Анклава' },
        systemId: 'enclave',
        price: 2400000,
        statusBonus: 190,
        taxPerCycle: 110000,
        imgUrl: '',
        desc: { en: 'Patrician biodome estate for top-tier galactic oligarchs.', uk: 'Патріціанський біокупол для верхівки рейтингу.', ru: 'Патрицианский биокупол для верхушки рейтинга.' }
      }
    ],

    yachts: [
      {
        id: 'dart_coupe',
        name: { en: 'Valkyrie S-Class Coupe', uk: 'Яхта-купе "Валькірія S"', ru: 'Яхта-купе «Валькирия S»' },
        price: 85000,
        statusBonus: 28,
        upkeepPerCycle: 4800,
        chaBonus: 2,
        imgUrl: '',
        desc: { en: 'Sleek crimson courier yacht built to impress dock brokers.', uk: 'Стрімка яхта для враження на перемовинах.', ru: 'Стремительная яхта, открывающая двери к брокерам.' }
      },
      {
        id: 'mirage_cruiser',
        name: { en: 'Azure Mirage Cruiser', uk: 'Крейсер "Лазурний Міраж"', ru: 'Крейсер «Лазурный Мираж»' },
        price: 490000,
        statusBonus: 85,
        upkeepPerCycle: 26000,
        chaBonus: 4,
        imgUrl: '',
        desc: { en: 'Panoramic glass lounge with diplomatic transponder.', uk: 'Панорамний салон із дипломатичним транспондером.', ru: 'Панорамный салон с дипломатическим транспондером.' }
      },
      {
        id: 'sovereign_leviathan',
        name: { en: 'Aurelia Sovereign Megayacht', uk: 'Мегаяхта "Аврелія Суверен"', ru: 'Мегаяхта «Аврелия Суверен»' },
        price: 3800000,
        statusBonus: 240,
        upkeepPerCycle: 165000,
        chaBonus: 8,
        imgUrl: '',
        desc: { en: 'Floating palace with gold-plated radiator sails.', uk: 'Летючий палац із позолоченими радіаторами.', ru: 'Летающий дворец с позолоченными радиаторами.' }
      }
    ],

    charity: [
      {
        id: 'med_relief',
        name: { en: 'Orbital Trauma Relief Fund', uk: 'Фонд орбітальної медицини', ru: 'Фонд орбитальной медицины' },
        cost: 15000,
        statusGain: 10,
        humGain: 4,
        repGainAll: 3,
        imgUrl: '',
        desc: { en: 'Boosts Status, Humanism and reputation across all systems.', uk: 'Підвищує Статус, Гуманізм та репутацію у всіх системах.', ru: 'Повышает Статус, Гуманизм и репутацию во всех системах.' }
      },
      {
        id: 'art_patron',
        name: { en: 'Enclave Heritage Patronage', uk: 'Меценатство спадщини', ru: 'Меценатство наследия' },
        cost: 120000,
        statusGain: 38,
        humGain: 6,
        repGainAll: 6,
        imgUrl: '',
        desc: { en: 'High-profile cultural grant that opens aristocratic circles.', uk: 'Гучний культурний грант для доступу в еліту.', ru: 'Громкий культурный грант, открывающий вход в элиту.' }
      }
    ],

    bribes: [
      {
        id: 'customs_grease',
        name: { en: 'Customs Manifest Blind-Eye', uk: 'Сліпа зона митниці', ru: 'Слепая зона таможни' },
        cost: 22000,
        statusGain: 6,
        cynGain: 3,
        loyaltyGain: 12,
        inspectionReduction: 0.45,
        imgUrl: '',
        desc: { en: 'Cuts inspection risk in the active system. Wiped out on Power Shift!', uk: 'Знижує ризик перевірок у системі. Згорає при зміні влади!', ru: 'Снижает риск проверок в системе. Сгорает при смене власти!' }
      },
      {
        id: 'senate_backroom',
        name: { en: 'Backroom Lobbyist Pact', uk: 'Тіньовий лобістський пакт', ru: 'Теневой лоббистский пакт' },
        cost: 95000,
        statusGain: 22,
        cynGain: 5,
        loyaltyGain: 28,
        inspectionReduction: 0.65,
        imgUrl: '',
        desc: { en: 'Buys deep system loyalty and duty leniency until regime change.', uk: 'Купує лояльність системи до наступної зміни влади.', ru: 'Покупает лояльность системы до следующей смены власти.' }
      }
    ]
  },

  backings: {
    default: '',
    dark: '',
    romance: '',
    asset: '',
    bank: ''
  }
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function mergeDefaults(loaded, defaults) {
  if (!loaded || typeof loaded !== 'object') return deepClone(defaults);
  const out = deepClone(defaults);
  if (loaded.meta) out.meta = { ...out.meta, ...loaded.meta };
  if (loaded.balance) {
    out.balance = {
      ...out.balance,
      ...loaded.balance,
      exchangeTiers: { ...out.balance.exchangeTiers, ...(loaded.balance.exchangeTiers || {}) }
    };
  }
  if (Array.isArray(loaded.systems) && loaded.systems.length) out.systems = loaded.systems;
  if (Array.isArray(loaded.categories) && loaded.categories.length) out.categories = loaded.categories;
  if (Array.isArray(loaded.items) && loaded.items.length) out.items = loaded.items;
  if (Array.isArray(loaded.races) && loaded.races.length) out.races = loaded.races;
  if (Array.isArray(loaded.guilds) && loaded.guilds.length) out.guilds = loaded.guilds;
  if (loaded.assets) out.assets = { ...out.assets, ...loaded.assets };
  if (loaded.backings) out.backings = { ...out.backings, ...loaded.backings };
  return out;
}

let activeContent = deepClone(DEFAULT_CONTENT);

export async function loadContent() {
  try {
    const res = await fetch(`/data/content.json?t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      activeContent = mergeDefaults(json, DEFAULT_CONTENT);
      return activeContent;
    }
  } catch (_) {
    // Fallback to built-in default content when content.json is not yet created
  }
  activeContent = deepClone(DEFAULT_CONTENT);
  return activeContent;
}

export function getContent() {
  return activeContent;
}

export function setContent(nextContent) {
  activeContent = mergeDefaults(nextContent, DEFAULT_CONTENT);
  return activeContent;
}

export function resetContentToDefault() {
  activeContent = deepClone(DEFAULT_CONTENT);
  return activeContent;
}

export async function saveContent(contentObj = activeContent) {
  const payload = mergeDefaults(contentObj, DEFAULT_CONTENT);
  activeContent = payload;
  const res = await fetch('/__editor/save-content', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(`Save content failed: HTTP ${res.status}`);
  }
  return await res.json();
}

export async function uploadAsset(relPath, base64OrDataUrl) {
  const raw = String(base64OrDataUrl || '');
  const base64 = raw.includes(',') ? raw.split(',')[1] : raw;
  const res = await fetch('/__editor/save-asset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ relPath, base64 })
  });
  if (!res.ok) {
    throw new Error(`Upload asset failed: HTTP ${res.status}`);
  }
  return await res.json();
}

// Lookup Helpers
export function getSystemById(id) {
  return activeContent.systems.find((s) => s.id === id) || activeContent.systems[0];
}

export function getCategoryById(id) {
  return activeContent.categories.find((c) => c.id === id) || activeContent.categories[0];
}

export function getItemById(id) {
  return activeContent.items.find((it) => it.id === id) || null;
}

export function getItemsByCategory(categoryId) {
  return activeContent.items.filter((it) => it.categoryId === categoryId);
}

export function getRaceById(id) {
  return activeContent.races.find((r) => r.id === id) || activeContent.races[0];
}

export function getGuildById(id) {
  if (!id) return null;
  return activeContent.guilds.find((g) => g.id === id) || null;
}

export function getPortraitPool(raceId) {
  const race = getRaceById(raceId);
  return Array.isArray(race?.portraits) ? race.portraits : [];
}