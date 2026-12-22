# CSS and Bootstrap | Make it look right, and be able to change it on the spot. | Web basics
@lesson
**CSS is a list of rules.** Each rule says *which elements* and *what they should look like*:

```css
.btn-book { background: green; color: white; }
```

`.btn-book` is the **selector**. Inside the braces are **declarations**.

**Three ways to select:** `button` (every button), `.btn-book` (every element with that class), `#loginBtn` (the one element with that id).

**Every element is a box** with four layers, from inside to outside: content, padding, border, margin. Padding is space *inside* the border. Margin is space *outside* it, between this box and others.

**Bootstrap is CSS someone already wrote.** You add its class names instead of writing rules. `btn btn-primary` gives you a blue button. `row` and `col-md-6` give you a layout.

**In the viva you will probably be asked to change a colour or move a button.** The reliable method:

1. Right-click the element and choose **Inspect**.
2. See which rule sets the property now.
3. Change it in the browser first to test.
4. Then make the same change in your file and hard refresh (Ctrl+Shift+R).
@end

## CSS rules
### 73
What does CSS do in your project?
> HTML says what is on the page, and CSS says how it looks. If both were mixed, a new colour would mean editing every page. Separated, one file controls the look of the whole site. Bootstrap is such a file, already written, and your own file adds the changes.

**In simple words:** if the page is a house, HTML is the walls and rooms, CSS is the paint and furniture arrangement, and JavaScript is the electricity.

**A small rule, taken apart:**

```css
.card { border-radius: 12px; }
```

`.card` is the *selector* (which elements), `border-radius` is the *property* (what to change) and `12px` is the *value* (to what).

**Prove what it does:** untick the stylesheet's rules in the browser's developer tools. The content stays readable, but plain. That shows structure and appearance are separate.

To trace a style live: Inspect the element, read the matched rule in the Styles panel, and note the file and line shown on its right.

### 69
What is the difference between inline, internal and external CSS?
> The three kinds differ in how far they reach. Inline CSS stands in one element and affects only that. Internal CSS stands in the head and affects one page. External CSS is a file of its own and affects every page that links to it. The further it reaches, the less you repeat.

**In simple words:** inline is a sticky note on one object. Internal is a notice on one room's wall. External is the rule book for the whole building.

**"Which one is best, and why?"** External, for three reasons:

1. One change reaches every page.
2. The browser saves the file and doesn't download it again for each page.
3. The HTML stays short and readable.

**When are the others reasonable?** Internal CSS suits a rule needed on only one page. Inline suits a value that comes from data, such as the width of a progress bar.

**A small trap:** internal and external CSS have the same strength. If they conflict, the one that comes later in the page wins. Only inline is stronger by itself.

```html
<p style="color: red">Inline</p>

<style> p { color: red; } </style>

<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
```
Inline CSS overrides normal rules from the other two, which makes it hard to maintain. It is still handy for a quick live change to one element.

### 70
Explain the element, class and id selectors.
> A selector answers the question "which elements do I mean?" You can choose by type (all p tags), by group (everything with a class) or by one single name (an id). If several rules fit the same element, the more precise description wins: id before class, class before element.

**In simple words:** a selector answers "who should follow this rule?" It can be "all students" (element), "everyone in the football team" (class), or "roll number 21" (id).

**More selectors that get asked:**

| Selector | Meaning |
|---|---|
| `*` | Everything |
| `h1, h2` | Both kinds of heading |
| `.card p` | Any `p` inside a card, however deep |
| `.card > p` | Only a `p` directly inside a card |
| `input[type="email"]` | By attribute |
| `button:hover` | A state, called a pseudo-class |

```css
table { width: 100%; }
.item-card { border-radius: 12px; }
#searchBox { max-width: 400px; }
```

They can be combined: `.card p` means every `p` inside a `.card`, and `button:hover` applies while the mouse is over a button.

