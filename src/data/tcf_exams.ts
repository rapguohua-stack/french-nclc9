import {
  ListeningItem,
  ReadingItem,
  SpeakingPrompt,
  WritingPrompt,
} from "@/types";

export const TCF_NCLC_THRESHOLDS = [
  {
    nclc: 7,
    label: "NCLC 7 (EE 底线门槛 / B2)",
    CO: "458–502",
    CE: "453–498",
    EE: "10–11 / 20",
    EO: "10–11 / 20",
  },
  {
    nclc: 8,
    label: "NCLC 8 (稳妥加分 / B2+)",
    CO: "503–522",
    CE: "499–523",
    EE: "12–13 / 20",
    EO: "12–13 / 20",
  },
  {
    nclc: 9,
    label: "NCLC 9 (冲刺高分 / C1)",
    CO: "523–548",
    CE: "524–548",
    EE: "14–15 / 20",
    EO: "14–15 / 20",
  },
  {
    nclc: 10,
    label: "NCLC 10+ (满分梯队 / C1+)",
    CO: "549–699",
    CE: "549–699",
    EE: "16–20 / 20",
    EO: "16–20 / 20",
  },
];

export const LISTENING_ITEMS: ListeningItem[] = [
  {
    id: "co-1",
    level: "B1",
    title: "市政图书馆延长开放时间通知",
    contextZh: "TCF CO 常见公共广播与日常通知场景",
    sentences: [
      {
        id: "co-1-s1",
        fr: "Chers usagers, nous vous informons que la bibliothèque municipale restera désormais ouverte jusqu'à vingt-et-une heures.",
        zh: "亲爱的读者，我们通知您市立图书馆今后将开放至晚上 21 点。",
        keyVocab: "usager (用户), désormais (今后)",
      },
      {
        id: "co-1-s2",
        fr: "Cette mesure vise à faciliter l'accès aux salles d'étude pour les travailleurs et les étudiants.",
        zh: "该举措旨在方便上班族和学生使用自习室。",
        keyVocab: "viser à (旨在), accès (使用权/通道)",
      },
      {
        id: "co-1-s3",
        fr: "Toutefois, le service de prêt fermera trente minutes avant la fermeture complète.",
        zh: "不过，借阅服务将在闭馆前 30 分钟停止。",
        keyVocab: "toutefois (不过), prêt (借阅)",
      },
    ],
    question: "À quelle heure le service de prêt ferme-t-il désormais ?",
    options: ["À 20h00", "À 20h30", "À 21h00", "À 21h30"],
    correctIndex: 1,
    explanationZh:
      "图书馆开放至 21h00，借阅服务提前 30 分钟关闭，即 20h30（vingt heures trente）。",
  },
  {
    id: "co-2",
    level: "B2",
    title: "职场远程办公（Télétravail）政策讨论",
    contextZh: "TCF CO B2/C1 高频社会与职场访谈片段",
    sentences: [
      {
        id: "co-2-s1",
        fr: "Selon une enquête récente, près de soixante pour cent des salariés préfèrent un modèle hybride.",
        zh: "根据最近的一项调查，近 60% 的员工更喜欢混合办公模式。",
        keyVocab: "enquête (调查), salarié (受薪员工)",
      },
      {
        id: "co-2-s2",
        fr: "Bien que le travail à distance réduise le temps de trajet, il risque parfois d'isoler les nouveaux employés.",
        zh: "尽管远程办公减少了通勤时间，但有时可能会让新员工感到孤立。",
        keyVocab: "bien que + 虚拟式 (尽管), trajet (通勤路程)",
      },
      {
        id: "co-2-s3",
        fr: "C'est pourquoi notre direction privilégie deux jours de présence obligatoire au bureau.",
        zh: "正因如此，我们管理层优先采用每周两天必须到岗的制度。",
        keyVocab: "privilégier (优先考虑), présence (到场)",
      },
    ],
    question: "Quel inconvénient du télétravail est mentionné dans l'extrait ?",
    options: [
      "La baisse immédiate des salaires",
      "L'augmentation du temps de trajet",
      "Le risque d'isolement pour les nouveaux arrivants",
      "Le manque d'équipements informatiques",
    ],
    correctIndex: 2,
    explanationZh:
      "原文明确提到：il risque parfois d'isoler les nouveaux employés（可能会孤立新员工），对应选项 C 中的 isolement。",
  },
];

