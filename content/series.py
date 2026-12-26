"""Build the Wounds to Wings series timetable (episodes in book order).
Writes content/series.json, content/SERIES_TIMETABLE.md and content/series_timetable.csv."""
import json, csv, datetime as dt
START = dt.date(2026, 12, 12)  # post 01 = JAMB Novel Switch (trailer)

from series_eps import EPS
EXISTING = {"8 A's and a Zoo Trip":"story-ch01-zoo-trip","Ten Blocks, Ten Days":"story-ch01-agbara-ara","The Drummer Who Couldn't See":"story-ch02-blind-drummer","The Receipt":"story-ch03-receipt","The Powder in Ade's Bag":"story-ch04-powder-in-bag","Dinner With a Gun":"story-ch05-dinner-with-a-gun","Yes, I Do!":"story-ch07-yes-i-do"}
CHT = {1: 'Reality Check', 2: 'Fragility', 3: 'The Tides', 4: 'Reasons and Reality', 5: 'Through the Milestone', 6: 'Gratitude', 7: 'The Verdict', 8: 'The Written Words', 9: "The Four Letters of 'Love'", 10: 'The Cost of Freedom', 11: 'Collision'}
SLOTS = ["12:00", "19:00"]   # two posts a day, WAT
E = [("trailer","-","JAMB Changed the Novel","Lekki Headmaster is out; Wounds to Wings by Samuel Adekoya is in. Series starts tomorrow.","Title, author, that it replaces The Lekki Headmaster","novel-switch")]
n_ep = 0; group = []
def add_quiz():
    global group
    if group:
        a_, b_ = group[0], group[-1]
        E.append(("quiz", "", f"Question Time: Episodes {a_}-{b_}", f"5 JAMB-style questions from Episodes {a_}-{b_}, 3-second countdown each, answer + one-line reason, score yourself.", "Self-test on the last 3 episodes", None))
        group = []
for ch in range(1,12):
    for c,t,cov,f in EPS:
        if c!=ch: continue
        n_ep += 1; group.append(n_ep)
        E.append(("episode",str(c),t,cov,f,EXISTING.get(t)))
        if len(group)==3: add_quiz()
    E.append(("recap",str(ch),f"Chapter {ch} in 60 Seconds",f"Chapter {ch} ({CHT[ch]}) summarised in one minute: who, what happened, key quotes.","The whole chapter at a glance",None))
add_quiz()
E.append(("finale","1-11","The Whole Book in 90 Seconds + Themes","Full arc, main characters, themes (resilience, gratitude, integrity, forgiveness, greed), plus 10 exam questions.","Everything",None))
# Episodes 1-4 went out on 13-14 Dec, so Question Time 1 (Eps 1-3) follows Episode 4.
qi = next(i for i,e in enumerate(E) if e[0]=="quiz"); q1 = E.pop(qi)
E.insert(next(i for i,e in enumerate(E) if e[0]=="episode" and e[2]=="Daddy, You Are Not Dying!")+1, q1)
DONE = {"JAMB Changed the Novel","He's Choking, Please!","8 A's and a Zoo Trip","Seizure at the Wheel","Daddy, You Are Not Dying!"}
RESUME = dt.date(2026, 12, 15)   # post 06 goes out 15 Dec 19:00, then two a day
rows=[]; ep=0
for i,(kind,ch,title,covers,facts,existing) in enumerate(E):
    post=i+1
    nxt = ("Next: " + E[i+1][2]) if i+1 < len(E) else "Full question bank on the Prep50 app."
    if kind=="episode": ep+=1
    label={"trailer":"Trailer","episode":f"Episode {ep}","recap":f"Recap Ch {ch}","finale":"Finale","quiz":"Question Time"}[kind]
    if i==0: d,slot=START,"19:00"
    elif i<5: d,slot=START+dt.timedelta(days=1+(i-1)//2), SLOTS[(i-1)%2]
    else: d,slot=RESUME+dt.timedelta(days=(i-4)//2), SLOTS[(i-4)%2]
    # Drive names sort in watching order: "00 - JAMB Novel Switch", "Episode 01 - <title>", ...; Question Time and recaps
    # live in their own folders with their own counters.
    clean = lambda t: t.replace("?", "").replace(":", "")
    if kind=="trailer": drive = "00 - JAMB Novel Switch.mp4"
    elif kind=="episode": drive = f"Episode {ep:02d} - {clean(title)}.mp4"
    elif kind=="quiz": nq = sum(1 for e in E[:i+1] if e[0]=="quiz"); drive = f"Question Time/{nq:02d} - Question Time (Ep {title.split('Episodes ')[1]}).mp4"
    elif kind=="recap": drive = f"Recaps/Recap {int(ch):02d} - Chapter {ch} in 60 Seconds.mp4"
    else: drive = "Finale - The Whole Book in 90 Seconds.mp4"
    status = "on Drive" if title in DONE else ("ready" if kind=="quiz" and post==6 else ("rebuild (series format)" if existing else "new"))
    rows.append(dict(post=post,date=d.isoformat(),day=d.strftime("%a"),time=slot,label=label,kind=kind,chapters=ch,
        title=title,covers=covers,exam_facts=facts,next_teaser=nxt,drive_name=drive,existing_render=existing or "",status=status))
json.dump(rows,open("series.json","w"),indent=1,ensure_ascii=False)
with open("series_timetable.csv","w",newline="") as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(len(rows),"posts,",ep,"episodes, ends",rows[-1]["date"])
