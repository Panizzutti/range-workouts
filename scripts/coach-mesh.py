"""Prepare the CC0 MakeHuman hm08 training suit and hands with custom articulated panels for offline playback.
Usage: python scripts/coach-mesh.py /path/to/inputs public/coach.mesh
The directory contains data/3dobjs/base.obj, data/rigs/default_weights.mhw
and data/rigs/default.mhskel, copied side by side. Requires numpy.
"""

import json
import struct
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

root = Path(sys.argv[1])
body = []
groups = defaultdict(list)
for line in (root / "base.obj").read_text().splitlines():
    if line.startswith("g "):
        g = line[2:].strip()
    if line.startswith("v "):
        body.append([float(x) / 10 for x in line.split()[1:]])
    if line.startswith("f "):
        groups[g].append([int(f.split("/")[0]) - 1 for f in line.split()[1:]])
p = np.array(body)
sk = json.loads((root / "default.mhskel").read_text())
w = json.loads((root / "default_weights.mhw").read_text())
assert w["license"] == sk["license"] == "CC0"


def joint(bone, key="head"):
    return p[sk["joints"][sk["bones"][bone][key]]].mean(0)


def boneid(name):
    side = 6 if name.endswith(".R") else 0
    for target, idx in [
        ("upperarm", 5),
        ("lowerarm", 6),
        ("finger", 7),
        ("wrist", 7),
        ("metacarpal", 7),
        ("upperleg", 8),
        ("lowerleg", 9),
        ("toe", 10),
        ("foot", 10),
    ]:
        if name.startswith(target):
            return idx + side
    if name.startswith(("pelvis", "root", "spine05")):
        return 0
    if name.startswith(("spine04", "spine03")):
        return 1
    if name.startswith(("spine01", "spine02", "shoulder", "breast", "clavicle")):
        return 2
    if name.startswith("neck"):
        return 3
    return 4


wt = np.zeros((len(p), 17))
for name, pairs in w["weights"].items():
    for idx, weight in pairs:
        wt[idx, boneid(name)] += weight


# One Catmull-Clark pass on the full-length compression garment
def subdivide(verts, faces):
    edges = defaultdict(list)
    neighbors = defaultdict(list)
    centers = []
    for i, face in enumerate(faces):
        centers.append(verts[face].mean(0))
        for a, b in zip(face, face[1:] + face[:1]):
            e = (min(a, b), max(a, b))
            edges[e].append(i)
            neighbors[a].append((b, i))
    final = []
    extra = []
    lookup = {}
    for i, v in enumerate(verts):
        near = neighbors[i]
        n = len(near)
        face = np.mean([centers[f] for _, f in near], 0)
        edge = np.mean([verts[j] for j, f in near], 0)
        final.append(v if n < 3 else (face + edge + (n - 2) * v) / n)
    for (a, b), ids in edges.items():
        lookup[(a, b)] = lookup[(b, a)] = len(final)
        final.append(np.mean([verts[a], verts[b]] + [centers[i] for i in ids], 0))
    n = len(final)
    for i, f in enumerate(faces):
        for j, k in enumerate(f):
            extra.append([k, lookup[k, f[(j + 1) % len(f)]], n + i, lookup[k, f[j - 1]]])
    return np.array(final + centers), extra


# The byte id in the final column is the index in src/data/types.ts, plus one.
# These are surface illustrations for a training suit, not internal anatomy.
muscles = [
    "neck",
    "traps",
    "shoulders",
    "chest",
    "biceps",
    "triceps",
    "forearms",
    "hands",
    "lats",
    "upper back",
    "lower back",
    "abs",
    "obliques",
    "glutes",
    "hip flexors",
    "adductors",
    "abductors",
    "quads",
    "hamstrings",
    "calves",
    "shins",
    "feet",
]
mesh = []
tris = []


