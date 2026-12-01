import json, html
D = {
"clinic": ("Clinic page", "How the clinic introduces itself: homepage / about page", [
 ("cad-home","Cadogan Clinic — London","https://www.cadoganclinic.com/","Editorial photo collage hero",
  ["Huge serif headline (“World Class Care”) laid over a collage of a real clinic interior, the building facade and doctor portraits.",
   "Each scroll section pairs a big statement with real staff photography, so it reads like a magazine, not a brochure.",
   "Awards and the CQC (UK health regulator) rating sit directly under the hero for instant trust."],
  "Swap stock hero for a collage: reception photo + building + 2 doctors, with one bold Arabic headline."),
 ("medi-home","Mediclinic Middle East — UAE","https://www.mediclinic.ae/en","Full-bleed real interior + “I am a…” intent tiles",
  ["Edge-to-edge photo of the actual hospital corridor with staff, with the headline and search bar sitting on the photo.",
   "Directly below: patient-intent tiles (“I have symptoms”, “I need help with insurance”) that send each visitor the right way.",
   "Facilities shown on an interactive map, specialities as a photo carousel."],
  "Add intent tiles under the booking form: “عندي أعراض / أبحث عن طبيب / عروض / التأمين”."),
 ("ccad-home","Cleveland Clinic Abu Dhabi","https://www.clevelandclinicabudhabi.ae/","Hero + 4 quick-action cards + proof stats",
  ["Warm doctor-patient photo hero, with 4 action cards overlapping its bottom edge (Refer, Find a Doctor, International, Health Library).",
   "“About” block uses the building photo, a quote and 3 big stat tiles (50+ specialties, 84% recommend…).",
   "A sticky bottom bar with WhatsApp / call / appointment buttons follows the user on every page."],
  "Elia already has stats (10+, 13+…): pair them with a building photo + sticky WhatsApp/booking bar."),
 ("hssc-about","Harley Street Skin Clinic — London","https://www.harleystreetskinclinic.com/about-us/","Story-driven About page",
  ["Clean card hero (“A legacy built on trust”) with the booking button front and centre.",
   "“22 Years of Excellence” section: founders’ photo + pull-quote from the managing director.",
   "A large photo of the real building, then an “Our story” timeline. Human and credible."],
  "Rewrite من نحن as a story: founding year in Najran, founder quote, real team photo, then milestones."),
 ("tend-home","Tend Dental — USA","https://www.hellotend.com/site/home","Friendly lifestyle portraits in organic shapes",
  ["Smiling patient portraits cropped into arch/oval frames, so it feels warm, not clinical.",
   "“The Tend difference” as a two-column checklist with icons (online booking, evening hours, insurance…).",
   "Soft palette with one strong CTA colour, repeated consistently."],
  "Use rounded/arch photo masks with Elia's blue + green; turn advantages into an icon checklist."),
]),
"doctor": ("Doctor page", "How doctors are listed and profiled", [
 ("skn-team","sk:n Clinics — UK","https://www.sknclinics.co.uk/about-skn/expert-medical-team/","Uniform portrait grid",
  ["4-column grid of portraits shot with the same framing, background and lighting, which makes the team look cohesive and premium.",
   "Each card: name, role, “View profile ›”. Nothing else, so the grid stays easy to scan.",
   "Short intro text at the top explains who the team is before the grid."],
  "Re-shoot Elia doctors on one consistent background; keep card text to name + specialty + profile link."),
 ("phi-team","PHI Clinic — London","https://www.phiclinic.com/team","Team grouped by role",
  ["Sections: Directors → Doctors → Nurses → Therapists, each with its own heading.",
   "Black & white portraits give a calm, editorial luxury feel, with credentials (e.g. GMC number) under each name.",
   "Opens with a real photo of the clinic hallway and the awards row."],
  "Group by department (الجلدية، الأسنان، الأطفال…) instead of one long list."),
 ("ccad-fad","Cleveland Clinic Abu Dhabi","https://www.clevelandclinicabudhabi.ae/en/find-a-doctor","Searchable doctor directory",
  ["Search by name, specialty or condition, plus a Filters panel (department, language, gender, visit type).",
   "Grid/list toggle, sorting and pagination (“Displaying 1–9 of 495”).",
   "Every card has “Request an Appointment” and “View Profile” buttons, so booking is one click away."],
  "Add a filter bar on الأطباء (department + gender) and a “احجز” button on every card."),
 ("ccad-profile","Cleveland Clinic Abu Dhabi","https://www.clevelandclinicabudhabi.ae/en/find-a-doctor/antoine-haddad","Structured individual profile",
  ["Header: portrait, title, department, institute, languages spoken, years of experience, request-appointment button.",
   "Collapsible sections: Biography, Treatments, Conditions, Education (as a timeline), Career, Awards.",
   "Breadcrumb back to directory and share button."],
  "Give each Elia doctor a profile page with languages, experience, and treatments linked to departments."),
 ("phi-tapan","PHI Clinic — Dr Tapan Patel","https://www.phiclinic.com/dr-tapan-patel-medical-director","Founder / lead doctor feature page",
  ["A long-form page about the medical director, with a large portrait, story, career and media mentions.",
   "Sidebar links to the other team members.",
   "Ends with “See our transformations”, linking the doctor directly to before/after results."],
  "Make a feature page for the clinic's lead doctor and link it to their results and offers."),
]),
"photos": ("Photos", "How photos are used across the site", [
 ("cad-rhino-ba","Cadogan Clinic — Rhinoplasty","https://www.cadoganclinic.com/cosmetic-surgery/facial-surgery/rhinoplasty-before-and-after","Before / after paired gallery",
  ["A dedicated gallery per procedure: before and after photos side by side, with the same angle and lighting.",
   "Front, side and three-quarter views in rows, each pair labelled.",
   "A ‘medically reviewed by’ line and an enquiry form next to the gallery."],
  "For dermatology / laser / dental: one gallery page per service, with consistent before/after pairs (with patient consent)."),
 ("cad-ba","Cadogan Clinic — Results hub","https://www.cadoganclinic.com/ask-the-expert/before-and-after/","Results hub with image cards",
  ["An index of all before/after galleries as image cards, 4 per row.",
   "Each card uses a tasteful, consistent crop with date + procedure name.",
   "“Load more” keeps the page light."],
  "A نتائجنا (Our results) hub page that links into each department's gallery."),
 ("tend-about","Tend Dental — Studios","https://www.hellotend.com/site/about","Real people & space photography",
  ["Real patients and staff in the actual studio, natural light and genuine expressions.",
   "Photos are inside rounded cards next to the text, never as background clutter.",
   "Brand logo appears on the wall in photos, which builds recognition."],
  "Commission a photo day at Elia: reception, rooms, doctors with patients, logo wall."),
 ("hssc-home","Harley Street Skin Clinic","https://www.harleystreetskinclinic.com/","Treatment photography cards",
  ["Each pillar (‘Exceptional Practitioners’, ‘Advanced Medicine’…) gets a real consultation photo.",
   "Large rounded treatment cards (e.g. Botox) put the photo first, with a short text overlay and sub-treatment chips.",
   "Warm, consistent colour grade across all images."],
  "Use real treatment shots on service cards instead of icons, with one colour grade for all photos.", 700),
 ("tpc-harley","The Private Clinic — Harley Street","https://www.theprivateclinic.co.uk/our-clinics/harley-street-london/","Location page with real premises",
  ["Each branch page opens with a photo of the actual building facade and entrance.",
   "Side panel shows address, opening hours, CQC status and a brochure download.",
   "Helps patients recognise the place when they arrive."],
  "Show the Najran building exterior + entrance + parking on تواصل معنا / من نحن."),
]),
}
def card(c, i):
    sid,name,url,title,bul,tip = c[:6]; off = c[6] if len(c)>6 else 0
    return f'''<section class="pick"><div class="shot"><img src="screenshots/{sid}.jpg" style="object-position:0 -{off*0.0}px;margin-top:-{off/1440*100:.2f}%"></div>
<div class="txt"><div class="num">{i}</div><h3>{html.escape(title)}</h3><div class="site">{html.escape(name)}</div><a href="{url}">{html.escape(url)}</a>
<ul>{''.join(f'<li>{html.escape(b)}</li>' for b in bul)}</ul><div class="tip"><b>Idea for Elia</b>{html.escape(tip)}</div></div></section>'''
body = []
body.append('''<section class="cover"><div class="eyebrow">Design research · health clinic websites</div><h1>Top 5 ways to show<br>the clinic, the doctors<br>&amp; the photos</h1>
<p>Benchmarked against <b>eliaclinic.net</b> (multi-specialty clinic, Najran). 15 pages from 9 clinic sites in the UAE, UK and USA, each screenshotted live on 30 Nov 2026.</p>
<div class="refrow"><figure><img src="screenshots/ref-home.jpg"><figcaption>Elia: home</figcaption></figure><figure><img src="screenshots/ref-about.jpg"><figcaption>Elia: about (من نحن)</figcaption></figure><figure><img src="screenshots/ref-doctors.jpg"><figcaption>Elia: doctors (الأطباء)</figcaption></figure></div>
<p class="small">Elia today: blue/green palette, booking form in the hero, offers carousel, stats row, doctor cards on a blue background. Solid base. The ideas below are upgrades on top of it.</p></section>''')
for key,(t,sub,picks) in D.items():
    body.append(f'<section class="divider"><div class="eyebrow">Category</div><h2>{t}</h2><p>{sub}</p><div class="thumbs">' + ''.join(f'<figure><img src="screenshots/{p[0]}.jpg"><figcaption>{i+1}. {html.escape(p[3])}</figcaption></figure>' for i,p in enumerate(picks)) + '</div></section>')
    body += [card(p,i+1) for i,p in enumerate(picks)]
