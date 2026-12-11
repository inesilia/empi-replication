/* =====================================================================
   Field Notes: the illustrated world (creative round 2, 8 Dec 2026)
   ---------------------------------------------------------------------
   Original drawings made for this project; no icon library. Each object
   is drawn in three layers:
     wash  : soft colour shapes, printed slightly off-register
             (offset down-right), like a coloured print under a pen drawing
     line  : the ink drawing, constant hairline at any size
     fine  : details (hatching, leaf marks, stitching), thinner
   Edit the path data below; tools/build_svgs.mjs regenerates the
   standalone .svg files in illustrations/svg/ from this one source.
   API (window.FG_ILL):
     FG_ILL.svg(id, {label, cls, washOff})  -> '<svg ...>' string
     FG_ILL.g(id, {x, y, s, cls})            -> '<g ...>' string for use
                                               inside a larger SVG
     FG_ILL.list()                           -> item ids
   No dependencies. Classic script, works from file://.
   ===================================================================== */
(function () {
  'use strict';

  var TONE = {
    sage: ['--fg-sage-100', '#DCE8D6'], sage2: ['--fg-sage-200', '#B4CDAA'], sage0: ['--fg-sage-50', '#EEF4EA'],
    sky: ['--fg-sky-100', '#D6E5ED'], sky2: ['--fg-sky-200', '#A9C7D7'], sky0: ['--fg-sky-50', '#EBF2F6'],
    sun: ['--fg-sun-100', '#F1DDA4'], sun2: ['--fg-sun-200', '#E5C46F'], sun0: ['--fg-sun-50', '#FAF0D2'],
    clay: ['--fg-clay-100', '#DEB5A0'], clay0: ['--fg-clay-50', '#F3E4DB'],
    mist: ['--fg-ink-100', '#E4E7E1'], paper: ['--fg-paper', '#F8F7F2']
  };
  var INK = ['--fg-ink-900', '#36433D'];

  /* ----------------------------------------------------------------
     The drawings. Coordinates: most objects in a 100 x 100 box with the
     ground at y = 90, so they stand on one shared horizon.
     ---------------------------------------------------------------- */
  var I = {};

  I.tree = { title: 'Tree', vb: [100, 100], group: 'land',
    wash: [['sage', 'M50 21C62 19 70 27 70 35C80 39 79 52 73 57C73 66 63 68 56 65C51 70 41 69 38 63C28 64 22 55 26 47C20 40 25 29 35 29C38 23 44 21 50 21Z']],
    line: ['M49 17C61 16 69 24 70 32C79 36 80 49 74 55C75 64 65 68 57 64C52 69 42 69 38 62C28 63 21 55 25 46C19 39 24 27 34 26C37 20 43 17 49 17Z',
      'M47 90C48 81 48 72 46 62', 'M53 90C52 82 52 73 55 63', 'M48 71L41 64', 'M52 75L59 67'],
    fine: ['M38 37q3-3 6 0', 'M55 31q3-3 6 0', 'M46 47q3-3 6 0', 'M61 48q3-3 6 0', 'M32 51q3-3 6 0', 'M30 90H71'] };

  I.pine = { title: 'Pine tree', vb: [100, 100], group: 'land',
    wash: [['sage2', 'M50 16L65 42H59L71 62H63L77 82H23L37 62H29L41 42H35Z']],
    line: ['M50 12L64.5 40L58.5 40.5L70.5 60L62.5 60.5L76.5 81H23.5L37.5 60.5L29.5 60L41.5 40.5L35.5 40Z', 'M47.5 81V90', 'M52.5 81V90'],
    fine: ['M54 29L58 37', 'M57 49L62 57', 'M60 67L66 76', 'M34 90H66'] };

  I.house = { title: 'House', vb: [100, 100], group: 'home',
    wash: [['sun', 'M15 53L50 25L85 53Z'], ['sky', 'M30 60h11v10H30zM60 60h11v10H60z'], ['sky0', 'M44 90V74q0-5 6-5t6 5v16z']],
    line: ['M13 54.5L50 22.5L87 54.5', 'M22 47V90', 'M78 47V90', 'M64 34.5V25.5H71V40.5',
      'M29 59h12v11H29z', 'M59 59h12v11H59z', 'M35 59v11', 'M65 59v11', 'M44 90V73.5q0-5 6-5t6 5V90'],
    fine: ['M30 45l3-2.4', 'M37 39l3-2.4', 'M62 39.6l3 2.4', 'M69 45.6l3 2.4', 'M53 80.5h.2', 'M8 90H92', 'M29 64.5h12', 'M59 64.5h12'] };

  I.townhouses = { title: 'Terraced houses', vb: [120, 100], group: 'home',
    wash: [['sun', 'M10 49L25 32L40 49Z'], ['sky', 'M40 36H44V30H48V24H66V30H70V36H74V90H40Z'], ['sun2', 'M73 55L80.5 43H101.5L109 55Z']],
    line: ['M12 90V47.5', 'M38 90V47.5', 'M9.5 49.5L25 31.5L40.5 49.5',
      'M40 90V36H44V30H48V24H66V30H70V36H74V90', 'M74 90V54', 'M108 90V54', 'M72 55.5L80 42.5H102L110 55.5',
      'M18 56h6v8h-6z', 'M18 70h6v8h-6z', 'M28 90V76h6v14',
      'M47 42h7v9h-7z', 'M60 42h7v9h-7z', 'M47 58h7v9h-7z', 'M60 58h7v9h-7z', 'M53 90V76.5q0-4 4-4t4 4V90',
      'M80 62h8v8h-8z', 'M93 78h7v12'],
    fine: ['M57 28v-2.5', 'M30 41l-2.6-2.6', 'M85 49h12', 'M4 90H116', 'M50.5 42v9', 'M63.5 42v9'] };

  I.townhall = { title: 'Town hall', vb: [100, 100], group: 'home',
    wash: [['sun', 'M39.5 36L50 25.5L60.5 36Z'], ['mist', 'M30 56H70V90H30Z']],
    line: ['M30 90V56H70V90', 'M42 56V36H58V56', 'M39.5 36.5L50 25.5L60.5 36.5', 'M50 25.5V18', 'M50 18.5l7 2.2-7 2.2',
      'M45 90V79q0-5 5-5t5 5v11', 'M34 62h6v9h-6z', 'M60 62h6v9h-6z', 'M26 56.5H74'],
    fine: ['M50 46.5m-4.5 0a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0', 'M50 46.5V43.5', 'M50 46.5l2 1.4', 'M18 90H82'] };

  I.car = { title: 'Car', vb: [100, 100], group: 'move',
    wash: [['sky', 'M24 81H16Q13 81 13 78V75Q13 70 19 69L33 67L42 58Q45 55 50 55H66Q71 55 74 59L80 67L85 68Q89 69 89 74V78Q89 81 86 81H24Z']],
    line: ['M23 80H16Q13 80 13 77V74Q13 69 19 68L33 66L42 57Q45 54 50 54H66Q71 54 74 58L80 66L85 67Q89 68 89 73V77Q89 80 86 80H79.5A7.8 7.8 0 0 0 64 80H38.5A7.8 7.8 0 0 0 23 80Z',
      'M30.7 80m-5.8 0a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0-11.6 0', 'M71.8 80m-5.8 0a5.8 5.8 0 1 0 11.6 0a5.8 5.8 0 1 0-11.6 0',
      'M37 66L44 58.6Q46 57.4 49 57.4H55.5V66Z', 'M59 57.4H65Q68.6 57.4 70.8 60.4L75 66H59Z'],
    fine: ['M57.3 66.5V77', 'M61 70.5h3.2', 'M85.5 71.5h2.5', 'M30.7 80h.2', 'M71.8 80h.2', 'M6 90H94', 'M15.5 74.5h3'] };

  I.pump = { title: 'Petrol pump', vb: [100, 100], group: 'move',
    wash: [['sun', 'M32 90V41Q32 37 36 37H54Q58 37 58 41V90Z']],
    line: ['M30 90V40Q30 36 34 36H54Q58 36 58 40V90', 'M36 43.5H52V56H36Z', 'M38 36V31.5H50V36',
      'M58 49Q68 49 68 59V73Q68 79 63 78.5', 'M63.5 78.5L59.5 75.5L59 82L63.6 82.6', 'M25 90H63'],
    fine: ['M39.5 48h9', 'M39.5 52h5.5', 'M36 63h16', 'M41 70.5q3-4.5 3-7.5', 'M41 70.5q-3-4.5-3-7.5', 'M10 90H90'] };

  I.station = { title: 'Petrol station', vb: [140, 100], group: 'move',
    wash: [['mist', 'M12 31H130V37H12Z'], ['sun', 'M58 90V47Q58 44 61 44H75Q78 44 78 47V90Z']],
    line: ['M10 30H130V36H10Z', 'M22 36V90', 'M118 36V90',
      'M56 90V46Q56 43 59 43H74Q77 43 77 46V90', 'M60 49H73V58H60Z', 'M77 55Q85 55 85 63V74Q85 79 81 78.5', 'M81.5 78.5L78.5 76L78 81.5L81.6 82', 'M52 90H81',
      'M96 90V58H112V90', 'M99 64h10v8H99z'],
    fine: ['M62.5 53h8', 'M17 33h6', 'M30 33h6', 'M43 33h6', 'M2 90H138', 'M104 90v-8'] };

  I.hills = { title: 'Landscape with fields', vb: [200, 100], group: 'land',
    wash: [['sage', 'M0 72Q40 44 88 60Q128 36 200 58V92H0Z'], ['sun0', 'M0 86Q60 68 120 82Q160 72 200 80V92H0Z']],
    line: ['M0 70Q40 41 89 58Q129 33 200 56', 'M0 84Q60 66 120 80Q160 70 200 78'],
    fine: ['M18 88Q60 76 104 84', 'M36 91Q74 82 112 88', 'M128 84Q160 76 196 82', 'M140 89Q170 83 198 87',
      'M152 47q2.5-2 5 0q2.5-2 5 0', 'M64 52q2-1.6 4 0q2-1.6 4 0', 'M0 92H200'] };

  I.road = { title: 'Road', vb: [200, 100], group: 'move',
    wash: [['mist', 'M0 98Q78 82 108 60Q138 40 200 35V46Q150 46 124 64Q96 86 22 102Z']],
    line: ['M0 96Q80 80 110 60Q140 40 200 36', 'M18 100Q96 86 124 64Q150 46 200 46'],
    dash: ['M9 98Q88 83 117 62Q145 43 200 41'], fine: [] };

  I.groceries = { title: 'Bag of groceries', vb: [100, 100], group: 'wallet',
    wash: [['sun0', 'M29 45H73L77 90H25Z'], ['sage', 'M33 40Q30 24 24 14Q34 20 40 40Z'], ['sun', 'M55 40Q57 25 67 23Q73 23 71 31L66 40Z']],
    line: ['M27 44H73L77 90H23Z', 'M29 44L31 38.5H69L71 44',
      'M36 38.5Q33 22 26 12', 'M41 38.5Q41 24 46 13', 'M38 38.5Q36 28 40 20',
      'M54 38.5Q56 24 66 21.5Q73 21 71 29.5L66.5 38.5'],
    fine: ['M60 27l3 2', 'M62.5 24l3 2', 'M34 56h12', 'M34 61h8', 'M12 90H88', 'M27 52L73 52'] };

  I.wallet = { title: 'Wallet', vb: [100, 100], group: 'wallet',
    wash: [['sky', 'M21 45Q21 39 27 39H75Q81 39 81 45V81Q81 87 75 87H27Q21 87 21 81Z'], ['sun0', 'M29 38L33 27L70 31L68 38Z']],
    line: ['M20 44Q20 38 26 38H74Q80 38 80 44V80Q80 86 74 86H26Q20 86 20 80Z',
      'M56 52H82Q84.5 52 84.5 54.5V65.5Q84.5 68 82 68H56Q52 68 52 64V56Q52 52 56 52Z',
      'M62.5 60m-2.4 0a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0-4.8 0', 'M28 38L32 26L71 30L69 38'],
    fine: ['M40 30.5L52 31.8', 'M24.5 42.5H75.5', 'M24.5 81.5H75.5', 'M8 90H92'], fineDash: ['M24.5 42.5H75.5', 'M24.5 81.5H75.5'] };

  I.coins = { title: 'Coins', vb: [100, 100], group: 'wallet',
    wash: [['sun', 'M24 62A16 5 0 0 1 56 62V84A16 5 0 0 1 24 84Z'], ['sun0', 'M72 72m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0']],
    line: ['M22 62A16 5 0 1 0 54 62A16 5 0 1 0 22 62', 'M22 62V84', 'M54 62V84', 'M22 84A16 5 0 0 0 54 84',
      'M72 72m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0'],
    fine: ['M22 68A16 5 0 0 0 54 68', 'M22 73.5A16 5 0 0 0 54 73.5', 'M22 79A16 5 0 0 0 54 79',
      'M72 72m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0', 'M72 77.5V67.5', 'M72 70.5q3-1 4-4', 'M72 73.5q-3-1-4-4', 'M10 90H90'] };

  I.factory = { title: 'Factory', vb: [120, 100], group: 'work',
    wash: [['sky', 'M16 90V59L32 49V59L48 49V59L64 49V59H88V90Z'], ['mist', 'M72 58V24H80V58Z']],
    line: ['M14 90V58L30 48V58L46 48V58L62 48V58H86V90', 'M70 58V22H78V58', 'M68.5 22H79.5',
      'M21 67h8v8h-8z', 'M37 67h8v8h-8z', 'M53 67h8v8h-8z', 'M72 90V75H80V90'],
    fine: ['M70 29H78', 'M70 34H78', 'M4 90H116', 'M25 67v8', 'M41 67v8', 'M57 67v8'] };

  I.kettle = { title: 'Kettle', vb: [100, 100], group: 'home',
    wash: [['sky', 'M32 87Q28 62 38 52H64Q74 62 70 87Z']],
    line: ['M30 86Q26 60 36 50H64Q74 60 70 86Z', 'M27 88.5H73', 'M40 50Q50 42.5 60 50', 'M48 44.5V41.5H52V44.5',
      'M36 50Q36 33 50 33Q64 33 64 50', 'M32 63Q20 60 15.5 49.5L19.5 47.5Q24 56 33 57.5'],
    fine: ['M14 40q-3-3 0-6t0-6', 'M20 37q-3-3 0-6t0-6', 'M58 62q4 6 2 14', 'M8 90H92'] };

  I.radiator = { title: 'Radiator', vb: [100, 100], group: 'home',
    wash: [['clay0', 'M23 85V45Q23 41 27 41H75Q79 41 79 45V85Z']],
    line: ['M22 84V42Q22 38 26 38Q30 38 30 42V84', 'M33 84V42Q33 38 37 38Q41 38 41 42V84', 'M44 84V42Q44 38 48 38Q52 38 52 42V84',
      'M55 84V42Q55 38 59 38Q63 38 63 42V84', 'M66 84V42Q66 38 70 38Q74 38 74 42V84', 'M19 84H77', 'M25 84V90', 'M71 84V90', 'M74 48H80.5V44.5'],
    fine: ['M32 30q-3-3 0-6t0-6', 'M48 30q-3-3 0-6t0-6', 'M64 30q-3-3 0-6t0-6', 'M10 90H90'] };

  I.bulb = { title: 'Light bulb', vb: [100, 100], group: 'home',
    wash: [['sun', 'M50 22A18 18 0 0 1 61 54V61H41V54A18 18 0 0 1 50 22Z']],
    line: ['M50 20A19 19 0 0 1 60.5 54V62H39.5V54A19 19 0 0 1 50 20Z', 'M40.5 67H59.5', 'M42 72H58', 'M45 77.5H55'],
    fine: ['M44.5 51L47.5 44L50 51L52.5 44L55.5 51', 'M47.5 62V52.5', 'M52.5 62V52.5', 'M22 30l5 3', 'M78 30l-5 3', 'M50 8v5'] };

  I.emission = { title: 'Rising emissions', vb: [60, 100], group: 'air',
    wash: [],
    line: ['M28 94C20 86 36 80 30 73C24 66 19 75 28 77C39 79 40 64 31 58C25 54 23 63 30 63C41 63 38 47 31 43C27 41 27 47 31 47C38 47 38 34 33 27C30 23 31 18 35 14'],
    fine: [] };

  I.sun = { title: 'Sun', vb: [100, 100], group: 'air',
    wash: [['sun', 'M50 50m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0']],
    line: ['M50 50m-12 0a12 12 0 1 0 24 0a12 12 0 1 0-24 0'],
    fine: ['M50 30V23', 'M50 77V70', 'M30 50H23', 'M77 50H70', 'M35.9 35.9L31 31', 'M69 69L64.1 64.1', 'M64.1 35.9L69 31', 'M31 69L35.9 64.1'] };

  I.cloud = { title: 'Storm cloud', vb: [100, 100], group: 'air',
    wash: [['clay', 'M25 71Q17 71 17 63Q17 55 27 55Q29 43 43 43Q53 35 63 43Q77 41 79 55Q89 57 87 65Q85 71 77 71Z']],
    line: ['M24 70Q16 70 16 62Q16 54 26 54Q28 42 42 42Q52 34 62 42Q76 40 78 54Q88 56 86 64Q84 70 76 70Z'],
    fine: ['M34 76l-3 8', 'M48 76l-3 8', 'M62 76l-3 8', 'M41 80l-1.6 4'] };

  I.leaf = { title: 'Leaf', vb: [100, 100], group: 'land',
    wash: [['sage', 'M32 74Q30 42 67 28Q75 61 42 73Z']],
    line: ['M30 73Q28 40 66 26Q74 60 40 72Q34 74 30 73Z', 'M26 80Q42 58 63 31'],
    fine: ['M39 61L37 50', 'M46 52L44 42', 'M53 44L52 35', 'M42 57L52 56', 'M49 48L59 47'] };

  I.bird = { title: 'Bird', vb: [40, 24], group: 'air', wash: [],
    line: ['M6 14Q12 7 19 13Q26 7 34 12'], fine: [] };

  I.wheat = { title: 'Wheat', vb: [100, 100], group: 'land',
    wash: [['sun', 'M50 22Q60 30 58 44Q56 58 50 64Q44 58 42 44Q40 30 50 22Z']],
    line: ['M50 90V26', 'M50 34Q42 32 40 24Q48 25 50 34', 'M50 34Q58 32 60 24Q52 25 50 34', 'M50 44Q42 42 40 34Q48 35 50 44', 'M50 44Q58 42 60 34Q52 35 50 44',
      'M50 54Q42 52 40 44Q48 45 50 54', 'M50 54Q58 52 60 44Q52 45 50 54', 'M50 26Q48 20 50 14Q52 20 50 26', 'M50 72Q40 66 34 58', 'M50 78Q60 72 66 64'],
    fine: ['M50 14V8', 'M42 24l-3-5', 'M58 24l3-5', 'M30 90H70'] };

  I.lot = { title: 'Lottery ticket', vb: [100, 100], group: 'thought',
    wash: [['sun', 'M30 41L72 35L76 66L34 72Z']],
    line: ['M28 40L71 34L75 65L32 71Z', 'M52 37L55.5 68'],
    fine: ['M36 48l9-1.2', 'M37 54l6-.8', 'M60 46m-3.4 0a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0', 'M61.5 57.5l6.5-.9'], fineDash: ['M52 37L55.5 68'] };

  I.flag = { title: 'Pennant', vb: [100, 100], group: 'thought',
    wash: [['sun', 'M42 23L72 31L42 40Z']],
    line: ['M40 90V18', 'M40 21L71 29.5L40 38'], fine: ['M30 90H50'] };

  I.pencil = { title: 'Pencil', vb: [100, 100], group: 'thought',
    wash: [['sun', 'M24 80L70 34L78 42L32 88Z']],
    line: ['M20 79L68 31L77 40L29 88L17 91Z', 'M20 79L29 88', 'M63 36L72 45', 'M17 91L23.5 84.5'],
    fine: ['M25 79.5l19-19'] };

  I.loupe = { title: 'Magnifying glass', vb: [100, 100], group: 'thought',
    wash: [['sun', 'M44 44m-17 0a17 17 0 1 0 34 0a17 17 0 1 0-34 0']],
    line: ['M42 42m-18 0a18 18 0 1 0 36 0a18 18 0 1 0-36 0', 'M55 56L58.5 59.5', 'M57 61.5L74 78.5Q78 82.5 82 78.5Q86 74.5 82 70.5L65 53.5Z'],
    fine: ['M31 36q4-7 11-8'] };

  I.basket = { title: 'Basket', vb: [100, 100], group: 'thought',
    wash: [['sun0', 'M20 56H80L73 87H27Z']],
    line: ['M17 55H83', 'M20 55L27 87H73L80 55', 'M28 55Q28 30 50 30Q72 30 72 55'],
    fine: ['M24 65H76', 'M26 75H74', 'M38 55L40 87', 'M50 55V87', 'M62 55L60 87', 'M10 90H90'] };

  /* Paper-coloured silhouettes, so objects can overlap in a scene */
  I.house.occlude = 'M22 47V90H78V47L50 23Z';
  I.townhouses.occlude = 'M12 90V48L25 32L40 48V36H48V24H66V36H74V54H108V90Z';
  I.townhall.occlude = 'M30 90V56H42V36L50 26L58 36V56H70V90Z';
  I.car.occlude = 'M23 80H16Q13 80 13 77V74Q13 69 19 68L33 66L42 57Q45 54 50 54H66Q71 54 74 58L80 66L85 67Q89 68 89 73V77Q89 80 86 80H23Z';
  I.pump.occlude = 'M30 90V40Q30 36 34 36H54Q58 36 58 40V90Z';
  I.groceries.occlude = 'M27 44H73L77 90H23Z';
  I.wallet.occlude = 'M20 44Q20 38 26 38H74Q80 38 80 44V80Q80 86 74 86H26Q20 86 20 80Z';
  I.coins.occlude = 'M22 62A16 5 0 0 1 54 62V84A16 5 0 0 1 22 84Z';
  I.factory.occlude = 'M14 90V58L30 48V58L46 48V58L62 48V58H70V22H78V58H86V90Z';

  /* two coastal drawings for the lottery island */
  I.boat = { title: 'Sailing boat', vb: [100, 100], group: 'move',
    wash: [['sky2', 'M20 70H82L72 82H30Z'], ['sun0', 'M50 22V66H24Z'], ['paper', 'M54 32V66H74Z']],
    line: ['M18 69.5H84L73 82H29Z', 'M50 16V69.5', 'M50 22L23 66H50', 'M54 31L75 66H54'],
    fine: ['M50 16l7 3-7 3', 'M10 90q6-4 12 0t12 0', 'M62 90q6-4 12 0t12 0', 'M36 76h4M48 76h4M60 76h4'] };
  I.lighthouse = { title: 'Lighthouse', vb: [60, 100], group: 'home',
    wash: [['paper', 'M21 90L25 38H35L39 90Z'], ['clay', 'M23.8 52H36.2L37 63H23Z'], ['clay', 'M22.4 74H37.6L38.4 85H21.6Z'], ['sun', 'M24 37V27H36V37Z']],
    line: ['M20.5 90L25 37.5H35L39.5 90', 'M23.5 37.5V26.5H36.5V37.5', 'M21 26.5L30 17L39 26.5Z', 'M30 17V13', 'M14 90H46'],
    fine: ['M24 52H36', 'M23 63H37', 'M22.2 74H37.8', 'M22 85H38', 'M28 90V83q2-2 4 0v7', 'M30 27V37', 'M41 29l9-3', 'M41 33l9 1', 'M19 29l-9-3', 'M19 33l-9 1'] };

  /* ----- The central balance scale, drawn as parts so it can move ----- */
  I.scale = { title: 'Balance scale', vb: [520, 360], group: 'scale', composite: true };

  /* ----------------------------------------------------------------
     Rendering
     ---------------------------------------------------------------- */
  function tone(t, standalone) { var v = TONE[t] || TONE.mist; return standalone ? 'fill="' + v[1] + '"' : 'fill="' + v[1] + '" style="fill:var(' + v[0] + ',' + v[1] + ')"'; }
  function ink(standalone) { return standalone ? 'stroke="' + INK[1] + '"' : 'stroke="' + INK[1] + '" style="stroke:var(' + INK[0] + ',' + INK[1] + ')"'; }
  var NS = 'vector-effect="non-scaling-stroke"';

  function layers(it, o) {
    o = o || {};
    var sa = !!o.standalone, k = it.vb[0] / 100, out = '';
    var dx = (o.washOff == null ? 2.2 : o.washOff) * k, dy = (o.washOff == null ? 1.8 : o.washOff * 0.8) * k;
    var sw = o.stroke || 1.3;
    if (it.occlude) out += '<path class="fg-ill__occ" ' + tone('paper', sa) + ' d="' + it.occlude + '"/>';
    if (it.wash && it.wash.length) {
      out += '<g class="fg-ill__wash" transform="translate(' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ')">';
      it.wash.forEach(function (w) { out += '<path ' + tone(w[0], sa) + ' d="' + w[1] + '"/>'; });
      out += '</g>';
    }
    var dashSet = {}; (it.fineDash || []).forEach(function (d) { dashSet[d] = 1; });
    out += '<g class="fg-ill__line" fill="none" ' + ink(sa) + ' stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round">';
    (it.line || []).forEach(function (d) { out += '<path ' + NS + ' d="' + d + '"/>'; });
    out += '</g>';
    var fine = (it.fine || []).filter(function (d) { return !dashSet[d] && !(o.ground === false && /^M[\d.]+ 9[02]H[\d.]+$/.test(d)); });
    if (fine.length || (it.fineDash || []).length || (it.dash || []).length) {
      out += '<g class="fg-ill__fine" fill="none" ' + ink(sa) + ' stroke-width="' + (sw * 0.72).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round">';
      fine.forEach(function (d) { out += '<path ' + NS + ' d="' + d + '"/>'; });
      (it.fineDash || []).forEach(function (d) { out += '<path ' + NS + ' stroke-dasharray="1.5 3" d="' + d + '"/>'; });
      (it.dash || []).forEach(function (d) { out += '<path ' + NS + ' stroke-width="' + sw + '" stroke-dasharray="6 6" d="' + d + '"/>'; });
      out += '</g>';
    }
    return out;
  }

  /* Balance scale. Drawn level; the beam rotates about the pivot and the pans
     hang straight (translated). FG_ILL.scaleGeom gives the numbers so a
     component can animate it with FG_ILL.setScale(svgEl, angle). */
  var SG = { px: 260, py: 128, L: 172, drop: 96, half: 64 };
  function panOffset(angle) {
    var a = angle * Math.PI / 180;
    return { lx: -SG.L * Math.cos(a) + SG.L, ly: -SG.L * Math.sin(a), rx: SG.L * Math.cos(a) - SG.L, ry: SG.L * Math.sin(a) };
  }
  function scaleParts(o) {
    o = o || {};
    var px = SG.px, py = SG.py, L = SG.L, drop = SG.drop, h = SG.half, sa = !!o.standalone;
    var lx = px - L, rx = px + L, rim = py + drop;
    function pan(cx, cls, items, off) {
      var s = '<g class="fg-scale__pan ' + cls + '" transform="translate(' + off[0].toFixed(2) + ' ' + off[1].toFixed(2) + ')">';
      s += '<g fill="none" ' + ink(sa) + ' stroke-width="1" stroke-linecap="round"><path ' + NS + ' d="M' + cx + ' ' + (py + 4) + 'L' + (cx - h + 4) + ' ' + rim + '"/><path ' + NS + ' d="M' + cx + ' ' + (py + 4) + 'L' + (cx + h - 4) + ' ' + rim + '"/></g>';
      s += '<g class="fg-scale__load">' + (items || '') + '</g>';
      s += '<path ' + tone('mist', sa) + ' d="M' + (cx - h) + ' ' + (rim + 1) + 'Q' + cx + ' ' + (rim + 32) + ' ' + (cx + h) + ' ' + (rim + 1) + 'Z" transform="translate(2.5 2)"/>';
      s += '<g fill="none" ' + ink(sa) + ' stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path ' + NS + ' d="M' + (cx - h) + ' ' + rim + 'Q' + cx + ' ' + (rim + 31) + ' ' + (cx + h) + ' ' + rim + '"/><path ' + NS + ' d="M' + (cx - h - 3) + ' ' + rim + 'H' + (cx + h + 3) + '"/><path ' + NS + ' d="M' + cx + ' ' + py + 'm-3.2 0a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0"/></g>';
      return s + '</g>';
    }
    function on(id, x, sc, cls) { return g(id, { x: x, y: rim - 90 * sc - 1.5, s: sc, cls: cls }); }
    var left = o.leftItems != null ? o.leftItems : (
      '<path ' + tone('sage0', sa) + ' d="M' + (lx - 58) + ' ' + rim + 'Q' + lx + ' ' + (rim - 9) + ' ' + (lx + 58) + ' ' + rim + 'Z"/>' +
      on('tree', lx - 64, 0.66) + on('house', lx - 30, 0.54) + on('car', lx + 10, 0.44) +
      g('emission', { x: lx + 6, y: rim - 74, s: 0.36, cls: 'fg-scale__smoke' }));
    var right = o.rightItems != null ? o.rightItems : (
      on('groceries', rx - 64, 0.56) + on('wallet', rx - 26, 0.5) + on('coins', rx + 14, 0.46));
    var off = panOffset(o.angle || 0);
    var s = '';
    /* a horizon behind the scale, so it stands in a landscape, not on a table */
    s += '<g class="fg-scale__horizon">';
    s += '<path ' + tone('sky0', sa) + ' d="M24 330C70 306 112 300 158 312C196 298 226 294 252 302C300 284 352 286 392 300C430 290 470 298 496 314V330Z"/>';
    s += '<path ' + tone('sage0', sa) + ' d="M330 330C362 316 404 312 440 318C462 314 482 318 496 324V330Z"/>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="0.8" stroke-linecap="round" opacity=".55"><path ' + NS + ' d="M24 330C70 306 112 300 158 312C196 298 226 294 252 302"/><path ' + NS + ' d="M300 290C340 284 366 288 392 300C430 290 470 298 496 314"/>';
    s += '<path ' + NS + ' d="M346 326l10-5M362 327l12-6M380 327l12-6M398 327l12-6M416 327l11-5M432 327l10-5M448 327l9-4"/>';
    s += '<path ' + NS + ' d="M44 330q2-5 4 0M52 330q2-6 4 0M120 330q2-5 4 0M128 330q1.5-4 3 0M470 330q2-5 4 0M478 330q1.5-4 3 0"/></g>';
    s += g('pine', { x: 136, y: 262, s: 0.34 }) + g('pine', { x: 150, y: 270, s: 0.27 }) + g('tree', { x: 380, y: 270, s: 0.3 });
    s += g('bird', { x: 388, y: 46, s: 0.42 }) + g('bird', { x: 414, y: 34, s: 0.3 });
    s += '</g>';
    s += '<g class="fg-scale__ground"><path ' + tone('sage', sa) + ' d="M202 332Q262 300 324 332Z" transform="translate(3 2)"/>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="1.3" stroke-linecap="round"><path ' + NS + ' d="M24 330H496"/><path ' + NS + ' d="M198 330Q260 299 322 330"/></g>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="0.9" stroke-linecap="round"><path ' + NS + ' d="M228 321l4-3M246 314l4-3M274 314l4 3M290 320l4 3"/></g></g>';
    s += '<g class="fg-scale__post" fill="none" ' + ink(sa) + ' stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">';
    s += '<path ' + NS + ' d="M255.5 316L257.5 ' + (py + 6) + '"/><path ' + NS + ' d="M264.5 316L262.5 ' + (py + 6) + '"/><path ' + NS + ' d="M251 302H269"/><path ' + NS + ' d="M252.5 297.5H267.5"/><path ' + NS + ' d="M254.5 186H265.5"/>';
    s += '<path ' + NS + ' d="M246 316H274L277 322H243Z"/><path ' + NS + ' d="M253 ' + (py + 14) + 'Q260 ' + (py + 8) + ' 267 ' + (py + 14) + '"/>';
    s += '</g>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="0.7" stroke-linecap="round" opacity=".7"><path ' + NS + ' d="M260 ' + (py + 22) + 'V296"/><path ' + NS + ' d="M257.8 ' + (py + 30) + 'V292M262.2 ' + (py + 30) + 'V292" stroke-dasharray="1 4"/></g>';
    /* the dial: an arc of ticks below the pivot; the needle hangs from the beam */
    var dial = '', R = 50;
    for (var d = -24; d <= 24; d += 6) { var ra = d * Math.PI / 180, r1 = d === 0 ? R - 7 : R - 4; dial += 'M' + (px + R * Math.sin(ra)).toFixed(1) + ' ' + (py + R * Math.cos(ra)).toFixed(1) + 'L' + (px + r1 * Math.sin(ra)).toFixed(1) + ' ' + (py + r1 * Math.cos(ra)).toFixed(1); }
    s += '<g class="fg-scale__dial"><path ' + tone('sun', sa) + ' d="M' + (px - 3) + ' ' + (py + R - 9) + 'h6v9h-6z"/><g fill="none" ' + ink(sa) + ' stroke-width="0.9" stroke-linecap="round"><path ' + NS + ' d="' + dial + '"/><path ' + NS + ' d="M' + (px + R * Math.sin(-0.42)).toFixed(1) + ' ' + (py + R * Math.cos(-0.42)).toFixed(1) + 'A' + R + ' ' + R + ' 0 0 0 ' + (px + R * Math.sin(0.42)).toFixed(1) + ' ' + (py + R * Math.cos(0.42)).toFixed(1) + '"/></g></g>';
    s += '<g class="fg-scale__sprout"><path ' + tone('sage', sa) + ' d="M262 ' + (py - 18) + 'Q266 ' + (py - 34) + ' 282 ' + (py - 38) + 'Q282 ' + (py - 22) + ' 264 ' + (py - 16) + 'Z" transform="translate(2 1.5)"/><g fill="none" ' + ink(sa) + ' stroke-width="1.2" stroke-linecap="round"><path ' + NS + ' d="M260 ' + (py - 8) + 'Q260 ' + (py - 14) + ' 262 ' + (py - 20) + 'Q266 ' + (py - 36) + ' 281 ' + (py - 40) + 'Q282 ' + (py - 23) + ' 263 ' + (py - 18) + '"/><path ' + NS + ' d="M263 ' + (py - 19) + 'Q270 ' + (py - 28) + ' 279 ' + (py - 37) + '"/></g></g>';
    var ticks = '';
    for (var i = -9; i <= 9; i++) { if (i === 0) continue; var tx = px + i * 18; ticks += 'M' + tx.toFixed(1) + ' ' + (py - 3) + 'v' + (i % 2 ? 2.6 : 4.6); }
    s += '<g class="fg-scale__beam" transform="rotate(' + (o.angle || 0) + ' ' + px + ' ' + py + ')">';
    s += '<path ' + tone('sun', sa) + ' d="M' + (lx - 8) + ' ' + (py - 3) + 'H' + (rx + 8) + 'V' + (py + 4) + 'H' + (lx - 8) + 'Z" transform="translate(2 1.6)"/>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path ' + NS + ' d="M' + (lx - 8) + ' ' + (py - 3) + 'H' + (rx + 8) + 'Q' + (rx + 12) + ' ' + py + ' ' + (rx + 8) + ' ' + (py + 3) + 'H' + (lx - 8) + 'Q' + (lx - 12) + ' ' + py + ' ' + (lx - 8) + ' ' + (py - 3) + 'Z"/>';
    s += '<path ' + NS + ' d="M' + px + ' ' + (py - 3) + 'L' + (px - 4) + ' ' + (py - 12) + 'H' + (px + 4) + 'Z"/></g>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="0.9"><path ' + NS + ' d="' + ticks + '"/></g>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="1.3"><path ' + NS + ' d="M' + px + ' ' + py + 'm-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0"/></g>';
    s += '<g class="fg-scale__needle"><g fill="none" ' + ink(sa) + ' stroke-width="1" stroke-linecap="round"><path ' + NS + ' d="M' + px + ' ' + (py + 4) + 'V' + (py + 44) + '"/><path ' + NS + ' d="M' + (px - 2.4) + ' ' + (py + 38) + 'L' + px + ' ' + (py + 45) + 'L' + (px + 2.4) + ' ' + (py + 38) + '"/></g></g>';
    s += '<path ' + tone('sage', sa) + ' d="M' + (lx - 14) + ' ' + py + 'm-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0"/><path ' + tone('sky', sa) + ' d="M' + (rx + 14) + ' ' + py + 'm-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0"/>';
    s += '<g fill="none" ' + ink(sa) + ' stroke-width="1.1"><path ' + NS + ' d="M' + (lx - 14) + ' ' + py + 'm-4.4 0a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0-8.8 0M' + (rx + 14) + ' ' + py + 'm-4.4 0a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0-8.8 0"/></g>';
    s += '</g>';
    s += pan(lx, 'fg-scale__pan--left', left, [off.lx, off.ly]) + pan(rx, 'fg-scale__pan--right', right, [off.rx, off.ry]);
    return s;
  }
  function setScale(root, angle) {
    var beam = root.querySelector('.fg-scale__beam'), l = root.querySelector('.fg-scale__pan--left'), r = root.querySelector('.fg-scale__pan--right');
    if (!beam) return; var off = panOffset(angle);
    beam.setAttribute('transform', 'rotate(' + angle.toFixed(3) + ' ' + SG.px + ' ' + SG.py + ')');
    l.setAttribute('transform', 'translate(' + off.lx.toFixed(2) + ' ' + off.ly.toFixed(2) + ')');
    r.setAttribute('transform', 'translate(' + off.rx.toFixed(2) + ' ' + off.ry.toFixed(2) + ')');
  }

  function g(id, o) {
    o = o || {};
    if (o.ground == null) o.ground = false; /* objects placed in a scene share the scene's horizon */
    var it = I[id]; if (!it) return '';
    var s = o.s == null ? 1 : o.s;
    var tr = 'translate(' + (+o.x || 0).toFixed(2) + ' ' + (+o.y || 0).toFixed(2) + ')' + (s !== 1 ? ' scale(' + s + ')' : '') + (o.flip ? ' translate(' + it.vb[0] + ' 0) scale(-1 1)' : '');
    return '<g class="fg-ill fg-ill--' + id + (o.cls ? ' ' + o.cls : '') + '" transform="' + tr + '">' + (it.composite ? scaleParts(o) : layers(it, o)) + '</g>';
  }

  function svg(id, o) {
    o = o || {};
    var it = I[id]; if (!it) return '';
    var lab = o.label === false ? null : (o.label || it.title);
    var a11y = lab ? 'role="img" aria-label="' + String(lab).replace(/"/g, '&quot;') + '"' : 'aria-hidden="true" focusable="false"';
    var head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + it.vb[0] + ' ' + it.vb[1] + '" class="fg-ill fg-ill--' + id + (o.cls ? ' ' + o.cls : '') + '" ' + a11y + '>';
    if (o.standalone && lab) head += '<title>' + lab + '</title>';
    return head + (it.composite ? scaleParts(o) : layers(it, o)) + '</svg>';
  }

  window.FG_ILL = {
    items: I,
    svg: svg,
    g: g,
    scale: scaleParts,
    setScale: setScale,
    scaleGeom: SG,
    list: function () { return Object.keys(I); },
    tone: function (t) { return (TONE[t] || TONE.mist)[1]; }
  };
})();
