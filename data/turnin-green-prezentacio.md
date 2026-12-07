<!-- forrás: turnin-green-prezentacio.pdf | sha256: 5426311b232e5cb18965a8322dc473425c5d632d4c8f4818d40226e59c58a98e -->

<!-- oldal 1 -->

0 1 / 1 0 · A J Á T É K

B U I L D · B A L A N C E · T H R I V E

## Ipari tycoon a böngészőben: gazdasági növekedés kontra a természet terhelése.

- J Á T É K K É P

Bányákat, kutakat, erőműveket és gyárakat építesz, a termékeiket eladod.

Minden épület energiát kér, és a legtöbb CO₂-t bocsát ki.

A HUD-on egyetlen szám: a CO₂. 15%-tól villog, 20%-nál vége a játéknak.

## 23 technológia 3 energiaág 58 saját 3D modell HU/EN

T U R N I N ' G R E E N · 0 x d 1 5 e a 5 e d

0 1 / 1 0

<!-- oldal 2 -->

# 0 2 / 1 0 · H O G Y A N K É S Z Ü L T Papírvázlattól a játszható játékig

0 1 · P A P Í R V Á Z L A T

0 2 · K É P E R N Y Ő T E R V

0 3 · S P E C I F I K Á C I Ó

0 4 · K É S Z J Á T É K

spec/

├ game-dilemma.md

├ economy.md

├ buildings-and-tech-

tree.md

├ dashboard.md

# › › ›

├ tech-stack.md

└ … 14 dokumentum

## Ötlet a füzetben

## Drótváz

## Minden szabály leírva

## Böngészőben fut

Az irányítópult első terve kockás papíron: termelés, tech tree, építés, beállítások.

Menük és a piac elrendezése (Base44), még színek nélkül.

A spec a játék „forráskódja” emberi nyelven: az AI ebből dolgozik.

Ugyanaz az irányítópult, ami a papíron kezdődött.

# 9 nap fejlesztés

# 85 commit

# ~8 600 sor JavaScript

2026. NOV. 29. – DEC. 7.

GIT + GITHUB, PULL REQUESTEK

GAME/SRC

H O G Y A N K É S Z Ü L T · 1 / 3

0 2 / 1 0

<!-- oldal 3 -->

# 0 3 / 1 0 · H O G Y A N K É S Z Ü L T Technológia és AI-csapattársak

H Á R O M R É T E G E G Y K É P E R N Y Ő N

M I T M E L Y I K A I - E S Z K Ö Z Z E L

## FELSŐ · THREE.JS Kártyák élő 3D modellek az építőlapon és a wikiben

KÓD Antigravity IDE · Claude Opus 4.6

3D MODELLEK Blender + Blender MCP · Claude

ZENE Suno AI v4

## KÖZÉPSŐ · PHASER 4 Felület HUD, irányítópult, menük, hangok

SPEC, TERVEZÉS VS Code · GitHub Copilot Chat · Codex

KÉPERNYŐTERV Base44

## ALSÓ · THREE.JS 3D világ pálya, épületek, füst, köd, hó

AGENTS.MD · KÖZÖS SZABÁLYKÖNYV

Több AI-ügynök dolgozott egy kódon. Minden döntés fájlban van, nem egy beszélgetésben, így bármelyik ügynök ugyanonnan folytatja.

JÁTÉKLOGIKA · SIMA JAVASCRIPT

Független a kirajzolástól, ezért böngésző nélkül is fut: ezen mérjük a gazdaságot.

VITE BUILD → GITHUB ACTIONS → GITHUB PAGES

Feltöltés előtt automatikus szabály- és típusellenőrzés: hibás verzió nem kerül ki.

H O G Y A N K É S Z Ü L T · 2 / 3

0 3 / 1 0

<!-- oldal 4 -->

# 0 4 / 1 0 · H O G Y A N K É S Z Ü L T 3D modellek kódból, Blenderben

# −51%

# 58

# 30+

saját 3D modell

letöltési méret 16,8 → 8,2 MB

fps integrált videokártyán

Blender MCP: az AI közvetlenül vezérli a Blendert.

Minden modellt egy Python-szkript épít fel, így bármikor újragyártható és javítható.

Kötelező minőségellenőrzés: egymásba csúszó lapok, lebegő részek, rossz normálok.

Méretösszehasonlító oldal: minden modell egymás mellett, hogy az arányok stimmeljenek.