### 68
If two CSS rules conflict, which one wins?
> Often several rules want to style the same element. The browser needs a fixed way to decide, and it asks how specific each rule is. A rule for one id is more precise than one for a class, and that is more precise than one for all tags. If they are equally precise, the later one wins.

**In simple words:** when two rules disagree, the one that points at the element more exactly wins. "Roll number 21, wear red" beats "football team, wear blue", which beats "all students, wear white".

**Count points to compare two selectors.** Write three numbers: ids, classes, elements.

- `p` is 0,0,1
- `.note` is 0,1,0
- `.card p` is 0,1,1
- `#total` is 1,0,0

Compare from left to right. The first bigger number wins, and a tie goes to the later rule.

**Avoid `!important` as a habit.** It ends the discussion today, but the next change then needs another `!important`.

```css
button { color: black; }        /* weakest */
.save { color: blue; }          /* beats element */
#saveBtn { color: green; }      /* beats class: this wins */
```
T: This is why your own CSS file must be linked **after** Bootstrap. With equal specificity, the later file wins.

### 23 66
Explain the CSS box model. What is the difference between margin and padding?
> The browser sees every element as a box in a box. In the middle is the content. Around it comes padding, then the border, then margin. Padding is inside the border and belongs to the element, so it has its background colour. Margin is outside and keeps the neighbours away.

```drawing
box-model
```

**In simple words:** think of a framed photo on a wall. The photo is the content, the white mount around it is the padding, the frame is the border, and the empty wall between two frames is the margin.

**Do the sum once.** With `width: 200px`, `padding: 10px` and `border: 2px`, the box takes 200 + 20 + 4 = 224 pixels. With `box-sizing: border-box` it stays 200, and the content gets smaller instead. Bootstrap sets `border-box` for every element.

**Choosing between them in a live change:**

- "The text touches the edge of the card" → more padding.
- "The two cards touch each other" → more margin.

**A surprise to know about:** the vertical margins of two neighbouring blocks don't add up. The bigger one is used. This is called margin collapsing.

```css
.item-card {
  padding: 16px;   /* text moves away from the card's edge */
  margin: 24px;    /* the card moves away from other cards */
  border: 1px solid #ccc;
}
```
Quick test: the background colour fills the padding but not the margin.
F: What does `box-sizing: border-box` do? (The width then includes padding and border.)

### 65 67
What is the difference between cell padding and cell spacing in a table?
> Imagine a table as boxes in a shelf. Cell padding is the space inside a box, between its wall and the text. Cell spacing is the gap between two boxes. Today both are done in CSS, with padding on the cells and border-spacing on the table.

**In simple words:** picture a tray of ice cubes. Cell padding is the space between the ice and the walls of its own box. Cell spacing is the thickness of the walls between the boxes.

**Which one do people want when they say "add space in the table"?** Usually padding, because the text looks squeezed. Spacing leaves visible gaps between the cells.

**With Bootstrap,** the class `table` already adds padding, and `table-sm` cuts it in half.

The old HTML attributes `cellpadding` and `cellspacing` are obsolete. In CSS:
```css
td { padding: 10px; }                 /* cell padding */
table {
  border-collapse: separate;
  border-spacing: 8px;                /* cell spacing */
}
```
W: `border-spacing` has no effect if `border-collapse` is `collapse`, which Bootstrap tables use.

### 71
How do you align elements and handle different screen sizes?
> A page has to work on a screen of 360 pixels and on one of 1900. Fixed positions can't do that. So you describe relations instead: "these items share a row", and "below this width, put them under each other". Flexbox and the Bootstrap grid do the first, and media queries or breakpoints the second.

**In simple words:** flexbox is for arranging things in a line, like books on a shelf. A grid is for rows and columns, like a chessboard. A media query says "if the screen is this narrow, arrange them differently".

**How to think about any alignment task:**

1. Find the *parent* of the things you want to arrange.
2. Make the parent flexible: `display: flex`, or the class `d-flex`.
3. Along the line, use `justify-content`: start, center, end, space-between.
4. Across the line, use `align-items`: center is the usual choice.

