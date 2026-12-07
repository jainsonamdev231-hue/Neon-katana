// LAYER 2: Grouped Multiverse Roster (All 751 Forms Organized Under Base Characters + Authentic Movesets)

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

// All 751 exact character & form entries (automatically grouped into unique base characters below)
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
  // 388 - 561: ONE PIECE (Including Controlled & Uncontrolled Gear 5)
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
  // 562 - 650: JUJUTSU KAISEN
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
  // 651 - 683: BLEACH
  "Ichigo Kurosaki","Shikai Ichigo","Bankai Ichigo","Hollow Mask Ichigo","Vasto Lorde Ichigo",
  "Dangai Ichigo","Final Getsuga Tensho Mugetsu Ichigo","Fullbring Ichigo","True Shikai Ichigo","Horn of Salvation Ichigo",
  "True Bankai Ichigo","Sosuke Aizen","Chrysalis Aizen","Mullet Aizen","Butterfly Aizen",
  "Monster Form Aizen","Muken Chair Aizen","Yhwach","Almighty Yhwach","Soul King Yhwach",
  "Yamamoto Genryusai","Zanka no Tachi Yamamoto","Kenpachi Zaraki","Shikai Kenpachi","Bankai Kenpachi",
  "Byakuya Kuchiki","Rukia Kuchiki","Bankai Rukia","Toshiro Hitsugaya","Adult Form Toshiro",
  "Ulquiorra Cifer","Segunda Etapa Ulquiorra","Grimmjow Jaegerjaquez",
  // 684 - 697: DEMON SLAYER
  "Tanjiro Kamado","Demon King Tanjiro","Nezuko Kamado","Awakened Demon Nezuko","Zenitsu Agatsuma",
  "Inosuke Hashibira","Kyojuro Rengoku","Tengen Uzui","Gyomei Himejima","Muzan Kibutsuji",
  "Combat Form Muzan","Kokushibo","Akaza","Yoriichi Tsugikuni",
  // 698 - 712: MY HERO ACADEMIA
  "Izuku Midoriya","Full Cowling 100% Deku","Dark Deku","Gearshift Deku","Katsuki Bakugo",
  "Awakened Cluster Bakugo","Shoto Todoroki","Phosphor Shoto","All Might","Armored All Might",
  "Tomura Shigaraki","Awakened Shigaraki","All For One","Rewind Prime All For One","Dabi",
  // 713 - 721: ONE-PUNCH MAN
  "Saitama","Serious Saitama","Garou","Monster Garou","Cosmic Fear Garou",
  "Boros","Meteoric Burst Boros","Tatsumaki","Genos",
  // 722 - 731: HUNTER X HUNTER
  "Gon Freecss","Adult Gon","Killua Zoldyck","Godspeed Killua","Kurapika",
  "Hisoka Morow","Chrollo Lucilfer","Isaac Netero","Meruem","Post-Rose Meruem",
  // 732 - 736: ATTACK ON TITAN
  "Eren Yeager","Attack Titan Eren","Founding Titan Eren","Levi Ackerman","Mikasa Ackerman",
  // 737 - 746: BLACK CLOVER
  "Asta","Black Asta","Devil Union Asta","True Devil Union Asta","Yuno Grinberryall",
  "Spirit Dive Yuno","Star Magic Yuno","Yami Sukehiro","Julius Novachrono","Lucius Zogratis",
  // 747 - 748: SOLO LEVELING
  "Sung Jinwoo","Shadow Monarch Jinwoo",
  // 749 - 751: CHAINSAW MAN
  "Denji","Hero of Hell Chainsaw Man","Makima"
];

