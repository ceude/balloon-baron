# From One Basket: scripts

Six parts, 30–45 s each, 30 fps. Times are m:ss.ff (frames). Subtitles are the exact dialogue (BIBLE.md, "Subtitles").
"Footage" names the gameplay clip from `../reels/capture.js` (`<raw>/clips/<id>`); **new** marks a scene still to add
to capture.js (additively) for that part. SFX names are `../reels/sfx.js` sounds. V.O. = voice over, the speaker is
not on screen talking.

Running story: Leo has grandfather's patched basket and one balloon (the game's Day 2: one balloon, "Collect
passengers (1 balloon)"). Victor Smugg owns Smugg Air (120 balloons). Chloe goes with Victor. Leo gives himself one
year. Hezarfen, the game's mentor, teaches him. Leo becomes Baron of Cappadocia, then World Baron; Smugg Air fails and
Leo takes it over; Chloe comes back; Leo answers kindly and goes to work.

---

## Part 1: "She left me for 120 balloons." (v2 animated, 47 s: `anim/ep1.js`, storyboard in its header; the table below is the v1 cut-out plan)

One-liner: Chloe climbs into Victor Smugg's purple balloon while Leo stands by his one patched basket; that morning
he had told her one balloon is how every empire starts.
Cliffhanger: next dawn, alone by his basket: "One year. Watch me."

