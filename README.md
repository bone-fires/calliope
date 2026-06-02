# 🎶 Calliope: Orpheus - The Descent

An immersive, retro-inspired HTML5 Canvas rogue-lite game themed around the Greek myth of **Orpheus** and his tragic descent into the Underworld to rescue **Eurydice**. 

Instead of traditional weapons, you play as Orpheus, wielding only your **lyre** to influence, soothe, or shatter the shades and guardians of the Underworld.

---

## 🏛️ Game Lore & Objective

> *"The gates of the Underworld have sealed behind you. Your beloved Eurydice awaits across the river Styx. With lyre in hand, you must navigate the freezing dark, soothe or defeat the guardians blocking your path, gather the ancient tribute, and convince the ferryman Charon to carry you across."*

To beat each of the **four distinct levels** and complete your descent:
1. **Slay the Guardians**: Defeat the required number of Underworld soldiers in each level.
2. **Retrieve the Tribute**: Search stone chests to find the hidden **Golden Drachma**.
3. **Descend the Wells**: Once the gate conditions are met, locate the deep well (`D`) to descend. You can always climb back up (`U`) to backtrack.
4. **Cross the Styx**: In the final level, find **Charon**, offer him the Golden Drachma, and cross the river Styx to Eurydice.

---

## 🎮 Controls & Interaction

| Key / Action | Command | Description |
| :--- | :--- | :--- |
| **`W` / `A` / `S` / `D`** or **Arrows** | **Move** | Walk in four grid directions. |
| **`2`** | **Soothe Chord** | Play a gentle lullaby putting nearby enemies into peaceful slumber in a radius. |
| **`7`** | **Dissonant Chord** | Strike a harsh chord that damages active enemies, pushes them back, and restores player HP on kill. *Warning: Wakes up sleeping enemies!* |
| **`O` / `o`** | **Open Chest** | Open a adjacent stone chest to loot items or the Golden Drachma. |
| **`Ctrl + I`** | **Inventory** | Toggle your inventory screen. |
| **`Mouse Click`** | **Use Item** | Use an item from your open inventory. |
| **`G` / `g`** | **Offer Coin** | When adjacent to Charon on Level 4, present the Golden Drachma. |
| **`R` / `r`** | **Restart** | Resurrect Orpheus upon death. |

---

## 🔮 Game Mechanics & Entities

### 1. Player Attributes & Buffs
- **Health Points (HP)**: Starts at `5.0`. Max is `5.0`. Walking over a sleeping enemy allows safe passage. Killing an enemy with a dissonant chord restores `+0.5 HP`.
- **Lyre Boost**: Triggered by consuming **Morsel of Bread**. Increases chord radius by `1.5x` for `3` turns.
- **Push-Through**: If an active enemy blocks a corridor, moving directly into them pushes them back if the tile behind them is empty, allowing you to squeeze past.

### 2. Underworld Inhabitants
- **Shade (Type 0)**: Drifting souls. If adjacent to you for **2 consecutive turns**, they drain your soul (`-0.5 HP`). They cannot be killed, but they can be put to sleep with a soothing chord (`2`).
- **Wandering Soldier (Type 1)**: Basic patrol unit. Wanders around randomly when you are out of range.
- **Hardy Soldier (Type 2)**: Elite guard with a wide detection range (`10` tiles). Holds position when you are out of range but chases aggressively in line of sight.
- **Slow Dead Soldier (Type 3)**: High HP (`5`) juggernaut that moves every alternative tick. Deals high base damage (`2`).

### 3. Underworld Artifacts & Loot
- **Health Potion**: Restores `+0.5 HP`.
- **Morsel of Bread**: Grants the **Lyre Boost** buff.
- **Ancient Scroll**: Glows with hints directing you toward the chest containing the Golden Drachma (e.g., *"The coin lies to the east..."*).
- **Golden Drachma**: The key tribute needed to pay Charon.

> [!TIP]
> **Inventory Cap**: You have a maximum of **8 item slots**. If your inventory is full, you cannot loot a chest. Press `Ctrl + I` to consume or read items to free up space.

---

## 🏗️ Architecture & Engine Design

```mermaid
graph TD
    A[front.html] --> B[style.css]
    A --> C[calliope.js]
    C --> D[State Manager]
    C --> E[Renderer / Canvas]
    C --> F[BFS Pathfinding]
    C --> G[Audio Pipeline]
    
    subgraph Assets
        H[(raw/ Images)]
        I[(roar/ Sounds)]
    end
    
    E -.-> H
    G -.-> I
```

### 🧠 Key Engine Modules in `calliope.js`

- **Dynamic Level Generator**: Loads map grids from pre-defined layout strings. Strips portals, dynamically calculates valid spawns, and guarantees connectivity using a **Breadth-First Search (BFS)** check. If a chest or exit is walled off, the engine automatically carves corridors.
- **Level Memory Snapshots**: A state storage system (`levelSnapshots`). When you climb up or down a well, the game saves the exact position of all chests, active enemies, and level states. बैकट्रैकिंग (Backtracking) works seamlessly, maintaining your progress. Memory is wiped only upon death.
- **AI Pathfinding (Cache-Validated BFS)**: Soldiers calculate optimal chase paths toward the player using a deep BFS (depth of 200 tiles). To optimize performance, paths are cached for up to `800ms` and automatically invalidated if the player changes positions.
- **Audio Pipeline**: Controls background themes (`bg0.5`, `orph`, `shade`) and sound effects (`lyre`, `dissonant`, `stab`, `death`, `levels`). Features real-time proximity triggers (e.g., the wailing of the shades gets louder when they hover nearby).
- **Red Flash Vignette**: Dynamic feedback mechanism that renders a rich radial red gradient fading out over 18 frames when the player takes damage.

---

## 📂 Project Structure

```bash
rastafaros/
├── front.html        # Game entry point & layout
├── style.css         # Styling, Caesar Dressing typography, and UI HUD overlays
├── calliope.js       # The full core game engine (1300+ lines of code)
├── orpheus.pdf       # Original game design & requirements document
├── raw/              # Pixel art and visual assets
│   ├── cerebrus.jpg
│   ├── charon.jpg
│   ├── descent.jpg
│   ├── font.jpg
│   ├── orpheus.jpg
│   ├── the bank.jpg
│   └── the gates.jpg
└── roar/             # Ambient tracks and sound effect files (MP3 format)
    ├── bg0.5.mp3
    ├── chest.mp3
    ├── death.mp3
    ├── dissonant.mp3
    ├── levels.mp3
    ├── lyre.mp3
    ├── orph.mp3
    ├── shade.mp3
    ├── soldier.mp3
    └── stab.mp3
```

---

## 🛠️ Installation & Play

1. Open **`front.html`** in any modern web browser.
2. The Caesar Dressing font will load automatically from Google Fonts.
3. Click anywhere on the splash screen to begin your descent!
