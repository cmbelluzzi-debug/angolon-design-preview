/* Angolon games registry: the single list the Games page renders (site/worlds/games.js). To add a game, add one entry here.
   cat: 'play' (story and survival games) or 'student' (Student Creations: a reusable category for student projects).
   public:false keeps a game out of public previews (tools/stage_public_preview.py) and shows "class use only" there.
   student.credit: the name is shown only when approved is true AND display is set. Never put a student's name anywhere else without approval.
   learning.status: 'integrated' (Angolon Game Learning Standard), 'signals' (game records target signals, see docs/games), 'planned'. */
window.ANGOLON_GAMES = [
  {id:'missing-painting', cat:'play', public:true, href:'worlds/missing-painting/index.html', art:{emoji:'🕵️'},
   title:{en:'The Missing Painting', hu:'The Missing Painting'}, level:'B2', time:{en:'25–30 min', hu:'25–30 perc'}, mode:{en:'Solo', hu:'Egyedül'},
   tagline:{en:'A detective game. Interview five suspects, read the evidence and find who is lying.', hu:'Detektívjáték. Hallgass ki öt gyanúsítottat, olvasd el a bizonyítékokat, és találd meg, ki hazudik.'},
   edu:{en:'Reading, vocabulary in context and logical reasoning. Witness statements to correct and precise word choices, linked to Angolon teaching targets.', hu:'Olvasás, szókincs szövegben és logikus következtetés. Javítandó tanúvallomások és pontos szóválasztás, Angolon tanulási célokhoz kötve.'},
   learning:{status:'integrated', en:'Error Library: 8 teaching targets', hu:'Hibatár: 8 tanulási cél'}},
  {id:'survival-island', cat:'play', public:true, href:'prototypes/survival-island/index.html', art:{img:'prototypes/survival-island/assets/island.jpg'},
   title:{en:'Survival Island', hu:'Survival Island'}, level:'A1–C1', time:{en:'15–30 min', hu:'15–30 perc'}, mode:{en:'Solo or whole class', hu:'Egyedül vagy az egész osztállyal'},
   tagline:{en:'Stranded on an island: manage supplies, decide how to get home and explain your choices.', hu:'Egy szigeten ragadtál: gazdálkodj a készletekkel, döntsd el, hogyan jutsz haza, és indokold a döntéseidet.'},
   edu:{en:'Reading at your level, decisions with reasons and communication (asking, instructing, comparing risks). Choose A1 to C1 before you start. Teacher discussion mode for classes.', hu:'Olvasás a saját szintedhez, döntések indoklással és kommunikáció (kérés, utasítás, kockázatok összehasonlítása). Indulás előtt választható A1-től C1-ig. Tanári beszélgetős mód osztályokhoz.'},
   learning:{status:'signals', en:'Error Library targets as practice signals', hu:'Hibatár célok gyakorlási jelzésként'}},
  {id:'fathers-and-sons', cat:'student', public:false, href:'games/fathers-and-sons-apocalypse/index.html', art:{emoji:'🏚️'},
   title:{en:'Fathers and Sons Apocalypse', hu:'Fathers and Sons Apocalypse'}, level:{en:'Any level', hu:'Bármely szint'}, time:{en:'30+ min', hu:'30+ perc'}, mode:{en:'Solo or with the teacher', hu:'Egyedül vagy a tanárral'},
   tagline:{en:'A survival game made by a student. Rescue your family, fill the bunker and make choices that last for days.', hu:'Egy tanuló által készített túlélőjáték. Mentsd meg a családod, rendezd be a bunkert, és hozz hosszú távú döntéseket.'},
   edu:{en:'Survival vocabulary, instructions and decisions in English. The full educational edition (dialogue, missions, hints and difficulty levels) is being developed on top of the original game.', hu:'Túlélő szókincs, utasítások és döntések angolul. A teljes oktatási kiadás (párbeszédek, küldetések, tippek és nehézségi szintek) az eredeti játékra építve készül.'},
   learning:{status:'planned', en:'Error Library integration planned', hu:'Hibatár-integráció tervezve'},
   student:{credit:{approved:false, display:''}}},
  {id:'denes-assistant', cat:'student', public:false, status:'unlinked', href:'', art:{emoji:'🤖'},
   title:{en:'Virtual Assistant', hu:'Virtuális asszisztens'}, level:'', time:{en:'', hu:''}, mode:{en:'', hu:''}, tagline:{en:'', hu:''}, edu:{en:'', hu:''}, learning:{status:'planned', en:'', hu:''},
   student:{credit:{approved:false, display:''}}}
];