// Authentic Character Signature Movesets: [Normal, Heavy, Special, Ultimate]
const CHARACTER_MOVES = {
  // DRAGON BALL
  "Son Goku":       ["Meteor Combination", "Dragon Fist", "Kamehameha", "Spirit Bomb"],
  "Vegeta":         ["Royal Barrage", "Big Bang Attack", "Galick Gun", "Final Flash"],
  "Son Gohan":      ["Burst Rush", "Dragon Flight", "Masenko", "Father-Son Kamehameha"],
  "Son Goten":      ["Charge Flurry", "Kamekameha", "Super Kamekameha", "Bros. Kamehameha"],
  "Trunks":         ["Shining Sword Slash", "Heat Dome Attack", "Burning Attack", "Sword of Hope"],
  "Gotenks":        ["Galactic Donut", "Die Die Missile", "Super Ghost Kamikaze", "Ultra Buu Volleyball"],
  "Vegito":         ["Savage Strike", "Spirit Sword", "Big Bang Kamehameha", "Final Kamehameha"],
  "Gogeta":         ["Stardust Fall", "Punisher Drive", "Soul Punisher", "Full-Force Kamehameha"],
  "Piccolo":        ["Mystic Arm Whip", "Light Grenade", "Hellzone Grenade", "Special Beam Cannon"],
  "Broly":          ["Eraser Blow", "Gigantic Slam", "Omega Blaster", "Gigantic Roar"],
  "Bardock":        ["Riot Javelin", "Tyrant Lancer", "Rebellion Trigger", "Final Spirit Cannon"],
  "Frieza":         ["Tail Whip", "Death Slicer", "Death Beam", "Supernova"],
  "Cooler":         ["Shadow Crusher", "Chaotic Dead End", "Death Beam", "Supernova Cooler"],
  "Android 16":     ["Rocket Punch", "Hell Impact", "Eye Beam", "Hell's Flash"],
  "Android 17":     ["Power Blitz", "Android Barrier Crush", "Photon Flash", "Super Electric Strike"],
  "Android 18":     ["Deadly Dance", "Sadistic 18", "Destructo Disc", "Accel Dance"],
  "Cell":           ["Perfect Combination", "Death Beam", "Solar Kamehameha", "Perfect Spirit Bomb"],
  "Majin Buu":      ["Candy Beam", "Ill Rain", "Vanishing Ball", "Planet Burst"],
  "Janemba":        ["Dimension Sword", "Rakshasa's Claw", "Lightning Shower Rain", "Dimension Ray"],
  "Beerus":         ["Head Flick", "Wrath of Destruction", "Sphere of Destruction", "HAKAI"],
  "Whis":           ["Staff Counter", "Temporal Do-Over", "Prelude to Destruction", "Symphonic Destruction"],
  "Jiren":          ["Invisible Eye Strike", "Colossal Slash", "Power Impact", "Overheat Magnetron"],
  "Toppo":          ["Justice Flash", "Justice Tornado", "Sphere of Destruction", "God of Destruction Hakai"],
  "Dyspo":          ["Justice Kick", "Circle Flash", "Light Bullet", "Super Maximum Light Speed"],
  "Hit":            ["Vital Strike", "Time-Skip Molotov", "Flash Fist Crush", "Time Cage"],
  "Kefla":          ["Gigantic Breaker", "Ray Blast", "Gigantic Ray", "Gigantic Burst"],
  "Goku Black":     ["Divine Lasso", "Azure Dragon Blade", "Black Kamehameha", "Work of the Gods Scythe"],
  "Zamasu":         ["Blades of Judgment", "Lightning of Absolution", "Holy Wrath", "Zero Mortals Plan"],
  "Moro":           ["Magic Drain", "Planet Energy Pillar", "Magma Eruption", "Galactic Energy Absorb"],
  "Granolah":       ["Vital Point Snipe", "Pressure Point Burst", "Sniper Ki Blast", "Awakened Eye Annihilation"],
  "Baby":           ["Revenge Blast", "Final Flash", "Revenge Death Ball", "Super Revenge Death Ball"],
  "Syn Shenron":    ["Dragon Thunder", "Whirlwind Spin", "Negative Karma Ball", "Minus Energy Power Ball"],
  "Krillin":        ["Solar Flare", "Scatter Bullet", "Kamehameha", "Destructo Disc"],
  "Tien Shinhan":   ["Volleyball Fist", "Dodon Ray", "Tri-Beam", "Neo Tri-Beam"],
  "Yamcha":         ["Wolf Fang Fist", "Blinding Wolf Fang", "Kamehameha", "Spirit Ball"],
  "Master Roshi":   ["Drunken Fist", "Thunder Shock Surprise", "Max Power Kamehameha", "Evil Containment Wave"],

  // NARUTO & BORUTO
  "Naruto Uzumaki": ["Shadow Clone Barrage", "Giant Rasengan", "Rasenshuriken", "Tailed Beast Bomb"],
  "Sasuke Uchiha":  ["Chidori", "Chidori Stream", "Amaterasu", "Indra's Arrow"],
  "Sakura Haruno":  ["Cherry Blossom Impact", "Chakra Scalpel", "Katsuyu Acid", "Hundred Healings Smash"],
  "Kakashi Hatake": ["Lightning Blade", "Lightning Beast Fang", "Kamui", "Kamui Shuriken"],
  "Itachi Uchiha":  ["Crow Genjutsu", "Fireball Jutsu", "Amaterasu", "Tsukuyomi / Totsuka Blade"],
  "Madara Uchiha":  ["Gunbai Deflect", "Majestic Destroyer Flame", "Limbo Clone", "Tengai Shinsei / Infinite Tsukuyomi"],
  "Obito Uchiha":   ["Kamui Phase", "Bomb Blast Dance", "Wood Cutting Sprigs", "Sword of Nunoboko"],
  "Pain":           ["Universal Pull", "Almighty Push", "Chibaku Tensei", "Chaotic Shinra Tensei"],
  "Konan":          ["Paper Shuriken", "Paper Spear", "Paper Ocean", "600 Billion Paper Bombs"],
  "Kisame Hoshigaki":["Samehada Rend", "Water Shark Bomb", "Super Shark Bomb", "Giant Water Prison"],
  "Deidara":        ["C1 Clay Spiders", "C2 Clay Dragon", "C3 Explosive", "C4 Karura"],
  "Sasori":         ["Poison Needles", "Iron Sand Drizzle", "Third Kazekage Iron Pyramid", "100 Puppets Performance"],
  "Orochimaru":     ["Striking Shadow Snakes", "Sword of Kusanagi", "Rashomon Gate", "Eight-Headed Serpent"],
  "Jiraiya":        ["Needle Jizo", "Flame Bullet", "Massive Rasengan", "Frog Song / Sage Art"],
  "Tsunade":        ["Heavenly Foot of Pain", "Body Pathway Derangement", "Hundred Healings", "Creation Rebirth Smash"],
  "Hashirama Senju":["Wood Dragon", "Deep Forest Emergence", "Deity Gates", "True Several Thousand Hands"],
  "Tobirama Senju": ["Water Severing Wave", "Flying Raijin Slice", "Water Dragon", "Tandem Paper Bombs"],
  "Minato Namikaze":["Flying Raijin Kunai", "Rasengan", "Flying Raijin Level 2", "Reaper Death Seal"],
  "Rock Lee":       ["Leaf Hurricane", "Primary Lotus", "Hidden Lotus", "Sixth Gate Morning Peacock"],
  "Might Guy":      ["Dynamic Entry", "Morning Peacock", "Hirudora", "Night Guy"],
  "Neji Hyuga":     ["Gentle Fist", "Eight Trigrams Palm Rotation", "Air Palm", "Eight Trigrams 64 Palms"],
  "Hinata Hyuga":   ["Gentle Step", "Twin Lion Fists", "Air Palm", "Eight Trigrams 64 Palms"],
  "Shikamaru Nara": ["Shadow Possession", "Shadow Stitching", "Paper Bomb Trap", "Shadow Strangle"],
  "Gaara":          ["Sand Coffin", "Sand Tsunami", "Sand Hail", "Grand Sand Mausoleum"],
  "Killer Bee":     ["Acrobat Seven Swords", "Lariat", "Ink Clone", "Eight-Tails Tailed Beast Bomb"],
  "Kaguya Otsutsuki":["All-Killing Ash Bones", "Eighty Gods Vacuum Fist", "Amenominaka", "Expansive Truth-Seeking Ball"],
  "Boruto Uzumaki": ["Vanishing Rasengan", "Flying Raijin Slash", "Purple Lightning", "Rasengan: Uzuhiko"],
  "Kawaki":         ["Karma Blast", "Sukunahikona Rods", "Daikokuten Cubes", "Isshiki Beam Cannon"],
  "Momoshiki Otsutsuki":["Chakra Absorption", "Inukaitakerunomikoto", "Crimson Rasengan", "Otsutsuki Tailed Bomb"],
  "Jigen":          ["Black Receiver Rods", "Sukunahikona Shrink", "Daikokuten Drop", "Isshiki Pillar Crush"],
  "Isshiki Otsutsuki":["Black Receiver Blitz", "Sukunahikona", "Daikokuten Cubes", "Absolute Otsutsuki Crush"],

  // ONE PIECE
  "Monkey D. Luffy":["Gum-Gum Pistol", "Gum-Gum Red Hawk", "Gum-Gum Gatling", "King Kong Gun"],
  "Roronoa Zoro":   ["Oni Giri", "1080 Pound Phoenix", "Dragon Twister", "King of Hell: Dragon Damnation"],
  "Vinsmoke Sanji": ["Collier Strike", "Concasse", "Diable Jambe: Flambage Shot", "Ifrit Jambe: Boeuf Burst"],
  "Nami":           ["Thunderbolt Tempo", "Mirage Tempo", "Zeus Breeze Tempo", "Lightning Blast"],
  "Usopp":          ["Firebird Star", "Impact Wolf", "Pop Green Rafflesia", "Kabuto Sniper Barrage"],
  "Tony Tony Chopper":["Hoof Roseo", "Heavy Gong", "Kung Fu Rush", "Monster Point Palm"],
  "Nico Robin":     ["Clutch", "Gigantesco Mano", "Mil Fleur", "Demonio Fleur: Grand Jacuzzi Clutch"],
  "Franky":         ["Strong Right", "Coup de Vent", "Franky Radical Beam", "General Cannon"],
  "Brook":          ["Arrow Notch Slash", "Three-Pace Hum", "Soul Solid Blizzard", "Phrase d'Armes: Orchestra"],
  "Jinbe":          ["Fish-Man Karate", "Shark Brick Fist", "Vagabond Drill", "Demon Brick Fist"],
  "Portgas D. Ace": ["Fire Gun", "Cross Fire", "Fire Fist", "Flame Emperor (Entei)"],
  "Sabo":           ["Dragon Claw", "Dragon's Breath", "Fire Fist", "Flame Emperor"],
  "Monkey D. Garp": ["Bone Breaker", "Blue Hole", "Galaxy Divide", "Galaxy Impact"],
  "Gol D. Roger":   ["Ace Cleave", "Conqueror's Clash", "Haki Shockwave", "Divine Departure"],
  "Kozuki Oden":    ["Gun Modoki", "Oden Two-Sword Style", "Paradise Waterfall", "Paradise Totsuka"],
  "Shanks":         ["Gryphon Slash", "Conqueror's Wi-Fi", "Observation Killer", "Divine Departure"],
  "Whitebeard":     ["Murakumogiri Cleave", "Quake Punch", "Sea Quake", "Heaven and Earth Tilt"],
  "Marco":          ["Phoenix Claw", "Bluebird", "Undying Thistle", "Phoenix Brand"],
  "Kaido":          ["Kanabo Crush", "Ragnaraku", "Bolo Breath", "Thunder Bagua / Flame Bagua"],
  "Big Mom":        ["Napoleon Cleave", "Heavenly Bonbon", "Ikoku Sovereignty", "Misery"],
  "Charlotte Katakuri":["Buzz Cut Mochi", "Power Mochi", "Flowing Mochi", "Unstoppable Donuts"],
  "King":           ["Tempura Udon", "Imperial Pride Stake", "Imperial Flaming Wings", "Extra Large Imperial Flaming Wings"],
  "Blackbeard":     ["Black Vortex", "Quake Crusher", "Dark Liberation", "Black Hole: Kurouzu"],
  "Trafalgar D. Water Law":["ROOM: Tact", "Injection Shot", "Gamma Knife", "Puncture Wille"],
  "Eustass Kid":    ["Punk Gibson", "Punk Corna Dio", "Assign", "Damned Punk"],
  "Yamato":         ["Thunder Bagua", "Narikabura Arrow", "Glacial Fang", "White Serpent Blow"],
  "Dracule Mihawk": ["Yoru Crescent", "Black Blade Sever", "Emerald Flying Slash", "World's Strongest Slash"],
  "Crocodile":      ["Desert Spada", "Sables", "Ground Death", "Desert la Spada"],
  "Donquixote Doflamingo":["Overheat", "Bullet String", "God Thread", "Birdcage Collapse"],
  "Boa Hancock":    ["Perfume Femur", "Pistol Kiss", "Slave Arrow", "Mero Mero Mellow"],
  "Bartholomew Kuma":["Pad Cannon", "Tsuppari Pad Cannon", "Ursus Shock", "Paw-Paw Repel"],
  "Rob Lucci":      ["Finger Pistol", "Tempest Kick", "Six King Gun", "Hand Pistol"],
  "Enel":           ["Sango", "Vari 200 Million Volts", "El Thor", "Raigo"],
  "Akainu":         ["Hellhound", "Great Eruption", "Meteor Volcano", "Meigo"],
  "Aokiji":         ["Ice Saber", "Pheasant Beak", "Ice Ball", "Ice Age"],
  "Kizaru":         ["Lightspeed Kick", "Ama no Murakumo", "Yasakani Sacred Jewel", "Sacred Mirror Slash"],
  "Fujitora":       ["Raging Tiger", "Gravity Blade", "Ferocious Tiger", "Meteor Summon"],
  "Sengoku":        ["Golden Palm", "Buddha Impact", "Golden Shockwave", "Fleet Admiral Shockwave"],
  "Magellan":       ["Hydra", "Chloro Ball", "Venom Road", "Venom Demon: Hell's Judgment"],
  "Imu":            ["Shadow Arrow", "Abyssal Impale", "Mother Flame", "Empty Throne Erasure"],

  // JUJUTSU KAISEN
  "Yuji Itadori":   ["Divergent Fist", "Black Flash", "Soul Dismantle", "8x Black Flash Domain"],
  "Megumi Fushiguro":["Divine Dog Totality", "Nue Lightning", "Max Elephant", "Chimera Shadow Garden"],
  "Nobara Kugisaki":["Nail Volley", "Hairpin", "Resonance", "Black Flash Resonance"],
  "Satoru Gojo":    ["Blue-Infused Strike", "Cursed Technique Reversal: Red", "Hollow Purple", "Domain: Unlimited Void"],
  "Yuta Okkotsu":   ["Rika Slam", "Cursed Speech: Don't Move", "Pure Love Beam", "Domain: Authentic Mutual Love"],
  "Maki Zenin":     ["Playful Cloud", "Dragon-Bone Slash", "Air Jump Blitz", "Split Soul Katana"],
  "Kinji Hakari":   ["Shutter Doors", "Reserve Balls", "Jackpot Rush", "Domain: Idle Death Gamble"],
  "Kento Nanami":   ["Ratio Strike (7:3)", "Blunt Blade Sever", "Collapse", "Overtime Black Flash"],
  "Aoi Todo":       ["Boogie Woogie Clap", "Black Flash Kick", "Vibraslap Swap", "50x Boogie Woogie Blitz"],
  "Hajime Kashimo": ["Staff Lightning", "Sure-Hit Discharge", "Sonic Blast", "Mythical Beast Amber"],
  "Ryomen Sukuna":  ["Cleave", "Dismantle", "Fuga: Divine Flame", "Domain: Malevolent Shrine"],
  "Kenjaku":        ["Cursed Spirit Swarm", "Anti-Gravity System", "Maximum: Uzumaki", "Domain: Womb Profusion"],
  "Mahito":         ["Soul Multiplicity", "Polymorphic Soul Isomer", "Idle Transfiguration", "Domain: Self-Embodiment of Perfection"],
  "Jogo":           ["Ember Insects", "Disaster Flames", "Maximum: Meteor", "Domain: Coffin of the Iron Mountain"],
  "Choso":          ["Flowing Red Scale", "Supernova", "Piercing Blood", "Blood Meteorite"],
  "Toji Fushiguro": ["Playful Cloud", "Split Soul Katana", "Chain of a Thousand Miles", "Inverted Spear of Heaven"],
  "Mahoraga":       ["Sword of Extermination", "Wheel Spin Adaptation", "Adaptation Smash", "World-Adapting Cleave"],

  // BLEACH
  "Ichigo Kurosaki":["Zangetsu Slash", "Flash Step Cleave", "Getsuga Tensho", "Getsuga Jujisho / Mugetsu"],
  "Sosuke Aizen":   ["Kyoka Suigetsu", "Hado #90: Kurohitsugi", "Fragor", "Hado #99: Goryutenmetsu"],
  "Yhwach":         ["Reishi Broadsword", "Heilig Pfeil", "Sankt Altar", "The Almighty: Auswahlen"],
  "Yamamoto Genryusai":["Ryujin Jakka", "Ennetsu Jigoku", "Zanka no Tachi: East", "Zanka no Tachi: North"],
  "Kenpachi Zaraki":["Two-Handed Kendo", "Nozarashi Cleave", "Wild Reiatsu Crush", "Oni Bankai Rend"],
  "Byakuya Kuchiki":["Senbonzakura", "Senkei", "Gokei", "Hakuteiken"],
  "Rukia Kuchiki":  ["Some no Mai: Tsukishiro", "Tsugi no Mai: Hakuren", "San no Mai: Shirafune", "Hakka no Togame"],
  "Toshiro Hitsugaya":["Hyorinmaru", "Ryusenka", "Sennen Hyoro", "Hyoten Hyakkaso"],
  "Ulquiorra Cifer":["Bala", "Cero Oscuras", "Luz de la Luna", "Lanza del Relampago"],
  "Grimmjow Jaegerjaquez":["Garra de la Pantera", "Gran Rey Cero", "Pantera Barrage", "Desgarron"],

  // DEMON SLAYER
  "Tanjiro Kamado": ["Water Wheel", "Hinokami Kagura: Dance", "Dragon Sun Halo", "Sun Breathing: Thirteenth Form"],
  "Nezuko Kamado":  ["Demon Kick", "Exploding Blood", "Pyrokinesis Burst", "Awakened Blood Flame"],
  "Zenitsu Agatsuma":["Thunderclap and Flash", "Sixfold", "Godspeed", "Seventh Form: Flaming Thunder God"],
  "Inosuke Hashibira":["Fang Pierce", "Crazy Cutting", "Devour Rush", "Spatial Awareness Rend"],
  "Kyojuro Rengoku":["Unknowing Fire", "Rising Scorching Sun", "Flame Tiger", "Ninth Form: Rengoku"],
  "Tengen Uzui":    ["Roar", "Constant Resounding Slashes", "String Performance", "Musical Score Finisher"],
  "Gyomei Himejima":["Serpentinite Bipolar", "Upper Smash", "Volcanic Rock", "Stone Skin Flail Crush"],
  "Muzan Kibutsuji":["Biokinetic Whip", "Thigh Whip Cleave", "Black Blood Brambles", "Shockwave Screech"],
  "Kokushibo":      ["Dark Moon: Evening Palace", "Calamity: Tenman Crescent", "Moonbow", "Sixteenth Form: Moonbow"],
  "Akaza":          ["Compass Needle", "Air Type", "Disorder", "Destructive Death: Annihilation"],
  "Yoriichi Tsugikuni":["Transparent World Cut", "Solar Heat Haze", "Beneficent Radiance", "Original Sun Breathing: 13th Form"],

  // MY HERO ACADEMIA
  "Izuku Midoriya": ["Delaware Smash", "Blackwhip", "Fa Jin + Gearshift", "United States of World Smash"],
  "Katsuki Bakugo": ["AP Shot", "Stun Grenade", "Howitzer Impact", "Cluster Howitzer Impact"],
  "Shoto Todoroki": ["Heaven-Piercing Ice Wall", "Flashfreeze Heatwave", "Flashfire Fist", "Great Glacial Aegir"],
  "All Might":      ["Texas Smash", "Detroit Smash", "Carolina Smash", "United States of Smash"],
  "Tomura Shigaraki":["Decay Touch", "Air Cannon", "Radio Waves", "City-Wide Decay"],
  "All For One":    ["Air Cannon", "Rivet Stab", "Impact Recoil", "Ultimate Quirk Combination"],
  "Dabi":           ["Flashfire Jet Burn", "Hell Spider", "Prominence Burn", "Phosphor Blue Inferno"],

  // ONE-PUNCH MAN
  "Saitama":        ["Normal Punch", "Consecutive Normal Punches", "Serious Table Flip", "SERIOUS PUNCH"],
  "Garou":          ["Water Stream Rock Smashing", "Whirlwind Iron Cutting", "Nuclear Fission Fist", "Gamma Ray Burst"],
  "Boros":          ["Energy Blast", "Meteoric Kick", "Planet Buster Roar", "Collapsing Star Roaring Cannon"],
  "Tatsumaki":      ["Psychic Crush", "Meteor Drop", "Psychic Tornado", "City-Twisting Spear"],
  "Genos":          ["Machine Gun Blows", "Incinerate", "Spiral Incineration", "True Spiral Incineration Cannon"],

  // HUNTER X HUNTER
  "Gon Freecss":    ["Jajanken: Scissors", "Jajanken: Paper", "Jajanken: Rock", "Adult Vow: Final Jajanken"],
  "Killua Zoldyck": ["Rhythm Echo", "Lightning Palm", "Thunderbolt", "Godspeed: Whirlwind"],
  "Kurapika":       ["Chain Jail", "Dowsing Chain", "Judgment Chain", "Emperor Time"],
  "Hisoka Morow":   ["Card Throw", "Texture Surprise", "Bungee Gum Pull", "Bungee Gum Snap"],
  "Chrollo Lucilfer":["Bandit's Secret", "Indoor Fish", "Sun and Moon", "Order Stamp Explosion"],
  "Isaac Netero":   ["First Hand", "Third Hand", "Ninety-Ninth Hand", "Zero Hand"],
  "Meruem":         ["Tail Whip", "Nen Aura En", "Photon Flash", "Rage Blast Cannon"],

  // ATTACK ON TITAN
  "Eren Yeager":    ["ODM Blade Slash", "Hardened Titan Punch", "Warhammer Crystal Spike", "The Rumbling"],
  "Levi Ackerman":  ["Spinning Slash", "Ackerman Blitz", "Thunder Spear", "Beast-Slayer Cyclone"],
  "Mikasa Ackerman":["Dual Blade Slash", "Ackerman Rush", "ODM Hook Strike", "Thunder Spear Finisher"],

  // BLACK CLOVER
  "Asta":           ["Demon-Slayer Cleave", "Black Hurricane", "Black Divider", "Infinite Slash Equinox"],
  "Yuno Grinberryall":["Wind Blade Shower", "Spirit Storm", "Spirit of Zephyr", "Star Magic: Quartile Flagellum"],
  "Yami Sukehiro":  ["Dark Cloaked Avidya Slash", "Black Moon", "Death Thrust", "Dark Cloaked Dimension Slash"],
  "Julius Novachrono":["Chrono Stasis", "Time Acceleration", "Chrono Anastasis", "Chrono Stasis Grigora"],
  "Lucius Zogratis":["Soul Magic Touch", "Time Reversal", "Paladin Judgment", "Sacred Time Erasure"],

  // SOLO LEVELING & CHAINSAW MAN
  "Sung Jinwoo":    ["Vital Strike", "Mutilate", "Ruler's Authority", "Domain of the Shadow Monarch: ARISE"],
  "Denji":          ["Chainsaw Rip", "Leg Chainsaw Kick", "Chain Grapple", "Hero of Hell: Pochita Rampage"],
  "Makima":         ["Bang", "Control Chain", "Crushing Ritual", "Contract: Punishment Devil"]
};

