struct Uniforms {
  resolution: vec2f, 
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

@fragment
fn fs_main(in: VSOut) -> @location(0) vec4f {
  let fragPx = in.uv * u.resolution;
  let p = fragPx / max(u.resolution, vec2f(1.0));

  let base = vec3f(p.x, p.y, 0.6);

  let centered = p - 0.5;
  let vignette = 1.0 - smoothstep(0.3, 0.9, length(centered));

  let color = base + vignette * 0.25;
  return vec4f(color, 1.0);
}
