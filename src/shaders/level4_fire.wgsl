struct Uniforms {
  resolution: vec2f,
  time: f32,
  _pad: f32,
};

@group(0) @binding(0) var<uniform> u: Uniforms;

struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs_main(@builtin(vertex_index) vid: u32) -> VSOut {
  var positions = array<vec2f, 3>(
    vec2f(-1.0, -1.0),
    vec2f( 3.0, -1.0),
    vec2f(-1.0,  3.0)
  );

  var out: VSOut;
  out.pos = vec4f(positions[vid], 0.0, 1.0);
  out.uv = (positions[vid] * 0.5) + vec2f(0.5);
  return out;
}

fn hash(p: vec2f) -> f32 {
  let h = dot(p, vec2f(127.1, 311.7));
  return fract(sin(h) * 43758.5453123);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);

  let a = hash(i);
  let b = hash(i + vec2f(1.0, 0.0));
  let c = hash(i + vec2f(0.0, 1.0));
  let d = hash(i + vec2f(1.0, 1.0));

  let u = f * f * (3.0 - 2.0 * f);

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

fn fbm(p: vec2f) -> f32 {
  var v = 0.0;
  var a = 0.5;
  var f = 1.0;

  for (var i = 0; i < 5; i = i + 1) {
    v += a * noise(p * f);
    f *= 2.0;
    a *= 0.5;
  }
  return v;
}

fn firePalette(t: f32) -> vec3f {
  let c1 = vec3f(0.02, 0.01, 0.01);
  let c2 = vec3f(0.70, 0.10, 0.02);
  let c3 = vec3f(1.00, 0.45, 0.05);
  let c4 = vec3f(1.00, 0.95, 0.60);

  let x = clamp(t, 0.0, 1.0);

  if (x < 0.35) {
    return mix(c1, c2, x / 0.35);
  } else if (x < 0.70) {
    return mix(c2, c3, (x - 0.35) / 0.35);
  }
  return mix(c3, c4, (x - 0.70) / 0.30);
}

@fragment
fn fs_main(in: VSOut) -> @location(0) vec4f {
  let res = max(u.resolution, vec2f(1.0));
  let t = u.time;

  var uv = in.uv;

  var p = uv * vec2f(res.x / res.y, 1.0);

  p.y -= t * 0.8;

  let n1 = fbm(p * 3.0 + vec2f(0.0, t * 0.5));
  let n2 = fbm(p * 6.0 - vec2f(t * 0.2, 0.0));

  uv.x += (n1 - 0.5) * 0.18;
  uv.y += (n2 - 0.5) * 0.06;

  let base = pow(1.0 - uv.y, 2.2);

  let detail = fbm(vec2f(uv.x * 4.0, uv.y * 2.2 + t * 0.9) * 3.0);

  var intensity = base * (0.55 + detail * 0.75);

  let center = abs(uv.x - 0.5);
  let edge = smoothstep(0.20, 0.55, center);
  intensity *= (1.0 - edge);

  let core = smoothstep(0.20, 0.0, center) * smoothstep(0.65, 0.0, uv.y);
  intensity += core * 0.35;

  intensity += (noise(vec2f(uv.x * 20.0, uv.y * 30.0 + t * 6.0)) - 0.5) * 0.06;

  intensity = clamp(intensity, 0.0, 1.0);

  let color = firePalette(intensity);

  let smoke = smoothstep(0.2, 1.0, uv.y) * (1.0 - intensity);
  let finalColor = mix(color, vec3f(0.0, 0.0, 0.0), smoke * 0.35);

  return vec4f(finalColor, 1.0);
}