// Explicit Form -> Base Character Overrides (handles alternate names like Deku, Tobi, Meguna, Buuhan, Sogeking)
const EXPLICIT_BASE = {
  "Crimson-Masked Saiyan": "Goku Black",
  "Super 17": "Android 17",
  "Buutenks": "Majin Buu",
  "Buucolo": "Majin Buu",
  "Buuhan": "Majin Buu",
  "Kid Buu": "Majin Buu",
  "Evil Buu": "Majin Buu",
  "Super Buu": "Majin Buu",
  "Baby Vegeta": "Baby",
  "Super Baby 1": "Baby",
  "Super Baby 2": "Baby",
  "Golden Great Ape Baby": "Baby",
  "Omega Shenron": "Syn Shenron",
  "Majuub": "Uub",
  "Tobi": "Obito Uchiha",
  "Deva Path Pain": "Pain",
  "Nagato": "Pain",
  "Edo Tensei Nagato": "Pain",
  "Borushiki": "Boruto Uzumaki",
  "Sogeking": "Usopp",
  "Hakuba": "Cavendish",
  "Kuzan (Blackbeard Pirates)": "Aokiji",
  "Yujo (Yuta in Gojo's Body)": "Yuta Okkotsu",
  "Ultimate Mechamaru": "Kokichi Muta",
  "Angel": "Hana Kurusu",
  "Meguna": "Ryomen Sukuna",
  "Ten Shadows Meguna": "Ryomen Sukuna",
  "Full Cowling 100% Deku": "Izuku Midoriya",
  "Dark Deku": "Izuku Midoriya",
  "Gearshift Deku": "Izuku Midoriya",
  "Hero of Hell Chainsaw Man": "Denji"
};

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

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

