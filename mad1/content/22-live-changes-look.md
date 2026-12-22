# Live changes: look and layout | "Make this button red" and its relatives. | Demo and live coding
@lesson
**These tasks look easy, and people still fail them,** because they can't find the right file under pressure. The CSS is one line. The finding is the skill.

**Find it in 20 seconds:**

1. Right-click the element → **Inspect**. Note its class, id and text.
2. Search the project for that text or class (Ctrl+Shift+F).
3. Change it, save, and refresh with **Ctrl+Shift+R** so that the old CSS isn't reused.

**"Only this one" is the important phrase.** If the examiner says to change *only* the login button, don't edit `.btn-primary`, because that changes every button. Give that one element its own id or class.

**Pick the quickest safe tool:**

| Need | Quickest way |
|---|---|
| Colour of one button | Swap the Bootstrap class: `btn-primary` → `btn-danger` |
| A custom colour | `style="background-color: purple"` |
| Move something to the right | `ms-auto` in a flex row, or `text-end` |
| Centre something | `d-flex justify-content-center` |
| More space | `p-3`, `m-3`, `mt-4` |

If you use an inline style to be quick, mention that you would normally put it in `style.css`.
@end

## Colours and images
### 285 280 289 72
Change the colour of only this button. ~change
> A class is shared by many buttons, so changing the class changes all of them. If you want only one, you must address it alone: give this button another class, or an id of its own. This is the main idea of CSS selectors in a small task.

**In simple words:** you want to paint one door, not all the doors in the street. So you must be sure that your brush touches only that one.

**Find the button first.** Right-click, *Inspect*, and look at its text and classes. Then search the templates for that text.

**Bootstrap's colour names:** `primary` blue, `success` green, `danger` red, `warning` yellow, `info` light blue, `secondary` grey, `dark` black.

**"Make it purple"** is a typical task, and Bootstrap has no purple button. So you need your own rule:

```html
<button class="btn text-white" style="background-color: purple;">Save</button>
```

An inline style is the fastest way in a viva. Then say that you would put it into the CSS file in a real project.

**"Change it for all the buttons"** is the opposite task. Then one rule in the shared CSS file is right.

```html
<button class="btn btn-danger">Login</button>
```
or
```html
<button id="loginBtn" class="btn">Login</button>
```
```css
#loginBtn { background-color: purple; color: white; }
```
W: If nothing changes, your CSS is probably cached (Ctrl+Shift+R), or a stronger rule wins. Check in Inspect which rule is crossed out.

### 275 188
Change the background colour or image of only this page. ~change
> The question is how far a rule should reach. In the shared CSS file, it reaches every page. To reach only one page, the rule must stand only in that page. A block in `base.html` makes this possible: it is empty everywhere, and one page fills it.

**In simple words:** all your pages wear the same uniform, and one page should wear a different shirt. You don't change the uniform.

**How the empty block helps:** `{% block styles %}{% endblock %}` in the base is an empty pocket. Pages that don't use it stay as they are. One page puts a rule into it.

**If the picture doesn't appear,** check in this order: is the file in `static`, is the name spelled exactly the same, and does an element with its own background colour cover it? A white `container` on top of the body is a frequent reason.

```html
<!-- base.html, inside head -->
{% block styles %}{% endblock %}
```
```html
<!-- login.html -->
{% block styles %}
<style>
  body {
    background: url("{{ url_for('static', filename='background.jpg') }}") center / cover;
  }
</style>
{% endblock %}
```
For a plain colour: `body { background: lightblue; }`.
W: Inside a separate `.css` file Jinja doesn't run, so write a path relative to that file: `url("background.jpg")`.

### 277
Add an image to a page. ~change
> The browser can't see your project folder. It can only ask for addresses. Flask makes one folder public for this: static. So the image has to lie there, and `url_for` tells the page its address. The alt text says what is shown if the image is missing.

**In simple words:** the HTML doesn't contain the picture. It contains the address where the browser can fetch it.

**So two requests happen:** first the page, then the picture. In the terminal you see a second line, `GET /static/photo.jpg 200`. If it says 404, the address is wrong.

**The three attributes to know:** `src` is the address, `alt` is the text for people who can't see it, and `width` sets the size. Set only the width, and the height follows without stretching.

```html
<img src="{{ url_for('static', filename='images/item.jpg') }}" alt="Item" class="img-fluid">
```
`img-fluid` keeps it inside its container on small screens. If it shows as broken, check the spelling and capital letters of the filename.

