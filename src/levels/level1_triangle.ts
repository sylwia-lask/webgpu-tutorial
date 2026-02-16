import type { GpuContext, Level } from "../gpu/types";
import shaderCode from "../shaders/level1_triangle.wgsl?raw";

export function createLevel1Triangle(): Level {
  let gpu!: GpuContext;
  let pipeline!: GPURenderPipeline;
  let vertexBuffer!: GPUBuffer;

  return {
    id: "1",
    name: "1 — Triangle",
    hint: "Level 1: classic render pipeline + vertex buffer.",

    init(ctx) {
      gpu = ctx;

      const vertices = new Float32Array([0.0, 0.6, -0.6, -0.6, 0.6, -0.6]);

      vertexBuffer = gpu.device.createBuffer({
        size: vertices.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
      });
      gpu.device.queue.writeBuffer(vertexBuffer, 0, vertices);

      const shaderModule = gpu.device.createShaderModule({ code: shaderCode });

      pipeline = gpu.device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: shaderModule,
          entryPoint: "vs_main",
          buffers: [
            {
              arrayStride: 2 * 4,
              attributes: [
                { shaderLocation: 0, offset: 0, format: "float32x2" },
              ],
            },
          ],
        },
        fragment: {
          module: shaderModule,
          entryPoint: "fs_main",
          targets: [{ format: gpu.format }],
        },
        primitive: { topology: "triangle-list" },
      });
    },

    frame(_dt) {
      gpu.configureIfNeeded();

      const encoder = gpu.device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: gpu.context.getCurrentTexture().createView(),
            loadOp: "clear",
            storeOp: "store",
            clearValue: { r: 0.05, g: 0.05, b: 0.08, a: 1 },
          },
        ],
      });

      pass.setPipeline(pipeline);
      pass.setVertexBuffer(0, vertexBuffer);
      pass.draw(3);
      pass.end();

      gpu.device.queue.submit([encoder.finish()]);
    },

    dispose() {
      vertexBuffer?.destroy();
    },
  };
}
