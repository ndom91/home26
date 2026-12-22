"""One small signed-distance scene per blog post. See render.py."""
from typing import Callable, NamedTuple

import numba as nb
import numpy as np

jit = nb.njit(fastmath=True, inline='always')

# Primitives, in pixels, y up, z toward the viewer.
@jit
def ball(x, y, z, r): return np.sqrt(x * x + y * y + z * z) - r

@jit
def rbox(x, y, z, a, b, c, r):
    p, q, s = abs(x) - a + r, abs(y) - b + r, abs(z) - c + r
    return np.sqrt(max(p, 0.) ** 2 + max(q, 0.) ** 2 + max(s, 0.) ** 2) + min(max(p, q, s), 0.) - r

@jit
def pill(x, y, z, h, r):
    """Upright capsule standing on y=0, h tall including its round top."""
    return ball(x, y - min(max(y, 0.), h - r), z, r)

@jit
def slab(d2, z, h, r):
    """Extrude a 2D distance to half-depth h with edges rounded by r."""
    p, q = d2 + r, abs(z) - h + r
    return np.sqrt(max(p, 0.) ** 2 + max(q, 0.) ** 2) + min(max(p, q), 0.) - r

@jit
def bubble2(x, y, r, sx, sy):
    """Disc with one squared corner, pointing toward (sx, sy)."""
    if x * sx > 0 and y * sy > 0:
        c = 26.
        p, q = abs(x) - r + c, abs(y) - r + c
        return np.sqrt(max(p, 0.) ** 2 + max(q, 0.) ** 2) + min(max(p, q), 0.) - c
    return np.sqrt(x * x + y * y) - r

@jit
def pillow(d2, z, r):
    """Puffed-up slab: thickest in the middle, so its face catches the light."""
    e = min(max(-d2 / r, 0.), 1.)
    return slab(d2, z, 42. + 88. * (1 - (1 - e) ** 2), 38.) * .8

