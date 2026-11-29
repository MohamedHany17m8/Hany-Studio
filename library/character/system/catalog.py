"""Everything the character can do, as parameters for the one model (character.py). No drawing here.

Body space: x screen-right, y down, z towards the camera; head centre (0,0,0), shoulders (+-46, 60, -8).
Arm entries: target (wrist position), pole (elbow direction hint), fdir (finger direction), palm (palm normal), hand (shape).
Gestures are written for the screen-RIGHT arm leading ("R"); facing-left versions are re-posed with the screen-left arm
(mirror of the pose numbers only: the light stays top-left, so the render is not a mirrored picture).
"""

# ---------------- head angles (yaw, deg; negative = face turned to screen-left) ----------------
HEAD_ANGLES = [
    ("front", "front", 0), ("left-30", "left", -30), ("left-60", "left", -60), ("left-90", "left", -90),
    ("right-30", "right", 30), ("right-60", "right", 60), ("right-90", "right", 90),
    ("rear-left", "rear", -135), ("rear", "rear", 180), ("rear-right", "rear", 135),
]

# ---------------- expressions: face + small head motion ----------------
def _b(lift=0, tilt=0, raise_l=0, raise_r=0):
    return dict(lift=lift, tilt=tilt, raise_l=raise_l, raise_r=raise_r)


THINK_HAND = {"R": dict(target=(10, 40, 24), pole=(0.6, 1, 0.1), fdir=(-0.35, -0.85, 0.35), palm=(-0.3, 0.1, 1), hand="relaxed")}
EXPRESSIONS = {
    "neutral": dict(face=dict(eyes="open", mouth="X", brows=_b())),
    "speaking": dict(face=dict(eyes="open", mouth="C", brows=_b(1))),
    "smiling": dict(face=dict(eyes="open", mouth="smile", brows=_b(0.5))),
    "big-smile": dict(face=dict(eyes="narrow", mouth="big", brows=_b(1))),
    "thinking": dict(face=dict(eyes="open", look=(2, -2), mouth="pressed", brows=_b(0, -0.4, raise_r=1.5)), pose=dict(head_pitch=-4, head_roll=-4, arms=THINK_HAND)),
    "surprised": dict(face=dict(eyes="wide", mouth="o", brows=_b(3))),
    "confident": dict(face=dict(eyes="narrow", mouth="smirk", brows=_b(0, -0.5)), pose=dict(head_pitch=-4)),
    "serious": dict(face=dict(eyes="open", mouth="flat", brows=_b(-0.5, -1.0))),
    "puzzled": dict(face=dict(eyes="open", look=(-1, 0), mouth="frown", brows=_b(0, 0, raise_l=2.5)), pose=dict(head_roll=6)),
    "excited": dict(face=dict(eyes="wide", mouth="D", brows=_b(2.5))),
    "winking": dict(face=dict(eyes="wink_r", mouth="smirk", brows=_b(0.5, 0, raise_l=1))),
    "laughing": dict(face=dict(eyes="happy", mouth="laugh", brows=_b(1.5)), pose=dict(head_pitch=-5)),
    "concerned": dict(face=dict(eyes="open", mouth="frown", brows=_b(0.5, 1.6))),
    "focused": dict(face=dict(eyes="narrow", mouth="pressed", brows=_b(-0.5, -1.2))),
    "explaining": dict(face=dict(eyes="open", mouth="B", brows=_b(1.2)), pose=dict(head_roll=-3)),
    "curious": dict(face=dict(eyes="wide", look=(2, 0), mouth="o", brows=_b(0.5, 0, raise_l=2)), pose=dict(head_roll=5)),
}
EXPRESSION_ANGLES = [("front", 0), ("left-3q", -32), ("right-3q", 32)]

# ---------------- gestures (upper body, screen-right arm leading) ----------------
REST = dict(target=(30, 147, 52), pole=(1, 0.2, -0.6), fdir=(-0.3, 0.05, 1), palm=(-0.05, 1, 0.05), hand="relaxed")   # forearm on the desk (desk top at body y ~150)


def _rest(side):
    a = dict(REST)
    if side == "L":
        a = mirror_arm(a)
    return a


def mirror_arm(a):
    m = dict(a)
    for k in ("target", "pole", "fdir", "palm"):
        x, y, z = a[k]
        m[k] = (-x, y, z)
    return m


