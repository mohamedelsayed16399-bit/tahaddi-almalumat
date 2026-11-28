# -*- coding: utf-8 -*-
# الجولة 38: أنماط أرقام متقدمة — كلها محسوبة برمجيًا
import random
r = random.Random(20261128 + 38)
PUZZ4 = []
def p(q, a, wrongs, lvl):
    ws = []
    for w in wrongs:
        if w != a and w not in ws:
            ws.append(w)
    if len(ws) >= 3:
        PUZZ4.append(("ألغاز وذكاء", q, a, ws[0], ws[1], ws[2], lvl))

def fmt(nums):
    return "، ".join(str(n) for n in nums)

def numwrongs(ans, deltas):
    out = []
    for d in deltas:
        v = ans + d
        if v > 0 and v != ans:
            out.append(str(v))
    return out

seen = set()

# 1) فيبوناتشي: كل حد = مجموع اللي قبله
for _ in range(22):
    a, b = r.randint(1, 9), r.randint(1, 9)
    seq = [a, b]
    while len(seq) < 5:
        seq.append(seq[-1] + seq[-2])
    ans = seq[-1] + seq[-2]
    q = "أكمل النمط: %s، ...؟" % fmt(seq)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [seq[-1], -seq[-2], 1, -1, 2]), 3)

# 2) مربعات كاملة
for _ in range(14):
    start = r.randint(1, 10)
    seq = [(start + i) ** 2 for i in range(4)]
    ans = (start + 4) ** 2
    q = "أكمل النمط: %s، ...؟" % fmt(seq)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [-(2 * (start + 3) + 1) + 2 * (start + 3), 2 * (start + 4), -(start + 4), seq[-1] - seq[-2]]), 2)

# 3) مكعبات كاملة
for _ in range(10):
    start = r.randint(1, 6)
    seq = [(start + i) ** 3 for i in range(4)]
    ans = (start + 4) ** 3
    q = "أكمل النمط: %s، ...؟" % fmt(seq)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [(start + 4) ** 2, -(ans - (start + 3) ** 3) + (start + 3) ** 3 - (start + 2) ** 3, 9, -9]), 3)

# 4) مضاعفة ×2 أو ×3
for _ in range(18):
    mult = r.choice([2, 3])
    a = r.randint(2, 15)
    seq = [a]
    while len(seq) < 4:
        seq.append(seq[-1] * mult)
    ans = seq[-1] * mult
    q = "أكمل النمط: %s، ...؟" % fmt(seq)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [seq[-1], -seq[-2], mult, -mult]), 2)

# 5) أعداد أولية
PRIMES = [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61]
for _ in range(12):
    start = r.randint(0, len(PRIMES) - 5)
    seq = PRIMES[start:start+4]
    ans = PRIMES[start+4]
    q = "أكمل النمط: %s، ...؟" % fmt(seq)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [2, -2, 1, 4]), 3)

# 6) أعداد مثلثية (1،3،6،10،...)
for _ in range(10):
    start = r.randint(1, 8)
    tri = [n * (n + 1) // 2 for n in range(start, start + 4)]
    ans = (start + 4) * (start + 5) // 2
    q = "أكمل النمط: %s، ...؟" % fmt(tri)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [-(start + 4), start + 5, -(start + 3), 2 * (start + 4)]), 3)
