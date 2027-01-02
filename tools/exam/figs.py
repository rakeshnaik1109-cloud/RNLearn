"""Static line drawings for the exam chapters: every function returns an SVG string. Standard library only."""
import math

CUR = 'stroke="currentColor" fill="none"'


def svg(w, h, body, title):
    return f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{title}" font-family="inherit" font-size="14">{body}</svg>'


def line(pts, width=1.8, extra=''):
    return f'<polyline points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" {CUR} stroke-width="{width}" {extra}/>'


def text(x, y, s, anchor='middle', extra=''):
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" fill="currentColor" {extra}>{s}</text>'


def arrow(x1, y1, x2, y2, width=1.4):
    a = math.atan2(y2 - y1, x2 - x1)
    h = [(x2 - 8 * math.cos(a + d), y2 - 8 * math.sin(a + d)) for d in (.4, -.4)]
    return line([(x1, y1), (x2, y2)], width) + line([h[0], (x2, y2), h[1]], width)


def axes(x0, y0, x1, y1, xl, yl):
    return arrow(x0, y0, x1, y0) + arrow(x0, y0, x0, y1) + text(x1, y0 + 18, xl, 'end') + text(x0 - 8, y1 + 6, yl, 'end')


ACC = 'var(--accent)'


def curve(f, a, b, X, Y, n=160, width=2.2, color=ACC, dash=''):
    p = [(a + (b - a) * i / n) for i in range(n + 1)]
    return f'<polyline points="{" ".join(f"{X(x):.1f},{Y(f(x)):.1f}" for x in p)}" fill="none" stroke="{color}" stroke-width="{width}" {dash}/>'


FIGS = {}


def fig(f):
    FIGS[f.__name__] = f
    return f


def draw(name):
    return FIGS[name]()


@fig
def barrier():
    k, q = .12, .022
    b = f'<rect x="240" y="40" width="80" height="130" fill="{ACC}" opacity="0.15"/>' + line([(30, 170), (240, 170), (240, 40), (320, 40), (320, 170), (530, 170)])
    b += line([(30, 105), (530, 105)], 1, 'stroke-dasharray="5 5" opacity="0.6"') + text(522, 98, 'E', 'end') + text(280, 32, 'V₀')
    b += curve(lambda x: 34 * math.sin(k * (x - 240) + 2.2), 30, 240, lambda x: x, lambda y: 105 - y)
    A = 34 * math.sin(2.2)
    b += curve(lambda x: A * math.exp(-q * (x - 240)), 240, 320, lambda x: x, lambda y: 105 - y)
    B = A * math.exp(-q * 80)
    b += curve(lambda x: B * math.cos(k * (x - 320)) * 1.02, 320, 530, lambda x: x, lambda y: 105 - y)
    return svg(560, 190, b, 'Wave meeting a potential barrier')


@fig
def images():
    b = f'<rect x="40" y="130" width="360" height="10" fill="currentColor" opacity="0.35"/>' + line([(40, 130), (400, 130)])
    X, Y, d = 220, 130, 70
    for k in range(1, 8):
        # field lines of the pair, upper half: integrate the direction numerically
        a = math.pi * k / 8 * 1.0
        for s in (1, -1):
            x, y, p = s * 7 * math.sin(a), d + 7 * math.cos(a) * 1, []
            while y > 0 and len(p) < 400 and abs(x) < 175 and y < 125:
                p.append((X + x, Y - y))
                r1, r2 = math.hypot(x, y - d) ** 3, math.hypot(x, y + d) ** 3
                ex, ey = x / r1 - x / r2, (y - d) / r1 - (y + d) / r2
                n = math.hypot(ex, ey)
                x, y = x + 2 * ex / n, y + 2 * ey / n
            b += line(p, 1.1, 'opacity="0.75"')
    b += f'<circle cx="{X}" cy="{Y - d}" r="7" fill="{ACC}"/>' + text(X + 14, Y - d - 8, 'q', 'start')
    b += f'<circle cx="{X}" cy="{Y + d}" r="7" fill="none" stroke="{ACC}" stroke-width="2" stroke-dasharray="3 3"/>' + text(X + 14, Y + d + 5, '−q (image)', 'start')
    return svg(440, 225, b, 'Point charge above a grounded plane with its image')