def vert(v, pigment, region=None):
    weights = v[3:]
    idx = np.argsort(weights)[::-1][:4]
    ww = weights[idx]
    assert ww.sum() > 0
    ww = np.rint(ww / ww.sum() * 255).astype(int)
    ww[0] += 255 - ww.sum()
    mesh.append(
        struct.pack(
            "<hhh4B4BBB",
            *np.rint(v[:3] * 10000).astype(int),
            *idx,
            *ww,
            pigment,
            muscles.index(region) + 1 if region else 0,
        )
    )
    return len(mesh) - 1


def part(faces, subdiv=False):
    ids = sorted({i for face in faces for i in face})
    remap = {v: i for i, v in enumerate(ids)}
    mapped = [[remap[x] for x in f] for f in faces]
    verts = np.concatenate([p[ids], wt[ids]], axis=1)
    if subdiv:
        verts, mapped = subdivide(verts, mapped)
    return verts, np.array([[f[0], f[i], f[i + 1]] for f in mapped for i in range(1, len(f) - 1)])


def tube(rows, segments):
    """Loft elliptical cross sections. Rows specify height, width-radius,
    z-center, z-radius, jaw profile, finish and weight of the head joint."""
    for k, (y, rx, z, rz, tilt, mat, head) in enumerate(rows):
        for j in range(segments):
            theta = j * 2 * np.pi / segments
            c = np.cos(theta)
            s = np.sin(theta)
            v = np.zeros(20)
            v[:3] = [rx * s, y - tilt * c, z + rz * c]
            v[6] = 1 - head
            v[7] = head
            a = vert(v, mat, "neck" if mat == 4 else None)
            if not k:
                continue
            b = a + 1 if j < segments - 1 else a + 1 - segments
            tris.extend([(a - segments, b - segments, a), (a, b - segments, b)])


# High collar. The shell's tapered chin and temple caps mark gaze
# from the front and back without eyelids, a mouth, ears or hair.
tube(
    [
        (0.539, 0.044, 0.024, 0.044, 0, 4, 0.00),
        (0.595, 0.058, 0.027, 0.057, 0.003, 4, 0.00),
        (0.604, 0.058, 0.029, 0.057, 0.003, 4, 0.00),
        (0.618, 0.053, 0.031, 0.053, 0.004, 4, 0.00),
        (0.651, 0.053, 0.036, 0.053, 0.004, 4, 0.06),
        (0.682, 0.063, 0.042, 0.058, 0.002, 4, 0.38),
        (0.700, 0.048, 0.045, 0.045, 0, 4, 0.68),
    ],
    32,
)
tube(
    [
        (0.631, 0.000, 0.107, 0.000, 0.000, 1, 1),
        (0.637, 0.023, 0.102, 0.018, 0.005, 1, 1),
        (0.651, 0.047, 0.093, 0.038, 0.015, 1, 1),
        (0.671, 0.061, 0.079, 0.063, 0.025, 1, 1),
        (0.690, 0.071, 0.061, 0.087, 0.024, 1, 1),
        (0.714, 0.080, 0.052, 0.098, 0.019, 1, 1),
        (0.741, 0.082, 0.050, 0.101, 0.010, 1, 1),
        (0.765, 0.082, 0.048, 0.097, 0.003, 1, 1),
        (0.789, 0.078, 0.048, 0.090, 0.000, 1, 1),
        (0.810, 0.069, 0.048, 0.079, 0.000, 1, 1),
        (0.828, 0.054, 0.049, 0.063, 0.000, 1, 1),
        (0.840, 0.035, 0.048, 0.041, 0.000, 1, 1),
        (0.847, 0.017, 0.048, 0.021, 0.000, 1, 1),
        (0.849, 0.000, 0.048, 0.000, 0.000, 1, 1),
    ],
    48,
)


