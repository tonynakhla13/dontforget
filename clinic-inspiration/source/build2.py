import json,os,html
from PIL import Image
os.makedirs('web/h',exist_ok=True);os.makedirs('web/f',exist_ok=True);os.makedirs('web/p',exist_ok=True)
def palette(path,n=5):
    im=Image.open(path).convert('RGB').resize((200,125)).quantize(colors=n,method=Image.Quantize.MEDIANCUT)
    pal=im.getpalette()[:n*3];cnt=sorted(im.getcolors(),reverse=True)
    return ['#%02x%02x%02x'%tuple(pal[i*3:i*3+3]) for c,i in cnt]
SITES=[
("lanserhof","Lanserhof","Medical health resort · Germany / Austria / UK","https://lanserhof.com/en",["Black & white luxury","Huge cinematic photos","Architecture as hero"],"Every section is one big calm photograph: landscapes, rooms, guests resting. Almost no UI, only thin serif type on top."),
("biograph","Biograph","Preventive health clinic · San Francisco / New York","https://www.biograph.com/",["Dark & moody","Glowing night architecture","Premium tech feel"],"The clinic building at night is the hero. Warm wood interiors and dramatic lighting make a medical scan feel like a luxury experience."),
("lanby","The Lanby","Concierge primary care · New York","https://www.thelanby.com/",["Bold colour rooms","Real doctors with patients","Playful illustrations"],"Bold colours (green, terracotta, yellow) taken from the real clinic rooms. Doctors are photographed in those rooms with real patients."),
("lucia","Lucia Clinic","Aesthetic & dermatology · Dubai","https://luciaclinic.com/",["Gulf premium","Uniform doctor portraits","Beige & white"],"Closest to Elia's market. A building hero, and every doctor shot on the same beige background in white coats, so the team looks premium and consistent."),
("cadogan","Cadogan Clinic","Private hospital · London","https://www.cadoganclinic.com/",["Editorial collage","Serif headlines","Interior + portraits"],"Magazine-style layout: a large serif statement over a collage of the reception, the townhouse and real doctors."),
("tia","Tia Health","Women's health clinic · USA","https://asktia.com/",["Warm terracotta & pink","Designed clinic rooms","Friendly care moments"],"The interior design is the brand. Every photo shows real staff with patients in the same warm rooms, so it feels personal."),
("canyon","Canyon Ranch","Medical wellness resort · USA","https://www.canyonranch.com/",["Golden-hour landscapes","Lifestyle photography","Warm earth palette"],"Sunset landscapes, spa rituals and real guests. Photography that sells a feeling of wellbeing, not a procedure."),
("function","Function Health","Lab testing & preventive care · USA","https://www.functionhealth.com/",["Nature + tech","Soft glass cards","Elegant serif italic"],"Nature photography under frosted-glass UI cards. Calm and modern, and makes medical data feel human."),
("alchemy43","Alchemy 43","Aesthetic med-spa · USA","https://alchemy43.com/",["Beauty portraits","Arch-shaped crops","Deep teal + nude"],"Clean beauty portraits cropped into arches. Each treatment (injectables, skin, laser) has its own face, which makes the menu visual."),
("maven","Maven Clinic","Women's & family health · USA","https://www.mavenclinic.com/",["Emotional family moments","Deep green brand","Warm natural light"],"Documentary-style photos of real families. Warm light and genuine emotion carry the whole site."),
]
for s in SITES:
    i=s[0]
    im=Image.open(f'hero/{i}.jpg');im.thumbnail((2000,2000));im.save(f'web/h/{i}.jpg',quality=86)
    f=Image.open(f'full/{i}.jpg');f=f.resize((700,int(f.height*700/f.width)));f.save(f'web/f/{i}.jpg',quality=80)
