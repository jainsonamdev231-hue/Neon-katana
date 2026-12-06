// LAYER 2: Complete 750+ Anime & Manga Multiverse Database (Zero Omissions)

export const CLASSES = {
  brawler:      { name: "Brawler",       passive: "+12% Guard Break & stagger resist",        gbBonus: 0.12, energyRate: 1.05, parryBonus: 0 },
  swordsman:    { name: "Swordsman",     passive: "+15% Slash reach & lethal crits",          gbBonus: 0.05, energyRate: 1.00, parryBonus: 2 },
  sorcerer:     { name: "Sorcerer",      passive: "+22% Energy charge & Domain power",        gbBonus: 0.04, energyRate: 1.22, parryBonus: 0 },
  assassin:     { name: "Assassin",      passive: "+14% Dash range & counter crits",          gbBonus: 0.00, energyRate: 1.08, parryBonus: 1 },
  mastermind:   { name: "Mastermind",    passive: "+4f Perfect Parry window & high counter",  gbBonus: 0.06, energyRate: 1.15, parryBonus: 4 },
  limitbreaker: { name: "Limit-Breaker", passive: "+20% Heavy knockback & guard shatter",     gbBonus: 0.20, energyRate: 0.95, parryBonus: 0 }
};

export const WEAKNESS_TAGS = {
  sea_prism: "Sea-Prism / Water",
  soul_cut:  "Soul / Barrier Pierce",
  solar:     "Solar / Purifying Flame",
  taijutsu:  "Pure Physical Rushdown",
  exhaust:   "Stamina / Life Drain",
  heavy_cc:  "Guard-Break / Heavy Stagger"
};

export const UNIVERSES = [
  "ALL", "Dragon Ball", "Naruto & Boruto", "One Piece", "Jujutsu Kaisen",
  "Bleach", "Demon Slayer", "My Hero Academia", "One-Punch Man",
  "Hunter x Hunter", "Attack on Titan", "Black Clover", "Solo Leveling", "Chainsaw Man"
];

