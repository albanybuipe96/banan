/*
 * Renders the typing hands: a hand modelled from real bone lengths, bent at its joints so that its
 * finger reaches a key, lit and seen from the typist's side. One picture for each line read:
 *
 *   file hand(0 left, 1 right) finger(-1 none, 0 little ... 4 thumb) keyX keyY
 *
 * Lengths are in key widths (19 mm). x goes right, y towards the typist, z up from the keys. The
 * model is a left hand; the right one is the same in a mirror. See docs/HANDS.md.
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { return (V){x, y, z}; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) {
  return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
}
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V norm(V a) { return mul(a, 1 / (len(a) + 1e-9f)); }
static inline V mixv(V a, V b, float t) { return add(mul(a, 1 - t), mul(b, t)); }
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float smooth(float a, float b, float x) {
  float t = clampf((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
/* two shapes run together over the width k */
static inline float join(float a, float b, float k) {
  float h = fmaxf(k - fabsf(a - b), 0) / k;
  return fminf(a, b) - h * h * k * 0.25f;
}

/* the picture: pixels to a key, and what it covers of the keyboard (the program's arguments) */
static float PX, LEFT_EDGE, TOP_EDGE, WIDE, HIGH;
/* points looked at in each pixel, across and down */
#define AA 2
/* seen from the typist's side: what is higher is seen further up */
#define TILT 0.3f

static float S = 0.8f; /* the hand's size: 1 is a large man's */

typedef struct { V a, b; float ra, rb; } Cone;

/* the distance to a cone with round ends (Inigo Quilez) */
static inline float coneDistance(const Cone *c, V p) {
  V ba = sub(c->b, c->a);
  float l2 = dot(ba, ba), rr = c->ra - c->rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  V pa = sub(p, c->a);
  float y = dot(pa, ba), z = y - l2;
  V q = sub(mul(pa, l2), mul(ba, y));
  float x2 = dot(q, q), y2 = y * y * l2, z2 = z * z * l2;
  float k = (rr > 0 ? 1 : -1) * rr * rr * x2;
  if ((z > 0 ? 1 : -1) * a2 * z2 > k) return sqrtf(x2 + z2) * il2 - c->rb;
  if ((y > 0 ? 1 : -1) * a2 * y2 < k) return sqrtf(x2 + y2) * il2 - c->ra;
  return (sqrtf(x2 * a2 * il2) + y * rr) * il2 - c->ra;
}

typedef struct {
  V joint[4]; /* knuckle, middle joint, end joint, middle of the fingertip */
  V axis[3], back[3]; /* each bone's direction, and which way its back faces */
  float r[4];
  Cone cone[6];
  V centre;
  float reach;
} Finger;

static Finger F[5];
static Cone palm[12];
static int palms, active;
static V tendon[4][2];

/* lengths of the bones, and half the widths at the joints */
static const float BONES[5][3] = {
  {1.72f, 0.98f, 0.78f}, {1.86f, 1.16f, 0.84f}, {1.94f, 1.2f, 0.86f}, {1.94f, 1.16f, 0.85f},
  {2.2f, 1.62f, 1.05f}};
static const float SIZES[5][4] = {
  {0.45f, 0.4f, 0.355f, 0.315f}, {0.5f, 0.45f, 0.4f, 0.355f}, {0.53f, 0.47f, 0.415f, 0.37f},
  {0.52f, 0.46f, 0.41f, 0.365f}, {0.62f, 0.54f, 0.5f, 0.43f}};
/* knuckles from the wrist: towards the thumb, towards the fingers, up */
static const float KNUCKLES[4][3] = {
  {-1.42f, 3.02f, -0.22f}, {-0.6f, 3.42f, 0.0f}, {0.3f, 3.62f, 0.08f}, {1.2f, 3.5f, 0.0f}};