THEMES=[
("Clinic spaces & architecture","The building and the rooms, shot like a hotel: warm light, no people or one person, and lots of space.",
 "biograph_00 lanserhof_16 cadogan_00 biograph_05 lanby_02 lanserhof_15 lucia_01 biograph_04 lanby_04 lanby_05 canyon_09 biograph_06 lanserhof_01 cadogan_03 lanby_07 canyon_08"),
("Doctor portraits","One background, one light, one outfit style for the whole team. This is what makes a team page look premium.",
 "lucia_06 lucia_07 lucia_08 lucia_09 lucia_10 lucia_11 lucia_12 lucia_13 lucia_14 lucia_15 lucia_05 lucia_04 lucia_03 cadogan_01 canyon_20 lanby_09"),
("Doctors with patients","Real care moments in the real clinic: talking, examining, laughing. Natural light and no posed thumbs-up.",
 "lanby_08 tia_03 lanby_00 tia_02 lanby_03 tia_04 lanserhof_09 tia_05 lanby_06 tia_01 alchemy43_08 maven_15 kindbody_00 tia_06 maven_09 canyon_00"),
("Beauty & aesthetic portraits","For skin, laser and aesthetic departments: clean skin, soft warm background and a direct, confident look.",
 "alchemy43_14 alchemy43_01 alchemy43_12 alchemy43_09 alchemy43_11 alchemy43_16 lucia_00 canyon_02 alchemy43_10 lanserhof_13 canyon_03 skinlaundry_00"),
("Wellness & lifestyle mood","The feeling after treatment: rest, calm, nature and family. Used as section breaks and banners.",
 "lanserhof_02 lanserhof_06 canyon_04 lanserhof_03 maven_03 lanserhof_08 canyon_01 miraval_03 lanserhof_04 maven_05 canyon_24 biograph_01 lanserhof_14 canyon_05 maven_07 lanserhof_05 miraval_05 function_01"),
]
SRC={'lanserhof':'Lanserhof','biograph':'Biograph','lanby':'The Lanby','lucia':'Lucia Clinic Dubai','cadogan':'Cadogan Clinic','tia':'Tia Health','canyon':'Canyon Ranch','function':'Function Health','alchemy43':'Alchemy 43','maven':'Maven Clinic','miraval':'Miraval','kindbody':'Kindbody','skinlaundry':'Skin Laundry','sha':'SHA'}
for t in THEMES:
    for n in t[2].split():
        im=Image.open(f'imgs/{n}.jpg');im.thumbnail((1100,1100));im.save(f'web/p/{n}.jpg',quality=84)
P=[]
cov="".join(f'<img src="p/{n}.jpg">' for n in "biograph_00 lucia_09 lanserhof_16 tia_03 alchemy43_14 lanby_02 lanserhof_02 lucia_12 cadogan_00 canyon_04 lanby_08 lucia_05".split())
P.append(f'<section class="cover"><div class="covgrid">{cov}</div><div class="covtxt"><div class="eye">Inspiration book · for Elia Clinic</div><h1>The world’s best-looking<br>clinic websites &amp; photos</h1><p>Top 10 website designs and 78 of the best clinic photographs, captured live from the sites.</p></div></section>')
P.append('<section class="div"><div class="eye">Part 1</div><h2>Top 10 clinic website designs</h2><div class="minis">'+"".join(f'<figure><img src="h/{s[0]}.jpg"><figcaption>{k+1}. {s[1]}</figcaption></figure>' for k,s in enumerate(SITES))+'</div></section>')
for k,(i,name,kind,url,tags,why) in enumerate(SITES):
    pal=palette(f'hero/{i}.jpg')
    P.append(f'''<section class="site"><div class="left"><div class="hero"><img src="h/{i}.jpg"></div>
<div class="info"><div class="big">{k+1:02d}</div><div><h3>{name}</h3><div class="kind">{kind}</div><div class="tags">{"".join(f"<span>{t}</span>" for t in tags)}</div><p>{why}</p><a href="{url}">{url}</a></div>
<div class="pal">{"".join(f'<i style="background:{c}"></i>' for c in pal)}<small>colours</small></div></div></div>
<div class="scroll"><img src="f/{i}.jpg"><div class="lbl">scroll ↓</div></div></section>''')
P.append('<section class="div"><div class="eye">Part 2</div><h2>Top clinic photos</h2><p>Five types of photos every premium clinic site uses.</p><div class="minis">'+"".join(f'<figure><img src="p/{t[2].split()[0]}.jpg"><figcaption>{j+1}. {t[0]}</figcaption></figure>' for j,t in enumerate(THEMES))+'</div></section>')
for j,(title,desc,ids) in enumerate(THEMES):
    ids=ids.split()
    for part in range(0,len(ids),8 if j!=1 else 16):
        g=ids[part:part+(8 if j!=1 else 16)]
        cls='portraits' if j==1 else 'mason'
        P.append(f'<section class="photos"><div class="ph"><span class="n">{j+1}</span><h3>{title}</h3><p>{desc}</p></div><div class="{cls}">'+"".join(f'<figure><img src="p/{n}.jpg"><figcaption>{SRC[n.split("_")[0]]}</figcaption></figure>' for n in g)+'</div></section>')
