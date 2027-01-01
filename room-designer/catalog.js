/* Saguaro Millwork product data.
   CODES: every cabinet code in the Saguaro cabinet catalog, by page number.
   DOORS, STAINS, PAINTS: all 110 doors (name, style, construction, frame width, number shown to clients) and the standard
   finishes used on saguaroz.com/door-configurator. Colors are screen approximations. */
var RB = globalThis.RB || (globalThis.RB = {});
RB.CODES = {
  4: "B9 B12 B15 B18 B21 B24 B27 B30 B33 B36 B39 B42 B45 B48",
  5: "B9FH B12FH B15FH B18FH B21FH B24FH B27FH B30FH B33FH B36FH B39FH B42FH BWP15 BWP18 BWP21",
  6: "3DB12 3DB15 3DB18 3DB21 3DB24 3DB27 3DB30 3DB33 3DB36 4DB12 4DB15 4DB18 4DB21 4DB24 4DB27 4DB30 4DB33 4DB36",
  7: "2DB18 2DB21 2DB24 2DB27 2DB30 2DB33 2DB36 5DB12 5DB15 5DB18 5DB21 5DB24 RTB30 RTB36 RTB48",
  8: "BM24 BM27 BM30 BWPD15 BWPD18 BWPD21 BWPD24 BSP9 BSP12 BTD9 BTD12 BUP9 BUP12 BKB12",
  9: "SB27 SB30 SB33 SB36 SB39 SB42 FSB30 FSB33 FSB36 FSB39 CB30 CB33 CB36 CB39",
  10: "SB18 SB21 SB24 SB36-2F SB39-2F SB42-2F SB45-2F SB48-2F SBD30 SBD33 SBD36 SBD39 SBI27 SBI30 SBI33 SBI36",
  11: "LS33 LS36 BB36 BB39 BB42 BB45 BB48",
  12: "DLS36 DSB36 DSB42 BB36FH BB39FH BB42FH BB45FH BB48FH",
  13: "1DB18 1DB24 1DB30 1DB36 6DB18 6DB24 6DB30 6DB36 BSD6 BSD9 B24-2D B24FH-2D",
  14: "BOE9 BOE12 BAE24 3DC36 3DC39",
  15: "W930 W1230 W1530 W1830 W2130 W2430 W936 W1236 W1536 W1836 W2136 W2436 W942 W1242 W1542 W1842 W2142 W2442 W2730 W3030 W3330 W3630 W3930 W4230 W2736 W3036 W3336 W3636 W3936 W4236 W2742 W3042 W3342 W3642 W3942 W4242",
  16: "W3012 W3312 W3612 W3015 W3315 W3615 W3018 W3318 W3618 W3024 W3324 W3624 W3312-24 W3612-24 W3912-24 W3315-24 W3615-24 W3915-24 W3318-24 W3618-24 W3918-24 W3324-24 W3624-24 W3924-24",
  17: "WDC2430 WDC2436 WDC2442 WBC2730 WBC3030 WBC3630 WBC2736 WBC3036 WBC3636 WBC2742 WBC3042 WBC3642 WOS1230 WOS1830 WOS2430 WOS1236 WOS1836 WOS2436 WOS1242 WOS1842 WOS2442",
  18: "WL2415 WL3015 WL3615 WL2418 WL3018 WL3618 WL2421 WL3021 WL3621 WL2424 WL3024 WL3624 WBL2424 WBL3024 WBL3624 WBL2430 WBL3030 WBL3630 WBL2436 WBL3036 WBL3636",
  19: "WS1248 WS1548 WS1848 WS2148 WS2448 WS1254 WS1554 WS1854 WS2154 WS2454 WS1260 WS1560 WS1860 WS2160 WS2460 WS2748 WS3048 WS3348 WS3648 WS2754 WS3054 WS3354 WS3654 WS2760 WS3060 WS3360 WS3660",
  20: "WC1848-1D WC2448-1D WC3048-1D WC1854-1D WC2454-1D WC3054-1D WC1860-1D WC2460-1D WC3060-1D WC1848-2D WC2448-2D WC3048-2D WC1854-2D WC2454-2D WC3054-2D WC1860-2D WC2460-2D WC3060-2D WC1848-3D WC2448-3D WC3048-3D WC1854-3D WC2454-3D WC3054-3D WC1860-3D WC2460-3D WC3060-3D",
  21: "WM2730 WM3030 WM2736 WM3036 WM2742 WM3042 WER2430 WER2436 WER2442 WSP930 WSP1230 WSP936 WSP1236 WSP942 WSP1242",
  22: "AG15 AG18 AG21 AG24 AG27 AG30 AG33 AG36 AGL24 AGL30 AGL36 AGC24",
  23: "WWX3018 WWX3618 WWL3018 WWL3618 WWC306 WWC366 WWC426",
  24: "WDC2730 WDC2736 WDC2742 WSD2448 WSD2454 WSD2460 WSE2448 WSE2454 WSE2460",
  25: "WOE930 WOE1230 WOE936 WOE1236 WOE942 WOE1242 WAE1230 WAE1236 WAE1242 WSB3048 WSB3054 WSB3060 W2430-2D W2436-2D W2442-2D",
  26: "T1584 T1884 T2484 T1590 T1890 T2490 T1596 T1896 T2496 T2784 T3084 T3684 T2790 T3090 T3690 T2796 T3096 T3696",
  27: "OC3084 OC3384 OC3090 OC3390 OC3096 OC3396 DOC3084 DOC3384 DOC3090 DOC3390 DOC3096 DOC3396",
  28: "T1884-1D T2484-1D T3084-1D T1890-1D T2490-1D T3090-1D T1896-1D T2496-1D T3096-1D T1884-2D T2484-2D T3084-2D T1890-2D T2490-2D T3090-2D T1896-2D T2496-2D T3096-2D T1884-3D T2484-3D T3084-3D T1890-3D T2490-3D T3090-3D T1896-3D T2496-3D T3096-3D",
  29: "T1884FH T2484FH T3084FH T1890FH T2490FH T3090FH T1896FH T2496FH T3096FH TB1584 TB1884 TB2484 TB1590 TB1890 TB2490 TB1596 TB1896 TB2496 T1884BL T2484BL T3084BL T1890BL T2490BL T3090BL T1896BL T2496BL T3096BL",
  30: "TM2784 TM3084 TM2790 TM3090 TM2796 TM3096 TM2784-3D TM3084-3D TM2790-3D TM3090-3D TM2796-3D TM3096-3D OC3084-3D OC3384-3D OC3090-3D OC3390-3D OC3096-3D OC3396-3D",
  31: "T1584-3T T1884-3T T2484-3T T3084-3T T3684-3T T1590-3T T1890-3T T2490-3T T3090-3T T3690-3T T1596-3T T1896-3T T2496-3T T3096-3T T3696-3T THD3084 THD3684 THD4284 THD3090 THD3690 THD4290 THD3096 THD3696 THD4296",
  32: "VSB24 VSB27 VSB30 VSB33 VSB36 VDB12 VDB15 VDB18 VDB21 VDB24 VB12 VB15 VB18 VB21 VB24",
  33: "VB12FH VB15FH VB18FH VB21FH VB24FH VB27FH VB30FH VB36FH V2DB18 V2DB24 V2DB30 V2DB36 VSBD27 VSBD30 VSBD33 VSBD36 VH18 VHD18",
  34: "FVB24 FVB27 FVB30 FVB33 FVB36 FVSB24 FVSB27 FVSB30 FVSB33 FVSB36 FV2D18 FV2D24 FV2D30 FV2D36 FV3D12 FV3D15 FV3D18 FV3D24",
  35: "VC30-1 VC36-1 VC42-1 VSB18-1D VSB21-1D VSB24-1D VSB36-2F VSB42-2F VSB48-2F VSBI24 VSBI30 VSBI36",
  36: "VFS30 VFS36 VFS48 VFS60 VFS72 VCT1248 VCT1548 VCT1848 VB27 VB30 VB33 VB36",
  37: "FVB12 FVB15 FVB18 FVB21 FVD24 FVD27 FVD30 FVD36 FVO24 FVO30 FVO36",
  38: "VC48-1 VC54-1 VC60-1 VC54-2 VC60-2 VC72-2 VC72-D VC78-D VC84-D VT1284 VT1584 VT1884 VT2484",
  39: "DB12 DB15 DB18 DB21 DB24 DFD18 DFD21 DFD36 D3DB12 D3DB15 D3DB18 D3DB21 D3DB24 KD24 KD27 KD30 KD33 KD36 DB12FH DB15FH DB18FH DB21FH DB24FH",
  40: "HT30 HT36 HT42 HT48 HB30 HB36 HB42 HB48 HC30 HC36 HC42 HC48",
  41: "BEP WEP30 WEP36 WEP42 TEP96 REP96 DWP IBP48 IBP96 F330 F342 F3B F396 F696",
  42: "CRS35 CRR22 CRC32 FST4-B FST4-MT CRT40 CRT35 CRT26 CRT19",
  43: "ABT ABT-M ABT-C LED24 LTR15-B LTR15-MT LTR20-B LTR20-MT LTR25-B LTR25-MT",
  44: "TKS96 SCR125 SCR75 FLS75 BAT150 BAT75 OSC1 OSC75 OSC22 BSH75 QTR75 QTR50",
  45: "MAN DTP PNL15 COL-L COL-U COL-O VAL-S VAL-A",
  46: "ROT1 ROT2 CD PD TD SP PP BLP FI GD LED HDL TU FS24 FS36 FS48 FS60 FS72",
  47: "MW MH MD FL FR FB PE NT NC XS ND GP MU H170 VG HG DOOR DF DBX SHF SKN PLY TUK"
};
/* New standard sizes that are not in the printed catalog yet (Chris, 2026-12-27). They belong with page 16: short wall
   cabinets every 3" from 12 to 36" wide, 12" deep, and the same cabinets 18" deep, written like the 24" deep ones
   (W3618-24, W3618-18). Plain-language list: catalog/catalog-changes.md in the project files. */
