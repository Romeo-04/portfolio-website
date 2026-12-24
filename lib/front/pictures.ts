// ============================================================
// PICTURES THE BEANS FORM
// ============================================================
// Two small pictures are kept as text, one character per cell: the mosquito,
// with its two wing positions, and the QR code of the CS Expo ticket. The rest
// are files in public/front.
// ============================================================

export const PICTURES = {
  map: "/front/epilag-map.png",
  sunset: "/front/sunset.svg",
  flowers: "/front/flowers.svg",
  pool: "/front/pool.svg",
  firefly: "/front/ningning.svg",
  rocket: "/front/rocket.svg",
} as const;

export interface Sprite {
  /** the colour of each letter in the rows; "." is empty */
  palette: Readonly<Record<string, string>>;
  frames: readonly [readonly string[], readonly string[]];
}

export const MOSQUITO: Sprite = {
  palette: { A: "#F5A51C", B: "#F2E3B3", D: "#1F3320", G: "#3D6B35", H: "#6E9A4A", K: "#071711", L: "#D5E3DA", M: "#A8BFB2", R: "#F04B2A", W: "#FFFFFF" },
  frames: [
    [
      "................................",
      "................................",
      "...............KKKKK............",
      ".......K.......KKKKKK...........",
      "......KKKKKK..KKMMMMKK..........",
      "....KKKMKKKKK.KKLLLMKKK.........",
      "....KKMLLLMKKKKMLLLMMKK.........",
      "....KMMLLLLMKKKMLLLLMK....K.....",
      "...KKMMLLLLMKKKMLLLLKKK..K......",
      "...KKKMLLLLLMKKMMLLMKKK..K......",
      "....KKMMMLLMMKKMMMLMKKKKK.......",
      "....KKMMMMLKKKKKKMMKKAAAK.......",
      ".....KKKKKKKKKKKKKKKAWWKAK......",
      ".....KKKKKKKDDDAAKKAWWWKKAK.....",
      "......KKKDBDDDDAADKAWKKKKAK.....",
      "......KKBBBDDDDDDDKAWKKKKAK.....",
      ".....KKKBBBDDDDDDDKDAWKKADKKKK..",
      ".....KKBBBBDDBDDDDDKDAAADKK.....",
      "......KBBBDBBBDDDBDDKDDDKKK.....",
      "......KKKKDDBBBBBBHHDKKKKK......",
      "........KKKKBBBDBBHHDKKKKK......",
      ".......K.KKKKKKKBBBKKKKK........",
      "......K....K..KKKKKKKKK.........",
      "......K...K...K..K....K.........",
      ".....K....K...K..K.....K........",
      "...BBB...K...K....K....BBB......",
      ".........K...K....K.............",
      "........K....K....K.............",
      ".......BAB..BBB..BAB............",
      "................................",
      "................................",
      "................................",
    ],
    [
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      "................................",
      ".....................K..........",
      ".....................K....K.....",
      "......................K..K......",
      "......................K..K......",
      ".....................KKKK.......",
      "...........KKKKKK...KAAAK.......",
      ".........KKKKKKKKK.KAWWKAK......",
      ".......KKKKKDDDAAKKAWWWKKAK.....",
      "......KKKDBDDDDAADKAWKKKKAK.....",
      "......KKBBBDDDDDDDKAWKKKKAK.....",
      ".....KKKBBBDDDDDDDKDAWKKADKKKK..",
      ".....KKBBBBDDBDDDDDKDAAADKK.....",
      "....KKKBBBDBBBDDDBDDKDDDKKK.....",
      "..KKKMKKKKDDBBBBBBHHDKKKKK......",
      "..KMMLMMKKKKBBBDBBHHDKKKKK......",
      "..KMLLLKMKKKKKKKBBBKKKKK........",
      ".KKMMLKLLMMKKKKKKKKKKKKK........",
      ".KKMMLKMMMKK..KKMKLLLLKKK.......",
      "..KKKKKKKKK...KKKKLLLMKKK.......",
      "...BBBKKKK...K.KKKKKMKKBBB......",
      "....K....K...K..KKKKKKK.........",
      "........K....K....K..K..........",
      ".......BAB..BBB..BAB............",
      "................................",
      "................................",
      "................................",
    ],
  ],
};

/** The QR code on the ticket. "#" is a dark square. It opens the CS Expo website. */
export const EXPO_CODE: readonly string[] = [
  "#######..######...###.#######",
  "#.....#.##..###..##.#.#.....#",
  "#.###.#.##......#...#.#.###.#",
  "#.###.#....#.#.#.####.#.###.#",
  "#.###.#..####..#.#.#..#.###.#",
  "#.....#..#.######..##.#.....#",
  "#######.#.#.#.#.#.#.#.#######",
  "..........#.##.####.#........",
  ".###.##....####.###.......##.",
  ".##.....##.##.#.##.#..###...#",
  "...#..#..#....#..##.#.#...##.",
  "#....#.#.#.#.###..###..#....#",
  ".#######.....#.#.#.#.#.#..###",
  "..####..##...#.#.#.#..##.####",
  ".#.#.###.#####.....#..####.##",
  "#...#..#.#...#..#.#####.##.#.",
  ".#.#..######......#.##.###..#",
  ".#.#...####..##...#.#..#..#..",
  "#.....###..##.#..##.#.#..##..",
  "..####..#....#.####..##...#.#",
  ".##...#.####.#.#############.",
  "........#######.#...#...##..#",
  "#######..##..##.##.##.#.#.##.",
  "#.....#.##..........#...#..##",
  "#.###.#....##.#...#.#######..",
  "#.###.#.#.#.#.#..#.#....##.#.",
  "#.###.#.#..#.#..##..#..#.##.#",
  "#.....#.#.##..##....##..##.#.",
  "#######..#...#.....#####.#.#.",
];