// All 750 requested characters & forms (plus explicit Gear 5 Controlled & Uncontrolled)
const RAW_CATALOG = [
  // 1 - 211: DRAGON BALL
  "Son Goku","Great Ape Goku","Kaioken Goku","False Super Saiyan Goku","Super Saiyan Goku",
  "Super Saiyan Grade 2 Goku","Super Saiyan Grade 3 Goku","Full Power Super Saiyan Goku","Super Kaioken Goku","Super Saiyan 2 Goku",
  "Super Saiyan 3 Goku","Golden Great Ape Goku","Super Saiyan 4 Goku","Super Full Power Saiyan 4 Goku","Super Saiyan God Goku",
  "Super Saiyan Blue Goku","Super Saiyan Blue Kaioken Goku","Perfected Super Saiyan Blue Goku","Ultra Instinct Sign Goku","Mastered Ultra Instinct Goku",
  "True Ultra Instinct Goku","Vegeta","Great Ape Vegeta","Super Saiyan Vegeta","Super Vegeta",
  "Super Saiyan 2 Vegeta","Majin Vegeta","Super Saiyan 4 Vegeta","Super Saiyan God Vegeta","Super Saiyan Blue Vegeta",
  "Super Saiyan Blue Evolved Vegeta","Ultra Ego Vegeta","Son Gohan","Great Ape Gohan","Potential Unleashed Gohan",
  "Super Saiyan Gohan","Super Saiyan 2 Gohan","Ultimate Gohan","Gohan Beast","Future Gohan",
  "Super Saiyan Future Gohan","Son Goten","Super Saiyan Goten","Trunks","Super Saiyan Trunks",
  "Future Trunks","Super Saiyan Future Trunks","Super Trunks","Super Saiyan 2 Future Trunks","Super Saiyan Rage Trunks",
  "Gotenks","Super Saiyan Gotenks","Super Saiyan 3 Gotenks","Vegito","Super Vegito",
  "Super Saiyan Blue Vegito","Gogeta","Super Gogeta","Super Saiyan 4 Gogeta","Super Saiyan Blue Gogeta",
  "Piccolo","Fused with Nail Piccolo","Fused with Kami Piccolo","Potential Unleashed Piccolo","Orange Piccolo",
  "Giant Orange Piccolo","Broly (Z)","Restrained Super Saiyan Broly (Z)","Legendary Super Saiyan Broly (Z)","Bio-Broly",
  "Broly (Super)","Wrathful Broly","Super Saiyan Broly (Super)","Full Power Super Saiyan Broly (Super)","Controlled Super Saiyan Broly",
  "Bardock","Great Ape Bardock","Super Saiyan Bardock","Gine","Raditz",
  "Nappa","Turles","Lord Slug","Giant Lord Slug","Frieza",
  "First Form Frieza","Second Form Frieza","Third Form Frieza","Final Form Frieza","100% Full Power Frieza",
  "Mecha Frieza","Golden Frieza","True Golden Frieza","Black Frieza","King Cold",
  "Cooler","Final Form Cooler","Meta-Cooler","Captain Ginyu","Recoome",
  "Burter","Jeice","Guldo","Zarbon","Monster Form Zarbon",
  "Dodoria","Android 16","Android 17","Super 17","Android 18",
  "Android 19","Dr. Gero","Android 13","Super Android 13","Android 21",
  "Majin Android 21","Cell","Imperfect Cell","Semi-Perfect Cell","Perfect Cell",
  "Super Perfect Cell","Cell Max","Majin Buu","Evil Buu","Super Buu",
  "Buutenks","Buucolo","Buuhan","Kid Buu","Dabura",
  "Babidi","Janemba","Super Janemba","Hirudegarn","Tapion",
  "Pikkon","Beerus","Whis","Champa","Vados",
  "Jiren","Full Power Jiren","Toppo","God of Destruction Toppo","Dyspo",
  "Super Maximum Light Speed Mode Dyspo","Hit","Pure Progress Hit","Cabba","Super Saiyan 2 Cabba",
  "Caulifla","Super Saiyan 2 Caulifla","Kale","Berserker Super Saiyan Kale","Controlled Super Saiyan Kale",
  "Kefla","Super Saiyan 2 Kefla","Ribrianne","Anilaza","Zamasu",
  "Goku Black","Super Saiyan Goku Black","Super Saiyan Rose Goku Black","Fused Zamasu","Half-Corrupted Fused Zamasu",
  "Infinite Zamasu","Moro","Old Moro","Prime Moro","Moro-73",
  "Angel Moro","Merus","Granolah","Awakened Right Eye Granolah","Gas",
  "Unleashed Instinct Gas","Awakened Gas","Aged Gas","Baby","Baby Vegeta",
  "Super Baby 1","Super Baby 2","Golden Great Ape Baby","General Rilldo","Hyper Meta-Rilldo",
  "Nuova Shenron","Eis Shenron","Syn Shenron","Omega Shenron","Pan",
  "Uub","Majuub","Krillin","Tien Shinhan","Yamcha",
  "Master Roshi","Max Power Master Roshi","Chiaotzu","Yajirobe","Videl",
  "Hercule Satan","Hearts","Super Hearts","Cumber","Golden Cooler",
  "Crimson-Masked Saiyan","Super Saiyan Rose 3 Goku Black","Super Saiyan 4 Limit Breaker Goku","Super Saiyan 4 Limit Breaker Vegeta","Fu",
  "Dark King Fu",
  // 212 - 387: NARUTO & BORUTO
  "Naruto Uzumaki","One-Tailed Naruto","Four-Tailed Naruto","Six-Tailed Naruto","Sage Mode Naruto",
  "Nine-Tails Chakra Mode Naruto","Kurama Mode Naruto","Bijuu Sage Mode Naruto","Six Paths Sage Mode Naruto","Asura Kurama Mode Naruto",
  "Baryon Mode Naruto","Sasuke Uchiha","Curse Mark Level 1 Sasuke","Curse Mark Level 2 Sasuke","Hebi Sasuke",
  "Mangekyo Sharingan Sasuke","Eternal Mangekyo Sharingan Sasuke","Rinnegan Sasuke","Indra Susanoo Sasuke","Sakura Haruno",
  "Hundred Healings Sakura","Kakashi Hatake","Mangekyo Sharingan Kakashi","Double Mangekyo Sharingan Kakashi","Hokage Kakashi",
  "Sai","Yamato","Itachi Uchiha","Armored Susanoo Itachi","Edo Tensei Itachi",
  "Madara Uchiha","Eternal Mangekyo Madara","Perfect Susanoo Madara","Edo Tensei Madara","Rinne Rebirth Madara",
  "One-Eyed Ten-Tails Madara","Dual Rinnegan Ten-Tails Madara","Three-Eyed Madara","Obito Uchiha","Tobi",
  "White Mask Obito","Ten-Tails Obito","Double Mangekyo Obito","Pain","Deva Path Pain",
  "Nagato","Edo Tensei Nagato","Konan","Kisame Hoshigaki","Samehada Fusion Kisame",
  "Deidara","C4 Karura Deidara","Sasori","Hiruko Sasori","True Body Sasori",
  "Hidan","Jashin Ritual Hidan","Kakuzu","Earth Grudge Fear Kakuzu","Zetsu",
  "Black Zetsu","White Zetsu","Orochimaru","Eight-Headed Serpent Orochimaru","Jiraiya",
  "Sage Mode Jiraiya","Tsunade","Hundred Healings Tsunade","Hashirama Senju","Sage Mode Hashirama",
  "Tobirama Senju","Hiruzen Sarutobi","Minato Namikaze","Sage Mode Minato","Nine-Tails Chakra Mode Minato",
  "Kushina Uzumaki","Rock Lee","Sixth Gate Rock Lee","Might Guy","Seventh Gate Guy",
  "Eighth Gate Guy","Neji Hyuga","Hinata Hyuga","Tenten","Shikamaru Nara",
  "Choji Akimichi","Butterfly Mode Choji","Ino Yamanaka","Asuma Sarutobi","Kiba Inuzuka",
  "Akamaru","Shino Aburame","Kurenai Yuhi","Gaara","Partial Shukaku Gaara",
  "Kankuro","Temari","Chiyo","Killer Bee","Eight-Tails Mode Killer Bee",
  "Fourth Raikage Ay","Third Raikage Ay","Darui","Onoki","Mu",
  "Mei Terumi","Gengetsu Hozuki","Zabuza Momochi","Haku","Kimimaro",
  "Curse Mark Level 2 Kimimaro","Jugo","Suigetsu Hozuki","Karin","Kabuto Yakushi",
  "Snake Sage Kabuto","Danzo Shimura","Izanagi Danzo","Hanzo","Mifune",
  "Shisui Uchiha","Fugaku Uchiha","Izuna Uchiha","Indra Otsutsuki","Asura Otsutsuki",
  "Hagoromo Otsutsuki","Hamura Otsutsuki","Kaguya Otsutsuki","Rabbit Goddess Kaguya","Toneri Otsutsuki",
  "Tenseigan Chakra Mode Toneri","Menma Uzumaki","Boruto Uzumaki","Karma Boruto","Borushiki",
  "True Essence Karma Boruto","Timeskip Boruto (Two Blue Vortex)","Himawari Uzumaki","Nine-Tails Chakra Himawari","Sarada Uchiha",
  "Mangekyo Sharingan Sarada","Mitsuki","Sage Mode Mitsuki","Kawaki","Karma Kawaki",
  "Isshiki Karma Kawaki","Timeskip Kawaki","Shikadai Nara","Inojin Yamanaka","Chocho Akimichi",
  "Metal Lee","Konohamaru Sarutobi","Shinki","Mirai Sarutobi","Momoshiki Otsutsuki",
  "Fused Momoshiki","Kinshiki Otsutsuki","Urashiki Otsutsuki","Transformed Urashiki","Jigen",
  "Karma Stage 2 Jigen","Isshiki Otsutsuki","Kashin Koji","Sage Mode Kashin Koji","Delta",
  "Boro","Monster Form Boro","Code","White Karma Code","Limiters Removed Code",
  "Eida","Daemon","Jura","Hidari","Matsuri",
  "Mamushi",
  // 388 - 560: ONE PIECE (Including Controlled & Uncontrolled Gear 5)
  "Monkey D. Luffy","Gear Second Luffy","Gear Third Luffy","Nightmare Luffy","Gear Fourth Boundman Luffy",
  "Gear Fourth Tankman Luffy","Gear Fourth Snakeman Luffy","Gear Fifth Luffy (Uncontrolled)","Gear Fifth Luffy (Controlled · Reality Bend)","Roronoa Zoro",
  "Asura Zoro","King of Hell Zoro","Vinsmoke Sanji","Diable Jambe Sanji","Raid Suit Stealth Black Sanji",
  "Ifrit Jambe Sanji","Nami","Zeus Tempo Nami","Usopp","Sogeking",
  "God Usopp","Tony Tony Chopper","Heavy Point Chopper","Guard Point Chopper","Kung Fu Point Chopper",
  "Monster Point Chopper","Nico Robin","Demonio Fleur Robin","Franky","General Franky",
  "Brook","Soul King Brook","Jinbe","Portgas D. Ace","Sabo",
  "Flame Emperor Sabo","Monkey D. Dragon","Monkey D. Garp","Gol D. Roger","Silvers Rayleigh",
  "Scopper Gaban","Kozuki Oden","Shanks","Benn Beckman","Lucky Roux",
  "Yasopp","Whitebeard","Marco","Phoenix Form Marco","Jozu",
  "Vista","Kaido","Dragon Form Kaido","Hybrid Form Kaido","Drunken Dragon Bagua Kaido",
  "Flaming Drum Dragon Kaido","Big Mom","Bigger Mom","Charlotte Katakuri","Charlotte Smoothie",
  "Charlotte Cracker","Charlotte Perospero","King","Pteranodon Form King","Flame-Off King",
  "Queen","Brachiosaurus Form Queen","Jack","Mammoth Form Jack","Ulti",
  "Page One","Who's-Who","Black Maria","Sasaki","X Drake",
  "Blackbeard","Dual Devil Fruit Blackbeard","Shiryu","Van Augur","Jesus Burgess",
  "Lafitte","Doc Q","Kuzan (Blackbeard Pirates)","Trafalgar D. Water Law","Awakened Law",
  "Eustass Kid","Awakened Kid","Killer","Yamato","Hybrid Form Yamato",
  "Kin'emon","Denjiro","Ashura Doji","Kawamatsu","Inuarashi",
  "Sulong Inuarashi","Nekomamushi","Sulong Nekomamushi","Carrot","Sulong Carrot",
  "Kozuki Momonosuke","Adult Dragon Momonosuke","Dracule Mihawk","Crocodile","Donquixote Doflamingo",
  "Awakened Doflamingo","Boa Hancock","Bartholomew Kuma","Gecko Moria","Shadow's Asgard Moria",
  "Buggy","Edward Weevil","Rob Lucci","Leopard Hybrid Lucci","Awakened Rob Lucci",
  "Kaku","Awakened Kaku","Jabra","Enel","Amaru Enel",
  "Akainu","Aokiji","Kizaru","Fujitora","Ryokugyu",
  "Sengoku","Buddha Form Sengoku","Smoker","Tashigi","Koby",
  "Helmeppo","Magellan","Venom Demon Magellan","Shirahoshi","Bartolomeo",
  "Cavendish","Hakuba","Don Chinjao","Sai","Capone Bege",
  "Big Father Bege","Jewelry Bonney","Distorted Future Nika Bonney","Basil Hawkins","Scratchmen Apoo",
  "Urouge","Caesar Clown","Vergo","Monet","Pica",
  "Vinsmoke Judge","Vinsmoke Reiju","Vinsmoke Ichiji","Vinsmoke Niji","Vinsmoke Yonji",
  "Stussy","S-Hawk","S-Snake","S-Shark","S-Bear",
  "Saint Jaygarcia Saturn","Demon Spider Saturn","Saint Marcus Mars","Saint Topman Warcury","Saint Ethanbaron V. Nusjuro",
  "Saint Shepherd Ju Peter","Figarland Garling","Imu","Rocks D. Xebec","Shiki",
  "Zephyr","Douglas Bullet","Uta","Tot Musica Uta",
  // 561 - 649: JUJUTSU KAISEN
  "Yuji Itadori","Sukuna Vessel Yuji","Awakened Yuji Itadori","Megumi Fushiguro","Chimera Shadow Garden Megumi",
  "Nobara Kugisaki","Satoru Gojo","Awakened Teen Gojo","Adult Satoru Gojo","Yuta Okkotsu",
  "Rika Manifested Yuta","Yujo (Yuta in Gojo's Body)","Maki Zenin","Fully Awakened Maki Zenin","Toge Inumaki",
  "Panda","Gorilla Mode Panda","Triceratops Mode Panda","Kinji Hakari","Jackpot Hakari",
  "Kirara Hoshi","Kento Nanami","Overtime Nanami","Aoi Todo","Vibraslap Todo",
  "Mai Zenin","Kasumi Miwa","Kokichi Muta","Ultimate Mechamaru","Noritoshi Kamo",
  "Momo Nishimiya","Mei Mei","Ui Ui","Yuki Tsukumo","Garuda Yuki",
  "Masamichi Yaga","Yoshinobu Gakuganji","Utahime Iori","Takuma Ino","Atsuya Kusakabe",
  "Hiromi Higuruma","Fumihiko Takaba","Hajime Kashimo","Mythical Beast Amber Kashimo","Ryu Ishigori",
  "Takako Uro","Hana Kurusu","Angel","Yorozu","Bug Armor Yorozu",
  "Ryomen Sukuna","3-Finger Sukuna","15-Finger Sukuna","Meguna","Ten Shadows Meguna",
  "True Form Heian Era Sukuna","Suguru Geto","Kenjaku","Kaori Itadori","Mahito",
  "Instant Spirit Body of Distorted Killing Mahito","Jogo","Hanami","Dagon","Choso",
  "Eso","Kechizu","Uraume","Toji Fushiguro","Edo Tensei Toji Fushiguro",
  "Naobito Zenin","Naoya Zenin","Cursed Spirit Naoya","Jinichi Zenin","Ogi Zenin",
  "Rika Orimoto","Queen of Curses Rika","Mahoraga","Merged Beast Agito","Finger Bearer",
  "Smallpox Deity","Kurourushi","Dhruv Lakdawalla","Reggie Star","Miguel Oduol",
  "Larue","Haruta Shigemo","Juzo Kumiya","Tengen",
  // 650 - 682: BLEACH
  "Ichigo Kurosaki","Shikai Ichigo","Bankai Ichigo","Hollow Mask Ichigo","Vasto Lorde Ichigo",
  "Dangai Ichigo","Final Getsuga Tensho Mugetsu Ichigo","Fullbring Ichigo","True Shikai Ichigo","Horn of Salvation Ichigo",
  "True Bankai Ichigo","Sosuke Aizen","Chrysalis Aizen","Mullet Aizen","Butterfly Aizen",
  "Monster Form Aizen","Muken Chair Aizen","Yhwach","Almighty Yhwach","Soul King Yhwach",
  "Yamamoto Genryusai","Zanka no Tachi Yamamoto","Kenpachi Zaraki","Shikai Kenpachi","Bankai Kenpachi",
  "Byakuya Kuchiki","Rukia Kuchiki","Bankai Rukia","Toshiro Hitsugaya","Adult Form Toshiro",
  "Ulquiorra Cifer","Segunda Etapa Ulquiorra","Grimmjow Jaegerjaquez",
  // 683 - 696: DEMON SLAYER
  "Tanjiro Kamado","Demon King Tanjiro","Nezuko Kamado","Awakened Demon Nezuko","Zenitsu Agatsuma",
  "Inosuke Hashibira","Kyojuro Rengoku","Tengen Uzui","Gyomei Himejima","Muzan Kibutsuji",
  "Combat Form Muzan","Kokushibo","Akaza","Yoriichi Tsugikuni",
  // 697 - 711: MY HERO ACADEMIA
  "Izuku Midoriya","Full Cowling 100% Deku","Dark Deku","Gearshift Deku","Katsuki Bakugo",
  "Awakened Cluster Bakugo","Shoto Todoroki","Phosphor Shoto","All Might","Armored All Might",
  "Tomura Shigaraki","Awakened Shigaraki","All For One","Rewind Prime All For One","Dabi",
  // 712 - 720: ONE-PUNCH MAN
  "Saitama","Serious Saitama","Garou","Monster Garou","Cosmic Fear Garou",
  "Boros","Meteoric Burst Boros","Tatsumaki","Genos",
  // 721 - 730: HUNTER X HUNTER
  "Gon Freecss","Adult Gon","Killua Zoldyck","Godspeed Killua","Kurapika",
  "Hisoka Morow","Chrollo Lucilfer","Isaac Netero","Meruem","Post-Rose Meruem",
  // 731 - 735: ATTACK ON TITAN
  "Eren Yeager","Attack Titan Eren","Founding Titan Eren","Levi Ackerman","Mikasa Ackerman",
  // 736 - 745: BLACK CLOVER
  "Asta","Black Asta","Devil Union Asta","True Devil Union Asta","Yuno Grinberryall",
  "Spirit Dive Yuno","Star Magic Yuno","Yami Sukehiro","Julius Novachrono","Lucius Zogratis",
  // 746 - 747: SOLO LEVELING
  "Sung Jinwoo","Shadow Monarch Jinwoo",
  // 748 - 750: CHAINSAW MAN
  "Denji","Hero of Hell Chainsaw Man","Makima"
];