// Determines which unique Base Character a form belongs to
function resolveBaseCharacter(rawName, universe) {
  if (EXPLICIT_BASE[rawName]) return EXPLICIT_BASE[rawName];
  const n = rawName.toLowerCase();

  if (universe === "Dragon Ball") {
    if (n.includes("goku black")) return "Goku Black";
    if (n.includes("goku")) return "Son Goku";
    if (n.includes("vegeta")) return "Vegeta";
    if (n.includes("gohan")) return "Son Gohan";
    if (n.includes("gotenks")) return "Gotenks";
    if (n.includes("goten")) return "Son Goten";
    if (n.includes("trunks")) return "Trunks";
    if (n.includes("vegito")) return "Vegito";
    if (n.includes("gogeta")) return "Gogeta";
    if (n.includes("piccolo")) return "Piccolo";
    if (n.includes("broly")) return "Broly";
    if (n.includes("bardock")) return "Bardock";
    if (n.includes("lord slug")) return "Lord Slug";
    if (n.includes("frieza")) return "Frieza";
    if (n.includes("cooler")) return "Cooler";
    if (n.includes("zarbon")) return "Zarbon";
    if (n.includes("android 13")) return "Android 13";
    if (n.includes("android 21")) return "Android 21";
    if (n.includes("cell")) return "Cell";
    if (n.includes("janemba")) return "Janemba";
    if (n.includes("jiren")) return "Jiren";
    if (n.includes("toppo")) return "Toppo";
    if (n.includes("dyspo")) return "Dyspo";
    if (n.includes("hit")) return "Hit";
    if (n.includes("cabba")) return "Cabba";
    if (n.includes("caulifla")) return "Caulifla";
    if (n.includes("kale")) return "Kale";
    if (n.includes("kefla")) return "Kefla";
    if (n.includes("zamasu")) return "Zamasu";
    if (n.includes("moro")) return "Moro";
    if (n.includes("granolah")) return "Granolah";
    if (n.includes("gas")) return "Gas";
    if (n.includes("rilldo")) return "General Rilldo";
    if (n.includes("roshi")) return "Master Roshi";
    if (n.includes("hearts")) return "Hearts";
    if (n.endsWith(" fu") || n === "fu") return "Fu";
  } else if (universe === "Naruto & Boruto") {
    if (n.includes("naruto")) return "Naruto Uzumaki";
    if (n.includes("sasuke")) return "Sasuke Uchiha";
    if (n.includes("sakura")) return "Sakura Haruno";
    if (n.includes("kakashi")) return "Kakashi Hatake";
    if (n.includes("itachi")) return "Itachi Uchiha";
    if (n.includes("madara")) return "Madara Uchiha";
    if (n.includes("obito")) return "Obito Uchiha";
    if (n.includes("kisame")) return "Kisame Hoshigaki";
    if (n.includes("deidara")) return "Deidara";
    if (n.includes("sasori")) return "Sasori";
    if (n.includes("hidan")) return "Hidan";
    if (n.includes("kakuzu")) return "Kakuzu";
    if (n.includes("zetsu")) return "Zetsu";
    if (n.includes("orochimaru")) return "Orochimaru";
    if (n.includes("jiraiya")) return "Jiraiya";
    if (n.includes("tsunade")) return "Tsunade";
    if (n.includes("hashirama")) return "Hashirama Senju";
    if (n.includes("minato")) return "Minato Namikaze";
    if (n.includes("rock lee")) return "Rock Lee";
    if (n.includes("guy")) return "Might Guy";
    if (n.includes("choji")) return "Choji Akimichi";
    if (n.includes("gaara")) return "Gaara";
    if (n.includes("killer bee")) return "Killer Bee";
    if (n.includes("kimimaro")) return "Kimimaro";
    if (n.includes("kabuto")) return "Kabuto Yakushi";
    if (n.includes("danzo")) return "Danzo Shimura";
    if (n.includes("kaguya")) return "Kaguya Otsutsuki";
    if (n.includes("toneri")) return "Toneri Otsutsuki";
    if (n.includes("boruto")) return "Boruto Uzumaki";
    if (n.includes("himawari")) return "Himawari Uzumaki";
    if (n.includes("sarada")) return "Sarada Uchiha";
    if (n.includes("mitsuki")) return "Mitsuki";
    if (n.includes("kawaki")) return "Kawaki";
    if (n.includes("momoshiki")) return "Momoshiki Otsutsuki";
    if (n.includes("urashiki")) return "Urashiki Otsutsuki";
    if (n.includes("jigen")) return "Jigen";
    if (n.includes("kashin koji")) return "Kashin Koji";
    if (n.includes("boro")) return "Boro";
    if (n.includes("code")) return "Code";
  } else if (universe === "One Piece") {
    if (n.includes("luffy")) return "Monkey D. Luffy";
    if (n.includes("zoro")) return "Roronoa Zoro";
    if (n.includes("sanji")) return "Vinsmoke Sanji";
    if (n.includes("nami")) return "Nami";
    if (n.includes("usopp")) return "Usopp";
    if (n.includes("chopper")) return "Tony Tony Chopper";
    if (n.includes("robin")) return "Nico Robin";
    if (n.includes("franky")) return "Franky";
    if (n.includes("brook")) return "Brook";
    if (n.includes("sabo")) return "Sabo";
    if (n.includes("marco")) return "Marco";
    if (n.includes("kaido")) return "Kaido";
    if (n.includes("big mom") || n.includes("bigger mom")) return "Big Mom";
    if (n === "king" || n.endsWith(" king")) return "King";
    if (n.includes("queen")) return "Queen";
    if (n === "jack" || n.endsWith(" jack")) return "Jack";
    if (n.includes("blackbeard")) return "Blackbeard";
    if (n.includes("law")) return "Trafalgar D. Water Law";
    if (n.includes("kid")) return "Eustass Kid";
    if (n.includes("yamato")) return "Yamato";
    if (n.includes("inuarashi")) return "Inuarashi";
    if (n.includes("nekomamushi")) return "Nekomamushi";
    if (n.includes("carrot")) return "Carrot";
    if (n.includes("momonosuke")) return "Kozuki Momonosuke";
    if (n.includes("doflamingo")) return "Donquixote Doflamingo";
    if (n.includes("moria")) return "Gecko Moria";
    if (n.includes("lucci")) return "Rob Lucci";
    if (n.includes("kaku")) return "Kaku";
    if (n.includes("enel")) return "Enel";
    if (n.includes("sengoku")) return "Sengoku";
    if (n.includes("magellan")) return "Magellan";
    if (n.includes("bege")) return "Capone Bege";
    if (n.includes("bonney")) return "Jewelry Bonney";
    if (n.includes("saturn")) return "Saint Jaygarcia Saturn";
    if (n.includes("uta")) return "Uta";
  } else if (universe === "Jujutsu Kaisen") {
    if (n.includes("yuji")) return "Yuji Itadori";
    if (n.includes("megumi")) return "Megumi Fushiguro";
    if (n.includes("gojo")) return "Satoru Gojo";
    if (n.includes("yuta")) return "Yuta Okkotsu";
    if (n.includes("maki")) return "Maki Zenin";
    if (n.includes("panda")) return "Panda";
    if (n.includes("hakari")) return "Kinji Hakari";
    if (n.includes("nanami")) return "Kento Nanami";
    if (n.includes("todo")) return "Aoi Todo";
    if (n.includes("yuki")) return "Yuki Tsukumo";
    if (n.includes("kashimo")) return "Hajime Kashimo";
    if (n.includes("yorozu")) return "Yorozu";
    if (n.includes("sukuna")) return "Ryomen Sukuna";
    if (n.includes("mahito")) return "Mahito";
    if (n.includes("toji")) return "Toji Fushiguro";
    if (n.includes("naoya")) return "Naoya Zenin";
    if (n.includes("rika")) return "Rika Orimoto";
  } else if (universe === "Bleach") {
    if (n.includes("ichigo")) return "Ichigo Kurosaki";
    if (n.includes("aizen")) return "Sosuke Aizen";
    if (n.includes("yhwach")) return "Yhwach";
    if (n.includes("yamamoto")) return "Yamamoto Genryusai";
    if (n.includes("kenpachi")) return "Kenpachi Zaraki";
    if (n.includes("rukia")) return "Rukia Kuchiki";
    if (n.includes("toshiro")) return "Toshiro Hitsugaya";
    if (n.includes("ulquiorra")) return "Ulquiorra Cifer";
  } else if (universe === "Demon Slayer") {
    if (n.includes("tanjiro")) return "Tanjiro Kamado";
    if (n.includes("nezuko")) return "Nezuko Kamado";
    if (n.includes("muzan")) return "Muzan Kibutsuji";
  } else if (universe === "My Hero Academia") {
    if (n.includes("bakugo")) return "Katsuki Bakugo";
    if (n.includes("shoto")) return "Shoto Todoroki";
    if (n.includes("all might")) return "All Might";
    if (n.includes("shigaraki")) return "Tomura Shigaraki";
    if (n.includes("all for one")) return "All For One";
  } else if (universe === "One-Punch Man") {
    if (n.includes("saitama")) return "Saitama";
    if (n.includes("garou")) return "Garou";
    if (n.includes("boros")) return "Boros";
  } else if (universe === "Hunter x Hunter") {
    if (n.includes("gon")) return "Gon Freecss";
    if (n.includes("killua")) return "Killua Zoldyck";
    if (n.includes("meruem")) return "Meruem";
  } else if (universe === "Attack on Titan") {
    if (n.includes("eren")) return "Eren Yeager";
  } else if (universe === "Black Clover") {
    if (n.includes("asta")) return "Asta";
    if (n.includes("yuno")) return "Yuno Grinberryall";
  } else if (universe === "Solo Leveling") {
    if (n.includes("jinwoo")) return "Sung Jinwoo";
  }
  return rawName;
}