## Position and size
### 282 288
Move this button to the top-right corner. ~change
> Elements stand below each other by default. To bring two of them to the opposite ends of one line, you put them into a flex container and tell it to leave the space in between. If the button should stick to a corner of a box, whatever the box contains, you use position instead.

**In simple words:** put two people in a corridor and tell them "stand as far from each other as possible". One goes to the left end and one to the right. That is `justify-content-between`.

**This is one of the most important changes:** "Move the login button to the top-right corner." Ask first which corner is meant, the page or the card.

**Three ways, from the easiest:**

1. The parent gets `d-flex justify-content-end`, and the button goes to the right.
2. The parent gets `d-flex justify-content-between`, when a heading should stay on the left.
3. `position: absolute; top: 10px; right: 10px`, to put it into a corner on top of other things.

**If the button is a form's submit button,** keep it inside the `form` tags, or it will no longer submit.

```html
<div class="d-flex justify-content-between align-items-center">
  <h2>Items</h2>
  <a class="btn btn-primary" href="{{ url_for('new_item') }}">Add item</a>
</div>
```
To pin it to the corner of a card:
```css
.item-card { position: relative; }
.corner-btn { position: absolute; top: 12px; right: 12px; }
```
W: `absolute` is measured from the nearest parent that has a `position` set. Without `relative` on the card, the button jumps to the corner of the page.

### 281 292
Move the navbar or add a link to it. ~change
> The navbar exists only once, in `base.html`, because all pages take it from there. That is why one edit is enough. A new link is a copy of an old one with another target. Whether it stands left, right or stays in place while scrolling is decided by classes.

**In simple words:** the navbar is part of the picture frame. Change the frame, and all the pictures get the new one.

**Colour changes are common here too:** "Change the navbar's colour." With Bootstrap, change `bg-dark` to `bg-primary`, or write `style="background-color: teal"`. If the text is then hard to read, change `data-bs-theme` between `dark` and `light`.

**Show a link only to some people:**

```html
{% if session.get("user_id") %}
  <a class="nav-link" href="/logout">Logout</a>
{% else %}
  <a class="nav-link" href="/login">Login</a>
{% endif %}
```

```html
<nav class="navbar navbar-expand bg-dark navbar-dark fixed-top px-3">
  <a class="navbar-brand" href="{{ url_for('home') }}">MyApp</a>
  <div class="navbar-nav ms-auto">
    <a class="nav-link" href="{{ url_for('items') }}">Items</a>
    <a class="nav-link" href="{{ url_for('my_bookings') }}">My bookings</a>
  </div>
</nav>
```
`fixed-top` sticks it to the top and `fixed-bottom` to the bottom. `ms-auto` pushes the links to the right.
W: With `fixed-top` the page content slides underneath. Add `padding-top: 60px` to the body.

### 260 270
Change the size or layout of the login form. ~change
> A login box looks best with a limited width in the middle. max-width says "never wider than this", and width: 100% says "but use all the space on a phone". Together they fit everywhere. You change only the look here. The names of the fields belong to the route and must stay.

**In simple words:** the form is like water: it fills the glass it is in. To make it smaller, change the glass and not the water.

**Which line is the glass?** The `div` around the form, with a class such as `col-md-4` or a `max-width`. A bigger column number makes the form wider.

**Putting it in the middle:** `margin: auto` centres a box with a set width. In Bootstrap this is `mx-auto`, or `justify-content-center` on the row.

**Putting two fields next to each other:** a `row` with two `col-6` inside the form.

```html
<div class="card mx-auto p-4" style="max-width: 400px; width: 100%;">
  ...
</div>
```
Use `max-width` and not a fixed `width`, so that it can still shrink on a phone. After any layout change, submit the form once to prove it still works.

### 404
Add a footer to every page. ~change
> A footer should be on all pages, and there is a file that all pages share: `base.html`. If you write it there, after the content block, it appears everywhere. If one page doesn't show it, this page doesn't extend the base.

**In simple words:** you print the school's address once, at the bottom of the letter paper. Every letter has it from then on.

```html
<body class="d-flex flex-column min-vh-100">
  <main class="container">{% block content %}{% endblock %}</main>
  <footer class="mt-auto py-3 text-center text-muted">
    My project, 2026
  </footer>
</body>
```

**Why the classes on `body`?** On a short page, a footer would sit in the middle of the screen. `min-vh-100` makes the body at least as high as the window, and `mt-auto` pushes the footer down to the end.

**A footer that is always visible** while you scroll needs `fixed-bottom`. Then add some padding at the end of the page, or the footer covers the last lines.

