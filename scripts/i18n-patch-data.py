# -*- coding: utf-8 -*-
"""One-shot dictionary surgery: remove keys the real UI doesn't use,
insert the keys it does (aligned to page.tsx / TokenCard.tsx as built).
Data: BLOCKS[locale] = TS object-literal lines for the new keys."""
import io, re, sys

REMOVE = [
    "introPre", "introBold", "introPost", "introMeta", "loadingGame",
    "hudCardOf", "hudBest", "tooSlow", "nextCard", "calledIt", "fooledYou",
    "moonFact", "rugFact", "drawdownFact", "pointsLine", "zeroLine",
    "seeCard", "bestCallLine", "worstMissLine", "timeoutsLine",
    "fastestLine", "overFooter", "storyPerfect", "storySharp",
    "storyWinning", "storyEven", "storyLosing", "storyZero",
    "storyBestBit", "storyWorstBit", "storyTimeoutBit", "storySpeedBit",
]

BLOCKS = {}

BLOCKS["es"] = """
  introBody:
    "Cada carta es un token real de Solana, congelado tal y como se veía hace un día o unos pocos. Lee a la criatura — el charco en el que está, la barba que le creció, la mecha en la cabeza — y di qué le hicieron las 24 horas siguientes, antes de que la mecha se apague. Luego te enseñamos si acertaste.",
  introMeta: (n, cooked) =>
    `${n} tokens reales en el mazo${cooked ? ` · cocinado a las ${cooked}` : ""} · 3 vidas · la mecha se acorta a medida que crece tu racha`,
  introVerdictBody:
    "Pega cualquier contrato de Solana y los diez bichos votan BUY o SELL, con las cifras sobre la mesa.",
  introRadarBody: "El control rápido en lenguaje llano antes de comprar un token. Los mismos datos, sin juego.",
  loadingTitle: "El enjambre está oliendo tokens…",
  loadingSub:
    "congelando pools reales de Solana en su momento foto, comprobando qué hicieron las 24 horas siguientes — sin atajos, sin cartas falsas",
  errDeckTitle: "El mazo no cargó.",
  errDeckBody:
    "El servidor construye el mazo con datos en vivo de CoinGecko y ahora mismo no puede llegar. La criatura se encoge de hombros: preferimos no servir nada a servir cartas falsas.",
  tryAgain: "Intentar de nuevo",
  revCalledMoon: "Lo acertaste. Voló.",
  revCalledRug: "Lo oliste. La alfombra se fue.",
  revTimeoutLine: "La mecha se apagó — y esto es lo que hizo.",
  revMissedMoon: "Voló sin ti. Los tranquilos hacen eso.",
  revMissedRug: "Hizo rug. Las pistas sudaban por algo.",
  sparkRealNext: "las 24 horas siguientes reales, hora a hora",
  photoL: "foto",
  itDidL: "LO QUE HIZO",
  worstDipL: "PEOR CAÍDA POR EL CAMINO",
  nextToken: "Siguiente token →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} puntos · ${base} base + ${speed} velocidad + ${sb} racha`,
  revealNoPoints: "Sin puntos — arde una vida.",
  statBestStreak: "MEJOR RACHA",
  statCalled: "ACIERTOS",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `cómo se construyen los puntos: ${c} aciertos × ${base} base = ${bp} · velocidad +${sp} · racha +${stp}`,
  firstRugLine: (n) => `Primer rug olido en la carta ${n}. La nariz lo recuerda.`,
  verdictLink: "Ahora comprueba un token real con el Swarm Verdict →",
  canvasMeta: (bs, c, a) => `mejor racha ${bs}× · acertadas ${c} de ${a}`,
  canvasFirstRug: (n) => `primer rug olido en la carta ${n}`,
  canvasFooter: "tokens reales de Solana · datos de CoinGecko · un juego del enjambre PFP",
  storyFlawless: "Los rugs no tuvieron ninguna oportunidad.",
  storyFuse: "La mecha no espera — y los tokens tampoco lo hicieron.",
  storyRuggedHard: "Rug duro — y la nariz recuerda cada uno.",
  storyTooCareful: "Demasiado prudente. Las lunas volaron sin ti.",
  storyNoseForming: "Se está formando una nariz para los rugs.",
  storyTraining: "El enjambre todavía está entrenando a este.",
  storyRuggedAgain: "Rug otra vez. La nariz aprende a las malas.",
  storyRough: "Partida dura. La nariz guarda los recibos.",
"""

BLOCKS["fr"] = """
  introBody:
    "Chaque carte est un vrai token Solana, figé exactement comme il était il y a un jour ou quelques-uns. Lisez la créature — la flaque où elle se tient, la barbe qu'elle s'est laissé pousser, la mèche sur sa tête — et dites ce que les 24 heures suivantes lui ont fait, avant que la mèche ne s'éteigne. Ensuite, on vous montre si vous aviez raison.",
  introMeta: (n, cooked) =>
    `${n} vrais tokens dans le deck${cooked ? ` · préparé à ${cooked}` : ""} · 3 vies · la mèche raccourcit à mesure que votre série grandit`,
  introVerdictBody:
    "Collez n'importe quel contrat Solana et les dix bestioles votent BUY ou SELL, chiffres sur la table.",
  introRadarBody: "Le contrôle rapide en langage clair avant d'acheter un token. Les mêmes données, sans le jeu.",
  loadingTitle: "L'essaim renifle des tokens…",
  loadingSub:
    "fige de vrais pools Solana à leur moment photo, vérifie ce que les 24 heures suivantes ont fait — sans raccourcis, sans fausses cartes",
  errDeckTitle: "Le deck ne s'est pas chargé.",
  errDeckBody:
    "Le serveur construit le deck à partir des données CoinGecko en direct, et là, il n'y arrive pas. La créature hausse les épaules — nous préférons ne rien servir que servir de fausses cartes.",
  tryAgain: "Réessayer",
  revCalledMoon: "Bien vu. Il s'est envolé.",
  revCalledRug: "Vous l'aviez senti. Le tapis est parti.",
  revTimeoutLine: "La mèche s'est éteinte — et voici ce qu'il a fait.",
  revMissedMoon: "Il s'est envolé sans vous. Les calmes font ça.",
  revMissedRug: "Il a fait rug. Les indices transpiraient pour une raison.",
  sparkRealNext: "les vraies 24 heures suivantes, heure par heure",
  photoL: "photo",
  itDidL: "CE QU'IL A FAIT",
  worstDipL: "PIRE CHUTE EN ROUTE",
  nextToken: "Token suivant →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} points · ${base} de base + ${speed} de vitesse + ${sb} de série`,
  revealNoPoints: "Aucun point — une vie brûle.",
  statBestStreak: "MEILLEURE SÉRIE",
  statCalled: "RÉUSSIS",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `comment le score se construit : ${c} réussis × ${base} de base = ${bp} · vitesse +${sp} · série +${stp}`,
  firstRugLine: (n) => `Premier rug senti à la carte ${n}. Le nez s'en souvient.`,
  verdictLink: "Vérifiez maintenant un vrai token avec le Swarm Verdict →",
  canvasMeta: (bs, c, a) => `meilleure série ${bs}× · ${c} réussis sur ${a}`,
  canvasFirstRug: (n) => `premier rug senti à la carte ${n}`,
  canvasFooter: "vrais tokens Solana · données CoinGecko · un jeu de l'essaim PFP",
  storyFlawless: "Les rugs n'avaient aucune chance.",
  storyFuse: "La mèche n'attend pas — et les tokens non plus.",
  storyRuggedHard: "Rug dur — et le nez se souvient de chacun.",
  storyTooCareful: "Trop prudent. Les lunes se sont envolées sans vous.",
  storyNoseForming: "Un nez pour les rugs est en train de se former.",
  storyTraining: "L'essaim entraîne encore celui-ci.",
  storyRuggedAgain: "Encore un rug. Le nez apprend à la dure.",
  storyRough: "Partie rude. Le nez garde les reçus.",
"""

