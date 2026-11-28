# -*- coding: utf-8 -*-
# ألغاز وذكاء: كل سؤال وجوابه محسوبين برمجيًا فالإجابة الصح مضمونة
import random
r = random.Random(777)
PUZZ = []
def p(q, a, wrongs, lvl):
    ws = []
    for w in wrongs:
        if w != a and w not in ws:
            ws.append(w)
    if len(ws) >= 3:
        PUZZ.append(("ألغاز وذكاء", q, a, ws[0], ws[1], ws[2], lvl))

def near(x, ds):
    out = []
    for d in ds:
        out.append(x + d)
    return [str(v) for v in out]

# 1) متواليات حسابية: أكمل النمط
for _ in range(28):
    a = r.randint(2, 20); d = r.choice([2,3,4,5,6,7,9,11])
    n = r.choice([4,5])
    seq = [a + d*i for i in range(n)]
    ans = a + d*n
    lvl = 1 if d <= 5 else 2
    p("أكمل النمط: %s، ...؟" % "، ".join(map(str, seq)), str(ans),
      near(ans, [d, -d, 1]), lvl)

# 2) متواليات هندسية
for _ in range(12):
    a = r.randint(2, 6); g = r.choice([2,3])
    seq = [a * g**i for i in range(4)]
    ans = a * g**4
    p("أكمل النمط: %s، ...؟" % "، ".join(map(str, seq)), str(ans),
      [str(ans*g), str(ans+g), str(ans-1)], 3)

# 3) مربعات ومكعبات
for n in range(11, 26):
    p("كم يساوي %d²؟" % n, str(n*n), [str(n*n + n), str(n*n - n), str((n+1)**2)], 2)
for n in range(3, 11):
    p("كم يساوي %d³؟" % n, str(n*n*n), [str(n*n*n + n*n), str(3*n), str((n+1)**3)], 3)

# 4) نسب مئوية
for _ in range(22):
    pct = r.choice([5,10,15,20,25,30,40,50,60,75,80])
    base = r.choice([40,60,80,100,120,140,160,180,200,240,300,360,400,500])
    ans = base * pct // 100
    if base * pct % 100: continue
    p("كم تساوي %d%% من %d؟" % (pct, base), str(ans),
      [str(base * (100-pct) // 100), str(ans + 10), str(max(1, ans - 10))], 1 if pct in (10,25,50) else 2)

# 5) معادلات بسيطة
for _ in range(22):
    x = r.randint(3, 30); b = r.randint(5, 40)
    s = x + b
    p("لو س + %d = %d، كم قيمة س؟" % (b, s), str(x), [str(x+1), str(x-1), str(s)], 1)
for _ in range(12):
    x = r.randint(2, 20); m = r.choice([2,3,4,5])
    s = m * x
    p("لو %d × س = %d، كم قيمة س؟" % (m, s), str(x), [str(x+m), str(s - m), str(m)], 2)

# 6) متوسطات
for _ in range(12):
    vals = [r.randint(5, 60) for _ in range(3)]
    sm = sum(vals)
    if sm % 3: continue
    ans = sm // 3
    p("ما متوسط الأرقام %s؟" % " و".join(map(str, vals)), str(ans),
      [str(ans+3), str(max(1,ans-3)), str(sm)], 2)

# 7) سرعة ومسافة
for _ in range(14):
    v = r.choice([30,40,50,60,70,80,90,100,120])
    t = r.choice([2,3,4,5,6])
    ans = v * t
    p("عربية ماشية بسرعة %d كم/ساعة، هتقطع كام كيلومتر في %d ساعات؟" % (v, t), str(ans),
      [str(v*(t+1)), str(v*(t-1)), str(v + t)], 1 if t <= 3 else 2)

# 8) أعمار
for _ in range(12):
    y = r.randint(5, 20); m = r.choice([2,3,4])
    p("عمر أحمد %d أضعاف عمر أخوه اللي عنده %d سنين. كم عمر أحمد؟" % (m, y), str(m*y),
      [str(m*y + m), str(y + m), str(m*y - m)], 1)
for _ in range(10):
    cur = r.randint(10, 30); k = r.choice([5,10,15,20])
    p("عندي %d سنة دلوقتي، كم هيكون عمري بعد %d سنة؟" % (cur, k), str(cur+k),
      [str(cur+k+1), str(cur*k if cur*k>cur+k+1 else cur+k+5), str(max(1,cur-k))], 1)

# 9) آحاد ضرب كبيرة (ذهني)
for _ in range(16):
    a = r.randint(12, 25); b = r.randint(3, 9)
    ans = a * b
    p("احسب ذهنيًا: %d × %d = ؟" % (a, b), str(ans),
      [str(ans + a), str(max(1, ans - a)), str(ans + 10)], 2 if a < 20 else 3)

# 10) العدد المختلف (أولي/زوجي/مربع كامل)
PRIMES = {2,3,5,7,11,13,17,19,23,29,31,37,41,43,47}
for _ in range(10):
    odd_prime = r.choice(sorted(PRIMES - {2}))
    evens = r.sample([4,6,8,10,12,14,16,18,20,22,24,26], 3)
    grp = evens + [odd_prime]; r.shuffle(grp)
    p("أي رقم مختلف عن الباقي؟ %s" % "، ".join(map(str, grp)), str(odd_prime),
      [str(e) for e in evens], 2)
for _ in range(8):
    sq = r.choice([4,9,16,25,36,49,64,81,100,121,144])
    nons = r.sample([x for x in range(5, 150) if int(x**0.5)**2 != x], 3)
    grp = nons + [sq]; r.shuffle(grp)
    p("أي رقم مختلف عن الباقي؟ %s" % "، ".join(map(str, grp)), str(sq),
      [str(n) for n in nons], 3)
