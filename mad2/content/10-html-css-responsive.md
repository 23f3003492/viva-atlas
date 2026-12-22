# HTML, CSS and responsive pages | The page itself, before Vue adds anything. | JavaScript and Vue
@lesson
**HTML is the content, CSS is the look, JavaScript is the behaviour.** Vue still produces ordinary HTML in the end, so all of this applies inside a component too.

**A form is the most important piece of HTML in your app:**

```html
<form>
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>
  <button type="submit">Log in</button>
</form>
```

**CSS picks elements and changes them.** A selector says *which*, and the properties say *how*:

```css
.card { padding: 16px; border-radius: 8px; }   /* class */
#total { font-weight: 700; }                   /* id */
nav a { color: white; }                        /* links inside nav */
```

**Bootstrap is ready-made CSS.** You add classes such as `btn btn-primary` or `col-md-6` instead of writing rules.

**In a live change, use F12 first.** Right-click the element → Inspect. The Styles panel shows which rule is active and which file it came from. Try the change there, then copy it into the code.
@end

## HTML
### 331
Explain a form in your app. What do label, name and type do?
> A form connects what the user types with your data. The label says what is meant and makes the text clickable. The type tells the browser what to expect, so a phone shows the right keyboard. In plain HTML, the name is the key that is sent. In Vue, `v-model` takes over this connection.

**In simple words:** a form is a paper form. The label is the printed question, the input is the box, and the name is what the clerk calls that box in the files.

**What `.prevent` does:** when a form is submitted, the browser normally sends it and loads a new page. In a single-page application that would restart the app. `@submit.prevent` stops it, so that your own method can send the data with `fetch`.

**Why use a real form at all?** Because Enter works, because the browser checks `required` and `type="email"` for free, and because screen readers understand it.

**Watch the button:** a `<button>` inside a form submits it by default. For a button that only shows a password or cancels, write `type="button"`.

| Attribute | Purpose |
|---|---|
| `for` + `id` | Connects the label to the input |
| `type` | Input kind and basic checks |
| `name` | Key in a normal form submission |
| `required`, `min`, `max` | Browser validation |
F: Can a user skip the browser's validation? (Yes, through Postman or the dev tools, so the server checks again.)

### 328
What makes a page accessible?
> Some people don't see the screen, and some can't use a mouse. A program reads the page to them, and it knows only what stands in the HTML. An image without alt text is a hole, and an input without a label is a mystery. If you use the right elements, most of it works by itself.

**In simple words:** imagine using your site with your eyes closed, or without a mouse. If you could still book something, the page is accessible.

**A test that takes one minute:** put the mouse away and press Tab. Can you see where you are? Can you reach every button and press it with Enter?

**Three common faults and their fixes:**

- An icon button without text → add `aria-label="Delete"`.
- Red and green as the only sign → add a word, such as "Closed", because some people can't tell the colours apart.
- A `<div>` with a click event → use a real `<button>`, which works with the keyboard.

```html
<a href="/items" aria-current="page">Items</a>
<img src="chart.png" alt="Bookings per month, highest in May">
```
Write "View bookings" instead of "Click here". Decorative images get `alt=""`.

### 387
What is the difference between UI and UX?
> Think of a door. A beautiful handle is UI. If you still don't know whether to push or pull, that is bad UX. UI is what you see. UX is how it feels to reach your goal with it. Both are needed, and one can't replace the other.

**In simple words:** the UI is the door handle. The UX is whether you know at once if you must push or pull.

**Examples from any MAD2 project:**

| Better UI | Better UX |
|---|---|
| Same colours on all pages | A user can book in two clicks |
| Clear headings and spacing | The error says what to correct |
| Readable font size | The button shows "Saving…", so nobody clicks twice |

**A workflow** is the path a user follows, for example: search → open → book → see it in "My bookings". Draw this path before you build pages, and you notice missing steps early.

## CSS
### 327
How do you find and change the style of just one element? ~demo
> If you change a shared rule, all elements that use it change. So first find out where the look comes from: F12 shows you every rule for the element, and you can try out a new value right there. Then give this one element a class of its own, and write the rule for that.

**In simple words:** you want to paint one door in a street. If you change the plan for "all doors", the whole street changes. So give this door its own name first.

**How to work in front of the examiner:**

1. Right-click the element and choose Inspect.
2. On the right, change the colour. Now you know which rule works. This change is only temporary.
3. Find the component by searching the project for the text on the button.
4. Add a class there, write the rule, and save.

**Say why you don't use an inline style:** it works, and it is fast in a live task, but it can't be reused, and it is stronger than your other CSS, which makes later changes harder.

```html
<button class="btn btn-primary book-btn">Book</button>
```
```css
.book-btn { background: #0a7d4f; }
```

### 334
Which CSS rule wins when several apply?
> Often several rules want something different from the same element. The browser decides by precision: an id is more precise than a class, and a class more precise than a tag. If they are equal, the later one wins. When your rule has no effect, a more precise one has usually won, and the dev tools show it crossed out.

**In simple words:** several people give an order. The one with the higher rank wins. If two have the same rank, the last one to speak wins.

**The three places where CSS can be written** are a common question too:

- **Inline:** `style="color: red"` on the element
- **Internal:** a `<style>` block in the page
- **External:** a `.css` file that several pages share

External is best for real projects, because one change reaches every page and the browser can cache the file.

**Avoid `!important`.** It wins today, but the next person needs another `!important` to beat it. A slightly more specific selector is cleaner.

