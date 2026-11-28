# -*- coding: utf-8 -*-
import json, random, io
from gen_countries import COUNTRIES
from gen_curated_a import HIST, GEO, SCI
from gen_curated_b import SPORT, LIT, REL, ART, TECH
from gen_curated_c import NATURE, GEN
from gen_curated_d import ART2, TECH2, NATURE2, LIT2, HIST2, SPORT2
from gen_curated_e import REL2, NAT2, ART3, TECH3, LIT3, HIST3, SPORT3, SCI2
from gen_curated_f import HIST4, SPORT4, SCI3, REL3, LIT4, ART4, TECH4, GEN2
from gen_curated_g import NAT3, HIST5, SPORT5, SCI4, REL4, LIT5, ART5, TECH5, GEN3
from gen_puzzles import PUZZ
from gen_puzzles2 import PUZZ2
from gen_puzzles3 import PUZZ3
from gen_puzzles4 import PUZZ4
from gen_puzzles5 import PUZZ5
from gen_puzzles6 import PUZZ6
from gen_puzzles7 import PUZZ7

rng = random.Random(20261128)
FAMOUS = set("""مصر السعودية الإمارات الكويت قطر البحرين عُمان اليمن الأردن لبنان سوريا العراق فلسطين تركيا إيران الصين اليابان الهند باكستان إندونيسيا ماليزيا تايلاند فيتنام الفلبين سنغافورة أفغانستان بريطانيا فرنسا ألمانيا إيطاليا إسبانيا البرتغال هولندا بلجيكا سويسرا النمسا السويد النرويج الدنمارك فنلندا أيرلندا اليونان بولندا أوكرانيا روسيا الولايات المتحدة كندا المكسيك كوبا البرازيل الأرجنتين تشيلي بيرو كولومبيا فنزويلا أستراليا نيوزيلندا الجزائر المغرب تونس ليبيا السودان إثيوبيا كينيا نيجيريا غانا السنغال جنوب أفريقيا الصومال موريتانيا تنزانيا جيبوتي""".split())

qs = []
seen = set()
def add(cat, q, a, w, lvl):
    key = q.strip()
    if key in seen: return
    seen.add(key)
    w = [x for x in dict.fromkeys(w) if x != a][:3]
    if len(w) < 3: return
    qs.append({"c": cat, "q": q, "a": a, "w": w, "l": lvl})

caps = [c[1] for c in COUNTRIES]
names = [c[0] for c in COUNTRIES]
curs = sorted(set(c[2] for c in COUNTRIES))
CONTS = ["أفريقيا","آسيا","أوروبا","أمريكا الشمالية","أمريكا الجنوبية","أوقيانوسيا"]

def others(pool, correct, n=3):
    c = [x for x in pool if x != correct]
    rng.shuffle(c)
    return c[:n]

for name, cap, cur, cont in COUNTRIES:
    fame = 1 if name in FAMOUS else 2
    add("جغرافيا", "ما هي عاصمة %s؟" % name, cap, others(caps, cap), fame)
    add("جغرافيا", "%s هي عاصمة أي دولة؟" % cap, name, others(names, name), min(3, fame+1))
    add("جغرافيا", "ما هي العملة الرسمية في %s؟" % name, cur, others(curs, cur), min(3, fame+1))
    add("جغرافيا", "في أي قارة تقع %s؟" % name, cont, others(CONTS, cont), 1 if name in FAMOUS else 2)

for src in (PUZZ, PUZZ2, HIST, GEO, SCI, SPORT, LIT, REL, ART, TECH, NATURE, GEN, ART2, TECH2, NATURE2, LIT2, HIST2, SPORT2, REL2, NAT2, ART3, TECH3, LIT3, HIST3, SPORT3, SCI2, HIST4, SPORT4, SCI3, REL3, LIT4, ART4, TECH4, GEN2, NAT3, HIST5, SPORT5, SCI4, REL4, LIT5, ART5, TECH5, GEN3, PUZZ3, PUZZ4, PUZZ5, PUZZ6, PUZZ7):
    for cat, q, a, w1, w2, w3, lvl in src:
        add(cat, q, a, [w1, w2, w3], lvl)

for i, item in enumerate(qs):
    item["id"] = i

cats = sorted(set(q["c"] for q in qs))
out = "window.QB=" + json.dumps({"cats": cats, "q": qs}, ensure_ascii=False, separators=(",", ":")) + ";\n"
io.open("data.js", "w", encoding="utf-8").write(out)
from collections import Counter
print("total:", len(qs))
print(Counter(q["c"] for q in qs))