# Circular temple joints and a tapered chin mark direction.
def joint_cap(center, radii, bone, pigment, region, axis=None):
    angle = np.linspace(0, 2 * np.pi, 20, endpoint=False)
    for k, beta in enumerate(np.linspace(-np.pi / 2, np.pi / 2, 13)):
        for j, theta in enumerate(angle):
            q = np.zeros(20)
            c = np.cos(beta)
            t = radii * np.array([np.sin(theta) * c, np.sin(beta), np.cos(theta) * c])
            if axis is not None:
                t = t + axis * (axis @ t) * 0.80
            q[:3] = center + t
            q[3 + bone] = 1
            a = vert(q, pigment, region)
            if k:
                b = a + 1 if j < 19 else a + 1 - 20
                tris.extend([(a - 20, b - 20, a), (a, b - 20, b)])


for sign in [1, -1]:

    def cap(x, y, z, rx, ry, rz, mat, sign=sign):
        joint_cap(np.array([sign * x, y, z]), np.array([rx, ry, rz]), 4, mat, None)

    cap(0.076, 0.723, 0.032, 0.009, 0.021, 0.020, 7)
    cap(0.081, 0.723, 0.032, 0.005, 0.016, 0.016, 2)
    cap(0.085, 0.723, 0.032, 0.002, 0.006, 0.006, 5)
    # A cuff joins the sleeve with the glove through the range of
    # hand and grip orientations.
    tag = ".L" if sign == 1 else ".R"
    wrist = joint("wrist" + tag)
    fore = wrist - joint("lowerarm01" + tag)
    fore /= np.linalg.norm(fore)
    joint_cap(wrist + fore * 0.003, np.full(3, 0.026), 6 if sign == 1 else 12, 7, "hands", fore)
    # Interior hinges maintain the rounded joint silhouette in deep bends.
    joint_cap(joint("lowerarm01" + tag), np.full(3, 0.032), 6 if sign == 1 else 12, 0, None)
    joint_cap(joint("lowerleg01" + tag), np.full(3, 0.042), 9 if sign == 1 else 15, 0, None)
    joint_cap(joint("upperarm01" + tag), np.full(3, 0.044), 5 if sign == 1 else 11, 1, "shoulders")

# Use the original rigged hand topology for dynamic grips.
hands = [
    f
    for f in groups["body"]
    if abs(p[f].mean(0)[0]) > 0.383 and p[f].mean(0)[2] > 0.130 and p[f].mean(0)[1] < 0.283
]
hv, hf = part(hands)
start = len(mesh)
for v in hv:
    if np.argmax(v[3:]) not in [6, 7, 12, 13]:
        v[3:] = 0
        v[3 + (7 if v[0] > 0 else 13)] = 1
    vert(v, 3, "hands")
tris.extend(hf + start)

verts, faces = part(groups["helper-tights"], True)


# Split long triangle edges before embossing so contours stay smooth on
# lower-density parts of the garment. Reuse shared midpoints exactly.
def refine(verts, faces):
    allv = list(verts)
    edges = {}

    def mid(a, b):
        key = (min(a, b), max(a, b))
        if key in edges:
            return edges[key]
        da = verts[a, :3] - verts[b, :3]
        if da @ da < 0.019**2:
            m = -1
        else:
            m = len(allv)
            allv.append((verts[a] + verts[b]) * 0.5)
        edges[key] = m
        return m

    out = []
    for a, b, c in faces:
        i, j, k = mid(a, b), mid(b, c), mid(c, a)
        if i < 0 and j < 0 and k < 0:
            out.append((a, b, c))
            continue
        if i >= 0 and j >= 0 and k >= 0:
            out.extend([(a, i, k), (i, b, j), (k, j, c), (i, j, k)])
            continue
        while i < 0 or k >= 0:
            a, b, c = b, c, a
            i, j, k = j, k, i
        if j < 0:
            out.extend([(a, i, c), (i, b, c)])
        else:
            out.extend([(a, i, c), (i, j, c), (i, b, j)])
    return np.array(allv), np.array(out)


