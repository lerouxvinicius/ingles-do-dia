// Banco de lições. Cada lição: foco, conceito, vocabulário, diálogo, perguntas,
// frases para repetir (shadowing), perguntas para responder e exercícios com gabarito.
// Para adicionar lições, acrescente objetos no mesmo formato ao fim da lista.
window.LESSONS = [
{
  focus: "Gramática", title: "Falar da sua rotina de trabalho",
  concept: {
    name: "Presente simples para rotina",
    explain: "Use o presente simples para o que você faz sempre: rotina, trabalho, hábitos. Com he, she e it, o verbo ganha -s (she works). Para perguntar, comece com do ou does (Do you use Spark?).",
    examples: [["I work as a data engineer.","Eu trabalho como engenheiro de dados."],["I build and maintain data pipelines.","Eu construo e mantenho pipelines de dados."],["Every morning, I check the dashboards.","Toda manhã, eu confiro os dashboards."],["My team uses Airflow and Spark.","Meu time usa Airflow e Spark."],["What do you do at work?","O que você faz no trabalho?"]],
    pron: "\"Works\" soa como \"uórks\", com o s final curto. No inglês americano, o t de \"data\" vira um r rápido: \"dêira\"."
  },
  vocab: [["pipeline","PÁIP-lain","fluxo de dados","I built a pipeline that loads sales data."],["to maintain","tu mein-TEIN","manter","I maintain our data warehouse."],["I'm in charge of","aim in TCHARDJ ov","sou responsável por","I'm in charge of the ingestion layer."],["a typical day","a TÍ-pi-col dei","um dia normal","On a typical day, I check failed jobs."],["to handle","tu RÉN-dol","lidar com","I handle data quality issues."]],
  dialog: [["Interviewer","Hi, thanks for joining. So, tell me a little about what you do."],["Candidate","Sure. I'm a data engineer, and I'm in charge of our ingestion pipelines."],["Interviewer","Okay. What does a typical day look like for you?"],["Candidate","Well, every morning I check the failed jobs. Then I work on new pipelines with my team."],["Interviewer","And what tools do you use?"],["Candidate","Mostly Airflow, Spark and dbt. Our data warehouse is on BigQuery."]],
  questions: [["What is the candidate in charge of?","The ingestion pipelines."],["What does the candidate do every morning?","Checks the failed jobs."],["Name two tools the team uses.","Airflow, Spark or dbt."]],
  repeat: ["I work as a data engineer.","I'm in charge of our data pipelines.","Every morning, I check the failed jobs.","My team uses Airflow and Spark.","What does a typical day look like?"],
  prompts: [["Tell me about yourself. What do you do?","I'm a data engineer. I build and maintain data pipelines for the analytics team."],["What does a typical day look like for you?","On a typical day, I check the dashboards, fix failed jobs and then work on new pipelines."],["What tools does your team use?","We mostly use Python, SQL, Airflow and Spark."]],
  exercises: [["Complete: My team ___ (use) Spark every day.",["uses"],"My team uses Spark every day."],["Traduza: Eu sou responsável pelos pipelines de dados.",["i'm in charge of the data pipelines","i am in charge of the data pipelines","i'm responsible for the data pipelines","i am responsible for the data pipelines"],"I'm in charge of the data pipelines."],["Corrija: She work with Python and SQL.",["she works with python and sql"],"She works with Python and SQL."],["Pergunta: ___ you use dbt at work?",["do"],"Do you use dbt at work?"]]
},
{
  focus: "Vocabulário", title: "10 termos para entrevista de dados",
  concept: null,
  vocab: [["data warehouse","DÊI-ra UÉR-haus","armazém de dados","Our data warehouse runs on Snowflake."],["ingestion","in-DJÉS-tchan","ingestão (entrada de dados)","I built the ingestion layer for our CRM data."],["batch","bétch","lote (processamento em lote)","We run batch jobs every night."],["streaming","STRÍ-ming","processamento em tempo real","We use Kafka for streaming events."],["to scale","tu SKEIL","escalar, crescer","The pipeline had to scale to billions of rows."],["latency","LÊI-ten-si","atraso, tempo de resposta","We reduced latency from hours to minutes."],["stakeholder","STEIK-hôul-der","parte interessada","I meet with stakeholders every week."],["data quality","DÊI-ra KUÓ-li-ri","qualidade dos dados","I added data quality checks to every table."],["to troubleshoot","tu TRÂ-bol-shut","investigar e resolver problemas","I troubleshoot failed jobs in Airflow."],["trade-off","TRÊID-óf","escolha com prós e contras","There's a trade-off between cost and speed."]],
  dialog: [["Interviewer","Have you worked with streaming data?"],["Candidate","Yes, a bit. Most of our pipelines are batch, but we use Kafka for some events."],["Interviewer","Why not use streaming for everything?"],["Candidate","It's a trade-off. Streaming lowers latency, but it costs more and it's harder to maintain."],["Interviewer","Makes sense. How do you handle data quality?"],["Candidate","We run checks on every table, and I troubleshoot anything that fails."]],
  questions: [["Are most of their pipelines batch or streaming?","Batch."],["What is the trade-off with streaming?","Lower latency, but higher cost and harder to maintain."],["What do they run on every table?","Data quality checks."]],
  repeat: ["Most of our pipelines are batch.","It's a trade-off between cost and speed.","We reduced latency from hours to minutes.","I troubleshoot failed jobs.","I meet with stakeholders every week."],
  prompts: [["Do you work with batch or streaming data?","Mostly batch. We run jobs every night, but we use streaming for a few real-time events."],["How do you handle data quality?","I add checks to the main tables, and I get an alert when something fails."]],
  exercises: [["Qual palavra significa \"atraso, tempo de resposta\"?",["latency"],"latency"],["Traduza: Existe uma escolha entre custo e velocidade.",["there's a trade-off between cost and speed","there is a trade-off between cost and speed"],"There's a trade-off between cost and speed."],["Complete: We run ___ jobs every night. (lote)",["batch"],"We run batch jobs every night."],["Crie uma frase sua com \"stakeholder\".",[],"I talk to stakeholders to understand what data they need."]]
},
{
  focus: "Situação nos EUA", title: "Imigração e alfândega no aeroporto",
  concept: {
    name: "Respostas curtas e diretas",
    explain: "No aeroporto, o oficial faz perguntas rápidas. Responda curto e completo: comece pela resposta e acrescente um detalhe. Não precisa de frases longas.",
    examples: [["I'm here for work.","Estou aqui a trabalho."],["I'm staying for two weeks.","Vou ficar duas semanas."],["I'm staying at a hotel downtown.","Vou ficar num hotel no centro."],["I have nothing to declare.","Não tenho nada a declarar."],["Could you repeat that, please?","Pode repetir, por favor?"]],
    pron: "\"Declare\" soa \"di-CLÉR\". Em \"Could you\", as palavras se juntam: \"cudja\"."
  },
  vocab: [["purpose of your visit","PÂR-pos ov iór VÍ-zit","motivo da viagem","What's the purpose of your visit?"],["to declare","tu di-CLÉR","declarar","Do you have anything to declare?"],["baggage claim","BÉ-guidj cleim","esteira de bagagem","Where is the baggage claim?"],["customs","CÂS-toms","alfândega","We went through customs quickly."],["connecting flight","co-NÉC-ting flait","voo de conexão","I have a connecting flight to Denver."]],
  dialog: [["Officer","Good afternoon. Passport, please. What's the purpose of your visit?"],["Traveler","I'm here for work. I'm starting a new job."],["Officer","How long are you staying?"],["Traveler","I'm moving here. I have an immigrant visa."],["Officer","Okay. Do you have anything to declare?"],["Traveler","No, nothing to declare. Just clothes and my laptop."]],
  questions: [["Why is the traveler in the US?","For work, starting a new job."],["How long is the traveler staying?","He's moving there, with an immigrant visa."],["What is in the traveler's bags?","Clothes and a laptop."]],
  repeat: ["I'm here for work.","I'm staying for two weeks.","I have nothing to declare.","Where is the baggage claim?","Could you repeat that, please?"],
  prompts: [["What's the purpose of your visit?","I'm here for work."],["Where are you staying?","I'm staying at a hotel downtown."],["Do you have anything to declare?","No, I have nothing to declare."]],
  exercises: [["Traduza: Pode repetir, por favor?",["could you repeat that please","can you repeat that please","could you repeat please"],"Could you repeat that, please?"],["Complete: I have nothing to ___.",["declare"],"I have nothing to declare."],["Qual é a palavra para \"alfândega\"?",["customs"],"customs"],["Responda: How long are you staying?",[],"I'm staying for two weeks."]]
},
{
  focus: "Entrevista", title: "Seu pitch: Tell me about yourself",
  concept: {
    name: "Pitch em 3 partes: presente, passado, futuro",
    explain: "Organize sua apresentação em três blocos: o que você faz hoje (presente), o que você já fez de importante (passado) e o que você busca agora (futuro). Use conectores simples para ligar: before that, now, that's why.",
    examples: [["Right now, I'm a data engineer at a retail company.","Hoje, sou engenheiro de dados numa empresa de varejo."],["I build pipelines that feed our dashboards.","Construo pipelines que alimentam nossos dashboards."],["Before that, I worked as a data analyst.","Antes disso, trabalhei como analista de dados."],["Now I'm looking for a remote role on an international team.","Agora busco uma vaga remota num time internacional."],["That's why I applied for this position.","Por isso me candidatei a esta vaga."]],
    pron: "\"Position\" soa \"po-ZÍ-shan\". \"That's why\" junta: \"déts-uái\"."
  },
  vocab: [["right now","rait NAU","atualmente","Right now, I work on the data platform team."],["before that","bi-FÓR dét","antes disso","Before that, I was a BI analyst."],["to look for","tu LUK for","procurar","I'm looking for a new challenge."],["role","rôul","cargo, função","I'm interested in this role."],["background","BÉC-graund","formação, experiência","I have a background in SQL and Python."]],
  dialog: [["Interviewer","So, tell me about yourself."],["Candidate","Sure. Right now, I'm a data engineer at a retail company in Brazil."],["Candidate","I build pipelines that feed our sales dashboards. Before that, I worked as a data analyst for three years."],["Interviewer","And why are you looking for a new role?"],["Candidate","I want to work on an international team and on bigger data problems. That's why I applied."]],
  questions: [["What does the candidate do right now?","Data engineer at a retail company."],["What did the candidate do before?","Data analyst for three years."],["Why is the candidate looking for a new role?","To work on an international team and bigger data problems."]],
  repeat: ["Right now, I'm a data engineer.","Before that, I worked as a data analyst.","I'm looking for a remote role.","That's why I applied for this position.","I have a background in SQL and Python."],
  prompts: [["Tell me about yourself.","Right now, I'm a data engineer. I build pipelines with Python and Airflow. Before that, I worked as an analyst. Now I'm looking for a remote role on an international team."],["Why are you looking for a new role?","I want to grow, work with bigger data and join an international team."]],
  exercises: [["Complete: ___ that, I worked as an analyst. (antes)",["before"],"Before that, I worked as an analyst."],["Traduza: Estou procurando uma vaga remota.",["i'm looking for a remote role","i am looking for a remote role","i'm looking for a remote job","i am looking for a remote job","i'm looking for a remote position"],"I'm looking for a remote role."],["Corrija: I am work with data since 2019.",["i have worked with data since 2019","i've worked with data since 2019","i have been working with data since 2019","i've been working with data since 2019"],"I've worked with data since 2019."],["Escreva seu pitch em 3 frases (presente, passado, futuro).",[],"Right now, I'm a data engineer. Before that, I was an analyst. Now I'm looking for a remote role."]]
},
{
  focus: "Conversa livre", title: "Falar de um jogo da NBA",
  concept: {
    name: "Passado simples para contar o jogo",
    explain: "Para contar um jogo que já aconteceu, use o passado. Verbos regulares ganham -ed (played, scored). Alguns são irregulares: win vira won, lose vira lost, make vira made.",
    examples: [["The Lakers won last night.","Os Lakers venceram ontem à noite."],["They lost by five points.","Eles perderam por cinco pontos."],["He scored thirty points.","Ele fez trinta pontos."],["It was a close game.","Foi um jogo apertado."],["Did you watch the game?","Você assistiu ao jogo?"]],
    pron: "\"Won\" soa igual a \"one\": \"uân\". \"Scored\" soa \"scórd\", sem o e."
  },
  vocab: [["to score","tu SCÓR","marcar ponto","He scored 30 points."],["close game","clôuss guêim","jogo apertado","It was a close game until the end."],["three-pointer","THRI-póin-ter","cesta de três","She hit a three-pointer to win."],["overtime","ÔU-ver-taim","prorrogação","The game went to overtime."],["playoffs","PLÊI-ófs","mata-mata","They made the playoffs this year."]],
  dialog: [["Friend","Did you watch the game last night?"],["You","Yeah, I did! It was a close game."],["Friend","I know! It went to overtime, right?"],["You","Yeah. Then he hit a three-pointer and they won by two."],["Friend","Do you think they're going to make the playoffs?"],["You","I hope so. They're playing really well right now."]],
  questions: [["How was the game?","It was a close game."],["Did the game go to overtime?","Yes, it did."],["How did they win?","A three-pointer; they won by two."]],
  repeat: ["Did you watch the game last night?","It was a close game.","The game went to overtime.","They won by two points.","He hit a three-pointer."],
  prompts: [["Did you watch any game this week? How was it?","Yes, I watched the Celtics game. It was a close game and they won by three."],["Who is your favorite player and why?","My favorite player is Steph Curry, because he makes so many three-pointers."]],
  exercises: [["Passado de \"win\":",["won"],"won"],["Traduza: Foi um jogo apertado.",["it was a close game"],"It was a close game."],["Corrija: They lose yesterday.",["they lost yesterday"],"They lost yesterday."],["Conte um jogo que você viu em 2 frases.",[],"I watched the Lakers game. They won by ten points."]]
},
{
  focus: "Revisão", title: "Revisão da semana 1",
  concept: {
    name: "Juntar frases curtas com and, but, so, because",
    explain: "Para parar de travar, fale frases curtas e ligue com conectores. And soma, but contrasta, so mostra consequência, because explica o motivo.",
    examples: [["I work with data, and I love it.","Trabalho com dados e adoro."],["The job failed, so I checked the logs.","O job falhou, então conferi os logs."],["I use Spark because the data is big.","Uso Spark porque os dados são grandes."],["It was fast, but it was expensive.","Foi rápido, mas foi caro."],["I'm studying English because I want to work abroad.","Estudo inglês porque quero trabalhar fora."]],
    pron: "\"Because\" no dia a dia vira \"cuz\". \"And\" quase some: \"n\"."
  },
  vocab: [["abroad","a-BRÓD","no exterior","I want to work abroad."],["to fail","tu FEIL","falhar","The job failed last night."],["logs","lógz","registros","I checked the logs."],["expensive","ics-PÉN-siv","caro","Streaming is more expensive."],["to improve","tu im-PRÚV","melhorar","I want to improve my English."]],
  dialog: [["Friend","Why are you studying English so much?"],["You","Because I want to work abroad, so I need to speak better."],["Friend","Is it hard?"],["You","Reading is easy, but listening is hard."],["Friend","What do you do to improve?"],["You","I study every day, and I practice speaking out loud."]],
  questions: [["Why is the person studying English?","To work abroad."],["What is hard for them?","Listening."],["What do they do to improve?","Study every day and practice speaking out loud."]],
  repeat: ["I want to work abroad, so I need to speak better.","Reading is easy, but listening is hard.","The job failed, so I checked the logs.","I use Spark because the data is big.","I study every day, and I practice out loud."],
  prompts: [["Why are you learning English?","Because I want to work abroad, so I need to speak better."],["What is easy and what is hard for you in English?","Reading is easy, but listening and speaking are hard."]],
  exercises: [["Complete: The job failed, ___ I checked the logs.",["so"],"The job failed, so I checked the logs."],["Complete: Reading is easy, ___ listening is hard.",["but"],"Reading is easy, but listening is hard."],["Traduza: Estudo inglês porque quero trabalhar fora.",["i study english because i want to work abroad","i'm studying english because i want to work abroad","i am studying english because i want to work abroad"],"I study English because I want to work abroad."],["Escreva 2 frases sobre seu trabalho usando \"so\".",[],"The dashboard was slow, so I optimized the query."]]
},
{
  focus: "Gramática", title: "Contar o que você fez num projeto",
  concept: {
    name: "Passado simples para projetos",
    explain: "Em entrevistas, você conta projetos que já terminaram. Use o passado: built, created, migrated, reduced. Para perguntar no passado, use did + verbo normal (Did you use Spark?).",
    examples: [["I built a pipeline for sales data.","Construí um pipeline para dados de vendas."],["We migrated our data to the cloud.","Migramos nossos dados para a nuvem."],["I reduced the processing time by 50%.","Reduzi o tempo de processamento em 50%."],["The project took three months.","O projeto levou três meses."],["Did you work alone or with a team?","Você trabalhou sozinho ou com um time?"]],
    pron: "\"Migrated\" e \"created\" terminam em \"-tid\" (MÁI-grei-tid). \"Reduced\" termina em \"-st\" (ri-DÚST)."
  },
  vocab: [["to migrate","tu MÁI-greit","migrar","We migrated to AWS."],["to reduce","tu ri-DÚS","reduzir","I reduced costs by 30%."],["to take (time)","tu teik","levar (tempo)","It took two months."],["outcome","ÁUT-câm","resultado","The outcome was a faster dashboard."],["legacy","LÉ-ga-si","sistema antigo","We replaced a legacy system."]],
  dialog: [["Interviewer","Tell me about a project you're proud of."],["Candidate","Last year, we migrated our legacy pipelines to the cloud."],["Interviewer","What was your role?"],["Candidate","I rebuilt the ingestion jobs in Airflow and tested the data."],["Interviewer","What was the outcome?"],["Candidate","We reduced processing time by half, and costs went down too."]],
  questions: [["What did they migrate?","Legacy pipelines to the cloud."],["What was the candidate's role?","Rebuilt ingestion jobs in Airflow and tested the data."],["What was the outcome?","Processing time cut by half, and lower costs."]],
  repeat: ["We migrated our pipelines to the cloud.","I rebuilt the ingestion jobs.","We reduced processing time by half.","The project took three months.","What was the outcome?"],
  prompts: [["Tell me about a project you're proud of.","Last year, I built a pipeline for sales data. It took two months, and now the dashboard updates every hour."],["What was the result of that project?","We reduced the processing time by 40%, and the business team got data faster."]],
  exercises: [["Passado de \"build\":",["built"],"built"],["Complete: The project ___ (take) three months.",["took"],"The project took three months."],["Corrija: Did you used Python?",["did you use python"],"Did you use Python?"],["Conte um projeto seu em 3 frases no passado.",[],"I built a pipeline for finance data. It took one month. Now reports are ready every morning."]]
},
{
  focus: "Vocabulário", title: "10 expressões do dia a dia nos EUA",
  concept: null,
  vocab: [["Can I get…?","can ai GUÉT","Pode me ver…? (pedido educado)","Can I get a coffee, please?"],["for here or to go","for RÍR or tu GÔU","comer aqui ou levar","Is that for here or to go?"],["the check","dê tchék","a conta (restaurante)","Can we get the check, please?"],["receipt","ri-SÍT","nota, recibo","Do you need a receipt?"],["to tip","tu TIP","dar gorjeta","People usually tip 18 to 20 percent."],["How's it going?","haus it GÔU-ing","Tudo bem?","Hey, how's it going?"],["No worries.","nôu UÂ-riz","Sem problema.","Sorry I'm late. No worries!"],["I'll take it.","ail TÊIK it","Vou levar.","It fits well. I'll take it."],["Do you take cards?","du iu teik CARDZ","Aceita cartão?","Do you take cards here?"],["What do you recommend?","uát du iu re-co-MÉND","O que você recomenda?","What do you recommend on the menu?"]],
  dialog: [["Cashier","Hi, how's it going? What can I get for you?"],["You","Good, thanks. Can I get a large coffee and a bagel?"],["Cashier","Sure. For here or to go?"],["You","To go, please. Do you take cards?"],["Cashier","Yep. Do you need a receipt?"],["You","No, I'm good. Thanks!"]],
  questions: [["What did the customer order?","A large coffee and a bagel."],["Is it for here or to go?","To go."],["Does the customer want a receipt?","No."]],
  repeat: ["Can I get a large coffee, please?","To go, please.","Do you take cards?","Can we get the check, please?","No worries."],
  prompts: [["Hi, what can I get for you?","Can I get a coffee and a sandwich, please?"],["For here or to go?","For here, please."]],
  exercises: [["Como pedir a conta no restaurante?",["can we get the check please","can i get the check please","could we get the check please","the check please"],"Can we get the check, please?"],["Traduza: Sem problema.",["no worries","no problem"],"No worries."],["Qual é a palavra para \"recibo\"?",["receipt"],"receipt"],["Peça algo numa cafeteria do seu jeito.",[],"Hi! Can I get a cappuccino to go, please?"]]
},
{
  focus: "Situação nos EUA", title: "Uber e restaurante",
  concept: {
    name: "Pedidos educados com could e would like",
    explain: "Para pedir algo com educação, use Could you…? ou I'd like…. Soa natural e gentil, sem parecer uma ordem.",
    examples: [["Could you drop me off here?","Pode me deixar aqui?"],["Could you turn up the AC?","Pode aumentar o ar?"],["I'd like a table for two.","Queria uma mesa para dois."],["I'd like the chicken, please.","Vou querer o frango, por favor."],["Could we have some water?","Pode trazer água?"]],
    pron: "\"I'd like\" soa \"aid láik\". \"Could you\" vira \"cudja\"."
  },
  vocab: [["to drop off","tu dróp ÓF","deixar (alguém em algum lugar)","Could you drop me off at the corner?"],["pick-up","PIC-âp","ponto de embarque","I'm at the pick-up area."],["reservation","re-zer-VÊI-shan","reserva","I have a reservation for 7 p.m."],["server","SÂR-ver","garçom ou garçonete","Our server was really nice."],["to split","tu SPLIT","dividir (a conta)","Can we split the check?"]],
  dialog: [["Driver","Hi, are you Vinicius?"],["You","Yes, that's me. I'm going to the airport."],["Driver","Sure. Which terminal?"],["You","Terminal B, please. Could you turn down the music a little?"],["Driver","No problem. We'll be there in about twenty minutes."],["You","Great, thank you."]],
  questions: [["Where is the passenger going?","To the airport, Terminal B."],["What does the passenger ask the driver?","To turn down the music."],["How long is the ride?","About twenty minutes."]],
  repeat: ["Could you drop me off here?","I'd like a table for two.","I have a reservation for seven.","Could we have some water, please?","Can we split the check?"],
  prompts: [["Hi! Do you have a reservation?","Yes, I have a reservation for two at seven."],["What would you like to order?","I'd like the chicken, please, and a glass of water."]],
  exercises: [["Complete: I'd ___ a table for two.",["like"],"I'd like a table for two."],["Traduza: Pode me deixar aqui?",["could you drop me off here","can you drop me off here"],"Could you drop me off here?"],["Corrija: I want the chicken. (mais educado)",["i'd like the chicken","i would like the chicken","i'd like the chicken please","could i have the chicken"],"I'd like the chicken, please."],["Peça ao motorista para abrir o porta-malas.",[],"Could you open the trunk, please?"]]
},
{
  focus: "Entrevista", title: "Explicar um pipeline que você construiu",
  concept: {
    name: "Sequência com first, then, after that, finally",
    explain: "Para explicar um pipeline, conte as etapas em ordem: de onde vêm os dados, o que você faz com eles e onde eles chegam. Ligue as etapas com first, then, after that e finally.",
    examples: [["First, we extract data from the API.","Primeiro, extraímos dados da API."],["Then, we load it into S3.","Depois, carregamos no S3."],["After that, dbt transforms the data.","Em seguida, o dbt transforma os dados."],["Finally, the dashboard reads from the warehouse.","Por fim, o dashboard lê do warehouse."],["The whole pipeline runs every hour.","O pipeline inteiro roda a cada hora."]],
    pron: "\"Extract\" soa \"ics-TRÉCT\". \"Finally\" soa \"FÁI-na-li\"."
  },
  vocab: [["to extract","tu ics-TRÉCT","extrair","We extract data from three APIs."],["to load","tu LÔUD","carregar","We load the files into S3."],["to transform","tu trans-FÓRM","transformar","dbt transforms the raw data."],["raw data","ró DÊI-ra","dados brutos","Raw data lands in the bronze layer."],["to schedule","tu SKÉ-djul","agendar","Airflow schedules the jobs."]],
  dialog: [["Interviewer","Can you walk me through one of your pipelines?"],["Candidate","Sure. First, we extract orders from the store's API."],["Candidate","Then we load the raw data into S3. After that, dbt transforms it in Snowflake."],["Interviewer","How often does it run?"],["Candidate","Airflow schedules it every hour. Finally, the sales dashboard reads the clean tables."]],
  questions: [["Where does the data come from?","The store's API."],["What tool transforms the data?","dbt, in Snowflake."],["How often does the pipeline run?","Every hour."]],
  repeat: ["First, we extract data from the API.","Then, we load the raw data into S3.","After that, dbt transforms the data.","Finally, the dashboard reads the clean tables.","Airflow schedules the jobs every hour."],
  prompts: [["Can you walk me through one of your pipelines?","First, we extract data from our database. Then we load it into the warehouse. After that, we transform it with SQL. Finally, the BI team uses it in dashboards."],["How do you know when a pipeline fails?","Airflow sends an alert to Slack, and I check the logs."]],
  exercises: [["Ordene: finally / first / then / after that",["first then after that finally","first, then, after that, finally"],"first, then, after that, finally"],["Traduza: Carregamos os dados brutos no S3.",["we load the raw data into s3","we loaded the raw data into s3","we load raw data into s3"],"We load the raw data into S3."],["Complete: Airflow ___ the jobs every hour. (agenda)",["schedules","runs"],"Airflow schedules the jobs every hour."],["Explique um pipeline seu em 4 frases com first, then, after that, finally.",[],"First, we extract data. Then we load it. After that, we transform it. Finally, we show it in a dashboard."]]
},
{
  focus: "Conversa livre", title: "Falar de futebol americano (NFL)",
  concept: {
    name: "Opiniões com I think e In my opinion",
    explain: "Para dar opinião sem soar duro, comece com I think, I feel like ou In my opinion. Para concordar: I agree. Para discordar com educação: I'm not so sure.",
    examples: [["I think the Chiefs are the best team.","Acho que os Chiefs são o melhor time."],["In my opinion, their defense is too weak.","Na minha opinião, a defesa deles é fraca demais."],["I feel like they need a new quarterback.","Sinto que eles precisam de um novo quarterback."],["I agree with you.","Concordo com você."],["I'm not so sure about that.","Não tenho tanta certeza disso."]],
    pron: "\"Quarterback\" soa \"CUÓR-ter-béc\". \"Opinion\" soa \"o-PÍ-nian\"."
  },
  vocab: [["touchdown","TÂTCH-daun","touchdown (6 pontos)","He threw two touchdowns."],["quarterback","CUÓR-ter-béc","lançador","The quarterback had a great game."],["defense","DÍ-fens","defesa","Their defense was amazing."],["to throw","tu THRÔU","lançar (passado: threw)","He threw for 300 yards."],["Super Bowl","SÚ-per bôul","final da NFL","Who do you think will win the Super Bowl?"]],
  dialog: [["Coworker","Did you catch the game on Sunday?"],["You","Yeah! The quarterback threw three touchdowns."],["Coworker","I think their defense is the real reason they won."],["You","I'm not so sure. In my opinion, the offense was better."],["Coworker","Fair enough. Who do you think will win the Super Bowl?"],["You","I feel like it's going to be the Chiefs again."]],
  questions: [["How many touchdowns did the quarterback throw?","Three."],["What does the coworker think?","The defense was the reason they won."],["Who will win the Super Bowl, according to you?","The Chiefs."]],
  repeat: ["Did you catch the game on Sunday?","The quarterback threw three touchdowns.","I'm not so sure about that.","In my opinion, the defense was better.","Who do you think will win the Super Bowl?"],
  prompts: [["Who do you think will win the Super Bowl?","I think the Eagles will win, because their defense is really strong."],["Do you prefer the NFL or the NBA? Why?","I prefer the NBA, because the games are faster and I understand the rules better."]],
  exercises: [["Passado de \"throw\":",["threw"],"threw"],["Traduza: Não tenho tanta certeza disso.",["i'm not so sure about that","i am not so sure about that","i'm not sure about that"],"I'm not so sure about that."],["Complete: In my ___, the offense was better.",["opinion"],"In my opinion, the offense was better."],["Dê sua opinião sobre um time em 2 frases.",[],"I think the Lakers are good this year. In my opinion, they need a better defense."]]
},
{
  focus: "Revisão", title: "Planos com going to e revisão da semana 2",
  concept: {
    name: "Going to para planos",
    explain: "Para falar de planos que você já decidiu, use am/is/are + going to + verbo. Na fala, going to vira \"gonna\". Você vai ouvir muito isso de nativos.",
    examples: [["I'm going to apply for remote jobs.","Vou me candidatar a vagas remotas."],["I'm going to practice every day.","Vou praticar todo dia."],["We're going to watch the game tonight.","Vamos assistir ao jogo hoje à noite."],["Are you going to move to the US?","Você vai se mudar para os EUA?"],["It's going to be a busy week.","Vai ser uma semana corrida."]],
    pron: "\"I'm going to\" na fala rápida vira \"áim gâna\". Para ouvir, treine reconhecer \"gonna\"."
  },
  vocab: [["to apply for","tu a-PLÁI for","candidatar-se a","I'm going to apply for this job."],["to move","tu MÚV","mudar-se","We're going to move next year."],["busy","BÍ-zi","ocupado, corrido","It's going to be a busy week."],["goal","gôul","meta","My goal is to work abroad."],["soon","sun","em breve","I'm going to start soon."]],
  dialog: [["Friend","So, what are your plans for next year?"],["You","I'm gonna apply for remote jobs at international companies."],["Friend","Nice! Are you gonna move to the US?"],["You","Maybe later. First, I'm gonna get a remote job from Brazil."],["Friend","That's a smart plan. What's your main goal right now?"],["You","My goal is to speak English without translating in my head."]],
  questions: [["What is the person going to apply for?","Remote jobs at international companies."],["Are they going to move to the US now?","Maybe later; first a remote job from Brazil."],["What is their main goal?","To speak English without translating in their head."]],
  repeat: ["I'm going to apply for remote jobs.","First, I'm gonna get a remote job.","My goal is to work abroad.","It's going to be a busy week.","Are you going to move to the US?"],
  prompts: [["What are your plans for next year?","I'm going to apply for remote jobs, and I'm going to practice English every day."],["What are you going to do this weekend?","I'm going to watch a game and study a little."]],
  exercises: [["Complete: I ___ going to apply for remote jobs.",["am","'m"],"I am going to apply for remote jobs."],["Traduza: Vamos assistir ao jogo hoje à noite.",["we're going to watch the game tonight","we are going to watch the game tonight","we're gonna watch the game tonight"],"We're going to watch the game tonight."],["Corrija: She going to move next year.",["she's going to move next year","she is going to move next year"],"She's going to move next year."],["Escreva 2 planos seus com going to.",[],"I'm going to update my resume. I'm going to apply for three jobs this month."]]
}
];
