from s1_ui import add

# v141.2 (developer): the offices page says little: a one-line rule, short perks, short rent and lock lines. The TV
# campaign goal gave way to the Maasai Mara's first safari-plane group.

# ---- Offices ----
add("holding.officesIntro", "4 offices: expenses %1$@. All 6: %2$@.", "4 ofis: giderler %1$@. 6 ofis: %2$@.",
    "4 Büros: Ausgaben %1$@. Alle 6: %2$@.", "4 oficinas: gastos %1$@. Las 6: %2$@.",
    "4オフィスで経費%1$@、6つで%2$@。", "사무소 4곳: 비용 %1$@. 6곳: %2$@.")
add("holding.officesIntroSix", "All 6 open: expenses %@.", "6 ofis açık: giderler %@.", "Alle 6 offen: Ausgaben %@.",
    "Las 6 abiertas: gastos %@.", "6オフィスすべて開設：経費%@。", "6곳 모두 개설: 비용 %@.")
add("holding.officesRentDay", "Rent: %@ a day.", "Kira: günde %@.", "Miete: %@ pro Tag.", "Alquiler: %@ al día.",
    "家賃：1日%@。", "임대료: 하루 %@.")
add("holding.office.rent", "Rent: %@/day", "Kira: %@/gün", "Miete: %@/Tag", "Alquiler: %@/día", "家賃：%@/日", "임대료: %@/일")
add("holding.officeLocked", "Opens with %@", "Açan bölge: %@", "Öffnet mit %@", "Se abre con %@", "%@で開放", "%@ 진출 시 개방")
# v144.1 (developer, 1.0.1 on the App Store: "Ünlü −%25 — who'd understand that?"): each perk says what gets
# cheaper or earns more, one per line ("\n"; the Hezarfen line joins them with " · ").
PERKS = {
    "ist": ("Cappadocia earns +25% on autopilot", "Kapadokya otomatikteyken +%25 kazanır",
            "Kappadokien verdient im Autopilot +25 %", "Capadocia gana +25 % en automático",
            "カッパドキアの自動運営の稼ぎ +25%", "카파도키아 자동 운영 수입 +25%"),
    "sel": ("Celebrity deals cost 25% less", "Ünlü reklam yüzü sözleşmeleri %25 ucuz",
            "Promi-Verträge kosten 25 % weniger", "Los contratos con famosos cuestan un 25 % menos",
            "有名人との契約が25%安い", "유명인 계약 비용 25% 할인"),
    "nyc": ("TV campaigns cost 25% less\nAlbuquerque earns +20% on autopilot", "TV kampanyaları %25 ucuz\nAlbuquerque otomatikteyken +%20 kazanır",
            "TV-Kampagnen kosten 25 % weniger\nAlbuquerque verdient im Autopilot +20 %", "Las campañas de TV cuestan un 25 % menos\nAlbuquerque gana +20 % en automático",
            "テレビCMが25%安い\nアルバカーキの自動運営の稼ぎ +20%", "TV 광고 비용 25% 할인\n앨버커키 자동 운영 수입 +20%"),
    "par": ("Bristol: +20% tourists and autopilot earnings\nThe documentary costs 20% less", "Bristol'de turist ve otomatik kazanç +%20\nBelgesel dizisi %20 ucuz",
            "Bristol: +20 % Touristen und Autopilot-Einnahmen\nDie Doku-Serie kostet 20 % weniger", "Bristol: +20 % turistas y ganancias en automático\nLa serie documental cuesta un 20 % menos",
            "ブリストルの観光客と自動運営の稼ぎ +20%\nドキュメンタリーが20%安い", "브리스톨 관광객과 자동 운영 수입 +20%\n다큐멘터리 비용 20% 할인"),
    "tyo": ("+5% tourists in every region\nLuxor earns +20% on autopilot\nFree, more creative balloon designs", "Bütün bölgelerde turist +%5\nLuksor otomatikteyken +%20 kazanır\nBalon tasarımları bedava ve daha yaratıcı",
            "+5 % Touristen in allen Regionen\nLuxor verdient im Autopilot +20 %\nBallondesigns gratis und kreativer", "+5 % turistas en todas las regiones\nLuxor gana +20 % en automático\nDiseños de globo gratis y más creativos",
            "全地域で観光客 +5%\nルクソールの自動運営の稼ぎ +20%\n気球デザインが無料で、より独創的に", "모든 지역 관광객 +5%\n룩소르 자동 운영 수입 +20%\n열기구 디자인 무료, 창의성 상승"),
    "dxb": ("Maasai Mara earns +20% on autopilot\nRecord attempts cost 25% less", "Maasai Mara otomatikteyken +%20 kazanır\nRekor denemeleri %25 ucuz",
            "Maasai Mara verdient im Autopilot +20 %\nRekordversuche kosten 25 % weniger", "Maasai Mara gana +20 % en automático\nLos intentos de récord cuestan un 25 % menos",
            "マサイマラの自動運営の稼ぎ +20%\n記録挑戦が25%安い", "마사이마라 자동 운영 수입 +20%\n기록 도전 비용 25% 할인"),
}
for k, t in PERKS.items():
    add(f"office.{k}.perk", *t)

# ---- The holding's goal ----
# v142 (players found it unclear): says what to do; a line under it in the goals list says how (s65_v142.py)
add("hgoal.maraGroup", "Fly a full safari-plane group in the Mara", "Mara'da bir safari uçağı grubunu uçur", "Safariflug-Gruppe in der Mara fliegen",
    "Vuela un grupo de avioneta safari en el Mara", "マラでサファリ機の団体を乗せる", "마라에서 사파리 비행기 단체 태우기")
add("hgoal.maraGroupNote", "The Maasai Mara opens with the Baron of Bristol.", "Maasai Mara, Bristol baronluğuyla açılır.",
    "Die Maasai Mara öffnet mit dem Baron von Bristol.", "El Maasai Mara se abre al ser barón de Bristol.",
    "マサイマラはブリストル男爵で開放。", "마사이마라는 브리스톨 남작이 되면 열립니다.")
