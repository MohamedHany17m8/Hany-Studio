"""Studio setup behind the character (scene grid 384x216), drawn with Pixel Art Studio.
Layers: background (walls, foam, LED strip, neon, shelf, wall screen = the board, PC tower, chair back) ->
character -> desk_front (desk, keyboard, mouse, mug, side monitor). pc_fans(frame) = 4-frame RGB cycle on the PC glass.
Light: warm key light from the top-left on the character; the room is dim, lit by cool LED accents."""
from pixelstudio import Sprite, ramp, mix

W, H = 384, 216
BOARD = (214, 14, 370, 108)          # wall screen: x0, y0, x1, y1 (inclusive) -> visuals of each section go here
DESK_Y = 176

WALL = ["#16172a", "#1c1e33", "#23263f", "#2b2f4b"]
FOAM = ramp("#3b3f5c", 4, hue_shift=10, dark=0.45, light=0.35)
WOOD = ramp("#6e4a36", 4, hue_shift=12, dark=0.45, light=0.35)
DESK = ramp("#2a2b33", 4, hue_shift=8, dark=0.45, light=0.45)
METAL = ramp("#5c6070", 4, hue_shift=8, dark=0.5, light=0.5)
VIOLET = ["#3a2a6b", "#6a46c9", "#a77bff", "#e3d2ff"]
CYAN = ["#164a5c", "#1e8fb0", "#4fd6f0", "#c8f6ff"]
PINK = ["#5a2048", "#b53d8a", "#ff6fc4"]
OUTL = "#0c0b14"