GESTURES = {
    "idle": dict(R=dict(target=(50, 158, 16), pole=(0.3, 0.2, -1), fdir=(-0.1, 0.6, 0.8), palm=(-0.3, 1, 0), hand="relaxed"), L="rest_low", face=dict(mouth="smile")),   # arms relaxed down
    "explain-open-hand": dict(R=dict(target=(52, 90, 40), pole=(0.6, 1, -0.2), fdir=(0.45, -0.55, 0.7), palm=(-0.35, -0.6, 0.6), hand="open"), face=dict(mouth="B", brows=_b(1))),
    "point-left": dict(L=dict(target=(-86, 64, 34), pole=(0, 1, -0.5), fdir=(-1, -0.05, 0.12), palm=(0, 1, 0.1), hand="point"), R="rest", face=dict(mouth="smile", look=(-2, 0)), head=-14),
    "point-right": dict(R=dict(target=(86, 64, 34), pole=(0, 1, -0.5), fdir=(1, -0.05, 0.12), palm=(0, 1, 0.1), hand="point"), L="rest", face=dict(mouth="smile", look=(2, 0)), head=14),
    "point-up": dict(R=dict(target=(44, -10, 18), pole=(0.5, 1, 0.1), fdir=(0, -1, 0.1), palm=(-0.15, 0, 1), hand="point"), face=dict(mouth="B", look=(1, -2), brows=_b(1.5))),
    "count-one": dict(R=dict(target=(40, 28, 30), pole=(0.45, 1, 0.1), fdir=(0, -1, 0.15), palm=(-0.15, 0, 1), hand="one"), face=dict(mouth="B", brows=_b(1))),
    "count-two": dict(R=dict(target=(40, 28, 30), pole=(0.45, 1, 0.1), fdir=(0, -1, 0.15), palm=(-0.15, 0, 1), hand="two"), face=dict(mouth="B", brows=_b(1))),
    "count-three": dict(R=dict(target=(40, 28, 30), pole=(0.45, 1, 0.1), fdir=(0, -1, 0.15), palm=(-0.15, 0, 1), hand="three"), face=dict(mouth="B", brows=_b(1))),
    "present-palm-up": dict(R=dict(target=(84, 92, 24), pole=(1, 0.8, -0.5), fdir=(1, 0.05, 0.35), palm=(0, -1, 0.1), hand="flat"), face=dict(mouth="smile", look=(2, 0)), head=10),
    "emphasize-both-hands": dict(R=dict(target=(36, 96, 46), pole=(0.6, 1, -0.2), fdir=(-0.2, -0.7, 0.7), palm=(-0.8, 0, 0.3), hand="spread"), L="mirror", face=dict(mouth="C", brows=_b(1.5))),
    "compare-two-options": dict(R=dict(target=(70, 96, 26), pole=(1, 0.8, -0.5), fdir=(0.5, -0.1, 0.85), palm=(0, -1, 0.1), hand="flat"), L="mirror", face=dict(mouth="B", brows=_b(1))),
    "think-hand-on-chin": dict(R=THINK_HAND["R"], face=dict(mouth="pressed", look=(2, -2), brows=_b(0, -0.4, raise_r=1.5)), headp=dict(head_pitch=-4, head_roll=-4)),
    "wave": dict(R=dict(target=(66, -8, 12), pole=(0.6, 1, 0), fdir=(0.1, -1, 0.05), palm=(-0.1, 0, 1), hand="spread"), face=dict(mouth="big", eyes="narrow", brows=_b(1.5))),
    "thumbs-up": dict(R=dict(target=(44, 74, 42), pole=(0.6, 1, -0.1), fdir=(-0.7, 0.1, 0.7), palm=(-0.6, 0, -0.5), hand="thumb"), face=dict(mouth="big", eyes="narrow")),
    "hands-resting-on-desk": dict(R="rest", L="rest", face=dict(mouth="smile")),
}
FACINGS = {"facing-left": dict(body_yaw=-20, head_yaw=-12, lead="L"), "facing-right": dict(body_yaw=20, head_yaw=12, lead="R"), "front": dict(body_yaw=0, head_yaw=0, lead="R")}