BLOCKS["de"] = """
  introBody:
    "Jede Karte ist ein echter Solana-Token, eingefroren genau so, wie er vor einem oder ein paar Tagen aussah. Lies die Kreatur — die Pfütze, in der sie steht, den Bart, der ihr gewachsen ist, die Lunte auf ihrem Kopf — und sag an, was die nächsten 24 Stunden mit ihr gemacht haben, bevor die Lunte durchbrennt. Dann zeigen wir dir, ob du recht hattest.",
  introMeta: (n, cooked) =>
    `${n} echte Token im Deck${cooked ? ` · gekocht um ${cooked}` : ""} · 3 Leben · die Lunte wird kürzer, je länger deine Serie wird`,
  introVerdictBody:
    "Füge irgendeinen Solana-Contract ein und die zehn Viecher stimmen BUY oder SELL, mit den Zahlen auf dem Tisch.",
  introRadarBody: "Der schnelle Check in klarer Sprache, bevor du einen Token kaufst. Dieselben Daten, kein Spiel.",
  loadingTitle: "Der Schwarm schnüffelt Token…",
  loadingSub:
    "friert echte Solana-Pools an ihrem Foto-Moment ein und prüft, was die nächsten 24 Stunden getan haben — keine Abkürzungen, keine Fake-Karten",
  errDeckTitle: "Das Deck wurde nicht geladen.",
  errDeckBody:
    "Der Server baut das Deck aus Live-Daten von CoinGecko, und gerade erreicht er sie nicht. Die Kreatur zuckt die Schultern — lieber servieren wir nichts als falsche Karten.",
  tryAgain: "Nochmal versuchen",
  revCalledMoon: "Richtig getippt. Er ist geflogen.",
  revCalledRug: "Du hast es gerochen. Der Teppich ist weg.",
  revTimeoutLine: "Die Lunte ist durch — und das hat er gemacht.",
  revMissedMoon: "Er ist ohne dich geflogen. Die Ruhigen machen das.",
  revMissedRug: "Er hat gerugt. Die Hinweise haben nicht umsonst geschwitzt.",
  sparkRealNext: "die echten nächsten 24 Stunden, Stunde für Stunde",
  photoL: "Foto",
  itDidL: "ER TAT",
  worstDipL: "SCHLIMMSTER DIP UNTERWEGS",
  nextToken: "Nächster Token →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} Punkte · ${base} Basis + ${speed} Tempo + ${sb} Serie`,
  revealNoPoints: "Keine Punkte — ein Leben brennt.",
  statBestStreak: "BESTE SERIE",
  statCalled: "GETIPPT",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `so baut sich der Punktestand: ${c} richtig × ${base} Basis = ${bp} · Tempo +${sp} · Serie +${stp}`,
  firstRugLine: (n) => `Erster Rug auf Karte ${n} gerochen. Die Nase merkt sich das.`,
  verdictLink: "Jetzt einen echten Token mit dem Swarm Verdict prüfen →",
  canvasMeta: (bs, c, a) => `beste Serie ${bs}× · ${c} von ${a} richtig`,
  canvasFirstRug: (n) => `erster Rug auf Karte ${n} gerochen`,
  canvasFooter: "echte Solana-Token · Daten von CoinGecko · ein Spiel des PFP-Schwarms",
  storyFlawless: "Die Rugs hatten keine Chance.",
  storyFuse: "Die Lunte wartet nicht — und die Token taten es auch nicht.",
  storyRuggedHard: "Hart gerugt — und die Nase merkt sich jeden.",
  storyTooCareful: "Zu vorsichtig. Die Monde sind ohne dich geflogen.",
  storyNoseForming: "Eine Nase für Rugs bildet sich.",
  storyTraining: "Der Schwarm trainiert diesen hier noch.",
  storyRuggedAgain: "Wieder gerugt. Die Nase lernt es auf die harte Tour.",
  storyRough: "Harte Runde. Die Nase behält die Belege.",
"""

BLOCKS["it"] = """
  introBody:
    "Ogni carta è un vero token Solana, congelato esattamente com'era un giorno o qualche giorno fa. Leggi la creatura — la pozzanghera in cui sta, la barba che le è cresciuta, la miccia in testa — e di' cosa le hanno fatto le 24 ore successive, prima che la miccia si esaurisca. Poi ti mostriamo se avevi ragione.",
  introMeta: (n, cooked) =>
    `${n} token veri nel mazzo${cooked ? ` · cucinato alle ${cooked}` : ""} · 3 vite · la miccia si accorcia man mano che la tua serie cresce`,
  introVerdictBody:
    "Incolla qualsiasi contratto Solana e le dieci bestiole votano BUY o SELL, con i numeri sul tavolo.",
  introRadarBody: "Il controllo rapido in linguaggio chiaro prima di comprare un token. Gli stessi dati, senza gioco.",
  loadingTitle: "Lo sciame sta annusando token…",
  loadingSub:
    "congela veri pool Solana al loro momento foto, controlla cosa hanno fatto le 24 ore successive — niente scorciatoie, niente carte finte",
  errDeckTitle: "Il mazzo non si è caricato.",
  errDeckBody:
    "Il server costruisce il mazzo dai dati CoinGecko in diretta, e in questo momento non li raggiunge. La creatura alza le spalle — preferiamo non servire nulla piuttosto che carte finte.",
  tryAgain: "Riprova",
  revCalledMoon: "Azzeccato. È volato.",
  revCalledRug: "Lo avevi annusato. Il tappeto è volato via.",
  revTimeoutLine: "La miccia è finita — ed ecco cosa ha fatto.",
  revMissedMoon: "È volato senza di te. Quelli calmi fanno così.",
  revMissedRug: "Ha fatto rug. Gli indizi sudavano per un motivo.",
  sparkRealNext: "le vere 24 ore successive, ora per ora",
  photoL: "foto",
  itDidL: "HA FATTO",
  worstDipL: "PEGGIOR CALO LUNGO LA STRADA",
  nextToken: "Token successivo →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} punti · ${base} base + ${speed} velocità + ${sb} serie`,
  revealNoPoints: "Nessun punto — brucia una vita.",
  statBestStreak: "SERIE MIGLIORE",
  statCalled: "AZZECCATE",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `come si costruisce il punteggio: ${c} giuste × ${base} base = ${bp} · velocità +${sp} · serie +${stp}`,
  firstRugLine: (n) => `Primo rug annusato alla carta ${n}. Il naso se lo ricorda.`,
  verdictLink: "Ora controlla un token vero con lo Swarm Verdict →",
  canvasMeta: (bs, c, a) => `serie migliore ${bs}× · azzeccate ${c} su ${a}`,
  canvasFirstRug: (n) => `primo rug annusato alla carta ${n}`,
  canvasFooter: "veri token Solana · dati di CoinGecko · un gioco dello sciame PFP",
  storyFlawless: "I rug non avevano scampo.",
  storyFuse: "La miccia non aspetta — e nemmeno i token lo hanno fatto.",
  storyRuggedHard: "Rug duro — e il naso ricorda ognuno di loro.",
  storyTooCareful: "Troppo prudente. Le lune sono volate senza di te.",
  storyNoseForming: "Si sta formando un naso per i rug.",
  storyTraining: "Lo sciame sta ancora allenando questo.",
  storyRuggedAgain: "Di nuovo rug. Il naso impara a sue spese.",
  storyRough: "Partita dura. Il naso conserva le ricevute.",
"""