def background():
    s = Sprite(W, H)
    # wall: dim, slightly lighter towards the top-left (spill from the key light), banded gradient
    s.rect(0, 0, W - 1, H - 1, WALL[1])
    s.rect(0, 12, 46, 149, WALL[3]); s.rect(47, 12, 150, 149, WALL[2])
    s.dither(44, 12, 52, 149, "keep", WALL[2], mix=0.5, pattern="checker"); s.dither(146, 12, 158, 149, "keep", WALL[1], mix=0.5, pattern="checker")
    s.rect(0, 150, W - 1, H - 1, WALL[0])
    # LED strip along the ceiling: violet line + soft glow bands under it
    s.rect(0, 0, W - 1, 1, VIOLET[3]); s.rect(0, 2, W - 1, 2, VIOLET[2])
    s.dither(0, 3, W - 1, 6, "keep", VIOLET[1], mix=0.5, pattern="bayer4")
    s.dither(0, 7, W - 1, 11, "keep", VIOLET[0], mix=0.35, pattern="bayer4")
    # wall seam / skirting
    s.rect(0, 150, W - 1, 150, WALL[2])

    # acoustic foam panels behind the character: 3x4 grid of 18x18 wedge tiles, alternating direction
    fx0, fy0 = 58, 18
    for r in range(5):
        for c in range(7):
            x, y = fx0 + c * 18, fy0 + r * 18
            if y > 132:
                continue
            s.rect(x, y, x + 16, y + 16, FOAM[1])
            vertical = (r + c) % 2 == 0
            for k in range(0, 16, 4):
                if vertical:
                    s.rect(x + k, y, x + k + 1, y + 16, FOAM[2]); s.rect(x + k + 2, y, x + k + 2, y + 16, FOAM[0])
                    s.px(x + k, y, FOAM[3])
                else:
                    s.rect(x, y + k, x + 16, y + k + 1, FOAM[2]); s.rect(x, y + k + 2, x + 16, y + k + 2, FOAM[0])
                    s.px(x, y + k, FOAM[3])
            s.rect(x, y + 16, x + 16, y + 16, WALL[0]); s.rect(x + 16, y, x + 16, y + 16, WALL[0])

    # neon sign (left wall): a lightning bolt in cyan with glow, on a dark backing
    bolt = [(30, 22), (20, 40), (28, 40), (22, 58), (38, 34), (30, 34), (36, 22)]
    s.polygon([(x - 3, y) for x, y in bolt], CYAN[0])
    s.polygon([(x + 3, y) for x, y in bolt], CYAN[0])
    s.polygon(bolt, CYAN[1])
    s.contour(bolt, CYAN[2]); s.line(31, 24, 23, 39, CYAN[3]); s.line(29, 41, 25, 53, CYAN[3])

    # shelf (left): two boards with books, a small plant, a figure and a speaker
    for sy in (84, 120):
        s.rect(4, sy, 52, sy + 2, WOOD[2]); s.rect(4, sy + 3, 52, sy + 3, WOOD[0]); s.rect(4, sy, 52, sy, WOOD[3])
    books = [(PINK[1], 14), (CYAN[1], 12), ("#c9b26b", 15), (VIOLET[1], 11), ("#d26a4a", 13)]
    x = 6
    for col, h in books:
        s.rect(x, 84 - h, x + 3, 83, col); s.rect(x, 84 - h, x, 83, mix(col, "#ffffff", 0.25)); s.rect(x + 3, 84 - h, x + 3, 83, mix(col, "#000000", 0.35))
        s.rect(x + 1, 84 - h + 3, x + 2, 84 - h + 3, mix(col, "#ffffff", 0.45)); x += 5
    # plant on the top shelf
    s.rect(36, 76, 44, 83, "#b8643f"); s.rect(36, 76, 44, 77, "#d98257"); s.rect(43, 78, 44, 83, "#8a4630")
    for lx, ly, r in [(37, 70, 4), (42, 67, 4), (45, 72, 3), (39, 64, 3)]:
        s.circle(lx, ly, r, "#2f7d4f", fill=True); s.circle(lx - 1, ly - 1, max(1, r - 2), "#4fae6a", fill=True)
    # figure + speaker on the lower shelf
    s.rect(9, 108, 15, 119, "#e8d848"); s.rect(9, 104, 15, 108, "#f0c8a0"); s.rect(9, 103, 15, 104, "#2b2220"); s.px(11, 106, OUTL); s.px(13, 106, OUTL)
    s.rect(24, 100, 42, 119, "#1f2029"); s.rect(24, 100, 25, 119, "#33354a"); s.circle(33, 112, 5, "#2c2e3d", fill=True); s.circle(33, 112, 2, "#4a4e66", fill=True); s.circle(33, 104, 2, "#2c2e3d", fill=True)

    # wall screen (the board): bezel + dark glass + faint reflection; content is laid over it by the video
    x0, y0, x1, y1 = BOARD
    s.rect(x0 - 4, y0 - 4, x1 + 4, y1 + 4, "#0b0b10"); s.rect(x0 - 4, y0 - 4, x1 + 4, y0 - 4, "#2a2c38")
    s.rect(x0, y0, x1, y1, "#0f1118")
    s.gradient_dither(x0, y0 + 50, x1, y1, ["#0f1118", "#171633", "#221a44"], axis="v", pattern="bayer4")
    s.circle(x1 - 30, y1 - 22, 9, "#2a2050", fill=True); s.circle(x1 - 30, y1 - 22, 5, "#3a2a6b", fill=True)
    s.line(x0 + 6, y1 - 4, x0 + 40, y0 + 4, "#151824"); s.line(x0 + 10, y1 - 4, x0 + 44, y0 + 4, "#151824")
    s.rect((x0 + x1) // 2 - 8, y1 + 5, (x0 + x1) // 2 + 8, y1 + 6, "#0b0b10")
    # glow of the screen on the wall under it
    s.dither(x0 - 4, y1 + 7, x1 + 4, y1 + 12, "keep", mix(WALL[1], CYAN[0], 0.4), mix=0.4, pattern="bayer4")

    s.rect(x0 + 10, y1 + 8, x1 - 10, y1 + 8, PINK[1]); s.rect(x0 + 10, y1 + 9, x1 - 10, y1 + 9, PINK[0])
    # speaker + plant on the desk, right of the character
    s.rect(282, 146, 300, DESK_Y - 1, "#1f2029"); s.rect(282, 146, 283, DESK_Y - 1, "#33354a")
    s.circle(291, 164, 5, "#2c2e3d", fill=True); s.circle(291, 164, 2, "#4a4e66", fill=True); s.circle(291, 153, 2, "#2c2e3d", fill=True)
    s.contour([(281, 145), (301, 145), (301, DESK_Y - 1), (281, DESK_Y - 1)], OUTL, close=False)
    s.rect(304, 164, 314, DESK_Y - 1, "#b8643f"); s.rect(304, 164, 314, 165, "#d98257"); s.rect(313, 166, 314, DESK_Y - 1, "#8a4630")
    for lx, ly, r in [(305, 158, 5), (312, 154, 5), (309, 148, 4), (316, 160, 4), (301, 152, 3)]:
        s.circle(lx, ly, r, "#2f7d4f", fill=True); s.circle(lx - 1, ly - 1, max(1, r - 2), "#4fae6a", fill=True)
    # PC tower on the right of the desk: glass side panel, 3 fans (colours from pc_fans), cable comb
    px0, py0 = 322, 118
    s.rect(px0, py0, px0 + 46, DESK_Y - 1, "#101117"); s.rect(px0, py0, px0 + 46, py0, METAL[2]); s.rect(px0, py0, px0, DESK_Y - 1, METAL[1])
    s.rect(px0 + 4, py0 + 4, px0 + 42, DESK_Y - 5, "#161824"); s.contour([(px0 + 3, py0 + 3), (px0 + 43, py0 + 3), (px0 + 43, DESK_Y - 4), (px0 + 3, DESK_Y - 4)], METAL[0])
    s.rect(px0 + 8, py0 + 34, px0 + 38, py0 + 40, "#2a2c3a"); s.rect(px0 + 10, py0 + 35, px0 + 36, py0 + 35, "#3b3e52")   # GPU
    s.line(px0 + 5, py0 + 5, px0 + 16, py0 + 16, "#22263a")   # glass reflection

    # side monitor on the left (behind the arms), seen from behind-left: dark back, stand, cyan screen light on its right edge
    s.polygon([(2, 120), (64, 112), (64, 168), (2, 172)], "#14151c")
    s.polygon([(4, 122), (60, 115), (60, 128), (4, 134)], "#1d1f29")
    s.line(64, 112, 64, 168, CYAN[2]); s.line(63, 113, 63, 167, CYAN[1])
    s.rect(30, 168, 36, DESK_Y, "#2a2c38"); s.rect(22, DESK_Y, 46, DESK_Y + 2, "#2a2c38")
    s.contour([(2, 120), (64, 112), (64, 168), (2, 172)], OUTL)
    # gaming chair back behind the character (black mesh, like the user's chair)
    s.polygon([(76, 176), (72, 118), (80, 102), (96, 96), (136, 96), (152, 102), (160, 118), (156, 176)], "#121218")
    s.polygon([(78, 176), (75, 120), (82, 106), (96, 100), (110, 99), (90, 120), (86, 176)], "#22232c")
    s.outline(OUTL, where="outside")
    return s


def pc_fans(frame):
    """3 RGB fan rings on the PC glass, colour cycling over 4 frames."""
    s = Sprite(W, H)
    cyc = [VIOLET, CYAN, PINK, [VIOLET[0], "#4a6bff", "#9fb4ff"]]
    px0, py0 = 322, 118
    for i, fy in enumerate((py0 + 12, py0 + 26)):
        col = cyc[(frame + i) % 4]
        cx = px0 + 23
        s.circle(cx - 10, fy, 5, col[1]); s.circle(cx - 10, fy, 4, col[0]); s.px(cx - 10, fy, col[2])
        s.circle(cx + 10, fy, 5, col[1]); s.circle(cx + 10, fy, 4, col[0]); s.px(cx + 10, fy, col[2])
        s.px(cx - 13, fy - 3, col[2]); s.px(cx + 7, fy - 3, col[2])
    col = cyc[(frame + 2) % 4]
    s.rect(px0 + 8, py0 + 41, px0 + 38, py0 + 41, col[2])        # GPU light bar
    s.rect(px0 + 5, DESK_Y - 7, px0 + 41, DESK_Y - 6, col[1])     # bottom strip
    return s


def desk_front():
    s = Sprite(W, H)
    # desk: top edge (lit), front face
    s.rect(0, DESK_Y, W - 1, H - 1, DESK[1])
    s.rect(0, DESK_Y, W - 1, DESK_Y + 2, DESK[2]); s.rect(0, DESK_Y, W - 1, DESK_Y, DESK[3])
    s.rect(0, DESK_Y + 3, W - 1, DESK_Y + 3, DESK[0])
    s.rect(0, DESK_Y + 14, W - 1, H - 1, DESK[0]); s.dither(0, DESK_Y + 11, W - 1, DESK_Y + 13, "keep", DESK[0], mix=0.5, pattern="checker")
    s.rect(0, DESK_Y + 24, W - 1, DESK_Y + 24, "#121219")
    # desk mat with a violet stitched edge, keyboard with RGB underglow, mouse
    s.rect(130, DESK_Y + 1, 290, DESK_Y + 9, "#15161d"); s.rect(130, DESK_Y + 1, 290, DESK_Y + 1, VIOLET[1]); s.rect(130, DESK_Y + 9, 290, DESK_Y + 9, VIOLET[0])
    s.rect(150, DESK_Y + 2, 230, DESK_Y + 7, "#2b2d38"); s.rect(150, DESK_Y + 2, 230, DESK_Y + 2, "#4a4d5e")
    for kx in range(152, 229, 4):
        s.rect(kx, DESK_Y + 3, kx + 2, DESK_Y + 4, "#3c3f4f"); s.px(kx, DESK_Y + 3, "#5c6075")
        s.rect(kx + 1, DESK_Y + 6, kx + 2, DESK_Y + 6, "#3c3f4f")
    s.rect(149, DESK_Y + 8, 231, DESK_Y + 8, CYAN[1])
    s.rect(244, DESK_Y + 2, 252, DESK_Y + 7, "#2b2d38"); s.rect(244, DESK_Y + 2, 252, DESK_Y + 2, "#4a4d5e"); s.px(248, DESK_Y + 3, PINK[2])
    # mug (left of the keyboard)
    mx = 262
    s.rect(mx, DESK_Y - 12, mx + 9, DESK_Y, "#e7e2d6"); s.rect(mx, DESK_Y - 12, mx + 9, DESK_Y - 11, "#4a2b1f"); s.rect(mx + 7, DESK_Y - 10, mx + 9, DESK_Y, "#b9b3a6")
    s.rect(mx + 10, DESK_Y - 9, mx + 12, DESK_Y - 8, "#e7e2d6"); s.rect(mx + 12, DESK_Y - 8, mx + 12, DESK_Y - 4, "#e7e2d6"); s.rect(mx + 10, DESK_Y - 4, mx + 12, DESK_Y - 4, "#e7e2d6")
    s.contour([(mx - 1, DESK_Y - 13), (mx + 10, DESK_Y - 13), (mx + 10, DESK_Y), (mx - 1, DESK_Y)], OUTL, close=False)
    return s