/* Bends a finger so that its tip comes to `to`; `pole` is the side its joints stand out to. */
static void bend(int i, V from, V to, V pole, float first) {
  Finger *f = &F[i];
  float L[3];
  for (int k = 0; k < 3; k++) L[k] = BONES[i][k] * S;
  V line = sub(to, from);
  float want = len(line), lo = 0, hi = 2.3f;
  float x[4], y[4];
  for (int n = 0; n < 40; n++) {
    float at = 0, m = (lo + hi) / 2, turns[3] = {0, first * m, (i == 4 ? 0.9f : 0.62f) * m};
    x[0] = y[0] = 0;
    for (int k = 0; k < 3; k++) {
      at -= turns[k];
      x[k + 1] = x[k] + L[k] * cosf(at);
      y[k + 1] = y[k] + L[k] * sinf(at);
    }
    if (hypotf(x[3], y[3]) > want) lo = m; else hi = m;
  }
  V u = norm(line), w = norm(sub(pole, mul(u, dot(pole, u))));
  float turn = -atan2f(y[3], x[3]), c = cosf(turn), s = sinf(turn);
  for (int k = 0; k < 4; k++) {
    float a = x[k] * c - y[k] * s, b = x[k] * s + y[k] * c;
    f->joint[k] = add(from, add(mul(u, a), mul(w, b)));
    f->r[k] = SIZES[i][k] * S;
  }
  V side = norm(cross(u, w));
  for (int k = 0; k < 3; k++) {
    f->axis[k] = norm(sub(f->joint[k + 1], f->joint[k]));
    f->back[k] = norm(cross(side, f->axis[k]));
    if (i == 4) { /* a thumb's nail faces up and across, not the way it bends */
      V up = norm(v(-0.25f, 0.1f, 1));
      f->back[k] = norm(sub(up, mul(f->axis[k], dot(up, f->axis[k]))));
    }
    /* a bone is thinnest near its middle */
    float thin = (f->r[k] * 0.45f + f->r[k + 1] * 0.55f) * (k == 2 ? 1.0f : 0.93f);
    V mid = mixv(f->joint[k], f->joint[k + 1], 0.52f);
    if (k == 1) mid = add(mid, mul(f->back[k], -0.02f));
    f->cone[2 * k] = (Cone){f->joint[k], mid, f->r[k], thin};
    f->cone[2 * k + 1] = (Cone){mid, f->joint[k + 1], thin, f->r[k + 1]};
  }
  f->centre = mixv(f->joint[0], f->joint[3], 0.5f);
  f->reach = 0;
  for (int k = 0; k < 4; k++)
    f->reach = fmaxf(f->reach, len(sub(f->joint[k], f->centre)) + f->r[k]);
}

static const float HOME_X[5] = {2.25f, 3.25f, 4.25f, 5.25f, 6.12f};
#define PAD 0.36f /* the fingertip lies this far below the middle of its key */

/*
 * How the hand stands. A finger can't grow: it reaches a far key because the palm goes there. So the wrist's
 * place and turn are looked for that bring the typing finger to its key at a natural bend, while the others
 * stay where they lie as well as they can: the index and the thumb above all, which keep the hand's place
 * by the ridge on its key and the space bar.
 */
typedef struct { float x, y, turn; } Stand;
static const Stand AT_REST = {3.6f, 7.72f, 0.07f};
/* a forearm's length behind the wrist at rest */
#define ELBOW_X 2.9f
#define ELBOW_Y 17.7f
static V wrist, ahead, aside, slope;
static const V UP = {0, 0, 1};

static void stand(Stand at) {
  ahead = v(sinf(at.turn), -cosf(at.turn), 0);
  aside = v(cosf(at.turn), sinf(at.turn), 0);
  wrist = v(at.x, at.y, 1.1f);
  slope = norm(add(ahead, mul(UP, 0.13f)));
}
/* a place in the hand: towards the thumb, towards the fingers, up from the palm */
static V inHand(float a, float b, float c) {
  return add(wrist, add(mul(aside, a * S), add(mul(slope, b * S), mul(UP, c * S))));
}
static V rootOf(int i) {
  return i == 4 ? inHand(0.88f, 0.55f, -0.3f) : inHand(KNUCKLES[i][0], KNUCKLES[i][1], KNUCKLES[i][2]);
}

