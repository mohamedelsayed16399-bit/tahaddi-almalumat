# -*- coding: utf-8 -*-
# الجولة 32: أنواع ألغاز جديدة، كلها محسوبة برمجيًا
import random
r = random.Random(2026)
PUZZ2 = []
def p(q, a, wrongs, lvl):
    ws = []
    for w in wrongs:
        if w != a and w not in ws:
            ws.append(w)
    if len(ws) >= 3:
        PUZZ2.append(("ألغاز وذكاء", q, a, ws[0], ws[1], ws[2], lvl))

# 1) كسور من عدد
for _ in range(20):
    den = r.choice([2,4,5,8,10,20])
    num = r.choice([n for n in range(1, den) if __import__('math').gcd(n, den) == 1] or [1])
    base = den * r.randint(5, 40)
    ans = base * num // den
    p("كم يساوي %d/%d من %d؟" % (num, den, base), str(ans),
      [str(base // den), str(ans + den), str(max(1, ans - den))], 2)

# 2) باقي القسمة
for _ in range(16):
    b = r.choice([3,4,6,7,8,9,11])
    a_ = b * r.randint(5, 20) + r.randint(1, b - 1)
    ans = a_ % b
    p("ما باقي قسمة %d على %d؟" % (a_, b), str(ans),
      [str((ans+1) % b if (ans+1)%b else ans+2), str(a_ // b), str(max(0, ans-1) if ans>0 else ans+2)], 2)

# 3) فلوس: سعر × كمية
ITEMS = [("كيلو برتقال", "جنيه"), ("كيلو تفاح", "جنيه"), ("علبة عصير", "جنيه"), ("رغيف عيش", "قرش"), ("قلم", "جنيه"), ("كشكول", "جنيه")]
for _ in range(16):
    it, cur = r.choice(ITEMS)
    price = r.choice([5,8,10,12,15,20,25,30])
    n = r.choice([2,3,4,5,6,8,10])
    ans = price * n
    p("لو سعر ال%s %d %s، هتدفع كام في %d؟" % (it, price, cur, n), str(ans) + " " + cur,
      [str(price*(n+1)) + " " + cur, str(price*(n-1) if n>1 else price*n+7) + " " + cur, str(price+n) + " " + cur], 1)

# 4) الباقي من الفلوس
for _ in range(12):
    paid = r.choice([50,100,200])
    cost = r.randint(paid//5, paid-7)
    ans = paid - cost
    p("اشتريت حاجة بـ %d جنيه ودفعت %d. كم الباقي ليك؟" % (cost, paid), str(ans) + " جنيه",
      [str(ans+5) + " جنيه", str(max(1,ans-5)) + " جنيه", str(paid-cost+10) + " جنيه"], 1)

# 5) تحويل وقت
for _ in range(10):
    h = r.randint(2, 9); extra = r.choice([15,20,30,45])
    ans = h*60 + extra
    p("كم دقيقة في %d ساعات و%d دقيقة؟" % (h, extra), str(ans) + " دقيقة",
      [str(h*60) + " دقيقة", str(ans+15) + " دقيقة", str((h+1)*60) + " دقيقة"], 1)
for _ in range(8):
    m = r.choice([90,120,150,180,210,240,300])
    ans = m // 60
    rem = m % 60
    a_txt = "%d ساعة" % ans if rem == 0 else "%d ساعة و%d دقيقة" % (ans, rem)
    w1 = "%d ساعة" % (ans+1)
    w2 = "%d ساعة و%d دقيقة" % (ans, (rem+30)%60) if rem else "%d ساعة و30 دقيقة" % ans
    w3 = "%d ساعة" % max(1, ans-1)
    p("%d دقيقة يعني كام ساعة؟" % m, a_txt, [w1, w2, w3], 2)

# 6) الرقم المعكوس (فكر في رقم)
for _ in range(18):
    x = r.randint(4, 30); m = r.choice([2,3,4,5]); b = r.randint(3, 25)
    res = x * m + b
    p("فكّر في رقم، اضربه في %d وزود عليه %d، هيطلع %d. ما هو الرقم؟" % (m, b, res), str(x),
      [str(x+1), str(max(1,x-1)), str((res-b)//m + m if (res-b)//m + m != x else x+2)], 2)

# 7) مجموع وفرق رقمين
seen7 = set()
for _ in range(14):
    a_, b_ = r.sample(range(2, 30), 2)
    if a_ < b_: a_, b_ = b_, a_
    key = (a_, b_)
    if key in seen7: continue
    seen7.add(key)
    p("رقمان مجموعهما %d والفرق بينهما %d. ما هو الرقم الأكبر؟" % (a_+b_, a_-b_), str(a_),
      [str(b_), str(a_+1), str(max(2,a_-1))], 3)