| Selector | Strength |
|---|---|
| `style="..."` | Strongest |
| `#total` | ID |
| `.card`, `[type=email]`, `:hover` | Class level |
| `p`, `h1` | Tag |
T: Your button colour doesn't change because Bootstrap's `.btn-primary` loads after your file. Load your CSS after Bootstrap, or use `.btn.book-btn`.
W: `!important` works, but it makes the next change harder. Use it last.

### 332
What is the CSS box model?
> Each element is a box with layers, like an onion: inside the content, then padding, border and margin. The background colour reaches to the border, so padding is coloured, and margin isn't. With box-sizing: border-box, the width that you set is the real width with everything in it, and the calculating ends.

```drawing
box-model
```

**In simple words:** a framed picture. The picture is the content, the white border inside the frame is the padding, the frame is the border, and the distance to the next picture is the margin.

**How to decide between padding and margin:** does the space belong to the inside of the box, with its background colour? Then it is padding. Is it the distance to something else? Then it is margin.

**A surprise to know:** the vertical margins of two neighbours don't add up. With 20px below one paragraph and 30px above the next, the gap is 30px. This is called margin collapse.

**See it live:** the dev tools draw this box for any element, under "Computed".

```css
.card { width: 300px; padding: 20px; border: 1px solid #ccc; margin: 10px; }
```
By default this card is 342px wide (300 + 40 + 2). With `box-sizing: border-box` it is 300px.

### 333
Explain CSS positions and opacity.
> Normally, elements flow one after the other. With position you take one out of the flow. `relative` moves it a little and keeps its place free. `absolute` pins it to the nearest positioned parent. `fixed` pins it to the window. `sticky` flows along until it touches the edge. `opacity` is something else: it makes the whole element see-through, including its text.

```drawing
positions
```

**In simple words:** `static` is standing in a queue. `relative` is leaning a little to one side while keeping your place. `absolute` is leaving the queue to stand at a fixed spot in the room. `fixed` is a sticker on your glasses, which stays wherever you look. `sticky` walks along until it reaches the edge, and then stays there.

**"Move the navbar to the bottom"** is a typical request. With Bootstrap, replace `fixed-top` with `fixed-bottom`. With your own CSS, use `position: fixed; bottom: 0; left: 0; right: 0;`.

**Then check one thing:** a fixed bar covers the content behind it. Add some padding at the end of the page, so that the last row stays visible.

```css
.navbar { position: sticky; top: 0; }
.badge-box { position: relative; }
.badge { position: absolute; top: 4px; right: 4px; }
.overlay { background: rgba(0, 0, 0, 0.5); }
```

### 329
How would you make a button look different when it is disabled?
> A button that can't be used should look like it. You could set a grey class yourself, but then the look and the real state can differ. The selector :disabled asks the button itself. So one source decides both, and they always agree.

**In simple words:** a button that can't be pressed should look like it. Otherwise people click it again and again, and think the site is broken.

**Where the condition lives:** `:disabled="!formIsValid"` in the template, and `button:disabled { ... }` in the CSS. You change only the data, and both follow.

**Bootstrap already does this** for `.btn`. If yours looks too similar, make it clearer with your own rule.

**It isn't protection.** Anyone can remove the `disabled` attribute in the dev tools and click. So the server must refuse the request too.

```css
button:disabled { opacity: 0.5; cursor: not-allowed; }
```

### 330
How did you make your pages responsive?
> You can't build a page for each phone. Instead you describe how it adapts: below this width, one column, above it, three. Bootstrap's classes contain these conditions. The viewport tag tells the phone to use its real width. Without it, the phone shows a tiny version of the desktop page.

**In simple words:** water takes the shape of the glass. A responsive page takes the shape of the screen.

**How to read Bootstrap's classes:** a row has 12 parts. `col-12` takes all of them. `col-md-6` takes half, from medium screens upwards. The size name means "from this width and larger", so you begin with the phone and add rules for larger screens.

**The viewport tag** in `index.html` is easy to forget: `<meta name="viewport" content="width=device-width, initial-scale=1">`. Without it, a phone pretends to be a wide screen, and everything looks tiny.

**The usual weak point is the table.** Put it inside `<div class="table-responsive">`, and it scrolls sideways instead of breaking the page.

```html
<div class="row">
  <div class="col-12 col-md-6 col-lg-4">Card</div>
</div>
```
One card per row on phones, two on tablets, three on laptops.

```css
.cards { display: grid; grid-template-columns: 1fr; gap: 16px; }
@media (min-width: 768px) {
  .cards { grid-template-columns: 1fr 1fr; }
}
```
Show it live: F12 → the phone icon → change the width.

### 388
What is Bootstrap, and why did you use it?
> A good-looking button that works on every screen takes longer than you think. Bootstrap is a large CSS file in which this work is already done. You choose by class name. The time you save goes into your features. In return, your page looks a bit like many others, until you add your own changes.

**In simple words:** it is a box of ready-made furniture. You decide where it stands, but you don't saw the wood yourself.

**The classes that you should be able to explain:**

| Class | What it does |
|---|---|
| `container` | Centres the content with a margin at the sides |
| `row`, `col-md-6` | Grid with 12 parts |
| `btn btn-primary` | A blue button |
| `d-flex justify-content-between` | Places children at both ends |
| `mt-3`, `p-2` | Margin above, padding all round |

**Its JavaScript and Vue can get in each other's way.** Bootstrap changes the DOM directly, while Vue wants to do that itself. For simple things such as showing a dialog, a `v-if` is often cleaner.

F: How do you change Bootstrap's blue? (Add your own class with a rule that comes after Bootstrap's file, or change its CSS variables.)