/* where the fingertips lie at rest, and how much it matters that each stays there */
static V homeOf(int i) {
  return i == 4 ? v(HOME_X[4], 4.42f, 0.4f * S + 0.1f)
                : v(HOME_X[i], 2.5f + PAD, 0.02f + SIZES[i][3] * S * 0.92f);
}
static const float STAYS[5] = {0.5f, 0.35f, 0.5f, 9.0f, 5.0f};

/* a finger's share of its whole length, and its angle to the hand: what it does, and what it can do */
typedef struct { float length, angle; } Reach;
static const float LONGEST = 0.93f, SHORTEST = 0.5f;
/* one that types is not curled up so much: the palm draws back from a near key */
#define TYPING_SHORTEST 0.68f
static const float SPREAD[5][2] = {{-0.62f, 0.12f}, {-0.3f, 0.03f}, {-0.16f, 0.21f}, {-0.12f, 0.5f},
                                   {0.2f, 1.25f}};
/* side by side, never across each other: the least angle between two neighbours */
#define APART 0.1f

static float boneLength(int i) { return (BONES[i][0] + BONES[i][1] + BONES[i][2]) * S; }
static Reach reachOf(int i, V tip) {
  V way = sub(tip, rootOf(i));
  return (Reach){len(way) / boneLength(i), atan2f(dot(way, aside), dot(way, ahead))};
}
/* the angle of the finger that types, which the others keep to their own side of */
static int typing = -1;
static float typingAngle;
/* the nearest place to `tip` that the finger comes to without being strained */
static V within(int i, V tip) {
  V root = rootOf(i);
  Reach r = reachOf(i, tip);
  float least = SPREAD[i][0], most = SPREAD[i][1];
  if (typing >= 0 && i < 4) {
    float side = typingAngle + (i - typing) * APART;
    if (i < typing) { most = fminf(most, side); least = fminf(least, most); }
    else { least = fmaxf(least, side); most = fmaxf(most, least); }
  }
  float angle = clampf(r.angle, least, most), z = tip.z - root.z;
  float length = clampf(r.length, SHORTEST, LONGEST) * boneLength(i);
  float flat = sqrtf(fmaxf(length * length - z * z, 0.01f));
  V to = add(root, mul(add(mul(aside, sinf(angle)), mul(ahead, cosf(angle))), flat));
  return v(to.x, to.y, tip.z);
}

static float square(float x) { return x * x; }
static float past(float x, float a, float b) { return x < a ? a - x : x > b ? x - b : 0; }

static Reach rested[5];
static float strain(Stand at, int finger, V key) {
  stand(at);
  typing = finger;
  if (finger >= 0) typingAngle = reachOf(finger, key).angle;
  float cost = 0.25f * (square(at.x - AT_REST.x) + square(at.y - AT_REST.y)) +
               2.0f * square(at.turn - AT_REST.turn);
  for (int i = 0; i < 5; i++) {
    if (i == finger) {
      Reach r = reachOf(i, key);
      cost += 4000 * (square(past(r.length, TYPING_SHORTEST, LONGEST)) +
                      square(past(r.angle, SPREAD[i][0], SPREAD[i][1])));
      /* the way is shared between the finger and the palm */
      cost += 14 * square(r.length - rested[i].length) + 3 * square(r.angle - rested[i].angle);
      continue;
    }
    V home = homeOf(i), tip = within(i, home);
    /* the thumb may slide along the space bar, but not off it */
    cost += STAYS[i] * (square(tip.x - home.x) * (i == 4 ? 0.12f : 1) + square(tip.y - home.y));
  }
  return cost;
}

