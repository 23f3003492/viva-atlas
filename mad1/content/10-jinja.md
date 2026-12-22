# Jinja templates | Put your data inside HTML, without repeating yourself. | Python and Flask
@lesson
**The problem.** You have 50 items. You won't write 50 HTML cards by hand. You want one card, repeated for each item.

**Jinja is a fill-in-the-blanks tool for HTML.** Flask gives it a template and some data, and it produces finished HTML.

Only three symbols to learn:

| Symbol | Meaning | Example |
|---|---|---|
| `{{ }}` | Print a value | `{{ item.name }}` |
| `{% %}` | Do something | `{% for item in items %}` |
| `{# #}` | Comment | `{# not sent to the browser #}` |

**The most useful pattern in the whole course:**

```html
{% for item in items %}
  <p>{{ item.name }}, {{ item.location }}</p>
{% else %}
  <p>No items found.</p>
{% endfor %}
```

The `else` belongs to the `for`. It shows when the list is empty.

**Don't repeat the navbar.** Put the common page in `base.html` with a gap called a *block*, and let each page fill that gap. This is template inheritance.

**Follow a variable from start to end:** the route has `render_template("items.html", items=open_items)`, so inside the template the name is `items`. If a page is blank where data should be, check that name first: Jinja prints nothing for an unknown variable instead of showing an error.
@end

## Syntax
### 109
What is Jinja2 and why do we use it?
> HTML can't repeat itself or make decisions. If you have 50 items, you would have to write 50 blocks. Jinja adds loops, conditions and gaps to HTML. The server works through them and sends plain HTML. It also makes typed text harmless, so nobody can hide a script in their name.

**In simple words:** Jinja is a form letter: "Dear ____, you have ____ bookings." You write the letter once, and the gaps are filled for each person.

**Why not build the HTML in Python?** You could join strings in the route, but the page's design would be hidden inside your logic, and you would have to escape every value yourself.

**When does it run?** On the server, before anything is sent. So Jinja can use your Python objects, but it can't react to a click. That needs JavaScript.

**Why "2"?** It is the second version of the engine, and the name stayed.

```html
<h1>Welcome, {{ user.name }}</h1>
{% if user.role == "admin" %}
  <a href="{{ url_for('admin_dashboard') }}">Admin</a>
{% endif %}
```
It also escapes values by default, so if someone registers as `<script>`, it is shown as text and not run.
F: Can the browser see Jinja code? (No, only the resulting HTML.)

### 108
What is the difference between {{ }}, {% %} and {# #}?
> Jinja has to know what is normal HTML and what is meant for Jinja itself. The brackets are the signal. Two curly braces mean "print this value here". A brace with a percent sign means "do something", such as a loop. A brace with a hash is a note that never leaves the server.

**In simple words:** `{{ }}` speaks: it puts something on the page. `{% %}` thinks: it decides or repeats. `{# #}` whispers: it is a note for developers only.

**A quick test:** ask "do I want to *see* this?" If yes, use double braces. If you want to *do* something, use the percent sign.

**Two typical mistakes:**

- `{{ if user }}` is an error, because `if` is a statement.
- `{% user.name %}` is an error too, because it tries to run a value as a command.

**You don't put one inside the other.** Write `{% if user.name == "Asha" %}`, and not `{% if {{ user.name }} == "Asha" %}`.

```html
{# list of items #}
{% set total = items|length %}
<p>{{ total }} items</p>
```
`|length` is a **filter**: it changes a value before printing. Others are `|upper`, `|title`, `|default("none")`.

### 107
How do you write loops and conditions in Jinja?
> Python sees the end of a loop by the indentation. In HTML, indentation means nothing, so Jinja needs a visible end: `endfor` and `endif`. Everything between the start and the end is repeated, or shown only if the condition is true.

**In simple words:** a loop is a rubber stamp: you design one row, and Jinja stamps it once for each record.

**Write it in this order, so you never forget the end:**

1. Write the opening and closing tags first: `{% for item in items %}` and `{% endfor %}`.
2. Put one row between them.
3. Replace the sample text with `{{ item.name }}`.
4. Add `{% else %}` with a message for an empty list.

**The full condition,** which examiners ask for in Notepad:

```html
{% if user.role == "admin" %}
  <p>Welcome, admin</p>
{% elif user.role == "staff" %}
  <p>Welcome, staff</p>
{% else %}
  <p>Welcome</p>
{% endif %}
```

```html
<ul>
{% for item in items %}
  <li>
    {{ loop.index }}. {{ item.name }}
    {% if item.status == "Open" %}<b>Book now</b>{% endif %}
  </li>
{% else %}
  <li>No items yet.</li>
{% endfor %}
</ul>
```
`loop.index` counts from 1. Every `for` and `if` must be closed, because Jinja does not use indentation.

## Reusing layout
### 106 57
What is template inheritance?
> Every page of a site has the same frame: navigation, footer, stylesheet. If each file contained its own copy, one new link would mean editing all of them. So the frame is written once, with named gaps (blocks), and each page fills only the gaps. Change the frame, and all pages change.

```drawing
template-inheritance
```

**In simple words:** `base.html` is a photo frame. Every page is a different photo in the same frame. If you paint the frame, all photos look new.

**How the two files join:**

1. Flask opens the child page, for example `items.html`.
2. The first line says `extends "base.html"`, so Jinja takes the base as the starting point.
3. Wherever the base has a block, Jinja puts in the child's block of the same name.
4. A block that the child doesn't fill keeps the base's own content.

**`super()`** keeps the parent's content and adds to it: `{% block styles %}{{ super() }}...{% endblock %}`.

```html
<!-- base.html -->
<title>{% block title %}My App{% endblock %}</title>
<nav>...</nav>
<main>{% block content %}{% endblock %}</main>
```
```html
<!-- items.html -->
{% extends "base.html" %}
{% block title %}All items{% endblock %}
{% block content %}
  <h1>All items</h1>
{% endblock %}
```
The benefit: change the navbar in one file and every page updates.
W: `extends` should be the first tag in the child. Content written outside a block in the child is not shown.

### 105
What is the difference between extends and include?
> Both avoid repeating HTML, but from opposite directions. With `extends`, your page sits inside a larger frame that it takes over. With `include`, your page pulls a small piece into itself, such as a card. A page has only one frame, but it can contain many pieces.

**In simple words:** `extends` is choosing the frame. `include` is sticking on a stamp.

**How to decide:** if the thing *surrounds* the page, such as the navbar, the footer and the CSS links, use `extends`. If it is a *piece in* the page, such as a card, a search box or a table row, use `include`.

**An included file sees the same variables** as the page around it. So an `_item_card.html` inside a loop can use `item` directly.

```html
{% extends "base.html" %}
{% block content %}
  {% for item in items %}
    {% include "item_card.html" %}
  {% endfor %}
{% endblock %}
```
A page can extend only one template but include many.
