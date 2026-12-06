# -*- coding: utf-8 -*-
# الجولة 44: ألغاز "مين مش عاصمة؟" — المدن غير العواصم معروفة وثابتة يدويًا، والعواصم من جدول الدول
import random
from gen_countries import COUNTRIES
r = random.Random(20261128 + 44)
PUZZ7 = []
def p(q, a, wrongs, lvl):
    ws = []
    for w in wrongs:
        if w != a and w not in ws:
            ws.append(w)
    if len(ws) >= 3:
        PUZZ7.append(("ألغاز وذكاء", q, a, ws[0], ws[1], ws[2], lvl))

# مدن مشهورة ليست عواصم (متحقق منها يدويًا — ولا واحدة منها عاصمة أي دولة في الجدول)
NOT_CAPS = ["الإسكندرية","دبي","إسطنبول","نيويورك","الدار البيضاء","حلب","مومباي","شيكاغو","لوس أنجلوس","برشلونة","ميونخ","تورونتو","سيدني","ساو باولو","جدة","المنصورة","ملبورن","ريو دي جانيرو","هامبورغ","ليفربول"]

CAPS = list({c[1] for c in COUNTRIES})
CAPS_SET = set(CAPS)
# تأكد إن مفيش مدينة من NOT_CAPS موجودة كعاصمة
NOT_CAPS = [n for n in NOT_CAPS if n not in CAPS_SET]

seen = set()

# 1) مين مش عاصمة؟ (3 عواصم + مدينة غير عاصمة = الإجابة)
for _ in range(26):
    odd = r.choice(NOT_CAPS)
    trio = r.sample(CAPS, 3)
    opts = trio + [odd]
    r.shuffle(opts)
    q = "أي مدينة مما يلي ليست عاصمة؟ (%s)" % "، ".join(opts)
    if q in seen:
        continue
    seen.add(q)
    p(q, odd, trio, 3)

# 2) مين العاصمة؟ (3 غير عواصم + عاصمة = الإجابة)
for _ in range(20):
    ans = r.choice(CAPS)
    trio = r.sample(NOT_CAPS, 3)
    opts = trio + [ans]
    r.shuffle(opts)
    q = "أي مدينة مما يلي عاصمة؟ (%s)" % "، ".join(opts)
    if q in seen:
        continue
    seen.add(q)
    p(q, ans, trio, 2)