// Form-specific authentic move overrides (e.g., Gear 5 Reality Bend, UI Goku, Heian Sukuna, Baryon Naruto)
function getMovesForForm(baseName, formName, universe) {
  const fn = formName.toLowerCase();
  const base = CHARACTER_MOVES[baseName];

  if (baseName === "Son Goku") {
    if (fn.includes("ultra instinct")) return ["Autonomous Air Fist", "Unspoken Silver Impact", "Divine Kamehameha", "True Ultra Instinct Spirit Bomb"];
    if (fn.includes("super saiyan 4")) return ["Meteor Crash", "Dragon Fist", "10x Kamehameha", "Universal Spirit Bomb"];
    if (fn.includes("blue")) return ["God Ki Rush", "Kaioken x20 Smash", "God Kamehameha", "Universe 7 Spirit Bomb"];
    if (fn.includes("super saiyan 3")) return ["True Kamehameha Rush", "Super Dragon Fist", "Super Kamehameha", "Spirit Bomb"];
    if (fn.includes("great ape")) return ["Giant Ape Slam", "Mouth Energy Wave", "Oozaru Roar", "Great Ape Rampage"];
    return base;
  }
  if (baseName === "Vegeta" && fn.includes("ultra ego")) {
    return ["Hakai Fist", "Sphere of Destruction", "God Galick Gun", "Final Explosion"];
  }
  if (baseName === "Son Gohan" && fn.includes("beast")) {
    return ["Beast Counter Kick", "Crimson Aura Roar", "Masenko Burst", "Special Beam Cannon"];
  }
  if (baseName === "Monkey D. Luffy") {
    if (fn.includes("controlled")) return ["Dawn Whip", "White Star Gun", "Reality Bend: Rubber World", "Bajrang Gun"];
    if (fn.includes("gear fifth")) return ["Wild Toon Whip", "Giant Stomp", "Lightning Bolt Throw", "Drums of Liberation"];
    if (fn.includes("snakeman")) return ["Jet Culverin", "Python Ricochet", "Black Mamba", "King Cobra"];
    if (fn.includes("gear third")) return ["Giant Pistol", "Elephant Gun", "Elephant Gatling", "Grizzly Magnum"];
    if (fn.includes("gear second")) return ["Jet Pistol", "Jet Bazooka", "Jet Gatling", "Red Roc"];
    return base;
  }
  if (baseName === "Naruto Uzumaki") {
    if (fn.includes("baryon")) return ["Life-Drain Strike", "Nuclear Tail Whip", "Baryon Blitz", "Baryon Rasengan"];
    if (fn.includes("six paths") || fn.includes("asura")) return ["Truth-Seeking Rod", "Lava Rasenshuriken", "Tailed Beast Rasenshuriken", "Six Paths: Ultra-Big Ball Rasenshuriken"];
    return base;
  }
  if (baseName === "Ryomen Sukuna" && fn.includes("heian")) {
    return ["Four-Arm Cleave", "World-Cutting Slash", "Fuga: Divine Flame", "Domain: Malevolent Shrine"];
  }
  if (baseName === "Ichigo Kurosaki") {
    if (fn.includes("mugetsu")) return ["Final Zangetsu Cut", "Dark Reiatsu Slash", "Black Getsuga", "Mugetsu (Final Getsuga Tensho)"];
    if (fn.includes("vasto lorde")) return ["Hollow Rend", "Sonido Guillotine", "Gran Rey Cero", "Oblivion Cero"];
    if (fn.includes("horn") || fn.includes("true bankai")) return ["Twin Blade Dance", "Gran Rey Getsuga", "Cero Oscuras Getsuga", "Shatter Fate Getsuga"];
    return base;
  }
  if (baseName === "Tanjiro Kamado" && fn.includes("demon king")) {
    return ["Blood Tendril Whip", "Abyssal Claw", "Crimson Energy Blast", "Progenitor Shockwave"];
  }

  if (base) return base;

  const fallback = {
    "Dragon Ball":     [`${baseName} Rush`, `${baseName} Impact`, `${baseName} Ki Cannon`, `${baseName} Full Power Blast`],
    "Naruto & Boruto": [`${baseName} Taijutsu`, `${baseName} Chakra Burst`, `${baseName} Secret Jutsu`, `${baseName} Forbidden Art`],
    "One Piece":       [`${baseName} Haki Strike`, `${baseName} Heavy Cleave`, `${baseName} Signature Tech`, `${baseName} Conqueror Finisher`],
    "Jujutsu Kaisen":  [`${baseName} Cursed Blow`, `${baseName} Black Flash`, `${baseName} Cursed Technique`, `${baseName} Maximum Technique`],
    "Bleach":          [`${baseName} Reiatsu Cut`, `${baseName} Flash Cleave`, `${baseName} Spirit Wave`, `${baseName} True Release`],
    "Demon Slayer":    [`${baseName} Form I`, `${baseName} Sever`, `${baseName} Art`, `${baseName} Final Form`],
    "My Hero Academia":[`${baseName} Smash`, `${baseName} Quirk Burst`, `${baseName} Plus Ultra`, `${baseName} Final Detonation`],
    "One-Punch Man":   [`${baseName} Flurry`, `${baseName} Impact`, `${baseName} Energy Blast`, `${baseName} Ultimate Strike`],
    "Hunter x Hunter": [`${baseName} Nen Strike`, `${baseName} Ko Impact`, `${baseName} Hatsu`, `${baseName} Nen Vow Finisher`],
    "Attack on Titan": [`${baseName} ODM Slash`, `${baseName} Precision Cut`, `${baseName} Thunder Spear`, `${baseName} Tactical Blitz`],
    "Black Clover":    [`${baseName} Mana Cut`, `${baseName} Grimoire Strike`, `${baseName} Spell Surge`, `${baseName} Ultimate Magic`],
    "Solo Leveling":   [`${baseName} Dagger Cut`, `${baseName} Blitz`, `${baseName} Shadow Surge`, `${baseName} Monarch Strike`],
    "Chainsaw Man":    [`${baseName} Rend`, `${baseName} Devil Slash`, `${baseName} Contract Burst`, `${baseName} Devil Finisher`]
  };
  return fallback[universe] || fallback["Dragon Ball"];
}