verts, faces = refine(verts, faces)

X, Y, Z = verts[:, :3].T * 1000
A = np.abs(X)
weights = verts[:, 3:]


def field(*ds):
    return np.minimum.reduce(ds)


def g(t):
    return np.exp(-t * t)


def limb(start, end):
    delta = np.array(end) - start
    return ((np.c_[A, Y, Z] - start) @ delta) / np.linalg.norm(delta)


def arm_distance(start, end):
    # Signed outside arm axis in the neutral bind pose.
    dx, dy, _ = np.array(end) - start
    return ((A - start[0]) * (-dy) + (Y - start[1]) * dx) / np.hypot(dx, dy)


S, E, W = [joint(name + ".L") * 1000 for name in ["upperarm01", "lowerarm01", "wrist"]]
upper = limb(S, E)
side = arm_distance(S, E)
fore = limb(E, W)
leg = A - (113 + (0.1 * (45 - Y)) + np.maximum(0, -Y - 300) * 0.061)
# Fit a more athletic torso, smooth the line of the vest and inset
# the waist. Preserve lengths and the grip and support locations.
trunk = weights[:, :3].sum(1)
waist = g((Y - 235) / 144)
chest = g((Y - 428) / 95)
verts[:, 0] *= 1 + (0.11 * chest - 0.09 * waist - 0.087 * g((Y - 36) / 95)) * trunk
# The suit falls smoothly from the collarbone through the abdominal panels.
front = (
    np.interp(Y, [130, 210, 290, 370, 415, 472, 525], [118, 126, 126, 122, 123, 128, 112])
    - A * A * 0.0032
)
blend = (
    np.clip((Z - 61) / 46, 0, 1) * trunk * np.clip((Y - 97) / 90, 0, 1) * np.clip((568 - Y) / 46, 0, 1)
)
verts[:, 2] += ((front - Z) * 0.00096) * blend
toe = weights[:, [10, 16]].sum(1)
verts[:, 1] -= 0.007 * toe * np.clip((-Y - 774) / 22, 0, 1)
verts[:, 1] = np.maximum(-0.821, verts[:, 1])
normals = np.zeros_like(verts[:, :3])
v0, v1, v2 = verts[faces, :3].transpose(1, 0, 2)
area = np.cross(v1 - v0, v2 - v0)
for i in range(3):
    np.add.at(normals, faces[:, i], area)
normals /= np.maximum(1e-8, np.linalg.norm(normals, axis=1)[:, None])
# Define fitted panels in mm on the rest mesh. Center ridges and
# joint clearances are built into the pattern rather than painted.
codes = [(0, None)]
fields = [np.zeros_like(X)]
relief = [0.0]


def panel(region, pigment, height, *ds):
    codes.append((pigment, region))
    fields.append(field(*ds))
    relief.append(height)


# Upper trunk. Pectoral panels, four paired abdominal sections and
# obliques with a curved seam following the lower rib cage.
panel("neck", 4, 1, Y - 564, 65 - A)
# Pale backing beneath chest and abdominal seams. Keep a single border
# color across tight corners at the center line of the torso.
panel(None, 9, 0, Y - 118, 422 - Y, 98 - A, Z - 56, np.full_like(A, 0.01))
panel(None, 7, 0, Y - 339, 510 - Y, 62 - A, 6 - Z, np.full_like(A, 0.01))
panel(None, 4, 0, Y - 503, 133 - A, np.full_like(A, 0.01))
panel(None, 8, 0, Y + 89, 108 - Y, 209 - A, Z - 35, np.full_like(A, 0.01))
inner = A - 2
outer = 144 - A + 0.12 * (Y - 441)
panel(
    "chest",
    1,
    12,
    inner,
    outer,
    Z - 40,
    Y - 369 - 0.0028 * (A - 62) ** 2,
    543 - Y - 0.29 * np.maximum(0, A - 77),
)
panel("traps", 2, 5, inner, 168 - A, Y - 362 - 0.88 * A, 589 - Y - 0.10 * A, 63 - Z)
panel("upper back", 1, 6, A - 17, 146 - A, Y - 337 - 0.23 * A, 470 - Y + 0.48 * A, 9 - Z)
panel("lats", 2, 6, A - 22 - 0.18 * (Y - 264), 148 - A, Y - 145 - 0.8 * A, 365 + 0.21 * A - Y, 35 - Z)
panel("lower back", 7, 5, A - 3, 85 - A, Y - 115 + 0.23 * A, 348 - 0.67 * A - Y, 12 - Z)
for i, (y, h, w) in enumerate([(341, 33, 67), (281, 27, 64), (226, 26, 60), (163, 37, 54)]):
    panel("abs", 1 if i < 2 else 2, 8, A + 5, w - A, Z - 64, h + 4 - abs(Y - y + 0.18 * A))
