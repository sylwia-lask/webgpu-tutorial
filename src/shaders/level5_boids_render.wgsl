struct View {
  aspect: f32,
  baseSize: f32,
  _pad0: vec2f,
};

@group(0) @binding(0) var<uniform> view: View;

struct Boid {
  pos: vec2f,
  vel: vec2f,
};

@group(0) @binding(1) var<storage, read> boids: array<Boid>;

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) color: vec3f,
};

fn safeNormalize(v: vec2f) -> vec2f {
  let l2 = dot(v, v);
  if (l2 < 1e-8) { return vec2f(1.0, 0.0); }
  return v * inverseSqrt(l2);
}

fn rot(v: vec2f, dir: vec2f) -> vec2f {
  let c = dir.x;
  let s = dir.y;
  return vec2f(v.x * c - v.y * s, v.x * s + v.y * c);
}

fn palette(t: f32) -> vec3f {
  let a = vec3f(0.50, 0.50, 0.50);
  let b = vec3f(0.50, 0.50, 0.50);
  let c = vec3f(1.00, 1.00, 1.00);
  let d = vec3f(0.00, 0.10, 0.20);
  return a + b * cos(6.28318 * (c * t + d));
}

@vertex
fn vs_main(
  @builtin(vertex_index) vid: u32,
  @builtin(instance_index) iid: u32
) -> VSOut {
  let b = boids[iid];
  let heading = safeNormalize(b.vel);

  var local = vec2f(0.0);
  if (vid == 0u) {
    local = vec2f( 1.2,  0.0);   
  } else if (vid == 1u) {
    local = vec2f(-0.9,  0.55);  
  } else {
    local = vec2f(-0.9, -0.55);  
  }

  let jitter = fract(sin(f32(iid) * 12.9898) * 43758.5453);
  let size = view.baseSize * (0.85 + 0.45 * jitter);

  var p = rot(local * size, heading);
  p.x /= max(view.aspect, 1e-6);

  let world = b.pos + p;

  let speed = length(b.vel);
  let t = clamp(speed / (view.baseSize * 20.0), 0.0, 1.0);
  let col = palette(t);

  var out: VSOut;
  out.pos = vec4f(world, 0.0, 1.0);
  out.color = col;
  return out;
}

@fragment
fn fs_main(in: VSOut) -> @location(0) vec4f {
  return vec4f(in.color, 1.0);
}