/* the least strained stand, looked for in smaller and smaller steps */
static Stand standFor(int finger, V key) {
  stand(AT_REST);
  typing = -1;
  for (int i = 0; i < 5; i++) rested[i] = reachOf(i, homeOf(i));
  if (finger < 0 || finger == 4) return AT_REST;
  Stand best = AT_REST;
  float least = strain(best, finger, key);
  for (float step = 0.8f; step > 0.002f; step *= 0.7f)
    for (int again = 0; again < 12; again++) {
      Stand from = best;
      for (int n = 0; n < 27; n++) {
        Stand to = {from.x + (n % 3 - 1) * step, from.y + (n / 3 % 3 - 1) * step,
                    from.turn + (n / 9 - 1) * step * 0.3f};
        float cost = strain(to, finger, key);
        if (cost < least) { least = cost; best = to; }
      }
      if (best.x == from.x && best.y == from.y && best.turn == from.turn) break;
    }
  return best;
}

static void pose(int finger, float keyX, float keyY) {
  active = finger;
  V key = v(keyX, keyY + PAD, 0);
  if (finger >= 0 && finger < 4) key.z = SIZES[finger][3] * S * 0.92f - 0.03f;
  Stand at = standFor(finger, key);
  stand(at);
  typing = finger < 4 ? finger : -1;
  if (typing >= 0) typingAngle = reachOf(finger, key).angle;
  if (getenv("SAY")) {
    fprintf(stderr, "finger %d key %.2f %.2f: wrist %+.2f %+.2f turn %+.2f |", finger, keyX, keyY,
            at.x - AT_REST.x, at.y - AT_REST.y, at.turn - AT_REST.turn);
    for (int i = 0; i < 5; i++) {
      V tip = i == finger && i < 4 ? key : within(i, homeOf(i)), off = sub(tip, homeOf(i));
      Reach r = reachOf(i, tip);
      fprintf(stderr, " %s%.2f %+.2f (%+.2f %+.2f)", i == finger ? "*" : "", r.length, r.angle, off.x, off.y);
    }
    fprintf(stderr, "\n");
  }
  palms = 0;
  static const float ROOTS[4] = {-0.62f, -0.24f, 0.16f, 0.55f};
  for (int i = 0; i < 4; i++) {
    V knuckle = rootOf(i), tip = i == finger ? key : within(i, homeOf(i));
    if (i != finger && finger >= 0 && finger < 4) {
      /* those that stay touch their keys; one carried away from its own is held above the others */
      V off = sub(tip, homeOf(i));
      tip.z += 0.05f + 0.3f * smooth(0.15f, 0.9f, hypotf(off.x, off.y));
    }
    bend(i, knuckle, tip, UP, 1);
    V root = inHand(ROOTS[i], 0.1f, 0.02f);
    palm[palms++] = (Cone){root, knuckle, 0.6f * S, (SIZES[i][0] - 0.01f) * S};
    /* the flesh of the palm, under the bones */
    palm[palms++] = (Cone){inHand(ROOTS[i], 0.5f, -0.42f),
                           inHand(KNUCKLES[i][0], KNUCKLES[i][1] - 0.5f, -0.5f), 0.6f * S, 0.5f * S};
    tendon[i][0] = add(root, mul(UP, 0.56f * S));
    tendon[i][1] = add(knuckle, mul(UP, SIZES[i][0] * S * 0.92f));
  }
  V base = rootOf(4), thumb = within(4, homeOf(4));
  if (finger == 4) thumb.z -= 0.12f;
  bend(4, base, thumb, norm(v(0.9f, 0.25f, 0.55f)), 0.55f);
  palm[palms++] = (Cone){base, F[4].joint[1], 0.68f * S, 0.55f * S};
  for (int side = -1; side <= 1; side += 2) {
    /* the elbow hardly moves, so the wrist bends: the forearm turns half as much as the hand */
    float to = 0.5f * (at.turn + atan2f(at.x - ELBOW_X, ELBOW_Y - at.y));
    V down = v(-sinf(to), cosf(to), -0.1f), across = v(cosf(to), sinf(to), 0);
    V near = inHand(side * 0.42f, 0.0f, 0.0f);
    V far = add(add(wrist, mul(down, 5 * S)), mul(across, side * 0.62f * S));
    palm[palms++] = (Cone){near, far, 0.66f * S, 0.85f * S};
  }
}