BLOCKS["pt"] = """
  introBody:
    "Cada carta é um token real da Solana, congelado exatamente como estava há um dia ou há uns dias. Lê a criatura — a poça onde ela está, a barba que lhe cresceu, o rastilho na cabeça — e diz o que as 24 horas seguintes lhe fizeram, antes que o rastilho acabe. Depois mostramos-te se tinhas razão.",
  introMeta: (n, cooked) =>
    `${n} tokens reais no baralho${cooked ? ` · cozinhado às ${cooked}` : ""} · 3 vidas · o rastilho encurta à medida que a tua sequência cresce`,
  introVerdictBody:
    "Cola qualquer contrato da Solana e os dez bichos votam BUY ou SELL, com os números em cima da mesa.",
  introRadarBody: "A verificação rápida em linguagem simples antes de comprares um token. Os mesmos dados, sem jogo.",
  loadingTitle: "O enxame está a cheirar tokens…",
  loadingSub:
    "a congelar pools reais da Solana no seu momento de foto, a verificar o que as 24 horas seguintes fizeram — sem atalhos, sem cartas falsas",
  errDeckTitle: "O baralho não carregou.",
  errDeckBody:
    "O servidor constrói o baralho a partir de dados ao vivo da CoinGecko e, neste momento, não os alcança. A criatura encolhe os ombros — preferimos não servir nada a servir cartas falsas.",
  tryAgain: "Tentar outra vez",
  revCalledMoon: "Acertaste. Ele voou.",
  revCalledRug: "Tu cheiraste-o. O tapete foi puxado.",
  revTimeoutLine: "O rastilho acabou — e isto foi o que ele fez.",
  revMissedMoon: "Voou sem ti. Os calmos fazem isso.",
  revMissedRug: "Ele fez rug. As pistas suavam por uma razão.",
  sparkRealNext: "as verdadeiras 24 horas seguintes, hora a hora",
  photoL: "foto",
  itDidL: "ELE FEZ",
  worstDipL: "PIOR QUEDA NO CAMINHO",
  nextToken: "Token seguinte →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} pontos · ${base} base + ${speed} velocidade + ${sb} sequência`,
  revealNoPoints: "Sem pontos — arde uma vida.",
  statBestStreak: "MELHOR SEQUÊNCIA",
  statCalled: "ACERTOS",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `como se constrói a pontuação: ${c} certos × ${base} base = ${bp} · velocidade +${sp} · sequência +${stp}`,
  firstRugLine: (n) => `Primeiro rug cheirado na carta ${n}. O nariz lembra-se.`,
  verdictLink: "Agora verifica um token real com o Swarm Verdict →",
  canvasMeta: (bs, c, a) => `melhor sequência ${bs}× · acertaste ${c} de ${a}`,
  canvasFirstRug: (n) => `primeiro rug cheirado na carta ${n}`,
  canvasFooter: "tokens reais da Solana · dados da CoinGecko · um jogo do enxame PFP",
  storyFlawless: "Os rugs nunca tiveram hipótese.",
  storyFuse: "O rastilho não espera — e os tokens também não esperaram.",
  storyRuggedHard: "Rug duro — e o nariz lembra-se de cada um.",
  storyTooCareful: "Demasiado cuidadoso. As luas voaram sem ti.",
  storyNoseForming: "Está a formar-se um nariz para rugs.",
  storyTraining: "O enxame ainda está a treinar este.",
  storyRuggedAgain: "Rug outra vez. O nariz aprende da maneira difícil.",
  storyRough: "Partida dura. O nariz guarda os recibos.",
"""

BLOCKS["tr"] = """
  introBody:
    "Her kart gerçek bir Solana tokeni; bir ya da birkaç gün önce tam olarak nasıl görünüyorsa öyle donduruldu. Yaratığı oku — içinde durduğu su birikintisi, uzattığı sakal, kafasındaki fitil — ve fitil bitmeden sonraki 24 saatin ona ne yaptığını söyle. Sonra haklı olup olmadığını gösteriyoruz.",
  introMeta: (n, cooked) =>
    `destede ${n} gerçek token${cooked ? ` · ${cooked} saatinde pişirildi` : ""} · 3 can · serin uzadıkça fitil kısalır`,
  introVerdictBody:
    "Herhangi bir Solana kontratını yapıştır, on yaratık rakamlar masada BUY ya da SELL oyu versin.",
  introRadarBody: "Bir token almadan önce sade dille hızlı kontrol. Aynı veriler, oyun yok.",
  loadingTitle: "Sürü tokenları kokluyor…",
  loadingSub:
    "gerçek Solana havuzlarını fotoğraf anlarında donduruyor, sonraki 24 saatin ne yaptığını kontrol ediyor — kestirme yok, sahte kart yok",
  errDeckTitle: "Deste yüklenemedi.",
  errDeckBody:
    "Sunucu desteyi canlı CoinGecko verilerinden kuruyor ve şu an onlara ulaşamıyor. Yaratık omuz silkiyor — sahte kart sunmaktansa hiçbir şey sunmamayı tercih ederiz.",
  tryAgain: "Tekrar dene",
  revCalledMoon: "Bildin. Uçtu.",
  revCalledRug: "Kokusunu aldın. Halı çekildi.",
  revTimeoutLine: "Fitil bitti — ve işte yaptığı şey.",
  revMissedMoon: "Sensiz uçtu. Sakin olanlar bunu yapar.",
  revMissedRug: "Rug yaptı. İpuçları boşuna terlemiyordu.",
  sparkRealNext: "gerçek sonraki 24 saat, saat saat",
  photoL: "fotoğraf",
  itDidL: "NE YAPTI",
  worstDipL: "YOLDAKİ EN KÖTÜ DÜŞÜŞ",
  nextToken: "Sonraki token →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} puan · ${base} taban + ${speed} hız + ${sb} seri`,
  revealNoPoints: "Puan yok — bir can yanıyor.",
  statBestStreak: "EN İYİ SERİ",
  statCalled: "DOĞRU",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `puan nasıl kurulur: ${c} doğru × ${base} taban = ${bp} · hız +${sp} · seri +${stp}`,
  firstRugLine: (n) => `İlk rug ${n}. kartta koklandı. Burun bunu hatırlar.`,
  verdictLink: "Şimdi gerçek bir tokeni Swarm Verdict ile kontrol et →",
  canvasMeta: (bs, c, a) => `en iyi seri ${bs}× · ${a} karttan ${c} doğru`,
  canvasFirstRug: (n) => `ilk rug ${n}. kartta koklandı`,
  canvasFooter: "gerçek Solana tokenleri · veriler CoinGecko'dan · bir PFP sürü oyunu",
  storyFlawless: "Rugların hiç şansı yoktu.",
  storyFuse: "Fitil beklemez — tokenlar da beklemedi.",
  storyRuggedHard: "Sert rug — ve burun her birini hatırlar.",
  storyTooCareful: "Çok dikkatli. Aylar sensiz uçtu.",
  storyNoseForming: "Ruglar için bir burun oluşuyor.",
  storyTraining: "Sürü bunu hâlâ eğitiyor.",
  storyRuggedAgain: "Yine rug. Burun zor yoldan öğreniyor.",
  storyRough: "Zor bir tur. Burun makbuzları saklar.",
"""