RB.NEW = [12, 15, 18, 24].flatMap(h => ['', '-18'].flatMap(d => [12, 15, 18, 21, 24, 27, 30, 33, 36].filter(w => d || w < 30).map(w => 'W' + w + h + d)));
RB.CODES[16] += ' ' + RB.NEW.join(' ');
// single lift-up doors (page 18) also come 18" deep; the bi-fold ones do not
RB.NEWL = [15, 18, 21, 24].flatMap(h => [24, 30, 36].map(w => 'WL' + w + h + '-18'));
RB.CODES[18] += ' ' + RB.NEWL.join(' ');
// 48" wide tall cabinets (Chris, 2026-12-31): two doors over two, and one pair of full-height doors
RB.CODES[26] += ' T4884 T4890 T4896'; RB.CODES[29] += ' T4884FH T4890FH T4896FH';
// page titles, and names for the pieces that are not cabinets
/* Two drawers over one file drawer, for offices. Chris approved the cabinet on 2026-12-30; the code and widths are suggested, the same widths as DFD. */
RB.CODES[39] += ' D2DF18 D2DF21 D2DF36';
RB.PAGES = { 4: 'Base with drawer', 5: 'Base with full-height doors', 6: 'Drawer bases', 7: 'More drawer bases', 8: 'Microwave and pullout bases', 9: 'Sink bases', 10: 'More sink bases', 11: 'Corner bases', 12: 'More corner bases', 13: 'Specialty drawers and extra sizes', 14: 'Base ends and corner drawers', 15: 'Wall, 30" to 42" high', 16: 'Over range and refrigerator', 17: 'Wall corner and open shelf', 18: 'Lift-up doors', 19: 'Stacked wall, 48" to 60" high', 20: 'Counter cabinets with drawers', 21: 'Microwave, easy-reach and spice', 22: 'Appliance garages', 23: 'Wine cabinets', 24: 'More corner cabinets', 25: 'Wall ends and extra sizes', 26: 'Pantry and utility', 27: 'Oven cabinets', 28: 'Pantry with drawers', 29: 'Full-height, broom and base-line pantry', 30: 'Microwave and oven with drawers', 31: 'Three-tier and hidden pantry', 32: 'Vanity sink and drawer bases', 33: 'More vanity cabinets', 34: 'Floating vanities', 35: 'More vanity bases', 36: 'Furniture-style, towers and storage', 37: 'More floating vanities', 38: 'Vanity combinations', 39: 'Desk and home office', 40: 'Wood range hoods', 41: 'Panels and fillers', 42: 'Crown moulding', 43: 'Applied bottoms and light rail', 44: 'Scribe, corners and toe kick', 45: 'Columns, valances, mantels and tops', 46: 'Interiors and accessories', 47: 'Changes and loose parts' };
RB.ITEMS = { BEP: 'Base end panel', WEP30: 'Wall end panel, 30"', WEP36: 'Wall end panel, 36"', WEP42: 'Wall end panel, 42"', TEP96: 'Tall end panel', REP96: 'Refrigerator side panel', DWP: 'Dishwasher end panel', IBP48: 'Island back panel, 48"', IBP96: 'Island back panel, 96"', F330: 'Wall filler, 3" x 30"', F342: 'Wall filler, 3" x 42"', F3B: 'Base filler, 3"', F396: 'Tall filler, 3" x 96"', F696: 'Tall filler, 6" x 96"',
  ABT: 'Applied bottom, plain', 'ABT-M': 'Applied bottom, machined for a light channel', 'ABT-C': 'Applied bottom with light channel', LED24: 'LED strip and driver', 'LTR15-B': 'Light rail, 1-1/2", butt joint', 'LTR15-MT': 'Light rail, 1-1/2", mitered', 'LTR20-B': 'Light rail, 2", butt joint', 'LTR20-MT': 'Light rail, 2", mitered', 'LTR25-B': 'Light rail, 2-1/2", butt joint', 'LTR25-MT': 'Light rail, 2-1/2", mitered',
  TKS96: 'Toe kick skin', SCR125: 'Scribe, rounded, wide', SCR75: 'Scribe, rounded, narrow', FLS75: 'Scribe, square', BAT150: 'Batten, wide', BAT75: 'Batten, narrow', OSC1: 'Outside corner, 1"', OSC75: 'Outside corner, 3/4"', OSC22: 'Angled outside corner', BSH75: 'Base shoe', QTR75: 'Quarter round, 3/4"', QTR50: 'Quarter round, 1/2"',
  MAN: 'Mantel', DTP: 'Desk or bench top', PNL15: 'Thick end panel, 1-1/2"', 'COL-L': 'Column, two sides', 'COL-U': 'Column, three sides', 'COL-O': 'Column, four sides', 'VAL-S': 'Valance, straight', 'VAL-A': 'Valance, arched',
  ROT1: 'One roll-out tray', ROT2: 'Two roll-out trays', CD: 'Cutlery divider', PD: 'Peg or plate divider', TD: 'Vertical tray dividers', SP: 'Spice pullout', PP: 'Pantry pullout', BLP: 'Blind corner pullout', FI: 'Finished interior', GD: 'Glass-ready door frame', LED: 'Channel for LED lighting inside the cabinet', HDL: 'Handle boring to your template', TU: 'Touch-latch, no handles', FS24: 'Floating shelf, 24"', FS36: 'Floating shelf, 36"', FS48: 'Floating shelf, 48"', FS60: 'Floating shelf, 60"', FS72: 'Floating shelf, 72"',
  MW: 'Custom width', MH: 'Custom height', MD: 'Custom depth', FL: 'Finished left side', FR: 'Finished right side', FB: 'Finished bottom', PE: 'Applied door-style panel on the side', NT: 'No toe kick', NC: 'Notch for plumbing, duct or outlet', XS: 'Extra adjustable shelf', ND: 'No doors, edges finished', GP: 'Glass door in place of a wood panel', MU: 'Divided-light door frame', H170: '170 degree hinges', VG: 'Vertical grain on slabs', HG: 'Horizontal grain on slabs', DOOR: 'Door only', DF: 'Drawer front only', DBX: 'Dovetailed drawer box', SHF: 'Adjustable shelf', SKN: 'Finished skin, 1/4"', PLY: 'Finished 3/4" sheet stock', TUK: 'Touch-up kit' };
