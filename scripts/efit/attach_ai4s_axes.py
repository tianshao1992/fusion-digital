"""Attach only the matching offline EFIT axis to the existing AI4S contour snapshots.

Run from repository root: python scripts/efit/attach_ai4s_axes.py PRIVATE_NPZ_DIR
Inputs are the original keyframe exports (frameT in ms, RMAXIS/ZMAXIS in metres).
The unmodified SVG paths remain the single source for the contest and prototype.
After regeneration run npm run assets:refresh-lock.
"""
import hashlib
import json
from pathlib import Path
import sys
import numpy as np


def project(file, source):
    data = json.loads(file.read_bytes())
    with np.load(source / (file.stem + '.npz'), allow_pickle=False) as raw:
        assert int(raw['shot']) == data['shot'] == int(file.stem)
        assert [f['t'] for f in data['frames']] == raw['frameT'].tolist()
        assert [t for t, _ in data['series']['kappa']] == raw['tms'].tolist()
        for key, samples in data['series'].items():
            assert np.allclose(raw[key], samples, atol=.001, rtol=0)
        for frame, r, z in zip(data['frames'], raw['RMAXIS'], raw['ZMAXIS'], strict=True):
            if any(frame['lines']):
                assert .2 < r < 2.2 and abs(z) < 1.9
                frame['axis'] = [round(float(r), 6), round(float(z), 6)]
    blob = json.dumps(data, separators=(',', ':'), allow_nan=False).encode('utf-8')
    times = [frame['t'] for frame in data['frames']]
    assert any(f['t'] == 300 and any(f['lines']) for f in data['frames'])
    return blob, dict(shot=data['shot'], sha256=hashlib.sha256(blob).hexdigest(),
                      count=len(times), start=times[0], end=times[-1],
                      gaps=[[a[1], b[0]] for a, b in zip(data['spans'], data['spans'][1:])])


if __name__ == '__main__':
    files = sorted(Path('public/data/ai4s-2026').glob('[0-9]*.json'))
    assert len(files) == 23
    results = [project(f, Path(sys.argv[1])) for f in files]
    manifest = Path('app/components/efit/ai4s-catalog.json')
    manifest.write_bytes(('[' + '\n' + ',\n'.join(
        '  ' + json.dumps(meta, separators=(',', ':')) for _, meta in results
    ) + '\n]\n').encode('utf-8'))
    for file, (blob, _) in zip(files, results):
        file.write_bytes(blob)