BLOCKS["id"] = """
  introBody:
    "Setiap kartu adalah token Solana asli, dibekukan persis seperti tampilannya sehari atau beberapa hari yang lalu. Baca makhluknya — genangan tempat dia berdiri, janggut yang tumbuh padanya, sumbu di kepalanya — dan tebak apa yang dilakukan 24 jam berikutnya padanya, sebelum sumbunya habis. Lalu kami tunjukkan apakah kamu benar.",
  introMeta: (n, cooked) =>
    `${n} token asli di dek${cooked ? ` · dimasak ${cooked}` : ""} · 3 nyawa · sumbu makin pendek seiring rentetanmu tumbuh`,
  introVerdictBody:
    "Tempel kontrak Solana apa pun dan sepuluh makhluk memilih BUY atau SELL, dengan angka-angka di atas meja.",
  introRadarBody: "Pemeriksaan cepat berbahasa sederhana sebelum kamu membeli token. Data yang sama, tanpa permainan.",
  loadingTitle: "Kawanan sedang mengendus token…",
  loadingSub:
    "membekukan pool Solana asli di momen fotonya, memeriksa apa yang dilakukan 24 jam berikutnya — tanpa jalan pintas, tanpa kartu palsu",
  errDeckTitle: "Dek tidak termuat.",
  errDeckBody:
    "Server membangun dek dari data CoinGecko langsung, dan saat ini tidak bisa menjangkaunya. Makhluk itu mengangkat bahu — kami lebih memilih tidak menyajikan apa-apa daripada kartu palsu.",
  tryAgain: "Coba lagi",
  revCalledMoon: "Tebakanmu benar. Dia terbang.",
  revCalledRug: "Kamu menciumnya. Karpetnya ditarik.",
  revTimeoutLine: "Sumbunya habis — dan inilah yang dia lakukan.",
  revMissedMoon: "Dia terbang tanpamu. Yang tenang memang begitu.",
  revMissedRug: "Dia rug. Petunjuk-petunjuknya berkeringat karena suatu alasan.",
  sparkRealNext: "24 jam berikutnya yang asli, jam demi jam",
  photoL: "foto",
  itDidL: "DIA MELAKUKAN",
  worstDipL: "PENURUNAN TERBURUK DI JALAN",
  nextToken: "Token berikutnya →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} poin · ${base} dasar + ${speed} kecepatan + ${sb} rentetan`,
  revealNoPoints: "Tidak ada poin — satu nyawa terbakar.",
  statBestStreak: "RENTETAN TERBAIK",
  statCalled: "BENAR",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `cara skor dibangun: ${c} benar × ${base} dasar = ${bp} · kecepatan +${sp} · rentetan +${stp}`,
  firstRugLine: (n) => `Rug pertama tercium di kartu ${n}. Hidung mengingatnya.`,
  verdictLink: "Sekarang periksa token asli dengan Swarm Verdict →",
  canvasMeta: (bs, c, a) => `rentetan terbaik ${bs}× · benar ${c} dari ${a}`,
  canvasFirstRug: (n) => `rug pertama tercium di kartu ${n}`,
  canvasFooter: "token Solana asli · data dari CoinGecko · permainan kawanan PFP",
  storyFlawless: "Para rug tidak pernah punya kesempatan.",
  storyFuse: "Sumbu tidak menunggu — dan token-token juga tidak.",
  storyRuggedHard: "Rug keras — dan hidung mengingat setiap satunya.",
  storyTooCareful: "Terlalu hati-hati. Bulan-bulan terbang tanpamu.",
  storyNoseForming: "Hidung untuk rug sedang terbentuk.",
  storyTraining: "Kawanan masih melatih yang satu ini.",
  storyRuggedAgain: "Rug lagi. Hidung belajar dengan cara yang keras.",
  storyRough: "Ronde yang berat. Hidung menyimpan struknya.",
"""

BLOCKS["vi"] = """
  introBody:
    "Mỗi lá bài là một token Solana thật, bị đóng băng đúng như hình dạng của nó một hoặc vài ngày trước. Hãy đọc sinh vật — vũng nước nó đang đứng, bộ râu nó đã mọc, ngòi nổ trên đầu nó — và đoán 24 giờ tiếp theo đã làm gì với nó, trước khi ngòi nổ cháy hết. Sau đó chúng tôi sẽ cho bạn thấy bạn có đúng không.",
  introMeta: (n, cooked) =>
    `${n} token thật trong bộ bài${cooked ? ` · nấu lúc ${cooked}` : ""} · 3 mạng · ngòi nổ ngắn dần khi chuỗi của bạn dài ra`,
  introVerdictBody:
    "Dán bất kỳ hợp đồng Solana nào và mười sinh vật bỏ phiếu BUY hoặc SELL, với các con số bày trên bàn.",
  introRadarBody: "Bài kiểm tra nhanh bằng ngôn ngữ dễ hiểu trước khi bạn mua một token. Cùng dữ liệu, không trò chơi.",
  loadingTitle: "Bầy đang đánh hơi các token…",
  loadingSub:
    "đóng băng các pool Solana thật tại khoảnh khắc chụp của chúng, kiểm tra 24 giờ tiếp theo đã làm gì — không đường tắt, không lá bài giả",
  errDeckTitle: "Bộ bài không tải được.",
  errDeckBody:
    "Máy chủ xây bộ bài từ dữ liệu CoinGecko trực tiếp, và lúc này nó không tới được. Sinh vật nhún vai — chúng tôi thà không phục vụ gì còn hơn phục vụ lá bài giả.",
  tryAgain: "Thử lại",
  revCalledMoon: "Bạn đoán đúng. Nó bay rồi.",
  revCalledRug: "Bạn đã ngửi thấy. Tấm thảm bị kéo.",
  revTimeoutLine: "Ngòi nổ đã cháy hết — và đây là điều nó đã làm.",
  revMissedMoon: "Nó bay mà không có bạn. Những kẻ bình tĩnh hay làm thế.",
  revMissedRug: "Nó rug rồi. Các manh mối đổ mồ hôi là có lý do.",
  sparkRealNext: "24 giờ tiếp theo thật, từng giờ một",
  photoL: "ảnh",
  itDidL: "NÓ ĐÃ LÀM",
  worstDipL: "CÚ RỚT TỆ NHẤT TRÊN ĐƯỜNG",
  nextToken: "Token tiếp theo →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} điểm · ${base} cơ bản + ${speed} tốc độ + ${sb} chuỗi`,
  revealNoPoints: "Không có điểm — một mạng bị cháy.",
  statBestStreak: "CHUỖI TỐT NHẤT",
  statCalled: "ĐOÁN ĐÚNG",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `điểm được tính thế nào: ${c} đúng × ${base} cơ bản = ${bp} · tốc độ +${sp} · chuỗi +${stp}`,
  firstRugLine: (n) => `Rug đầu tiên được ngửi thấy ở lá ${n}. Cái mũi ghi nhớ.`,
  verdictLink: "Giờ hãy kiểm tra một token thật với Swarm Verdict →",
  canvasMeta: (bs, c, a) => `chuỗi tốt nhất ${bs}× · đúng ${c} trên ${a}`,
  canvasFirstRug: (n) => `rug đầu tiên được ngửi thấy ở lá ${n}`,
  canvasFooter: "token Solana thật · dữ liệu từ CoinGecko · một trò chơi của bầy PFP",
  storyFlawless: "Các rug không bao giờ có cơ hội.",
  storyFuse: "Ngòi nổ không chờ — và các token cũng không.",
  storyRuggedHard: "Rug nặng — và cái mũi nhớ từng lần.",
  storyTooCareful: "Quá cẩn thận. Các mặt trăng bay mà không có bạn.",
  storyNoseForming: "Một cái mũi cho rug đang hình thành.",
  storyTraining: "Bầy vẫn đang huấn luyện bạn này.",
  storyRuggedAgain: "Lại rug. Cái mũi học bằng cách khó khăn.",
  storyRough: "Một ván khó. Cái mũi giữ biên lai.",
"""

