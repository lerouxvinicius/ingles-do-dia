// Como dizer cada palavra das frases da aba Falar, no inglês americano, escrito com sons do português.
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
  "won": "uân", "work": "uârk", "worked": "uârkt", "worries": "UÂ-riz", "you": "iú"
};
// Uma dica por palavra: o ponto em que brasileiros mais costumam tropeçar.
window.pronTip = w => {
  if (/^(the|that|that's|then|they|this)$/.test(w)) return 'TH com voz: ponta da língua entre os dentes, quase um "d".';
  if (/th|^s3$/.test(w)) return 'TH: ponta da língua entre os dentes e sopre. Não é "f" nem "t".';
  if (w === 'our' || w.startsWith('hour')) return w === 'our' ? 'Na fala rápida, soa quase "ar".' : 'O "h" não se diz.';
  if (/^(checked|worked|reduced)$/.test(w)) return 'Uma sílaba a menos do que parece: o "-ed" soa só "t".';
  if (/^(applied|failed)$/.test(w)) return 'O "-ed" soa só "d", sem criar outra sílaba.';
  if (/^(data|water|better)$/.test(w)) return 'O "t" vira um "r" rápido, como em "caro".';
  if (/^h/.test(w) || w === 'who') return 'O "h" é só um sopro leve, um "r" de "rato" bem fraco.';
  if (/^(sp|st|sc)/.test(w)) return 'Comece direto no "s", sem dizer "is" antes.';
  if (/^r/.test(w)) return 'R americano: enrole a língua para trás sem tocar no céu da boca. Não é o "r" de "rato".';
  if (/ing$/.test(w)) return 'O "g" final quase não se ouve: termine pelo nariz, como em "sim".';
  if (/(tch|ch|ge)$/.test(w)) return 'Termine seco, sem um "i" no fim.';
  if (/[a-z][bdgkpt]$|ke$|te$/.test(w)) return 'Termine seco na última consoante, sem um "i" no fim.';
  if (/m$|[a-z]me$|n$|ne$/.test(w) && w !== 'me') return /m$|me$/.test(w) ? 'Feche os lábios no "m" final.' : 'Encoste a língua no céu da boca no "n" final.';
  if (/r[a-z]?$|re$/.test(w) && w.length > 2) return 'No "r", enrole a língua para trás.';
  return '';
};
