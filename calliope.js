const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const C_BG = '#000000';
const C_FG = '#ffd700';
const TILE_SIZE = 40;
const PIXEL_SCALE = TILE_SIZE / 16;

let cameraX = 0, cameraY = 0;

const PALETTE = {
    '#': '#ffd700', 'W': '#ffffff', 'w': '#b0c4de', 'b': '#00ffff',
    'G': '#2b4d2b', 'g': '#555555', 'M': '#888888', 'L': '#cccccc',
    'B': '#8b4513', 'O': '#daa520', 'S': '#191970', 'Z': '#87cefa',
    'z': '#4682b4', 'P': '#ffdab9', 'H': '#654321', 'D': '#000000',
    'R': '#dc143c', 'Y': '#ffd700', 'n': '#8b6914', 'e': '#228b22',
    'q': '#c8a96e', 'k': '#4a3728'
};

const SPRITES = {
    'floor': [
        "................", "........g.......", ".....g.g........",
        ".......g........", "...........G....", "............G...",
        ".......g........", "g...g...........", "..g........G.G..",
        "..g........g....", "..G.............", "...g............",
        "..g.g....g......", "...g......g.....", "................", "................"
    ],
    'wall': [
        "################", "#...#......#...#", "#...#......#...#", "################",
        "..#......#......", "..#......#......", "################", "#...#......#...#",
        "#...#......#...#", "################", "..#......#......", "..#......#......",
        "################", "#...#......#...#", "#...#......#...#", "################"
    ],
    'orpheus': [
        "................", ".....DDDDDD.....", "....DHHHHHHD....",
        "...DPHHPPPPPD...", "...DPPDPPPDPD...", "...DPPDPPPDPD...",
        "....DWWWWWWwD...", "....DWWWWwD.O..O", "....DWWWWwD.O..O",
        "....DWWWWwDPOOOO", "....DWWWWwD..OO.", "....DDDDDDD.....",
        ".....DD..DD.....", "....DD..DD......", "................", "................"
    ],
    'chest': [
        "................", "................", "................", "................",
        "................", "....OOOOOOOO....", "...O........O...",
        "..OOOOOOOOOOOO..", "..OBBBBBBBBBBO..", "..OBOOOBBBOBBO..",
        "..OBOOOBBBOBBO..", "..OBBBBBBBBBBO..", "..O..........O..", "..OOOOOOOOOOOO..",
        "................", "................"
    ],
    'soldier': [
        "................", ".....SSSSS......", "....SSSSSSS.....",
        "....SSPPPSS.....", "....SSwPwSS.....", ".....PPPPP......",
        "....wSSSSS......", "...SSwSSPSS.....", "...SwSwSS.PP....",
        "...SSwSww..PP...", "..wSSwSwSwS.....", "..SSwSwSwSS.....",
        "..wSSwSwSwS.....", "...SSwSwSwS.....", "...SwSS.P..P....", "...SSS..D..D...."
    ],
    'soldier_sleep': [
        "................", "........Z.......", ".......z........",
        "......Z.........", "....PPPPP.......", "...PPwPPwP......",
        "...SSSSS........", "...S...S........", "..SSS.SSS.......",
        "..S.D.D.S.......", "................", "................",
        "................", "................", "................", "................"
    ],
    'hardy_soldier': [
        "................", ".....SSSSS......", "....SSSSSSS.....",
        "....SSPPPSS.....", "....SSPDPSS.....", ".....PPPPP......",
        "....wSSSSS......", "...SSwSSPSS.b..b", "...SwSwSS.PPb..b",
        "...SSwSww..Pbbbb", "..wSSwSwSwS.bb..", "..SSwSwSwSS.....",
        "..wSSwSwSwS.....", "...SSwSwSwS.....", "...SwSS.P..P....", "...SSS..D..D...."
    ],
    'dead_soldier': [
        "................", ".....SSSSS......", "....SSRRRSS.....",
        "....SSPPPSS.....", "....SSRPRSS.....", ".....PPPPP......",
        "....wSSSSS......", "...SSwSSPSS.b..b", "...SwSwSS.PPb..b",
        "...SSwSww..Pbbbb", "..wSSwSwSwS.bb..", "..SSwSwSwSS.....",
        "..wSSwSwSwS.....", "...SSwSwSwS.....", "...SwSS.P..P....", "...SSS..D..D...."
    ],
    'river': [
        "b....b.b........", "b....b.b........", "bbbbbb.bbbbbbbbb", "bbbbbb.bbbbbbbbb",
        "................", "................", "........b....b.b", "........b....b.b",
        "bbbbbbbbbbbbbb.b", "bbbbbbbbbbbbbb.b", "................", "................",
        "b.b....b........", "b.b....b........", "..bbbbbbbbbbbbbb", "..bbbbbbbbbbbbbb"
    ],
    'heart': [
        "................", "....RR....RR....", "...RRRR..RRRR...",
        "..RRRRRRRRRRRR..", "..RRRRRRRRRRRR..", "..RRRRRRRRRRRR...",
        "...RRRRRRRRRR...", "....RRRRRRRR....", "....RRRRRR......",
        ".....RRRR.......", "......RR........", "................",
        "................", "................", "................", "................"
    ],
    'half_heart': [
        "................", "....RR..........", "...RRRR.........",
        "..RRRRRR........", "..RRRRRR........", "..RRRRRR........",
        "...RRRRR........", "....RRRR........", ".....RRR........",
        "......RR........", ".......R........", "................",
        "................", "................", "................", "................"
    ],
    'well_down': [
        "LLLLLLLLLLLLLLLL", "L..M..M..M..M..L", "L..............L",
        "L.MMMMMMMMMMMM.L", "L.M..........M.L", "L.M.gggggggg.M.L",
        "L.M.g......g.M.L", "L.M.g.DDDD.g.M.L", "L.M.g.D..D.g.M.L",
        "L.M.g.DDDD.g.M.L", "L.M.g......g.M.L", "L.M.gggggggg.M.L",
        "L.M..........M.L", "L.MMMMMMMMMMMM.L", "L..............L", "LLLLLLLLLLLLLLLL"
    ],
    'well_up': [
        "LLLLLLLLLLLLLLLL", "L..M..M..M..M..L", "L..............L",
        "L.MMMMMMMMMMMM.L", "L.MMMMMMMMMMMM.L", "L.MMMMMMMMMMMM.L",
        "L.MM........MM.L", "L.MM.LLLLLL.MM.L", "L.MM.LLLLLL.MM.L",
        "L.MM.LLLLLL.MM.L", "L.MM........MM.L", "L.MMMMMMMMMMMM.L",
        "L.MMMMMMMMMMMM.L", "L.MMMMMMMMMMMM.L", "L..............L", "LLLLLLLLLLLLLLLL"
    ],
    'charon': [
        "....DDDDDDDD....", "...DDMMMMMMDD...", "...DDMDDDMDDDw..",
        "...DMDDDDDMDDw..", "....DMMMMMMDDw..", "....DDDDDDDDDw..",
        "...DDDWDDDDDDw..", "..DDDDWWDDDDHww.", ".HDDDDWWWDDDHwwH",
        ".HHDDDWWWDDDHw..", "..HDDDDWWDDDHw..", "..HHDDDDDDDHww..",
        "...HHDDgDDHH....", "....HHHDHHHH....", ".......H........", ".......H........"
    ],
    // ── Inventory item sprites ──────────────────────────────────────
    'potion': [
        "................", "......BBB.......", "......BBB.......", ".....BBBBB......",
        "....RRRRRRR.....", "....RRRRRRR.....", "....RRRRRRR.....", "....RRRRRRR.....",
        "....RRRRRRR.....", "....RRRRRRR.....", ".....RRRRR......", "......RRR.......",
        "................", "................", "................", "................"
    ],
    'food': [
        "................", "................", ".....OOOOO......", "....OOOOOOO.....",
        "...OOBOOBOOO....", "...OOOOOOOOOO...", "...OOOOOOOOOO...", "...OOBOOBOOO....",
        "....OOOOOOO.....", ".....OOOOO......", "................", "................",
        "................", "................", "................", "................"
    ],
    'scroll': [
        "................", "....kkkkkkk.....", "...kqqqqqqqk....",
        "...kqkkkkkqk....", "...kqqqqqqqqk...", "...kqkkkkkqk....",
        "...kqqqqqqqqk...", "...kqkkkkkqk....", "...kqqqqqqqqk...",
        "...kqkkkkkqk....", "...kqqqqqqqk....", "....kkkkkkk.....",
        "................", "................", "................", "................"
    ],
    'drachma': [
        "................", ".....YYYYYYY....", "....YYYnYnYYY...",
        "...YYYYnYnYYYY..", "...YYnYYYYYnYY..", "...YYYYnYnYYYY..",
        "...YYnYYYYYnYY..", "...YYYYnYnYYYY..", "...YYnYYYYYnYY..",
        "...YYYYYYYYnYY..", "....YYYYYYnYYY..", ".....YYYYYYY....",
        "................", "................", "................", "................"
    ]
};