static inline float fingerDistance(int i, V p) {
  Finger *f = &F[i];
  float rough = len(sub(p, f->centre)) - f->reach;
  if (rough > 0.6f) return rough;
  float d = 9;
  for (int k = 0; k < 6; k++) d = join(d, coneDistance(&f->cone[k], p), 0.1f);
  return d;
}

static float skin(V p, int *which) {
  float fingers = 9, hand = 9;
  *which = 0;
  for (int i = 0; i < 5; i++) {
    float d = fingerDistance(i, p);
    if (d < fingers) *which = i;
    fingers = join(fingers, d, 0.05f);
  }
  for (int i = 0; i < palms; i++) hand = join(hand, coneDistance(&palm[i], p), 0.34f);
  return join(fingers, hand, 0.24f);
}

/* where a point is on a fingertip: along it, across it and up from it, in half widths */
static V onTip(const Finger *f, V p) {
  V q = sub(p, f->joint[3]), side = cross(f->axis[2], f->back[2]);
  return mul(v(dot(q, f->axis[2]), dot(q, side), dot(q, f->back[2])), 1 / f->r[3]);
}
/* below 1 on the nail */
static float nailShape(V q) {
  float a = fabsf((q.x + 0.32f) / 1.04f), b = fabsf(q.y / 0.74f);
  return q.z < 0.1f ? 9 : powf(a, 2.6f) + powf(b, 2.6f);
}

static float line(float x, float width) { return expf(-(x * x) / (width * width)); }

/* what stands out from the skin or is folded into it: too fine to shape, but the light finds it */
static float relief(V p, int i) {
  Finger *f = &F[i];
  float h = 0;
  for (int k = 1; k < 3; k++) {
    V axis = norm(add(f->axis[k - 1], f->axis[k])), back = norm(add(f->back[k - 1], f->back[k]));
    V q = mul(sub(p, f->joint[k]), 1 / f->r[k]);
    float a = dot(q, axis), up = dot(q, back), b = dot(q, cross(axis, back));
    float there = smooth(0.15f, 0.75f, up) * expf(-a * a / 0.3f);
    if (there < 0.01f) continue;
    float bow = b * b * 0.22f, folds = 0;
    static const float AT[2][5] = {{-0.42f, -0.2f, 0.0f, 0.19f, 0.4f}, {-0.2f, 0.0f, 0.18f, 9, 9}};
    for (int n = 0; n < 5; n++) {
      float s = a - AT[k - 1][n] * (1 + 0.25f * b * b) + (n < 2 ? bow : -bow) * 0.6f +
                0.03f * sinf(b * 7 + n * 2.1f + i);
      folds += line(s, 0.05f) * (n == 2 ? 1 : 0.7f);
    }
    h -= there * folds * 0.022f * f->r[k];
  }
  V q = onTip(f, p);
  float e = nailShape(q);
  if (e < 3) h += f->r[3] * (0.035f * smooth(1.04f, 0.94f, e) - 0.05f * line(e - 1.12f, 0.1f));
  for (int n = 0; n < 4; n++) {
    V ba = sub(tendon[n][1], tendon[n][0]), pa = sub(p, tendon[n][0]);
    float t = clampf(dot(pa, ba) / dot(ba, ba), 0, 1.05f);
    float d = len(sub(pa, mul(ba, t)));
    h += 0.05f * S * expf(-d * d / 0.022f) * smooth(0.0f, 0.5f, t);
    V knuckle = sub(p, tendon[n][1]);
    h += 0.07f * S * expf(-dot(knuckle, knuckle) / 0.07f);
  }
  /* the grain of the skin */
  h += 0.0004f * sinf(p.x * 61 + 3 * sinf(p.y * 23)) * sinf(p.y * 57 + 3 * sinf(p.x * 19 + p.z * 31));
  return h;
}

