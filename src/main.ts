import "./style.css";
import { resizeCanvasToDisplaySize } from "./gpu/canvas";
import type { GpuContext, Level } from "./gpu/types";
import { createLevel1Triangle } from "./levels/level1_triangle";
import { createLevel2Gradient } from "./levels/level2_gradient";
import { createLevel3Plasma } from "./levels/level3_plasma";
import { createLevel4Fire } from "./levels/level4_fire";
import { createLevel5Boids } from "./levels/level5_boids";

const canvas = document.querySelector<HTMLCanvasElement>("#c")!;
const hintEl = document.querySelector<HTMLParagraphElement>("#hint")!;
const levelSelect = document.querySelector<HTMLSelectElement>("#levelSelect")!;

async function initWebGPU(): Promise<GpuContext> {
  if (!navigator.gpu) throw new Error("WebGPU not supported");

  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) throw new Error("No GPU adapter available");

  const device = await adapter.requestDevice({
    requiredLimits: { maxTextureDimension2D: 16384 },
  });

  const context = canvas.getContext("webgpu")!;
  const format = navigator.gpu.getPreferredCanvasFormat();
  const maxTex2D = device.limits.maxTextureDimension2D;

  let configured = false;

  function configureIfNeeded() {
    const changed = resizeCanvasToDisplaySize(canvas, maxTex2D, 2);
    if (!configured || changed) {
      context.configure({ device, format, alphaMode: "opaque" });
      configured = true;
    }
  }

  configureIfNeeded();
  window.addEventListener("resize", configureIfNeeded);

  console.log("WebGPU limits:", { maxTextureDimension2D: maxTex2D });

  return { device, context, format, canvas, maxTex2D, configureIfNeeded };
}

async function main() {
  let gpu: GpuContext;
  try {
    gpu = await initWebGPU();
  } catch (e) {
    console.error(e);
    hintEl.textContent = "❌ WebGPU init failed. Check console.";
    return;
  }

  const levels: Record<string, Level> = {
    "1": createLevel1Triangle(),
    "2": createLevel2Gradient(),
    "3": createLevel3Plasma(),
    "4": createLevel4Fire(),
    "5": createLevel5Boids(),
  };

  let current: Level | null = null;

  async function setLevel(id: string) {
    const next = levels[id];
    if (!next) return;

    current?.dispose?.();
    current = next;

    hintEl.textContent = "Loading…";
    await current.init(gpu);
    hintEl.textContent = current.hint;
  }

  await setLevel(levelSelect.value || "1");

  levelSelect.addEventListener("change", () => {
    void setLevel(levelSelect.value);
  });

  let lastT = performance.now();

  function frame(t: number) {
    const dt = (t - lastT) / 1000;
    lastT = t;

    current?.frame(dt);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

main();
