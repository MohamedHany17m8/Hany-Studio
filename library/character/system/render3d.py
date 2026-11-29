"""Orthographic ray caster that renders the character model straight onto the pixel grid (one sample per pixel).

World axes: x to screen-right, y DOWN, z towards the camera. Units are art pixels at scale 1.
Primitives: rotated ellipsoids and capsules, intersected analytically (exact surfaces, analytic normals).
Rotations: yaw < 0 turns the face to screen-left, pitch > 0 tilts down (nod), roll > 0 tilts the top to screen-right.
"""
import math
import numpy as np

LIGHT = np.array([-0.34, -0.46, 0.82]); LIGHT /= np.linalg.norm(LIGHT)      # key: top-left, in front
FILL = np.array([0.75, -0.05, 0.6]); FILL /= np.linalg.norm(FILL)            # soft fill from the right


def rot(yaw=0.0, pitch=0.0, roll=0.0):
    """local -> world rotation matrix (degrees). Applied roll, then pitch, then yaw."""
    a, b, c = math.radians(yaw), math.radians(pitch), math.radians(roll)
    ry = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    rx = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]])
    rz = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
    return ry @ rx @ rz


def basis(forward, up_hint):
    """orthonormal basis (columns: side, forward, normal) from a forward direction and a rough normal direction."""
    f = np.asarray(forward, float); f = f / np.linalg.norm(f)
    n = np.asarray(up_hint, float); n = n - f * np.dot(n, f)
    if np.linalg.norm(n) < 1e-6:
        n = np.cross(f, [0, 0, 1.0]) if abs(f[2]) < 0.9 else np.cross(f, [1.0, 0, 0])
    n = n / np.linalg.norm(n)
    s = np.cross(f, n)
    return np.stack([s, f, n], axis=1)


class Prim:
    """part: logical part name (head, hair, torso, arm_L ...); mat: material name; group: parts in the same group do not
    get depth lines between them; frame: (origin, rotation) for texture coordinates (local point = R^T (p - origin))."""

    def __init__(self, kind, mat, part, group=None, frame=None, **k):
        self.kind, self.mat, self.part, self.group = kind, mat, part, group or part
        self.frame = frame
        self.k = k

    # ---- intersections: ro, rd are (N, 3); returns t (N,) with inf for misses, and normals (N, 3) ----
    def hit(self, ro, rd):
        return _ell(ro, rd, **self.k) if self.kind == "ell" else _cap(ro, rd, **self.k)


def Ell(mat, part, c, r, R=None, **kw):
    return Prim("ell", mat, part, c=np.asarray(c, float), r=np.asarray(r, float), R=np.eye(3) if R is None else R, **kw)


def Cap(mat, part, a, b, r, **kw):
    return Prim("cap", mat, part, a=np.asarray(a, float), b=np.asarray(b, float), r=float(r), **kw)


def _ell(ro, rd, c, r, R):
    o = ((ro - c) @ R) / r
    d = (rd @ R) / r
    a = np.einsum("ij,ij->i", d, d)
    b = 2 * np.einsum("ij,ij->i", o, d)
    cc = np.einsum("ij,ij->i", o, o) - 1
    disc = b * b - 4 * a * cc
    t = np.full(len(ro), np.inf)
    ok = disc > 0
    sq = np.sqrt(np.where(ok, disc, 0))
    t0 = (-b - sq) / (2 * a)
    ok &= t0 > 1e-3
    t[ok] = t0[ok]
    q = o + t0[:, None] * d
    n = (q / r) @ R.T
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    return t, n


def _cap(ro, rd, a, b, r):
    ba = b - a
    oa = ro - a
    baba = float(ba @ ba)
    bard = rd @ ba
    baoa = oa @ ba
    rdoa = np.einsum("ij,ij->i", rd, oa)
    oaoa = np.einsum("ij,ij->i", oa, oa)
    A = baba - bard * bard
    B = baba * rdoa - baoa * bard
    C = baba * oaoa - baoa * baoa - r * r * baba
    h = B * B - A * C
    t = np.full(len(ro), np.inf)
    body = (h >= 0) & (np.abs(A) > 1e-9)
    tb = np.where(body, (-B - np.sqrt(np.where(h >= 0, h, 0))) / np.where(np.abs(A) > 1e-9, A, 1), np.inf)
    y = baoa + tb * bard
    inside = body & (y > 0) & (y < baba) & (tb > 1e-3)
    t[inside] = tb[inside]
    # caps (spheres at the ends) where the body was missed
    for end in (a, b):
        oc = ro - end
        B2 = np.einsum("ij,ij->i", rd, oc)
        C2 = np.einsum("ij,ij->i", oc, oc) - r * r
        h2 = B2 * B2 - C2
        tc = np.where(h2 > 0, -B2 - np.sqrt(np.where(h2 > 0, h2, 0)), np.inf)
        better = (tc > 1e-3) & (tc < t)
        t[better] = tc[better]
    p = ro + np.where(np.isfinite(t), t, 0)[:, None] * rd
    pa = p - a
    hh = np.clip((pa @ ba) / baba, 0, 1)
    n = pa - hh[:, None] * ba
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    return t, n


class Raster:
    """The scene seen through the pixel grid. Per pixel: hit primitive index (-1 = empty), depth z, normal, world point."""

    def __init__(self, prims, W, H, ox, oy, s):
        self.prims, self.W, self.H, self.ox, self.oy, self.s = prims, W, H, ox, oy, s
        xs = (np.arange(W) + 0.5 - ox) / s
        ys = (np.arange(H) + 0.5 - oy) / s
        X, Y = np.meshgrid(xs, ys)
        N = W * H
        ro = np.stack([X.ravel(), Y.ravel(), np.full(N, 1000.0)], axis=1)
        rd = np.tile([0.0, 0.0, -1.0], (N, 1))
        best = np.full(N, np.inf)
        idx = np.full(N, -1)
        nrm = np.zeros((N, 3))
        for i, p in enumerate(prims):
            t, n = p.hit(ro, rd)
            m = t < best
            best[m], idx[m], nrm[m] = t[m], i, n[m]
        self.idx = idx.reshape(H, W)
        self.t = best.reshape(H, W)
        self.z = (1000.0 - best).reshape(H, W)
        self.n = nrm.reshape(H, W, 3)
        self.p = (ro + np.where(np.isfinite(best), best, 0)[:, None] * rd).reshape(H, W, 3)

    def shadow(self, mask, occluders):
        """True where the key light is blocked by one of the occluder primitives (index list)."""
        H, W = self.idx.shape
        out = np.zeros((H, W), bool)
        ys, xs = np.nonzero(mask)
        if not len(ys):
            return out
        P = self.p[ys, xs] + self.n[ys, xs] * 0.8
        own = self.idx[ys, xs]
        rd = np.tile(LIGHT, (len(P), 1))
        blocked = np.zeros(len(P), bool)
        for i in occluders:
            t, _ = self.prims[i].hit(P, rd)
            blocked |= np.isfinite(t) & (own != i) & (t > 0.5)
        out[ys, xs] = blocked
        return out

    def project(self, p):
        """world point -> (pixel x, pixel y, depth z)."""
        return p[0] * self.s + self.ox, p[1] * self.s + self.oy, p[2]

    def visible(self, p, tol=3.0):
        """a world point is visible if nothing in the z-buffer is in front of it by more than tol."""
        x, y, z = self.project(p)
        xi, yi = int(math.floor(x)), int(math.floor(y))
        if not (0 <= xi < self.W and 0 <= yi < self.H):
            return False
        return self.idx[yi, xi] >= 0 and self.z[yi, xi] <= z + tol
