"""Checks the whole site. Run before every commit:  python tools/check.py

1. Every data.js matches its content files.
2. The numbers on the home page and in the README are right.
3. Every local file that a page or a Markdown file links to exists.
4. Every script has valid syntax (needs Node.js).
5. No examiner, report or personal data is in the files.
6. Every page has a picture and a title for shared links.
"""
import json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECTS = {"MAD1": "mad1", "MAD2": "mad2", "MLP": "mlp", "GenAI": "genai", "BDM": "bdm"}
problems = []


def read(path):
    return path.read_text(encoding="utf8")


def check_project(name, folder):
    data = ROOT / folder / "data.js"
    before = read(data)
    run = subprocess.run([sys.executable, str(ROOT / folder / "build.py")], capture_output=True, text=True, encoding="utf8", errors="replace")
    if run.returncode:
        problems.append(f"{folder}/build.py failed: {(run.stdout + run.stderr).strip()}")
        return
    if read(data) != before:
        problems.append(f"{folder}/data.js was out of date. It is rebuilt now, so commit it too.")
    built = json.loads(read(data).split("=", 1)[1].strip().rstrip(";"))
    cards, chapters = len(built["questions"]), len(built["meta"]["sections"])
    home = re.search(rf"""\[["']{name}["'],\s*["'][^"']*["'],\s*(\d+),\s*(\d+)""", read(ROOT / "index.html"))
    if not home or (int(home[1]), int(home[2])) != (cards, chapters):
        problems.append(f"index.html: {name} has {cards} questions in {chapters} chapters")
    row = re.search(rf"^\| \[\*\*{name}\*\*\].*\| (\d+) \| (\d+) \|$", read(ROOT / "README.md"), re.M)
    if not row or (int(row[1]), int(row[2])) != (chapters, cards):
        problems.append(f"README.md: {name} has {chapters} chapters and {cards} questions")
    print(f"{name}: {chapters} chapters, {cards} questions")


def check_links():
    pages = [ROOT / "index.html", *(ROOT / f / "index.html" for f in PROJECTS.values())]
    texts = [*ROOT.glob("*.md"), *(ROOT / ".github").rglob("*.md")]
    for file in pages + texts:
        links = re.findall(r"""(?:src|href)="([^"]+)\"""", read(file))
        if file.suffix == ".md":
            links += re.findall(r"\]\(([^)\s]+)\)", read(file))
        for link in links:
            target = link.split("#")[0].split("?")[0]
            if target and not re.match(r"[a-z]+:|//|\$", target) and "${" not in target and not (file.parent / target).exists():
                problems.append(f"{file.relative_to(ROOT).as_posix()}: {link} does not exist")


def check_previews():
    """The picture and the title that WhatsApp and others show for a shared link."""
    site = "https://viva-atlas.vercel.app/"
    for folder in ["", *PROJECTS.values()]:
        page = read(ROOT / folder / "index.html")
        tag = dict(re.findall(r'<meta property="(og:[\w:]+)" content="([^"]*)">', page))
        picture = tag.get("og:image", "").removeprefix(site)
        if not picture or not (ROOT / picture).is_file() or tag.get("og:url") != site + (folder and folder + "/") or not tag.get("og:title") or not tag.get("og:description"):
            problems.append(f"{folder or 'home page'}: the preview for shared links is not complete")


def check_scripts():
    node = shutil.which("node")
    if not node:
        print("Node.js not found, so the scripts were not checked")
        return
    for file in [*(ROOT / "assets/js").glob("*.js"), *(ROOT / f / n for f in PROJECTS.values() for n in ("data.js", "advice.js", "info.js")), *ROOT.glob("*/viva.js")]:
        run = subprocess.run([node, "--check", str(file)], capture_output=True, text=True, encoding="utf8", errors="replace")
        if run.returncode:
            problems.append(f"{file.relative_to(ROOT).as_posix()}: {run.stderr.strip()}")


def check_private():
    """The site teaches concepts, so nothing about examiners or single reports may get in."""
    private = re.compile(r"LEVEL[_-]?\d[_-]|sourceIds|\"proctors\"|[Aa]sked (?:in|by) \d+|\b\d+ (?:of \d+ )?reports by|\b\d\d[a-z]\d{7}@|\+91[ -]?\d|\b[6-9]\d{4} ?\d{5}\b")
    for folder in [ROOT, *(ROOT / f for f in PROJECTS.values()), *(ROOT / f / "content" for f in PROJECTS.values())]:
        for file in folder.glob("*"):
            if file.suffix in (".js", ".json", ".md", ".html"):
                found = private.search(read(file))
                if found:
                    problems.append(f"{file.relative_to(ROOT).as_posix()}: private data '{found[0]}'")


for project in PROJECTS.items():
    check_project(*project)
check_links()
check_scripts()
check_private()
check_previews()
if problems:
    print("\nProblems:", *problems, sep="\n- ")
    sys.exit(1)
print("Everything is fine")
