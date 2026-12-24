// Correção da resposta livre: regras para erros típicos de brasileiros + corretor Harper, tudo dentro do aparelho.
window.Correct = (() => {
  const base = 'work|live|use|build|like|want|need|have|study|think|know|run|play|speak|learn|help|manage|maintain|create|make|fix|check|write|read|move|load|go|do|get|start|try|meet|watch|love|prefer|understand|believe|handle|finish|take|explain|say|see|send|find|give|improve|change|open|join|travel|develop|test|deliver|process|receive|solve|become|stay';
  const GER = {run: 'running', get: 'getting', use: 'using', have: 'having', make: 'making', manage: 'managing', create: 'creating', write: 'writing', move: 'moving', live: 'living', love: 'loving', believe: 'believing', handle: 'handling', take: 'taking', give: 'giving', improve: 'improving', change: 'changing', solve: 'solving', become: 'becoming', receive: 'receiving'};
  const ing = v => GER[v] || v + 'ing';
  const third = v => ({have: 'has', go: 'goes', do: 'does', study: 'studies', try: 'tries', fix: 'fixes', watch: 'watches', finish: 'finishes', process: 'processes'})[v] || v + 's';
  const PAST = {go: 'went', have: 'had', work: 'worked', use: 'used', build: 'built', make: 'made', do: 'did', get: 'got', watch: 'watched', study: 'studied', start: 'started', fix: 'fixed', run: 'ran', meet: 'met', check: 'checked', create: 'created', learn: 'learned', write: 'wrote', move: 'moved', play: 'played', speak: 'spoke', need: 'needed', want: 'wanted', help: 'helped', load: 'loaded', finish: 'finished', send: 'sent', find: 'found', give: 'gave', join: 'joined', solve: 'solved', change: 'changed', see: 'saw', take: 'took', eat: 'ate', is: 'was', are: 'were', am: 'was'};
  const R = (re, to, why) => ({re, to, why});
  // Cada regra: o que procurar, como corrigir e por quê. A ordem importa.
  const plural = w => /person$/i.test(w) ? w.replace(/person$/i, 'people') : /(s|x|ch|sh)$/i.test(w) ? w + 'es' : /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + 'ies' : w + 's';
  const RULES = [
    R(/\b(supported|managed|led|sponsored) for (?!(?:\w+ )?(?:years?|months?|weeks?|days?|hours?|now|free|example)\b)/gi, (m, a) => a + ' by ', 'Quem faz a ação vem depois de "by": supported by many people.'),
    R(/\bstuding\b/gi, () => 'studying', 'Confira como se escreve esta palavra.'),
    R(/\b(I|we|you|they)(?: am| are|'m|'re) (\w+ing) ((?:\w+ ){0,4}?)since\b/gi, (m, a, v, x) => `${a} have been ${v} ${x}since`, 'Algo que começou antes e continua: I have been working here since 2020.'),
    R(/\b(he|she|it)(?: is|'s) (\w+ing) ((?:\w+ ){0,4}?)since\b/gi, (m, a, v, x) => `${a} has been ${v} ${x}since`, 'Algo que começou antes e continua: She has been working here since 2020.'),
    R(/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/gi, (m, d) => 'on ' + d, 'Com dias da semana, use "on".'),
    R(/\bother (country|company|job|team|project|city|language|person|tool)\b(?<!(?:the|my|our|any|no|some|each|every|his|her|their|your) \w+ \w+)/gi, (m, a) => 'another ' + a, 'No singular, "outro" é "another".'),
    R(new RegExp(`\\b(learning|studying|study|learn|using|use|here|english|sql|spark|python) for (?:to )?(${base})\\b(?= )`, 'gi'), (m, a, v) => `${a} to ${v}`, 'Para dizer "para fazer algo", use só "to".'),
    R(/\bfor to\b/gi, () => 'to', 'Para dizer "para fazer algo", use só "to".'),
    R(/\b(need|needs|needed) of\b/gi, (m, a) => a, '"Need" não leva "of": I need help.'),
    R(/\b(I am|I'm) (boring|interesting|exciting|tiring|confusing)\b/gi, (m, a, b) => `${a} ${b.replace(/ing$/, 'ed')}`, 'Para o que você sente, use -ed: I am bored.'),
    R(/\b(I|we|they|you) (like|love|prefer|hate) (work|learn|build|study|speak|write|read|play|watch|use|help|solve|make|go|live|travel) (?=(?:with|in|on|at|to|from|new|the|a|english|python|sql|data|my|for)\b)/gi, (m, a, l, v) => `${a} ${l} to ${v} `, 'Entre dois verbos, use "to": I like to work.'),
    R(new RegExp(`(^|[.!?] )(where|when|why|how|what) (I|you|we|they) (${base})(?=[^.!]*\\?)`, 'gi'), (m, a, q, p, v) => `${a}${q} do ${p} ${v}`, 'A pergunta precisa de "do": Where do you work?'),
    R(/\ba (person|team|company|project|job|tool) (very|really|so) (\w+)(?=[.,!?]|$)/gi, (m, n, q, x) => `a ${q} ${x} ${n}`, 'O adjetivo vem antes: a very organized person.'),
    R(/\b(don't|doesn't|didn't|do not|did not|does not) (\w+) (none|nothing|nobody|no one|no)\b/gi, (m, a, v, n) => `${a} ${v} ${({none: 'any', no: 'any', nothing: 'anything', nobody: 'anybody', 'no one': 'anyone'})[n.toLowerCase()]}`, 'Só uma negativa por frase: com "don\'t", use any ou anything.'),
    R(/\b(like|likes|love|loves|liked|loved) very much ([^.,!?]+?)(?=[.,!?]|$| (?:and|but|because)\b)/gi, (m, a, x) => `${a} ${x} very much`, '"Very much" vai depois do que você gosta: I like my job very much.'),
    R(new RegExp(`\\b(can|could|will|would|must|should|can't|won't) (${base})e?s\\b`, 'gi'), (m, a, v) => `${a} ${v}`, 'Depois de can, will, must e should, o verbo não leva -s.'),
    R(/\b(?:an? )?(engineer|analyst|scientist) of data\b/gi, (m, a) => `a data ${a}`, 'Em inglês é "a data engineer".'),
    R(/\bpeoples\b/gi, () => 'people', '"People" já é plural.'),
    R(/(^|[.!?] )(how|what|where|when|why|who) (I|you|we|they|he|she|it) (can|could|should|will|would|are|am|is|do)\b(?=[^.!]*\?)/gi, (m, a, q, p, v) => `${a}${q} ${v} ${p}`, 'Na pergunta, o auxiliar vem antes da pessoa: How can I...?'),
    R(/\b(think|believe|know) (is|was)\b/gi, (m, a, v) => `${a} it ${v}`, 'A frase em inglês precisa de sujeito: use "it".'),
    R(/(^|[^\w])(two|three|four|five|six|seven|eight|nine|ten|many|several|[2-9]|\d\d) (bug|job|table|year|month|day|week|hour|minute|pipeline|project|person|team|company|client|language|tool|error|file|report|dashboard|engineer|kid|child|meeting)(?=[.,!?]|$| (?:and|but|in|on|at|for|with|of|from|to|yesterday|today|every|that|which|because|now|last|per|ago|are|were|running)\b)/gi, (m, a, n, w) => `${a}${n} ${/child$/i.test(w) ? 'children' : plural(w)}`, 'Com mais de um, a palavra vai para o plural.'),
    R(/\bthere is (\w+) (years|months|weeks|days)\b/gi, (m, a, b) => `for ${a} ${b}`, 'Para "há três anos", use "for": for three years.'),
    R(/\b(arrive|arrives|arrived|arriving|get|got) (?:in|at|to) home\b/gi, (m, a) => a + ' home', '"Home" não leva "in", "at" nem "to" aqui.'),
    R(/\ba (job|salary|position|company|life|team|future|opportunity) (?:more )?(better|bigger)\b/gi, (m, a, b) => `a ${b} ${a}`, 'O adjetivo vem antes: a better job.'),
    R(/\bhave (a doubt|doubts|some doubts)\b(?= (?:about|on|with)|[.,!?]|$)/gi, (m, a) => 'have ' + (a === 'a doubt' ? 'a question' : a.replace('doubts', 'questions')), '"Dúvida" (pergunta) é "question". "Doubt" é desconfiança.'),
    R(/\b(want|wants|need|needs) (work|live|learn|speak|improve|find|build|use|study|become|travel|move|get|have|go|be|do|make|see|understand|know) (?=\w)(?!(?:from|experience|permit|visa|time|cases)\b)/gi, (m, a, v) => `${a} to ${v} `, 'Entre dois verbos, use "to": I want to work.'),
    R(/\b(I) have (\d\d|twenty|thirty|forty|fifty)([ -](?:one|two|three|four|five|six|seven|eight|nine))? years( old)?(?=[.,!?]|$| and\b)/gi, (m, a, n, u) => `${a} am ${n}${u || ''} years old`, 'Idade em inglês usa o verbo "to be": I am 30 years old.'),
    R(/\b(I am|I'm) agree\b/gi, () => 'I agree', '"Agree" já é o verbo: não leva "am".'),
    R(new RegExp(`\\b(I am|I'm|we are|we're|they are|they're|you are|you're) (${base})\\b(?! (?:in progress|experience|on|now|to)\\b)`, 'gi'), (m, a, v) => a.replace(/ am| are|'m|'re/i, '') + ' ' + v, 'Para rotina, use só o verbo, sem "am/are". Para "estou fazendo agora", use -ing: I\'m working.'),
    R(new RegExp(`\\b(he|she|it) (?:is) (${base})\\b`, 'gi'), (m, a, v) => `${a} ${third(v)}`, 'Para rotina, use só o verbo com -s, sem "is".'),
    R(new RegExp(`\\b(I|you|we|they) (?:no|not) (${base})\\b`, 'gi'), (m, a, v) => `${a} don't ${v}`, 'A negativa precisa de "don\'t" antes do verbo.'),
    R(new RegExp(`\\b(he|she|it) (?:no|not) (${base})s?\\b`, 'gi'), (m, a, v) => `${a} doesn't ${v}`, 'Com he, she e it, a negativa usa "doesn\'t".'),
    R(/\bdoes (I|you|we|they)\b/gi, (m, a) => 'do ' + a, '"Does" é só para he, she e it. Com I, you, we e they, use "do".'),
    R(/\bdo (he|she|it)\b(?! (?:up|out|over|again|all|this|that|to|by|with|in|on|at|every)\b)(?= \w)/gi, (m, a) => 'does ' + a, 'Com he, she e it, a pergunta usa "does".'),
    R(/\bdatas( are\b)?/gi, (m, a) => 'data' + (a ? ' is' : ''), '"Data" não tem plural com -s.'),
    R(/\bpeople (is|was|has)\b/gi, (m, v) => 'people ' + ({is: 'are', was: 'were', has: 'have'})[v.toLowerCase()], '"People" é plural: people are.'),
    R(/\bin (last|next) (week|month|year|night|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, (m, a, b) => `${a} ${b}`, 'Com "last" e "next", não se usa "in".'),
    R(/\b(like|likes|liked) of\b(?! course)/gi, (m, a) => a, '"Like" não leva "of": I like my job.'),
    R(new RegExp(`\\b(can|could|will|would|must|should|can't|won't) to (${base}|be)\\b`, 'gi'), (m, a, v) => `${a} ${v}`, 'Depois de can, will, must e should, o verbo vem sem "to".'),
    R(new RegExp(`\\b(responsible for|interested in|good at|think about|thinking about|instead of) (?:to )?(${base})\\b(?! (?:tools|time|system|center|desk|meetings))`, 'gi'), (m, a, v) => `${a} ${ing(v)}`, 'Depois de preposição (for, in, at, of), o verbo leva -ing.'),
    R(new RegExp(`\\b(want|wants|wanted|need|needs) that (you|he|she|they|we|I|it) (${base})s?\\b`, 'gi'), (m, a, p, v) => `${a} ${({he: 'him', she: 'her', they: 'them', we: 'us', i: 'me'})[p.toLowerCase()] || p} to ${v}`, 'Em inglês é "want + pessoa + to": I want you to help me.'),
    R(/(^|[.!] |\b(?:because) )(is|was) ((?:a|an|the|very|really|not|important|good|easy|hard|difficult|necessary|possible)\b)(?![^.!?]*\?)/gi, (m, a, v, r) => `${a}${a.trim().match(/[a-z]$/i) ? 'it' : 'It'} ${v.toLowerCase()} ${r}`, 'A frase em inglês precisa de sujeito: use "it".'),
    R(/\bthere is (many|several|a lot of|some|few|two|three|four|five|six) (\w+s)\b/gi, (m, a, b) => `there are ${a} ${b}`, 'No plural, use "there are".'),
    R(/\b(a|the|my|our|this) (project|team|pipeline|area|bank|table|job|platform|warehouse|quality) of data\b(?= *(?:[.,!?]|$|and\b|with\b|in\b|for\b|at\b))/gi, (m, a, b) => `${a} data ${b}`, 'Em inglês, o que descreve vem antes: a data project.'),
    R(/\b(am|I'm|he is|he's|she is|she's|as) ((?:senior |junior |data |software )*(?:engineer|developer|analyst|manager|student|teacher|scientist))\b(?! (?:at heart|I|II)\b)/gi, (m, a, b) => `${a} ${/^[aeiou]/i.test(b) ? 'an' : 'a'} ${b}`, 'Antes de profissão, use "a" ou "an".'),
    R(/\bevery (day|week|month|year|night|morning)s\b/gi, (m, a) => 'every ' + a, 'Depois de "every", a palavra fica no singular.'),
    R(/\ball (?:the )?days\b/gi, () => 'every day', '"Todo dia" é "every day".'),
    R(/\bmore (old|young|easy|fast|big|cheap|hard|small|strong|simple|good|bad|better|easier|faster|bigger|cheaper|harder|smaller|stronger)\b/gi, (m, a) => ({old: 'older', young: 'younger', easy: 'easier', fast: 'faster', big: 'bigger', cheap: 'cheaper', hard: 'harder', small: 'smaller', strong: 'stronger', simple: 'simpler', good: 'better', bad: 'worse'})[a.toLowerCase()] || a, 'Palavras curtas ganham -er em vez de "more": easier, faster, better.'),
    R(/\b(explain|explained|explains) (me|you|us|him|her|them)\b(?! to)/gi, (m, a, b) => `${a} to ${b}`, '"Explain" pede "to": explain to me.'),
    R(/\b(listen|listening|listened) (music|podcasts?|songs?|the|my|english)\b/gi, (m, a, b) => `${a} to ${b}`, '"Listen" pede "to": listen to music.'),
    R(/\b(go|went|going|goes) to home\b/gi, (m, a) => a + ' home', '"Go home" não leva "to".'),
    R(/\b(work|working|worked|works) (?:in|with|on|at) (?:the )?home office\b/gi, (m, a) => a + ' from home', '"Home office" em inglês é "work from home".'),
    R(/\bin (?:the )?night\b/gi, () => 'at night', '"À noite" é "at night".'),
    R(/\bduring (\d+|one|two|three|four|five|six|seven|eight|nine|ten|many|some|a few) (days|weeks|months|years|hours|minutes)\b/gi, (m, a, b) => `for ${a} ${b}`, 'Para duração, use "for".'),
    R(/\b(make|makes|made) (a|some) questions?\b/gi, (m, a, b) => `${({make: 'ask', makes: 'asks', made: 'asked'})[a.toLowerCase()]} ${b} question${b.toLowerCase() === 'some' ? 's' : ''}`, '"Fazer uma pergunta" é "ask a question".'),
    R(new RegExp(`(^|[.!] |\\b(?:and|because|but|so) )((?:my|our|the) (?:team|company|manager|boss|pipeline|job|project|client|system|process|table|data warehouse)) (${base}|fail|need)\\b`, 'gi'), (m, a, b, v) => `${a}${b} ${third(v)}`, 'Uma coisa só (team, company, pipeline) pede verbo com -s.'),
    R(/\b((?:the |our |my |some |many |all )?(?:pipelines|jobs|tables|tools|teams|dashboards|projects|companies|files|reports|engineers|clients|games)) (runs|uses|works|needs|fails|has|is|was|helps|takes|goes)\b/gi, (m, a, v) => `${a} ${({has: 'have', is: 'are', was: 'were', goes: 'go'})[v.toLowerCase()] || v.replace(/s$/, '')}`, 'Com o sujeito no plural, o verbo não leva -s.'),
    {re: new RegExp(`\\b(I|we|they|you|he|she) (${Object.keys(PAST).join('|')})\\b`, 'gi'), to: (m, a, v) => `${a} ${PAST[v.toLowerCase()]}`, why: 'Com yesterday, last ou ago, o verbo vai para o passado.', when: s => /\b(yesterday|last (night|week|month|year|weekend)|ago)\b/i.test(s) && !/\b(did|didn't|does|do|can|will|now|today|every|usually|always|will|since)\b/i.test(s)},
  ];
  const HARPER = [
    [/mass noun/i, 'Esta palavra não tem plural em inglês.'], [/form of the verb must agree/i, 'O verbo precisa combinar com o sujeito: com he, she e it, leva -s; com os outros, não.'],
    [/base form of the verb with .did/i, 'Depois de "did" e "didn\'t", o verbo volta à forma simples.'], [/indefinite article/i, 'Use "an" antes de som de vogal e "a" antes de som de consoante.'],
    [/instead of .since/i, 'Para duração, use "for". "Since" é para o ponto em que começou: since 2019.'], [/is redundant/i, 'Esta palavra sobra aqui.'], [/depend on/i, 'Em inglês é "depend on", não "of".'],
  ];
  const SKIP = /^(Spelling|Capitalization|Typo|Readability|Formatting|Punctuation|Style|Enhancement|Regionalism|WordChoice|Word Choice)$/i;
  const INFORMAL = /^(gonna|wanna|gotta|kinda)$/i; // certo na fala
  const keepCase = (from, to) => /^[A-Z]/.test(from) ? to[0].toUpperCase() + to.slice(1) : to;

  let linter = null;
  const load = () => linter || (linter = (async () => {
    const [h, b] = await Promise.all([import('./voz/gram/index.js'), import('./voz/gram/slimBinary.js')]);
    const l = new h.WorkerLinter({binary: b.slimBinary, dialect: h.Dialect.American}); await l.setup(); return l;
  })().catch(e => { linter = null; throw e; }));
  const slow = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

  function rules(text, found) {
    return text.replace(/[^.!?]+[.!?]*\s*/g, sent => {
      for (const r of RULES) {
        if (r.when && !r.when(sent)) continue;
        sent = sent.replace(r.re, (...m) => {
          const to = keepCase(m[0], r.to(...m)); if (to.toLowerCase() === m[0].toLowerCase()) return m[0];
          found.push({from: m[0].trim(), to: to.trim(), why: r.why}); return to;
        });
      }
      return sent;
    });
  }
  // Devolve o texto corrigido, a lista do que mudou e se o corretor completo respondeu.
  const TECH = /^(dbt|sql|nosql|kafka|airflow|databricks|snowflake|bigquery|redshift|pyspark|spark|parquet|backend|frontend|onboarding|datasets?|dataops|devops|lakehouse|datalake|etl|elt|api|apis|github|docker|kubernetes|terraform|python|pandas|scala|redis|postgres|mysql|mongodb|hadoop|looker|tableau|metabase|aws|gcp|azure)$/i;
  // typed: só o texto digitado tem ortografia a conferir; no ditado quem escreve é o app.
  async function run(text, typed) {
    const found = []; let t = text.replace(/\s+/g, ' ').trim().replace(/[’]/g, "'").replace(/\bi\b/g, 'I').replace(/^[a-z]/, c => c.toUpperCase());
    t = rules(t, found); let full = true;
    try {
      const l = await slow(load(), 90000);
      for (let n = 0; n < 6; n++) {
        const hit = (await slow(l.lint(t, {language: 'plaintext'}), 15000)).find(x => (!SKIP.test(x.lint_kind()) || (typed && /^(Spelling|Typo)$/i.test(x.lint_kind()) && /^[a-z']{4,}$/.test(x.get_problem_text()) && !TECH.test(x.get_problem_text()))) && x.suggestions().length && x.suggestions()[0].get_replacement_text().trim() && x.suggestions()[0].get_replacement_text().replace(/\bthe /i, '') !== x.get_problem_text() && !INFORMAL.test(x.get_problem_text()));
        if (!hit) break;
        const s = hit.span(), sg = hit.suggestions()[0], next = await l.applySuggestion(t, hit, sg); if (next === t) break;
        const msg = hit.message(), why = HARPER.find(h => h[0].test(msg));
        found.push({from: t.slice(s.start, s.end), to: sg.get_replacement_text(), why: why ? why[1] : /^(Spelling|Typo)$/i.test(hit.lint_kind()) ? 'Confira como se escreve esta palavra.' : 'Em inglês, esta é a forma mais natural.'}); t = next;
      }
    } catch (e) { full = false; }
    if (!/[.!?]$/.test(t)) t += '.';
    return {text: t, found, full, short: t.split(' ').length < 3};
  }
  return {run, load, _rules: rules};
})();