RB.PAGE = {};
for (const p in RB.CODES) for (const c of RB.CODES[p].split(" ")) RB.PAGE[c] = +p;
// name, look, catalog description
RB.DOORS = [
  ["Agave", "Slab", "Slab", 1.5, 1],
  ["Ocotillo", "Shaker", "Cope & stick", 0.75, 2],
  ["Palo Verde", "Shaker", "Cope & stick", 2.5, 3],
  ["Mesquite", "Raised panel", "Cope & stick", 2.5, 4],
  ["Ironwood", "Recessed panel", "Mitered", 2.25, 5],
  ["Cholla", "Flat / beaded", "Cope & stick", 2.5, 6],
  ["Yucca", "Glass", "Cope & stick", 2.25, 7],
  ["Teddy Bear Cholla", "Raised panel", "Mitered", 3.0, 9],
  ["Chain Fruit Cholla", "Raised panel", "Mitered", 3.0, 10],
  ["Buckhorn Cholla", "Raised panel", "Mitered", 3.0, 11],
  ["Pencil Cholla", "Raised panel", "Mitered", 3.0, 12],
  ["Staghorn Cholla", "Raised panel", "Mitered", 3.0, 13],
  ["Christmas Cholla", "Raised panel", "Mitered", 3.0, 14],
  ["Prickly Pear", "Raised panel", "Mitered", 3.0, 15],
  ["Engelmann", "Raised panel", "Mitered", 3.0, 16],
  ["Beavertail", "Raised panel", "Mitered", 3.0, 17],
  ["Santa Rita", "Raised panel", "Mitered", 3.0, 18],
  ["Pancake Pear", "Raised panel", "Mitered", 2.75, 19],
  ["Barrel", "Raised panel", "Mitered", 2.75, 20],
  ["Fishhook Barrel", "Raised panel", "Mitered", 2.75, 21],
  ["Compass Barrel", "Raised panel", "Mitered", 2.5, 22],
  ["Golden Barrel", "Raised panel", "Mitered", 2.25, 23],
  ["Hedgehog", "Raised panel", "Mitered", 2.25, 24],
  ["Strawberry Hedgehog", "Raised panel", "Mitered", 2.25, 25],
  ["Claret Cup", "Raised panel", "Mitered", 2.25, 26],
  ["Organ Pipe", "Raised panel", "Mitered", 2.25, 27],
  ["Senita", "Raised panel", "Mitered", 2.25, 28],
  ["Pincushion", "Raised panel", "Mitered", 2.25, 29],
  ["Fishhook Pincushion", "Raised panel", "Mitered", 2.25, 30],
  ["Arizona Rainbow", "Raised panel", "Mitered", 2.25, 31],
  ["Cottontop", "Raised panel", "Mitered", 2.25, 32],
  ["Century Plant", "Applied moulding", "Mitered", 2.25, 33],
  ["Parry", "Applied moulding", "Mitered", 2.25, 34],
  ["Mescal", "Applied moulding", "Mitered", 3.5, 35],
  ["Lechuguilla", "Applied moulding", "Mitered", 2.5, 36],
  ["Banana Yucca", "Applied moulding", "Mitered", 3.0, 37],
  ["Soaptree", "Applied moulding", "Mitered", 2.5, 38],
  ["Joshua", "Applied moulding", "Mitered", 3.0, 39],
  ["Red Yucca", "Applied moulding", "Mitered", 3.0, 40],
  ["Sotol", "Applied moulding", "Mitered", 2.25, 41],
  ["Desert Spoon", "Recessed panel", "Mitered", 3.0, 42],
  ["Beargrass", "Recessed panel", "Mitered", 3.0, 43],
  ["Aloe", "Recessed panel", "Mitered", 3.0, 44],
  ["Ajo Lily", "Recessed panel", "Mitered", 3.0, 45],
  ["Fan Palm", "Recessed panel", "Mitered", 3.0, 46],
  ["Velvet Mesquite", "Recessed panel", "Mitered", 3.0, 47],
  ["Honey Mesquite", "Recessed panel", "Mitered", 3.0, 48],
  ["Screwbean", "Recessed panel", "Mitered", 3.0, 49],
  ["Blue Palo Verde", "Recessed panel", "Mitered", 3.0, 50],
  ["Foothill Palo Verde", "Recessed panel", "Mitered", 2.75, 51],
  ["Desert Willow", "Recessed panel", "Mitered", 2.75, 52],
  ["Acacia", "Recessed panel", "Mitered", 2.75, 53],
  ["Catclaw", "Recessed panel", "Mitered", 2.5, 54],
  ["Whitethorn", "Recessed panel", "Mitered", 2.25, 55],
  ["Smoke Tree", "Recessed panel", "Mitered", 2.25, 56],
  ["Elephant Tree", "Recessed panel", "Mitered", 2.25, 57],
  ["Juniper", "Recessed panel", "Mitered", 2.25, 58],
  ["Pinyon", "Recessed panel", "Mitered", 2.25, 59],
  ["Arizona Cypress", "Recessed panel", "Mitered", 2.25, 60],
  ["Sycamore", "Recessed panel", "Mitered", 2.25, 61],
  ["Cottonwood", "Recessed panel", "Mitered", 2.25, 62],
  ["Hackberry", "Recessed panel", "Mitered", 2.25, 63],
  ["Creosote", "Recessed panel", "Mitered", 2.25, 64],
  ["Brittlebush", "Applied moulding", "Mitered", 2.25, 65],
  ["Jojoba", "Applied moulding", "Mitered", 2.25, 66],
  ["Desert Marigold", "Applied moulding", "Mitered", 3.5, 67],
  ["Globemallow", "Applied moulding", "Mitered", 2.5, 68],
  ["Chuparosa", "Applied moulding", "Mitered", 3.0, 69],
  ["Fairy Duster", "Arched", "Cope & stick", 2.25, 70],
  ["Desert Lavender", "Arched", "Cope & stick", 2.25, 71],
  ["Penstemon", "Arched", "Cope & stick", 2.25, 72],
  ["Lupine", "Raised panel", "Cope & stick", 2.25, 73],
  ["Bursage", "Arched", "Cope & stick", 2.25, 74],
  ["Desert Sage", "Arched", "Cope & stick", 2.25, 75],
  ["Saltbush", "Arched", "Cope & stick", 2.25, 76],
  ["Wolfberry", "Arched", "Cope & stick", 3.0, 77],
  ["Desert Senna", "Raised panel", "Cope & stick", 3.0, 78],
  ["Turpentine Bush", "Arched", "Cope & stick", 3.0, 79],
  ["Limberbush", "Raised panel", "Cope & stick", 2.25, 80],
  ["Desert Broom", "Flat / beaded", "Cope & stick", 2.25, 81],
  ["Damianita", "Flat / beaded", "Cope & stick", 2.25, 82],
  ["Paperflower", "Flat / beaded", "Cope & stick", 3.0, 83],
  ["Desert Zinnia", "Arched", "Cope & stick", 2.25, 84],
  ["Sand Verbena", "Flat / beaded", "Cope & stick", 2.25, 85],
  ["Owl's Clover", "Applied moulding", "Cope & stick", 3.0, 86],
  ["Gold Poppy", "Applied moulding", "Cope & stick", 2.75, 87],
  ["Paintbrush", "Applied moulding", "Cope & stick", 3.0, 88],
  ["Desert Chicory", "Applied moulding", "Cope & stick", 2.25, 89],
  ["Mariposa", "Applied moulding", "Cope & stick", 2.25, 90],
  ["Desert Holly", "Applied moulding", "Cope & stick", 2.25, 91],
  ["Sage Willow", "Applied moulding", "Cope & stick", 2.25, 92],
  ["Primrose", "Applied moulding", "Cope & stick", 3.0, 93],
  ["Manzanita", "Applied moulding", "Cope & stick", 2.25, 94],
  ["Cliffrose", "Applied moulding", "Cope & stick", 3.0, 95],
  ["Apache Plume", "Recessed panel", "Cope & stick", 2.25, 96],
  ["Mormon Tea", "Arched", "Cope & stick", 2.25, 97],
  ["Hopbush", "Arched", "Cope & stick", 2.25, 98],
  ["Ratany", "Arched", "Cope & stick", 2.25, 99],
  ["Bladderpod", "Recessed panel", "Cope & stick", 2.25, 100],
  ["Fiddleneck", "Arched", "Cope & stick", 2.25, 101],
  ["Coral Bean", "Arched", "Cope & stick", 2.25, 102],
  ["Silktassel", "Arched", "Cope & stick", 2.25, 103],
  ["Rabbitbrush", "Applied moulding", "Cope & stick", 2.25, 104],
  ["Lemonade Berry", "Applied moulding", "Cope & stick", 3.0, 105],
  ["Scrub Oak", "Applied moulding", "Cope & stick", 2.25, 106],
  ["Desert Thorn", "Applied moulding", "Cope & stick", 2.25, 107],
  ["Ghost Flower", "Arched", "Cope & stick", 2.25, 108],
  ["Firewheel", "Arched", "Cope & stick", 2.25, 109],
  ["Desert Dandelion", "Applied moulding", "Cope & stick", 2.25, 110],
  ["Saguaro", "Reeded", "Cope & stick", 1.0, 8]
];
// Door levels from the Saguaro Collection Catalog, by door model (1-110): each door's starting level (M Mesa, R Ridge, S Summit).
// Doors in RB.MELAMINE also come in melamine at Desert. The Saguaro Collection is the doors shown as numbers 1-8.
RB.DOORLEVELS = 'MRMMMMRRRRRRRRRRRRRRMMMMMMMMMMMMMSSSSSSSMMMMMMMMMMMMMMMMMMMMMMMMMMSSMMMMMMMSRSMMMRRMRRSRRSRSSSMMMMMMMMMMRRMRMS';
RB.MELAMINE = [1, 3];
RB.LEVEL_ORDER = ['Desert', 'Mesa', 'Ridge', 'Summit'];
RB.levelOf = n => ({ M: 'Mesa', R: 'Ridge', S: 'Summit' })[RB.DOORLEVELS[n - 1]] || 'Mesa';
RB.levelMin = n => RB.MELAMINE.includes(n) ? 'Desert' : RB.levelOf(n);
// The wood sets a level too (Chris, 2026-12-31: "white oak ps to ridge and rift to summit. Knotty alder is Mesa"). The higher of the two counts.
RB.WOODLEVEL = { Oak: 'Ridge', Cherry: 'Ridge', Hickory: 'Ridge', Walnut: 'Ridge', 'Rift Oak': 'Summit' };       // every other wood, and paint, can be Mesa
RB.levelFor = (n, f) => { const w = f && ['natural', 'stain'].includes(f.kind) && RB.WOODLEVEL[f.wood] || 'Mesa', d = RB.levelOf(n); return RB.LEVEL_ORDER.indexOf(w) > RB.LEVEL_ORDER.indexOf(d) ? w : d; };
RB.levelText = (n, f) => RB.levelFor(n, f) !== RB.levelOf(n) ? `${RB.levelFor(n, f)} level and up in ${RB.WOODNAME[f.wood] || f.wood}` : (RB.DOORS[n - 1] || [])[4] <= 8 ? `Saguaro Collection, from ${RB.levelOf(n)} level${RB.MELAMINE.includes(n) ? ', or Desert in melamine' : ''}` : `${RB.levelOf(n)} level and up`;
// name, code, color on Alder, Maple, Oak
RB.STAINS = [
  ["Ginger", "CB-1001", "#BC824B", "#C89C72", "#B98562", "#B86932"],
  ["American Walnut", "CB-1004", "#724B37", "#BD8D69", "#A7684A", "#703C25"],
  ["Mediterranean", "CB-1005", "#684620", "#8D7351", "#815739", "#663815"],
  ["Southern Pecan", "CB-1006", "#352E2E", "#65605C", "#645655", "#34251F"],
  ["Black Walnut", "CB-1008", "#222222", "#5C5555", "#4B4949", "#211B17"],
  ["Spanish Pecan", "CB-1009", "#5F5147", "#B1A689", "#B0957E", "#5D412F"],
  ["Nordic Oak", "CB-1010", "#7D3B1B", "#BC784C", "#A65835", "#7A2F12"],
  ["Cherry", "CB-1013", "#4A2321", "#9D514F", "#7B3131", "#481C16"],
  ["Antique White", "CB-1023", "#9F856A", "#BDAAA0", "#B49289", "#9C6B41"],
  ["American Ash", "CB-1024", "#9E6942", "#E5C9A6", "#F5C08F", "#9B542C"],
  ["English Ash", "CB-1025", "#7D5C45", "#BCAE9F", "#C9A789", "#7A4A2E"],
  ["Mission", "CB-1032", "#8E6538", "#C4A375", "#B37B51", "#8B5125"],
  ["Country Oak", "CB-1051", "#8F4E31", "#B88669", "#A86549", "#8C3F21"],
  ["Cordovan", "CB-1055", "#5E3938", "#9A6F61", "#885244", "#5C2E25"],
  ["Cinnamon", "CB-1056", "#84433B", "#96574C", "#8C4239", "#813627"],
  ["Ash White", "CB-1057", "#D6BAA3", "#D1C4BD", "#C2A99E", "#D18841"],
  ["Medium Brown", "CB-1061", "#8C5735", "#C7AB8B", "#D6A378", "#894623"],
  ["Light Walnut", "CB-1064", "#97704F", "#E4D4BB", "#F4CBA0", "#945A35"],
  ["Honey", "CB-1065", "#AB6D43", "#D4A583", "#D59472", "#A7582D"],
  ["Walnut", "CB-1066", "#513D33", "#917865", "#A27258", "#4F3122"],
  ["Pecan", "CB-1067", "#5E3D2D", "#8A634B", "#C9906B", "#5C311E"],
  ["Classic Brown", "CB-1069", "#533835", "#907968", "#8F6D60", "#512D23"],
  ["Mahogany", "CB-1072", "#583737", "#95796D", "#946D64", "#562C25"],
  ["Spiced Walnut", "CB-1074", "#784E2D", "#A28162", "#946144", "#753F1E"],
  ["Espresso", "CB-1079", "#3D3226", "#95856F", "#947961", "#3C2819"],
  ["Oaktone", "CB-1080", "#4E3C33", "#8C7D67", "#8B705F", "#4C3022"]
];
// name, maker code, color
RB.PAINTS = [
  ["Warm White", "DE DEW380", "#FFFFFF"],
  ["White Dove", "BM OC-17", "#F0EEE6"],
  ["Alabaster", "SW 7008", "#EDEAE0"],
  ["Natural Cream", "BM OC-14", "#EAE3D3"],
  ["Crisp Muslin", "DE DE6212", "#E9E2D7"],
  ["Sea Salt", "SW 6204", "#CDD2CA"],
  ["Fine Grain", "DE DE6213", "#D8CFC1"],
  ["Accessible Beige", "SW 7036", "#D1C7B8"],
  ["October Mist", "BM 1495", "#B6B8A5"],
  ["Evergreen Fog", "SW 9130", "#95978A"],
  ["Bison Beige", "DE DEC750", "#9F9180"],
  ["Dried Thyme", "SW 6186", "#7B8070"],
  ["Gauntlet Gray", "SW 7019", "#78736E"],
  ["Pewter Green", "SW 6208", "#5E6259"],
  ["Urbane Bronze", "SW 7048", "#54504A"],
  ["Waterloo", "SW 9141", "#536872"],
  ["Hale Navy", "BM HC-154", "#434C56"],
  ["Naval", "SW 6244", "#2F3D4C"],
  ["Iron Ore", "SW 7069", "#434341"],
  ["Tricorn Black", "SW 6258", "#2F2F30"]
];
// wood: [texture, stain color column (0 = natural only), natural color]. Same woods as saguaroz.com/door-configurator; "Oak" is plain-sawn white oak.
RB.WOOD = { Alder: ["alder", 2, "#D49355"], "Knotty Alder": ["knotty", 2, "#C68040"], Cherry: ["cherry", 0, "#BE6D34"], Hickory: ["hickory", 5, "#D39960"], Maple: ["maple", 3, "#EEC999"], "Red Oak": ["redoak", 4, "#DF9150"], Oak: ["oak", 4, "#D4A168"], "Rift Oak": ["rift", 4, "#D6A168"], Walnut: ["walnut", 0, "#633D29"], "Paint Grade Wood": ["paint", 0, "#EAE6DB"], "Paint Grade HDF": ["paint", 0, "#EFEDE6"] };
RB.WOODS = Object.keys(RB.WOOD);
// what paint goes on; any of the woods can be painted too
RB.PAINTWOODS = ["Paint Grade Wood", "Paint Grade HDF"];
RB.WOODNAME = { Oak: "White Oak, plain sawn", "Rift Oak": "White Oak, rift cut" };
RB.GLAZES = { "": "", Black: "#231F1C", Brown: "#4A3324", Caramel: "#8A5A2E", Pewter: "#6E6E6A", Tan: "#9C8466", White: "#F2EEE4" };
/* Amerock hardware: name, type, overall length, hole spacing, width, projection.
   The first seven are the ones in the door configurator. The rest are other Amerock styles; their
   overall sizes are close approximations and the shop confirms each one. */