| Time | Shot | Footage | Dialogue (subtitle = words) | SFX |
|---|---|---|---|---|
| 0:00.00–0:03.15 | **HOOK.** Close: Victor's purple-gold envelope fills the top, burner lit; Victor smug in his basket; Chloe stepping in at its left edge, fingers on the purple rim, glancing back at Leo. Foreground left: Leo, hurt, in his patched basket. Title chip "FROM ONE BASKET · PART 1". Slow push out. | `fleet120` (**new**, 120 balloons over the town), blurred, warm grade | LEO (V.O., top subtitle): "She left me for 120 balloons." | boom + burner fwoosh at 0; pop (title) |
| 0:03.15–0:05.00 | Tape rewind: the hook runs backwards through scan-line tearing, desaturated; a drawn rewind mark; caption "EARLIER THAT MORNING" | (hook) | — | riser, scratch, glitch, reverse whoosh |
| 0:05.00–0:09.15 | The dream: Leo and Chloe together in his patched basket (ropes up out of frame), smiling at each other. Chip "DAY 2 · ONE BALLOON". | `early2` (**new**: Day 2, one balloon, "Collect passengers (1 balloon)") punch-in | LEO: "Grandpa's old basket. One balloon. That's how every empire starts." | shimmer; quiet burner; tap + coin |
| 0:09.15–0:13.00 | Same two-shot over the climb through the wind layers. Chip "FLYING THE WIND LAYERS". | `climb` (wind-layer arrows, altitude HUD) | CHLOE: "Then let's build it. You and me." | soft ding |
| 0:13.00–0:16.00 | Wide: the sky full of balloons; Victor's purple flagship drops in from the top, burner roaring, its shadow growing. Chip (purple/gold) "SMUGG AIR · 120 BALLOONS". | `fleet120` clear, snap punch-in | — | riser into boom, whoosh, two fwooshes, pop |
| 0:16.00–0:17.28 | Close: Victor in his basket under the purple envelope, looking down at Leo's basket. | `fleet120` blurred | VICTOR: "Cute basket." | kick |
| 0:17.28–0:19.16 | Reaction: Leo looks down at his patched basket, brows up. | `early2` blurred | (Victor's next line starts over Leo) | Victor's laugh x4, soft bwomp |
| 0:19.16–0:24.10 | Back on Victor; Chloe bottom-left looking up at him, impressed. | `fleet120` blurred | VICTOR: "Smugg Air flies 120. Chloe, the view is much better from up here." | — |
| 0:24.10–0:27.20 | Close: Chloe turns to Leo (off screen left), sorry, sincere. Victor waits behind in his basket. | `fleet120` blurred | CHLOE: "I'm sorry, Leo. I can't wait for "one day"." | short whoosh |
| 0:27.20–0:28.20 | She turns and climbs up into the purple basket. | | — | two taps |
| 0:28.20–0:33.00 | Wide: the purple balloon lifts away into the fleet and shrinks; Leo below in his basket, looking up, alone. | `fleet120`, cool grade | LEO: "Chloe..." | fwoosh x3, whoosh |
| 0:33.00–0:39.15 | NEXT DAWN (chip). Leo alone in his patched basket, hand on the rim, brows set. On "Watch me." his burner light floods down, a white flash, a small shake, the footage brightens. | `early2`, warm grade, slow push | LEO: "One year." / LEO: "Watch me." (big subtitles) | shimmer; burner fwoosh; kick + boom on "Watch me." |
| 0:39.15–0:43.15 | End tag: FROM ONE BASKET, "PART 2 TOMORROW", "Follow for Part 2", icon, "Balloon Baron / on the App Store", "No ads. No energy timers." | `early2`, heavy blur | — | boom, pop, coin, notif, pop |

Caption: see `ep1-caption.txt` in the output folder.

---

## Part 2: "The Grind" (animated, 47 s: `anim/ep2.js`, storyboard in its header; the table below is the original plan)

One-liner: an old man with wings lands on Leo's basket: Hezarfen. He teaches the grind: fill the basket, hire pilots,
grow the hangar, read the wind; Leo's one balloon becomes ten.
Cliffhanger: the game's poach event: Victor offers Leo's best pilot, Mira, double pay.

| Time | Shot | Footage | Dialogue | SFX |
|---|---|---|---|---|
| 0:00.00–0:03.00 | **HOOK.** Dawn, Leo by his basket (Part 1's last frame). Wings sweep in from the top of frame: Hezarfen lands on the rim, wings open. Title chip PART 2. | `early2` | HEZARFEN (top subtitle): "One year? Then stop staring at the sky, kid." | wing whoosh, boom |
| 0:03.00–0:06.00 | Two-shot, Leo startled, Hezarfen calm and proud. | `early2` blurred | LEO: "Who are you?" / HEZARFEN: "Hezarfen. I flew from Galata Tower with wings. You have a basket." | — |
| 0:06.00–0:11.00 | Gameplay: the passenger counter fills for one balloon. Chip "COLLECT PASSENGERS". Hezarfen small, bottom left. | `collect` (re-record with the `early` save: 1 balloon) | HEZARFEN: "First lesson: fill the basket. Every seat is a story." | tap, coin ticks |
| 0:11.00–0:16.00 | Gameplay: the Crew screen, hiring a pilot (tap on Hire). Chip "CREW · HIRE PILOTS". Leo bottom right. | **new** `crew` (`tabCrew`, the hire button) | LEO: "I can't fly them all myself." / HEZARFEN: "Then hire pilots. Good ones." | uiclick, uicoin |
| 0:16.00–0:20.00 | Gameplay: the hangar upgrade (Build), the building pops up in town. Chip "HANGAR · UPGRADE". | **new** `hangar` (hangar row, build) + `town10` | — | build, kick |
| 0:20.00–0:27.00 | Flight: up through the wind layers, the arrows; then the touchdown "Perfect landing!". Hezarfen half-body in the corner. | `climb`, `land` | HEZARFEN: "Read the wind. Every layer blows its own way." / LEO: "Up to the fast one... and down on the field." | fwoosh, whoosh, fanfare on the landing |
| 0:27.00–0:31.00 | Growth: ten balloons over the town. Chip "DAY 40 · 10 BALLOONS". Leo grins. | `town10` | LEO: "Ten balloons. Mira's the best pilot I've got." | build x3, kick |
| 0:31.00–0:38.00 | **CLIFFHANGER.** The game's poach card slides up (pilot Mira, offer). Victor's badge pops beside it, smug. Leo's face drops. | **new** `poach` (`showPoach` with the rival renamed Smugg Air and the pilot named Mira) | VICTOR: "Mira. Double the pay. Come fly purple." / LEO: "...Mira?" | notif, boom, laugh x2, heartbeat kicks |
| 0:38.00–0:42.00 | End tag PART 3 TOMORROW | | — | end tag sounds |

---

## Part 3: "Loyalty" (about 44 s)

One-liner: Mira stays. Victor starts a price war; Leo keeps his prices and his five stars, sits out a red-flag day
that Smugg Air flies anyway, and the company grows to 90 balloons.
Cliffhanger: Hezarfen: two of every three balloons in the sky fly Leo's colours; tomorrow Cappadocia crowns a baron.

| Time | Shot | Footage | Dialogue | SFX |
|---|---|---|---|---|
| 0:00.00–0:03.00 | **HOOK.** The poach card from Part 2; a finger taps the keep option; the card flies off. Victor's badge, shocked. | `poach` | MIRA (V.O., the pilot card; voice `af_bella`): "I learned to fly in a patched basket. I'm staying." | tap, whoosh, scratch |
| 0:03.00–0:06.00 | Leo, moved; Hezarfen nods. | `town10` blurred | LEO: "Thank you, Mira." | — |
| 0:06.00–0:13.00 | Price war: Victor's badge over the market screen, Smugg Air's ticket dropping. Chip "PRICE WAR". Then the ticket price sheet, Leo holds his price. | **new** `market` (`tabMarket`) + **new** `price` (`priceSheet`) | VICTOR: "Smugg Air tickets, half price!" / HEZARFEN: "Cheap seats fill a basket. Five stars fill a company." | coin drops, bwomp |
| 0:13.00–0:21.00 | Red-flag day: the game's red flag, "No flying today". Leo taps Skip. Chip "RED FLAG". Victor flies anyway: chip "SMUGG AIR FLEW ANYWAY". | **new** `redflag` (weather flag red, the Skip button) | HEZARFEN: "Red flag, kid. Staying on the ground is no shame." / LEO: "We fly tomorrow." | wind, buzz, tap |
| 0:21.00–0:31.00 | Growth montage on the beat, the review cards stacking (story.js style). Chips "DAY 120 · 40 BALLOONS", "DAY 160 · 90 BALLOONS". | `town40`, `town90`, `auto` | LEO (V.O.): "Day by day. Basket by basket." | build hits, dings |
| 0:31.00–0:39.00 | **CLIFFHANGER.** Dusk over the town, Hezarfen close, eyes wet. Leo turns. | `town90` | HEZARFEN: "Two of every three balloons in this sky fly your colours. Tomorrow, Cappadocia crowns a baron." / LEO: "...Me?" | riser, heartbeat |
| 0:39.00–0:43.00 | End tag PART 4 TOMORROW | | — | |

---

## Part 4: "Baron" (about 44 s)

One-liner: the Baron of Cappadocia ceremony; Victor's smile finally drops; Chloe watches from the purple basket; the
holding opens and the world map with it.
Cliffhanger: the game's newspaper: Smugg Air is in trouble, and the takeover offer appears.

| Time | Shot | Footage | Dialogue | SFX |
|---|---|---|---|---|
| 0:00.00–0:03.00 | **HOOK.** The real ceremony screen punches in, crown. Title chip PART 4. | `ceremony` | LEO (top subtitle): "Grandpa... we did it." | boom, fanfare |
| 0:03.00–0:09.00 | Ceremony continues; Leo half-body, proud; Hezarfen beside him. | `ceremony` | HEZARFEN: "Baron of Cappadocia. Not bad for one basket." | shimmer, clap |
| 0:09.00–0:14.00 | Victor in his basket, smile dropping, a sweat drop. Chloe next to him looks toward Leo, a small proud smile. | `town90` blurred | VICTOR: "Beginner's luck." / CHLOE (quietly): "He did it." | bwomp |
| 0:14.00–0:20.00 | The holding opens: headquarters, offices, the cash counter running. Chip "THE HOLDING". | `holding` | HEZARFEN: "Now the world is your sky." | whoosh, coin ticks |
| 0:20.00–0:28.00 | World map, the route to Albuquerque, Luxor, Bristol; quick cuts. Chips with city names. | `world`, `abq`, `lux`, `bri` | LEO: "Albuquerque. Luxor. Bristol." | snare + whoosh per city |
| 0:28.00–0:39.00 | **CLIFFHANGER.** The game's newspaper ("BREAKING NEWS") with the headline "Smugg Air is in trouble"; then the market callout: the company is for sale, take it over. Leo leans in. | **new** `paper` (`showPaper`, rival renamed Smugg Air) + **new** `takeover` (`tabMarket` callout) | LEO: "Smugg Air... for sale?" | scratch, notif, heartbeat |
| 0:39.00–0:43.00 | End tag PART 5 TOMORROW | | — | |

---

## Part 5: "The Fall" (about 44 s)

One-liner: Smugg Air goes bankrupt and the bank puts Victor's fleet up for sale; Leo takes it over and promises to
look after every balloon; at dawn Chloe comes back.
Cliffhanger: "Leo... I made a mistake." Leo's face. No answer.

| Time | Shot | Footage | Dialogue | SFX |
|---|---|---|---|---|
| 0:00.00–0:03.00 | **HOOK.** The game's bankruptcy card: "Smugg Air went bankrupt! The fleet is for sale." Victor's badge, shocked. Title chip PART 5. | **new** `bankrupt` (rival bankrupt card, renamed Smugg Air) | VICTOR (top subtitle): "The bank took my flagship." | boom, bwomp |
| 0:03.00–0:08.00 | Victor in his empty basket, quiet, no smirk. | `fleet120` blurred, cold grade | VICTOR: "Take good care of my balloons. Every one of them is a story." | — |
| 0:08.00–0:14.00 | Leo taps "Take over with a loan" in the game; the purple fleet joins his. Chip "TAKEOVER". | `takeover` (loan button) | LEO: "I will. I promise." | tap, kaching |
| 0:14.00–0:22.00 | Growth beat: the fleet over the town at 160+ balloons; Hezarfen nods. | `empire` | HEZARFEN: "A baron who keeps his promises. Good." | build hits |
| 0:22.00–0:30.00 | Dawn, the launch field. Chloe walks into frame, teal scarf in the wind, no purple behind her. | `early2` warm | CHLOE: "Leo..." / CHLOE: "I made a mistake." | wind, a single heartbeat |
| 0:30.00–0:39.00 | **CLIFFHANGER.** Slow push into Leo's face, unreadable; he blinks; no answer; the sound drops to the wind. | `early2` blurred | (silence) | heartbeat x3, low riser cut dead |
| 0:39.00–0:43.00 | End tag PART 6 TOMORROW | | — | |

---

## Part 6: "The Answer" (about 45 s)

One-liner: Leo answers Chloe with kindness and a boundary, "My balloons leave at dawn", and drives off in his
company's chase car; he becomes World Baron; Victor, now a guest in his basket, says "Cute basket." and means it.
End: "Can you build yours?" and the end card.

| Time | Shot | Footage | Dialogue | SFX |
|---|---|---|---|---|
| 0:00.00–0:03.00 | **HOOK.** Leo's face from Part 5; he looks at her. Title chip PART 6. | `early2` | LEO (top subtitle): "My balloons leave at dawn." | single kick |
| 0:03.00–0:07.00 | Chloe takes it with dignity, a small smile, nods. | `early2` blurred | CHLOE: "Then go. They're waiting." | — |
| 0:07.00–0:12.00 | Leo gets into his company's chase car (drawn: a small van in his navy and red, a trailer with his patched basket, no text or logo) and drives off across the field, dust behind. | `early2` | — | door, engine (synth), whoosh |
| 0:12.00–0:20.00 | The fleet launches, the van chasing below; cut to the world map, the regions. Chip "DAY 424". | `auto`, `world`, `mara` | LEO (V.O.): "One basket. Then ten. Then the world." | build hits, snare |
| 0:20.00–0:28.00 | WORLD BARON: crown and title (story.js `worldBaron`), the holding as World Baron; the night balloon show. | `hqbaron`, `show` | HEZARFEN: "Not even the day I flew from Galata was I this proud, kid." | boom, kaching, fanfare, clap |
| 0:28.00–0:35.00 | Morning flight: Victor is a passenger in Leo's patched basket, goggles on, smiling for real. | `climb` | VICTOR: "Cute basket." / LEO: "It was my grandfather's." | burner fwoosh, laugh x1 soft |
| 0:35.00–0:38.00 | Big caption over the fleet. | `show` | (caption) "Can you build yours?" | riser |
| 0:38.00–0:45.00 | End card: `endNative` (icon, Balloon Baron, Cappadocia, "No ads. No energy timers.", the search bar typing "Balloon Baron", "on the App Store"). | | — | endNoAds |

Caption: the whole series in one line, "Start Part 1 on my profile", the download line, 6–8 hashtags.
