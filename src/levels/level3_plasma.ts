import type { GpuContext, Level } from "../gpu/types";
import shaderCode from "../shaders/level3_plasma.wgsl?raw";

export function createLevel3Plasma(): Level {
  let gpu!: GpuContext;

  let pipeline!: GPURenderPipeline;
  let uniformBuffer!: GPUBuffer;
  let bindGroup!: GPUBindGroup;

  let time = 0;

  return {
    id: "3",
    name: "3 — Plasma",
    hint: "Level 3: fullscreen triangle + time uniform → animated shader art.",

    init(ctx) {
      gpu = ctx;
      time = 0;

      uniformBuffer = gpu.device.createBuffer({
        size: 16,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });

      const shaderModule = gpu.device.createShaderModule({ code: shaderCode });

      pipeline = gpu.device.createRenderPipeline({
        layout: "auto",
        vertex: { module: shaderModule, entryPoint: "vs_main" },
        fragment: {
          module: shaderModule,
          entryPoint: "fs_main",
          targets: [{ format: gpu.format }],
        },
        primitive: { topology: "triangle-list" },
      });

      bindGroup = gpu.device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: uniformBuffer } }],
      });
    },

    frame(dt) {
      gpu.configureIfNeeded();
      time += dt;

      const uni = new Float32Array([gpu.canvas.width, gpu.canvas.height, time, 0]);
      gpu.device.queue.writeBuffer(uniformBuffer, 0, uni);

      const encoder = gpu.device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: gpu.context.getCurrentTexture().createView(),
            loadOp: "clear",
            storeOp: "store",
            clearValue: { r: 0.0, g: 0.0, b: 0.0, a: 1 },
          },
        ],
      });

      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bindGroup);
      pass.draw(3);
      pass.end();

      gpu.device.queue.submit([encoder.finish()]);
    },

    dispose() {
      uniformBuffer?.destroy();
    },
  };
}
