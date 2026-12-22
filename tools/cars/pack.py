"""Склеює кілька bin-файлів машин (gltf2game.build: <kind>.bin) в один, щоб гра вантажила їх одним запитом.
python3 -I tools/cars/pack.py OUT.bin A.bin B.bin ...   (текстури <kind>_*.jpg копіюються поруч з OUT.bin окремо)"""
import json, struct, sys

def read(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[:4])[0]
    return json.loads(b[4:4 + n]), b[4 + n:]

def main(out, *src):
    H, blob = {}, bytearray()
    for p in src:
        h, b = read(p)
        base = len(blob); blob += b; blob += b'\0' * (-len(blob) % 4)
        for k, v in h.items():
            assert k not in H, k
            for part in ('coachwork', 'details', 'windows', 'frontlights', 'wheel'):
                m = v[part]
                for f in ('pos', 'nrm', 'uv', 'idx'): m[f] += base
            H[k] = v
    hj = json.dumps(H, separators=(',', ':')).encode(); hj += b' ' * (-(4 + len(hj)) % 4)
    open(out, 'wb').write(struct.pack('<I', len(hj)) + hj + bytes(blob))
    print(out, len(H), 'kinds', 4 + len(hj) + len(blob), 'bytes')

if __name__ == '__main__': main(*sys.argv[1:])