function buildFormEntry(baseName, formName, universe, idx) {
  const n = formName.toLowerCase();

  let tier = 0;
  if (/(super saiyan|gear second|gear third|shikai|sage mode|curse mark|karma|diable|hybrid|leopard|dragon form|gorilla|partial|sixth gate|kaioken|first form|second form|third form|imperfect|semi-perfect|mangekyo|spirit dive|black asta|full cowling|monster garou|attack titan|awakened|prime|final form|golden|overtime)/.test(n)) tier = 1;
  if (/(super saiyan 2|super saiyan 3|super saiyan 4|super saiyan god|super saiyan blue|rose|gear fourth|bankai|hollow mask|kurama|rinnegan|susanoo|perfect cell|buuhan|kid buu|eight-tails|seventh gate|ifrit|asura|king of hell|flaming drum|meguna|15-finger|jackpot|mythical|segunda|zanka|devil union|godspeed|adult gon|dark deku|gearshift|meteori|post-rose|two blue vortex|limiters removed|monarch|hero of hell|founding titan|demonio|tot musica|venom demon|buddha form|kaguya|isshiki|momoshiki|jigen|madara|aizen|beerus|whis|vados|champa|toppo|hit|kefla|broly|moro|granolah|gas|omega shenron|super baby)/.test(n)) tier = 2;
  if (/(ultra instinct|ultra ego|beast|black frieza|gear fifth|nika|imu|rocks|heian|yujo|almighty|soul king|mugetsu|true bankai|horn of salvation|baryon|three-eyed|eighth gate|jiren|full power jiren|infinite zamasu|angel moro|limit breaker|dark king fu|demon king tanjiro|yoriichi|serious saitama|cosmic fear|true devil union|lucius|takaba|mahoraga)/.test(n)) tier = 3;

  const realityBend = /(gear fifth.*controlled|reality bend|distorted future nika|takaba)/.test(n);
  const uncontrolled = /(uncontrolled|great ape|wrathful|berserker|legendary super saiyan|one-tailed|four-tailed|six-tailed|borushiki|monster point|hakuba|vasto lorde|demon king tanjiro|hero of hell|attack titan|kid buu|cell max|hirudegarn|bio-broly)/.test(n);
  const partialControl = !uncontrolled && /(ultra instinct sign|ultra ego|drunken|rage|garou|beast|karma|hollow mask|curse mark)/.test(n);
  const futureSight = /(ultra instinct|shanks|katakuri|almighty|yhwach|aizen|gojo|julius|lucius|yoriichi|mihawk|controlled.*reality)/.test(n) ? (tier >= 3 ? 8 : 5) : 0;
  const rageScale = /(ultra ego|broly|kaido|jiren|beast|garou|kale|true ultra instinct|akaza|kenpachi)/.test(n);
  const hpBurn = /(baryon|eighth gate|mythical beast amber|kaioken)/.test(n) ? 0.035 : 0;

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
  } else if (/(goku|vegeta|gohan|broly|jiren|saitama|garou|boros|all might|kaido|garp|whitebeard|meruem|netero|might guy|rock lee|gyomei|toppo|cell|buu|beerus|frieza|luffy)/.test(n)) {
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

  const weakMap = {
    "One Piece": "sea_prism", "Jujutsu Kaisen": "soul_cut", "Dragon Ball": "exhaust",
    "Naruto & Boruto": "taijutsu", "Bleach": "heavy_cc", "Demon Slayer": "solar",
    "My Hero Academia": "exhaust", "One-Punch Man": "exhaust", "Hunter x Hunter": "heavy_cc",
    "Attack on Titan": "soul_cut", "Black Clover": "taijutsu", "Solo Leveling": "solar", "Chainsaw Man": "solar"
  };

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

  const giant = /(great ape|giant|dragon form|flaming drum|bigger mom|brachiosaurus|mammoth|big father|anilaza|hirudegarn|founding titan|attack titan|eight-headed|cell max|mahoraga|ultimate mechamaru|general franky)/.test(n);
  const scale = giant ? 1.24 : tier === 3 ? 1.07 : tier === 2 ? 1.03 : 1.0;
  const hp = Math.round(104 + tier * 15 + (giant ? 14 : 0) + (idx % 7));
  const speed = Number((0.152 + tier * 0.019 + (classId === "assassin" ? 0.015 : 0) - (giant ? 0.02 : 0)).toFixed(3));
  const jump = Number((0.44 + tier * 0.032).toFixed(2));
  const dmg = Number((1.02 + tier * 0.30).toFixed(2));
  const def = Number((1.0 + tier * 0.09 + (giant ? 0.08 : 0)).toFixed(2));
  const crit = Number((0.14 + tier * 0.07 + (classId === "assassin" ? 0.05 : 0)).toFixed(2));
  const drain = tier === 3 ? 0.14 : tier === 2 ? 0.06 : 0;

  const moves = getMovesForForm(baseName, formName, universe);

  return {
    meta: { classId, hat, weaponStyle, weakTo: weakMap[universe] || "heavy_cc", tier },
    form: {
      id: slugify(formName) + "_" + (idx + 1),
      name: formName,
      tier,
      type: uncontrolled ? "berserk" : tier >= 3 ? "awakened" : "heroic",
      control: uncontrolled ? "uncontrolled" : partialControl ? "partial" : "full",
      color, aura, scale,
      stats: { hp, speed, jump, dmg, def, crit },
      drain, hpBurn,
      berserkRate: uncontrolled ? 0.38 : partialControl ? 0.10 : 0,
      realityBend,
      rageScale,
      futureSight,
      normal:   { name: moves[0], dmg: Math.round(9 * dmg),  range: 2.9 + tier * 0.25, tag: classId === "swordsman" ? "soul_cut" : "taijutsu" },
      heavy:    { name: moves[1], dmg: Math.round(18 * dmg), range: 3.3 + tier * 0.3,  tag: "heavy_cc", guardBreak: true },
      special:  { name: moves[2], dmg: Math.round(17 * dmg), cost: 25, type: realityBend ? "aoe" : "projectile", tag: "solar" },
      ultimate: { name: moves[3], dmg: Math.round(35 * dmg), cost: 100, type: "domain", domain: domainMap[universe] || "void", tag: "soul_cut" }
    }
  };
}

