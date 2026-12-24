// Como dizer as palavras da aba Falar, no inglês americano, escrito com sons do português.
// MAIÚSCULAS = sílaba forte. Ao criar frases novas em lessons.js (campo "repeat"), acrescente aqui as palavras novas.
window.PRON = {
  "a": "â", "about": "a-BÁUT", "abroad": "a-BRÓD", "after": "ÉF-ter", "airflow": "ÉR-flôu", "analyst": "É-na-list", "and": "énd", "api": "ei-pi-ÁI",
  "applied": "a-PLÁID", "apply": "a-PLÁI", "are": "ar", "as": "éz", "background": "BÉC-graund", "baggage": "BÉ-guidj", "batch": "bétch",
  "be": "bi", "because": "bi-CÂZ", "before": "bi-FÓR", "better": "BÉ-rer", "between": "bi-TUÍN", "big": "big", "bowl": "bôul", "busy": "BÍ-zi",
  "but": "bât", "by": "bai", "can": "quén", "cards": "cardz", "catch": "quétch", "charge": "tchárdj", "check": "tchék", "checked": "tchékt",
  "claim": "cleim", "clean": "clin", "close": "clôus", "cloud": "claud", "coffee": "CÓ-fi", "cost": "cóst", "could": "cud", "dashboard": "DÉSH-bord",
  "data": "DÊI-ra", "day": "dei", "dbt": "di-bi-TI", "declare": "di-CLÉR", "defense": "DÍ-fens", "did": "did", "do": "du", "does": "dâz",
  "drop": "dróp", "easy": "Í-zi", "engineer": "en-dji-NÍR", "every": "É-vri", "extract": "ics-TRÉCT", "failed": "feild", "finally": "FÁI-na-li",
  "first": "fârst", "for": "fór", "from": "frâm", "game": "gueim", "get": "guét", "go": "gôu", "goal": "gôul", "going": "GÔU-ing", "gonna": "GÂ-na",
  "half": "réf", "hard": "rárd", "have": "rév", "he": "ri", "here": "rír", "hit": "rit", "hour": "ÁU-er", "hours": "ÁU-erz", "i": "ai", "i'd": "aid",
  "i'm": "aim", "in": "in", "ingestion": "in-DJÉS-tchan", "into": "ÍN-tu", "is": "iz", "it": "it", "it's": "its", "job": "djób", "jobs": "djóbz",
  "large": "lardj", "last": "lést", "latency": "LÊI-ten-si", "like": "laik", "listening": "LÍ-se-ning", "load": "lôud", "logs": "lógz",
  "look": "luk", "looking": "LÚ-king", "loud": "laud", "me": "mi", "meet": "mit", "migrated": "MÁI-grei-tid", "minutes": "MÍ-nits",
  "months": "mânths", "morning": "MÓR-ning", "most": "môust", "move": "muv", "my": "mai", "need": "nid", "night": "nait", "no": "nôu", "not": "nót",
  "nothing": "NÂ-thing", "now": "nau", "of": "âv", "off": "óf", "on": "ón", "opinion": "o-PÍ-nian", "our": "ÁU-er", "out": "aut",
  "outcome": "ÁUT-câm", "overtime": "ÔU-ver-taim", "pipelines": "PÁIP-lainz", "please": "pliz", "pointer": "PÓIN-ter", "points": "póints",
  "position": "po-ZÍ-shan", "practice": "PRÉC-tis", "processing": "PRÓ-se-sing", "project": "PRÓ-dject", "python": "PÁI-thón",
  "quarterback": "CUÓR-ter-béc", "raw": "ró", "reading": "RÍ-ding", "reads": "ridz", "rebuilt": "ri-BÍLT", "reduced": "ri-DÚST", "remote": "ri-MÔUT",
  "repeat": "ri-PÍT", "reservation": "re-zer-VÊI-shan", "right": "rait", "role": "rôul", "s3": "és-THRI", "schedules": "SKÉ-djulz",
  "seven": "SÉ-ven", "so": "sôu", "some": "sâm", "spark": "spark", "speak": "spik", "speed": "spid", "split": "split", "sql": "és-quiu-ÉL",
  "stakeholders": "STEIK-hôul-derz", "staying": "STÊI-ing", "study": "STÂ-di", "sunday": "SÂN-dei", "super": "SÚ-per", "sure": "shur",
  "table": "TÊI-bol", "tables": "TÊI-bolz", "take": "teik", "team": "tim", "that": "dét", "that's": "déts", "the": "dâ", "then": "dén",
  "they": "dei", "think": "think", "this": "dis", "three": "thri", "threw": "thru", "time": "taim", "to": "tu", "took": "tuk",
  "touchdowns": "TÂTCH-daunz", "trade": "treid", "transforms": "trens-FÓRMZ", "troubleshoot": "TRÂ-bol-shut", "two": "tu", "typical": "TÍ-pi-col",
  "us": "âs", "use": "iúz", "uses": "IÚ-ziz", "want": "uónt", "was": "uâz", "watch": "uótch", "water": "UÓ-rer", "we": "ui", "week": "uík",
  "weeks": "uíks", "went": "uênt", "what": "uât", "where": "uér", "who": "ru", "why": "uái", "will": "uíl", "win": "uín", "with": "uíth",
  "won": "uân", "work": "uârk", "worked": "uârkt", "worries": "UÂ-riz", "you": "iú",
  // palavras comuns nas respostas livres
  "add": "éd", "added": "É-did", "afternoon": "éf-ter-NUN", "again": "a-GUÉN", "airport": "ÉR-port", "alert": "a-LÂRT", "amazing": "a-MÊI-zing",
  "an": "én", "analytics": "é-na-LÍ-tics", "any": "É-ni", "anything": "É-ni-thing", "area": "É-ria", "at": "ét", "bagel": "BÊI-gol", "bi": "bi-ÁI",
  "bigger": "BÍ-guer", "billions": "BÍL-ionz", "bit": "bit", "brazil": "bra-ZÍL", "build": "bild", "built": "bilt", "business": "BÍZ-nes",
  "challenge": "TCHÉ-lendj", "checks": "tchéks", "chicken": "TCHÍ-ken", "clothes": "clôuz", "companies": "CÂM-pa-niz", "company": "CÂM-pa-ni",
  "connecting": "co-NÉC-ting", "corner": "CÓR-ner", "costs": "cósts", "curry": "CÂ-ri", "customs": "CÂS-tomz", "dashboards": "DÉSH-bordz",
  "database": "DÊI-ra-beis", "down": "daun", "downtown": "daun-TÁUN", "end": "énd", "english": "ÍN-glish", "enough": "i-NÂF", "events": "i-VÉNTS",
  "everything": "É-vri-thing", "expensive": "ics-PÉN-siv", "fails": "feilz", "fair": "fér", "faster": "FÉS-ter", "favorite": "FÊI-vrit",
  "feed": "fid", "feel": "fil", "few": "fiú", "files": "fáilz", "fits": "fits", "fix": "fics", "flight": "flait", "games": "gueimz", "glass": "glés",
  "good": "gud", "got": "gót", "great": "greit", "grow": "grôu", "had": "réd", "handle": "RÉN-dol", "harder": "RÁR-der", "head": "réd", "hey": "rei",
  "hi": "rai", "hope": "rôup", "hotel": "rôu-TÉL", "how": "rau", "how's": "rauz", "i'll": "ail", "improve": "im-PRÚV", "interested": "ÍN-tres-tid",
  "international": "in-ter-NÉ-sha-nal", "issues": "Í-shuz", "join": "djóin", "joining": "DJÓI-ning", "just": "djâst", "know": "nôu",
  "laptop": "LÉP-tóp", "late": "leit", "later": "LÊI-rer", "layer": "LÊI-er", "learning": "LÂR-ning", "little": "LÍ-rol", "loads": "lôudz",
  "long": "lóng", "made": "meid", "main": "mein", "maintain": "mein-TÊIN", "make": "meik", "makes": "meiks", "many": "MÉ-ni", "maybe": "MÊI-bi",
  "menu": "MÉ-niu", "more": "mór", "mostly": "MÔUST-li", "moving": "MÚ-ving", "much": "mâtch", "music": "MIÚ-zic", "new": "nu", "next": "nécst",
  "nice": "nais", "often": "Ó-fen", "okay": "ôu-KÊI", "one": "uân", "or": "ór", "order": "ÓR-der", "orders": "ÓR-derz", "passport": "PÉS-port",
  "people": "PÍ-pol", "percent": "per-SÉNT", "pick": "pic", "pipeline": "PÁIP-lain", "plan": "plén", "plans": "plénz", "platform": "PLÉT-form",
  "player": "PLÊI-er", "playing": "PLÊI-ing", "prefer": "pri-FÂR", "problem": "PRÓ-blem", "problems": "PRÓ-blemz", "proud": "praud",
  "purpose": "PÂR-pos", "quality": "KUÓ-li-ri", "quickly": "KUÍ-cli", "real": "ril", "really": "RÍ-li", "reason": "RÍ-zon", "receipt": "ri-SÍT",
  "recommend": "ré-co-MÉND", "result": "ri-ZÂLT", "retail": "RÍ-teil", "rows": "rôuz", "rules": "rulz", "run": "rân", "runs": "rânz",
  "sales": "seilz", "sandwich": "SÉND-uitch", "scale": "skeil", "sends": "séndz", "sense": "séns", "she": "shi", "smart": "smart",
  "something": "SÂM-thing", "soon": "sun", "sorry": "SÓ-ri", "speaking": "SPÍ-king", "start": "start", "starting": "STÁR-ting", "store's": "stórz",
  "streaming": "STRÍ-ming", "strong": "stróng", "studying": "STÂ-di-ing", "system": "SÍS-tem", "tell": "tél", "terminal": "TÂR-mi-nal",
  "tested": "TÉS-tid", "thank": "thénk", "thanks": "thénks", "their": "dér", "there": "dér", "there's": "dérz", "they're": "dér", "through": "thru",
  "tip": "tip", "too": "tu", "tools": "tulz", "transform": "trens-FÓRM", "turn": "târn", "twenty": "TUÉN-ti", "understand": "ân-der-STÉND",
  "until": "ân-TÍL", "up": "âp", "updates": "âp-DÊITS", "usually": "IÚ-ju-a-li", "visa": "VÍ-za", "visit": "VÍ-zit", "walk": "uók",
  "warehouse": "UÉR-haus", "watched": "uótcht", "we'll": "uíl", "we're": "uír", "weekend": "UÍK-énd", "well": "uél", "what's": "uâts", "when": "uén",
  "which": "uítch", "without": "ui-THÁUT", "would": "uud", "yeah": "iéa", "year": "íir", "years": "íirz", "yep": "iép", "yes": "iés",
  "you're": "iór", "your": "iór", "yourself": "ior-SÉLF", "has": "réz", "doesn't": "DÂ-zent", "don't": "dôunt", "didn't": "DÍ-dent",
  "isn't": "Í-zent", "can't": "quént", "working": "UÂR-king", "works": "uârks", "goes": "gôuz", "he's": "riz", "she's": "shiz", "using": "IÚ-zing",
  "used": "iúzd", "building": "BÍL-ding", "old": "ôuld", "agree": "a-GRÍ", "depends": "di-PÉNDZ", "information": "in-for-MÊI-shan",
  "experience": "ics-PÍ-ri-ens", "developer": "di-VÉ-lo-per", "manager": "MÉ-na-djer", "meeting": "MÍ-ting", "meetings": "MÍ-tingz",
  "month": "mânth", "tomorrow": "tu-MÓ-rôu", "today": "tu-DÊI", "yesterday": "IÉS-ter-dei", "always": "ÓL-ueiz", "sometimes": "SÂM-taimz",
  "never": "NÉ-ver", "also": "ÓL-sôu", "other": "Â-der", "these": "diz", "those": "dôuz", "them": "dém", "than": "dén", "help": "rélp",
  "home": "rôum", "live": "liv", "family": "FÉ-mi-li", "money": "MÂ-ni", "question": "KUÉS-tchan", "world": "uârld", "word": "uârd", "try": "trai",
  "find": "faind", "give": "guiv", "say": "sei", "see": "si", "were": "uâr", "been": "bin", "being": "BÍ-ing", "if": "if", "all": "ól"
};
// Uma dica por palavra: o ponto em que brasileiros mais costumam tropeçar.
window.pronTip = w => {
  if (/^(the|that|that's|then|they|they're|this|these|those|there|there's|their|them|than|other|another|together|mother|father|brother|weather)$/.test(w)) return 'TH com voz: ponta da língua entre os dentes, quase um "d".';
  if (/th|^s3$/.test(w)) return 'TH: ponta da língua entre os dentes e sopre. Não é "f" nem "t".';
  if (w === 'our' || w.startsWith('hour')) return w === 'our' ? 'Na fala rápida, soa quase "ar".' : 'O "h" não se diz.';
  if (/^(checked|worked|reduced)$/.test(w)) return 'Diga o "-ed" como um "t" curto no final. Não crie uma sílaba nova nem ponha "i" depois.';
  if (w === 'failed') return 'Sim, diga o "d" no final: uma sílaba só, "feild". Curto, sem "i" depois (não é "fêilidi"). Em "failed jobs", ele quase se junta ao "dj" de "jobs".';
  if (w === 'applied') return 'Sim, diga o "d" no final, curto e sem "i" depois: a-PLÁID.';
  if (w === 'migrated') return 'Aqui o "-ed" vira a sílaba "id", porque o verbo termina em "t". O "d" final é curto.';
  if (/^(data|water|better)$/.test(w)) return 'O "t" vira um "r" rápido, como em "caro".';
  if (/^h(?!onest)/.test(w) || w === 'who') return 'O "h" é só um sopro leve, um "r" de "rato" bem fraco.';
  if (/^(sp|st|sc)/.test(w)) return 'Comece direto no "s", sem dizer "is" antes.';
  if (/^r/.test(w)) return 'R americano: enrole a língua para trás sem tocar no céu da boca. Não é o "r" de "rato".';
  if (/ing$/.test(w)) return 'O "g" final quase não se ouve: termine pelo nariz, como em "sim".';
  if (/(tch|ch|ge)$/.test(w)) return 'Diga o som final, curto, sem um "i" depois.';
  if (/[a-z][bdgkpt]$|ke$|te$/.test(w)) { const c = w.replace(/e$/, '').slice(-1); return `Diga o "${c}" do final, curto, sem um "i" depois.`; }
  if (/m$|[a-z]me$|n$|ne$/.test(w) && w !== 'me') return /m$|me$/.test(w) ? 'Feche os lábios no "m" final.' : 'Encoste a língua no céu da boca no "n" final.';
  if (/r[a-z]?$|re$/.test(w) && w.length > 2) return 'No "r", enrole a língua para trás.';
  return '';
};