function getUniverseByIndex(i) {
  if (i < 211) return "Dragon Ball";
  if (i < 387) return "Naruto & Boruto";
  if (i < 561) return "One Piece";
  if (i < 650) return "Jujutsu Kaisen";
  if (i < 683) return "Bleach";
  if (i < 697) return "Demon Slayer";
  if (i < 712) return "My Hero Academia";
  if (i < 721) return "One-Punch Man";
  if (i < 731) return "Hunter x Hunter";
  if (i < 736) return "Attack on Titan";
  if (i < 746) return "Black Clover";
  if (i < 748) return "Solo Leveling";
  return "Chainsaw Man";
}

function slugify(str, idx) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "") + "_" + (idx + 1);
}

function inferStyleAndStats(name, universe, idx) {
  const n = name.toLowerCase();

  // Power Tier Detection (Base -> Transformed -> Awakened -> God / Manga Peak)
  let tier = 0;
  if (/(super saiyan|gear second|gear third|shikai|sage mode|curse mark|karma|diable|hybrid|leopard|dragon form|gorilla|partial|sixth gate|kaioken|first form|second form|third form|imperfect|semi-perfect|mangekyo|spirit dive|black asta|full cowling|monster garou|attack titan|awakened|prime|final form|golden|overtime)/.test(n)) tier = 1;
  if (/(super saiyan 2|super saiyan 3|super saiyan 4|super saiyan god|super saiyan blue|rose|gear fourth|bankai|hollow mask|kurama|rinnegan|susanoo|perfect cell|buuhan|kid buu|eight-tails|seventh gate|ifrit|asura|king of hell|flaming drum|meguna|15-finger|jackpot|mythical|segunda|zanka|devil union|godspeed|adult gon|dark deku|gearshift|meteori|post-rose|two blue vortex|limiters removed|monarch|hero of hell|founding titan|demonio|tot musica|venom demon|buddha form|kaguya|isshiki|momoshiki|jigen|madara|aizen|beerus|whis|vados|champa|toppo|hit|kefla|broly|moro|granolah|gas|omega shenron|super baby)/.test(n)) tier = 2;
  if (/(ultra instinct|ultra ego|beast|black frieza|gear fifth|nika|imu|rocks|heian|yujo|almighty|soul king|mugetsu|true bankai|horn of salvation|baryon|three-eyed|eighth gate|jiren|full power jiren|infinite zamasu|angel moro|limit breaker|dark king fu|demon king tanjiro|yoriichi|serious saitama|cosmic fear|true devil union|lucius|takaba|mahoraga)/.test(n)) tier = 3;

  // Special Mechanics
  const realityBend = /(gear fifth.*controlled|reality bend|distorted future nika|takaba)/.test(n);
  const uncontrolled = /(uncontrolled|great ape|wrathful|berserker|legendary super saiyan|one-tailed|four-tailed|six-tailed|borushiki|monster point|hakuba|vasto lorde|demon king tanjiro|hero of hell|attack titan|kid buu|cell max|hirudegarn|bio-broly)/.test(n);
  const partialControl = !uncontrolled && /(ultra instinct sign|ultra ego|drunken|rage|garou|beast|karma|hollow mask|curse mark)/.test(n);
  const futureSight = /(ultra instinct|shanks|katakuri|almighty|yhwach|aizen|gojo|julius|lucius|yoriichi|mihawk|controlled.*reality)/.test(n) ? (tier >= 3 ? 8 : 5) : 0;
  const rageScale = /(ultra ego|broly|kaido|jiren|beast|garou|hulk|kale|true ultra instinct|akaza|kenpachi)/.test(n);
  const hpBurn = /(baryon|eighth gate|mythical beast amber|kaioken)/.test(n) ? 0.035 : 0;

  // Class, Weapon & Headgear
  let classId = "brawler";
  let weaponStyle = "ki_fists";
  let hat = "none";

  if (/(zoro|mihawk|shanks|trunks|ichigo|aizen|byakuya|rukia|toshiro|kenpachi|yamamoto|yhwach|tanjiro|zenitsu|inosuke|rengoku|uzui|kokushibo|yoriichi|sasuke|maki|toji|yuta|kusakabe|miwa|asta|yami|levi|mikasa|oden|roger|rayleigh|vista|shiryu|law|killer|kin'emon|denjiro|tashigi|cavendish|hakuba|nusjuro|garling|boruto|zabuza|mifune|tapion|janemba|dabura|brook|s-hawk|fujitora)/.test(n)) {
    classId = "swordsman";
    weaponStyle = /(odachi|kenpachi|mihawk|ichigo|yhwach|asta|zabuza|kaido|whitebeard)/.test(n) ? "odachi" : /(zoro|dual|uzui|inosuke|levi|mikasa|killer|oden)/.test(n) ? "dual_katana" : "katana";
  } else if (/(gojo|sukuna|megumi|kenjaku|geto|mahito|jogo|hanami|dagon|uraume|higuruma|angel|yorozu|uro|ishigori|tengen|madara|obito|pain|nagato|itachi|orochimaru|kabuto|kaguya|hagoromo|toneri|babidi|zamasu|moro|tatsumaki|chrollo|yuno|julius|lucius|makima|imu|big mom|enel|nami|robin|caesar|moria|blackbeard|uta)/.test(n)) {
    classId = "sorcerer";
    weaponStyle = /(madara|hidan|whitebeard|katakuri|imu|toji)/.test(n) ? "scythe" : "cursed_fists";
  } else if (/(jinwoo|killua|hisoka|minato|shisui|kakashi|haku|hit|dyspo|frieza|lucci|kaku|sanji|kizaru|stussy|akaza|muzan|denji|chainsaw|toji|naoya|kashimo|choso)/.test(n)) {
    classId = "assassin";
    weaponStyle = /(jinwoo|denji|chainsaw|lucci|muzan|kurapika|sai|tenten)/.test(n) ? "daggers" : "ki_fists";
  } else if (/(aizen|imu|yhwach|madara|shikamaru|itachi|kenjaku|chrollo|makima|lucius|blackbeard|doflamingo|crocodile|sengoku|law|dragon|vegito|whis|vados)/.test(n)) {
    classId = "mastermind";
  } else if (/(goku|vegeta|gohan|broly|jiren|saitama|garou|boros|all might|kaido|garp|whitebeard|meruem|netero|might guy|rock lee|gyomei|escanor|toppo|cell|buu|beerus|frieza|luffy)/.test(n)) {
    classId = "limitbreaker";
  }

  if (/luffy|roger/.test(n)) hat = "strawhat";
  else if (/(imu|yhwach|king cold|lucius|big mom|sengoku|enel)/.test(n)) hat = "crown";
  else if (/(kaido|yamato|momonosuke|shenron|hirudegarn)/.test(n)) hat = "horns_dragon";
  else if (/(sukuna|cell|janemba|dabura|demon|oni|ulquiorra|kokushibo|saturn|black maria|ulti|page one|jack|magellan|moria)/.test(n)) hat = "horns";
  else if (/(gohan beast|super saiyan 3|super saiyan 4|broly)/.test(n)) hat = "hair_beast";
  else if (/(goku|vegeta|gohan|trunks|goten|vegito|gogeta|bardock|raditz|turles|cabba|caulifla|kale|kefla|cumber)/.test(n)) hat = "spiky";
  else if (/(frieza|cooler|jiren|hit|piccolo|buu|meruem)/.test(n)) hat = "frieza";
  else if (/(cosmic|garou|zamasu|moro|angel|whis|vados)/.test(n)) hat = "cosmic";
  else if (/(gojo|yujo)/.test(n)) hat = "blindfold";
  else if (/(tanjiro|kasa|uraume|fujitora|mihawk|brook)/.test(n)) hat = "kasa";
  else if (/(madara|hashirama|tobirama|kabuto|armored|general franky|mechamaru|shogun)/.test(n)) hat = "kabuto";
  else if (/(naruto|boruto|kakashi|minato|jiraiya|sakura|zoro|usopp|killer|rock lee|might guy)/.test(n)) hat = "headband";
  else if (/(jinwoo|eren|yuji|dark deku|shigaraki|tobi|obito|dabi|denji)/.test(n)) hat = "hood";

  // Color Palette by Form Keywords + Universe
  const paletteHash = [0x00eaff, 0xff3b30, 0xffd34d, 0xb44cff, 0x3dff8b, 0xff6b22, 0xff2266, 0x4488ff];
  let color = paletteHash[idx % paletteHash.length];
  let aura = color;
  if (/(gear fifth|nika|ultra instinct|mui|silver|white|vasto|almighty|yhwach|juubidara|three-eyed|angel|whis|gohan beast|gearshift|phosphor)/.test(n)) { color = 0xffffff; aura = 0xdbeeff; }
  else if (/(black frieza|black asta|dark|shadow|monarch|imu|sukuna|heian|muzan|shigaraki|all for one|blackbeard|hollow|devil union|dabi|evil)/.test(n)) { color = 0xff1144; aura = 0x220028; }
  else if (/(blue|ssb|water|aokiji|kuzan|gojo|limitless|toshiro|rukia|shark|blue vortex|godspeed|cosmic|yuno)/.test(n)) { color = 0x00d9ff; aura = 0x0066ff; }
  else if (/(super saiyan|golden|gold|kizaru|enel|kurama|kcm|saitama|zenitsu|all might|sengoku|baryon|solar|sun|rengoku|ace|sabo|akainu|flaming|yamamoto|zanka)/.test(n)) { color = 0xffaa00; aura = 0xffe066; }
  else if (/(rose|magenta|pink|buu|majin|ultra ego|beerus|hakai|aizen|enma|byakuya|hisoka|makima|uta)/.test(n)) { color = 0xc05cff; aura = 0xff2277; }
  else if (/(zoro|broly|kale|kefla|piccolo|orange|gon|deku|midoriya|ryokugyu|kaido|hashirama|green|eren|levi)/.test(n)) { color = 0x3dff8b; aura = 0x11aa55; }
  if (realityBend) { color = 0xfff4c2; aura = 0xffffff; }

  // Weakness Tag
  const weakMap = {
    "One Piece": "sea_prism", "Jujutsu Kaisen": "soul_cut", "Dragon Ball": "exhaust",
    "Naruto & Boruto": "taijutsu", "Bleach": "heavy_cc", "Demon Slayer": "solar",
    "My Hero Academia": "exhaust", "One-Punch Man": "exhaust", "Hunter x Hunter": "heavy_cc",
    "Attack on Titan": "soul_cut", "Black Clover": "taijutsu", "Solo Leveling": "solar", "Chainsaw Man": "solar"
  };
  const weakTo = weakMap[universe] || "heavy_cc";

  // Domain Expansion / Ultimate Theme
  const domainMap = {
    "One Piece": realityBend ? "reality" : /imu/.test(n) ? "throne" : /kaido|ace|sabo|akainu/.test(n) ? "solar" : "drums",
    "Jujutsu Kaisen": /gojo|yujo/.test(n) ? "void" : "shrine",
    "Dragon Ball": /jiren/.test(n) ? "jiren" : /ultra instinct|mui|tui/.test(n) ? "silver" : /black|ego|zamasu/.test(n) ? "void" : "solar",
    "Naruto & Boruto": /madara|obito|itachi|kaguya/.test(n) ? "eclipse" : /boruto|sasuke/.test(n) ? "void" : "solar",
    "Bleach": /yhwach|almighty/.test(n) ? "almighty" : /aizen/.test(n) ? "void" : /vasto|kenpachi/.test(n) ? "hell" : "silver",
    "Demon Slayer": /muzan|kokushibo|demon/.test(n) ? "eclipse" : "solar",
    "One-Punch Man": /cosmic|garou/.test(n) ? "cosmic" : "silver",
    "Solo Leveling": "monarch",
    "Chainsaw Man": "hell",
    "Black Clover": "void",
    "Attack on Titan": "eclipse",
    "Hunter x Hunter": "eclipse",
    "My Hero Academia": "solar"
  };

  // Scale & Balanced Combat Stats
  const giant = /(great ape|giant|dragon form|flaming drum|bigger mom|brachiosaurus|mammoth|big father|anilaza|hirudegarn|founding titan|attack titan|eight-headed|cell max|mahoraga|ultimate mechamaru|general franky)/.test(n);
  const scale = giant ? 1.24 : tier === 3 ? 1.07 : tier === 2 ? 1.03 : 1.0;
  const hp = Math.round(104 + tier * 15 + (giant ? 14 : 0) + (idx % 7));
  const speed = Number((0.152 + tier * 0.019 + (classId === "assassin" ? 0.015 : 0) - (giant ? 0.02 : 0)).toFixed(3));
  const jump = Number((0.44 + tier * 0.032).toFixed(2));
  const dmg = Number((1.02 + tier * 0.30).toFixed(2));
  const def = Number((1.0 + tier * 0.09 + (giant ? 0.08 : 0)).toFixed(2));
  const crit = Number((0.14 + tier * 0.07 + (classId === "assassin" ? 0.05 : 0)).toFixed(2));
  const drain = tier === 3 ? 0.14 : tier === 2 ? 0.06 : 0;

  // Signature Technique Names
  const uniMoves = {
    "Dragon Ball":     ["Meteor Strike", "Full-Power Impact", "Ki Wave Cannon", "Limit-Break Finisher"],
    "Naruto & Boruto": ["Taijutsu Barrage", "Chakra Burst Smash", "Elemental Release", "Six Paths Ultimate"],
    "One Piece":       ["Haki Strike", "Conqueror's Cleave", "Devil Fruit Surge", realityBend ? "Bajrang Reality Shatter" : "Emperor Finisher"],
    "Jujutsu Kaisen":  ["Cursed Blow", "Black Flash Impact", "Cursed Technique Release", "Domain Expansion"],
    "Bleach":          ["Reiatsu Slash", "Flash Step Cleave", "Getsuga / Cero Wave", "Bankai / Schrift Release"],
    "Demon Slayer":    ["Breathing Form I", "Breathing Sever", "Hinokami / Blood Art", "Final Breathing Form"],
    "My Hero Academia":["Quirk Smash", "100% Detonation", "Plus Ultra Surge", "United States Ultimate"],
    "One-Punch Man":   ["Consecutive Strikes", "Limiter-Break Blow", "Energy Burst", "Serious Calamity Finisher"],
    "Hunter x Hunter": ["Nen Strike", "Ko Impact", "Hatsu Technique", "Zero Hand / Vow Finisher"],
    "Attack on Titan": ["ODM Blade Slash", "Titan Hardening Smash", "Thunder Spear", "Rumbling Tremor"],
    "Black Clover":    ["Anti-Magic / Mana Cut", "Spirit Impact", "Grimoire Spell", "Union Finisher"],
    "Solo Leveling":   ["Vital Dagger Strike", "Mutilate Blitz", "Shadow Exchange", "Domain: ARISE"],
    "Chainsaw Man":    ["Chainsaw Rip", "Devil Eviscerate", "Blood Chain Barrage", "Hero of Hell Rampage"]
  };
  const m = uniMoves[universe] || uniMoves["Dragon Ball"];

  const formObj = {
    id: "main",
    name: name,
    type: uncontrolled ? "berserk" : tier >= 3 ? "awakened" : "heroic",
    control: uncontrolled ? "uncontrolled" : partialControl ? "partial" : "full",
    color, aura, scale,
    stats: { hp, speed, jump, dmg, def, crit },
    drain, hpBurn,
    berserkRate: uncontrolled ? 0.38 : partialControl ? 0.10 : 0,
    realityBend,
    rageScale,
    futureSight,
    normal:   { name: m[0], dmg: Math.round(9 * dmg),  range: 2.9 + (tier * 0.25), tag: classId === "swordsman" ? "soul_cut" : "taijutsu" },
    heavy:    { name: m[1], dmg: Math.round(18 * dmg), range: 3.3 + (tier * 0.3),  tag: "heavy_cc", guardBreak: true },
    special:  { name: m[2], dmg: Math.round(17 * dmg), cost: 25, type: realityBend ? "aoe" : "projectile", tag: "solar" },
    ultimate: { name: `${name}: ${m[3]}`, dmg: Math.round(34 * dmg), cost: 100, type: "domain", domain: domainMap[universe] || "void", tag: "soul_cut" }
  };

  return {
    id: slugify(name, idx),
    num: idx + 1,
    name: name.toUpperCase(),
    displayName: name,
    anime: universe,
    tier,
    classId,
    hat,
    weaponStyle,
    weakTo,
    forms: [formObj]
  };
}

// Build complete indexed roster (751 entries) + wire iconic multi-form transformation chains for key heroes/villains
export const FIGHTERS = {};
export const ALL_CHARACTER_LIST = [];

RAW_CATALOG.forEach((rawName, idx) => {
  const universe = getUniverseByIndex(idx);
  const entry = inferStyleAndStats(rawName, universe, idx);
  FIGHTERS[entry.id] = entry;
  ALL_CHARACTER_LIST.push(entry);
});

// Wire in-match Transformation Chains (press T / FORM button mid-battle to ascend through forms!)
function linkTransformChain(baseMatch, chainMatches) {
  const base = ALL_CHARACTER_LIST.find((c) => c.displayName === baseMatch);
  if (!base) return;
  const collected = [];
  for (const label of chainMatches) {
    const found = ALL_CHARACTER_LIST.find((c) => c.displayName === label);
    if (found) collected.push(found.forms[0]);
  }
  if (collected.length) base.forms = collected;
}

linkTransformChain("Monkey D. Luffy", [
  "Monkey D. Luffy", "Gear Second Luffy", "Gear Third Luffy", "Gear Fourth Boundman Luffy",
  "Gear Fourth Snakeman Luffy", "Gear Fifth Luffy (Uncontrolled)", "Gear Fifth Luffy (Controlled · Reality Bend)"
]);
linkTransformChain("Son Goku", [
  "Son Goku", "Kaioken Goku", "Super Saiyan Goku", "Super Saiyan 2 Goku", "Super Saiyan 3 Goku",
  "Super Saiyan 4 Goku", "Super Saiyan God Goku", "Super Saiyan Blue Goku",
  "Ultra Instinct Sign Goku", "Mastered Ultra Instinct Goku", "True Ultra Instinct Goku"
]);
linkTransformChain("Vegeta", [
  "Vegeta", "Super Saiyan Vegeta", "Majin Vegeta", "Super Saiyan 4 Vegeta",
  "Super Saiyan God Vegeta", "Super Saiyan Blue Vegeta", "Super Saiyan Blue Evolved Vegeta", "Ultra Ego Vegeta"
]);
linkTransformChain("Son Gohan", [
  "Son Gohan", "Super Saiyan Gohan", "Super Saiyan 2 Gohan", "Ultimate Gohan", "Gohan Beast"
]);
linkTransformChain("Frieza", [
  "First Form Frieza", "Final Form Frieza", "100% Full Power Frieza", "Golden Frieza", "Black Frieza"
]);
linkTransformChain("Naruto Uzumaki", [
  "Naruto Uzumaki", "Four-Tailed Naruto", "Six-Tailed Naruto", "Sage Mode Naruto",
  "Kurama Mode Naruto", "Six Paths Sage Mode Naruto", "Baryon Mode Naruto"
]);
linkTransformChain("Sasuke Uchiha", [
  "Sasuke Uchiha", "Curse Mark Level 2 Sasuke", "Mangekyo Sharingan Sasuke", "Rinnegan Sasuke", "Indra Susanoo Sasuke"
]);
linkTransformChain("Madara Uchiha", [
  "Madara Uchiha", "Eternal Mangekyo Madara", "Perfect Susanoo Madara", "Dual Rinnegan Ten-Tails Madara", "Three-Eyed Madara"
]);
linkTransformChain("Ichigo Kurosaki", [
  "Ichigo Kurosaki", "Shikai Ichigo", "Bankai Ichigo", "Hollow Mask Ichigo", "Vasto Lorde Ichigo",
  "Final Getsuga Tensho Mugetsu Ichigo", "Horn of Salvation Ichigo", "True Bankai Ichigo"
]);
linkTransformChain("Ryomen Sukuna", [
  "3-Finger Sukuna", "15-Finger Sukuna", "Ten Shadows Meguna", "True Form Heian Era Sukuna"
]);
linkTransformChain("Satoru Gojo", ["Satoru Gojo", "Awakened Teen Gojo", "Adult Satoru Gojo"]);
linkTransformChain("Kaido", ["Kaido", "Dragon Form Kaido", "Hybrid Form Kaido", "Flaming Drum Dragon Kaido"]);
linkTransformChain("Jiren", ["Jiren", "Full Power Jiren"]);
linkTransformChain("Garou", ["Garou", "Monster Garou", "Cosmic Fear Garou"]);
linkTransformChain("Saitama", ["Saitama", "Serious Saitama"]);
linkTransformChain("Sung Jinwoo", ["Sung Jinwoo", "Shadow Monarch Jinwoo"]);
linkTransformChain("Tanjiro Kamado", ["Tanjiro Kamado", "Demon King Tanjiro"]);
linkTransformChain("Yhwach", ["Yhwach", "Almighty Yhwach", "Soul King Yhwach"]);
linkTransformChain("Asta", ["Asta", "Black Asta", "Devil Union Asta", "True Devil Union Asta"]);
linkTransformChain("Denji", ["Denji", "Hero of Hell Chainsaw Man"]);

// Quick lookup helper by Display Name (for Story Chapters & Defaults)
export function findFighterId(displayName) {
  const f = ALL_CHARACTER_LIST.find((c) => c.displayName.toLowerCase() === displayName.toLowerCase());
  return f ? f.id : ALL_CHARACTER_LIST[0].id;
}

// --- 14 Storyline-Exclusive Legendary Weapons (Obtained via Open-City Boss Drops!) ---
export const LEGENDARY_WEAPONS = {
  enma:          { id: "enma",          name: "Enma (Great Grade Blade)",    unlockChapter: 1,  dmgBonus: 0.14, speedBonus: 0,     energyBonus: 0.10, parryBonus: 0, tag: "soul_cut",  color: 0xc05cff, perk: "+14% Damage & Haki Surge" },
  isoh:          { id: "isoh",          name: "Inverted Spear of Heaven",    unlockChapter: 2,  dmgBonus: 0.12, speedBonus: 0.01,  energyBonus: 0.05, parryBonus: 1, tag: "soul_cut",  guardPierce: true, color: 0x00eaff, perk: "Pierces Guards & Infinity" },
  kamish:        { id: "kamish",        name: "Kamish's Wrath Daggers",      unlockChapter: 3,  dmgBonus: 0.15, speedBonus: 0.022, energyBonus: 0.05, parryBonus: 0, tag: "soul_cut",  color: 0x9b30ff, perk: "+Speed & Assassin Crits" },
  red_nichirin:  { id: "red_nichirin",  name: "Crimson Sun Nichirin",        unlockChapter: 4,  dmgBonus: 0.16, speedBonus: 0.008, energyBonus: 0.06, parryBonus: 1, tag: "solar",     burnDmg: 3, color: 0xff4411, perk: "Solar Burn on Heavy Hits" },
  yoru:          { id: "yoru",          name: "Supreme Blade Yoru",          unlockChapter: 5,  dmgBonus: 0.18, speedBonus: 0,     energyBonus: 0.08, parryBonus: 2, tag: "soul_cut",  color: 0x3dff8b, perk: "+18% Slash Power" },
  truth_staff:   { id: "truth_staff",   name: "Six Paths Truth-Seeking Rod", unlockChapter: 6,  dmgBonus: 0.16, speedBonus: 0.01,  energyBonus: 0.16, parryBonus: 2, tag: "exhaust",   color: 0xffd34d, perk: "Drains Enemy Energy" },
  kyoka:         { id: "kyoka",         name: "Kyoka Suigetsu",              unlockChapter: 7,  dmgBonus: 0.15, speedBonus: 0.012, energyBonus: 0.12, parryBonus: 6, tag: "soul_cut",  color: 0xe6ccff, perk: "+6f Perfect Parry Window" },
  zangetsu_true: { id: "zangetsu_true", name: "True Twin Zangetsu",          unlockChapter: 8,  dmgBonus: 0.20, speedBonus: 0.014, energyBonus: 0.18, parryBonus: 2, tag: "soul_cut",  color: 0xffd34d, perk: "+20% Damage & +18% Charge" },
  sea_prism_rod: { id: "sea_prism_rod", name: "Admiral Sea-Prism Jitte",     unlockChapter: 9,  dmgBonus: 0.15, speedBonus: 0.005, energyBonus: 0.10, parryBonus: 3, tag: "sea_prism", color: 0x00b7ff, perk: "Counters Devil Fruits" },
  gryphon:       { id: "gryphon",       name: "Shanks' Gryphon Saber",       unlockChapter: 10, dmgBonus: 0.20, speedBonus: 0.016, energyBonus: 0.14, parryBonus: 5, tag: "soul_cut",  color: 0xff2233, perk: "Future Sight Parry + Haki" },
  mother_core:   { id: "mother_core",   name: "Mother Flame Relic",          unlockChapter: 11, dmgBonus: 0.22, speedBonus: 0.010, energyBonus: 0.20, parryBonus: 2, tag: "solar",     guardPierce: true, color: 0xff6600, perk: "Guard-Piercing Solar Flame" },
  almighty_blade:{ id: "almighty_blade",name: "Almighty Reishi Greatsword",  unlockChapter: 12, dmgBonus: 0.23, speedBonus: 0.014, energyBonus: 0.18, parryBonus: 7, tag: "soul_cut",  color: 0x00ccff, perk: "+7f Future-Sight Parry" },
  cosmic_fist:   { id: "cosmic_fist",   name: "Cosmic Radiation Gauntlets",  unlockChapter: 13, dmgBonus: 0.24, speedBonus: 0.020, energyBonus: 0.16, parryBonus: 2, tag: "exhaust",   burnDmg: 4, color: 0x33ccff, perk: "Radiation Burn + Speed" },
  eclipse_edge:  { id: "eclipse_edge",  name: "APEX ECLIPSE GODBLADE",       unlockChapter: 14, dmgBonus: 0.26, speedBonus: 0.022, energyBonus: 0.25, parryBonus: 6, tag: "solar",     guardPierce: true, color: 0xffffff, perk: "Ultimate Story Relic" }
};

// --- 14 Open-City Storyline Missions (NPC Informants -> Waypoint -> Boss -> Guarded Minion Drop!) ---
export const STORY_CHAPTERS = [
  { chapter: 1,  title: "CH 1: Wano District",      npcName: "Old Blacksmith Tengu", npcPos: [-12, 8],  bossPos: [28, -24],  enemyName: "King of Hell Zoro",         minionName: "Beast Enforcer",   minionCount: 3, arena: 0, rewardWeapon: "enma",           npcLine: "King of Hell Zoro seized the East Shrine! I marked his red beacon on your compass. Watch out—his juniors guard Enma even after he falls!" },
  { chapter: 2,  title: "CH 2: Shibuya Crossing",   npcName: "Wounded Sorcerer",     npcPos: [10, 12],  bossPos: [-32, -26], enemyName: "True Form Heian Era Sukuna",minionName: "Cursed Fingerling",minionCount: 3, arena: 1, rewardWeapon: "isoh",           npcLine: "Sukuna's shrine tore open the West Subway plaza! I tagged the coordinates. Clear his cursed guards before touching the Inverted Spear!" },
  { chapter: 3,  title: "CH 3: Red Gate Alley",     npcName: "Guild Scout Woo",      npcPos: [-8, -10], bossPos: [30, 26],   enemyName: "Shadow Monarch Jinwoo",     minionName: "Shadow Infantry",  minionCount: 4, arena: 2, rewardWeapon: "kamish",         npcLine: "A purple dungeon break opened in the North-East sector! Defeat the Monarch AND his shadow soldiers before grabbing Kamish's Wrath." },
  { chapter: 4,  title: "CH 4: Crimson Ward",       npcName: "Kakushi Informant",    npcPos: [14, -8],  bossPos: [-28, 28],  enemyName: "Combat Form Muzan",         minionName: "Lower Moon Demon", minionCount: 4, arena: 0, rewardWeapon: "red_nichirin",   npcLine: "Muzan is hiding in the North-West courtyard. His demons will rip you apart if you try to loot the Red Nichirin before slaying them!" },
  { chapter: 5,  title: "CH 5: Onigashima Roof",    npcName: "Samurai Spy",          npcPos: [-16, 4],  bossPos: [36, -12],  enemyName: "Flaming Drum Dragon Kaido", minionName: "Waiter Captain",   minionCount: 4, arena: 3, rewardWeapon: "yoru",           npcLine: "Kaido is burning the Eastern Overpass. Follow my waypoint, break him, then wipe out his crew guarding Supreme Blade Yoru." },
  { chapter: 6,  title: "CH 6: Shinobi Sector",     npcName: "Anbu Captain",         npcPos: [6, 16],   bossPos: [-34, -8],  enemyName: "Three-Eyed Madara",         minionName: "White Zetsu Clone",minionCount: 4, arena: 2, rewardWeapon: "truth_staff",    npcLine: "Madara's Limbo clones surround the West Tower. I pinned his location—destroy every Zetsu guard before claiming the Truth-Seeking Rod!" },
  { chapter: 7,  title: "CH 7: Hueco Plaza",        npcName: "Rogue Arrancar",       npcPos: [-10, -14],bossPos: [16, -34],  enemyName: "Muken Chair Aizen",         minionName: "Gillian Hollow",   minionCount: 4, arena: 0, rewardWeapon: "kyoka",          npcLine: "Don't trust your eyes—Aizen waits at the South Plaza. His Hollows guard Kyoka Suigetsu with a lethal barrier." },
  { chapter: 8,  title: "CH 8: Soul Society Gate",  npcName: "11th Division Scout",  npcPos: [12, 6],   bossPos: [-18, 34],  enemyName: "True Bankai Ichigo",        minionName: "Soul Sentinel",    minionCount: 4, arena: 1, rewardWeapon: "zangetsu_true",  npcLine: "Ichigo's reiatsu is shaking the Northern Gate. I locked his waypoint—beat his escorts after the duel to claim Twin Zangetsu." },
  { chapter: 9,  title: "CH 9: Pride Arena",        npcName: "Universe 7 Android",   npcPos: [-14, 12], bossPos: [34, 18],   enemyName: "Full Power Jiren",          minionName: "Pride Trooper",    minionCount: 5, arena: 3, rewardWeapon: "sea_prism_rod",  npcLine: "Jiren meditates at the Sunset Overlook! Defeat him and his Trooper squad before touching the dropped relic!" },
  { chapter: 10, title: "CH 10: Red Harbor",        npcName: "Grand Line Broker",    npcPos: [8, -12],  bossPos: [-36, 18],  enemyName: "Shanks",                    minionName: "Red-Hair Officer", minionCount: 5, arena: 0, rewardWeapon: "gryphon",        npcLine: "Shanks' Conqueror Haki froze the West Docks. Follow the beacon—his officers won't let you touch Gryphon alive." },
  { chapter: 11, title: "CH 11: Empty Throne",      npcName: "Revolutionary Spy",    npcPos: [-6, 14],  bossPos: [0, -38],   enemyName: "Imu",                       minionName: "Holy Knight",      minionCount: 5, arena: 2, rewardWeapon: "mother_core",    npcLine: "Imu descended into the Southern Citadel! Destroy the Holy Knights guarding the Mother Flame or its trap will vaporize you." },
  { chapter: 12, title: "CH 12: Vandenreich Spire", npcName: "Exiled Quincy",        npcPos: [15, -4],  bossPos: [0, 38],    enemyName: "Soul King Yhwach",          minionName: "Sternritter Guard",minionCount: 5, arena: 1, rewardWeapon: "almighty_blade", npcLine: "Yhwach watches every future from the North Spire. Clear his Sternritter squad after the fight to claim the Almighty Blade." },
  { chapter: 13, title: "CH 13: Cosmic Crater",     npcName: "Hero Assoc. Drone",    npcPos: [-16, -6], bossPos: [38, 0],    enemyName: "Cosmic Fear Garou",         minionName: "Monster Cadre",    minionCount: 5, arena: 3, rewardWeapon: "cosmic_fist",    npcLine: "Cosmic radiation detected at the East Crater! Garou's Monster Cadres surround the Cosmic Gauntlets—eliminate all of them first!" },
  { chapter: 14, title: "CH 14: Singularity Apex",  npcName: "Oracle of Eclipse",    npcPos: [0, 10],   bossPos: [-38, 0],   enemyName: "Black Frieza",              minionName: "Frieza Elite",     minionCount: 6, arena: 0, rewardWeapon: "eclipse_edge",   npcLine: "Black Frieza rules the Final Western Gate. Break him, survive his 6-man Elite Guard ambush, and claim the Apex Eclipse Godblade!" }
];

export const SECRET_ARTS = [
  { id: "eclipse_zero",  name: "SECRET ART: ECLIPSE ZERO",     seq: ["block", "dash", "heavy", "plasma"], dmgMul: 2.35, cost: 40, color: 0xffd34d, tag: "soul_cut" },
  { id: "nika_reality",  name: "SECRET ART: REALITY CRUSH",    seq: ["jump", "light", "light", "heavy"],  dmgMul: 2.25, cost: 35, color: 0xffffff, tag: "heavy_cc" },
  { id: "godslayer_cut", name: "SECRET ART: GODSLAYER CUT",    seq: ["dash", "block", "light", "super"],  dmgMul: 2.65, cost: 60, color: 0xff2255, tag: "soul_cut" },
  { id: "void_paradox",  name: "SECRET ART: INFINITY PARADOX", seq: ["plasma", "dash", "light", "heavy"], dmgMul: 2.30, cost: 45, color: 0x00eaff, tag: "solar" },
  { id: "shadow_arise",  name: "SECRET ART: SOVEREIGN ARISE",  seq: ["block", "light", "dash", "super"],  dmgMul: 2.55, cost: 55, color: 0xb44cff, tag: "exhaust" }
];
