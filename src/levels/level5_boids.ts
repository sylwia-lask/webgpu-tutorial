import type { GpuContext, Level } from "../gpu/types";
import computeCode from "../shaders/level5_boids_compute.wgsl?raw";
import renderCode from "../shaders/level5_boids_render.wgsl?raw";

export function createLevel5Boids(): Level {
  let gpu!: GpuContext;

  // Tuning
  const BOID_COUNT = 700; // 500–1200 ok; O(N^2) so don't go crazy
  const BASE_SIZE = 0.028; // visual size in clip-space

  let boidBuffer!: GPUBuffer;
  let paramsBuffer!: GPUBuffer;
  let viewBuffer!: GPUBuffer;

  let computePipeline!: GPUComputePipeline;
  let renderPipeline!: GPURenderPipeline;

  let computeBindGroup!: GPUBindGroup;
  let renderBindGroup!: GPUBindGroup;

  // Sim time (not needed but can be useful later)
  // let time = 0;

  function makeInitialBoids(): Float32Array {
    // Each boid: pos.x, pos.y, vel.x, vel.y  (4 floats = 16 bytes)
    const data = new Float32Array(BOID_COUNT * 4);
    for (let i = 0; i < BOID_COUNT; i++) {
      const idx = i * 4;
      // random in [-1,1]
      data[idx + 0] = (Math.random() * 2 - 1) * 0.9;
      data[idx + 1] = (Math.random() * 2 - 1) * 0.9;

      // random direction with small speed
      const a = Math.random() * Math.PI * 2;
      const s = 0.25 + Math.random() * 0.35; // speed in clip units/sec-ish
      data[idx + 2] = Math.cos(a) * s;
      data[idx + 3] = Math.sin(a) * s;
    }
    return data;
  }

  function writeParams(dt: number) {
    // Params layout must match WGSL Params struct.
    // We'll pack into a 64-byte aligned buffer.
    const buf = new ArrayBuffer(64);
    const f32 = new Float32Array(buf);
    const u32 = new Uint32Array(buf);

    // f32[0] dt
    f32[0] = dt;

    // u32 count at offset 4 bytes? careful:
    // Params: dt (f32), count (u32), separationDist (f32), alignmentDist (f32),
    // cohesionDist (f32), maxSpeed (f32), maxForce (f32), pad
    // separationWeight, alignmentWeight, cohesionWeight, boundsWeight
    u32[1] = BOID_COUNT;

    // distances (clip-space)
    f32[2] = 0.06; // separationDist
    f32[3] = 0.14; // alignmentDist

    f32[4] = 0.22; // cohesionDist
    f32[5] = 0.55; // maxSpeed
    f32[6] = 1.25; // maxForce
    f32[7] = 0.0; // pad

    // weights
    f32[8] = 1.35; // separationWeight
    f32[9] = 0.95; // alignmentWeight
    f32[10] = 0.75; // cohesionWeight
    f32[11] = 0.4; // boundsWeight

    gpu.device.queue.writeBuffer(paramsBuffer, 0, buf);
  }

  function writeView() {
    const aspect = gpu.canvas.width / Math.max(gpu.canvas.height, 1);
    // View struct: aspect, baseSize, pad2
    const view = new Float32Array([aspect, BASE_SIZE, 0, 0]);
    gpu.device.queue.writeBuffer(viewBuffer, 0, view);
  }

  return {
    id: "5",
    name: "5 — Boids (Compute)",
    hint: "Level 5: compute shader updates flocking; render draws cute birds (instanced triangles).",

    init(ctx) {
      gpu = ctx;

      // Storage buffer for boids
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

      // Uniform buffers
      paramsBuffer = gpu.device.createBuffer({
        size: 64,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });

      viewBuffer = gpu.device.createBuffer({
        size: 16,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
      });

      // Pipelines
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

      // Bind groups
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

      // write initial uniforms
      writeParams(1 / 60);
      writeView();
    },

    frame(dt) {
      gpu.configureIfNeeded();

      // stabilize dt
      const stepDt = Math.min(dt, 1 / 30);
      writeParams(stepDt);
      writeView();

      const encoder = gpu.device.createCommandEncoder();

      // 1) compute pass
      {
        const pass = encoder.beginComputePass();
        pass.setPipeline(computePipeline);
        pass.setBindGroup(0, computeBindGroup);
        pass.dispatchWorkgroups(Math.ceil(BOID_COUNT / 256));
        pass.end();
      }

      // 2) render pass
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
        pass.draw(3, BOID_COUNT); // 3 vertices per bird, instanced BOID_COUNT times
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