// --- Compile All 751 Forms Grouped Cleanly Into Unique Base Characters ---
export const FIGHTERS = {};
export const ALL_CHARACTER_LIST = [];
const FORM_LOOKUP = new Map(); // exact form name (lowercase) -> { id, formIndex }

RAW_CATALOG.forEach((rawName, idx) => {
  const universe = getUniverseByIndex(idx);
  const baseName = resolveBaseCharacter(rawName, universe);
  const charId = slugify(`${baseName}_${universe.split(" ")[0]}`);
  const { meta, form } = buildFormEntry(baseName, rawName, universe, idx);

  let char = FIGHTERS[charId];
  if (!char) {
    char = {
      id: charId,
      num: ALL_CHARACTER_LIST.length + 1,
      name: baseName.toUpperCase(),
      displayName: baseName,
      anime: universe,
      tier: meta.tier,
      classId: meta.classId,
      hat: meta.hat,
      weaponStyle: meta.weaponStyle,
      weakTo: meta.weakTo,
      forms: []
    };
    FIGHTERS[charId] = char;
    ALL_CHARACTER_LIST.push(char);
  }

  const formIndex = char.forms.length;
  char.forms.push(form);
  char.tier = Math.max(char.tier, meta.tier);
  FORM_LOOKUP.set(rawName.toLowerCase(), { id: charId, formIndex });
});