export const READING_ITEMS: ReadingItem[] = [
  {
    id: "ce-1",
    level: "B2",
    title: "La transition vers les transports doux en milieu urbain",
    topicZh: "城市绿色出行与政策改革（TCF 阅读高频同义替换训练）",
    paragraphs: [
      [
        { text: "Face à l'augmentation constante du trafic automobile, " },
        { text: "de nombreuses municipalités", role: "subject" },
        { text: " " },
        { text: "encouragent", role: "verb" },
        { text: " l'adoption des transports doux, tels que le vélo ou la marche. " },
        { text: "En effet", role: "connector" },
        { text: ", " },
        { text: "ces alternatives écologiques", role: "subject" },
        { text: " " },
        { text: "permettent", role: "verb" },
        { text: " non seulement de réduire les émissions polluantes, mais aussi d'améliorer la qualité de vie des habitants." },
      ],
      [
        { text: "Toutefois", role: "connector" },
        { text: ", " },
        { text: "cette évolution", role: "subject" },
        { text: " " },
        { text: "nécessite", role: "verb" },
        { text: " des investissements importants dans les infrastructures sécurisées. " },
        { text: "Par conséquent", role: "connector" },
        { text: ", " },
        { text: "les élus locaux", role: "subject" },
        { text: " " },
        { text: "doivent", role: "verb" },
        { text: " réaménager l'espace public afin de garantir la cohabitation harmonieuse entre cyclistes et automobilistes." },
      ],
    ],
    synonymPairs: [
      {
        original: "l'augmentation constante",
        tcfEquivalent: "la hausse continue",
        meaningZh: "持续增长",
      },
      {
        original: "les municipalités",
        tcfEquivalent: "les autorités locales / les mairies",
        meaningZh: "市政当局",
      },
      {
        original: "réaménager l'espace public",
        tcfEquivalent: "transformer l'environnement urbain",
        meaningZh: "重新规划公共空间",
      },
    ],
    questions: [
      {
        id: "ce-1-q1",
        question: "Quelle est la condition indispensable pour réussir cette transition ?",
        options: [
          "Interdire totalement les voitures en ville",
          "Financer des aménagements sûrs et adaptés",
          "Augmenter le prix des billets de métro",
          "Supprimer les trottoirs pour les piétons",
        ],
        correctIndex: 1,
        explanationZh:
          "原文第二段：nécessite des investissements importants dans les infrastructures sécurisées 与选项 B“Financer des aménagements sûrs”形成精准同义替换。",
      },
    ],
  },
  {
    id: "ce-2",
    level: "C1",
    title: "L'essor de l'intelligence artificielle dans le recrutement",
    topicZh: "人工智能在招聘中的应用与伦理争议（C1 冲刺）",
    paragraphs: [
      [
        { text: "Bien que", role: "connector" },
        { text: " " },
        { text: "les algorithmes de tri", role: "subject" },
        { text: " " },
        { text: "accélèrent", role: "verb" },
        { text: " considérablement l'analyse des candidatures, " },
        { text: "leur utilisation", role: "subject" },
        { text: " " },
        { text: "suscite", role: "verb" },
        { text: " de vives préoccupations éthiques." },
      ],
      [
        { text: "En outre", role: "connector" },
        { text: ", " },
        { text: "plusieurs experts", role: "subject" },
        { text: " " },
        { text: "soulignent", role: "verb" },
        { text: " que les biais historiques intégrés dans les données peuvent involontairement pénaliser certains profils atypiques." },
      ],
    ],
    synonymPairs: [
      {
        original: "susciter de vives préoccupations",
        tcfEquivalent: "provoquer de sérieuses inquiétudes",
        meaningZh: "引发强烈担忧",
      },
      {
        original: "pénaliser certains profils",
        tcfEquivalent: "désavantager certains candidats",
        meaningZh: "使某些求职者处于不利地位",
      },
    ],
    questions: [
      {
        id: "ce-2-q1",
        question: "Que reprochent les experts aux systèmes de recrutement automatisés ?",
        options: [
          "Ils sont beaucoup trop lents pour traiter les CV",
          "Ils risquent de reproduire des discriminations passées",
          "Ils coûtent plus cher que les entretiens en personne",
          "Ils favorisent uniquement les profils atypiques",
        ],
        correctIndex: 1,
        explanationZh:
          "原文“les biais historiques... peuvent pénaliser certains profils”同义替换为“reproduire des discriminations passées”（复制过去的偏见/歧视）。",
      },
    ],
  },
];