RB.PULLS = [["Bar pull, 5-1/16 in.", "round", 7.375, 5.0625, .5, 1.375], ["Hollow bar pull, 6-5/16 in.", "round", 8.625, 6.3125, .4375, 1.375], ["Caliber square pull, 3 in.", "square", 5.125, 3, .5, 1.25], ["Caliber square pull, 6-5/16 in.", "square", 8.4375, 6.3125, .5, 1.25], ["Blackrock pull, 3 in.", "flat", 3.75, 3, .5625, 1.0625], ["Bar T-knob", "tknob", 1.9375, 0, .5, 1.375], ["Round knob, 1-1/4 in.", "knob", 1.25, 0, 1.25, 1.125],
  ["European bar pull, 7-1/2 in.", "round", 10, 7.5, .5, 1.375], ["Renown long pull, 12-1/2 in.", "square", 13, 12.5, .4, 1.3], ["Revitalize pull, 10 in.", "foot", 10.6, 10.0625, .55, 1.4], ["Franklin arched pull, 3 in.", "arch", 3.6, 3, .4, 1.1], ["Kane & Crosley pull, 7-1/2 in.", "foot", 8.2, 7.5, .5, 1.35], ["Esquire knurled pull, 6-1/4 in.", "knurl", 7.6, 6.25, .5, 1.4], ["Candler pull, 6-1/4 in.", "flat", 7, 6.25, .5, 1.2], ["Cup pull, 3 in.", "cup", 3.9, 3, 1.5, 1], ["Edge pull, 3-3/4 in.", "edge", 4.4, 3.75, 1.2, .5], ["Candler rectangular knob, 1-1/2 in.", "rknob", 1.5, 0, .7, 1.2], ["Blackrock knob, 1-3/4 in.", "rknob", 1.75, 0, .6, 1.1]];