Optimalizálás: egyszerűbb anyagok, élsimítás nélkül: Intel UHD-n 17–29 → 31–39 fps.

A JÁTÉK WIKIJÉBŐL · FINOMÍTÓ, SZÉNBÁNYA, ATOMERŐMŰ, SZÉLERŐMŰ, GYÁR …

H O G Y A N K É S Z Ü L T · 3 / 3

0 4 / 1 0

<!-- oldal 5 -->

# 0 5 / 1 0 · G A Z D A S Á G I M O T O R Termelési láncok és közös raktár

F O S S Z I L I S Szénbánya → szén $10 → Erőmű · Hőerőmű → energia $3

szén + energia → Gyár → áru $45

Pumpjack · Olajkút → olaj $15 → Finomító → üzemanyag $30

Gázfúrótorony → gáz $11

N U K L E Á R I S Uránbánya → uránérc $14 → Urándúsító → fűtőanyag $450 → Atomerőmű → energia

T I S Z T A Szél · Napelemek → energia időjárásfüggő

Az atomerőmű melléktermése a kiégett fűtőelem: 10 raktárhelyet foglal, elszállítása 30 $/db.

A K Ö R Közös raktár → Piac: kézi eladás → $ → Építés · tech feloldás → több termelés → CO₂ ↑

I D Ő

E N E R G I A

H Á L Ó Z A T

R A K T Á R

1 játéknap = 2 valós perc

Ha elfogy, az épületek leállnak

Transzformátor nélkül 10% elvész

Véges: ami nem fér el, elvész

G A Z D A S Á G I M O T O R · 1 / 3

0 5 / 1 0

<!-- oldal 6 -->

# 0 6 / 1 0 · G A Z D A S Á G I M O T O R A CO₂: egy véges keret az egész játékra

S Z É N - K E R E T ( 2 0 % )

# 1 248 1 248 CO₂-pont

Minden szennyező épület percenként pontot ad a kerethez.

Lerakás előtt látszik, mennyivel kerül közelebb a 20%. A gáztisztítónál: mennyivel távolabb.

Emelkedő szén-díj: minden pontért fizetni kell, naponta +0,25 $/pont, legfeljebb 20 $.

és soha nem csökken

0% 10% 15% 20%

Gáztisztító: a CO₂-t csak −40% / −20%-kal csökkenti, a szmogot −80% / −50%-kal. A szűrő nem oldja meg a klímát.

nyugodt sárga villog GAME OVER

A köd a pályán az utolsó 5 nap kibocsátását mutatja.

A H U D E L Ő R E S Z Ó L : H Á N Y N A P V A N H Á T R A

A kérdés így nem az, hogy szennyezel-e, hanem hogy mire költöd a keretet.

VALÓS PÁRHUZAM · IPCC AR6 A felmelegedés a összesített kibocsátástól függ: 2020-tól kb. 500 milliárd tonna CO₂ fér bele az 1,5 °C-ba (50% eséllyel).

G A Z D A S Á G I M O T O R · 2 / 3

0 6 / 1 0

<!-- oldal 7 -->

# 0 7 / 1 0 · G A Z D A S Á G I M O T O R Piac, olcsóbbodó zöld, időjárás

## 0 1 · T E L Í T Ő D Ő P I A C Aki mindig ugyanazt adja el, egyre kevesebbet kap

## 0 2 · T A N U L Á S I G Ö R B E A zöld drágán indul, de egyre olcsóbb

## 0 3 · I D Ő J Á R Á S A zöld energia valódi hátránya: a megbízhatóság

Olaj ára az eladott mennyiség szerint ($)

Szél- és napenergia ára a listaár %-ában

100%

$15

$15

80%

$10

$7,50 – a fele

$3,75

60%

$5

alsó korlát 50%

$0

40%

0 2e 4e 6e 8e

0 20 40 60

eladott olaj (ezer egység) →

játéknap →

a HUD havazáskor

Naponta −1,5%, minden tiszta erőművel −0,5%, legfeljebb a listaár feléig.

ár = alapár / (1 + eladott / K)

Esőben a szélerőmű áll.

Kb. 2 nap alatt felére áll vissza. Az energia piaca 40%-kal szűkebb.

Valóságban: a napelemes áram ára 2010 és 2023 között 90%-kal csökkent (IRENA).

Hó alatt a napelem áll.

A HUD előre jelzi a változást.