panel(
    "obliques",
    2,
    6,
    A - 52 - 0.14 * (Y - 175),
    152 - A,
    Z - 19,
    396 - Y + 0.45 * (A - 111),
    Y - 89 - 0.27 * A,
)
# Arm panels have boundaries in bone-local coordinates.
panel(
    "shoulders",
    1,
    13,
    A - 132 + 0.14 * (Y - 476),
    Y - 420,
    upper + 39,
    105 - upper + 0.13 * side,
    side + 20,
)
panel("biceps", 2, 10, upper - 63, 209 - upper, A - 164, 70 - fore, Z - 16, side + 60)
panel("triceps", 7, 9, upper - 50, 205 - upper, A - 153, 70 - fore, 16 - Z)
panel("forearms", 1, 5, fore - 22, 176 - fore, A - 278, Y - 218, W[2] + 2 - Z)
panel("forearms", 2, 4, fore - 37, 155 - fore, A - 278, Z - 31 - 0.695 * fore)
# Collar and wrist, trouser folds and waist, knees and shoes.
panel("hands", 7, 1, fore - 181, A - 350)
panel(None, 6, 1, fore - 174, 180 - fore, A - 350)
panel(None, 8, 2, 114 + 0.05 * A - Y, Y - 78 - 0.08 * A)
# Gluteal and lateral pelvic complex.
seam = -65 + 0.15 * (A - 117)
panel("glutes", 7, 8, A - 4, 188 - A, 97 - Y, Y + 57 - 0.003 * (A - 114) ** 2, 9 - Z)
panel("abductors", 7, 5, A - 135 + 0.06 * Y, 121 - Y, Y - seam + 1, 60 - Z, Z + 64)
panel("hip flexors", 8, 3, 88 - Y, Y - seam, A - 66 + 0.53 * Y, 179 - A, Z - 62)
panel("adductors", 7, 4, -21 - leg, Y + 273, seam - Y, A - 12)
# Quads, outer sweep and teardrop around the knee, hamstrings.
panel("quads", 2, 9, Y + 310, seam - Y, Z - 42, leg + 24 + 0.03 * Y, 25 - leg)
panel("quads", 7, 8, Y + 304, seam - Y, leg - 14 - 0.03 * (Y + 100), Z - 16)
panel("quads", 2, 6, Y + 330, -166 - Y, -14 - leg, Z - 46)
panel("hamstrings", 2, 7, Y + 338, -55 - Y, 22 - Z, -6 - leg, leg + 57)
panel("hamstrings", 7, 6, Y + 337, -55 - Y, 22 - Z, leg + 1)
panel(None, 8, 2, Y + 408, -344 - Y, Z - 43)
# Tibialis and paired heads of gastrocnemius. Heel cap and sole.
panel("calves", 7, 6, -403 - Y, Y + 634, 8 - Z, -4 - leg)
panel("calves", 2, 5, -408 - Y, Y + 584, 10 - Z, leg)
panel("shins", 2, 4, -422 - Y, Y + 646, Z - 13, leg + 24)
panel("feet", 7, 1, -661 - Y, Y + 699)
panel("feet", 1, 2, -702 - Y, Y + 795)
panel("feet", 8, 2, -734 - Y, Y + 777, Z - 8, 20 + 0.4 * (A - 211) - abs(Z + 6.6 * (Y + 752)))
panel("feet", 6, 1, -788 - Y, Y + 801)
panel("feet", 1, 0, -799 - Y)
panel("feet", 7, 0, -811 - Y)