@fig
def fresnel():
    X, Y = lambda t: 60 + t * 4, lambda r: 210 - 180 * r

    def R(t, p):
        a = math.radians(t); c1 = math.cos(a); c2 = math.sqrt(1 - (math.sin(a) / 1.5) ** 2)
        r = (1.5 * c1 - c2) / (1.5 * c1 + c2) if p else (c1 - 1.5 * c2) / (c1 + 1.5 * c2)
        return r * r
    b = axes(60, 210, 440, 20, 'angle of incidence', 'R') + curve(lambda t: R(t, 0), 0, 90, X, Y) + curve(lambda t: R(t, 1), 0, 90, X, Y, dash='stroke-dasharray="7 4"')
    for t in (0, 30, 56.3, 90):
        b += line([(X(t), 210), (X(t), 215)], 1) + text(X(t), 230, f'{t:.0f}°')
    b += text(54, 34, '1', 'end') + text(X(60), Y(.27), 's') + text(X(78), Y(.06), 'p')
    return svg(460, 240, b, 'Reflectivity of glass for s and p polarisation')


@fig
def phaseplane():
    X, Y = lambda t: 260 + t * 50, lambda d: 200 - d * 36
    b = f'<path d="M{X(-4)},{Y(4)} ' + ' '.join(f'L{X(t/10):.1f},{Y((t/10)**2/4):.1f}' for t in range(-40, 41)) + f' Z" fill="{ACC}" opacity="0.12"/>'
    b += arrow(40, 200, 480, 200) + arrow(260, 262, 260, 20) + text(478, 218, 'trace', 'end') + text(270, 28, 'determinant', 'start')
    b += curve(lambda t: t * t / 4, -4, 4, X, Y, width=1.6)
    for x, y, s in ((-3.4, 1.0, 'stable nodes'), (3.3, 1.0, 'unstable nodes'), (-1.55, 2.6, 'stable spirals'), (1.6, 2.6, 'unstable spirals'), (-2, -.9, 'saddles'), (2, -.9, 'saddles')):
        b += text(X(x), Y(y), s)
    b += text(266, 60, 'centres', 'start', 'font-style="italic"')
    return svg(500, 270, b, 'Classification of fixed points by trace and determinant')


@fig
def veff():
    X, Y = lambda r: 50 + r * 62, lambda v: 120 - v * 75
    b = arrow(50, 120, 480, 120) + arrow(50, 220, 50, 18) + text(478, 138, 'r', 'end') + text(42, 26, 'V', 'end')
    b += curve(lambda r: -2 / r, 1.5, 6.7, X, Y, color='currentColor', width=1.3, dash='stroke-dasharray="5 5"')
    b += curve(lambda r: 1 / r ** 2, .88, 6.7, X, Y, color='currentColor', width=1.3, dash='stroke-dasharray="2 4"')
    b += curve(lambda r: 1 / r ** 2 - 2 / r, .43, 6.7, X, Y)
    e = -.55
    r1, r2 = [(-1 + s * math.sqrt(1 + e)) / e for s in (1, -1)]
    b += line([(X(r1), Y(e)), (X(r2), Y(e))], 1.4) + text(X(r1) - 6, Y(e) + 18, 'r₁', 'end') + text(X(r2) - 10, Y(e) - 6, 'r₂', 'end') + text((X(r1) + X(r2)) / 2 - 12, Y(e) - 6, 'E &lt; 0')
    b += text(200, 96, 'L²/2μr²', 'start') + text(172, 212, '−k/r', 'start') + text(330, 176, 'V<tspan dy="4" font-size="11">eff</tspan>', 'start', f'style="fill:{ACC}"')
    return svg(500, 232, b, 'Effective potential of the Kepler problem with the turning points of a bound orbit')


@fig
def chain():
    X, Y = lambda k: 250 + k * 190, lambda w: 200 - w * 78
    m1, m2 = 2.0, 1.0
    s = 1 / m1 + 1 / m2
    f = lambda sg: lambda k: math.sqrt(max(0, s + sg * math.sqrt(s * s - 4 * math.sin(math.pi * k / 2) ** 2 / (m1 * m2))))
    b = arrow(40, 200, 470, 200) + arrow(250, 200, 250, 24) + text(468, 218, 'k', 'end') + text(258, 32, 'ω', 'start')
    b += curve(f(1), -1, 1, X, Y) + curve(f(-1), -1, 1, X, Y)
    for x, t in ((-1, '−π/a'), (1, 'π/a')):
        b += line([(X(x), 200), (X(x), 40)], 1, 'stroke-dasharray="4 4" opacity="0.6"') + text(X(x), 218, t)
    b += text(160, 50, 'optical') + text(160, 190, 'acoustic') + text(446, Y(math.sqrt(2 / m2)) + 5, '√(2C/M₂)', 'start') + text(446, Y(1) + 5, '√(2C/M₁)', 'start')
    return svg(530, 228, b, 'Dispersion of a chain with two kinds of atoms')