**Mobile first:** write the phone layout as the normal rules, then add changes for wider screens with `min-width`. Bootstrap is built in the same way.

```css
.toolbar { display: flex; justify-content: space-between; align-items: center; }

@media (max-width: 600px) {
  .toolbar { flex-direction: column; }
}
```
`justify-content` works along the row; `align-items` works across it.

### 371
What is z-index?
> When two elements overlap, one has to be in front. Imagine sheets of paper on a desk: z-index says how high a sheet lies. A higher number is closer to you. It has no effect on normal elements, because they don't take part in this stacking until they have a position.

```drawing
z-index
```

**In simple words:** papers on a desk. Left-right is x, up-down is y, and z is how high a paper is in the pile. The paper with the biggest number is the one you see.

```css
.navbar { position: sticky; top: 0; z-index: 100; }
.popup  { position: fixed; z-index: 200; }
```

**"I set z-index to 9999 and nothing happened."** Two usual reasons:

1. The element has no `position`, so the value is ignored.
2. Its parent is in a lower pile. A child can't rise above things outside its parent's pile. The name for such a pile is *stacking context*.

### 414
What is Flexbox? How is it different from Grid?
> Both arrange boxes, but Flexbox thinks in one direction and Grid in two. Flexbox puts items in a line and shares out the space that is left, which suits a navigation bar. Grid divides the area into rows and columns first and places the items in them, which suits a whole page or a gallery.

```drawing
flex-grid
```

```html
<style>
  .bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .gallery { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
</style>
<div class="bar"><span>Logo</span><span>Login</span></div>
<div class="gallery"><p>1</p><p>2</p><p>3</p><p>4</p></div>
```

**In simple words:** Flexbox is a shelf. Grid is a cupboard with compartments.

**The two words to know:** `justify-content` moves things along the main direction (left to right in a row). `align-items` moves them across it (up and down).

**The famous live task, "centre this box":** put `display: flex; justify-content: center; align-items: center; height: 100vh` on the *parent*.

**Bootstrap's `row` and `col` are built with Flexbox.** `d-flex justify-content-between` is the same as writing the CSS yourself.

### 415
What is a media query? How do you make a page responsive?
> Three columns look good on a laptop and are unreadable on a phone. A media query is an "if" for CSS: only if the screen is at least this wide, use these rules. So one page has several layouts. In Bootstrap, the md in col-md-4 is exactly such an "if".

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  .card { width: 33%; }
  @media (max-width: 600px) { .card { width: 100%; } }     /* small screens */