# Cut each visible patch against its neighbors in barycentric coordinates.
# Duplicate vertices on boundaries let us switch primary and secondary
# colors independently without blurring across an anatomical edge.
dist = np.stack(fields, axis=1)
# A single constrained neighbor pass smooths corners of narrow contours.
ns = np.zeros_like(dist)
ct = np.zeros(len(dist))
for i in range(3):
    np.add.at(ns, faces[:, i], dist[faces[:, (i + 1) % 3]])
    np.add.at(ct, faces[:, i], 1.0)
dist = dist * 0.50 + 0.50 * ns / np.maximum(1, ct[:, None])
best = dist.argmax(axis=1)
value = dist[np.arange(len(verts)), best]
depth = np.clip(value / 38, 0, 1)
pad = np.asarray(relief)[best] * np.sin(depth * 1.57) ** 0.72
verts[:, :3] += normals * pad[:, None] / 1000
cache = {}


def emit(v, k):
    key = (*np.round(v[:3] * 10000).astype(int), *codes[k])
    if key not in cache:
        cache[key] = vert(v, *codes[k])
    return cache[key]


fast = [emit(v, k) for v, k in zip(verts, best)]


def clip(poly, ds):
    if np.min(ds) >= 0:
        return poly
    if np.max(ds) < 0:
        return []
    new = []
    a = poly[-1]
    u = ds @ a
    for b in poly:
        v = ds @ b
        if (u < 0) != (v < 0):
            new.append(a + u / (u - v) * (b - a))
        if v >= 0:
            new.append(b)
        a = b
        u = v
    return new


simple = (best[faces[:, 0]] == best[faces[:, 1]]) & (best[faces[:, 1]] == best[faces[:, 2]])
tris.extend(np.take(fast, faces[simple]))
basis = np.eye(3)
for ids in faces[~simple]:
    points = verts[ids]
    scores = dist[ids].T
    possible = np.where(scores.max(axis=1) >= 0)[0]
    for k in possible:
        poly = basis
        for other in possible:
            if k == other:
                continue
            ds = scores[k] - scores[other]
            if not np.any(ds):
                if k > other:
                    poly = []
                    break
                continue
            poly = clip(poly, ds)
            if len(poly) < 3:
                break
        if len(poly) < 3:
            continue
        row = [emit(b @ points, k) for b in poly]
        for j in range(1, len(row) - 1):
            t = (row[0], row[j], row[j + 1])
            if len(set(t)) == 3:
                tris.append(t)

assert len(mesh) < 65536


def symmetric(name):
    return joint(name + ".L")


anchors = np.array(
    [
        [0, 0.049, 0.012],
        [0, 0.525, 0.015],
        [0, 0.730, 0.05],
        symmetric("upperarm01"),
        symmetric("lowerarm01"),
        symmetric("wrist"),
        joint("finger3-3.L", "tail"),
        symmetric("upperleg01"),
        symmetric("lowerleg01"),
        symmetric("foot"),
    ]
)
with open(sys.argv[2], "wb") as out:
    out.write(struct.pack("<II", len(mesh), len(tris)))
    out.write(anchors.astype("<f4").tobytes())
    out.write(b"".join(mesh))
    out.write(np.array(tris, dtype="<u2").tobytes())
print("Prepared", len(mesh), "vertices and", len(tris), "triangles")