// Exact lookup: returns { id, formIndex } for either a base character OR any specific form name
export function findFighterAndForm(queryName) {
  const q = String(queryName || "").trim().toLowerCase();
  if (FORM_LOOKUP.has(q)) return FORM_LOOKUP.get(q);
  const byBase = ALL_CHARACTER_LIST.find((c) => c.displayName.toLowerCase() === q);
  if (byBase) return { id: byBase.id, formIndex: 0 };
  const partial = ALL_CHARACTER_LIST.find((c) => c.displayName.toLowerCase().includes(q));
  if (partial) return { id: partial.id, formIndex: 0 };
  return { id: ALL_CHARACTER_LIST[0].id, formIndex: 0 };
}

export function findFighterId(queryName) {
  return findFighterAndForm(queryName).id;
}

// Backward-compatible short aliases so older saves or cached references never break
FIGHTERS.luffy = FIGHTERS[findFighterId("Monkey D. Luffy")];
FIGHTERS.gojo = FIGHTERS[findFighterId("Satoru Gojo")];
FIGHTERS.goku = FIGHTERS[findFighterId("Son Goku")];
FIGHTERS.imu = FIGHTERS[findFighterId("Imu")];
FIGHTERS.sukuna = FIGHTERS[findFighterId("Ryomen Sukuna")];

// --- 14 Storyline-Exclusive Legendary Weapons ---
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

// --- 14 Open-City Storyline Missions ---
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
