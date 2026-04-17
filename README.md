# 🐾 Desktop Pet

A lightweight, animated desktop companion that lives on your screen — built with **Tauri 2**, **Rust**, and vanilla **JavaScript**. Drop a pixel-art sprite sheet and watch your pet wander, idle, and bounce around your desktop in real time.

---

## ✨ What It Does

Desktop Pet renders a transparent, always-on-top window that follows a simple **finite state machine**: your pet idles, walks left and right, gets picked up by the mouse, and falls with realistic gravity when you let go. Everything runs at native speed using `requestAnimationFrame` — no Electron, no heavy runtime.

| Feature | Details |
|---|---|
| 🎮 Sprite animation | Sprite-sheet based, configurable frames & FPS per animation |
| 🧠 Behaviour engine | FSM with Idle → Walk → Drag → Falling states |
| ⚙️ Physics | Gravity, bounce, wall collision, throw momentum |
| 🖼️ Click-through | Transparent areas pass clicks straight to the desktop |
| 🎨 Creator Dashboard | Visual UI to upload sprites, tune behaviour, preview animations |
| 📦 `.pet` file format | Export & import complete pet configs as portable zip bundles |
| 🔔 System tray | Lives quietly in the tray when not needed |

---

## 📸 Screenshots

> _Add your own screenshots or a GIF here once you build the project._

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|---|---|
| [Node.js](https://nodejs.org/) | 18 + |
| [Rust](https://rustup.rs/) | stable (via `rustup`) |
| [Tauri CLI](https://v2.tauri.app/start/prerequisites/) | 2.x (installed via npm) |

### Installation

```bash
# 1. Clone the repo
git clone https://github.com/your-username/desktop-pet.git
cd desktop-pet

# 2. Install Node dependencies
npm install

# 3. Run in development mode
npm run tauri:dev
```

The pet window and dashboard will launch automatically. Changes to the frontend reload without restarting Rust.

### Build a distributable

```bash
npm run tauri:build
```

Compiled installers are placed in `src-tauri/target/release/bundle/`.

---

## 🗂️ Project Structure

```
desktop-pet/
├── index.html               # Pet window (transparent, 200×200)
├── dashboard.html           # Creator Dashboard (960×680)
│
├── assets/
│   └── default-pet/         # Built-in cat sprite sheets + config.json
│
├── src/
│   ├── css/                 # Stylesheets
│   ├── js/
│   │   ├── pet/             # Runtime modules
│   │   │   ├── main.js          # Boot, game loop, mouse events
│   │   │   ├── stateMachine.js  # FSM — Idle / Walk / Drag / Fall
│   │   │   ├── physics.js       # Position, velocity, gravity, bounce
│   │   │   ├── spriteEngine.js  # Sprite-sheet renderer on <canvas>
│   │   │   └── monitor.js       # Screen bounds, window positioning
│   │   └── dashboard/       # Dashboard modules
│   │       ├── main.js          # Preview canvas loop
│   │       ├── assetManager.js  # Sprite upload & file handling
│   │       ├── behaviorConfig.js# Slider ↔ config binding
│   │       └── exportImport.js  # .pet export / import / save
│   └── shared/              # Shared utilities
│
├── src-tauri/
│   ├── src/main.rs          # Rust entry point
│   ├── Cargo.toml           # Rust dependencies
│   └── tauri.conf.json      # Window definitions, tray, CSP
│
└── scripts/
    ├── generate-sprites.js  # Generates placeholder sprite sheets
    └── generate-icon.js     # Generates app icon assets
```

---

## 🎨 Creating Your Own Pet

1. Open the **Creator Dashboard** from the system tray (right-click the tray icon → *Open Dashboard*).
2. Upload sprite sheets for the three animations:
   - **Idle** — standing still
   - **Walk** — moving horizontally
   - **Fall** — airborne / being thrown
3. Adjust the **frame count** and **FPS** for each animation.
4. Tune the **behaviour sliders** (walk speed, gravity, bounce, and more).
5. Hit **Save** to store your config, or **Export** to create a portable `.pet` file you can share.

### Sprite Sheet Format

Sprites are horizontal strip sheets — all frames in a single row, left to right.

```
[ frame 0 ][ frame 1 ][ frame 2 ] ...
```

Each frame must be **64 × 64 px** (the scale factor doubles the rendered size to 128 × 128). PNG with transparency is recommended.

### `.pet` File Format

A `.pet` file is a standard ZIP archive containing:

```
my-pet.pet
├── config.json      # Pet name, sprite metadata, behaviour values
└── sprites/
    ├── idle.png
    ├── walk.png
    └── fall.png
```

You can open, inspect, and edit `.pet` files with any zip tool.

---

## ⚙️ Default Behaviour Values

These are the defaults shipped with the built-in cat. All values are editable from the dashboard.

| Parameter | Default | Description |
|---|---|---|
| `walkSpeed` | `120 px/s` | Horizontal movement speed |
| `idleFrequency` | `5 s` | Max seconds before switching from idle to walk |
| `gravity` | `980 px/s²` | Downward acceleration (matches real gravity) |
| `bounceCoefficient` | `0.3` | Energy kept after hitting the floor (0 = no bounce) |
| `jumpHeight` | `80 px` | Reserved for a future jump state |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Desktop shell | [Tauri 2](https://v2.tauri.app/) |
| Backend | Rust |
| Frontend | Vanilla HTML / CSS / JavaScript |
| Pet packaging | [JSZip](https://stuk.github.io/jszip/) |
| Tray | Tauri `tray-icon` feature |
| Plugins | `tauri-plugin-fs`, `tauri-plugin-dialog`, `tauri-plugin-shell` |

No bundler, no framework, no build step on the frontend — keeping things intentionally minimal so the focus stays on the pet logic.

---

## 🤝 Contributing

Contributions are welcome! If you want to add a new behaviour state, improve the physics, or design a new default pet, feel free to open a PR.

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-idea`
3. Commit your changes: `git commit -m "feat: add jump state"`
4. Push and open a pull request

Please keep commits focused and include a short description of what changed and why.

---

## 📄 License

This project is open source. See [LICENSE](LICENSE) for details.

---

<p align="center">Made with ☕ and way too much time watching a pixel cat bounce around a screen.</p>