@jit
def rod(x, y, z, ax, ay, az, bx, by, bz, r):
    """Round bar from a to b."""
    ux, uy, uz = bx - ax, by - ay, bz - az
    t = ((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz)
    t = min(max(t, 0.), 1.)
    return ball(x - ax - ux * t, y - ay - uy * t, z - az - uz * t, r)

@jit
def ring(x, y, z, R, r):
    """Torus facing the viewer. Swap axes to turn it."""
    q = np.sqrt(x * x + y * y) - R
    return np.sqrt(q * q + z * z) - r

@jit
def drum(x, y, z, R, h, r):
    """Upright cylinder, 2h tall. Swap y and z for a disc facing the viewer."""
    return slab(np.sqrt(x * x + z * z) - R, y, h, r)

@jit
def turn(x, y, deg):
    a = deg * np.pi / 180
    c, s = np.cos(a), np.sin(a)
    return c * x + s * y, c * y - s * x

@jit
def blend(a, b, k):
    """Union with a soft seam."""
    h = max(k - abs(a - b), 0.) / k
    return min(a, b) - h * h * k / 4

@jit
def cone(x, y, z, r, h):
    """Points up: base radius r at y=0, tip at y=h."""
    k = np.sqrt(r * r + h * h)
    return max((np.sqrt(x * x + z * z) * h + (y - h) * r) / k, -y)

@jit
def cloud(x, y, z):
    """About 800 wide and 430 tall, flat underneath."""
    d = blend(ball(x + 250, y + 40, z, 185.), ball(x + 50, y - 60, z, 235.), 60.)
    d = blend(d, ball(x - 190, y - 5, z, 200.), 60.)
    d = blend(d, ball(x - 350, y + 80, z, 135.), 60.)
    return max(d, -y - 190)

@jit
def link(x, y, z, l, R, r):
    return ring(x, max(abs(y) - l, 0.), z, R, r)

@jit
def near(d, m, e, n): return (e, n) if e < d else (d, m)

# Scenes return (distance, brightness of the surface).
@jit
def ssh(x, y, z):
    q = np.sqrt((x + 330) ** 2 + y * y) - 296
    d, m = np.sqrt(q * q + z * z) - 74, 1.
    # shaft and teeth: spheres on a grid
    for c in range(8):
        for l in range(4):
            if l < 2 or (c == 7) or (c == 5 and l == 2):
                d, m = near(d, m, ball(x + 330 - (c + .5) * 128, y - (.5 - l) * 128, z, 57.), 1.)
    return d, m

BARS = (90., 150., 118., 205., 278., 232., 165.)

@jit
def screens(x, y, z):
    # the two real panels at true proportions: 792x272 e-ink, 640x180 strip
    px, py, pz = x + 150, y - 135, z + 60
    d = max(rbox(px, py, pz, 540., 185., 46., 26.), -rbox(px, py, pz - 46, 506., 151., 26., 12.))
    m = .24 if pz < 40 and abs(px) < 508 and abs(py) < 153 else .85
    for i in range(7):
        d, m = near(d, m, pill(px + 390 - i * 130, py + 151, pz - 34, BARS[i], 42.), 1.)
    qx, qy, qz = x - 235, y + 262, z - 130
    e = max(rbox(qx, qy, qz, 400., 112., 42., 26.), -rbox(qx, qy, qz - 42, 372., 84., 22., 12.))
    d, m = near(d, m, e, .24 if qz < 36 and abs(qx) < 374 and abs(qy) < 86 else .85)
    for i in range(3):
        d, m = near(d, m, ball(qx - (i - 1) * 236, qy, qz - 32, 66.), 1.)
    return d, m

@jit
def translation(x, y, z):
    # mixed solids on one bubble, one consistent shape on the other
    ax, ay, az = x + 305, y - 55, z + 70
    d, m = pillow(bubble2(ax, ay, 345., -1., -1.), az, 345.), .6
    base = ay + 72
    k = np.sqrt((ax + 185) ** 2 + (az - 104) ** 2)
    d, m = near(d, m, max(k * .88 + (base - 150) * .47, -base), 1.)
    d, m = near(d, m, rbox(ax + 15, base - 66, az - 104, 66., 66., 66., 10.), 1.)
    d, m = near(d, m, max(ball(ax - 160, base, az - 104, 84.), -base), 1.)
    bx, by, bz = x - 315, y + 60, z - 90
    d, m = near(d, m, pillow(bubble2(bx, by, 345., 1., 1.), bz, 345.), .4)
    for i in range(3):
        d, m = near(d, m, ball(bx - (i - 1) * 178, by, bz - 112, 68.), 1.)
    return d, m

@jit
def frame(x, y, z):
    # a picture frame that is also a domino: a landscape, and a five
    A, B, t = 640., 345., 66.
    wx, half = abs(x) - A / 2 + t / 4, A / 2 - t * .75
    d = max(rbox(x, y, z, A, B, 74., 20.), -rbox(wx, y, z - 74, half, B - t, 112., 8.))
    m = .24 if z < -30 and abs(wx) < half + 2 and abs(y) < B - t + 2 else .85
    lx = x + A / 2 - t / 4
    inside = max(abs(lx) - half + 1, abs(y) - B + t - 1)
    # hills are thick discs stacked in the recess, like cut card
    far = slab(np.sqrt((lx - 95) ** 2 + (y + 395) ** 2) - 350, z + 12, 26., 16.)
    close = slab(np.sqrt((lx + 175) ** 2 + (y + 365) ** 2) - 235, z - 34, 26., 16.)
    d, m = near(d, m, max(far, inside), .62)
    d, m = near(d, m, max(close, inside), .95)
    d, m = near(d, m, ball(lx + 75, y - 110, z + 5, 84.), 1.)
    rx = x - A / 2 + t / 4
    for i, j in ((-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)):
        d, m = near(d, m, ball(rx - i * 158, y - j * 158, z + 8, 58.), 1.)
    return d, m

@jit
def codespaces(x, y, z):
    # a cloud you write code in
    d, m = cloud(x + 40, y, z), .5
    for s in (-1., 1.):
        px = (x + 10) * s
        d, m = near(d, m, rod(px, y, z, 175., 75., 262., 265., -15., 262., 34.), 1.)
        d, m = near(d, m, rod(px, y, z, 265., -15., 262., 175., -105., 262., 34.), 1.)
    return near(d, m, rod(x + 10, y, z, 48., 100., 262., -48., -130., 262., 34.), 1.)

@jit
def docker_mysql(x, y, z):
    # a shipping container and a database, joined by a loopback
    px, py = x + 370, y + 40
    d = rbox(px, py, z, 265., 175., 150., 16.)
    gx = (px + 245) % 70 - 35
    d, m = max(d, -rbox(gx, py, z - 150, 15., 140., 20., 5.)), .7
    for i in range(3):
        d, m = near(d, m, drum(x - 400, y + 205 - i * 165, z, 195., 70., 26.), .8)
    d, m = near(d, m, link(y + 40, x - 50, z, 170., 98., 27.), .9)
    d, m = near(d, m, ball(x + 20, y - 58, z, 58.), 1.)
    return near(d, m, ball(x - 110, y + 138, z, 58.), 1.)

@jit
def doh(x, y, z):
    # lookups travelling through a private pipe
    d = slab(abs(np.sqrt(y * y + z * z) - 180) - 24, x, 350., 12.)
    d, m = max(d, -rbox(x, y - 90, z - 150, 235., 150., 190., 40.)), .5
    for s in (-1., 1.):
        d, m = near(d, m, ring(z, y, x - s * 350, 190., 38.), .75)
    bx = min(max(np.round(x / 235), -3.), 3.) * 235
    return near(d, m, ball(x - bx, y, z, 98.), 1.)

@jit
def calendar(x, y, z):
    # a calendar whose days will not stay put
    d, m = rbox(x, y, z, 430., 335., 38., 24.), .34
    d, m = near(d, m, rbox(x, y - 262, z - 30, 430., 74., 44., 22.), .85)
    for s in (-1., 1.):
        d, m = near(d, m, ring(z - 10, y - 330, x - s * 230, 62., 18.), 1.)
    for i in range(5):
        for j in range(3):
            if (i == 3 and j == 1) or (i == 4 and j > 0) or (i == 1 and j == 2):
                continue
            d, m = near(d, m, rbox(x + 312 - i * 156, y - 85 + j * 145, z - 50, 54., 50., 40., 16.), .9)
    ax, ay = turn(x - 175, y + 95, 24.)
    d, m = near(d, m, rbox(ax, ay, z - 75, 54., 50., 40., 16.), 1.)
    bx, by = turn(x - 415, y + 165, -38.)
    d, m = near(d, m, rbox(bx, by, z - 120, 54., 50., 40., 16.), 1.)
    cx, cy = turn(x + 120, y + 345, 14.)
    d, m = near(d, m, rbox(cx, cy, z - 140, 54., 50., 40., 16.), 1.)
    ex, ey = turn(x - 545, y + 330, 52.)
    return near(d, m, rbox(ex, ey, z - 60, 54., 50., 40., 16.), 1.)

@jit
def vlans(x, y, z):
    # two networks, one wall, a single path through it
    d = max(rbox(x, y, z, 48., 350., 250., 18.), -(np.sqrt(y * y + z * z) - 105))
    d, m = near(d, .45, rod(x, y, z, -430., 0., 0., 430., 0., 0., 34.), 1.)
    px = abs(x)
    d, m = near(d, m, ball(px - 430, y, z, 112.), .9)
    for ax, ay, az in ((610., 215., 40.), (660., -120., -60.), (330., 255., -40.), (370., -260., 60.)):
        d, m = near(d, m, rod(px, y, z, 430., 0., 0., ax, ay, az, 15.), .7)
        d, m = near(d, m, ball(px - ax, y - ay, z - az, 62.), 1.)
    return d, m

@jit
def house2(x, y):
    return max(abs(x) - 225, -y - 225, .66 * abs(x) + .75 * y - 225)

@jit
def smart_home(x, y, z):
    # a house with its devices in orbit
    d = max(slab(house2(x, y), z, 135., 26.), -drum(x, z - 150, y + 40, 112., 110., 10.))
    d, m = near(d, .5, ball(x, y + 40, z - 95, 84.), 1.)
    px, py = turn(x, y + 30, 13.)
    d, m = near(d, m, ring(px, z, py, 500., 15.), .8)
    for a, r in ((20., 62.), (95., 48.), (165., 70.), (232., 54.), (300., 66.)):
        c, s = np.cos(a * np.pi / 180) * 500, np.sin(a * np.pi / 180) * 500
        d, m = near(d, m, ball(px - c, py, z - s, r), 1.)
    return d, m

@jit
def pi_board(x, y, z):
    # a bare single-board computer, card half inserted
    d, m = rbox(x - 40, y, z, 480., 315., 24., 22.), .3
    d, m = near(d, m, rbox(x + 40, y + 10, z - 44, 118., 118., 32., 12.), .85)
    d, m = near(d, m, rbox(x - 195, y - 60, z - 38, 74., 92., 26., 10.), .65)
    d, m = near(d, m, rbox(x + 270, y + 40, z - 36, 58., 58., 24., 10.), .65)
    for i in range(3):
        d, m = near(d, m, rbox(x - 455, y - 190 + i * 190, z - 82, 92., 74., 72., 14.), .9)
    gx = x + 385 - min(max(np.round((x + 385) / 54), 0.), 12.) * 54
    gy = y - 236 - min(max(np.round((y - 236) / 50), 0.), 1.) * 50
    d, m = near(d, m, rod(gx, gy, z, 0., 0., 20., 0., 0., 74., 15.), 1.)
    for i in range(4):
        d, m = near(d, m, rod(x, y, z, -330. + i * 95, -235., 40., -290. + i * 95, -235., 40., 20.), .9)
    return near(d, m, rbox(x + 520, y + 30, z - 30, 150., 98., 14., 10.), 1.)

@jit
def envelope(x, y, z, a, b):
    d = rbox(x, y, z, a, b, 34., 18.)
    v = rod(abs(x), y, z, a - 24, b - 24, 34., 0., -b * .12, 34., 13.)
    return min(d, v)

@jit
def mail_bridge(x, y, z):
    # an envelope crossing a bridge
    d = rbox(x, y + 215, z, 660., 165., 125., 16.)
    ax = x - min(max(np.round(x / 410), -1.), 1.) * 410
    d, m = max(d, -(np.sqrt(ax * ax + (y + 380) ** 2) - 160)), .55
    for s in (-1., 1.):
        d, m = near(d, m, rod(x, y, z, -640., -35., s * 105, 640., -35., s * 105, 20.), .8)
    px, py = turn(x, y - 145, 7.)
    d, m = near(d, m, envelope(px, py, z, 265., 172.), .95)
    return near(d, m, ball(px, py + 20, z - 42, 40.), 1.)

@jit
def timer(x, y, z):
    # a countdown: the arc is the time left, spent ticks shrink
    d, m = drum(x, z, y, 285., 36., 22.), .28
    a = np.arctan2(x, y)
    if a < 0:
        a += 2 * np.pi
    if a < 4.3:
        arc = ring(x, y, z - 30, 285., 42.)
    else:
        arc = min(ball(x, y - 285, z - 30, 42.), ball(x - 285 * np.sin(4.3), y - 285 * np.cos(4.3), z - 30, 42.))
    d, m = near(d, m, arc, 1.)
    d, m = near(d, m, drum(x, z - 60, y, 118., 62., 34.), .7)
    d, m = near(d, m, rod(x, y, z, 0., 35., 122., 0., 85., 118., 16.), 1.)
    for i in range(12):
        t = i * np.pi / 6
        r = 30. if t <= 4.3 else 15.
        d, m = near(d, m, ball(x - 392 * np.sin(t), y - 392 * np.cos(t), z, r), .95)
    return d, m

@jit
def cage(x, y, z, b, e):
    """Edges of a cube."""
    p, q, r = abs(x) - b, abs(y) - b, abs(z) - b
    u, v, w = abs(p + e) - e, abs(q + e) - e, abs(r + e) - e
    f = lambda i, j, k: np.sqrt(max(i, 0.) ** 2 + max(j, 0.) ** 2 + max(k, 0.) ** 2) + min(max(i, j, k), 0.)
    return min(f(p, v, w), f(u, q, w), f(u, v, r)) - 6

@jit
def vms(x, y, z):
    # a machine inside a machine inside a machine
    d, m = cage(x, y, z, 300., 26.), .75
    d, m = near(d, m, cage(x, y, z, 188., 20.), .95)
    # brightness above 1 glows, since the cages keep the core in shadow
    return near(d, m, ball(x, y, z, 118.), 5.)

@jit
def link_preview(x, y, z):
    # a link, and the page it leads to
    px, py, pz = x - 235, y - 60, z + 90
    d = max(rbox(px, py, pz, 400., 285., 44., 24.), -rbox(px, py, pz - 44, 352., 237., 44., 10.))
    m = .26 if pz < 20 and abs(px) < 354 and abs(py) < 239 else .85
    inside = max(abs(px) - 351, abs(py) - 236)
    hill = slab(np.sqrt((px - 130) ** 2 + (py + 330) ** 2) - 320, pz - 14, 20., 12.)
    d, m = near(d, m, max(hill, inside), .7)
    d, m = near(d, m, ball(px + 60, py - 105, pz - 20, 74.), 1.)
    ax, ay = turn(x + 385, y + 190, -48.)
    d, m = near(d, m, link(ax, ay + 125, z - 150, 82., 88., 34.), 1.)
    tx, tz = turn(ax, z - 150, 62.)
    return near(d, m, link(tx, ay - 125, tz, 82., 88., 34.), .9)

@jit
def gamepad(x, y, z):
    px = abs(x)
    q, w = px - 300, abs(y - 60) - 60
    body = np.sqrt(max(q, 0.) ** 2 + max(w, 0.) ** 2) + min(max(q, w), 0.) - 130
    grip = np.sqrt((px - 385) ** 2 + (y + 175) ** 2) - 150
    d, m = pillow(blend(body, grip, 160.), z, 200.), .5
    d, m = near(d, m, min(rbox(x + 285, y - 75, z - 125, 92., 32., 38., 12.), rbox(x + 285, y - 75, z - 125, 32., 92., 38., 12.)), .95)
    for ax, ay in ((0., 66.), (0., -66.), (66., 0.), (-66., 0.)):
        d, m = near(d, m, ball(x - 285 - ax, y - 75 - ay, z - 128, 40.), 1.)
    d, m = near(d, m, drum(px - 125, z - 150, y + 75, 78., 34., 24.), .85)
    return near(d, m, ring(px - 125, y + 75, z - 184, 58., 14.), 1.)

@jit
def audit(x, y, z):
    # a lens over a field of settings
    d, m = rbox(x, y, z, 580., 340., 24., 20.), .34
    i, j = min(max(np.round(x / 128), -4.), 4.), min(max(np.round(y / 128), -2.), 2.)
    gx, gy = i * 128., j * 128.
    if (gx - 128) ** 2 + gy ** 2 < 190 ** 2:
        d, m = near(d, m, ball(x - gx, y - gy, z - 62, 56.), 1.)
    else:
        d, m = near(d, m, ball(x - gx, y - gy, z - 28, 34.), 1.)
    # A neighbor may be bigger than this cell's ball, so do not step too far. A lower
    # cap would read as shadow: render.py compares distance with length along the ray.
    d = min(d, 170.)
    d, m = near(d, m, ring(x - 128, y, z - 160, 236., 34.), 1.)
    return near(d, m, rod(x, y, z, 320., -180., 160., 520., -372., 160., 44.), 1.)

@jit
def laptop(x, y, z):
    # someone else's laptop with a prompt on it
    d, m = rbox(x, y + 270, z, 500., 24., 310., 18.), .6
    kx = x - min(max(np.round(x / 84), -5.), 5.) * 84
    kz = z + 60 - min(max(np.round((z + 60) / 84), -2.), 2.) * 84
    d, m = near(d, m, rbox(kx, y + 240, kz, 32., 16., 32., 8.), .9)
    d, m = near(d, m, rbox(x, y + 246, z - 232, 130., 8., 58., 6.), .8)
    pz, py = turn(z + 318, y + 262, 14.)
    py -= 315
    s = max(rbox(x, py, pz, 500., 312., 22., 18.), -rbox(x, py, pz - 22, 464., 276., 18., 8.))
    d, m = near(d, m, s, .22 if pz < 14 and abs(x) < 466 and abs(py) < 278 else .85)
    d, m = near(d, m, rod(x, py, pz, -300., 110., 24., -180., 0., 24., 34.), 1.)
    d, m = near(d, m, rod(x, py, pz, -180., 0., 24., -300., -110., 24., 34.), 1.)
    return near(d, m, rbox(x - 10, py + 100, pz - 24, 112., 32., 34., 14.), 1.)

@jit
def mirror(x, y, z):
    # a mirror with real depth: the reflection sits behind the frame
    d, m = max(rbox(x + 40, y, z, 300., 400., 46., 24.), -rbox(x + 40, y, z, 238., 338., 90., 8.)), .8
    d, m = near(d, m, ball(x + 70, y + 190, z - 230, 118.), 1.)
    d, m = near(d, m, ball(x + 70, y + 190, z + 230, 118.), .4)
    d, m = near(d, m, ring(x + 150, y - 200, z, 72., 17.), 1.)
    d, m = near(d, m, rod(x, y, z, -150., 200., 0., -150., 240., 0., 11.), 1.)
    d, m = near(d, m, rod(x, y, z, -150., 200., 0., -118., 184., 0., 11.), 1.)
    d, m = near(d, m, rod(x, y, z, 10., 235., 0., 150., 235., 0., 16.), .9)
    return near(d, m, rod(x, y, z, 10., 175., 0., 95., 175., 0., 16.), .9)

@jit
def mesh(x, y, z):
    # every node reaches the others
    d, m = ball(x, y, z, 138.), .85
    for i in range(6):
        a, b = i * np.pi / 3 + .3, (i + 1) * np.pi / 3 + .3
        ax, ay, az = 420 * np.cos(a), 315 * np.sin(a), 90. * (1 - 2 * (i % 2))
        bx, by, bz = 420 * np.cos(b), 315 * np.sin(b), -az
        d, m = near(d, m, rod(x, y, z, 0., 0., 0., ax, ay, az, 17.), .6)
        d, m = near(d, m, rod(x, y, z, ax, ay, az, bx, by, bz, 17.), .6)
        d, m = near(d, m, ball(x - ax, y - ay, z - az, 78.), 1.)
    for s in (-1., 1.):
        d, m = near(d, m, rod(x, y, z, s * 401, s * 93, 90., s * 640, s * 190, 0., 17.), .6)
        d, m = near(d, m, ball(x - s * 640, y - s * 190, z, 56.), 1.)
    return d, m

@jit
def steps(x, y, z):
    # the first steps got easy, the next one did not
    d, m = 1e9, 1.
    for k in range(3):
        h = 48. * (k + 1)
        d, m = near(d, m, rbox(x + 520 - k * 185, y + 350 - h, z, 92., h, 190., 12.), .75)
    d, m = near(d, m, rbox(x - 235, y, z, 200., 350., 190., 14.), .42)
    d, m = near(d, m, ball(x + 150, y + 350 - 288 - 92, z - 60, 92.), 1.)
    return d, m

@jit
def multiwan(x, y, z):
    # two uplinks in, one gateway, many devices out
    d = max(rbox(x + 60, y, z, 165., 225., 140., 26.), -drum(x + 60, z - 140, y, 104., 46., 10.))
    d, m = near(d, .5, ball(x + 60, y, z - 105, 74.), 1.)
    py = abs(y)
    d, m = near(d, m, rod(x, py, z, -900., 270., 0., -560., 270., 0., 46.), .8)
    d, m = near(d, m, rod(x, py, z, -560., 270., 0., -390., 110., 0., 46.), .8)
    d, m = near(d, m, rod(x, py, z, -390., 110., 0., -200., 110., 0., 46.), .8)
    d, m = near(d, m, ring(z, py - 110, x + 235, 52., 18.), 1.)
    for ay in (-1., 0., 1.):
        d, m = near(d, m, rod(x, y, z, 100., ay * 70, 0., 520. + 60 * (ay == 0), ay * 250, 0., 20.), .7)
        d, m = near(d, m, ball(x - 520 - 60 * (ay == 0), y - ay * 250, z, 84.), 1.)
    return d, m

@jit
def mailbox(x, y, z):
    # thousands of loose messages, filed into one box
    d = max(rbox(x, y + 215, z, 400., 185., 215., 18.), -rbox(x, y + 90, z, 362., 270., 177., 8.))
    m = .6
    for k in range(5):
        lift = (30., 75., 10., 55., 20.)[k]
        d, m = near(d, m, rbox(x - 14 * (k % 2), y + 130 - lift, z + 132 - k * 64, 322., 200., 11., 8.), .95 - .13 * (k % 2))
    ax, ay = turn(x + 330, y - 290, 22.)
    d, m = near(d, m, envelope(ax, ay, z - 60, 125., 82.), .8)
    bx, by = turn(x - 60, y - 330, -14.)
    d, m = near(d, m, envelope(bx, by, z + 40, 125., 82.), .8)
    cx, cy = turn(x - 440, y - 215, 30.)
    return near(d, m, envelope(cx, cy, z - 20, 125., 82.), .8)

@jit
def joystick(x, y, z):
    d, m = rbox(x, y + 285, z, 480., 95., 270., 34.), .45
    d, m = near(d, m, drum(x + 190, y + 185, z, 128., 24., 16.), .7)
    d, m = near(d, m, rod(x, y, z, -190., -170., 0., -130., 130., 0., 36.), .8)
    d, m = near(d, m, ball(x + 112, y - 195, z, 150.), 1.)
    d, m = near(d, m, drum(x - 110, y + 170, z - 95, 88., 44., 36.), 1.)
    return near(d, m, drum(x - 320, y + 170, z + 30, 88., 44., 36.), 1.)

@jit
def there_and_back(x, y, z):
    # server to cloud, and home again
    d, m = 1e9, 1.
    for i in range(3):
        py = y + 175 - i * 158
        d, m = near(d, m, rbox(x + 420, py, z, 215., 68., 160., 18.), .55)
        d, m = near(d, m, ball(x + 270, py, z - 160, 22.), 1.)
        d, m = near(d, m, rod(x, py, z, -580., 0., 160., -420., 0., 160., 15.), .9)
    d, m = near(d, m, cloud((x - 390) / .74, (y + 5) / .74, z / .74) * .74, .85)
    d, m = near(d, m, ring(x + 20, y, z + 20, 330., 25.), 1.)
    d, m = near(d, m, cone(y - 330, x + 40, z + 20, 74., 120.), 1.)
    return near(d, m, cone(y + 330, -x, z + 20, 74., 120.), 1.)

@jit
def notebook(x, y, z):
    px = x + 90
    d, m = rbox(px, y, z, 300., 385., 40., 24.), .4
    d, m = near(d, m, rbox(px - 14, y + 4, z + 50, 292., 372., 26., 8.), .95)
    for i in range(7):
        d, m = near(d, m, ring(px + 292, z, y - 300 + i * 100, 50., 14.), 1.)
    for i in range(4):
        w = (190., 150., 205., 95.)[i]
        d, m = near(d, m, rod(px, y, z, -150., 210. - i * 105, 42., -150. + w * 1.7, 210. - i * 105, 42., 21.), .95)
    ax, ay = turn(x - 350, y + 20, -24.)
    body = drum(ax, ay - 40, z - 120, 42., 270., 14.)
    d, m = near(d, m, body, .85)
    return near(d, m, cone(ax, -(ay + 222), z - 120, 42., 120.), 1.)

@jit
def progress(x, y, z):
    d, m = rbox(x, y + 20, z, 330., 405., 32., 24.), .32
    for i in range(5):
        w = (420., 350., 440., 300., 390.)[i]
        d, m = near(d, m, rod(x, y, z, -230., 95. - i * 95, 36., -230. + w, 95. - i * 95, 36., 21.), .7)
    d, m = near(d, m, rod(x, y, z, -600., 265., 90., 600., 265., 90., 40.), .4)
    d, m = near(d, m, rod(x, y, z, -600., 265., 90., 170., 265., 90., 58.), 1.)
    return near(d, m, ball(x - 170, y - 265, z - 90, 105.), 1.)

@jit
def tripwire(x, y, z):
    # something pressed the wire
    d, m = rbox(x, y + 365, z, 660., 30., 170., 14.), .42
    px = abs(x)
    d, m = near(d, m, drum(px - 545, y + 80, z, 62., 270., 18.), .6)
    d, m = near(d, m, ball(px - 545, y - 225, z, 84.), .9)
    d, m = near(d, m, rod(px, y, z, 545., 120., 0., 95., -70., 0., 13.), 1.)
    d, m = near(d, m, rod(px, y, z, 95., -70., 0., 0., -92., 0., 13.), 1.)
    d, m = near(d, m, ring(px - 545, z, y - 120, 66., 16.), 1.)
    return near(d, m, ball(x, y - 92, z, 172.), 1.)

@jit
def arrow2(x, y):
    head = max(-(y - 20), .8 * abs(x) + .6 * (y - 190))
    q, w = abs(x) - 44, abs(y + 80) - 110
    return min(head, np.sqrt(max(q, 0.) ** 2 + max(w, 0.) ** 2) + min(max(q, w), 0.))

@jit
def transfer(x, y, z):
    # a folder, with files going both ways
    d, m = rbox(x, y + 10, z + 60, 470., 290., 24., 20.), .6
    d, m = near(d, m, rbox(x + 285, y - 295, z + 60, 175., 58., 24., 20.), .55)
    py, pz = turn(y + 300, z - 20, -9.)
    d, m = near(d, m, rbox(x, py - 235, pz, 470., 235., 24., 20.), .32)
    d, m = near(d, m, slab(arrow2((x + 185) / 1.3, (y - 70) / 1.3) * 1.3, z - 130, 42., 16.), 1.)
    return near(d, m, slab(arrow2((x - 185) / 1.3, -(y + 20) / 1.3) * 1.3, z - 130, 42., 16.), 1.)

@jit
def panes(x, y, z):
    # four panes booting inside a host
    d = max(rbox(x, y, z, 385., 385., 105., 26.), -rbox(x, y, z - 105, 335., 335., 95., 10.))
    m = .22 if z < 95 and abs(x) < 337 and abs(y) < 337 else .7
    return near(d, m, rbox(abs(x) - 157, abs(y) - 157, z - 78, 130., 130., 62., 26.), 1.)


class Cover(NamedTuple):
    scene: Callable
    yaw: float
    pitch: float
    globe: tuple  # background sphere: center x, center y, radius
    zoom: float = 1.0  # above 1 is smaller
    shift: float = 0  # moves the subject up
    # Light fading toward the lower right. Flat faces need it for the grain to fade.
    falloff: float = 0.6
    light_x: float = -0.55  # closer to 0 when neighbors shade each other too much
    light_z: float = 0.5  # higher lights front faces that would otherwise go dark


COVERS = {
    'post-quantum-ssh': Cover(ssh, -21, 17, (1310, 960, 640), 1.07, 14, falloff=0),
    'status-displays': Cover(screens, -24, 16, (330, 1010, 560), 0.97, light_x=-0.22),
    'client-side-translation-llm': Cover(translation, -17, 14, (1230, 180, 560), 1.02),
    'domino-frame': Cover(frame, 23, 15, (300, 330, 520), 1.03),
    'hassio-thread-setup': Cover(vlans, -24, 14, (400, 260, 520), 1.02, falloff=0.35),
    'homeassistant-custom-timer': Cover(timer, 24, 16, (1240, 950, 560), 1.06),
    'notes-ai-hardware-parallels': Cover(steps, -28, -20, (1180, 300, 500), 1.17),
    'protonmail-mbox': Cover(mailbox, 22, -24, (360, 300, 520), 1.14, 18),
    'macbook': Cover(laptop, -24, -22, (1240, 260, 540), 1.2, -30),
    'link-screenshot': Cover(link_preview, -18, 14, (330, 960, 520), 1.0),
    'opnsense-multiwan': Cover(multiwan, -16, 16, (1200, 230, 540), 1.0, falloff=0.35),
    'matter-thread': Cover(mesh, 20, 14, (380, 940, 560), 1.0, falloff=0.3),
    'tailwind-read-progress': Cover(progress, 22, 14, (1230, 900, 560), 1.05),
    'win11-pve': Cover(panes, -24, 14, (360, 300, 520), 1.12, light_x=-0.3),
    'codespaces': Cover(codespaces, -14, 8, (1200, 940, 560), 0.84, light_x=-0.4, light_z=1.3),
    'serverless': Cover(there_and_back, 16, 14, (800, 180, 520), 1.0, falloff=0.35),
    'gcalapi': Cover(calendar, 22, 14, (330, 940, 540), 1.08),
    'retropie': Cover(joystick, 26, -20, (1210, 330, 540), 1.08, 36),
    'headless-rasppi': Cover(pi_board, -26, 24, (1230, 280, 540), 1.0, light_z=0.8),
    'hassio': Cover(smart_home, -20, 18, (360, 920, 560), 1.0, falloff=0.35),
    'magicmirror-list': Cover(mirror, 24, 10, (1200, 320, 520), 1.05),
    'headless_protonbridge': Cover(mail_bridge, -22, 14, (1210, 300, 520), 1.08, 40),
    'standardnotes': Cover(notebook, 24, 14, (380, 300, 520), 1.08),
    'docker-localhost-mysql': Cover(docker_mysql, -18, -18, (800, 1000, 560), 1.0, falloff=0.35, light_z=0.9),
    'libvirt': Cover(vms, 28, -20, (1200, 330, 520), 1.08, falloff=0.35, light_z=0.6),
    'lutris-overwatch': Cover(gamepad, 18, 18, (380, 280, 520), 1.0),
    'lynis': Cover(audit, 22, 14, (380, 260, 520), 1.02, falloff=0.2, light_z=0.6),
    'tripwire': Cover(tripwire, 20, -10, (400, 300, 520), 1.06, 24, falloff=0.35),
    'vsftpd': Cover(transfer, -20, 14, (1200, 320, 540), 1.05, falloff=0.35, light_z=0.9),
    'doh': Cover(doh, -22, -18, (380, 940, 560), 1.0, falloff=0.35),
}