@fig
def morse():
    X, Y = lambda r: 50 + (r - .6) * 130, lambda v: 200 - v * 150
    V = lambda r: (1 - math.exp(-1.9 * (r - 1.35))) ** 2
    b = arrow(50, 215, 480, 215) + arrow(50, 215, 50, 15) + text(478, 232, 'r', 'end') + text(42, 24, 'V', 'end')
    b += curve(V, .985, 3.8, X, Y) + curve(lambda r: 3.61 * (r - 1.35) ** 2, .79, 1.91, X, Y, color='currentColor', width=1.2, dash='stroke-dasharray="5 5"')
    for v in range(7):
        e = .26 * (v + .5) - .0169 * (v + .5) ** 2
        r1, r2 = [1.35 - math.log(1 + s * math.sqrt(e)) / 1.9 for s in (1, -1)]
        b += line([(X(r1), Y(e)), (X(r2), Y(e))], 1.1)
    b += line([(X(1.9), Y(1)), (X(3.85), Y(1))], 1, 'stroke-dasharray="4 4" opacity="0.6"') + text(X(3.3), Y(1) - 8, 'dissociation') + text(X(1.35), 232, 'rₑ')
    b += arrow(X(3.3), Y(.5), X(3.3), Y(.97)) + arrow(X(3.3), Y(.45), X(3.3), Y(.01)) + text(X(3.3) + 10, Y(.47), 'Dₑ', 'start')
    return svg(500, 240, b, 'Morse potential with vibrational levels, compared with a parabola')


@fig
def opamps():
    def amp(x, y):
        return f'<path d="M{x},{y - 34} L{x},{y + 34} L{x + 62},{y} Z" {CUR} stroke-width="1.8"/>' + text(x + 11, y - 12, '−') + text(x + 11, y + 22, '+')

    def res(x, y, w=40):
        return f'<rect x="{x}" y="{y - 7}" width="{w}" height="14" {CUR} stroke-width="1.6"/>'

    def gnd(x, y):
        return line([(x, y), (x, y + 10)], 1.5) + line([(x - 9, y + 10), (x + 9, y + 10)], 1.8) + line([(x - 5, y + 14), (x + 5, y + 14)], 1.5)
    b = ''
    for x, inv in ((20, 1), (290, 0)):
        b += amp(x + 110, 110) + line([(x + 172, 110), (x + 215, 110)], 1.5) + text(x + 222, 102, 'V₀', 'end')
        b += line([(x + 18, 93), (x + 32, 93)], 1.5) + res(x + 32, 93) + line([(x + 72, 93), (x + 110, 93)], 1.5) + text(x + 52, 80, 'R₁')
        b += line([(x + 92, 93), (x + 92, 45), (x + 112, 45)], 1.5) + res(x + 112, 45) + line([(x + 152, 45), (x + 190, 45), (x + 190, 110)], 1.5) + text(x + 132, 32, 'R<tspan dy="3" font-size="10">f</tspan><tspan dy="-3">&#8203;</tspan>')
        if inv:
            b += text(x + 14, 98, 'Vᵢ', 'end') + line([(x + 110, 128), (x + 92, 128), (x + 92, 140)], 1.5) + gnd(x + 92, 140) + text(x + 120, 180, 'inverting: −R<tspan dy="3" font-size="10">f</tspan><tspan dy="-3">&#8203;</tspan>/R₁')
        else:
            b += line([(x + 18, 93), (x + 18, 108)], 1.5) + gnd(x + 18, 108) + line([(x + 110, 128), (x + 72, 128)], 1.5) + text(x + 66, 133, 'Vᵢ', 'end') + text(x + 120, 180, 'non-inverting: 1 + R<tspan dy="3" font-size="10">f</tspan><tspan dy="-3">&#8203;</tspan>/R₁')
    return svg(530, 190, b.replace('V₀', 'Vₒ'), 'Inverting and non-inverting amplifier')