def gesture_pose(name, facing):
    """pose dict for a gesture seen facing-left or facing-right."""
    g = GESTURES[name]
    F = FACINGS[facing]
    arms = {}
    lead_spec = g.get("R")
    other = g.get("L", "rest")
    fixed_side = name in ("point-left", "point-right")
    if fixed_side:     # absolute directions: pointing left always uses the screen-left arm
        for side in ("L", "R"):
            v = g.get(side, "rest")
            arms[side] = _rest(side) if v == "rest" else v
    else:
        lead = F["lead"]
        spec = lead_spec if isinstance(lead_spec, dict) else _rest("R")
        if lead_spec == "rest":
            spec = _rest("R")
        arms[lead] = spec if lead == "R" else mirror_arm(spec)
        off = "L" if lead == "R" else "R"
        if other == "mirror":
            arms[off] = mirror_arm(spec) if lead == "R" else spec
        elif other == "rest_low":
            low = GESTURES["idle"]["R"]
            arms[off] = mirror_arm(low) if off == "L" else low
        else:
            arms[off] = _rest(off)
    pose = dict(body_yaw=F["body_yaw"], head_yaw=F["head_yaw"] + g.get("head", 0) * (1 if F["lead"] == "R" or fixed_side else -1), arms=arms)
    pose.update(g.get("headp", {}))
    face = dict(eyes="open"); face.update(g.get("face", {}))
    if not fixed_side and F["lead"] == "L" and "look" in face:
        face["look"] = (-face["look"][0], face["look"][1])
    return pose, face


