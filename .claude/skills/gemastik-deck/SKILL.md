---
name: gemastik-deck
description: Generate a neat .pptx presentation in the GEMASTIK XIX 2026 "Three Params / HYGEN" template (indigo + magenta, Poppins, geometric tile strip, UI/Fasilkom + Belmawa/BINUS logos). Use whenever the user wants slides, PPT, PPTX, a presentation deck, or a competition/tugas besar (NLP, ML, data) presentation in this template style, even if they only say "buatkan PPT untuk task ini".
---

# gemastik-deck

Builds a 16:9 (13.33 x 7.5 in) deck from a JSON spec with `pptxgenjs`. All colours, fonts and geometry live in `scripts/lib/theme.js`; layouts live in `scripts/lib/layouts/`.

## Workflow
1. Read the user's task material and decide the story: cover -> latar belakang -> section dividers -> data/method/results -> closing.
2. Write `spec.json` (see slide types below). Keep titles on one line (<= ~45 chars), one message per slide.
3. First time only: `cd scripts && npm install` (needs Node). Optional: `pip install pillow`, `python scripts/make_assets.py` to regenerate backgrounds.
4. Build: `node scripts/build_deck.js spec.json out.pptx`
   - Read the printed "layout warning(s)": they mean text may overflow. Shorten text or split the slide, then rebuild.
   - Stress-test widths with `--font Verdana` (as wide as Poppins). Poppins must be installed on the viewing machine, otherwise PowerPoint substitutes a font.
5. Visual QA (Windows + PowerPoint): `powershell -File scripts/render_preview.ps1 -Pptx out.pptx -OutDir preview` then `python scripts/contact_sheet.py preview`, and look at every slide.

## Writing rules for slide text
- Never use em dashes, en dashes, or " - " as a separator inside a sentence, and never use a semicolon in the middle of one. Split it into two sentences, or use a comma or words like "sampai" and "dan" (write "28 Mei sampai 11 Juni", not "28 Mei - 11 Juni").
- Avoid the middle dot (·) as a separator inside a sentence too. Use a comma or "dan".
- Before delivering, scan the built deck for them. Note that `&` is stored as `&amp;` in the XML, so unescape first:
  `python -c "import zipfile,re,html,sys;z=zipfile.ZipFile(sys.argv[1]);[print(n,ch) for n in z.namelist() if n.startswith('ppt/slides/slide') and n.endswith('.xml') for ch in '—–;·' if ch in html.unescape(' '.join(re.findall(r'<a:t>([^<]*)</a:t>',z.read(n).decode())))]" out.pptx`
  No output means clean.

## Spec format
`{ "deck": {title, author, font, slide_numbers}, "slides": [ {type, title, subtitle?, notes?, ...} ] }`
Relative image paths resolve against the spec file. Text markup: `**bold**`, `==yellow/accent bold==`, `__italic__`, `\n` new line. Title `Prefix: Accent` renders the part after the colon in magenta. Colours: hex without `#` or names (primary, magenta, cyan, orange, green, boomers, genx, millennials, genz, genalpha ...).

Slide types and fields (code in `scripts/lib/layouts/*.js` is the source of truth):
- `cover`: title, subtitle, team_name, members[{name,email,linkedin,photo}]
- `section`: title, kicker?, subtitle? | `closing`: title, subtitle, contacts[]
- `cards`: cards[{heading,body,icon?,icon_text?,color?}], callout
- `bullets`: items[string|{title,body}], image?, callout? | `stats`: stats[{value,label,caption}], callout? | `image`: image, caption, side?
- `anatomy`: sample, parts[{value,label}]
- `table`: columns[{label,w,align,bar}], rows[{color,cells[],bar:{from,to},highlight,dark,note,chips[]}], bar{min,max,ticks[]}, banner?, stats[{value,label}]
- `samples`: samples[{text,label,mark[]}], cols | `transform`: rows[{before,label,after,mark[]}], headers?
- `pipeline`: steps[{num,title,value,caption,highlight}], outputs[{from,text,dots[]}], result
- `chips`: examples[{tag,text,result:{label,style}}], groups[{title,chips[]}], stat{value,text}
- `flow`: lanes[{badge,offset,steps[{label,title,sub,highlight}]}], links[{from:[lane,step],to:[lane,step],label}]
- `mapping`: headers[3], rows[{id,sub,from:{text,color},to:{text,color},swap}]
- `step_cards`: steps[{title,desc,before,after,mark[]}], cols (numbered steps, each with an In and Out example)
- `profile_cards`: cards[{tag,flag,title,value,unit,progress,caption,quote,color,highlight}]
- `compare_chart` (chart on the left, notes on the right): left[{type:vector|quote|image|note,...}], chart, callout?, footnote? | `score`: chart, steps[{label,text}], callout?
  - chart: {type: bar|column|line|pie|doughnut, title, labels[], series[{name,values[]}], colors?, highlight?, format?, reference?{value,label}, min?, max?}
- `task_overview`: left{heading,subtitle,card{tag,date,text,question,options[{label,color,selected}],hint},footer{text,pill}}, right{heading,subtitle,grid[{title,color,items[],more,selected}],note}

## Status (be honest with the user)
Verified by rendering in PowerPoint: cover, section, closing, cards, bullets, stats, image, anatomy, table (with stats and banner), transform, pipeline, compare_chart (bar and column charts, notes). Written but NOT yet built or visually checked: samples, chips, flow, mapping, profile_cards, score, task_overview (the `reference` combo chart in particular may need fixes). Build a test deck first, render it, and fix coordinates in the matching layout file before delivering.
Deck options: `show_logos` (Kemdiktisaintek/Belmawa/BINUS/GEMASTIK strip) and `show_ui_logo` default true, set false to drop them. Cover member `role` shows a plain line (for example the NIM) and photos are only drawn when `photo` points to an existing file.
