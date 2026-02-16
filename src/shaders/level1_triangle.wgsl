@vertex
fn vs_main(@location(0) inPos: vec2f) -> @builtin(position) vec4f {
  return vec4f(inPos, 0.0, 1.0);
}

@fragment
fn fs_main() -> @location(0) vec4f {
  return vec4f(0.95, 0.35, 0.20, 1.0);
}
