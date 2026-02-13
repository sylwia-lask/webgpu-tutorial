import type { GpuContext, Level } from "../gpu/types";
import shaderCode from "../shaders/level2_gradient.wgsl?raw";

export function createLevel2Gradient(): Level {
  let gpu!: GpuContext;

  let pipeline!: GPURenderPipeline;
  let uniformBuffer!: GPUBuffer;
  let bindGroup!: GPUBindGroup;

  return {
    id: "2",
    name: "2 — Gradient",
    hint: "Level 2: fullscreen triangle + procedural gradient (plus a resolution uniform).",

    init(ctx) {
      gpu = ctx;

      uniformBuffer = gpu.device.createBuffer({
        size: 16,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });

      const shaderModule = gpu.device.createShaderModule({ code: shaderCode });

      pipeline = gpu.device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: shaderModule,
          entryPoint: "vs_main",
        },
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

    frame(_dt) {
      gpu.configureIfNeeded();

      const res = new Float32Array([gpu.canvas.width, gpu.canvas.height]);
      gpu.device.queue.writeBuffer(uniformBuffer, 0, res);

      const encoder = gpu.device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: gpu.context.getCurrentTexture().createView(),
            loadOp: "clear",
            storeOp: "store",
            clearValue: { r: 0.02, g: 0.02, b: 0.03, a: 1 },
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