// finish: color, metal shine, roughness. The first five are in the door configurator.
RB.FINISH = { "Matte Black": ["#252422", .2, .45], "Satin Nickel": ["#BDBAB3", .9, .35], "Champagne Bronze": ["#C4A26C", .9, .32], "Oil-Rubbed Bronze": ["#4A3526", .8, .42], "Polished Chrome": ["#E4E7E8", 1, .08],
  "Polished Nickel": ["#D9D2C6", 1, .1], "Golden Champagne": ["#CDB083", .95, .28], "Black Bronze": ["#3A332E", .75, .4], "Gunmetal": ["#5A5B5D", .9, .32], "Graphite": ["#6E6D6B", .8, .4], "Brushed Chrome": ["#C6C9CB", .95, .3], "Stainless Steel": ["#B9BBBC", .95, .34], "Polished Brass": ["#D9B45A", 1, .1], "Burnished Brass": ["#A9864B", .9, .36], "Antique Brass": ["#8C6F42", .85, .42], "Brushed Gold": ["#CFA95C", .95, .3], "Venetian Bronze": ["#5B4334", .8, .42], "Antique Silver": ["#8F8C86", .85, .42] };
RB.HANDLES = Object.fromEntries(Object.entries(RB.FINISH).map(([k, v]) => [k, v[0]]));
/* Countertops. The first fifteen are looks that keep coming up in 2026 trend lists, drawn from published
   descriptions, not scanned slabs: name, average color, veins, picture, material, roughness. The rest are plain colors. */
