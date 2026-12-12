"""Build the Wounds to Wings series timetable (episodes in book order).
Writes content/series.json, content/SERIES_TIMETABLE.md and content/series_timetable.csv."""
import json, csv, datetime as dt
START = dt.date(2026, 12, 12)  # post 01 = JAMB Novel Switch (trailer)

from series_eps import EPS
EXISTING = {"8 A's and a Zoo Trip":"story-ch01-zoo-trip","Ten Blocks, Ten Days":"story-ch01-agbara-ara","The Drummer Who Couldn't See":"story-ch02-blind-drummer","The Receipt":"story-ch03-receipt","The Powder in Ade's Bag":"story-ch04-powder-in-bag","Dinner With a Gun":"story-ch05-dinner-with-a-gun","Yes, I Do!":"story-ch07-yes-i-do"}
CHT = {1: 'Reality Check', 2: 'Fragility', 3: 'The Tides', 4: 'Reasons and Reality', 5: 'Through the Milestone', 6: 'Gratitude', 7: 'The Verdict', 8: 'The Written Words', 9: "The Four Letters of 'Love'", 10: 'The Cost of Freedom', 11: 'Collision'}
SLOTS = ["12:00", "19:00"]   # two posts a day, WAT
E = [("trailer","-","JAMB Changed the Novel","Lekki Headmaster is out; Wounds to Wings by Samuel Adekoya is in. Series starts tomorrow.","Title, author, that it replaces The Lekki Headmaster","novel-switch")]
for ch in range(1,12):
    for c,t,cov,f in EPS:
        if c==ch: E.append(("episode",str(c),t,cov,f,EXISTING.get(t)))
    E.append(("recap",str(ch),f"Chapter {ch} in 60 Seconds + 5 Questions",f"Chapter {ch} ({CHT[ch]}) summarised, then five quick-fire JAMB questions.","Self-test on the whole chapter",None))
E.append(("finale","1-11","The Whole Book in 90 Seconds + Themes","Full arc, main characters, themes (resilience, gratitude, integrity, forgiveness, greed), plus 10 exam questions.","Everything",None))
rows=[]; ep=0
for i,(kind,ch,title,covers,facts,existing) in enumerate(E):
    post=i+1
    nxt = ("Next: " + E[i+1][2]) if i+1 < len(E) else "Full question bank on the Prep50 app."
    if kind=="episode": ep+=1
    label={"trailer":"Trailer","episode":f"Episode {ep}","recap":f"Recap Ch {ch}","finale":"Finale"}[kind]
    # trailer goes out tonight; from tomorrow two posts a day
    if i==0: d,slot=START,"19:00"
    else: d,slot=START+dt.timedelta(days=1+(i-1)//2), SLOTS[(i-1)%2]
    rows.append(dict(post=post,date=d.isoformat(),day=d.strftime("%a"),time=slot,label=label,kind=kind,chapters=ch,
        title=title,covers=covers,exam_facts=facts,next_teaser=nxt,
        drive_name="JAMB Novel Switch 01.mp4" if kind=="trailer" else f"{title} {post:02d}.mp4".replace("?",""),existing_render=existing or "",
        status="ready (on Drive)" if kind=="trailer" else ("rebuild (series format)" if existing else "new")))
json.dump(rows,open("series.json","w"),indent=1,ensure_ascii=False)
with open("series_timetable.csv","w",newline="") as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print(len(rows),"posts,",ep,"episodes, ends",rows[-1]["date"])