BLOCKS["ru"] = """
  introBody:
    "Каждая карта — настоящий токен Solana, замороженный ровно таким, каким он был день или несколько дней назад. Читайте тварь: лужу, в которой она стоит, бороду, которую она отрастила, фитиль на её голове — и скажите, что следующие 24 часа с ней сделали, пока фитиль не догорел. Потом мы покажем, были ли вы правы.",
  introMeta: (n, cooked) =>
    `${n} настоящих токенов в колоде${cooked ? ` · приготовлено в ${cooked}` : ""} · 3 жизни · фитиль укорачивается по мере роста вашей серии`,
  introVerdictBody:
    "Вставьте любой контракт Solana, и десять тварей проголосуют BUY или SELL, с цифрами на столе.",
  introRadarBody: "Быстрая проверка простым языком, прежде чем покупать токен. Те же данные, без игры.",
  loadingTitle: "Рой вынюхивает токены…",
  loadingSub:
    "замораживает настоящие пулы Solana в момент их фото, проверяет, что сделали следующие 24 часа — без сокращений и фальшивых карт",
  errDeckTitle: "Колода не загрузилась.",
  errDeckBody:
    "Сервер строит колоду из живых данных CoinGecko, и сейчас он до них не дотягивается. Тварь пожимает плечами — мы лучше подадим ничего, чем фальшивые карты.",
  tryAgain: "Попробовать снова",
  revCalledMoon: "Вы угадали. Он улетел.",
  revCalledRug: "Вы его учуяли. Ковёр дёрнули.",
  revTimeoutLine: "Фитиль догорел — и вот что он сделал.",
  revMissedMoon: "Он улетел без вас. Спокойные так делают.",
  revMissedRug: "Он рухнул. Подсказки потели не просто так.",
  sparkRealNext: "настоящие следующие 24 часа, час за часом",
  photoL: "фото",
  itDidL: "ОН СДЕЛАЛ",
  worstDipL: "ХУДШЕЕ ПАДЕНИЕ ПО ПУТИ",
  nextToken: "Следующий токен →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} очков · ${base} база + ${speed} скорость + ${sb} серия`,
  revealNoPoints: "Без очков — жизнь сгорает.",
  statBestStreak: "ЛУЧШАЯ СЕРИЯ",
  statCalled: "УГАДАНО",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `как строится счёт: ${c} верных × ${base} база = ${bp} · скорость +${sp} · серия +${stp}`,
  firstRugLine: (n) => `Первый раг учуян на карте ${n}. Нос это запомнит.`,
  verdictLink: "Теперь проверьте настоящий токен через Swarm Verdict →",
  canvasMeta: (bs, c, a) => `лучшая серия ${bs}× · угадано ${c} из ${a}`,
  canvasFirstRug: (n) => `первый раг учуян на карте ${n}`,
  canvasFooter: "настоящие токены Solana · данные CoinGecko · игра роя PFP",
  storyFlawless: "У рагов не было шансов.",
  storyFuse: "Фитиль не ждёт — и токены не ждали.",
  storyRuggedHard: "Жёсткий раг — и нос помнит каждый.",
  storyTooCareful: "Слишком осторожно. Луны улетели без вас.",
  storyNoseForming: "Нос на раги формируется.",
  storyTraining: "Рой всё ещё тренирует этого.",
  storyRuggedAgain: "Снова раг. Нос учится на трудном опыте.",
  storyRough: "Тяжёлый раунд. Нос хранит чеки.",
"""

BLOCKS["ar"] = """
  introBody:
    "كل بطاقة هي رمز Solana حقيقي، مُجمَّد تماماً كما كان قبل يوم أو بضعة أيام. اقرأ المخلوق — البركة التي يقف فيها، واللحية التي نمت له، والفتيل على رأسه — وخمّن ما فعلته به الـ24 ساعة التالية، قبل أن يحترق الفتيل. ثم نريك إن كنت مصيباً.",
  introMeta: (n, cooked) =>
    `${n} رمزاً حقيقياً في المجموعة${cooked ? ` · طُبخت ${cooked}` : ""} · 3 أرواح · الفتيل يقصر كلما طالت سلسلتك`,
  introVerdictBody:
    "الصق أي عقد Solana وسيصوّت المخلوقات العشرة BUY أو SELL، بالأرقام على الطاولة.",
  introRadarBody: "الفحص السريع بلغة بسيطة قبل أن تشتري رمزاً. البيانات نفسها، بلا لعبة.",
  loadingTitle: "السرب يشمّ الرموز…",
  loadingSub:
    "يجمّد مجمّعات Solana حقيقية في لحظة صورتها، ويتحقق مما فعلته الـ24 ساعة التالية — بلا اختصارات، بلا بطاقات مزيفة",
  errDeckTitle: "لم تُحمَّل المجموعة.",
  errDeckBody:
    "يبني الخادم المجموعة من بيانات CoinGecko المباشرة، وهو الآن لا يستطيع الوصول إليها. المخلوق يهزّ كتفيه — نفضّل أن نقدّم لا شيء على أن نقدّم بطاقات مزيفة.",
  tryAgain: "حاول مجدداً",
  revCalledMoon: "خمّنت صحيحاً. لقد طار.",
  revCalledRug: "شممته. سُحب البساط.",
  revTimeoutLine: "احترق الفتيل — وهذا ما فعله.",
  revMissedMoon: "طار من دونك. الهادئون يفعلون ذلك.",
  revMissedRug: "لقد انهار. كانت الأدلة تتعرق لسبب.",
  sparkRealNext: "الـ24 ساعة التالية الحقيقية، ساعة بساعة",
  photoL: "الصورة",
  itDidL: "ما فعله",
  worstDipL: "أسوأ هبوط في الطريق",
  nextToken: "الرمز التالي ←",
  revealPoints: (total, base, speed, sb) =>
    `+${total} نقطة · ${base} أساسي + ${speed} سرعة + ${sb} سلسلة`,
  revealNoPoints: "لا نقاط — تحترق روح.",
  statBestStreak: "أفضل سلسلة",
  statCalled: "الصواب",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `كيف تُبنى النقاط: ${c} صواب × ${base} أساسي = ${bp} · السرعة +${sp} · السلسلة +${stp}`,
  firstRugLine: (n) => `أول انهيار شُمّ في البطاقة ${n}. الأنف يتذكر.`,
  verdictLink: "الآن افحص رمزاً حقيقياً بـ Swarm Verdict ←",
  canvasMeta: (bs, c, a) => `أفضل سلسلة ${bs}× · صواب ${c} من ${a}`,
  canvasFirstRug: (n) => `أول انهيار شُمّ في البطاقة ${n}`,
  canvasFooter: "رموز Solana حقيقية · البيانات من CoinGecko · لعبة سرب PFP",
  storyFlawless: "لم يكن للانهيارات أي فرصة.",
  storyFuse: "الفتيل لا ينتظر — والرموز لم تنتظر أيضاً.",
  storyRuggedHard: "انهيار قاسٍ — والأنف يتذكر كل واحد.",
  storyTooCareful: "حذر أكثر من اللازم. طارت الأقمار من دونك.",
  storyNoseForming: "يتشكّل أنف للانهيارات.",
  storyTraining: "السرب ما زال يدرّب هذا.",
  storyRuggedAgain: "انهيار مجدداً. الأنف يتعلم بالطريقة الصعبة.",
  storyRough: "جولة قاسية. الأنف يحتفظ بالإيصالات.",
"""

