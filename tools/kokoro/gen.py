"""Generate Kokoro TTS clips for the English Arcade games.

    python gen.py                 all games with a jobs/<slug>.json
    python gen.py recipe-rush     one game
    python gen.py --index-only    only rewrite audio/index.js files

Reads jobs/<slug>.json (made by harvest.js), writes <game>/audio/<v>-<hash>.mp3
for clips that do not exist yet, removes clips no longer listed, and writes
<game>/audio/index.js. Needs: pip install kokoro-onnx soundfile; ffmpeg on PATH;
model files in ~/.cache/kokoro (kokoro-v1.0.onnx, voices-v1.0.bin).
"""
import json, os, subprocess, sys, time
from multiprocessing import Pool

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
MODEL = os.path.join(os.path.expanduser('~'), '.cache', 'kokoro')
VOICES = {'f': 'af_heart', 'm': 'am_michael'}
SPEED = 0.9
WORKERS = int(os.environ.get('KV_WORKERS', '6'))
THREADS = int(os.environ.get('KV_THREADS', '3'))
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')

_k = None


def _init():
    global _k
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    so = ort.SessionOptions()
    so.intra_op_num_threads = THREADS
    so.inter_op_num_threads = 1
    sess = ort.InferenceSession(os.path.join(MODEL, 'kokoro-v1.0.onnx'), sess_options=so, providers=['CPUExecutionProvider'])
    _k = Kokoro.from_session(sess, os.path.join(MODEL, 'voices-v1.0.bin'))


def _make(job):
    text, voice, out = job
    try:
        samples, sr = _k.create(text, voice=VOICES[voice], speed=SPEED, lang='en-us')
        pcm = samples.astype('float32').tobytes()
        tmp = out + '.part.mp3'
        p = subprocess.run([FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', 'pipe:0',
                            '-af', 'afade=t=in:d=0.01', '-c:a', 'libmp3lame', '-b:a', '32k', tmp],
                           input=pcm, capture_output=True)
        if p.returncode != 0:
            return (out, 'ffmpeg: ' + p.stderr.decode(errors='replace')[:200])
        for attempt in range(10):  # Windows: a scanner or server may hold the file for a moment
            try:
                os.replace(tmp, out)
                break
            except PermissionError:
                if attempt == 9:
                    raise
                time.sleep(0.3)
        return (out, None)
    except Exception as e:  # keep going; the game falls back to the browser voice
        return (out, repr(e)[:200])


def write_index(adir, jobs):
    have = {'f': [], 'm': []}
    for j in jobs:
        if os.path.exists(os.path.join(adir, f"{j['v']}-{j['h']}.mp3")):
            have[j['v']].append(j['h'])
    body = ',\n'.join(f"  {v}: '{' '.join(sorted(set(hs)))}'" for v, hs in have.items() if hs)
    with open(os.path.join(adir, 'index.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* Kokoro voice clips in this folder (made by Game Hub/tools/kokoro). */\n')
        f.write('window.KVOICE_INDEX = {\n' + body + '\n};\n')
    return sum(len(v) for v in have.values())


def main():
    args = sys.argv[1:]
    index_only = '--index-only' in args
    args = [a for a in args if not a.startswith('--')]
    games = json.load(open(os.path.join(HERE, 'games.json'), encoding='utf-8'))
    todo, per_game = [], {}
    for slug, g in games.items():
        if args and slug not in args:
            continue
        jf = os.path.join(HERE, 'jobs', slug + '.json')
        if not os.path.exists(jf):
            continue
        jobs = json.load(open(jf, encoding='utf-8'))
        adir = os.path.join(ROOT, g['src'], 'audio')
        os.makedirs(adir, exist_ok=True)
        per_game[slug] = (adir, jobs)
        want = {f"{j['v']}-{j['h']}.mp3" for j in jobs}
        for name in os.listdir(adir):  # stale clips
            if name.endswith('.mp3') and name not in want:
                os.remove(os.path.join(adir, name))
        for j in jobs:
            out = os.path.join(adir, f"{j['v']}-{j['h']}.mp3")
            if not os.path.exists(out):
                todo.append((j['text'], j['v'], out))
    if not index_only and todo:
        todo.sort(key=lambda t: -len(t[0]))  # long lines first: better load balance
        print(f'generating {len(todo)} clips with {WORKERS} workers x {THREADS} threads', flush=True)
        t0, done, errs = time.time(), 0, 0
        with Pool(WORKERS, initializer=_init) as pool:
            for out, err in pool.imap_unordered(_make, todo, chunksize=2):
                done += 1
                if err:
                    errs += 1
                    print('ERR', os.path.basename(out), err, flush=True)
                if done % 50 == 0 or done == len(todo):
                    el = time.time() - t0
                    print(f'{done}/{len(todo)}  {el:.0f}s  eta {el / done * (len(todo) - done):.0f}s  errors {errs}', flush=True)
    for slug, (adir, jobs) in per_game.items():
        n = write_index(adir, jobs)
        size = sum(os.path.getsize(os.path.join(adir, f)) for f in os.listdir(adir) if f.endswith('.mp3'))
        print(f'{slug:16} {n:5} clips  {size / 1e6:6.1f} MB', flush=True)


if __name__ == '__main__':
    main()