static float detailed(V p) {
  int i;
  float d = skin(p, &i);
  return d - relief(p, i);
}

static V slopeAt(V p) {
  const float e = 0.006f;
  V n = v(0, 0, 0);
  static const float K[4][3] = {{1, -1, -1}, {-1, -1, 1}, {-1, 1, -1}, {1, 1, 1}};
  for (int k = 0; k < 4; k++) {
    V d = v(K[k][0], K[k][1], K[k][2]);
    n = add(n, mul(d, detailed(add(p, mul(d, e)))));
  }
  return norm(n);
}

static float shade(V p, V to, float soft) {
  float light = 1, t = 0.05f;
  int i;
  for (int n = 0; n < 36 && t < 5; n++) {
    float d = skin(add(p, mul(to, t)), &i);
    light = fminf(light, 0.5f + 0.5f * soft * d / t);
    if (light < 0.02f) return 0;
    t += clampf(d, 0.04f, 0.4f);
  }
  return smooth(0, 1, light);
}

static float open(V p, V n) {
  float dark = 0, weight = 1;
  int i;
  for (int k = 1; k <= 5; k++) {
    float h = 0.11f * k;
    dark += weight * fmaxf(h - skin(add(p, mul(n, h)), &i), 0);
    weight *= 0.72f;
  }
  return clampf(1 - 1.05f * dark, 0.12f, 1);
}

static V tint(V a, V b, float t) { return mixv(a, b, clampf(t, 0, 1)); }

static V paint(V p, V n, int i, V eye, V sun) {
  Finger *f = &F[i];
  V q = onTip(f, p);
  V colour = v(0.68f, 0.395f, 0.255f);
  /* the blood shows at the fingertips and over the joints */
  float red = 0.55f * smooth(-2.2f, 0.4f, q.x) * smooth(3, 1, len(q));
  for (int k = 0; k < 3; k++) red += 0.4f * expf(-powf(len(sub(p, f->joint[k])) / f->r[k] / 1.15f, 4));
  colour = tint(colour, v(0.66f, 0.285f, 0.19f), red * 0.7f);
  colour = mul(colour, 1 + 0.03f * sinf(p.x * 5.1f + 2 * sinf(p.y * 3.3f)) * sinf(p.y * 4.3f + p.x));
  float e = nailShape(q), nail = smooth(1.02f, 0.96f, e), gloss = 0.16f, sharp = 22;
  if (nail > 0) {
    V plate = v(0.79f, 0.46f, 0.38f);
    plate = tint(plate, v(0.86f, 0.62f, 0.54f), smooth(0.55f, 0.2f, hypotf(q.x + 1.25f, q.y * 1.1f)));
    plate = tint(plate, v(0.9f, 0.78f, 0.68f), smooth(0.4f, 0.5f, q.x + 0.28f * q.y * q.y));
    colour = tint(colour, plate, nail);
    gloss += 0.4f * nail;
    sharp += 50 * nail;
  }
  if (i == active) {
    float t = dot(sub(p, f->joint[0]), norm(sub(f->joint[3], f->joint[0])));
    float gold = 0.55f * smooth(0.0f, 1.5f, i == 4 ? t - 1.3f : t);
    colour = tint(colour, v(0.86f, 0.5f, 0.07f), gold * (1 - 0.45f * nail));
  }
  float free = open(p, n), direct = dot(n, sun), lit = shade(add(p, mul(n, 0.03f)), sun, 7);
  /* light goes a little way through skin, and comes out red where the shadow begins */
  V wrap = v(clampf((direct + 0.42f) / 1.42f, 0, 1), clampf((direct + 0.2f) / 1.2f, 0, 1),
             clampf((direct + 0.13f) / 1.13f, 0, 1));
  V sunny = v(1.5f, 1.4f, 1.26f), sky = v(0.5f, 0.55f, 0.6f), keys = v(0.24f, 0.2f, 0.17f);
  float soft = 0.25f + 0.75f * lit, above = 0.5f + 0.5f * n.z;
  V light = v(wrap.x * sunny.x * soft, wrap.y * sunny.y * soft, wrap.z * sunny.z * soft);
  V hollow = v(powf(free, 0.75f), powf(free, 1.05f), powf(free, 1.15f));
  light = add(light, v((sky.x * above + keys.x * (1 - above)) * hollow.x,
                       (sky.y * above + keys.y * (1 - above)) * hollow.y,
                       (sky.z * above + keys.z * (1 - above)) * hollow.z));
  V half = norm(add(sun, eye));
  float shine = gloss * powf(fmaxf(dot(n, half), 0), sharp) * lit;
  float edge = 0.07f * powf(1 - clampf(dot(n, eye), 0, 1), 3) * free;
  return v(colour.x * light.x * 0.74f + shine + edge, colour.y * light.y * 0.74f + shine + edge,
           colour.z * light.z * 0.74f + shine + edge);
}