G A Z D A S Á G I M O T O R · 3 / 3

0 7 / 1 0

<!-- oldal 8 -->

# 0 8 / 1 0 · K I E G Y E N S Ú L Y O Z Á S Mérés a játék saját motorjával

M I T T A L Á L T U N K , É S M I T J A V Í T O T T U N K

$ npm run economy -- strategies 360

PROBLÉMA MÉRŐSZÁM ELŐTTE UTÁNA

› 15 automata játékos (bot)

Gáztisztító túl erős olajfúró + nedves tisztító, $/CO₂-pont 399 → 133

› rögzített seed, 360 játékperc

› böngésző nélkül, percek alatt

Végtelen piac csak zöld bot eladása 240 percig 1,08 M$ → 0,28 M$

A H A N G O L Á S K Ö R E

Szénerőmű: rossz üzlet $/CO₂-pont 6,7 → 12

01 Játékteszt, visszajelzés

02 Mérés: megtérülés, CO₂/$

Atomenergia nem opció építési ár $ / (energia/perc) 204,7 → 72,4

03 Javaslatok (J1–J10)

04 Döntés: elfogad / elvet

Túl gyorsan fogyott a pénz szén-díj, $/pont/nap 0,5 → 0,25

…majd újramérés, amíg a dilemma valódi nem lesz.

A zöld túl könnyű lett csak zöld bot pénze 360 percnél 375e $ → 156e $

A KIINDULÓ KÉRDÉS Tényleg drágább és lassabb a zöld? Igen: a fosszilis kitermelés ~2,5× gyorsabban hozza vissza a pénzt.

K I E G Y E N S Ú L Y O Z Á S · 1 / 2

0 8 / 1 0

<!-- oldal 9 -->

# 0 9 / 1 0 · K I E G Y E N S Ú L Y O Z Á S Melyik stratégia nyer? Az időben váltó.

Vagyon a játék végén (ezer $; pénz + épületek fél értéke) ✓ túléli a 360 percet ✕ game over

# +17%

J Fosszilis indulás, váltás 8% CO₂-nál ✓ túlél CO₂ 11,8%

335e

A fosszilis indulás és időben (8%-nál) váltás többet hoz, mint a kezdettől teljes zöld.

K Fosszilis indulás, váltás 14% CO₂-nál ✓ túlél CO₂ 16,3%

331e

Q Atomlánc, kezdő olajkút lebontva ✓ túlél CO₂ 5,8%

290e

LOCK-IN

F Csak tiszta, de a kezdő olajkút marad ✕ 312. perc

Aki későn vált, belebukik: a már megépült szennyezők tovább termelik a CO₂-t.

288e

CO₂ 20%

L Teljes zöld, kezdő olajkút lebontva ✓ túlél CO₂ 5,8%

287e

A Fosszilis mohóság ✕ 312. perc

272e

MEGLEPETÉS

CO₂ 20%

Egyetlen meghagyott kezdő olajkút is elég a bukáshoz: a „csak tiszta” stratégia így is a 312. percben véget ér.

Automata botok, seed 7, 2026-12-07-i értékek. Irányt mutatnak, nem optimális játékot.

K I E G Y E N S Ú L Y O Z Á S · 2 / 2

0 9 / 1 0

<!-- oldal 10 -->

# 1 0 / 1 0 · Ö S S Z E F O G L A L Á S Növekedés vagy természet? Időzítés.

# „Nem az a kérdés, hogy szennyezel-e, hanem hogy mire költöd a keretet, és mikor váltasz.”

J Ö V Ő B E L I T E R V E K

„Nettó nulla” kihívás győzelmi céllal

CO₂-leválasztó és akkumulátoros energiatárolás

A dilemma: a fosszilis gyors pénzt hoz, a zöld drágább és szeszélyes, de a CO₂-keret véges.

Állatvilág, havas modellek, több zeneszám

Napszakok és fiókhoz kötött mentés

A gondolat: a zöld annál olcsóbb, minél többen építik. Aki időben vált, többet nyer; aki halogat, azt a saját múltja buktatja el.

Okosabb botok az atomág kiméréséhez

Nincs győztes épület, csak jó és rossz időzítés.

# Köszönjük a figyelmet!

mathias-rex.github.io/turning-green

T U R N I N ' G R E E N · 0 x d 1 5 e a 5 e d · 8 . O S Z T Á L Y

1 0 / 1 0