### 405
Change how many boxes are in one row. ~change
> A row has 12 units, so the question is a division: 12 divided by the number of boxes is the size of each. Three boxes take 4 each, and four take 3 each. If the sum is larger than 12, the rest moves to the next line.

**In simple words:** a shelf is 12 hands wide. If each box is 2 hands wide, 6 fit. If each is 3 hands wide, 4 fit.

| Boxes in a row | Class |
|---|---|
| 2 | `col-md-6` |
| 3 | `col-md-4` |
| 4 | `col-md-3` |
| 6 | `col-md-2` |

**The real task:** "Your dashboard has 24 boxes in 4 rows of 6. Make it 6 rows of 4." You only change `col-md-2` to `col-md-3`. The number of rows follows from that: 24 ÷ 4 = 6.

**Another way is to say it on the row:** `<div class="row row-cols-1 row-cols-md-4">`, with a plain `col` on each box. Then there is one place to change.

**With your own CSS grid,** it is `grid-template-columns: repeat(4, 1fr)`.

## Content
### 293
Change the text or value shown on a page. ~change
> Before you can change a text, you need to know who wrote it. It may stand in the template, come from a variable in the route, or come from the database. Change it at its source. If you overwrite a variable in the template with fixed text, the page looks right and is wrong from then on.

**In simple words:** a word on the screen comes from one of two places: somebody typed it into the template, or it came out of the database. You need to know which before you can change it.

**A quick test:** search the templates for the exact word. If you find it, change it there. If you don't, it is a value, so look for `{{ ... }}` at that place.

**"Change the headline of the student dashboard"** is a typical task. Open the page, note the URL, find the route, see which template it renders, and change the `h1`. Say these steps aloud, because finding the place is what is being tested.

Example: "Show the location next to the name":
```html
<h5>{{ item.name }} ({{ item.location }})</h5>
```
If the value isn't available in the template, pass it from the route in `render_template(...)`.

### 253
Show this list as a table. ~change
> The data stays the same, and only its clothes change. The route still passes the same list. In the template, the ul and li become a table with rows and cells, and the loop stays where it was: around the part that repeats. This is what separating the view is good for.

**In simple words:** the same guests, but seated in rows and columns and no longer in one line. You change the furniture, not the guest list.

**Do it in this order, so the page never breaks:**

1. Write the empty table with its headings above the old list.
2. Move the loop into it, with one `tr`.
3. Put each value in a `td`.
4. Delete the old list.
5. Refresh, and count headings and cells.

**With Bootstrap,** `class="table table-striped"` gives lines and spacing at once.

```html
<table class="table table-striped">
  <tr><th>Name</th><th>Status</th></tr>
  {% for item in items %}
    <tr><td>{{ item.name }}</td><td>{{ item.status }}</td></tr>
  {% endfor %}
</table>
```

### 269 252
Change what a list shows, for example only open bookings. ~change
> You can leave things out in two places: in the query, so that they never arrive, or in the template, so that they arrive but aren't shown. The first is better, because it loads less. The second is quick if only one page should be different.

**In simple words:** if you want only red apples, tell the shop. Don't order all the apples and throw away the green ones at home.

**Where to look:** the page's URL → the route → the line with the query. The change is often a single word in that line.

**Examples:** leave the cancelled ones out of the history, show only open slots, show only completed bookings.

**After the change, check the numbers too.** If the page says "12 bookings" at the top and now lists 8, the count needs the same filter.

```python
bookings = Booking.query.filter_by(status="Booked").all()
```
Before editing, ask what "open" means here. For bookings it is usually Booked, leaving out Cancelled and Completed.

### 406
Add a column to this table. ~change
> A table has two sides that must fit together: one heading for each column, and one cell for each column in the row of the loop. If you add only one of them, everything shifts. Then ask where the value comes from: does the object already have it, or does it come from another table?

**In simple words:** if you add a new heading to an attendance sheet, you must also leave a space for it in every line below.

```html
<table class="table">
  <tr><th>Name</th><th>Location</th><th>Staff</th></tr>
  {% for item in items %}
    <tr>
      <td>{{ item.name }}</td>
      <td>{{ item.location }}</td>
      <td>{{ item.staff.name if item.staff else "Not assigned" }}</td>
    </tr>
  {% endfor %}
</table>
```

**First ask where the value comes from:**

1. *It is in the same table.* Change only the template.
2. *It is in a linked table.* Use the relationship, and think of rows without a link, as in the example.
3. *It doesn't exist yet.* Then it is a new field, with all five places: model, database, form, route and page.

If the columns look shifted after the change, a `td` is missing, or it is in the wrong position.