body.append('''<section class="divider"><h2>Quick summary</h2><table>
<tr><th>Clinic page</th><th>Doctor page</th><th>Photos</th></tr>
<tr><td>1 Editorial photo collage hero</td><td>1 Uniform portrait grid</td><td>1 Before/after paired gallery</td></tr>
<tr><td>2 Real interior + intent tiles</td><td>2 Team grouped by role</td><td>2 Results hub with cards</td></tr>
<tr><td>3 Quick-action cards + stats</td><td>3 Searchable directory + filters</td><td>3 Real people &amp; space photos</td></tr>
<tr><td>4 Story-driven About</td><td>4 Structured doctor profile</td><td>4 Treatment photo cards</td></tr>
<tr><td>5 Lifestyle portraits, organic shapes</td><td>5 Lead-doctor feature page</td><td>5 Location page with premises</td></tr></table>
<p class="small">Top 3 quick wins for Elia: (1) consistent professional doctor portraits + filterable الأطباء page with per-card booking; (2) a real photo shoot of the clinic to replace stock imagery; (3) per-service before/after galleries (with patient consent).</p>
<p class="small">Screenshots are of third-party sites, for internal design reference only.</p></section>''')
css = '''@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"DejaVu Sans",Arial,sans-serif;color:#1d2433}
section{width:297mm;height:210mm;padding:14mm 16mm;page-break-after:always;overflow:hidden;position:relative}
.eyebrow{color:#1f8a5b;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:10pt}
.cover{background:linear-gradient(135deg,#eef5ff,#f3fbf6)}.cover h1{font-size:30pt;line-height:1.1;margin:6mm 0;color:#0d3b8a}.cover p{max-width:200mm;font-size:11pt}
.refrow,.thumbs{display:flex;gap:6mm;margin-top:6mm}.refrow figure{flex:1;margin:0;height:78mm;overflow:hidden;border-radius:3mm;box-shadow:0 1mm 4mm #0002;background:#fff;position:relative}
.refrow img,.thumbs img{width:100%;display:block}figcaption{position:absolute;bottom:0;left:0;right:0;background:#0d3b8aee;color:#fff;font-size:8.5pt;padding:1.5mm 2.5mm}
.small{font-size:9pt;color:#4a5568}
.divider{background:#0d3b8a;color:#fff}.divider h2{font-size:34pt;margin:3mm 0}.divider p{font-size:12pt;opacity:.85}
.thumbs figure{flex:1;margin:0;height:105mm;overflow:hidden;border-radius:3mm;background:#fff;position:relative}.thumbs figcaption{background:#1f8a5bf0}
.pick{display:flex;gap:9mm}.shot{flex:0 0 150mm;height:182mm;overflow:hidden;border-radius:3mm;box-shadow:0 1mm 5mm #0003;border:1px solid #dde3ec}.shot img{width:100%;display:block}
.txt{flex:1}.num{width:12mm;height:12mm;border-radius:50%;background:#1f8a5b;color:#fff;font-size:16pt;font-weight:700;display:flex;align-items:center;justify-content:center}
.txt h3{font-size:17pt;margin:4mm 0 1mm;color:#0d3b8a;line-height:1.15}.site{font-weight:700;font-size:10.5pt}.txt a{font-size:7.5pt;color:#1f6fd1;word-break:break-all}
.txt ul{padding-left:5mm;font-size:10pt;line-height:1.45}.txt li{margin-bottom:2mm}.tip{background:#eaf7f0;border-left:2mm solid #1f8a5b;padding:3mm 4mm;font-size:10pt;border-radius:1mm}.tip b{display:block;color:#1f8a5b;margin-bottom:1mm}
table{width:100%;border-collapse:collapse;margin-top:6mm;background:#fff;color:#1d2433;font-size:11pt}th{background:#1f8a5b;color:#fff;padding:3mm;text-align:left}td{padding:3mm;border-bottom:1px solid #dde3ec}.divider .small{color:#dbe6ff}'''
open('report.html','w').write(f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body>{"".join(body)}</body></html>')