// ─── LEVEL MAPS ───────────────────────────────────────────────────────────────
// D tiles are stripped at load time and placed dynamically once conditions met.
const mapStr1 = [
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "W...s.WWWW..........WWWWWWWWWW",
    "W.....WWWW....s.....WWWWWWWWWW",
    "W.....WWWW..........WWWWWWWWWW",
    "W.....WWWW..........WWWWWWWWWW",
    "W.....WWWW..........WWWWWWWWWW",
    "W..........WWWWWWW..WWWWWWWWWW",
    "W..........WWWWWWW..WWWWWWWWWW",
    "WWW...WWWWWWWWWWWW..WWWWWWWWWW",
    "WWW...WWWWWWWWWWWW..WW...C...W",
    "WWW...WWWWWWWWWWWW..WW.......W",
    "WWW...WWWWWWWWWWWW..WW.......W",
    "WWW...C..WWWWWWWWW...........W",
    "WWW......WWWWWWWWW...........W",
    "WWW......WWWWWWWWW...........W",
    "WWWWWWW..WWWWWWWWW...WWWWWWWWW",
    "WWWWWWW..WWWWWWWWW...WWWWWWWWW",
    "WWWWWWW..S...........WWWWWWWWW",
    "WWWWWWW......s.......WWWWWWWWW",
    "WWWWWWW..............WWWWWWWWW",
    "WWWWWWWWWWWWWWWWW....WWWWWWWWW",
    "WWWWWWWWWWWWWWWWW....WWWWWWWWW",
    "W.......C.......W....WWWWWWWWW",
    "W...............W....WWWWWWWWW",
    "W...............W....WWWWWWWWW",
    "WWWWWW...WWWWWWWW....WWWWWWWWW",
    "WWWWWW...WWWWWWWW....WWWWWWWWW",
    "WWWWWW...WWWWWWWW........WWWWW",
    "WWWWWW...WWWWWWWW........WWWWW",
    "WWWWWW...WWWWWWWW...D....WWWWW"
];

const mapStr2 = [
    "WWWWWW.U.WWWWWWWW........WWWWW",
    "WWWWWW...WWWWWWWW........WWWWW",
    "WWWWWW...WWWWWWWW...2....WWWWW",
    "WWWWWW...WWWWWWWW........WWWWW",
    "WWWWWW...WWWWWWWW........WWWWW",
    "W......C........W...WWWWWWWWWW",
    "W...............W...WWWWWWWWWW",
    "W...............W...WWWWWWWWWW",
    "WWWWWWWWWWWW....W...WWWW...WWW",
    "WWWWWWWWWWWW....W...WWWW...WWW",
    "WWWWWWWWWWWW........WWWW...WWW",
    "WWWWWWWWWWWW...............WWW",
    "WWWWWWWWWWWW........WWWW...WWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW...WWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW...WWW",
    "WWW.........2......s.......WWW",
    "WWW...s....................WWW",
    "WWW........................WWW",
    "WWW...WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWW...WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWW...WWWWWWW........WWWWWWWWW",
    "WWW...WWWWWWW........WWWWWWWWW",
    "WWW...WWWWWWW........WWWWWWWWW",
    "WWW...WWWWWWW........C........",
    "WWW...........................",
    "WWW...........................",
    "WWW...WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWW...S..................WWWWW",
    "WWW......................WWWWW",
    "WWW...........D..........WWWWW"
];

const mapStr3 = [
    "WWW...........U..........WWWWW",
    "WWW......................WWWWW",
    "WWW......................WWWWW",
    "WWWWWWWWWWWWWWWWWWWWW....WWWWW",
    "WWWWWWWWWWWWWWWWWWWWW....WWWWW",
    "WWWWWWWWWWWWWWWWWWWWW....WWWWW",
    "WWWW........3....s.......WWWWW",
    "WWWW................s....WWWWW",
    "WWWW.....................WWWWW",
    "WWWW....WWWWWWWWWWWWWWWWWWWWWW",
    "WWWW....WWWWWWWWWWWWWWWWWWWWWW",
    "WWWW....WWWWWWWWWWWWWWWWWWWWWW",
    "WWWW........C.......W........W",
    "WWWW................W........W",
    "WWWW................W........W",
    "WWWWWWWWWWWWWWWW....W........W",
    "WWWWWWWWWWWWWWWW....W....3...W",
    "WWWWWWWWWWWWWWWW....W........W",
    "WWWWWWWWWWWWWWWW....W........W",
    "WWWW................W........W",
    "WWWW................W........W",
    "WWWW...3............W........W",
    "WWWW..........................",
    "WWWWWWWWWWWWWWWWWWWWWWWW...WWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW...WWW",
    "W............CWWWWWWWWWW...WWW",
    "W.............WWWWWWWWWW...WWW",
    "W........3....WWWWWWWWWW...WWW",
    "WWWWWW.....................WWW",
    "WWWWWW.........WWWWWWWWWW..WWW"
];