RB.STONES = [["Taj Mahal quartzite", "#E6DAC5", 1, "taj", "Quartzite", .24], ["Perla Venata quartzite", "#EDE7DC", 1, "perla", "Quartzite", .24], ["Calacatta Gold quartz", "#F1EEE8", 1, "calgold", "Quartz", .2], ["Calacatta Laza quartz", "#EEECE8", 1, "laza", "Quartz", .2], ["Brittanicca Warm quartz", "#ECE6DB", 1, "brit", "Quartz", .2], ["Calacatta Viola marble", "#E8E0D8", 1, "viola", "Marble", .22], ["White Macaubas quartzite", "#DBDAD7", 1, "macaubas", "Quartzite", .24], ["Super White quartzite", "#D5D6D4", 1, "superwhite", "Quartzite", .24], ["Pure white quartz", "#F3F3F0", 0, "pure", "Quartz", .2], ["Fantasy Brown", "#C0B1A2", 1, "fantasy", "Natural stone", .24], ["Patagonia quartzite", "#C3BAAE", 1, "patagonia", "Quartzite", .18], ["Verde Fantastico quartzite", "#425B4D", 1, "verde", "Quartzite", .18], ["Rugged Concrete quartz", "#A6A29A", 0, "concrete", "Quartz", .5], ["Charcoal Soapstone quartz", "#3A3E41", 1, "soapstone", "Quartz", .42], ["Absolute Black granite, leathered", "#1E1E1F", 0, "black", "Granite", .5],
  ["White quartz, soft veins", "#F1EFEA", 1], ["Marble look, bold veins", "#ECEAE6", 1], ["Warm sand quartz", "#D9CDBB"], ["Taupe stone", "#B3A595", 1], ["Light concrete", "#B9B6AF"], ["Gray stone", "#8E9092", 1], ["Charcoal stone", "#3A3B3C", 1], ["Black", "#232324"], ["Deep green stone", "#3F4F47", 1]];