# ---------------- animations (upper body; frame durations in ms) ----------------
def _lerp(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


SIT_IDLE = dict(arms={"R": GESTURES["idle"]["R"], "L": mirror_arm(GESTURES["idle"]["R"])})


def animations():
    A = {}
    talk = ["B", "C", "D", "C", "B", "E", "C", "X"]
    A["talking"] = dict(ms=90, loop=True, frames=[(dict(SIT_IDLE, head_pitch=[0, 1, 2, 1, 0, -1, 0, 0][i]), dict(eyes="open", mouth=m, brows=_b([1, 1.5, 2, 1.5, 1, 0.5, 1, 0.5][i]))) for i, m in enumerate(talk)])
    A["blinking"] = dict(ms=[1600, 60, 70, 60], loop=True, frames=[(SIT_IDLE, dict(eyes=e, mouth="smile")) for e in ("open", "half", "closed", "half")])
    A["nodding"] = dict(ms=110, loop=True, frames=[(dict(SIT_IDLE, head_pitch=p), dict(eyes="open", mouth="smile")) for p in (0, 7, 13, 6)])
    th = []
    for i, k in enumerate([0, 0.35, 0.75, 1, 1, 0.5]):
        arm = dict(THINK_HAND["R"]); rest = GESTURES["idle"]["R"]
        arm["target"] = _lerp(rest["target"], THINK_HAND["R"]["target"], k)
        arm["fdir"] = _lerp(rest["fdir"], THINK_HAND["R"]["fdir"], k)
        arm["palm"] = _lerp(rest["palm"], THINK_HAND["R"]["palm"], k)
        arm["hand"] = "relaxed"
        th.append((dict(arms={"R": arm, "L": mirror_arm(rest)}, head_pitch=-4 * k, head_roll=-4 * k), dict(eyes="open", look=(round(2 * k), round(-2 * k)), mouth="pressed" if k > 0.5 else "X", brows=_b(0, -0.4 * k, raise_r=1.5 * k))))
    A["thinking"] = dict(ms=[140, 120, 120, 600, 400, 140], loop=False, frames=th)
    A["head-shake"] = dict(ms=100, loop=True, frames=[(dict(SIT_IDLE, head_yaw=y), dict(eyes="open", mouth="flat", brows=_b(0, -0.4))) for y in (0, 14, 14, 0, -14, -14)])
    A["look-left-right"] = dict(ms=150, loop=False, frames=[(dict(SIT_IDLE, head_yaw=y), dict(eyes="open", look=(round(y / 15), 0), mouth="smile")) for y in (-30, -18, -6, 6, 18, 30)])
    em = []
    for i in range(8):
        import math
        v = math.sin(i / 8 * 2 * math.pi)
        r = dict(GESTURES["emphasize-both-hands"]["R"]); r["target"] = (36, 96 + 7 * v, 46)
        em.append((dict(arms={"R": r, "L": mirror_arm(r)}, head_pitch=2 * max(0, v)), dict(eyes="open", mouth=["C", "B", "A", "B", "C", "D", "C", "B"][i], brows=_b(1.5 + 0.8 * max(0, v)))))
    A["hand-emphasis"] = dict(ms=90, loop=True, frames=em)
    A["idle"] = dict(ms=180, loop=True, frames=[(dict(SIT_IDLE, breathe=b, head_pitch=0.5 * b), dict(eyes="open", mouth="smile")) for b in (0, 0.5, 1, 1.5, 1, 0.5)])
    return A


# ---------------- full body (scale 0.56, 128 x 192) ----------------
SIT_ARMS = {"R": dict(target=(30, 140, 44), pole=(1, 0.4, -0.3), fdir=(-0.2, 0.3, 1), palm=(-0.1, 1, 0), hand="relaxed")}
FULL_BODY = {
    "sitting-idle": dict(legs="sit", arms={"R": SIT_ARMS["R"], "L": mirror_arm(SIT_ARMS["R"])}, face=dict(mouth="smile"), props=["chair"]),
    "sitting-explaining": dict(legs="sit", arms={"R": GESTURES["explain-open-hand"]["R"], "L": mirror_arm(SIT_ARMS["R"])}, face=dict(mouth="B"), props=["chair"]),
    "sitting-thinking": dict(legs="sit", arms={"R": THINK_HAND["R"], "L": mirror_arm(SIT_ARMS["R"])}, head_pitch=-4, head_roll=-4, face=dict(mouth="pressed", look=(2, -2)), props=["chair"]),
    "leaning-forward": dict(legs="sit", lean=12, arms={"R": dict(target=(26, 128, 58), pole=(1, 0.3, -0.3), fdir=(-0.4, 0.2, 1), palm=(0, 1, 0), hand="relaxed"), "L": mirror_arm(dict(target=(26, 128, 58), pole=(1, 0.3, -0.3), fdir=(-0.4, 0.2, 1), palm=(0, 1, 0), hand="relaxed"))}, face=dict(mouth="B", brows=_b(1)), props=["chair"]),
    "leaning-backward": dict(legs="sit", lean=-12, arms={"R": dict(target=(44, 118, 6), pole=(1, 0.3, -0.3), fdir=(0, 0.6, 0.8), palm=(-0.5, 0, 0.3), hand="relaxed"), "L": mirror_arm(dict(target=(44, 118, 6), pole=(1, 0.3, -0.3), fdir=(0, 0.6, 0.8), palm=(-0.5, 0, 0.3), hand="relaxed"))}, face=dict(mouth="smile"), props=["chair"]),
    "typing-on-macbook": dict(legs="sit", head_pitch=8, arms={"R": dict(target=(20, 132, 62), pole=(1, 0.5, -0.2), fdir=(-0.2, 0.25, 1), palm=(0, 1, 0), hand="relaxed"), "L": mirror_arm(dict(target=(20, 132, 62), pole=(1, 0.5, -0.2), fdir=(-0.2, 0.25, 1), palm=(0, 1, 0), hand="relaxed"))}, face=dict(mouth="X", look=(0, 2)), props=["chair", "macbook"]),
    "writing-on-tablet": dict(legs="sit", head_pitch=10, arms={"R": dict(target=(14, 128, 56), pole=(1, 0.5, -0.2), fdir=(-0.6, 0.4, 0.7), palm=(0, 1, 0), hand="pen"), "L": mirror_arm(dict(target=(22, 136, 52), pole=(1, 0.4, -0.2), fdir=(-0.2, 0.2, 1), palm=(0, -1, 0), hand="flat"))}, face=dict(mouth="pressed", look=(0, 2)), props=["chair", "tablet"]),
    "presenting-from-left": dict(legs="stand", body_yaw=24, head_yaw=10, arms={"R": GESTURES["present-palm-up"]["R"], "L": dict(target=(-52, 162, 4), pole=(-0.3, 0, -1), fdir=(0.05, 1, 0.1), palm=(1, 0, 0), hand="relaxed")}, face=dict(mouth="smile", look=(2, 0))),
    "presenting-from-right": dict(legs="stand", body_yaw=-24, head_yaw=-10, arms={"L": mirror_arm(GESTURES["present-palm-up"]["R"]), "R": dict(target=(52, 162, 4), pole=(0.3, 0, -1), fdir=(-0.05, 1, 0.1), palm=(-1, 0, 0), hand="relaxed")}, face=dict(mouth="smile", look=(-2, 0))),
    "standing-explaining": dict(legs="stand", arms={"R": GESTURES["explain-open-hand"]["R"], "L": dict(target=(-52, 162, 4), pole=(-0.3, 0, -1), fdir=(0.05, 1, 0.1), palm=(1, 0, 0), hand="relaxed")}, face=dict(mouth="B", brows=_b(1))),
}
STAND_ARMS = {"L": dict(target=(-52, 162, 4), pole=(-0.3, 0, -1), fdir=(0.05, 1, 0.1), palm=(1, 0, 0), hand="relaxed"),     # arms hanging
              "R": dict(target=(52, 162, 4), pole=(0.3, 0, -1), fdir=(-0.05, 1, 0.1), palm=(-1, 0, 0), hand="relaxed")}
TURNAROUND = [("left", -90), ("left-3q", -60), ("front", 0), ("right-3q", 60), ("right", 90), ("back", 180)]