static float shown(float x) { return 255 * powf(clampf(x / (1 + 0.12f * x), 0, 1), 1 / 2.2f); }

static void draw(const char *file, int mirror) {
  int w = lroundf(WIDE * PX), h = lroundf(HIGH * PX);
  unsigned char *out = calloc(w * h, 4);
  V eye = norm(v(0, TILT, 1)), sun = norm(v(mirror ? 0.42f : -0.42f, -0.5f, 1));
  float top = 3.4f;
  for (int py = 0; py < h; py++)
    for (int px = 0; px < w; px++) {
      float r = 0, g = 0, b = 0, alpha = 0, dark = 0;
      for (int s = 0; s < AA * AA; s++) {
        float x = LEFT_EDGE + (px + (s % AA + 0.5f) / AA) / PX;
        float y = TOP_EDGE + (py + (s / AA + 0.5f) / AA) / PX;
        V from = v(x, y + top * TILT, top), way = mul(eye, -1);
        float t = 0, end = top / eye.z;
        int i, hit = 0;
        for (int n = 0; n < 90 && t < end; n++) {
          float d = skin(add(from, mul(way, t)), &i);
          if (d < 0.003f) { hit = 1; break; }
          t += d * 0.92f;
        }
        if (hit) {
          V p = add(from, mul(way, t));
          V c = paint(p, slopeAt(p), i, eye, sun);
          r += shown(c.x); g += shown(c.y); b += shown(c.z);
          alpha += 1;
        } else {
          V ground = v(x, y, 0);
          /* only on the keyboard */
          if (y < 5.2f) dark += 0.42f * smooth(5.2f, 4.9f, y) * smooth(0.06f, 1, 1 - shade(ground, sun, 4));
        }
      }
      int n = AA * AA, at = 4 * (py * w + (mirror ? w - 1 - px : px));
      float cover = alpha / n, under = dark / n, all = cover + under;
      if (all <= 0) continue;
      out[at] = (r / n + 34 * under) / all;
      out[at + 1] = (g / n + 26 * under) / all;
      out[at + 2] = (b / n + 22 * under) / all;
      out[at + 3] = 255 * clampf(all, 0, 1);
    }
  FILE *f = fopen(file, "wb");
  fprintf(f, "P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n", w, h);
  fwrite(out, 4, w * h, f);
  fclose(f);
  free(out);
}

int main(int count, char **args) {
  if (count != 6) return 1;
  PX = atof(args[1]);
  LEFT_EDGE = atof(args[2]);
  TOP_EDGE = atof(args[3]);
  WIDE = atof(args[4]);
  HIGH = atof(args[5]);
  char file[400];
  int hand, finger;
  float x, y;
  while (scanf("%399s %d %d %f %f", file, &hand, &finger, &x, &y) == 5) {
    pose(finger, hand ? 13.5f - x : x, y);
    draw(file, hand);
  }
  return 0;
}
