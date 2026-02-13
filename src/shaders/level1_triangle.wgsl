struct VSOut {
  @builtin(position) pos: vec4f,
  @location(0) color: vec3f,
};

@vertex
fn vs_main(
  @location(0) inPos: vec2f,
  @location(1) inColor: vec3f
) -> VSOut {
  var out: VSOut;
  out.pos = vec4f(inPos, 0.0, 1.0);
  out.color = inColor;
  return out;
}

@fragment
fn fs_main(@location(0) color: vec3f) -> @location(0) vec4f {
  return vec4f(color, 1.0);
}
