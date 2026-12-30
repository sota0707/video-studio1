# Score and foley, all synthesised. Tempo 72; key D major pentatonic.
import json, os, sys, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
import sfx
from sfx import SR, t_, bp, lp, hp, noise, norm, env_exp, add
E = json.load(open(f'{HERE}/events.json')); DUR = E['dur']; N = int(DUR * SR)
rng = np.random.default_rng(4); music = np.zeros((N, 2)); fx = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(b, x, at, g=1., pan=0.):
    s = int(at * SR); x = x[:max(0, N - s)]; b[s:s+len(x), 0] += x * g * np.sqrt((1 - pan) / 2); b[s:s+len(x), 1] += x * g * np.sqrt((1 + pan) / 2)
def kalimba(m, d=2.2):
    t = t_(d); f = hz(m); return (np.sin(2*np.pi*f*t) * np.exp(-t/.7) + .28*np.sin(2*np.pi*f*2.01*t)*np.exp(-t/.25) + .16*np.sin(2*np.pi*f*5.4*t)*np.exp(-t/.05)) * np.minimum(1, t/.003)
def bell(m, d=4.5):
    t = t_(d); f = hz(m); return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t/q) for k, a, q in [(1,1,1.6),(2,.4,.9),(3.01,.22,.5),(5.2,.1,.2)]) * np.minimum(1, t/.004)
def pad(ms, d, at=1.2, rel=2.):
    t = t_(d); e = np.clip(t/at, 0, 1)**1.5 * np.clip((d-t)/rel, 0, 1)**1.5
    return norm(lp(sum(np.sin(2*np.pi*hz(m)*q*t + i) * a for i, m in enumerate(ms) for q, a in [(1,.7),(1.003,.7),(2,.2)]), 2400)) * e
B = 60/72
# seed: single notes
for at, m in [(.3, 62), (1.5, 69), (2.6, 66), (3.3, 71)]: put(music, kalimba(m), at, .42)
# climb: eighths that accelerate to sixteenths, rising
at, i, sc = 4.1, 0, [62, 66, 69, 71, 69, 74, 71, 76, 74, 78, 76, 81, 78, 83, 81, 86, 83, 88]
while at < 8.9:
    put(music, kalimba(sc[min(i, len(sc)-1)]), at, .3 + .012*i, .35*(-1)**i); i += 1; at += B/2 * (1 - .45*np.clip((at-4.1)/4.6, 0, 1))
put(music, pad([50, 57, 62, 66], 5.4, 2.4, .9), 4.0, .2)
# 9.2-12.5 silence, then the bloom
put(music, pad([50, 57, 62, 66, 69, 76], 9, .8, 3.2), 12.5, .42)
put(music, pad([55, 62, 67, 71], 6, 1.4, 3), 15.4, .2)
for k, m in enumerate([74, 78, 81, 86, 90]): put(music, bell(m), 12.55 + .13*k, .34, -.4 + .2*k)
penta = [74, 76, 78, 81, 83, 86, 88, 90, 93]; j = 0
for e in E['ev']:
    if e['type'] == 'pop': put(music, bell(penta[j % 9], 3), e['t'] + .1, .2, e['pan']); put(music, kalimba(penta[j % 9] - 12), e['t'] + .1, .3, e['pan']); j += 1
for at, m in [(17.9, 69), (18.7, 66), (19.5, 62)]: put(music, kalimba(m, 2.6), at, .42)
def rustle(d, lo=1800, hi=6500):
    t = t_(d); return norm(bp(noise(d), lo, hi) * (.6 + .4*np.sin(2*np.pi*9*t)) * np.sin(np.pi*t/d)**1.3)
for e in E['ev']:
    T, k, p = e['t'], e['type'], e.get('pan', 0)
    if k == 'brush': put(fx, rustle(.55), T, .1, p)
    if k == 'pop': put(fx, rustle(.35, 2500, 8000), T, .07, p)
    if k == 'write': put(fx, rustle(.65, 3000, 9000), T, .055)
    if k == 'bloom': put(fx, rustle(1.7, 900, 5000), T, .2)
    if k == 'stamp': put(fx, sfx.thump(1, 85), T, .5)
    if k == 'crack': put(fx, norm(lp(noise(.5), 500) * env_exp(.5, .1)), T, .22); put(fx, rustle(2.0, 200, 900), T, .13)
    if k == 'drip':
        t = t_(.5); f = 900 + 900*np.exp(-t/.02); d = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t/.07); put(fx, d, T, .55)
        for q in range(1, 4): put(fx, d, T + .17*q, .55 * .32**q, .5*(-1)**q)
# air: quiet throughout, thinner in the silence
air = norm(lp(hp(noise(DUR), 250), 1100)); x = t_(DUR)[:N]; put(fx, air * np.interp(x, [0, 4, 9, 9.6, 12.4, 14, 20, DUR], [.5, .8, .9, .3, .3, .9, .8, 0]), 0, .035)
# morning birds
for at, f0, p in [(14.2, 3300, -.6), (14.45, 3700, -.6), (16.1, 4100, .6), (16.28, 3800, .6), (16.46, 4200, .6), (19.0, 3400, -.4), (19.22, 3900, -.4)]:
    t = t_(.13); put(fx, np.sin(2*np.pi*np.cumsum(f0 + 700*np.sin(np.pi*t/.13))/SR) * np.sin(np.pi*t/.13)**2, at, .055, p)
ir = lp(noise(2.0), 5000) * np.exp(-t_(2.0)/.45); ir /= np.sqrt((ir**2).sum()); from scipy.signal import fftconvolve
mix = music + fx; wet = np.stack([fftconvolve(mix[:, c], np.roll(ir, c*211))[:N] for c in (0, 1)], 1); mix = mix + .2*wet
mix[-int(1.3*SR):] *= (np.linspace(1, 0, int(1.3*SR))**1.5)[:, None]
mix *= .8/np.abs(mix).max(); assert np.isfinite(mix).all()
os.makedirs(f'{HERE}/out', exist_ok=True); sf.write(f'{HERE}/out/mix.wav', mix, SR)
for a, b in [(0,4),(4,9),(9.8,11.9),(12.5,15),(15,21)]: print(a, b, 'RMS dB %.1f' % (20*np.log10(np.sqrt((mix[int(a*SR):int(b*SR)]**2).mean())+1e-9)))
