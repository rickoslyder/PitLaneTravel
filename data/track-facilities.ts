/**
 * © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
 * Retrieved December 15, 2026 via api.openstreetmap.org/api/0.6/map.json
 * and relation/{id}/full.json. IDs below use w for way and n for node.
 * For each slug use the track-maps.ts relation, excluding pit and alternate
 * ways. Center its lat/lon bounds at (960,540). With c = cos(mid-latitude)
 * and s = min(1744/(longitude span * c), 904/latitude span), project
 * x = 960 + longitude offset * c * s, y = 540 - latitude offset * s.
 * Round node positions or projected way bounds centers to SVG units.
 * Albert Park pit lane endpoints are from way 28119448.
 * Pit building 4 uses the building's addr:unit, not the tenant's name.
 */
export type Layer =
  | "Grandstands"
  | "Entrances"
  | "Paddock"
  | "Paddock parking"
  | "Big screens"
  | "Fan zones"
  | "Pit buildings"
  | "Pit lane"
export type Facility = [
  layer: Layer,
  label: string,
  x: number,
  y: number,
  osmId: string
]
export const trackFacilities: Partial<Record<string, Facility[]>> = {
  "albert-park-circuit": [
    ["Pit buildings", "Pit building 4", 950, 800, "w321789092"],
    ["Pit lane", "Pit lane entry", 1106, 907, "n9652574530"],
    ["Pit lane", "Pit lane exit", 837, 713, "n9123374389"]
  ],
  "autodromo-enzo-e-dino-ferrari": [
    ["Grandstands", "Tribuna A", 1018, 188, "w59374219"],
    ["Grandstands", "Tribuna F", 847, 497, "w223193631"],
    ["Grandstands", "Tribuna I", 1366, 228, "w520825031"],
    ["Entrances", "Ingresso Collina Rivazza", 1644, 265, "n5167238795"]
  ],
  "autodromo-hermanos-rodriguez": [
    ["Paddock", "Paddock building", 629, 157, "w377679570"]
  ],
  "autodromo-internazionale-del-mugello": [
    ["Grandstands", "Tribuna Poggiosecco", 1292, 359, "w356096266"],
    ["Grandstands", "Tribuna Ducati", 925, 362, "w612380793"],
    ["Paddock parking", "Paddock parking", 997, 558, "w612264997"],
    ["Entrances", "Ingresso Arrabbiata", 530, 902, "n5796845521"]
  ],
  "autodromo-jose-carlos-pace": [
    ["Grandstands", "Grandstand M", 743, 886, "w138420844"],
    ["Entrances", "Portão T/L", 686, 196, "n2023120971"],
    ["Entrances", "Portão 7", 650, 731, "n2023126754"],
    ["Entrances", "Portão E/H/N", 1152, 1031, "n11721798828"]
  ],
  "autodromo-nazionale-monza": [
    ["Grandstands", "Tribuna Centrale", 698, 661, "w193647796"],
    ["Grandstands", "Tribuna Parabolica", 801, 986, "w179794158"],
    ["Grandstands", "Tribuna Ascari Due", 834, 520, "w194457674"],
    ["Entrances", "Porta di Santa Maria alle Selve", 662, 489, "n2414663576"],
    ["Entrances", "Porta di Biassono", 636, 164, "n2800563160"]
  ],
  "bahrain-international-circuit": [
    ["Grandstands", "Batelco", 764, 453, "w187123414"],
    ["Grandstands", "University Grandstand 3", 902, 72, "w271535961"],
    ["Grandstands", "Victory Grandstand 1", 820, 960, "w271535964"],
    ["Grandstands", "First Turn Grandstand", 647, 160, "w271535967"]
  ],
  "brands-hatch": [
    ["Grandstands", "Desiré Wilson Grandstand", 919, 83, "w115380227"],
    ["Grandstands", "Hailwoods Hill Grandstand", 1157, 228, "w842276416"],
    ["Paddock parking", "GP paddock parking", 741, 254, "w115483816"]
  ],
  "bugatti-circuit": [
    ["Grandstands", "Tribune 19 - Lagache", 637, 741, "w225920119"],
    [
      "Grandstands",
      "Tribune 13 - Singher - Club des pilotes",
      650,
      503,
      "w225920168"
    ],
    ["Grandstands", "Tribune 9 - Goodyear", 819, 228, "w225920246"],
    ["Grandstands", "Tribune 23", 653, 1030, "w482284826"]
  ],
  "circuit-de-barcelona-catalunya": [
    ["Grandstands", "Main grandstand", 1197, 498, "w33742643"],
    ["Grandstands", "Tribuna B", 993, 242, "w33744188"],
    ["Grandstands", "Tribuna F", 923, 932, "w151594584"],
    ["Grandstands", "Tribuna N", 817, 458, "w152015333"],
    ["Grandstands", "Tribuna L", 682, 936, "w235224640"],
    ["Grandstands", "Tribuna H", 1302, 121, "w725695175"],
    ["Entrances", "Porta 4", 1099, 802, "n2869391722"],
    ["Entrances", "Porta 3", 1311, 458, "n12887031796"],
    ["Paddock parking", "Paddock parking", 1075, 460, "w1427285407"]
  ],
  "circuit-de-la-sarthe": [
    ["Grandstands", "Tribune 23", 731, 354, "w482284826"],
    ["Grandstands", "Tribune T1 - Tertre Rouge", 855, 109, "w1024899982"]
  ],
  "circuit-de-spa-francorchamps": [
    ["Grandstands", "Tribune F1", 856, 227, "w174882363"],
    ["Grandstands", "Tribune Raidillon", 1092, 337, "w1134053908"],
    ["Entrances", "Entrance Combes", 1236, 911, "n910505532"],
    ["Paddock parking", "Orange paddock parking", 993, 421, "w1235842820"]
  ],
  "circuit-of-the-americas": [
    ["Grandstands", "Turn 15 Grandstands", 638, 455, "w460658892"],
    ["Grandstands", "Grandstand", 805, 240, "w460683347"],
    ["Paddock parking", "The Paddock parking", 419, 688, "w847737828"]
  ],
  "circuit-zandvoort": [
    ["Grandstands", "Hoofdtribune", 555, 425, "w52473180"],
    ["Paddock parking", "Paddock parking", 683, 349, "w23285847"]
  ],
  "circuito-del-jarama": [
    ["Grandstands", "Tribuna Cubierta", 996, 658, "w1275239176"],
    ["Grandstands", "Grandstand", 1230, 526, "w1329416401"]
  ],
  hungaroring: [
    ["Grandstands", "Hungaroring grandstand", 828, 849, "w230979479"],
    ["Entrances", "Gate 8", 520, 652, "n2992190171"],
    ["Entrances", "Gate 2", 1283, 232, "n2992190176"],
    ["Entrances", "Gate 3", 1479, 624, "n11103973486"],
    ["Entrances", "Gate 7", 687, 905, "n2992190177"]
  ],
  "indianapolis-motor-speedway": [
    ["Grandstands", "A Stand", 730, 775, "w383851500"],
    ["Grandstands", "Northeast Vista", 1126, 111, "w588833518"],
    ["Grandstands", "Stand H", 722, 334, "w588833536"],
    ["Grandstands", "North Vista", 935, 77, "w588857217"],
    ["Grandstands", "Southeast Vista", 1146, 950, "w588869580"],
    ["Entrances", "IMS Gate 6", 710, 638, "n3241391056"],
    ["Entrances", "Gate 1", 727, 980, "n5623748305"]
  ],
  "indianapolis-motor-speedway-road-course": [
    ["Grandstands", "A Stand", 733, 766, "w383851500"],
    ["Grandstands", "Stand H", 725, 300, "w588833536"],
    ["Grandstands", "Southeast Vista", 1172, 951, "w588869580"],
    ["Entrances", "IMS Gate 6", 713, 621, "n3241391056"],
    ["Entrances", "Gate 1", 730, 982, "n5623748305"]
  ],
  "lusail-international-circuit": [
    ["Grandstands", "Grandstand", 719, 693, "w152483596"]
  ],
  "marina-bay-street-circuit": [
    ["Pit buildings", "F1 pit building", 1614, 472, "w49890775"]
  ],
  "misano-world-circuit-marco-simoncelli": [
    ["Grandstands", "Grandstand", 1593, 228, "w230407162"],
    ["Grandstands", "Grandstand", 725, 491, "w624264818"],
    ["Grandstands", "Grandstand", 876, 863, "w987663793"]
  ],
  "nashville-superspeedway": [
    ["Grandstands", "Grandstand", 660, 511, "w1138391525"]
  ],
  "petronas-sepang-international-circuit": [
    ["Grandstands", "F Grandstand", 1505, 492, "w107364038"],
    ["Grandstands", "K1 Grandstand", 358, 538, "w107364100"],
    ["Grandstands", "Main Grandstand", 1023, 618, "w144247993"],
    ["Entrances", "Gate B", 410, 750, "n10127547945"],
    ["Paddock", "Paddock and pit building", 871, 534, "w144362327"]
  ],
  "shanghai-international-circuit": [
    ["Grandstands", "Section A", 908, 849, "w107371135"],
    ["Grandstands", "Section B2", 511, 974, "w156341848"],
    ["Grandstands", "Section H", 1430, 871, "w1372223261"]
  ],
  "silverstone-circuit": [
    ["Grandstands", "Copse A", 1152, 63, "w227342440"],
    ["Grandstands", "Becketts", 1263, 511, "w227342446"],
    ["Grandstands", "Village B", 1086, 426, "w227342447"],
    ["Grandstands", "Luffield", 769, 214, "w227342456"],
    ["Grandstands", "Wellington", 990, 260, "w804928143"],
    ["Paddock parking", "Paddock parking", 819, 658, "w227335419"],
    ["Entrances", "Gate 10", 991, 987, "n3641186220"],
    ["Entrances", "Gate 19", 789, 397, "n3651159112"],
    ["Entrances", "Gate 15", 706, 882, "n3651181712"]
  ],
  "suzuka-international-racing-course": [
    ["Grandstands", "Q2", 1186, 282, "w183393101"],
    ["Grandstands", "N", 101, 201, "w183953758"],
    ["Grandstands", "G", 809, 431, "w184102012"],
    ["Grandstands", "C", 1633, 954, "w184143133"],
    ["Grandstands", "O", 570, 464, "w184415310"],
    ["Paddock", "Paddock D", 1717, 791, "w469065002"],
    ["Pit buildings", "Pit building", 1493, 540, "w184422099"]
  ],
  "world-wide-technology-raceway-gateway": [
    ["Grandstands", "Grandstand", 841, 730, "w180008395"],
    ["Grandstands", "Grandstand", 1103, 998, "w180008396"]
  ],
  "yas-marina-circuit": [
    ["Grandstands", "Marina Grandstand", 894, 876, "w133907079"],
    ["Grandstands", "South Grandstand", 1101, 1002, "w133907081"],
    ["Grandstands", "West Grandstand", 746, 660, "w133907352"],
    ["Grandstands", "North Grandstand", 947, 93, "w168411369"],
    ["Grandstands", "Main Grandstand", 967, 577, "w188731381"]
  ]
}

// These drawings and all their markers fit in the central 1200 SVG units.
// Crop only the empty side margins on phones, scaling art and pins together.
export const narrowTracks = new Set([
  "albert-park-circuit",
  "autodromo-internazionale-del-mugello",
  "autodromo-jose-carlos-pace",
  "autodromo-nazionale-monza",
  "bahrain-international-circuit",
  "brands-hatch",
  "circuit-de-barcelona-catalunya",
  "circuit-de-spa-francorchamps",
  "circuit-zandvoort",
  "circuito-del-jarama",
  "hungaroring",
  "indianapolis-motor-speedway",
  "indianapolis-motor-speedway-road-course",
  "lusail-international-circuit",
  "shanghai-international-circuit",
  "silverstone-circuit",
  "yas-marina-circuit",
  "bugatti-circuit",
  "circuit-de-la-sarthe",
  "nashville-superspeedway",
  "world-wide-technology-raceway-gateway"
])
