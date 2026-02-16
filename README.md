# 🎮 WebGPU Tutorial

An interactive tutorial for learning WebGPU from fundamentals to advanced techniques. The project includes 5 progressive levels, each teaching a different aspect of GPU programming.

## 📋 Requirements

- **WebGPU support** — Browsers: Chrome/Edge (v113+), Firefox (nightly), Safari (v18+)
- **Node.js** (v16+) and npm — For dependency management and building

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Open the app in your browser (usually http://localhost:5173)
```

## 📚 Learning Levels

### Level 1: Triangle 🔺
Introduction to WebGPU. You'll learn:
- Creating render pipelines
- Working with vertex buffers
- Basics of WGSL (WebGPU Shading Language)
- Drawing simple geometry on canvas

**Shader:** Simple vertex and fragment shader for rendering a triangle

---

### Level 2: Gradient 🌈
Working with colors and interpolation. You'll learn:
- Passing data between shaders
- Interpolating values (lerp)
- Interaction between vertex and fragment shaders
- Creating gradient effects

**Shader:** Vertex shader returns position and color, fragment shader interpolates colors

---

### Level 3: Plasma 💜
Procedural texture generation. You'll learn:
- Noise and mathematical functions
- Time-based animation
- Creating dynamic visual effects
- Optimization techniques

**Shader:** Fragment shader using sin/cos functions to generate plasma effects

---

### Level 4: Fire 🔥
Physics simulation in shaders. You'll learn:
- Perlin noise techniques
- Smooth time-based animation
- Effect colorization based on values
- Creating realistic simulations

**Shader:** Advanced fragment shader with noise and animation for fire effects

---

### Level 5: Boids 🐦
Advanced simulation — compute shader + rendering. You'll learn:
- Compute shaders for GPU calculations
- Data synchronization between compute and render pipelines
- Geometry instancing
- Simulating behavior of many objects (flocking algorithm)

**Shaders:**
- `boids_compute.wgsl` — Calculates new positions and velocities of boids
- `boids_render.wgsl` — Renders optimized boids

---

## 🛠️ Project Structure

```
src/
├── main.ts                 # Entry point, level management
├── counter.ts             # Counter utility
├── style.css              # Global styles
│
├── gpu/
│   ├── canvas.ts          # Canvas utilities
│   └── types.ts           # TypeScript types for GPU context
│
├── levels/                # Implementation of each level
│   ├── level1_triangle.ts
│   ├── level2_gradient.ts
│   ├── level3_plasma.ts
│   ├── level4_fire.ts
│   └── level5_boids.ts
│
└── shaders/               # WGSL shaders
    ├── level1_triangle.wgsl
    ├── level2_gradient.wgsl
    ├── level3_plasma.wgsl
    ├── level4_fire.wgsl
    ├── level5_boids_compute.wgsl
    └── level5_boids_render.wgsl
```

## 📦 Technologies

- **[Vite](https://vitejs.dev/)** — Fast build tool and dev server
- **[TypeScript](https://www.typescriptlang.org/)** — Type safety for JavaScript
- **[WebGPU](https://gpuweb.github.io/gpuweb/)** — Modern GPU API
- **[Tailwind CSS](https://tailwindcss.com/)** — Utility-first CSS framework

## 🎯 Project Goals

✅ Teach WebGPU from the ground up
✅ Progressive difficulty across levels
✅ Practical examples with visual effects
✅ Well-documented code
✅ Preparation for advanced GPU programming

## 💻 Commands

```bash
# Run dev server (with hot reload)
npm run dev

# Production build
npm run build

# Preview the built bundle
npm run preview
```

## 🌍 Browser Support

| Browser | Support | Version |
|---|---|---|
| Chrome/Edge | ✅ | 113+ |
| Firefox | ⚠️ | Nightly |
| Safari | ✅ | 18+ |

## 🤝 Contributing

We welcome suggestions, additional levels, and improvements!

## 📝 License

MIT

---

**Happy GPU Programming! 🚀**