// crown moulding, traced from the drawings on catalog page 42: name, tall, out, the face you see as [out, up] points from the cabinet, woods, whole outline
RB.CROWNS = {
  "CRS35": ["Camelback shaker, stepped", 3.5, 2.5, [[0, 0], [0.425, 0], [0.758, 0.467], [0.73, 0.786], [1.974, 2.395], [2.211, 2.403], [2.5, 2.775], [2.492, 3.5]], "Alder, Maple, paint grade", [[2.492, 3.5], [2.147, 3.489], [0.245, 0.953], [0.0, 0.626], [0.008, 0.0], [0.425, 0.004], [0.758, 0.467], [0.73, 0.786], [1.974, 2.395], [2.211, 2.403], [2.5, 2.775]]],
  "CRS35-P": ["Camelback shaker, plain", 3.5, 2.5, [[0, 0], [0.316, 0], [2.5, 2.828], [2.496, 3.5]], "Alder, Maple, paint grade", [[2.496, 3.5], [2.12, 3.5], [2.094, 3.472], [1.805, 3.079], [1.801, 2.749], [0.579, 1.168], [0.53, 1.117], [0.293, 1.129], [0.008, 0.755], [0.0, 0.0], [0.316, 0.004], [2.5, 2.828]]],
  "CRR22": ["Papago two-way, cove", 2.25, 1.625, [[0, 0], [0.435, 0], [0.463, 0.261], [0.501, 0.426], [0.595, 0.672], [0.715, 0.895], [0.894, 1.106], [0.921, 1.117], [0.937, 1.16], [0.972, 1.167], [1.131, 1.305], [1.267, 1.386], [1.458, 1.463], [1.489, 1.497], [1.532, 1.49], [1.625, 1.532], [1.617, 2.25]], "Alder, Maple", [[1.617, 2.25], [1.232, 2.25], [1.061, 2.043], [1.092, 1.778], [0.964, 1.632], [0.964, 1.605], [0.925, 1.586], [0.925, 1.567], [0.7, 1.317], [0.7, 1.294], [0.381, 0.937], [0.175, 0.937], [0.0, 0.0], [0.435, 0.004], [0.463, 0.261], [0.501, 0.426], [0.595, 0.672], [0.715, 0.895], [0.894, 1.106], [0.921, 1.117], [0.937, 1.16], [0.972, 1.167], [1.131, 1.305], [1.267, 1.386], [1.458, 1.463], [1.489, 1.497], [1.532, 1.49], [1.625, 1.532]]],
  "CRR22-S": ["Papago two-way, shaker", 2.25, 1.625, [[0, 0], [0.408, 0], [0.562, 0.191], [0.562, 0.488], [0.974, 1.012], [1.232, 1.324], [1.44, 1.324], [1.625, 1.52], [1.617, 2.25]], "Alder, Maple", [[1.617, 2.25], [1.182, 2.25], [1.148, 1.898], [1.017, 1.539], [0.863, 1.293], [0.655, 1.074], [0.655, 1.055], [0.597, 1.02], [0.358, 0.863], [0.146, 0.77], [0.0, 0.727], [0.008, 0.0], [0.408, 0.0], [0.562, 0.191], [0.562, 0.488], [0.974, 1.012], [1.232, 1.324], [1.44, 1.324], [1.625, 1.52]]],
  "CRC32": ["Canyon cove", 3.25, 3.125, [[0, 0], [0.457, 0], [0.601, 0.474], [0.752, 0.806], [0.896, 1.049], [1.258, 1.531], [1.602, 1.858], [1.625, 1.858], [1.972, 2.117], [2.388, 2.329], [2.611, 2.417], [3.08, 2.544], [3.125, 3.25]], "Alder, Maple, paint grade", [[3.125, 3.25], [2.551, 3.25], [1.75, 2.467], [1.712, 2.41], [1.648, 2.371], [0.744, 1.492], [0.729, 1.453], [0.692, 1.438], [0.094, 0.837], [0.026, 0.79], [0.0, 0.759], [0.004, 0.008], [0.457, 0.004], [0.601, 0.474], [0.752, 0.806], [0.994, 1.199], [1.258, 1.531], [1.602, 1.858], [1.625, 1.858], [1.972, 2.117], [2.388, 2.329], [2.611, 2.417], [3.08, 2.544], [3.125, 3.146]]],
  "FST4-B": ["Flat crown, butt joint", 4, 0, [[0, 0], [0, 4]], "Veneer on MDF, or painted HDF", [[-3.25, 0], [0.75, 0], [0.75, 4], [0, 4], [0, 0.75], [-3.25, 0.75]]],
  "FST4-MT": ["Flat crown, mitered", 4, 0, [[0, 0], [0, 4]], "Veneer on MDF, or painted HDF", [[-3.25, 0], [0.75, 0], [0.75, 4], [0, 4], [0, 0.75], [-3.25, 0.75]]],
  "CRT40": ["Sonoran, large", 4, 3.25, [[0, 0], [0.382, 0], [0.359, 0.1], [0.362, 0.282], [0.394, 0.448], [0.448, 0.606], [0.475, 0.618], [0.585, 0.772], [0.698, 0.873], [0.834, 0.954], [1.009, 1.012], [1.021, 1.309], [1.177, 1.32], [1.391, 1.386], [1.652, 1.541], [1.804, 1.691], [1.933, 1.892], [1.987, 2.012], [2.124, 2.583], [2.303, 2.919], [2.385, 3.019], [2.662, 3.274], [2.93, 3.417], [3.102, 3.475], [3.25, 3.498], [3.242, 3.996]], "Alder, Knotty Alder, Maple, Oak, Cherry, paint grade", [[3.242, 3.996], [2.763, 4.0], [2.732, 3.965], [2.732, 3.934], [2.63, 3.842], [2.046, 3.116], [2.03, 3.073], [2.05, 3.031], [2.011, 2.977], [1.98, 2.946], [1.917, 2.973], [1.863, 2.915], [1.824, 2.846], [1.461, 2.413], [1.442, 2.378], [1.45, 2.32], [1.364, 2.236], [1.317, 2.247], [1.099, 1.988], [0.853, 1.672], [0.873, 1.602], [0.826, 1.552], [0.764, 1.548], [0.292, 0.961], [0.277, 0.934], [0.292, 0.884], [0.249, 0.838], [0.203, 0.842], [0.043, 0.645], [0.039, 0.614], [0.0, 0.595], [0.008, 0.0], [0.382, 0.004], [0.359, 0.1], [0.362, 0.282], [0.394, 0.448], [0.448, 0.606], [0.475, 0.618], [0.585, 0.772], [0.698, 0.873], [0.834, 0.954], [1.009, 1.012], [1.021, 1.309], [1.177, 1.32], [1.391, 1.386], [1.652, 1.541], [1.804, 1.691], [1.933, 1.892], [1.987, 2.012], [2.124, 2.583], [2.303, 2.919], [2.385, 3.019], [2.662, 3.274], [2.93, 3.417], [3.102, 3.475], [3.25, 3.498], [3.25, 3.865]]],
  "CRT35": ["Sonoran, medium", 3.5, 2.5, [[0, 0], [0.231, 0], [0.235, 0.197], [0.289, 0.356], [0.351, 0.461], [0.49, 0.612], [0.575, 0.666], [0.745, 0.728], [0.741, 1.018], [0.965, 1.103], [1.092, 1.173], [1.246, 1.297], [1.362, 1.436], [1.505, 1.723], [1.535, 1.851], [1.543, 1.994], [1.586, 2.137], [1.636, 2.261], [1.782, 2.505], [1.956, 2.691], [2.126, 2.819], [2.373, 2.935], [2.384, 2.958], [2.5, 2.977], [2.488, 3.5]], "Alder, Knotty Alder, Maple, Oak, Cherry, Hickory, paint grade", [[2.488, 3.5], [2.079, 3.5], [2.014, 3.485], [1.636, 2.981], [1.632, 2.95], [1.543, 2.861], [0.012, 0.817], [0.015, 0.004], [0.231, 0.008], [0.235, 0.197], [0.289, 0.356], [0.374, 0.492], [0.49, 0.612], [0.575, 0.666], [0.745, 0.728], [0.741, 1.018], [0.965, 1.103], [1.092, 1.173], [1.246, 1.297], [1.362, 1.436], [1.505, 1.723], [1.535, 1.851], [1.543, 1.994], [1.586, 2.137], [1.636, 2.261], [1.782, 2.505], [1.956, 2.691], [2.126, 2.819], [2.373, 2.935], [2.384, 2.958], [2.5, 2.977], [2.492, 3.097]]],
  "CRT26": ["Sonoran, small", 2.625, 1.875, [[0, 0], [0.252, 0], [0.252, 0.28], [0.344, 0.464], [0.432, 0.556], [0.558, 0.632], [0.653, 0.659], [0.764, 0.663], [0.76, 0.885], [0.852, 0.897], [0.997, 0.95], [1.1, 1.027], [1.169, 1.111], [1.233, 1.257], [1.245, 1.452], [1.272, 1.564], [1.379, 1.774], [1.505, 1.912], [1.592, 1.977], [1.696, 2.035], [1.875, 2.089], [1.867, 2.625]], "Alder, Knotty Alder, Maple, Oak, Cherry, Hickory, paint grade", [[1.867, 2.625], [1.428, 2.625], [1.413, 2.61], [0.993, 2.058], [0.966, 1.985], [0.916, 1.951], [0.027, 0.774], [0.0, 0.732], [0.008, 0.0], [0.252, 0.004], [0.241, 0.215], [0.267, 0.322], [0.317, 0.425], [0.485, 0.594], [0.653, 0.659], [0.764, 0.663], [0.76, 0.885], [0.852, 0.897], [0.997, 0.95], [1.1, 1.027], [1.169, 1.111], [1.233, 1.257], [1.245, 1.452], [1.272, 1.564], [1.379, 1.774], [1.505, 1.912], [1.592, 1.977], [1.696, 2.035], [1.875, 2.089], [1.875, 2.483]]],
  "CRT19": ["Sonoran, mini", 1.875, 1.25, [[0, 0], [0.175, 0], [0.167, 0.123], [0.233, 0.27], [0.307, 0.337], [0.373, 0.369], [0.481, 0.369], [0.474, 0.503], [0.613, 0.571], [0.718, 0.662], [0.8, 0.844], [0.831, 1.043], [0.908, 1.185], [1.071, 1.328], [1.25, 1.387], [1.246, 1.871]], "Alder, Knotty Alder, Maple, Oak, Cherry, Hickory, paint grade", [[1.246, 1.871], [0.804, 1.863], [0.0, 0.836], [0.008, 0.0], [0.175, 0.004], [0.167, 0.123], [0.19, 0.202], [0.307, 0.337], [0.373, 0.369], [0.481, 0.369], [0.474, 0.503], [0.613, 0.571], [0.718, 0.662], [0.8, 0.844], [0.831, 1.043], [0.908, 1.185], [1.071, 1.328], [1.25, 1.387]]]
};