BLOCKS["hi"] = """
  introBody:
    "हर कार्ड एक असली Solana टोकन है, बिल्कुल वैसा ही फ़्रीज़ किया गया जैसा वह एक या कुछ दिन पहले था। जीव को पढ़िए — वह पोखर जिसमें वह खड़ा है, वह दाढ़ी जो उसने बढ़ाई, उसके सिर पर बाती — और बताइए कि अगले 24 घंटों ने उसके साथ क्या किया, बाती खत्म होने से पहले। फिर हम दिखाते हैं कि आप सही थे या नहीं।",
  introMeta: (n, cooked) =>
    `डेक में ${n} असली टोकन${cooked ? ` · ${cooked} पर पकाया गया` : ""} · 3 जानें · आपकी स्ट्रीक बढ़ने पर बाती छोटी होती जाती है`,
  introVerdictBody:
    "कोई भी Solana कॉन्ट्रैक्ट चिपकाएँ और दस जीव BUY या SELL वोट देंगे, आँकड़े मेज़ पर रखकर।",
  introRadarBody: "टोकन खरीदने से पहले सरल भाषा में त्वरित जाँच। वही डेटा, कोई खेल नहीं।",
  loadingTitle: "झुंड टोकन सूंघ रहा है…",
  loadingSub:
    "असली Solana पूलों को उनके फ़ोटो क्षण पर फ़्रीज़ कर रहा है, जाँच रहा है कि अगले 24 घंटों ने क्या किया — कोई शॉर्टकट नहीं, कोई नकली कार्ड नहीं",
  errDeckTitle: "डेक लोड नहीं हुआ।",
  errDeckBody:
    "सर्वर डेक को लाइव CoinGecko डेटा से बनाता है, और अभी वह उस तक नहीं पहुँच पा रहा। जीव कंधे उचकाता है — हम नकली कार्ड परोसने से बेहतर कुछ न परोसना पसंद करते हैं।",
  tryAgain: "फिर कोशिश करें",
  revCalledMoon: "आपने सही बताया। वह उड़ गया।",
  revCalledRug: "आपने सूंघ लिया। कालीन खिंच गया।",
  revTimeoutLine: "बाती खत्म हो गई — और यह रहा उसने क्या किया।",
  revMissedMoon: "वह आपके बिना उड़ गया। शांत वाले ऐसा करते हैं।",
  revMissedRug: "वह गिर गया। सुराग़ बिना वजह पसीना नहीं बहा रहे थे।",
  sparkRealNext: "असली अगले 24 घंटे, घंटा-दर-घंटा",
  photoL: "फ़ोटो",
  itDidL: "उसने किया",
  worstDipL: "रास्ते में सबसे बुरी गिरावट",
  nextToken: "अगला टोकन →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} अंक · ${base} आधार + ${speed} गति + ${sb} स्ट्रीक`,
  revealNoPoints: "कोई अंक नहीं — एक जान जलती है।",
  statBestStreak: "सर्वश्रेष्ठ स्ट्रीक",
  statCalled: "सही बताए",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `स्कोर कैसे बनता है: ${c} सही × ${base} आधार = ${bp} · गति +${sp} · स्ट्रीक +${stp}`,
  firstRugLine: (n) => `पहला रग कार्ड ${n} पर सूंघा गया। नाक याद रखती है।`,
  verdictLink: "अब Swarm Verdict से एक असली टोकन जाँचें →",
  canvasMeta: (bs, c, a) => `सर्वश्रेष्ठ स्ट्रीक ${bs}× · ${a} में से ${c} सही`,
  canvasFirstRug: (n) => `पहला रग कार्ड ${n} पर सूंघा गया`,
  canvasFooter: "असली Solana टोकन · डेटा CoinGecko से · PFP झुंड का खेल",
  storyFlawless: "रगों को कोई मौका ही नहीं मिला।",
  storyFuse: "बाती इंतज़ार नहीं करती — और टोकनों ने भी नहीं किया।",
  storyRuggedHard: "कड़ा रग — और नाक हर एक को याद रखती है।",
  storyTooCareful: "बहुत सावधान। चाँद आपके बिना उड़ गए।",
  storyNoseForming: "रगों के लिए नाक बन रही है।",
  storyTraining: "झुंड अभी भी इसे प्रशिक्षित कर रहा है।",
  storyRuggedAgain: "फिर रग। नाक कठिन तरीके से सीख रही है।",
  storyRough: "कठिन राउंड। नाक रसीदें रखती है।",
"""

BLOCKS["th"] = """
  introBody:
    "ทุกใบคือโทเคน Solana จริง ถูกแช่แข็งไว้ตรงอย่างที่มันเป็นเมื่อวันหรือสองสามวันก่อน อ่านตัวมัน — แอ่งน้ำที่มันยืนอยู่ เคราที่มันไว้ ไส้ตะเกียงบนหัว — แล้วทายว่า 24 ชั่วโมงถัดไปทำอะไรกับมัน ก่อนไส้ตะเกียงจะหมด จากนั้นเราจะแสดงให้เห็นว่าคุณถูกหรือไม่",
  introMeta: (n, cooked) =>
    `โทเคนจริง ${n} ใบในสำรับ${cooked ? ` · ปรุงเมื่อ ${cooked}` : ""} · 3 ชีวิต · ไส้ตะเกียงสั้นลงเมื่อสตรีคของคุณยาวขึ้น`,
  introVerdictBody:
    "วางสัญญา Solana ใดก็ได้ แล้วสิบตัวจะโหวต BUY หรือ SELL พร้อมตัวเลขบนโต๊ะ",
  introRadarBody: "การตรวจอย่างรวดเร็วด้วยภาษาง่าย ๆ ก่อนคุณซื้อโทเคน ข้อมูลเดียวกัน ไม่มีเกม",
  loadingTitle: "ฝูงกำลังดมโทเคน…",
  loadingSub:
    "แช่แข็งพูล Solana จริงไว้ที่ช่วงเวลาถ่ายภาพของมัน ตรวจว่า 24 ชั่วโมงถัดไปทำอะไร — ไม่มีทางลัด ไม่มีการ์ดปลอม",
  errDeckTitle: "สำรับโหลดไม่สำเร็จ",
  errDeckBody:
    "เซิร์ฟเวอร์สร้างสำรับจากข้อมูล CoinGecko แบบสด และตอนนี้มันไปไม่ถึง ตัวมันยักไหล่ — เรายอมไม่เสิร์ฟอะไรเลยดีกว่าเสิร์ฟการ์ดปลอม",
  tryAgain: "ลองอีกครั้ง",
  revCalledMoon: "คุณทายถูก มันบินไปแล้ว",
  revCalledRug: "คุณได้กลิ่นมัน พรมถูกดึงไป",
  revTimeoutLine: "ไส้ตะเกียงหมดแล้ว — และนี่คือสิ่งที่มันทำ",
  revMissedMoon: "มันบินไปโดยไม่มีคุณ ตัวที่นิ่ง ๆ มักทำแบบนั้น",
  revMissedRug: "มัน rug แล้ว เบาะแสเหงื่อออกเพราะมีเหตุผล",
  sparkRealNext: "24 ชั่วโมงถัดไปของจริง ทีละชั่วโมง",
  photoL: "ภาพถ่าย",
  itDidL: "มันทำ",
  worstDipL: "จุดตกต่ำสุดระหว่างทาง",
  nextToken: "โทเคนถัดไป →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} แต้ม · พื้นฐาน ${base} + ความเร็ว ${speed} + สตรีค ${sb}`,
  revealNoPoints: "ไม่มีแต้ม — เสียหนึ่งชีวิต",
  statBestStreak: "สตรีคดีที่สุด",
  statCalled: "ทายถูก",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `คะแนนสร้างอย่างไร: ทายถูก ${c} × พื้นฐาน ${base} = ${bp} · ความเร็ว +${sp} · สตรีค +${stp}`,
  firstRugLine: (n) => `rug แรกถูกดมเจอที่ใบ ${n} จมูกจำได้`,
  verdictLink: "ตอนนี้ตรวจโทเคนจริงด้วย Swarm Verdict →",
  canvasMeta: (bs, c, a) => `สตรีคดีที่สุด ${bs}× · ทายถูก ${c} จาก ${a}`,
  canvasFirstRug: (n) => `rug แรกถูกดมเจอที่ใบ ${n}`,
  canvasFooter: "โทเคน Solana จริง · ข้อมูลจาก CoinGecko · เกมของฝูง PFP",
  storyFlawless: "พวก rug ไม่มีโอกาสเลย",
  storyFuse: "ไส้ตะเกียงไม่รอ — และโทเคนก็ไม่รอเช่นกัน",
  storyRuggedHard: "rug หนัก — และจมูกจำได้ทุกครั้ง",
  storyTooCareful: "ระวังเกินไป พระจันทร์บินไปโดยไม่มีคุณ",
  storyNoseForming: "จมูกสำหรับ rug กำลังก่อตัว",
  storyTraining: "ฝูงยังฝึกตัวนี้อยู่",
  storyRuggedAgain: "rug อีกแล้ว จมูกกำลังเรียนรู้อย่างยากลำบาก",
  storyRough: "รอบที่โหด จมูกเก็บใบเสร็จไว้",
"""