const mapStr4 = [
    "WWWWWW........WWWWWWWWWW.U.WWW",
    "WWWWWW........WWWWWWWWWW...WWW",
    "WWWWWW.....................WWW",
    "WWWWWW.....................WWW",
    "WWWWWW.....................WWW",
    "WW..........................WW",
    "WW..........................WW",
    "WW..........................WW",
    "WW..........................WW",
    "WW~~~~~~~~~~~~~~~~~~~~~~~~~~WW",
    "WW~~~~~~~~~~~~~~~~~~~~~~~~~~WW",
    "WW~~~~~~~~~~~~~~~~~~~~~~~~~~WW",
    "WW~~~~~~~~~~~~~~~~~~~~~~~~~~WW",
    "WW~~~~~~~~~~~~~~~~~~~~~~~~~~WW",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const LEVELS = [mapStr1, mapStr2, mapStr3, mapStr4];

// ─── STATE ────────────────────────────────────────────────────────────────────
let currentLevel = 0;
let mapGrid = [];
let soldiers = [];
let activeEffect = null;
let cutsceneState = null;

let player = {
    x: 2, y: 1, hp: 5,
    inventory: [],
    buff: { rangeBoost: 1, movesLeft: 0 }
};

let levelState = {
    soldiersKilled: 0,
    requiredKills: 1,
    hasDrachma: false,
    drachmaChestPos: null,
    totalChests: 0,
    openedChests: 0,
    gateUnlocked: false,
    gateTilePos: null
};

let riverTick = 0;
let lastAITime = 0;
let damageFlash = 0; // countdown in frames for red vignette on hit (#39)
let gameState = 'START';
let introStartTime = 0;
let introImage = new Image();
introImage.onload = () => { introImage.isReady = true; };
introImage.onerror = () => { introImage.isReady = true; };
introImage.src = 'raw/orpheus.jpg';
let dialogueMsgs = [];
let dialogueTimer = null;
let inventoryHover = -1;

// ─── LEVEL MEMORY: snapshots persist until death/restart ─────────────────────
// Keyed by level index. Saved when player LEAVES a level.
let levelSnapshots = {};

function saveSnapshot(index) {
    levelSnapshots[index] = {
        mapGrid: mapGrid.map(row => [...row]),          // deep copy 2D array
        soldiers: soldiers.map(e => ({ ...e })),         // shallow copy each soldier
        levelState: { ...levelState }                      // flat copy of levelState
    };
}

function restoreSnapshot(index, transition) {
    const snap = levelSnapshots[index];
    mapGrid = snap.mapGrid.map(row => [...row]);
    soldiers = snap.soldiers.map(e => ({ ...e }));
    levelState = { ...snap.levelState };

    // Re-place player at the correct portal
    if (transition === 'DOWN') {
        // Coming back down: spawn near U tile
        outerU2: for (let r = 0; r < mapGrid.length; r++)
            for (let c = 0; c < mapGrid[r].length; c++)
                if (mapGrid[r][c] === 'U') { player.x = c; player.y = r + 1; break outerU2; }
    } else {
        // Coming back up: spawn near D tile (or gate pos if D already consumed)
        let placed = false;
        if (levelState.gateUnlocked && levelState.gateTilePos) {
            player.x = levelState.gateTilePos.x;
            player.y = Math.max(0, levelState.gateTilePos.y - 1);
            placed = true;
        }
        if (!placed) {
            outerD2: for (let r = 0; r < mapGrid.length; r++)
                for (let c = 0; c < mapGrid[r].length; c++)
                    if (mapGrid[r][c] === 'D') { player.x = c; player.y = r - 1; break outerD2; }
        }
    }

    // Safety: if spawn is on a wall, find nearest open tile
    if (!mapGrid[player.y]?.[player.x] || mapGrid[player.y][player.x] === 'W') {
        outerSafe2: for (let r = 0; r < mapGrid.length; r++)
            for (let c = 0; c < mapGrid[r].length; c++)
                if (mapGrid[r][c] === '.') { player.x = c; player.y = r; break outerSafe2; }
    }
}

// ─── AUDIO (#19) ─────────────────────────────────────────────────────────────
const sounds = {};
['bg0.5', 'chest', 'death', 'dissonant', 'levels', 'lyre', 'orph', 'shade', 'soldier', 'stab'].forEach(name => {
    sounds[name] = new Audio(`roar/${name}.mp3`);
});

sounds['bg0.5'].loop = true;
sounds['shade'].loop = true;
sounds['orph'].loop = true;

const AUDIO = {
    footstep() {},
    sootheChord() { sounds['lyre'].currentTime = 0; sounds['lyre'].play().catch(()=>{}); },
    shatterChord() { sounds['dissonant'].currentTime = 0; sounds['dissonant'].play().catch(()=>{}); },
    hit() { sounds['stab'].currentTime = 0; sounds['stab'].play().catch(()=>{}); },
    shadeDrain() {},
    chestOpen() { sounds['death'].currentTime = 0; sounds['death'].play().catch(()=>{}); },
    drachmaFound() { sounds['death'].currentTime = 0; sounds['death'].play().catch(()=>{}); }, 
    gateUnlock() {},
    charonAccept() {},
    levels() { sounds['levels'].currentTime = 0; sounds['levels'].play().catch(()=>{}); },
    death() { sounds['death'].currentTime = 0; sounds['death'].play().catch(()=>{}); },
    soldierDeath() { sounds['soldier'].currentTime = 0; sounds['soldier'].play().catch(()=>{}); }
};

let playingShadesWail = false;
let playingOrph = false;
let bgMusicPlaying = false;
function bfsPath(map, startX, startY, targetChar) {
    let visited = new Set();
    let queue = [{ x: startX, y: startY, path: [] }];
    while (queue.length) {
        let { x, y, path } = queue.shift();
        let key = `${x},${y}`;
        if (visited.has(key)) continue;
        visited.add(key);
        if (map[y] && map[y][x] === targetChar) return path.concat({ x, y });
        for (let [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            let nx = x + dx, ny = y + dy;
            if (ny >= 0 && ny < map.length && nx >= 0 && nx < map[0].length) {
                const ch = map[ny][nx];
                if (ch !== 'W' && ch !== 'C' && ch !== '~' && !visited.has(`${nx},${ny}`))
                    queue.push({ x: nx, y: ny, path: path.concat({ x, y }) });
            }
        }
    }
    return null;
}

function carveCorridorLShape(map, ax, ay, bx, by) {
    let x = ax;
    while (x !== bx) { if (map[ay][x] === 'W') map[ay][x] = '.'; x += bx > ax ? 1 : -1; }
    let y = ay;
    while (y !== by) { if (map[y][bx] === 'W') map[y][bx] = '.'; y += by > ay ? 1 : -1; }
}

function ensureConnectivity(map, spawnX, spawnY, targetPos) {
    if (!targetPos) return;

    // Test 1: already connected with normal player rules?
    const orig = map[targetPos.y][targetPos.x];
    map[targetPos.y][targetPos.x] = 'T';
    const alreadyOk = bfsPath(map, spawnX, spawnY, 'T');
    map[targetPos.y][targetPos.x] = orig;
    if (alreadyOk) return;

    // Test 2: connected if we treat C as passable? If yes, just remove blocking chests on that path.
    function bfsPathIgnoreChests(map, sx, sy, targetChar) {
        let visited = new Set();
        let queue = [{ x: sx, y: sy, path: [] }];
        while (queue.length) {
            let { x, y, path } = queue.shift();
            let key = `${x},${y}`;
            if (visited.has(key)) continue;
            visited.add(key);
            if (map[y]?.[x] === targetChar) return path.concat({ x, y });
            for (let [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                const nx = x + dx, ny = y + dy;
                if (ny >= 0 && ny < map.length && nx >= 0 && nx < map[0].length) {
                    const ch = map[ny][nx];
                    if (ch !== 'W' && ch !== '~' && !visited.has(`${nx},${ny}`))
                        queue.push({ x: nx, y: ny, path: path.concat({ x, y }) });
                }
            }
        }
        return null;
    }

    map[targetPos.y][targetPos.x] = 'T';
    const chestPath = bfsPathIgnoreChests(map, spawnX, spawnY, 'T');
    map[targetPos.y][targetPos.x] = orig;

    if (chestPath) {
        // Just clear the chests along this path — preserves all walls
        chestPath.forEach(({ x, y }) => {
            if (map[y][x] === 'C') map[y][x] = '.';
        });
        return;
    }

    // Last resort: L-shape wall carve (rare — only fires if walls truly isolate the exit)
    carveCorridorLShape(map, spawnX, spawnY, targetPos.x, targetPos.y);
    map[targetPos.y][targetPos.x] = 'T';
    const ok = bfsPath(map, spawnX, spawnY, 'T');
    map[targetPos.y][targetPos.x] = orig;
    if (!ok) {
        carveCorridorLShape(map, spawnX, spawnY, spawnX, targetPos.y);
        carveCorridorLShape(map, spawnX, targetPos.y, targetPos.x, targetPos.y);
    }
}

// ─── GATE CONDITIONS ──────────────────────────────────────────────────────────
function checkGateConditions() {
    if (levelState.gateUnlocked) return;
    if (levelState.soldiersKilled >= levelState.requiredKills && levelState.hasDrachma) {
        levelState.gateUnlocked = true;
        if (levelState.gateTilePos)
            mapGrid[levelState.gateTilePos.y][levelState.gateTilePos.x] = 'D';
        AUDIO.gateUnlock();
        updateDialogue('A passage reveals itself deeper below...', true); // priority
    }
}

function isNearCharon() {
    if (currentLevel !== 3) return false;
    const cx = Math.floor((mapGrid[0]?.length || 30) / 2);
    return Math.abs(player.x - cx) + Math.abs(player.y - 11) <= 3;
}

// ─── LOAD LEVEL ───────────────────────────────────────────────────────────────
function loadLevel(index, transition = 'DOWN') {
    if (index >= LEVELS.length) { gameState = 'WIN'; return; }

    // ── If we have a snapshot of this level, restore it instead of rebuilding ──
    if (levelSnapshots[index]) {
        restoreSnapshot(index, transition);
        return;
    }

    // ── Fresh load ────────────────────────────────────────────────────────────

    mapGrid = LEVELS[index].map(r => r.split(''));
    soldiers = [];

    // Spawn
    if (transition === 'DOWN') {
        if (index === 0) { player.x = 3; player.y = 1; }
        else {
            outerD: for (let r = 0; r < mapGrid.length; r++)
                for (let c = 0; c < mapGrid[r].length; c++)
                    if (mapGrid[r][c] === 'U') { player.x = c; player.y = r + 1; break outerD; }
        }
    } else {
        outerU: for (let r = 0; r < mapGrid.length; r++)
            for (let c = 0; c < mapGrid[r].length; c++)
                if (mapGrid[r][c] === 'D') { player.x = c; player.y = r - 1; break outerU; }
    }
    if (!mapGrid[player.y] || mapGrid[player.y][player.x] === 'W') {
        outerSafe: for (let r = 0; r < mapGrid.length; r++)
            for (let c = 0; c < mapGrid[r].length; c++)
                if (mapGrid[r][c] === '.') { player.x = c; player.y = r; break outerSafe; }
    }

    // Level state
    levelState = {
        soldiersKilled: 0,
        requiredKills: Math.min(1 + index, 3),
        hasDrachma: index === 3,
        drachmaChestPos: null,
        totalChests: 0,
        openedChests: 0,
        gateUnlocked: index === 3,
        gateTilePos: null
    };

    // Strip D from map, record position for dynamic placement
    if (index < 3) {
        outer: for (let r = mapGrid.length - 1; r >= 0; r--)
            for (let c = 0; c < mapGrid[r].length; c++)
                if (mapGrid[r][c] === 'D') {
                    levelState.gateTilePos = { x: c, y: r };
                    mapGrid[r][c] = '.';
                    break outer;
                }
        if (!levelState.gateTilePos) {
            // Fix #11: prefer a tile in the bottom third with open space around it
            const bottomThird = Math.floor(mapGrid.length * 2 / 3);
            outerF: for (let r = mapGrid.length - 1; r >= bottomThird; r--)
                for (let c = 1; c < mapGrid[r].length - 1; c++)
                    if (mapGrid[r][c] === '.') {
                        // Check at least 2 adjacent open tiles so gate isn't a dead pixel
                        const adj = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([dx, dy]) => mapGrid[r + dy]?.[c + dx] === '.').length;
                        if (adj >= 2) { levelState.gateTilePos = { x: c, y: r }; break outerF; }
                    }
        }
        // Last-last resort: any open tile
        if (!levelState.gateTilePos) {
            outerFF: for (let r = mapGrid.length - 1; r >= 0; r--)
                for (let c = 0; c < mapGrid[r].length; c++)
                    if (mapGrid[r][c] === '.') { levelState.gateTilePos = { x: c, y: r }; break outerFF; }
        }
    }

    ensureConnectivity(mapGrid, player.x, player.y, levelState.gateTilePos);

    // Spawn enemies
    for (let r = 0; r < mapGrid.length; r++)
        for (let c = 0; c < mapGrid[r].length; c++) {
            const ch = mapGrid[r][c];
            if (ch === 's') { soldiers.push({ x: c, y: r, type: 0, hp: 3, sleep: false, lastAttackTime: 0, tickCount: 0 }); mapGrid[r][c] = '.'; }
            else if (ch === 'S') { soldiers.push({ x: c, y: r, type: 1, hp: 3, sleep: false, lastAttackTime: 0, tickCount: 0 }); mapGrid[r][c] = '.'; }
            else if (ch === '2') { soldiers.push({ x: c, y: r, type: 2, hp: 3, sleep: false, lastAttackTime: 0, tickCount: 0 }); mapGrid[r][c] = '.'; }
            else if (ch === '3') { soldiers.push({ x: c, y: r, type: 3, hp: 5, sleep: false, lastAttackTime: 0, tickCount: 0 }); mapGrid[r][c] = '.'; }
        }
    soldiers = soldiers.filter(e => Math.abs(e.x - player.x) + Math.abs(e.y - player.y) > 2);

    // ── Drachma assignment — scan chests AFTER ensuring each one is reachable ──
    if (index < 3) {
        let chests = [];
        for (let r = 0; r < mapGrid.length; r++)
            for (let c = 0; c < mapGrid[r].length; c++)
                if (mapGrid[r][c] === 'C') chests.push({ x: c, y: r });

        // Guarantee every chest is reachable from spawn — carve if needed
        chests.forEach(chest => ensureConnectivity(mapGrid, player.x, player.y, chest));

        // Re-scan after carving (some chests may have been cleared to '.')
        chests = [];
        for (let r = 0; r < mapGrid.length; r++)
            for (let c = 0; c < mapGrid[r].length; c++)
                if (mapGrid[r][c] === 'C') { chests.push({ x: c, y: r }); levelState.totalChests++; }

        if (chests.length > 0) {
            // Fisher-Yates shuffle for unbiased random selection
            for (let i = chests.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [chests[i], chests[j]] = [chests[j], chests[i]];
            }
            levelState.drachmaChestPos = chests[0];
        } else {
            // No chests at all — skip drachma hunt, level stays beatable
            levelState.hasDrachma = true;
            levelState.drachmaChestPos = null;
        }
    }
}

loadLevel(0);

// ─── HUD ──────────────────────────────────────────────────────────────────────
function renderHUD() {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, 320, 100);

    ctx.fillStyle = C_FG;
    ctx.font = '20px "Caesar Dressing", cursive';
    ctx.textAlign = 'left';
    ctx.fillText('HP:', 10, 28);
    let full = Math.floor(player.hp), half = player.hp % 1 !== 0;
    for (let i = 0; i < full; i++) drawSprite(ctx, 'heart', 50 + i * 38, 5);
    if (half) drawSprite(ctx, 'half_heart', 50 + full * 38, 5);

    const killsLeft = levelState.requiredKills - levelState.soldiersKilled;
    ctx.font = '15px "Caesar Dressing", cursive';
    ctx.fillStyle = killsLeft <= 0 ? '#44ff44' : '#ff6644';
    ctx.fillText(killsLeft <= 0 ? '✓ Guardian slain' : `Slay ${killsLeft} guardian(s)`, 10, 55);

    ctx.fillStyle = levelState.hasDrachma ? '#ffd700' : '#555555';
    ctx.fillText(levelState.hasDrachma ? '✓ Drachma' : '? Drachma', 185, 55);

    if (player.buff.movesLeft > 0) {
        ctx.fillStyle = '#00ffff';
        ctx.fillText(`Lyre ×1.5  (${player.buff.movesLeft})`, 10, 75);
    }

    // Fix #18: gate direction compass — show arrow toward D tile once unlocked
    if (levelState.gateUnlocked && levelState.gateTilePos && currentLevel < 3) {
        const gx = levelState.gateTilePos.x - player.x;
        const gy = levelState.gateTilePos.y - player.y;
        const angle = Math.atan2(gy, gx);
        const dist = Math.round(Math.sqrt(gx * gx + gy * gy));
        const arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
        const arrowIdx = Math.round(((angle + Math.PI) / (Math.PI * 2)) * 8) % 8;
        ctx.fillStyle = '#ffd700';
        ctx.font = '15px "Caesar Dressing", cursive';
        ctx.fillText(`Gate ${arrows[arrowIdx]} ${dist} tiles`, 10, 75 + (player.buff.movesLeft > 0 ? 18 : 0));
    }
}

// ─── SPRITE ───────────────────────────────────────────────────────────────────
function drawSprite(ctx, key, x, y, scale = PIXEL_SCALE) {
    const data = SPRITES[key];
    if (!data) return;
    for (let row = 0; row < data.length; row++)
        for (let col = 0; col < data[row].length; col++) {
            const ch = data[row][col];
            if (ch !== '.') {
                ctx.fillStyle = PALETTE[ch] || C_FG;
                ctx.fillRect(Math.floor(x + col * scale), Math.floor(y + row * scale), Math.ceil(scale), Math.ceil(scale));
            }
        }
}

// ─── RENDER ───────────────────────────────────────────────────────────────────
function render() {
    ctx.fillStyle = C_BG;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    cameraX = Math.floor(player.x * TILE_SIZE - canvas.width / 2 + TILE_SIZE / 2);
    cameraY = Math.floor(player.y * TILE_SIZE - canvas.height / 2 + TILE_SIZE / 2);
    ctx.save();
    ctx.translate(-cameraX, -cameraY);

    for (let row = 0; row < mapGrid.length; row++)
        for (let col = 0; col < mapGrid[row].length; col++) {
            const ch = mapGrid[row][col];
            const px = col * TILE_SIZE, py = row * TILE_SIZE;
            if (ch !== '~') drawSprite(ctx, 'floor', px, py);
            if (ch === 'W') { ctx.fillStyle = C_BG; ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE); drawSprite(ctx, 'wall', px, py); }
            else if (ch === 'C') drawSprite(ctx, 'chest', px, py);
            else if (ch === 'D') {
                const pulse = 0.25 + 0.2 * Math.sin(Date.now() / 300);
                ctx.save(); ctx.fillStyle = `rgba(255,215,0,${pulse})`; ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 18;
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE); ctx.restore();
                drawSprite(ctx, 'well_down', px, py);
            }
            else if (ch === 'U') drawSprite(ctx, 'well_up', px, py);
            else if (ch === '~') {
                const off = Math.floor(riverTick / 10) % 2 === 0 ? 0 : 2;
                drawSprite(ctx, 'floor', px, py);
                drawSprite(ctx, 'river', px + off, py);
            }
        }

    // Charon
    if (currentLevel === 3) {
        const cx = Math.floor((mapGrid[0]?.length || 30) / 2) * TILE_SIZE;
        const cy = 11 * TILE_SIZE;
        ctx.save(); ctx.fillStyle = 'rgba(150,100,255,0.35)'; ctx.shadowColor = '#9966ff'; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.arc(cx + TILE_SIZE / 2, cy + TILE_SIZE / 2, TILE_SIZE * 0.7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        drawSprite(ctx, 'charon', cx, cy, PIXEL_SCALE);

        // Fix #14: floating label above Charon when player is nearby
        if (isNearCharon()) {
            ctx.save();
            ctx.font = `bold 13px "Caesar Dressing", cursive`;
            ctx.textAlign = 'center';
            const hasDrachma = player.inventory.some(i => i.id === 'drachma');
            ctx.fillStyle = hasDrachma ? '#ffd700' : 'rgba(200,180,255,0.85)';
            ctx.shadowColor = hasDrachma ? '#ffd700' : '#9966ff';
            ctx.shadowBlur = 8;
            ctx.fillText(hasDrachma ? 'Press G to offer drachma' : 'CHARON', cx + TILE_SIZE / 2, cy - 6);
            ctx.restore();
        }
    }

    // Enemies
    soldiers.forEach(e => {
        const px = e.x * TILE_SIZE, py = e.y * TILE_SIZE;
        ctx.save(); ctx.fillStyle = 'rgba(0,200,255,0.4)'; ctx.shadowColor = '#00ffff'; ctx.shadowBlur = 15;
        ctx.beginPath(); ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        if (e.sleep) drawSprite(ctx, 'soldier_sleep', px, py);
        else if (e.type === 0) drawSprite(ctx, 'soldier_sleep', px, py);
        else if (e.type === 1) drawSprite(ctx, 'soldier', px, py);
        else if (e.type === 2) drawSprite(ctx, 'hardy_soldier', px, py);
        else if (e.type === 3) drawSprite(ctx, 'dead_soldier', px, py);
    });

    drawSprite(ctx, 'orpheus', player.x * TILE_SIZE, player.y * TILE_SIZE);

    if (activeEffect) {
        ctx.strokeStyle = C_FG; ctx.lineWidth = PIXEL_SCALE;
        ctx.setLineDash(activeEffect.type === 2 ? [5, 10] : []);
        ctx.beginPath();
        ctx.arc(player.x * TILE_SIZE + TILE_SIZE / 2, player.y * TILE_SIZE + TILE_SIZE / 2, activeEffect.radius, 0, Math.PI * 2);
        ctx.stroke(); ctx.setLineDash([]);
    }

    ctx.restore();

    // #39 — damage flash: red vignette that fades over ~18 frames
    if (damageFlash > 0) {
        const alpha = (damageFlash / 18) * 0.55;
        const grad = ctx.createRadialGradient(
            canvas.width / 2, canvas.height / 2, canvas.height * 0.25,
            canvas.width / 2, canvas.height / 2, canvas.height * 0.85
        );
        grad.addColorStop(0, `rgba(180,0,0,0)`);
        grad.addColorStop(1, `rgba(200,0,0,${alpha})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        damageFlash--;
    }
}

// ─── DIALOGUE — priority messages push out flavour text (#6) ──────────────────
function updateDialogue(text, priority = false) {
    if (dialogueMsgs[dialogueMsgs.length - 1] === text) return;
    // Priority messages always get in; flavour can be bumped
    if (priority && dialogueMsgs.length >= 2) dialogueMsgs.shift();
    if (dialogueMsgs.length > 1) dialogueMsgs.shift();
    dialogueMsgs.push(text);
    const box = document.getElementById('dialogue-box');
    if (box) box.innerHTML = dialogueMsgs.join('<br>');
    if (!dialogueTimer) {
        dialogueTimer = setTimeout(function cd() {
            if (dialogueMsgs.length > 0) dialogueMsgs.shift();
            const b = document.getElementById('dialogue-box');
            if (b) b.innerHTML = dialogueMsgs.join('<br>');
            dialogueTimer = dialogueMsgs.length > 0 ? setTimeout(cd, 4000) : null;
        }, 4000);
    }
}

// ─── CHORDS ───────────────────────────────────────────────────────────────────
function triggerChordEffect(type, cb) {
    activeEffect = { radius: 10, type };
    let iv = setInterval(() => {
        activeEffect.radius += 10;
        if (activeEffect.radius > TILE_SIZE * 2) { clearInterval(iv); activeEffect = null; if (cb) cb(); }
    }, 40);
}

function playChord(type) {
    triggerChordEffect(type, () => {
        let text = '', acted = false;
        const range = Math.round(2 * player.buff.rangeBoost);

        if (type === 2) {
            AUDIO.sootheChord();
            text = 'You play a gentle soothing lullaby...<br>';
            soldiers.forEach(e => {
                if (Math.abs(player.x - e.x) + Math.abs(player.y - e.y) <= range) { e.sleep = true; text += 'A soul falls into peaceful slumber. '; acted = true; }
            });
            if (!acted) text += 'Nothing nearby to soothe.';
        } else if (type === 7) {
            AUDIO.shatterChord();
            text = 'You strike a dissonant chord!<br>';
            soldiers.forEach(e => {
                if (Math.abs(player.x - e.x) + Math.abs(player.y - e.y) <= range) {
                    if (e.sleep) { e.sleep = false; text += 'A soul jolts awake, enraged! '; }
                    else {
                        const rx = e.x + Math.sign(e.x - player.x);
                        const ry = e.y + Math.sign(e.y - player.y);
                        if (ry >= 0 && ry < mapGrid.length && rx >= 0 && rx < mapGrid[0].length && mapGrid[ry][rx] === '.' && !soldiers.some(o => o.x === rx && o.y === ry)) { e.x = rx; e.y = ry; }
                        if (e.type !== 0) {
                            e.hp--;
                            if (e.hp <= 0) {
                                AUDIO.soldierDeath();
                                e.dead = true; levelState.soldiersKilled++;
                                player.hp = Math.min(player.hp + 0.5, 5);
                                text += 'Scattered to dust! (+0.5 HP) ';
                                checkGateConditions();
                            } else text += 'Pushed back! ';
                        } else text += 'The shade drifts. ';
                    }
                    acted = true;
                }
            });
            soldiers = soldiers.filter(e => !e.dead);
            if (!acted) text += 'The magic echoes uselessly.';
        }

        if (player.buff.movesLeft > 0) { player.buff.movesLeft--; if (!player.buff.movesLeft) player.buff.rangeBoost = 1; }
        updateDialogue(text);
    });
}

// ─── ITEMS ────────────────────────────────────────────────────────────────────
const INVENTORY_MAX = 8;

function useItem(item, idx) {
    if (item.id === 'potion') {
        player.hp = Math.min(player.hp + 0.5, 5);
        player.inventory.splice(idx, 1);
        updateDialogue('You drink the potion. (+0.5 HP)');
        gameState = 'PLAYING';
    } else if (item.id === 'food') {
        player.buff.rangeBoost = 1.5; player.buff.movesLeft = 3;
        player.inventory.splice(idx, 1);
        updateDialogue('Your music swells with power. (Lyre ×1.5, 3 moves)');
        gameState = 'PLAYING';
    } else if (item.id === 'scroll') {
        // Fix #8: scrolls give directional hint toward drachma chest
        if (!levelState.hasDrachma && levelState.drachmaChestPos) {
            const dp = levelState.drachmaChestPos;
            const dx = dp.x - player.x, dy = dp.y - player.y;
            const hint = Math.abs(dx) >= Math.abs(dy)
                ? (dx > 0 ? 'to the east' : 'to the west')
                : (dy > 0 ? 'to the south' : 'to the north');
            updateDialogue(`The scroll glows: "The coin lies ${hint}..."`);
        } else {
            updateDialogue(`The parchment reads: "${item.label}"`);
        }
    } else if (item.id === 'drachma') {
        if (currentLevel === 3 && isNearCharon())
            updateDialogue('Offer the drachma to Charon? Press G to confirm.');
        else
            updateDialogue('This coin hums with ancient purpose...');
    }
}

// ─── CHARON SEQUENCE ──────────────────────────────────────────────────────────
function triggerCharonSequence() {
    const i = player.inventory.findIndex(x => x.id === 'drachma');
    if (i >= 0) player.inventory.splice(i, 1);
    gameState = 'CUTSCENE';
    cutsceneState = { type: 'charon', progress: 0 };
    AUDIO.charonAccept();
    updateDialogue('Charon accepts your offering...');
}

// ─── AI ───────────────────────────────────────────────────────────────────────
function hasLOS(x1, y1, x2, y2) {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    if (!steps) return true;
    for (let i = 1; i < steps; i++) {
        const cx = Math.round(x1 + (x2 - x1) * i / steps);
        const cy = Math.round(y1 + (y2 - y1) * i / steps);
        if (mapGrid[cy]?.[cx] === 'W') return false;
    }
    return true;
}

function processEnemyTurns(timestamp) {
    let dmg = 0;

    // Shade soul-drain: any shade adjacent to player for 2+ consecutive ticks drains HP (#9)
    soldiers.forEach(e => {
        if (e.type !== 0 || e.sleep) return;
        const dist = Math.abs(player.x - e.x) + Math.abs(player.y - e.y);
        if (dist <= 1) {
            e.adjacentTicks = (e.adjacentTicks || 0) + 1;
            if (e.adjacentTicks >= 2) {
                dmg += 0.5;
                e.adjacentTicks = 0; // reset so it pulses, not constant
            }
        } else {
            e.adjacentTicks = 0;
        }
    });

    soldiers.forEach(e => {
        if (e.sleep) return;
        e.tickCount = (e.tickCount || 0) + 1;
        if (e.type === 3 && e.tickCount % 2 !== 0) return; // slow

        const dist = Math.abs(player.x - e.x) + Math.abs(player.y - e.y);

        // Attack — damage scales with level (#10), capped at 2 per attacker
        if (dist === 1 && e.type !== 0) {
            const cd = 1000 + Math.random() * 500;
            if (timestamp - (e.lastAttackTime || 0) > cd) {
                e.lastAttackTime = timestamp;
                const baseDmg = e.type === 3 ? 2 : 1;
                const scaledDmg = baseDmg + Math.floor(currentLevel * 0.5); // +0.5/level rounding down
                dmg += Math.min(scaledDmg, 3); // hard cap per attacker
            }
            return;
        }

        // Shade movement (type 0 handled above for drain; movement stays)
        if (e.type === 0) {
            if (dist <= 1) return;
            if (Math.random() < 0.25) {
                const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
                const m = dirs[Math.floor(Math.random() * 4)];
                const nx = e.x + m.x, ny = e.y + m.y;
                const key = `${nx},${ny}`;
                if (ny >= 0 && ny < mapGrid.length && nx >= 0 && nx < mapGrid[0].length && mapGrid[ny][nx] === '.' && !reservedTiles.has(key) && (nx !== player.x || ny !== player.y)) { reservedTiles.add(key); e.x = nx; e.y = ny; }
            }
            return;
        }

        const chaseRange = e.type === 2 ? 10 : 6;
        if (dist <= chaseRange && hasLOS(e.x, e.y, player.x, player.y)) {
            moveSoldierTowardsPlayer(e);
        } else if (e.type === 1 && Math.random() < 0.2) {
            // Only type 1 wanders; type 2/3 hold position when out of range (#12)
            const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
            const m = dirs[Math.floor(Math.random() * 4)];
            const nx = e.x + m.x, ny = e.y + m.y;
            const key = `${nx},${ny}`;
            if (ny >= 0 && ny < mapGrid.length && nx >= 0 && nx < mapGrid[0].length && mapGrid[ny][nx] === '.' && !reservedTiles.has(key) && (nx !== player.x || ny !== player.y)) { reservedTiles.add(key); e.x = nx; e.y = ny; }
        }
    });

    // Cap total damage per tick at 3 to prevent burst spikes (#15)
    dmg = Math.min(dmg, 3);

    if (dmg > 0) {
        player.hp -= dmg;
        damageFlash = 18; // ~300ms at 60fps — red vignette (#39)
        // Audio cue — shade drain sounds different from blade hit
        const shadeDmg = soldiers.some(e => e.type === 0 && Math.abs(player.x - e.x) + Math.abs(player.y - e.y) <= 1);
        if (shadeDmg) AUDIO.shadeDrain(); else AUDIO.hit();

        // Directional feedback
        const attackers = soldiers.filter(e =>
            !e.sleep && e.type !== 0 &&
            Math.abs(player.x - e.x) + Math.abs(player.y - e.y) === 1
        );
        let dirText = '';
        if (attackers.length === 1) {
            const a = attackers[0];
            const adx = a.x - player.x, ady = a.y - player.y;
            dirText = ' from the ' + (Math.abs(adx) >= Math.abs(ady)
                ? (adx > 0 ? 'east' : 'west')
                : (ady > 0 ? 'south' : 'north'));
        }

        const dmgDisplay = Number.isInteger(dmg) ? dmg : dmg.toFixed(1);
        if (dmg <= 1) updateDialogue(`Struck${dirText}! -${dmgDisplay} HP`);
        else updateDialogue(`Overwhelmed${dirText}! -${dmgDisplay} HP`);

        if (player.hp <= 0) { AUDIO.death(); gameState = 'GAMEOVER'; updateDialogue('You have fallen... (Press R to Restart)'); }
    }
}

// Global tile-reservation set — populated each AI tick, prevents clumping (fix #4)
let reservedTiles = new Set();

function moveSoldierTowardsPlayer(e) {
    const now = performance.now();

    // Fix #2: invalidate cache if player has moved since it was computed
    if (e.cachedPath && (e.pathTargetX !== player.x || e.pathTargetY !== player.y))
        e.cachedPath = null;

    // ── Use cached path if still fresh ──
    if (e.cachedPath && e.cachedPath.length > 0 && now - (e.lastPathTime || 0) < 800) {
        const next = e.cachedPath[0];
        const key = `${next.x},${next.y}`;
        if (mapGrid[next.y]?.[next.x] === '.' && !reservedTiles.has(key)) {
            reservedTiles.add(key);
            e.x = next.x; e.y = next.y;
            e.cachedPath.shift();
        } else {
            e.cachedPath = null; // path blocked — recompute next tick
        }
        return;
    }

    // ── Full BFS recompute — depth 200 (fix #1) ──
    const targets = [[player.x + 1, player.y], [player.x - 1, player.y], [player.x, player.y + 1], [player.x, player.y - 1], [player.x, player.y]];
    let queue = [{ x: e.x, y: e.y, path: [] }];
    let visited = new Set([`${e.x},${e.y}`]);
    let fullPath = null;

    outer: while (queue.length) {
        const curr = queue.shift();
        if (curr.path.length > 200) continue; // fix #1: was 25
        const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }].sort(() => Math.random() - .5);
        for (const d of dirs) {
            const nx = curr.x + d.x, ny = curr.y + d.y;
            if (targets.some(([tx, ty]) => nx === tx && ny === ty)) { fullPath = curr.path; break outer; }
            if (ny >= 0 && ny < mapGrid.length && nx >= 0 && nx < mapGrid[0].length && mapGrid[ny][nx] === '.' && !visited.has(`${nx},${ny}`)) {
                visited.add(`${nx},${ny}`);
                queue.push({ x: nx, y: ny, path: [...curr.path, { x: nx, y: ny }] });
            }
        }
    }

    if (fullPath && fullPath.length > 0) {
        e.cachedPath = fullPath.slice(1);
        e.lastPathTime = now;
        e.pathTargetX = player.x; // fix #2: record target for cache validation
        e.pathTargetY = player.y;
        const first = fullPath[0];
        const key = `${first.x},${first.y}`;
        // fix #4: only move if tile not reserved by another soldier this tick
        if (!reservedTiles.has(key)) {
            reservedTiles.add(key);
            e.x = first.x; e.y = first.y;
        }
    } else {
        e.cachedPath = null;
        // Fallback wander — only for type 1, not 2/3 (fix #12)
        if (e.type === 1 && Math.random() < 0.2) {
            const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }].sort(() => Math.random() - .5);
            for (const d of dirs) {
                const nx = e.x + d.x, ny = e.y + d.y;
                const key = `${nx},${ny}`;
                if (ny >= 0 && ny < mapGrid.length && nx >= 0 && nx < mapGrid[0].length && mapGrid[ny][nx] === '.' && !reservedTiles.has(key) && (nx !== player.x || ny !== player.y)) { reservedTiles.add(key); e.x = nx; e.y = ny; break; }
            }
        }
    }
}

function updateRealTimeAI(ts) {
    if (ts - lastAITime > 600) {
        lastAITime = ts;
        reservedTiles = new Set(); // reset tile reservations each tick (fix #4)
        processEnemyTurns(ts);
        
        // Shades wailing logic
        let shadeNear = soldiers.some(e => e.type === 0 && Math.abs(e.x - player.x) + Math.abs(e.y - player.y) <= 15);
        if (shadeNear) {
            if (!playingShadesWail) { sounds['shade'].play().catch(()=>{}); playingShadesWail = true; }
        } else {
            if (playingShadesWail) { sounds['shade'].pause(); playingShadesWail = false; }
        }
    }
}

// ─── INPUT ────────────────────────────────────────────────────────────────────
window.addEventListener('keydown', ev => {
    if (gameState === 'GAMEOVER' && (ev.key === 'r' || ev.key === 'R')) {
        currentLevel = 0; player.hp = 5; player.inventory = []; player.buff = { rangeBoost: 1, movesLeft: 0 };
        dialogueMsgs = []; levelSnapshots = {}; damageFlash = 0;   // wipe all level memory on death
        loadLevel(0); gameState = 'PLAYING'; updateDialogue('Orpheus breathes again...'); return;
    }
    if (ev.ctrlKey && (ev.key === 'i' || ev.key === 'I')) {
        ev.preventDefault();
        if (gameState === 'PLAYING') gameState = 'INVENTORY';
        else if (gameState === 'INVENTORY') gameState = 'PLAYING';
        return;
    }
    if ((ev.key === 'g' || ev.key === 'G') && gameState === 'PLAYING') {
        if (currentLevel === 3 && isNearCharon()) {
            if (player.inventory.some(i => i.id === 'drachma')) triggerCharonSequence();
            else updateDialogue('Charon watches silently. You have nothing to offer.');
        }
        return;
    }
    if (gameState !== 'PLAYING') return;
    if (activeEffect) return;

    let nx = player.x, ny = player.y, moved = false;
    if (ev.key === 'ArrowUp' || ev.key === 'w') { ny--; moved = true; }
    if (ev.key === 'ArrowDown' || ev.key === 's') { ny++; moved = true; }
    if (ev.key === 'ArrowLeft' || ev.key === 'a') { nx--; moved = true; }
    if (ev.key === 'ArrowRight' || ev.key === 'd') { nx++; moved = true; }

    if (moved && ny >= 0 && ny < mapGrid.length && nx >= 0 && nx < mapGrid[0].length) {
        const tc = mapGrid[ny][nx];
        const enemy = soldiers.find(e => e.x === nx && e.y === ny && !e.sleep);

        if (tc === 'W') return;
        if (tc === 'D') {
            saveSnapshot(currentLevel);   // remember this level before leaving
            currentLevel++;
            loadLevel(currentLevel, 'DOWN');
            AUDIO.levels();
            updateDialogue('You descend into the dark well...');
            return;
        }
        if (tc === 'U') {
            if (currentLevel > 0) {
                saveSnapshot(currentLevel);  // remember this level before leaving
                currentLevel--;
                loadLevel(currentLevel, 'UP');
                AUDIO.levels();
                updateDialogue('You ascend back up...');
            }
            else updateDialogue('The heavy gates are sealed.'); return;
        }
        if (tc === 'C') { updateDialogue("A stone chest blocks the path. Press 'o' to open."); return; }
        if (tc === '~') { updateDialogue('The river Styx blocks your path.'); return; }

        // Push-through mechanic — direction derived cleanly from move delta (#5)
        if (enemy) {
            const pdx = nx - player.x, pdy = ny - player.y;
            const px2 = enemy.x + pdx, py2 = enemy.y + pdy;
            if (py2 >= 0 && py2 < mapGrid.length && px2 >= 0 && px2 < mapGrid[0].length && mapGrid[py2][px2] === '.' && !soldiers.some(s => s.x === px2 && s.y === py2)) { enemy.x = px2; enemy.y = py2; updateDialogue('You force your way past!'); }
            else { updateDialogue(enemy.type === 0 ? "A shade bars your way. Soothe with '2'!" : 'The soldier stands firm!'); return; }
        }

        player.x = nx; player.y = ny;
        AUDIO.footstep();
        if (player.buff.movesLeft > 0) {
            player.buff.movesLeft--;
            if (player.buff.movesLeft === 0) {
                player.buff.rangeBoost = 1;
                updateDialogue('The melody fades. Lyre returns to normal range.');
                return;
            }
        }

        if (currentLevel === 3 && isNearCharon()) {
            updateDialogue(player.inventory.some(i => i.id === 'drachma')
                ? 'Charon looms. Press G to offer the drachma.'
                : 'Charon watches silently. You have nothing to offer.'); return;
        }

        const sleeping = soldiers.find(e => e.x === nx && e.y === ny && e.sleep);
        if (sleeping) updateDialogue(sleeping.type === 0 ? 'You step over the sleeping shade.' : 'You step over the resting soldier.');
        else updateDialogue(['You wander deeper...', 'Your footsteps echo...', 'Cold stone under foot...', 'Silence and shadow...'][Math.floor(Math.random() * 4)]);
    }

    if (ev.key === 'o' || ev.key === 'O') {
        const adj = [{ x: player.x, y: player.y - 1 }, { x: player.x, y: player.y + 1 }, { x: player.x - 1, y: player.y }, { x: player.x + 1, y: player.y }];
        let opened = false;
        adj.forEach(pos => {
            if (mapGrid[pos.y]?.[pos.x] === 'C') {
                mapGrid[pos.y][pos.x] = '.'; levelState.openedChests++;
                const isDrachma = levelState.drachmaChestPos && pos.x === levelState.drachmaChestPos.x && pos.y === levelState.drachmaChestPos.y;
                const forceDrachma = levelState.totalChests > 0 && levelState.openedChests >= levelState.totalChests && !levelState.hasDrachma;
                if ((isDrachma || forceDrachma) && currentLevel < 3) {
                    if (player.inventory.length >= 8) {
                        updateDialogue('Your pockets are full! Drop something first. (Ctrl+I)');
                        // Still mark chest opened but don't give item — put drachma in next chest
                        levelState.openedChests--; // undo the count so force-drachma can retry
                        mapGrid[pos.y][pos.x] = '.'; // chest still opens visually
                        opened = true;
                        return;
                    }
                    player.inventory.push({ id: 'drachma', label: 'Golden Drachma' });
                    levelState.hasDrachma = true;
                    AUDIO.drachmaFound();
                    updateDialogue('The chest gleams — a Golden Drachma! (Ctrl+I)');
                    checkGateConditions();
                } else {
                    if (player.inventory.length >= 8) {
                        updateDialogue('Your pockets are full! (Ctrl+I to use items)');
                        opened = true;
                        return;
                    }
                    const loot = [{ id: 'potion', label: 'Health Potion' }, { id: 'food', label: 'Morsel of Bread' }, { id: 'scroll', label: 'A path lies left' }, { id: 'scroll', label: 'A passage winds right' }][Math.floor(Math.random() * 4)];
                    player.inventory.push(loot);
                    AUDIO.chestOpen();
                    updateDialogue(`Opened: ${loot.label}. (Ctrl+I)`);
                }
                opened = true;
            }
        });
        if (!opened && !moved) updateDialogue('No chest nearby to open.');
    }

    if (ev.key === '2') playChord(2);
    else if (ev.key === '7') playChord(7);
});

// ─── INVENTORY RENDER ─────────────────────────────────────────────────────────
// Items are grouped into three categories for clarity (#12)
const INV_CATEGORIES = [
    { label: 'Consumables', ids: ['potion', 'food'] },
    { label: 'Key Items', ids: ['drachma'] },
    { label: 'Scrolls', ids: ['scroll'] }
];

function getInventorySlots() {
    // Returns [{item, globalIdx}] per category in order
    const result = [];
    INV_CATEGORIES.forEach(cat => {
        const matches = player.inventory
            .map((item, i) => ({ item, globalIdx: i }))
            .filter(({ item }) => cat.ids.includes(item.id));
        if (matches.length) result.push({ catLabel: cat.label, slots: matches });
    });
    // Any item not in a category goes to a catch-all
    const knownIds = INV_CATEGORIES.flatMap(c => c.ids);
    const misc = player.inventory
        .map((item, i) => ({ item, globalIdx: i }))
        .filter(({ item }) => !knownIds.includes(item.id));
    if (misc.length) result.push({ catLabel: 'Other', slots: misc });
    return result;
}

// Flat list of {drawX, drawY, globalIdx} used by hover/click detection
let inventorySlotPositions = [];

function renderInventory() {
    ctx.fillStyle = 'rgba(0,0,0,0.93)';
    ctx.fillRect(100, 100, canvas.width - 200, canvas.height - 200);
    ctx.strokeStyle = C_FG; ctx.lineWidth = 4;
    ctx.strokeRect(100, 100, canvas.width - 200, canvas.height - 200);

    ctx.fillStyle = C_FG; ctx.font = '36px "Caesar Dressing", cursive'; ctx.textAlign = 'center';
    ctx.fillText('— INVENTORY —', canvas.width / 2, 158);
    ctx.font = '13px "Caesar Dressing", cursive'; ctx.fillStyle = '#888';
    ctx.fillText(`${player.inventory.length}/8 slots   •   Click to use   •   Ctrl+I to close`, canvas.width / 2, 180);

    inventorySlotPositions = [];

    if (!player.inventory.length) {
        ctx.fillStyle = C_FG; ctx.font = '22px "Caesar Dressing", cursive';
        ctx.fillText('Your pockets are empty.', canvas.width / 2, 280);
    } else {
        const cats = getInventorySlots();
        let cursorY = 205;
        const slotW = 110, slotH = 105;

        cats.forEach(({ catLabel, slots }) => {
            // Category header
            ctx.fillStyle = '#776633';
            ctx.font = '13px "Caesar Dressing", cursive';
            ctx.textAlign = 'left';
            ctx.fillText(catLabel.toUpperCase(), 120, cursorY + 14);
            // Divider line
            ctx.strokeStyle = '#443322'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(120, cursorY + 18); ctx.lineTo(canvas.width - 120, cursorY + 18); ctx.stroke();
            cursorY += 26;

            // Slots in this category — up to 4 per row
            const startX = 140;
            slots.forEach(({ item, globalIdx }, si) => {
                const col = si % 4, row = Math.floor(si / 4);
                const dx = startX + col * slotW, dy = cursorY + row * slotH;

                // Slot background
                ctx.fillStyle = inventoryHover === globalIdx ? 'rgba(255,215,0,0.18)' : 'rgba(255,255,255,0.04)';
                ctx.fillRect(dx - 8, dy - 4, 96, 96);
                ctx.strokeStyle = inventoryHover === globalIdx ? C_FG : '#333';
                ctx.lineWidth = 1; ctx.strokeRect(dx - 8, dy - 4, 96, 96);

                drawSprite(ctx, item.id, dx, dy + 4, 4);

                ctx.fillStyle = inventoryHover === globalIdx ? C_FG : '#cccccc';
                ctx.font = '13px "Caesar Dressing", cursive'; ctx.textAlign = 'center';
                ctx.fillText(item.label, dx + 40, dy + 86);

                inventorySlotPositions.push({ dx, dy, globalIdx });
            });

            const rows = Math.ceil(slots.length / 4);
            cursorY += rows * slotH + 10;
        });
    }

    ctx.fillStyle = '#444'; ctx.font = '13px "Caesar Dressing", cursive'; ctx.textAlign = 'center';
    ctx.fillText('Press Ctrl+I to Close', canvas.width / 2, canvas.height - 115);
}

canvas.addEventListener('mousemove', ev => {
    if (gameState !== 'INVENTORY') return;
    inventoryHover = -1;
    inventorySlotPositions.forEach(({ dx, dy, globalIdx }) => {
        if (ev.offsetX >= dx - 8 && ev.offsetX <= dx + 88 && ev.offsetY >= dy - 4 && ev.offsetY <= dy + 92)
            inventoryHover = globalIdx;
    });
});

canvas.addEventListener('click', ev => {
    if (gameState === 'INVENTORY' && inventoryHover >= 0) { useItem(player.inventory[inventoryHover], inventoryHover); inventoryHover = -1; return; }
    if (gameState === 'START') { gameState = 'PLAYING'; updateDialogue('The gates sealed behind you. Continue downward.'); }
});

// ─── GAME LOOP ────────────────────────────────────────────────────────────────
function gameLoop(ts) {
    // Fix #17: pause when tab is hidden — no AI ticks, no wasted rendering
    if (document.hidden) { requestAnimationFrame(gameLoop); return; }

    if (gameState === 'START') {
        if (!playingOrph) { sounds['orph'].play().catch(()=>{}); playingOrph = true; }
        ctx.fillStyle = C_BG; ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (introImage.isReady && introImage.width > 0) {
            const aspect = introImage.width / introImage.height;
            const canvasAspect = canvas.width / canvas.height;
            let dw, dh, dx, dy;
            if (canvasAspect > aspect) {
                dw = canvas.width; dh = canvas.width / aspect;
                dx = 0; dy = (canvas.height - dh) / 2;
            } else {
                dh = canvas.height; dw = canvas.height * aspect;
                dx = (canvas.width - dw) / 2; dy = 0;
            }
            ctx.drawImage(introImage, dx, dy, dw, dh);
        }

        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = C_FG; ctx.textAlign = 'center';
        ctx.font = '72px "Caesar Dressing", cursive';
        ctx.fillText('CALLIOPE', canvas.width / 2, canvas.height / 2 - 20);

        ctx.font = '24px "Caesar Dressing", cursive';
        ctx.fillStyle = '#cccccc';
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() / 300);
        ctx.fillText('Click to Begin the Descent...', canvas.width / 2, canvas.height / 2 + 50);
        ctx.globalAlpha = 1.0;

    } else if (gameState === 'PLAYING') {
        if (playingOrph) { sounds['orph'].pause(); sounds['orph'].currentTime = 0; playingOrph = false; }
        if (!bgMusicPlaying) { sounds['bg0.5'].play().catch(()=>{}); bgMusicPlaying = true; }
        riverTick++; updateRealTimeAI(ts); render(); renderHUD();

    } else if (gameState === 'INVENTORY') {
        render(); renderHUD(); renderInventory();

    } else if (gameState === 'CUTSCENE') {
        if (cutsceneState?.type === 'charon') {
            cutsceneState.progress += 0.008;
            render();
            ctx.fillStyle = `rgba(0,0,0,${Math.min(cutsceneState.progress, 1)})`; ctx.fillRect(0, 0, canvas.width, canvas.height);
            if (cutsceneState.progress > .4) {
                const a = Math.min((cutsceneState.progress - .4) * 3, 1);
                ctx.fillStyle = `rgba(255,215,0,${a})`; ctx.font = '32px "Caesar Dressing", cursive'; ctx.textAlign = 'center';
                ctx.fillText('The river carries you onward...', canvas.width / 2, canvas.height / 2);
            }
            if (cutsceneState.progress >= 1.5) { cutsceneState = null; gameState = 'WIN'; }
        }

    } else if (gameState === 'GAMEOVER') {
        ctx.fillStyle = C_BG; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'red'; ctx.font = '48px "Caesar Dressing", cursive'; ctx.textAlign = 'center';
        ctx.fillText('YOUR SOUL IS LOST', canvas.width / 2, canvas.height / 2 - 30);
        ctx.font = '22px "Caesar Dressing", cursive'; ctx.fillStyle = '#888';
        ctx.fillText('Press R to try again', canvas.width / 2, canvas.height / 2 + 30);

    } else if (gameState === 'WIN') {
        ctx.fillStyle = C_BG; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = C_FG; ctx.font = '52px "Caesar Dressing", cursive'; ctx.textAlign = 'center';
        ctx.fillText('EURYDICE AWAITS', canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = '24px "Caesar Dressing", cursive'; ctx.fillStyle = '#cccccc';
        ctx.fillText('Orpheus crosses the river Styx...', canvas.width / 2, canvas.height / 2 + 20);
        ctx.font = '17px "Caesar Dressing", cursive'; ctx.fillStyle = '#555';
        ctx.fillText('Refresh to play again', canvas.width / 2, canvas.height / 2 + 70);
    }

    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);