</style>
```

**In simple words:** a sign that says "only for visitors under 600 pixels".

**Don't forget the viewport line.** Without it, a phone pretends to be a wide screen and makes everything tiny.

**Mobile first** means that you write the CSS for the phone first, and add rules for larger screens with `min-width`. Bootstrap works like that.

**How to show it in the viva:** press F12, click the icon with the phone, and make the page narrower.

## Bootstrap
### 76
Why use Bootstrap when you have CSS?
> Everything in Bootstrap could be written by hand, because it is only CSS. But a good button, a responsive grid and a menu for phones take days. Bootstrap gives you these as class names. You lose some freedom, because the look is given, and get it back with a small file of your own.

**In simple words:** plain CSS is cooking from raw ingredients. Bootstrap is a box of prepared ingredients: quicker, and the result is reliable, but it looks similar to what everyone else makes with the same box.

**"Did you understand it, or only copy it?"** is the real question. Be ready to take one line and name every class:

`<div class="card shadow-sm p-3 mb-4">` is a card, with a small shadow, padding of size 3, and a bottom margin of size 4.

**The spacing code is worth learning:** `m` or `p` for margin or padding, then `t b s e x y` for the side, then a size from 0 to 5. So `mt-3` is margin-top, size 3.

```html
<button class="btn btn-success rounded-pill">Book</button>
```
`btn` is the base, `btn-success` the colour, `rounded-pill` the shape. Bootstrap **is** CSS (plus some JavaScript for things like dropdowns and modals), not a replacement for it.
F: What is a drawback of Bootstrap? (Sites can look alike, and the file includes styles I never use.)

### 75
How do you add Bootstrap to your project?
> Bootstrap is just a CSS file, so adding it means linking it, once, in the base template that all pages share. Some parts also move, such as menus and popups. Those need the JavaScript file as well, at the end of the body.

**In simple words:** Bootstrap is only a CSS file and a JavaScript file that somebody else wrote. "Adding Bootstrap" means linking those files, in the same way as you link your own.

**The order matters:**

1. Bootstrap's CSS in the `head`.
2. Your own CSS **after** it, so that your changes win.
3. Bootstrap's JavaScript just before `</body>`, so the page is drawn first.

**How to check that it works:** put `class="btn btn-primary"` on a button. If it turns blue, the CSS is loaded. If a dropdown doesn't open when you click it, the JavaScript is missing.

```html
<link rel="stylesheet" href="{{ url_for('static', filename='bootstrap.min.css') }}">
<script src="{{ url_for('static', filename='bootstrap.bundle.min.js') }}"></script>
```
The JS file is needed only for interactive parts such as dropdowns, modals and the mobile menu.

### 74
Explain Bootstrap's grid.
> Bootstrap divides every row into 12 parts, because 12 can be split evenly by 2, 3, 4 and 6. A column says how many parts it takes, so col-md-4 is a third. The md means "only from medium screens on". On a smaller one, each column takes the whole width and they stack.

```drawing
bootstrap-grid
```

**In simple words:** imagine every row as a chocolate bar with 12 pieces. You decide how many pieces each column gets. 6 and 6 makes two halves, 4 and 4 and 4 makes three, and 3 and 9 makes a sidebar with a wide main area.

**Read the class like a sentence:** `col-md-4` says "on medium screens and wider, take 4 of the 12 pieces". Below that width the rule doesn't apply, so the column takes the full row.

**Why 12?** Because it can be divided by 2, 3, 4 and 6.

**A live change examiners like:** "Show 3 cards in a row instead of 4." Change `col-md-3` to `col-md-4`. The reasoning is 12 ÷ 3 = 4.

```html
<div class="container">
  <div class="row">
    <div class="col-12 col-md-4">Item 1</div>
    <div class="col-12 col-md-4">Item 2</div>
    <div class="col-12 col-md-4">Item 3</div>
  </div>
</div>
```
On a phone each card takes 12 of 12, so they stack. From 768 px (`md`) each takes 4 of 12, so three sit side by side.

### 56
Show a Bootstrap component you used and how you customised it.
> A component is a ready-made piece, such as a card or a navbar. To understand one, look at two layers: which look comes from Bootstrap's classes, and what you changed on top. If you can point to both, you know what your own page is made of.

**In simple words:** a component is a ready-made part, such as a card, a navbar, a modal window or an alert. You copy its structure and fill in your own content.

**A good answer has three layers:**

1. **What it is:** "This is a card. It groups the information about one item."
2. **What Bootstrap gives:** "`card` and `card-body` give the border, the rounded corners and the spacing."
3. **What I changed:** "I added my own class for the coloured top border."

**Prepare a modal only if you used one.** You will be asked how the button opens it. The button has `data-bs-toggle="modal"` and `data-bs-target="#theId"`, and Bootstrap's JavaScript does the rest.

```html
<div class="card shadow-sm item-card">
  <div class="card-body">
    <h5 class="card-title">Python Workshop</h5>
    <span class="badge text-bg-success">Open</span>
  </div>
</div>
```
```css
.item-card { border-radius: 14px; border-left: 4px solid seagreen; }
```
Pick one from your own project and know which classes come from Bootstrap and which are yours.