export const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: "ee-t1",
    tache: 1,
    title: "Tâche 1：给朋友写信分享搬家与新生活 (60–120 词)",
    minWords: 60,
    maxWords: 120,
    promptFr:
      "Vous venez de déménager dans une nouvelle ville au Canada. Écrivez un courriel à votre ami(e) francophone pour lui décrire votre nouveau logement, votre quartier et l'inviter à venir vous rendre visite.",
    promptZh:
      "你刚搬到加拿大的一座新城市。给你的法语朋友写一封邮件，描述你的新住所、街区环境，并邀请对方来拜访你。",
    checklistZh: [
      "称呼与问候（Salut / Cher ...）",
      "描述住所与街区（至少 2 个形容词）",
      "发出明确邀请（条件式或将来时）",
      "地道结尾（À bientôt / Amitiés）",
    ],
    sampleC1:
      "Salut Marc,\n\nJ'espère que tu vas bien ! Comme prévu, je viens tout juste de m'installer à Montréal la semaine dernière. Mon nouvel appartement est lumineux, spacieux et idéalement situé à deux pas d'un grand parc verdoyant. Le quartier est à la fois calme et animé, avec de nombreuses boulangeries artisanales.\n\nCe serait un immense plaisir de te faire découvrir les environs. Aurais-tu un week-end de libre le mois prochain pour venir me rendre visite ?\n\nÀ très bientôt,\nLin",
    sampleNotesZh: "共 85 词，完美落在 60–120 词区间；使用了 venir de、ce serait（条件式礼貌邀请）及地道连接词。",
  },
  {
    id: "ee-t2",
    tache: 2,
    title: "Tâche 2：博客/论坛分享一次难忘的文化或学习经历 (120–150 词)",
    minWords: 120,
    maxWords: 150,
    promptFr:
      "Sur un blog dédié à l'apprentissage des langues, racontez votre expérience d'apprentissage du français : quelles difficultés avez-vous rencontrées, comment les avez-vous surmontées et quels conseils donnez-vous aux débutants ?",
    promptZh:
      "在一个语言学习博客上分享你学习法语的经历：你遇到了什么困难，你是如何克服的，以及你给初学者什么建议？",
    checklistZh: [
      "交代背景与经历（交替使用 PC 与 IMP）",
      "客观分析困难与解决方案",
      "给出实用建议（Il faut / Je vous conseille de）",
      "字数严格控制在 120–150 词",
    ],
    sampleC1:
      "Apprendre le français représente un véritable défi, mais c'est avant tout une aventure humaine enrichissante. Au début de mon parcours, je redoutais particulièrement la prononciation des voyelles nasales ainsi que la rapidité des locuteurs natifs. J'avais souvent l'impression de ne rien comprendre lors des conversations quotidiennes.\n\nPour surmonter cet obstacle, j'ai décidé de pratiquer la méthode du shadowing pendant trente minutes chaque matin, tout en lisant des articles d'actualité à voix haute. Progressivement, mon oreille s'est habituée aux liaisons et mon aisance à l'oral s'est nettement améliorée.\n\nAux débutants, je conseille vivement de ne pas craindre les erreurs : c'est en osant parler dès le premier jour que l'on progresse le plus efficacement.",
    sampleNotesZh: "共 129 词，过去时态（IMP 描述背景 + PC 描述行动）搭配精准，C1 词汇丰富（surmonter, aisance, enrichissante）。",
  },
  {
    id: "ee-t3",
    tache: 3,
    title: "Tâche 3：议论文——人工智能是否会取代人类工作？ (120–180 词)",
    minWords: 120,
    maxWords: 180,
    promptFr:
      "Selon un article récent, l'intelligence artificielle risque de remplacer de nombreux emplois traditionnels, tandis que d'autres experts estiment qu'elle crée de nouvelles opportunités. Rédigez un texte structuré présentant les deux points de vue et votre opinion personnelle.",
    promptZh:
      "综合两方观点并发表个人立场：一方认为人工智能将取代大量传统工作，另一方认为它创造了新的机遇。请撰写一篇结构清晰的议论文。",
    checklistZh: [
      "引言改写话题（不照抄原题）",
      "正反双观点平衡对比（D'un côté... / En revanche...）",
      "明确个人立场 + 让步/虚拟式加分句（Bien que...）",
      "字数严格控制在 120–180 词",
    ],
    sampleC1:
      "L'intégration croissante de l'intelligence artificielle dans le monde professionnel suscite aujourd'hui un vif débat.\n\nD'une part, certains observateurs redoutent une automatisation massive des tâches répétitives, ce qui pourrait fragiliser de nombreux secteurs traditionnels et accroître le chômage. D'autre part, de nombreux économistes soulignent que cette révolution technologique favorise l'émergence de métiers innovants, tout en libérant les travailleurs des corvées fastidieuses.\n\nÀ mon sens, bien que cette transition comporte des risques indéniables, l'intelligence artificielle doit être perçue comme un outil complémentaire plutôt qu'un substitut à l'intelligence humaine. Pour garantir une adaptation réussie, il est primordial que les gouvernements investissent massivement dans la formation continue afin d'accompagner les salariés vers les compétences de demain.",
    sampleNotesZh: "共 134 词，结构为标准法式三段论，包含 bien que + 虚拟式、il est primordial que + 虚拟式，稳拿 NCLC 9+。",
  },
];