BLOCKS["ja"] = """
  introBody:
    "すべてのカードは本物のSolanaトークンで、1日か数日前に見えた姿そのままで凍結されています。生き物を読み解いてください — 足元の水たまり、生えたヒゲ、頭の導火線 — そして導火線が燃え尽きる前に、次の24時間がそれに何をしたかコールしてください。そのあと、正しかったかどうかをお見せします。",
  introMeta: (n, cooked) =>
    `デッキに本物のトークン${n}枚${cooked ? ` · ${cooked} 調理` : ""} · ライフ3 · 連勝が伸びるほど導火線は短くなります`,
  introVerdictBody:
    "Solanaのコントラクトを貼れば、10匹が数字をテーブルに並べてBUYかSELLに投票します。",
  introRadarBody: "トークンを買う前の、平易な言葉での素早いチェック。同じデータ、ゲームなし。",
  loadingTitle: "群れがトークンを嗅いでいます…",
  loadingSub:
    "本物のSolanaプールをその写真の瞬間で凍結し、次の24時間が何をしたか確認しています — 近道なし、偽カードなし",
  errDeckTitle: "デッキを読み込めませんでした。",
  errDeckBody:
    "サーバーはCoinGeckoのライブデータからデッキを作りますが、今はそこへ届きません。生き物は肩をすくめます — 偽のカードを出すくらいなら、何も出さない方がましです。",
  tryAgain: "もう一度試す",
  revCalledMoon: "的中。飛びました。",
  revCalledRug: "匂いで分かりました。ラグは引かれました。",
  revTimeoutLine: "導火線が尽きました — そして、これがその結果です。",
  revMissedMoon: "あなたなしで飛びました。穏やかなのはそういうものです。",
  revMissedRug: "ラグしました。手がかりが汗をかいていたのには理由があります。",
  sparkRealNext: "本物の次の24時間、1時間ごと",
  photoL: "写真",
  itDidL: "結果",
  worstDipL: "途中の最悪の落ち込み",
  nextToken: "次のトークン →",
  revealPoints: (total, base, speed, sb) =>
    `+${total}点 · 基本 ${base} + スピード ${speed} + 連勝 ${sb}`,
  revealNoPoints: "ポイントなし — ライフが1つ燃えます。",
  statBestStreak: "ベスト連勝",
  statCalled: "的中数",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `スコアの内訳：的中 ${c} × 基本 ${base} = ${bp} · スピード +${sp} · 連勝 +${stp}`,
  firstRugLine: (n) => `最初のラグはカード${n}で嗅ぎ分けました。鼻は覚えています。`,
  verdictLink: "今度はSwarm Verdictで本物のトークンをチェック →",
  canvasMeta: (bs, c, a) => `ベスト連勝 ${bs}× · ${a}枚中${c}枚的中`,
  canvasFirstRug: (n) => `最初のラグはカード${n}で嗅ぎ分けた`,
  canvasFooter: "本物のSolanaトークン · データはCoinGecko · PFP群れのゲーム",
  storyFlawless: "ラグに勝ち目はなかった。",
  storyFuse: "導火線は待たない — トークンも待たなかった。",
  storyRuggedHard: "激しいラグ — 鼻はそのすべてを覚えている。",
  storyTooCareful: "慎重すぎた。月はあなたなしで飛んだ。",
  storyNoseForming: "ラグを嗅ぐ鼻が育ってきている。",
  storyTraining: "群れはまだこいつを訓練中。",
  storyRuggedAgain: "またラグ。鼻は苦い経験で学んでいる。",
  storyRough: "厳しいラン。鼻はレシートを保管する。",
"""

BLOCKS["ko"] = """
  introBody:
    "모든 카드는 실제 Solana 토큰으로, 하루나 며칠 전 모습 그대로 동결되어 있습니다. 생물을 읽어보세요 — 발밑의 웅덩이, 자란 수염, 머리 위의 도화선 — 그리고 도화선이 다 타기 전에 다음 24시간이 그것에게 무엇을 했는지 골라보세요. 그런 다음 맞혔는지 보여드립니다.",
  introMeta: (n, cooked) =>
    `덱에 실제 토큰 ${n}장${cooked ? ` · ${cooked} 조리됨` : ""} · 목숨 3개 · 연속이 길어질수록 도화선은 짧아집니다`,
  introVerdictBody:
    "Solana 컨트랙트 아무거나 붙여넣으면 열 마리가 숫자를 테이블에 올려놓고 BUY 또는 SELL에 투표합니다.",
  introRadarBody: "토큰을 사기 전, 쉬운 말로 하는 빠른 점검. 같은 데이터, 게임 없음.",
  loadingTitle: "떼가 토큰 냄새를 맡는 중…",
  loadingSub:
    "실제 Solana 풀을 사진 순간의 모습으로 동결하고, 다음 24시간이 무엇을 했는지 확인 중 — 지름길 없음, 가짜 카드 없음",
  errDeckTitle: "덱을 불러오지 못했습니다.",
  errDeckBody:
    "서버는 라이브 CoinGecko 데이터로 덱을 만드는데, 지금은 거기에 닿지 못하고 있습니다. 생물은 어깨를 으쓱합니다 — 가짜 카드를 내느니 아무것도 안 내는 게 낫습니다.",
  tryAgain: "다시 시도",
  revCalledMoon: "맞혔다. 날아갔다.",
  revCalledRug: "냄새로 알아챘다. 러그가 당겨졌다.",
  revTimeoutLine: "도화선이 다 탔다 — 그리고 이게 그 결과다.",
  revMissedMoon: "당신 없이 날아갔다. 차분한 것들은 원래 그렇다.",
  revMissedRug: "러그했다. 단서들이 괜히 땀 흘린 게 아니다.",
  sparkRealNext: "실제 다음 24시간, 시간 단위로",
  photoL: "사진",
  itDidL: "결과",
  worstDipL: "도중 최악의 하락",
  nextToken: "다음 토큰 →",
  revealPoints: (total, base, speed, sb) =>
    `+${total}점 · 기본 ${base} + 속도 ${speed} + 연속 ${sb}`,
  revealNoPoints: "점수 없음 — 목숨 하나가 탄다.",
  statBestStreak: "최고 연속",
  statCalled: "맞힌 수",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `점수 구성: ${c}번 맞춤 × 기본 ${base} = ${bp} · 속도 +${sp} · 연속 +${stp}`,
  firstRugLine: (n) => `첫 러그는 ${n}번째 카드에서 냄새로 잡아냈다. 코는 기억한다.`,
  verdictLink: "이제 Swarm Verdict로 실제 토큰을 확인하기 →",
  canvasMeta: (bs, c, a) => `최고 연속 ${bs}× · ${a}장 중 ${c}장 맞춤`,
  canvasFirstRug: (n) => `첫 러그는 ${n}번째 카드에서 냄새로 잡아냈다`,
  canvasFooter: "실제 Solana 토큰 · 데이터는 CoinGecko · PFP 떼의 게임",
  storyFlawless: "러그들에게는 승산이 없었다.",
  storyFuse: "도화선은 기다리지 않는다 — 토큰들도 기다리지 않았다.",
  storyRuggedHard: "심하게 러그당했다 — 코는 그 전부를 기억한다.",
  storyTooCareful: "너무 조심했다. 달들은 당신 없이 날아갔다.",
  storyNoseForming: "러그를 맡는 코가 자라고 있다.",
  storyTraining: "떼는 아직 이 녀석을 훈련 중이다.",
  storyRuggedAgain: "또 러그. 코는 혹독하게 배우는 중이다.",
  storyRough: "거친 판. 코는 영수증을 보관한다.",
"""

