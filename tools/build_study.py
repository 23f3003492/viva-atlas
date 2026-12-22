"""Turns a project's content/*.md into its data.js. Each project has a small build.py that calls build().

Content format
  # Chapter name | subtitle | phase
  @lesson ... @end          the beginner lesson
  ## Topic                  a group of questions
  ### 28 32                 its numbers in questions.json (several if questions were merged)
  Title ~type               type: demo, code, change (default theory)
  > text                    the short answer to say aloud
  anything else             the explanation (Markdown)
  ```drawing name ```       a picture from content/drawings/name.svg, the name on a line of its own
  T: / W: / F:              example / watch out / follow-up questions split by |
"""
import json, re, sys
from pathlib import Path


def parse(path):
    """Return (header, lesson, topics); fenced code is never mistaken for a heading."""
    header, lesson, topics, card = None, [], [], None
    in_code = in_lesson = False
    for line in path.read_text(encoding="utf8").splitlines():
        if line.startswith("```"):
            in_code = not in_code
        if in_lesson:
            if line == "@end" and not in_code:
                in_lesson = False
            else:
                lesson.append(line)
            continue
        if not in_code:
            if line == "@lesson":
                in_lesson = True
                continue
            if line.startswith("### "):
                card = {"nums": [int(n) for n in line[4:].split()], "lines": []}
                topics[-1]["cards"].append(card)
                continue
            if line.startswith("## "):
                topics.append({"name": line[3:].strip(), "cards": []})
                card = None
                continue
            if line.startswith("# ") and header is None:
                header = [p.strip() for p in line[2:].split("|")]
                continue
        if card is not None:
            card["lines"].append(line)
    if in_code or in_lesson:
        sys.exit(f"{path.name}: unclosed code block or @lesson")
    return header, "\n".join(lesson).strip(), topics


def build(here, subject, BASE, PARKED=()):
    """questions.json holds the id, the viva levels and, for important cards, the rank. BASE is added to the question numbers used in the content files. PARKED numbers are left out."""
    HERE = Path(here)
    CONTENT = HERE / "content"
    original = {q["id"]: q for q in json.loads((CONTENT / "questions.json").read_text(encoding="utf8"))}
    sections, questions, legacy, used = [], [], {}, {}
    for n, path in enumerate(sorted(CONTENT.glob("[0-9]*.md")), 1):
        (name, subtitle, phase), lesson, topics = parse(path)
        key = f"c{n:02d}"
        for topic in topics:
            for card in topic["cards"]:
                ids = [BASE + i for i in card["nums"]]
                for i in ids:
                    if i not in original:
                        sys.exit(f"{path.name}: question {i - BASE} does not exist")
                    if i in used:
                        sys.exit(f"Question {i - BASE} is in both {used[i]} and {path.name}")
                    used[i] = path.name
                    if i != ids[0]:
                        legacy[i] = ids[0]
                lines = card["lines"]
                title = lines[0]
                kind = (re.search(r"\s~(\w+)", title) or [0, "theory"])[1]
                title = re.sub(r"\s~\w+", "", title).strip()
                say, body, follow, code = [], [], [], False
                for line in lines[1:]:
                    if line.startswith("```"):
                        code = not code
                    if not code and line.startswith("> ") and not body:
                        say.append(line[2:])
                    elif not code and line.startswith("F: "):
                        follow += [f.strip() for f in line[3:].split(" | ")]
                    else:
                        body.append(line)
                if not say:
                    sys.exit(f"{path.name}: no answer for '{title}'")
                olds = [original[i] for i in ids]
                body = "\n".join(body).strip()
                questions.append({
                    "id": ids[0], "title": title, "cat": key, "subtopic": topic["name"], "type": kind,
                    "say": " ".join(say), "body": body, "follow": follow,
                    "levels": sorted({l for o in olds for l in o["levels"]}),
                    "rank": olds[0].get("rank", 0),
                })
        sections.append({"id": f"{n:02d}", "key": key, "name": name, "subtitle": subtitle, "phase": phase,
                         "lesson": lesson, "count": sum(len(t["cards"]) for t in topics),
                         "subtopics": [{"name": t["name"], "count": len(t["cards"])} for t in topics]})
    missing = sorted(i - BASE for i in original if i not in used and i - BASE not in PARKED)
    if missing:
        print("NOT PLACED:", *missing, sep="\n  ")
        sys.exit(1)
    drawings = {}
    for text in [s["lesson"] for s in sections] + [q["body"] for q in questions]:
        for name in re.findall(r"^```drawing\n(.+)\n```$", text, re.M):
            file = CONTENT / "drawings" / f"{name}.svg"
            if not file.exists():
                sys.exit(f"The drawing {file.name} does not exist")
            drawings[name] = file.read_text(encoding="utf8").replace("\n", "")
    data = {"meta": {"subject": subject, "unique": len(questions), "sections": sections, "legacyIds": legacy},
            "questions": questions, **({"drawings": drawings} if drawings else {})}
    text = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    (HERE / "data.js").write_text("window.VIVA_DATA=" + text + ";\n", encoding="utf8")
    print(f"{len(questions)} questions in {len(sections)} chapters")

