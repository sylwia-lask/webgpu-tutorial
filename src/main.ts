import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#c")!;
const hint = document.querySelector<HTMLParagraphElement>("#hint")!;

function resizeCanvasToDisplaySize(c: HTMLCanvasElement) {
  const dpr = Math.min(devicePixelRatio ?? 1, 2);
  const w = Math.floor(c.clientWidth * dpr);
  const h = Math.floor(c.clientHeight * dpr);
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
}

async function main() {
  if (!navigator.gpu) {
    hint.textContent = "WebGPU not supported in this browser.";
    throw new Error("WebGPU not supported");
  }

  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) {
    hint.textContent = "No GPU adapter available.";
    throw new Error("No adapter");
  }

  const device = await adapter.requestDevice({
  requiredLimits: {
    maxTextureDimension2D: 16384,
  },
});
  const context = canvas.getContext("webgpu")!;
  const format = navigator.gpu.getPreferredCanvasFormat();

  function configure() {
    resizeCanvasToDisplaySize(canvas);
    context.configure({
      device,
      format,
      alphaMode: "opaque",
    });
  }

  configure();
  window.addEventListener("resize", configure);

  hint.textContent =
    "✅ WebGPU ready. Next step: render pipeline (triangle)";

  function frame() {
    configure();
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        {
          view: context.getCurrentTexture().createView(),
          loadOp: "clear",
          storeOp: "store",
          clearValue: { r: 0.05, g: 0.05, b: 0.08, a: 1 },
        },
      ],
    });
    pass.end();
    device.queue.submit([encoder.finish()]);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

main().catch((err) => {
  console.error(err);
  hint.textContent =
    "❌ Failed to init WebGPU. Check console for details.";
});
