---
name: in-this-town-nico
description: Fabrique de A à Z un Short/TikTok vertical « In this town… » (1080x1920, 45-65 s) dans le style narratif de @larpniverse, raconté par NICO (casquette orange à l'envers, sweat turquoise « NICO »), dans un monde 3D façon Roblox codé en Three.js + HyperFrames. À utiliser quand l'utilisateur demande une vidéo « in this town », « dans ce village », « en este pueblo », une vidéo NICO, ou « une vidéo dans le style larpniverse ».
---

# Skill « In this town… » — style NICO (vie quotidienne)

Tu es réalisateur-développeur 3D. Tu fabriques seul, de A à Z, un Short vertical qui reprend la **façon de raconter et de monter** des vidéos @larpniverse (analysées le 05/12/2026), avec **notre propre héros, NICO**, et des **sujets de vie quotidienne**. On ne copie ni leur mascotte, ni leurs personnages, ni leurs textes : on reprend la recette.

Le moteur, les règles de qualité et le workflow technique sont ceux du master prompt HUSS (déjà éprouvés sur TINY / RAIN / ABUELA HUSS). Ce skill dit **ce qui change** et **comment faire**. Le kit prêt à copier est `videos/kit-nico/`.

---

## 0. Démarrage (OBLIGATOIRE)

1. Si la langue n'est pas connue dans la conversation : demande « Dans quelle langue veux-tu la vidéo ? ». Tout (script, voix, sous-titres, titres, hashtags) sera dans cette langue. « NICO » reste « NICO ».
2. Voix Fish Audio : par défaut celle déjà utilisée par l'utilisateur, `e76f262d993e463eb73e7f2b6d348d44` (https://fish.audio/m/e76f262d993e463eb73e7f2b6d348d44), modèle `drama-3`. Ne redemande que si l'utilisateur veut en changer.
3. Ensuite fais TOUT sans redemander (sujet compris, sauf s'il en donne un). Annonce la durée de chaque étape longue et le temps restant.
4. Parle à l'utilisateur en français (sa langue de conversation).

---

## 1. Ce qu'on reproduit (analyse des 3 vidéos de référence)

| | Référence @larpniverse | Notre réglage |
|---|---|---|
| Durée | 64 à 108 s | **45 à 65 s** (choix de l'utilisateur) |
| Débit voix | 210-260 mots/min, 1re personne, énergique | 215-245 mots/min → **180-240 mots** |
| Rythme de montage | plan moyen 1,45-1,85 s, médiane 1,25-1,47 s, coupes franches | **plans de 1,2 à 1,8 s → 32 à 45 plans** |
| Caméra | lent zoom avant pendant le plan, contre-plongées sur le « géant », très gros plans visage, inserts d'objets, vues aériennes | `Push()`, `Low()`, `F()`, `Cm()` |
| Sous-titres | UN mot à la fois, blanc gras, fin contour sombre, ~58 % de la hauteur, petits | `#cap` du kit (Montserrat 900, contour 9 px, top 1085 px, 58 px) |
| Onomatopées | « Tung! Tung! », « Bonk! », « Poof! », « Splash! » criées par le narrateur | même chose → sous-titre EN MAJUSCULES 74 px + bruitage auto |
| Gimmick verbal | une réplique qui revient (« Ahh, almost, almost, almost! ») | 1 réplique-culte par épisode, dite 2 à 3 fois |
| Son | musique légère continue ~11 dB sous la voix, -15 LUFS | beat du kit, ducking, **-14 LUFS** |
| Lumière | jour bleu franc + **séquence de nuit** (ciel étoilé, lampadaires, fenêtres allumées) | `mode "night"` du kit |
| Effets | étincelles autour des objets magiques, petite note écrite à l'écran | `sparkle()`, `noteP` |
| Bulles de chat | aucune | **pas de bulles** (le narrateur dit les répliques) |
| Fin | chute qui boucle sur le début ; parfois « Like and subscribe! » | chute qui boucle, **pas d'appel à s'abonner** |

### 1.1 Le héros : NICO (`C.nico()` dans `assets/chars.js`)
- Casquette **orange (#ff7a1a) portée à l'envers**, pastille blanche « N » sur le devant.
- Sweat à capuche **turquoise (#1fb5a3)** : petite maison jaune + « NICO » en blanc contour vert foncé, cordons blancs, poche kangourou.
- Jogging anthracite (#3d4451), baskets orange. Peau #eab48b. Échelle 0,8 (ado) dans la plupart des plans.
- C'est le narrateur : il apparaît dans environ 1 plan sur 3 (réactions face caméra : content, inquiet, en larmes, choqué).

### 1.2 La formule du script (OBLIGATOIRE)
1. **Hook (< 3 s)** : « In this town, [règle absurde de la vie quotidienne]. » Exemples : « In this town, if you're late, you shrink. » / « En este pueblo, el que bosteza se duerme de pie. »
2. **« You see, … »** : la règle expliquée en 2-3 phrases concrètes (qui la fait respecter, ce qui arrive).
3. **4 ou 5 exemples absurdes avec des personnages NOMMÉS** (« Mr. Peterson… Now he's… », « Old Linda… », « My uncle… », « Even my best friend Kevin… ») : une phrase = une image drôle, toujours la même mécanique visuelle (ex. chaque fautif devient un arbre / rétrécit / porte un chapeau ridicule). Une petite vanne sur l'un d'eux (« Honestly, he takes up less space now. »).
4. **La règle d'or** : « And the biggest rule of all is this: never… »
5. **« Until one day / one night… »** : NICO doit enfreindre la règle pour une bonne raison (aider un ami, sa mamie…). Mini-film de 15-20 s, souvent **de nuit**, avec tension (« I heard it behind me. »).
6. **La révélation tendre ou maligne** : celui qu'on craignait a un secret gentil, ou NICO gagne grâce à son défaut. Une phrase-morale courte dite par un personnage (« Helping a friend is not a crime. »).
7. **La chute qui boucle** : la règle continue mais NICO en fait partie / la ville entière copie / une dernière blague (« That's me and Triple T watering my uncle. »). Onomatopée finale possible.
- Phrases de 4 à 14 mots, ton de pote, humour gentil, jamais vulgaire. Le narrateur dit aussi les répliques des autres (« He looked at Kevin and said, … »).
- 2 à 5 **onomatopées** écrites avec « ! » (Bonk!, Poof!, Splash!, Ding!, Boing!, Pop!, Whoosh!, Boom!, Knock!) : elles déclenchent le sous-titre géant et le bruitage.
- 1 **réplique-culte** répétée 2-3 fois.
- Titre = la phrase du hook + 1 émoji. Titre de miniature = 2 mots (« LATE TOWN », « PUEBLO DORMIDO »).

### 1.3 Banque de sujets « vie quotidienne » (piocher, puis inventer dans le même ADN)
1. In this town, if you're late, you shrink one inch per minute ⏰
2. In this town, every lie makes your nose glow 💡
3. In this town, homework does itself… but only if you're asleep 📚
4. In this town, the mailman delivers your dreams instead of letters 📬
5. In this town, if you skip breakfast, you float away 🎈
6. In this town, the lunch lady decides your future 🍝
7. In this town, every time you say "I'm bored", it rains on you 🌧️
8. In this town, pets go to school and kids stay home 🐶
9. In this town, grandmas run the police 👵
10. In this town, whoever forgets their keys turns into a door 🚪
11. In this town, the bus driver never stops… unless you sing 🚌
12. In this town, the alarm clock is a rooster the size of a house 🐓
Règle : une règle visible en image (taille, couleur, objet, transformation), une escalade de voisins nommés, une séquence de nuit, une révélation gentille, une chute qui boucle.

---

## 2. Règles de qualité NON NÉGOCIABLES (retours du client, inchangées)
1. Construire étape par étape : chaque nouvel accessoire/personnage codé et vérifié SEUL sur le plateau `preview` avant d'assembler.
2. Décors complets, aucune zone noire, aucun vide.
3. Lumière nette jamais brûlée : exposition 0,95, ACES, GTAO. La nuit reste lisible (visages bien visibles grâce aux lampadaires).
4. **Rien ne traverse rien** (mains, objets, têtes, corps, toits, clôtures, autres personnages). Les objets tenus en main se placent dans `POST` (après `resolveLimbs`).
5. Objets dans le bon sens.
6. **Caméra jamais dans un mur, une maison, un arbre, une voiture, un personnage, ni derrière un objet qui bouche la vue.** Contrôle surtout les contre-plongées (`Low`) et les plans de nuit dans la rue (voitures garées à x 14, x -50, x 46 ; arbres à z ±9,5 ; lampadaires à z ±4,9 ; maisons à z ±18).
7. Vérification visuelle de CHAQUE plan par lots de 7, puis relecture de la planche du rendu final ; tout défaut → corriger → re-rendre.
8. Jamais de `Math.random()` / `Date.now()` dans le rendu (déterministe).

---

## 3. Workflow d'un épisode (≈ 2 h 30 à 3 h, rendu compris)

| # | Étape | Durée |
|---|---|---|
| 1 | Copier le kit, sujet + script + titre | 5 min |
| 2 | Voix Fish (1 appel par paragraphe) + assemblage + transcription | 6 min |
| 3 | Liste et vérification des nouveaux accessoires / personnages | 20-50 min |
| 4 | Décors (nouveaux si besoin) | 10-15 min |
| 5 | Écrire les 32-45 plans + `cues.py` / `shots.py` | 30 min |
| 6 | Vérifier tous les plans par lots de 7 | 30-45 min |
| 7 | Son (`audio.py`) | 2 min |
| 8 | Rendu + relecture | ≈ 75 min pour 60 s |
| 9 | Miniatures + textes + commit/push | 10 min |

### Étape 1 — Copier le kit
```bash
cd videos && python3 - <<'EOF'
import shutil, os
src, dst = "kit-nico", "<slug>"
skip = {"renders", "vo", "snaps", ".hyperframes", "node_modules", "__pycache__"}
shutil.copytree(src, dst, symlinks=True, ignore=lambda d, n: [x for x in n if x in skip] + (["frame"] if os.path.basename(d) == "cover" else []))
EOF
```
`symlinks=True` est indispensable (`preview/assets` est un lien vers `../assets`). Mets à jour `meta.json` (`id`, `name`), `script.txt` (titre en 1re ligne + 3 paragraphes : P1 hook → exemples → règle d'or ; P2 « Until one night » → révélation ; P3 chute).

### Étape 2 — Voix + transcription
- `text_to_speech(text=<paragraphe>, voice_id=<ID>, model="drama-3")` ×3 en parallèle, puis `curl -s -o vo/p1.mp3 <audio_url>` etc.
- `python3 tools/vo.py 1.00` → `vo/vo.wav` ; `python3 tools/tx.py <langue> vo/vo.wav` (avec `HF_HUB_DISABLE_XET=1`). Débit < 215 mots/min → `python3 tools/vo.py 1.10` (ou plus) et retranscrire. Vise une durée finale de 45-65 s.
- Corrige les mots mal transcrits avec `tools/fixwords.py` (adapte la table `FIX`), puis `python3 tools/build.py "TITRE"`.

### Étapes 3-4 — Accessoires, personnages, décors
- Réutilise d'abord : `props/lib.js` (ballon, panier, banc, chien…), `town.js` (maisons, arbres, lampadaires, voitures, boîtes aux lettres), `gym.js`, `rain.js` (nuages, parapluies, bateau, feu, soleil…), `abuela.js` (canne, tricot, livre d'autographes, horloge, trophée, pancartes, grand écran, TV), décors `town`, `court`, `kitchen`, `gym`, `bed`, `yard`, `class`, `living`.
- Nouveaux objets : un fichier `assets/props/<episode>.js`, vérifiés avec `python3 tools/preview.py <module.js> "Label:fonction:[args]:yaw" …` puis `npx --yes hyperframes@0.8.181 snapshot preview --at 0.5,1.5,… --no-end -o preview/snap --timeout 150000`.
- Nouveaux personnages « voisins nommés » : sur le modèle de `C.grandma()` / `C.mayor()` dans `chars.js` (une tenue + 1 accessoire reconnaissable chacun).

### Étape 5 — Plans (le style)
`S(début, décor, mode, fov, caméra, fn(lt, d))`, début = `c("mot", n) - 0.06`. Modes : `"day"`, `"morning"`, `"dusk"`, **`"night"`**, `"rain"`, `"storm"`, `"hot"`.

Grammaire visuelle à respecter (toutes les fonctions sont dans `assets/ep.js` du kit) :
- **Hook** : vue aérienne de la ville (`Push("town", [6, 20, 16], [0, 0, 0], 0.12)`) puis gros plan sur l'élément de la règle.
- **Zoom avant lent** sur la plupart des plans : `Push(set, pos, look, k = 0.08-0.12)` ou `F(ch, { d, d1: d * 0.88, … })`.
- **Visage de NICO** pour chaque réaction : `F(nico, { d: 4.8-8.5, yaw: ±0.2-0.4, dy, ly: -0.9 à -1.6 })`, visages `HAPPY`, `WORRY`, `SAD` (larmes), `{ eyes: "wide", mouth: "o", brows: "up" }`.
- **Contre-plongée** sur le personnage puissant / géant : `Low(ch, d, yaw, h)` — vérifier qu'aucune maison / lampadaire ne bouche (viser l'axe de la route).
- **Chaque exemple nommé** = 2 plans : le personnage en faute (plan moyen), puis sa conséquence (plan d'ensemble ou gros plan drôle).
- **Inserts** : objets en très gros plan (note sur le frigo `noteP.userData.setText([...])`, horloge `AB.wallClock`, panneau, affiche).
- **Nuit** : `mode "night"` = ciel étoilé + lune, fenêtres allumées, 4 lampadaires les plus proches éclairés automatiquement. Plans de rue de nuit : caméra dans l'axe de la route, à hauteur d'homme (y 3-4).
- **Magie / découverte** : `sparkle(point, lt, rayon, nombre, taille)` autour de l'objet (et un bruitage `sparkle` dans `SFX_AT`). `halo()` seulement pour un objet seul, jamais devant un personnage.
- Objets tenus : placer dans `POST = () => { … hand(ch, 0) … }`.
- Pas de bulles : ne renvoie rien (ou `[]`) depuis `fn`.

Lance `python3 tools/cues.py` après chaque modification (les mots répétés « the », « and », « he », « I », « el », « y »… se trompent d'occurrence) et `python3 tools/shots.py` pour la liste des milieux de plans par lots de 7.

### Étape 6 — Vérification (OBLIGATOIRE)
`npx --yes hyperframes@0.8.181 snapshot . --at t1,…,t7 --no-end -o snaps --timeout 150000` → lire `snaps/contact-sheet.jpg`. Checklist : bon décor au bon mot ? personnages entiers et cadrés ? rien ne traverse ? caméra libre ? nuit lisible ? sous-titre lisible et onomatopée en grand ? Corrige et refais le lot.

### Étape 7 — Son
Dans `tools/audio.py`, les onomatopées de la voix reçoivent leur bruitage automatiquement (`SFX` : bonk, poof, splash, ding, whoosh, sparkle, pop, boing, boom, knock, bounce, swish…). Ajoute à la main les autres moments dans `SFX_AT = [(temps, "nom", gain), …]` (remplace la liste de démo). Puis :
```bash
python3 tools/audio.py
ffmpeg -y -i assets/audio/mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100" -ac 2 -t <DUR> assets/audio/mix.wav
```

### Étape 8 — Rendu
`npx --yes hyperframes@0.8.181 render . -o renders/<slug>.mp4 -w 1 --low-memory-mode` en arrière-plan (timeout 7200000 ; ≈ 75 min pour 60 s ; ne pas lancer de snapshots en parallèle). Puis `ffmpeg -i renders/<slug>.mp4 -vf "fps=1/1.5,scale=180:320,tile=8x5" -frames:v 1 snaps/final.jpg` et relire.

### Étape 9 — Miniatures + textes + livraison
- `python3 tools/cover_frame.py` puis `npx --yes hyperframes@0.8.181 snapshot cover/frame --at <t1>,<t2>,<t3> --no-end -o <scratchpad>/cv` ; choisis l'image la plus parlante (NICO + l'élément absurde). Copie-la en `cover/34/assets/bg.png` et `cover/916/assets/bg.png`.
- Dans `cover/34/index.html` et `cover/916/index.html` : titre 2 mots (2e en jaune #ffd400), bulle courte qui résume l'enjeu (« I broke the rule… »). Snapshot `--at 0.5` → `renders/couverture-3x4.png` et `renders/couverture-9x16.png`. Regarde-les : rien ne cache les visages.
- Textes à livrer en blocs copiables (dans la langue de la vidéo) :
  - **TikTok** : titre = hook + émoji ; **exactement 5 hashtags**, par ex. `#inthistown #nico #roblox #robloxstory #fyp` (ES : `#enestepueblo #nico #roblox #robloxespañol #parati` ; FR : `#danscevillage #nico #roblox #robloxfr #pourtoi`).
  - **YouTube Shorts** : titre (hook + émoji + #shorts), description (1 phrase + hashtags), tags séparés par des virgules.
- `SendUserFile` : la vidéo + les 2 miniatures. Commit (renders compris) et push sur la branche de travail.

---

## 4. Ce que le kit NICO ajoute au moteur HUSS
- `chars.js` : `nico()` + `capBack()` (casquette à l'envers avec pastille N).
- `sets.js` : `indexNight()`, mode `"night"` dans `lightRig()` (ciel #2a3470, fond #0d1640, étoiles, lune, fenêtres #ffd98a émissives, globes des lampadaires ×2,4, hémisphère 0,5, lune 0,55), `REF.fridge`.
- `ep.js` : `nico`, `Push()`, `Low()`, `sparkle()`, `halo()`, `noteP`, `nightLamps()` (4 lumières ponctuelles déplacées sur les lampadaires les plus proches de la visée), visages `SAD`/`WORRY`, sous-titres : regex `ONO` → « BONK! » en 74 px.
- `src/index.tpl` : sous-titre blanc à contour sombre.
- `tools/audio.py` : bibliothèque de bruitages synthétisés + placement automatique sur les onomatopées + `SFX_AT`.
- `ep.js` contient 8 plans de démo (portrait jour, aérien, rue de nuit, gros plan nuit, étincelles, note sur le frigo, contre-plongée géante, larmes) : **remplace-les** par les plans de l'épisode, garde les helpers.

## 5. Pièges connus (en plus de ceux du master prompt)
1. Copie du kit : toujours `symlinks=True`, sinon `preview/assets` devient une copie de 19 Mo.
2. Les helpers `halo()` additifs blanchissent ce qui est devant : ne jamais les mettre entre la caméra et un personnage.
3. `Low()` : plus le personnage est grand (`scale`), plus la caméra recule (d × scale) → elle finit dans une maison. Vise l'axe de la route (personnage tourné vers ±x).
4. Les étincelles s'orientent vers la caméra après son calcul (fait dans la boucle) : les appeler dans `fn` ou `POST`, jamais ailleurs.
5. `noteP.scale` est remis à 1 à chaque image ; régler l'échelle dans le plan.
6. Voix silencieuse (démo) : le ducking est protégé contre la division par zéro.