BLOCKS["zh"] = """
  introBody:
    "每张卡都是一个真实的 Solana 代币，按它一天或几天前的样子原封不动地冻结。读懂这只生物——它脚下的水洼、它长出的胡子、它头上的导火线——在导火线烧完之前，判断接下来的 24 小时对它做了什么。然后我们会告诉你判断得对不对。",
  introMeta: (n, cooked) =>
    `牌组里有 ${n} 个真实代币${cooked ? ` · 烹制于 ${cooked}` : ""} · 3 条命 · 连对越长，导火线越短`,
  introVerdictBody:
    "粘贴任何 Solana 合约，十只虫会把数字摆在桌上，投票 BUY 或 SELL。",
  introRadarBody: "买代币之前，用大白话快速检查一遍。同样的数据，没有游戏。",
  loadingTitle: "虫群正在嗅探代币…",
  loadingSub:
    "把真实的 Solana 池子冻结在它们的照片时刻，核查接下来的 24 小时做了什么——没有捷径，没有假卡",
  errDeckTitle: "牌组没能加载。",
  errDeckBody:
    "服务器用 CoinGecko 的实时数据构建牌组，而现在它连不上。生物耸耸肩——我们宁愿什么都不端，也不上假卡。",
  tryAgain: "再试一次",
  revCalledMoon: "你判断对了。它飞了。",
  revCalledRug: "你闻出来了。地毯被抽走了。",
  revTimeoutLine: "导火线烧完了——这就是它做的事。",
  revMissedMoon: "它没带你就飞了。安静的家伙都这样。",
  revMissedRug: "它 rug 了。线索出汗是有原因的。",
  sparkRealNext: "真实的接下来的 24 小时，逐小时",
  photoL: "照片",
  itDidL: "它做了",
  worstDipL: "途中最大跌幅",
  nextToken: "下一个代币 →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} 分 · ${base} 基础 + ${speed} 速度 + ${sb} 连对`,
  revealNoPoints: "没有分数——烧掉一条命。",
  statBestStreak: "最佳连对",
  statCalled: "判断正确",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `分数怎么来的：${c} 次正确 × ${base} 基础 = ${bp} · 速度 +${sp} · 连对 +${stp}`,
  firstRugLine: (n) => `第一个 rug 在第 ${n} 张卡上被闻出来。鼻子记得。`,
  verdictLink: "现在用 Swarm Verdict 检查一个真实代币 →",
  canvasMeta: (bs, c, a) => `最佳连对 ${bs}× · ${a} 张中判断对 ${c} 张`,
  canvasFirstRug: (n) => `第一个 rug 在第 ${n} 张卡上被闻出来`,
  canvasFooter: "真实的 Solana 代币 · 数据来自 CoinGecko · PFP 虫群的游戏",
  storyFlawless: "那些 rug 根本没机会。",
  storyFuse: "导火线不会等——代币们也没等。",
  storyRuggedHard: "被 rug 得很惨——鼻子每一个都记得。",
  storyTooCareful: "太谨慎了。月亮没带你就飞了。",
  storyNoseForming: "一只闻 rug 的鼻子正在形成。",
  storyTraining: "虫群还在训练这一位。",
  storyRuggedAgain: "又被 rug 了。鼻子在用惨痛的方式学习。",
  storyRough: "艰难的一局。鼻子会保管收据。",
"""

BLOCKS["zh-TW"] = """
  introBody:
    "每張卡都是一個真實的 Solana 代幣，按它一天或幾天前的樣子原封不動地凍結。讀懂這隻生物——它腳下的水窪、它長出的鬍子、它頭上的導火線——在導火線燒完之前，判斷接下來的 24 小時對它做了什麼。然後我們會告訴你判斷得對不對。",
  introMeta: (n, cooked) =>
    `牌組裡有 ${n} 個真實代幣${cooked ? ` · 烹製於 ${cooked}` : ""} · 3 條命 · 連對越長，導火線越短`,
  introVerdictBody:
    "貼上任何 Solana 合約，十隻蟲會把數字擺在桌上，投票 BUY 或 SELL。",
  introRadarBody: "買代幣之前，用大白話快速檢查一遍。同樣的資料，沒有遊戲。",
  loadingTitle: "蟲群正在嗅探代幣…",
  loadingSub:
    "把真實的 Solana 池子凍結在它們的照片時刻，核查接下來的 24 小時做了什麼——沒有捷徑，沒有假卡",
  errDeckTitle: "牌組沒能載入。",
  errDeckBody:
    "伺服器用 CoinGecko 的即時資料構建牌組，而現在它連不上。生物聳聳肩——我們寧願什麼都不端，也不上假卡。",
  tryAgain: "再試一次",
  revCalledMoon: "你判斷對了。它飛了。",
  revCalledRug: "你聞出來了。地毯被抽走了。",
  revTimeoutLine: "導火線燒完了——這就是它做的事。",
  revMissedMoon: "它沒帶你就飛了。安靜的傢伙都這樣。",
  revMissedRug: "它 rug 了。線索出汗是有原因的。",
  sparkRealNext: "真實的接下來的 24 小時，逐小時",
  photoL: "照片",
  itDidL: "它做了",
  worstDipL: "途中最大跌幅",
  nextToken: "下一個代幣 →",
  revealPoints: (total, base, speed, sb) =>
    `+${total} 分 · ${base} 基礎 + ${speed} 速度 + ${sb} 連對`,
  revealNoPoints: "沒有分數——燒掉一條命。",
  statBestStreak: "最佳連對",
  statCalled: "判斷正確",
  scoreBuilt: (c, base, bp, sp, stp) =>
    `分數怎麼來的：${c} 次正確 × ${base} 基礎 = ${bp} · 速度 +${sp} · 連對 +${stp}`,
  firstRugLine: (n) => `第一個 rug 在第 ${n} 張卡上被聞出來。鼻子記得。`,
  verdictLink: "現在用 Swarm Verdict 檢查一個真實代幣 →",
  canvasMeta: (bs, c, a) => `最佳連對 ${bs}× · ${a} 張中判斷對 ${c} 張`,
  canvasFirstRug: (n) => `第一個 rug 在第 ${n} 張卡上被聞出來`,
  canvasFooter: "真實的 Solana 代幣 · 資料來自 CoinGecko · PFP 蟲群的遊戲",
  storyFlawless: "那些 rug 根本沒機會。",
  storyFuse: "導火線不會等——代幣們也沒等。",
  storyRuggedHard: "被 rug 得很慘——鼻子每一個都記得。",
  storyTooCareful: "太謹慎了。月亮沒帶你就飛了。",
  storyNoseForming: "一隻聞 rug 的鼻子正在形成。",
  storyTraining: "蟲群還在訓練這一位。",
  storyRuggedAgain: "又被 rug 了。鼻子在用慘痛的方式學習。",
  storyRough: "艱難的一局。鼻子會保管收據。",
"""

FILES = {
    "es": "es.ts", "fr": "fr.ts", "de": "de.ts", "it": "it.ts",
    "pt": "pt.ts", "tr": "tr.ts", "id": "id.ts", "vi": "vi.ts",
    "ru": "ru.ts", "ar": "ar.ts", "hi": "hi.ts", "th": "th.ts",
    "ja": "ja.ts", "ko": "ko.ts", "zh": "zh.ts", "zh-TW": "zh-TW.ts",
}

KEY_RE = re.compile(r"^  ([A-Za-z]+):")

def strip_keys(lines):
    out = []
    i = 0
    while i < len(lines):
        m = KEY_RE.match(lines[i])
        if m and m.group(1) in REMOVE:
            # skip until quotes/backticks balance and line ends with ','
            bt = 0
            dq = 0
            while i < len(lines):
                line = lines[i]
                bt += line.count("`")
                dq += line.count('"')
                i += 1
                if bt % 2 == 0 and dq % 2 == 0 and line.rstrip().endswith(","):
                    break
            continue
        out.append(lines[i])
        i += 1
    return out

def main():
    base = "src/lib/i18n/dict/"
    for code, fn in FILES.items():
        path = base + fn
        src = io.open(path, encoding="utf-8").read()
        lines = src.split("\n")
        lines = strip_keys(lines)
        # insert block right after the footerLine line
        out = []
        inserted = False
        for line in lines:
            out.append(line)
            if not inserted and line.strip().startswith("footerLine:"):
                out.append(BLOCKS[code].strip("\n"))
                inserted = True
        assert inserted, code
        io.open(path, "w", encoding="utf-8").write("\n".join(out))
        print(code, "patched")

if __name__ == "__main__":
    main()