export const SPEAKING_PROMPTS: SpeakingPrompt[] = [
  {
    id: "eo-t1",
    tache: 1,
    title: "Tâche 1：无准备自我介绍与移民动机 (2 分钟)",
    prepSeconds: 0,
    speakSeconds: 120,
    promptFr:
      "Présentez-vous en deux minutes : parlez de votre parcours professionnel, de vos loisirs et expliquez pourquoi vous apprenez le français.",
    promptZh: "在 2 分钟内进行自我介绍：谈谈你的职业背景、兴趣爱好，以及为什么学习法语。",
    keyExpressions: [
      { fr: "Actuellement, j'exerce le métier de...", zh: "目前，我从事……职业" },
      { fr: "Sur le plan personnel, je suis passionné(e) par...", zh: "个人生活方面，我对……充满热情" },
      { fr: "Mon objectif principal est de m'intégrer au Canada.", zh: "我的主要目标是融入加拿大社会。" },
    ],
    sampleOutlineZh: [
      "问候考官 + 姓名与现居地（15秒）",
      "学历与当前工作职责（45秒）",
      "业余爱好与性格特点（30秒）",
      "学习法语与移民加拿大的明确规划（30秒）",
    ],
  },
  {
    id: "eo-t2",
    tache: 2,
    title: "Tâche 2：角色扮演——咨询健身房/语言班课程信息 (2分准备 + 3分半互动)",
    prepSeconds: 120,
    speakSeconds: 210,
    promptFr:
      "Vous souhaitez vous inscrire à un club de sport dans votre quartier. L'examinateur joue le rôle de l'employé(e) d'accueil. Posez-lui des questions sur les tarifs, les horaires, les activités proposées et les modalités d'annulation.",
    promptZh:
      "你想报名社区的一家运动俱乐部。考官扮演前台工作人员。请就价格、时间表、课程项目及退订条款向考官提问。",
    roleplayPersona: "Tu es employé(e) à l'accueil d'un club de sport à Montréal.",
    keyExpressions: [
      { fr: "Bonjour, je souhaiterais obtenir des renseignements sur...", zh: "您好，我想咨询一下关于……的信息" },
      { fr: "Est-ce que l'abonnement inclut l'accès à la piscine ?", zh: "会员费包含游泳池使用权吗？" },
      { fr: "Quelles sont les conditions en cas de résiliation ?", zh: "如果解约/退订有什么条件？" },
    ],
    sampleOutlineZh: [
      "礼貌开场说明来意（使用条件式 je souhaiterais）",
      "询问价格与会员套餐差异",
      "询问开放时间与教练课程安排",
      "询问试听课、体检证明或退订政策",
    ],
  },
  {
    id: "eo-t3",
    tache: 3,
    title: "Tâche 3：无准备观点辩论——城市是否应该实行公共交通免费？ (4分半)",
    prepSeconds: 0,
    speakSeconds: 270,
    promptFr:
      "Pensez-vous que les transports en commun devraient être entièrement gratuits dans les grandes villes ? Développez votre opinion avec des arguments et des exemples précis.",
    promptZh:
      "你认为大城市的公共交通应该完全免费吗？请用具体的论据和例子阐述你的观点。",
    keyExpressions: [
      { fr: "C'est une question complexe qui mérite réflexion.", zh: "这是一个值得深思的复杂问题。" },
      { fr: "Certes, la gratuité encourage les citoyens à...", zh: "诚然，免费会鼓励市民……" },
      { fr: "Néanmoins, il ne faut pas négliger le coût financier pour...", zh: "然而，不能忽视……的财政成本" },
    ],
    sampleOutlineZh: [
      "引入话题并表明立场（同意/部分同意）",
      "论点一：环保与减缓交通拥堵（举例）",
      "论点二：社会公平与减轻低收入群体负担",
      "让步与反驳：财政税收压力可通过合理规划解决",
    ],
  },
];