P.append('''<section class="div end"><div class="eye">Photo brief</div><h2>What the best clinic photos have in common</h2>
<div class="rules"><div><b>1</b>Real place, real team<span>No stock photos. Shoot the actual rooms and the actual doctors.</span></div><div><b>2</b>One look for everyone<span>Same background, light and coat for every doctor portrait.</span></div><div><b>3</b>Warm, soft light<span>Daylight or warm lamps. Never cold blue hospital light.</span></div>
<div><b>4</b>Space to breathe<span>Wide shots and empty space, so text can sit on top.</span></div><div><b>5</b>Moments, not poses<span>Doctors talking with patients, mid-conversation.</span></div><div><b>6</b>One colour story<span>The palette in photos matches the website colours.</span></div></div>
<p class="note">Photos and screenshots belong to the clinics shown. For internal inspiration only, not for publishing.</p></section>''')
css='''@page{size:A4 landscape;margin:0}*{box-sizing:border-box;margin:0}body{font-family:"DejaVu Sans",sans-serif;color:#191919;background:#f6f2ec}
section{width:297mm;height:210mm;overflow:hidden;page-break-after:always;position:relative;background:#f6f2ec}
img{display:block}.eye{font-size:8.5pt;letter-spacing:.2em;text-transform:uppercase;color:#a07a4f;font-weight:700}
.cover{background:#111}.covgrid{position:absolute;inset:0;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:1fr 1fr;gap:1.5mm}.covgrid img{width:100%;height:100%;object-fit:cover;filter:brightness(.62)}
.covtxt{position:absolute;left:16mm;bottom:16mm;color:#fff}.cover h1{font-family:"DejaVu Serif",serif;font-weight:400;font-size:34pt;line-height:1.12;margin:4mm 0}.cover p{font-size:12pt;opacity:.9}.cover .eye{color:#e8c9a0}
.div{padding:16mm;background:#1b1916;color:#f6f2ec}.div h2{font-family:"DejaVu Serif",serif;font-weight:400;font-size:30pt;margin:3mm 0 3mm}.div p{opacity:.75}
.minis{display:grid;grid-template-columns:repeat(5,1fr);gap:4mm;margin-top:9mm}.minis figure{position:relative;height:56mm;overflow:hidden;border-radius:2mm}.minis img{width:100%;height:100%;object-fit:cover}
.minis figcaption{position:absolute;left:0;right:0;bottom:0;padding:2mm 3mm;font-size:8.5pt;background:linear-gradient(transparent,#000c);color:#fff}
.site{display:flex;gap:6mm;padding:10mm}.left{flex:1;display:flex;flex-direction:column;gap:5mm}.hero{border-radius:2.5mm;overflow:hidden;box-shadow:0 2mm 8mm #0003}.hero img{width:100%}
.info{display:flex;gap:6mm;align-items:flex-start}.big{font-family:"DejaVu Serif",serif;font-size:34pt;color:#a07a4f;line-height:1}.info h3{font-family:"DejaVu Serif",serif;font-weight:400;font-size:19pt}
.kind{font-size:9pt;color:#6b6257;margin:1mm 0 2.5mm}.tags span{display:inline-block;font-size:7.5pt;border:1px solid #c9b79f;border-radius:5mm;padding:.8mm 2.5mm;margin:0 1.5mm 1.5mm 0}
.info p{font-size:9pt;line-height:1.45;max-width:118mm;margin-top:1mm}.info a{font-size:7pt;color:#8a7a66}.info>div:nth-child(2){flex:1}
.pal{display:flex;flex-direction:column;gap:1.2mm;align-items:center}.pal i{width:9mm;height:6mm;border-radius:1mm;border:1px solid #0001}.pal small{font-size:6pt;color:#8a7a66}
.scroll{flex:0 0 62mm;border-radius:2.5mm;overflow:hidden;box-shadow:0 2mm 8mm #0003;position:relative;background:#fff}.scroll img{width:100%}.lbl{position:absolute;right:2mm;bottom:2mm;font-size:7pt;background:#000a;color:#fff;padding:.5mm 2mm;border-radius:2mm}
.photos{padding:9mm 10mm}.ph{display:flex;align-items:baseline;gap:4mm;margin-bottom:5mm}.ph .n{font-family:"DejaVu Serif",serif;font-size:22pt;color:#a07a4f}.ph h3{font-family:"DejaVu Serif",serif;font-weight:400;font-size:18pt;white-space:nowrap}.ph p{font-size:9pt;color:#6b6257}
.mason{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,54mm);gap:3mm}.mason figure:first-child{grid-row:span 2}
figure{position:relative;overflow:hidden;border-radius:1.5mm;background:#ddd}figure img{width:100%;height:100%;object-fit:cover}
.photos figcaption{position:absolute;left:1.5mm;bottom:1.5mm;font-size:6.5pt;background:#fffd;padding:.3mm 1.5mm;border-radius:1mm}
.portraits{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(2,80mm);gap:3mm}.portraits img{object-position:50% 20%}
.rules{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;margin-top:10mm}.rules div{font-family:"DejaVu Serif",serif;font-size:14pt;border-top:1px solid #f6f2ec55;padding-top:4mm}.rules b{color:#e8c9a0;margin-right:3mm}.rules span{display:block;font-family:"DejaVu Sans",sans-serif;font-size:9.5pt;opacity:.75;margin-top:2mm}
.note{position:absolute;bottom:12mm;font-size:8pt}'''
open('web/index.html','w').write(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(P)}</body></html>')
print(len(P),'pages')
