struct Params {
  dt: f32,
  count: u32,

  separationDist: f32,
  alignmentDist: f32,

  cohesionDist: f32,
  maxSpeed: f32,
  maxForce: f32,
  _pad0: f32,

  separationWeight: f32,
  alignmentWeight: f32,
  cohesionWeight: f32,
  boundsWeight: f32,
};

@group(0) @binding(0) var<uniform> p: Params;

struct Boid {
  pos: vec2f, 
  vel: vec2f,
};

@group(0) @binding(1) var<storage, read_write> boids: array<Boid>;

fn length2(v: vec2f) -> f32 { return dot(v, v); }

fn safeNormalize(v: vec2f) -> vec2f {
  let l2 = length2(v);
  if (l2 < 0.00000001) { 
    return vec2f(0.0, 0.0);
  }
  return v * inverseSqrt(l2);
}

fn clampMagnitude(v: vec2f, maxLen: f32) -> vec2f {
  let l2 = length2(v);
  if (l2 > maxLen * maxLen) {
    return safeNormalize(v) * maxLen;
  }
  return v;
}

fn wrap(pos: vec2f) -> vec2f {
  var p2 = pos;
  if (p2.x < -1.1) { p2.x =  1.1; }
  if (p2.x >  1.1) { p2.x = -1.1; }
  if (p2.y < -1.1) { p2.y =  1.1; }
  if (p2.y >  1.1) { p2.y = -1.1; }
  return p2;
}

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i >= p.count) { return; }

  let me = boids[i];
  var pos = me.pos;
  var vel = me.vel;

  var separation = vec2f(0.0);
  var alignment  = vec2f(0.0);
  var cohesion   = vec2f(0.0);

  var sepCount: f32 = 0.0;
  var aliCount: f32 = 0.0;
  var cohCount: f32 = 0.0;

  let sepD2 = p.separationDist * p.separationDist;
  let aliD2 = p.alignmentDist  * p.alignmentDist;
  let cohD2 = p.cohesionDist   * p.cohesionDist;

  for (var j: u32 = 0u; j < p.count; j = j + 1u) {
    if (j == i) { continue; }

    let other = boids[j];
    let d = other.pos - pos;
    let d2 = dot(d, d);

    if (d2 < sepD2 && d2 > 0.00000001) {
      separation -= d * inverseSqrt(d2);
      sepCount += 1.0;
    }

    if (d2 < aliD2) {
      alignment += other.vel;
      aliCount += 1.0;
    }

    if (d2 < cohD2) {
      cohesion += other.pos;
      cohCount += 1.0;
    }
  }

  var steer = vec2f(0.0);

  if (sepCount > 0.0) {
    let desired = safeNormalize(separation / sepCount) * p.maxSpeed;
    steer += clampMagnitude(desired - vel, p.maxForce) * p.separationWeight;
  }

  if (aliCount > 0.0) {
    let desired = safeNormalize(alignment / aliCount) * p.maxSpeed;
    steer += clampMagnitude(desired - vel, p.maxForce) * p.alignmentWeight;
  }

  if (cohCount > 0.0) {
    let center = cohesion / cohCount;
    let desired = safeNormalize(center - pos) * p.maxSpeed;
    steer += clampMagnitude(desired - vel, p.maxForce) * p.cohesionWeight;
  }

  let margin = 0.95;
  var bounds = vec2f(0.0);
  if (pos.x < -margin) { bounds.x += 1.0; }
  if (pos.x >  margin) { bounds.x -= 1.0; }
  if (pos.y < -margin) { bounds.y += 1.0; }
  if (pos.y >  margin) { bounds.y -= 1.0; }
  steer += bounds * p.boundsWeight;

  vel = vel + steer * p.dt;
  vel = clampMagnitude(vel, p.maxSpeed);

  pos = pos + vel * p.dt;
  pos = wrap(pos);

  boids[i].pos = pos;
  boids[i].vel = vel;
}
