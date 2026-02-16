import type { GpuContext, Level } from "../gpu/types";
import computeCode from "../shaders/level5_boids_compute.wgsl?raw";
import renderCode from "../shaders/level5_boids_render.wgsl?raw";

export function createLevel5Boids(): Level {
  let gpu!: GpuContext;

  const BOID_COUNT = 700;
  const BASE_SIZE = 0.028;

  let boidBuffer!: GPUBuffer;
  let paramsBuffer!: GPUBuffer;
  let viewBuffer!: GPUBuffer;

  let computePipeline!: GPUComputePipeline;
  let renderPipeline!: GPURenderPipeline;

  let computeBindGroup!: GPUBindGroup;
  let renderBindGroup!: GPUBindGroup;

  function makeInitialBoids(): Float32Array {
    const data = new Float32Array(BOID_COUNT * 4);
    for (let i = 0; i < BOID_COUNT; i++) {
      const idx = i * 4;
      data[idx + 0] = (Math.random() * 2 - 1) * 0.9;
      data[idx + 1] = (Math.random() * 2 - 1) * 0.9;

      const a = Math.random() * Math.PI * 2;
      const s = 0.25 + Math.random() * 0.35; 
      data[idx + 2] = Math.cos(a) * s;
      data[idx + 3] = Math.sin(a) * s;
    }
    return data;
  }

  function writeParams(dt: number) {
    const buf = new ArrayBuffer(64);
    const f32 = new Float32Array(buf);
    const u32 = new Uint32Array(buf);

    f32[0] = dt;

    u32[1] = BOID_COUNT;

    f32[2] = 0.06; 
    f32[3] = 0.14; 

    f32[4] = 0.22; 
    f32[5] = 0.55; 
    f32[6] = 1.25; 
    f32[7] = 0.0; 

    f32[8] = 1.35; 
    f32[9] = 0.95; 
    f32[10] = 0.75; 
    f32[11] = 0.4; 

    gpu.device.queue.writeBuffer(paramsBuffer, 0, buf);
  }

  function writeView() {
    const aspect = gpu.canvas.width / Math.max(gpu.canvas.height, 1);
    const view = new Float32Array([aspect, BASE_SIZE, 0, 0]);
    gpu.device.queue.writeBuffer(viewBuffer, 0, view);
  }

  return {
    id: "5",
    name: "5 — Boids (Compute)",
    hint: "Level 5: compute shader updates flocking; render draws cute birds (instanced triangles).",

    init(ctx) {
      gpu = ctx;

      const initial = makeInitialBoids();
      boidBuffer = gpu.device.createBuffer({
        size: initial.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
      });
      gpu.device.queue.writeBuffer(
        boidBuffer,
        0,
        initial.buffer,
        initial.byteOffset,
        initial.byteLength,
      );

      paramsBuffer = gpu.device.createBuffer({
        size: 64,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });

      viewBuffer = gpu.device.createBuffer({
        size: 16,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });

      computePipeline = gpu.device.createComputePipeline({
        layout: "auto",
        compute: {
          module: gpu.device.createShaderModule({ code: computeCode }),
          entryPoint: "main",
        },
      });

      renderPipeline = gpu.device.createRenderPipeline({
        layout: "auto",
        vertex: {
          module: gpu.device.createShaderModule({ code: renderCode }),
          entryPoint: "vs_main",
        },
        fragment: {
          module: gpu.device.createShaderModule({ code: renderCode }),
          entryPoint: "fs_main",
          targets: [{ format: gpu.format }],
        },
        primitive: { topology: "triangle-list" },
      });

      computeBindGroup = gpu.device.createBindGroup({
        layout: computePipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: paramsBuffer } },
          { binding: 1, resource: { buffer: boidBuffer } },
        ],
      });

      renderBindGroup = gpu.device.createBindGroup({
        layout: renderPipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: viewBuffer } },
          { binding: 1, resource: { buffer: boidBuffer } },
        ],
      });

      writeParams(1 / 60);
      writeView();
    },

    frame(dt) {
      gpu.configureIfNeeded();

      const stepDt = Math.min(dt, 1 / 30);
      writeParams(stepDt);
      writeView();

      const encoder = gpu.device.createCommandEncoder();

      {
        const pass = encoder.beginComputePass();
        pass.setPipeline(computePipeline);
        pass.setBindGroup(0, computeBindGroup);
        pass.dispatchWorkgroups(Math.ceil(BOID_COUNT / 256));
        pass.end();
      }

      {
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

        pass.setPipeline(renderPipeline);
        pass.setBindGroup(0, renderBindGroup);
        pass.draw(3, BOID_COUNT); 
        pass.end();
      }

      gpu.device.queue.submit([encoder.finish()]);
    },

    dispose() {
      boidBuffer?.destroy();
      paramsBuffer?.destroy();
      viewBuffer?.destroy();
    },
  };
}
