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

fn palette(t: f32) -> vec3f {
  let a = vec3f(0.5, 0.5, 0.5);
  let b = vec3f(0.5, 0.5, 0.5);
  let c = vec3f(1.0, 1.0, 1.0);
  let d = vec3f(0.00, 0.10, 0.20);
  return a + b * cos(6.28318 * (c * t + d));
}

@fragment
fn fs_main(in: VSOut) -> @location(0) vec4f {
  let res = max(u.resolution, vec2f(1.0));
  var p = (in.uv * 2.0 - 1.0);
  p.x *= res.x / res.y;

  let t = u.time;

  let w1 = sin(p.x * 2.0 + t * 1.3) * 0.15;
  let w2 = cos(p.y * 2.4 - t * 1.1) * 0.15;
  p += vec2f(w1, w2);

  let v =
    sin(p.x * 3.0 + t * 1.2) +
    sin(p.y * 4.0 - t * 1.4) +
    sin((p.x + p.y) * 3.0 + t * 0.9);

  let field = v / 3.0;       
  var color = palette(field + t * 0.05);

  let uv = in.uv - 0.5;
  let vig = 1.0 - smoothstep(0.2, 0.9, length(uv));
  color += vig * 0.25;

  return vec4f(color, 1.0);
}
