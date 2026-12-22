# Directives | Special attributes that connect HTML to your data. | JavaScript and Vue
@lesson
**A directive is an HTML attribute that starts with `v-`.** It tells Vue to do something with that element.

| Directive | What it does | Short form |
|---|---|---|
| `v-bind:href="url"` | Sets an attribute from data | `:href="url"` |
| `v-on:click="save"` | Listens for an event | `@click="save"` |
| `v-model="name"` | Connects an input to data, both ways | |
| `v-if="ok"` | Adds or removes the element | |
| `v-show="ok"` | Shows or hides it with CSS | |
| `v-for="i in items"` | Repeats the element | |

**Inside the quotes is JavaScript, not text.** `:title="name"` uses the variable `name`. `title="name"` is just the word "name".

**Almost every page in your project is these pieces together:**

```vue
<template>
  <input v-model="search" placeholder="Search">
  <p v-if="visible.length === 0">Nothing found.</p>
  <ul v-else>
    <li v-for="item in visible" :key="item.id">
      {{ item.name }}
      <button :disabled="item.seats === 0" @click="book(item)">Book</button>
    </li>
  </ul>
</template>

<script>
export default {
  data() {
    return {
      search: "",
      items: [{ id: 1, name: "Art", seats: 2 }, { id: 2, name: "Music", seats: 0 }],
    };
  },
  computed: {
    visible() {
      return this.items.filter(i => i.name.toLowerCase().includes(this.search.toLowerCase()));
    },
  },
  methods: {
    book(item) { item.seats -= 1; },
  },
};
</script>
```

If you can write this from memory, you are ready for most Vue questions.
@end

## Binding data
### 76
What are directives? Name the ones you used.
> HTML can't say "only if" or "for each". Directives add these words. They look like attributes and begin with v-. `v-if` decides, `v-for` repeats, `v-model` connects an input, `v-bind` fills an attribute, and `v-on` listens to an event. The last two have short forms, the colon and the @.

**In simple words:** a directive is a note stuck on an HTML element that tells Vue what to do with it. "Show this only if…", "repeat this for each…".

**The ones to know, with one line each:**

| Directive | What it does |
|---|---|
| `v-if`, `v-else` | Adds or removes an element |
| `v-show` | Hides or shows it |
| `v-for` | Repeats it for each item |
| `v-bind` or `:` | Sets an attribute from data |
| `v-on` or `@` | Runs code on an event |
| `v-model` | Connects an input and data, both ways |
| `v-html` | Inserts HTML. Dangerous with text from users |
| `v-cloak` | Hides the element until Vue is ready |

**Modifiers** are the small words after a dot, such as `@submit.prevent` or `v-model.number`. They change how the directive works.

Open one of your components and point to each of them. That is usually the next question.

### 69 66
What is the difference between v-bind and v-model?
> Think of a one-way and a two-way street. With `v-bind`, the value flows from your data to the page, and nothing comes back. With `v-model` it flows in both directions: if the user types, your data changes too. In truth, `v-model` is only a `v-bind` together with a listener for typing.

```drawing
one-way-two-way
```

**In simple words:** `v-bind` is a TV: it shows you something, and you can't answer. `v-model` is a phone call: both sides speak and listen.

**This is one-way and two-way binding,** and examiners use both pairs of names for the same question.

**When do you use each?**

- `v-bind` for things that are only shown: an image address, a link, a class, whether a button is disabled.
- `v-model` for things that the user edits: inputs, checkboxes, selects.

**A typical trap question:** "You wrote `:value='name'`, and the user types. What happens to `name`?" Nothing. The box shows the new letters, but the data still has the old text. On the next update, the box may even jump back.

```vue
<template>
  <input :value="name">                                         <!-- one-way -->
  <input v-model="name">                                        <!-- two-way -->
  <input :value="name" @input="name = $event.target.value">     <!-- same as v-model -->
  <p>{{ name }}</p>
</template>

<script>
export default {
  data() { return { name: "Asha" }; },
};
</script>
```
Show it live: type in each input and watch the paragraph.

### 72
How does v-model work with different inputs?
> `v-model` means "connect this input with this value", but each input shows its value in a different way. A text field has text, a checkbox has true or false, and a dropdown has the chosen option. Vue takes care of these differences. The modifiers change what arrives, for example .number, because inputs always deliver text.

**In simple words:** `v-model` is a translator that knows how to speak to each kind of input. For you it always looks the same: one attribute, one value.

**The modifiers in practice:**

- **`.number`** turns the text into a number, so that you can calculate with it.
- **`.trim`** removes spaces at the beginning and the end, for example in an email.
- **`.lazy`** updates only when the user leaves the field, not at every key.

**On your own component,** `v-model` sends a prop called `modelValue` and listens for the event `update:modelValue`. That is how you can build your own input component.

**A tip for forms:** keep all fields in one object, `form`. Then sending is `JSON.stringify(this.form)`, and clearing is one assignment.

```vue
<template>
  <input v-model.trim="form.name">
  <input v-model.number="form.capacity" type="number">
  <input v-model="form.agree" type="checkbox">
  <select v-model="form.level">
    <option value="Easy">Easy</option>
    <option value="Hard">Hard</option>
  </select>
  <pre>{{ form }}</pre>
</template>

<script>
export default {
  data() {
    return { form: { name: "", capacity: 1, agree: false, level: "Easy" } };
  },
};
</script>
```

### 74
How do you set a class or an attribute from data?
> A class in quotes is fixed. With a colon in front, Vue reads what is inside as JavaScript. So you can say: "add the class active if this is true". The fixed and the calculated classes can stand side by side, and Vue adds them together.

**In simple words:** without the colon, the text is just text. With the colon, Vue reads it as code.

| Written | The result |
|---|---|
| `title="count"` | The word "count" |
| `:title="count"` | The value of `count` |

**This is the most common small mistake with images and links.** `src="item.image"` looks for a file called "item.image". `:src="item.image"` uses the address from the data.

**Styles work in the same way:** `:style="{ color: item.open ? 'green' : 'red' }"`. For anything larger, a class is cleaner.

```html
<a :href="'/items/' + item.id">Open</a>
<span class="badge" :class="{ 'bg-success': item.open, 'bg-danger': !item.open }">
  {{ item.open ? "Open" : "Closed" }}
</span>
```

### 75
Explain :disabled="isLoading". How do you stop a double click from sending twice?
> The colon connects the button with your data: as long as isLoading is true, the button is locked. So you switch it on before the request and off when it is finished. `finally` is the right place for that, because it runs after a success and after an error. The lock helps the user. The server still has to check on its own.

**In simple words:** after you press the button of a lift, the light goes on. You see that it was accepted, and you stop pressing.

**Why `finally` matters:** if the request fails and you only reset the value after success, the button stays grey forever. The user then has to reload the page. `finally` runs in both cases.

**Why the extra `if (this.isLoading) return;`?** Between the click and the moment when the page redraws, a very fast second click can still arrive. This line stops it.

**And on the server?** A user can still send the request twice with Postman. So the unique constraint stays the real protection.

```vue
<template>
  <button :disabled="isLoading" @click="save">
    {{ isLoading ? "Saving..." : "Save" }}
  </button>
</template>

<script>
export default {
  data() { return { isLoading: false }; },
  methods: {
    async save() {
      if (this.isLoading) return;
      this.isLoading = true;
      try {
        await fetch("/api/items", { method: "POST" });
      } finally {
        this.isLoading = false;
      }
    },
  },
};
</script>
```
W: Without the colon, `disabled="isLoading"` is plain text, and the button is always disabled.

### 390
How do you show an image in Vue?
> If the address of an image is always the same, it is normal HTML. If it comes from your data, you need the colon, or the browser looks for a file that is really called "item.image". The database doesn't store the picture itself, only its name, and Flask delivers the file.

**In simple words:** the database keeps the address of the photo and not the photo itself, just as a contact card has a house number and not the house.

```html
<img src="/logo.png" alt="Company logo">
<img v-if="item.image" :src="item.image" :alt="item.name">
<p v-else>No picture yet</p>
```

**Where do the files lie?** In a Vite project, files in the `public` folder are reached with a slash at the front, as in `/logo.png`. Files in `src/assets` are imported in the script, and Vite gives you the final address.

**If the picture is missing,** open the Network tab. A 404 on the image means that the address is wrong. If the address contains the text "item.image", you forgot the colon.

## Showing things
### 70 67
What is the difference between v-if and v-show?
> Both hide something, but in different ways. `v-if` doesn't build it at all: the element isn't in the page. `v-show` builds it and makes it invisible with CSS. Building costs time, so `v-show` is good for things that are switched often. Whatever a user shouldn't have at all belongs in `v-if`.

```drawing
if-or-show
```

**In simple words:** `v-if` takes the lamp out of the room. `v-show` switches it off. In both cases it is dark, but with `v-show` the lamp is still there.

**This is a core question in MAD2.** Say the difference, and then your own example: "I use v-if for the admin menu, because a normal user's page shouldn't contain it at all. I use v-show for the filter panel, because it is opened and closed often."

**"If v-show is false, where is the element?"** In the DOM, with `display: none`. Inspect the page to prove it.

**Neither of them is security.** The code of the hidden part is in the JavaScript file anyway, and the API has to protect the data.

| | `v-if` | `v-show` |
|---|---|---|
| When false | Not in the DOM | In the DOM, `display: none` |
| Cost | Each toggle | First render |
| `v-else` | Yes | No |
| Component inside | Created and destroyed | Stays alive |

Prove it: inspect the page while each one is false.
W: Neither is security. The data was already sent to the browser.

### 73
How do you show different content for different conditions?
> `v-if`, `v-else-if` and `v-else` are like a row of doors: the first one that fits is opened, and the rest stay closed. They must stand directly next to each other, or Vue doesn't know that they belong together. A typical row is: loading, error, empty, list.

**In simple words:** it is a chain of questions. The first "yes" is shown, and the rest isn't even looked at.

**The rule that is easy to break:** the elements must be direct neighbours. If you put a `<p>` between `v-if` and `v-else`, Vue reports that the `v-else` has no matching `v-if`.

**To switch several elements together** without an extra `<div>`, put them into `<template v-if="...">`. It groups them and doesn't appear on the page.

**Why these four states?** Students often show only the finished list. If the API is slow, the page looks empty, and if it fails, nobody knows why. Handling all four is a detail that examiners notice.

```html
<p v-if="loading">Loading...</p>
<p v-else-if="error">{{ error }}</p>
<p v-else-if="items.length === 0">Nothing here yet.</p>
<item-list v-else :items="items"></item-list>
```
These four states, loading, error, empty and data, are needed on almost every page.

### 71
How do you show a list? Why does v-for need a key?
> `v-for` makes one element for each entry. When the list changes, Vue has to know which row is which. The key is the name tag for this. With the database ID, each row keeps its name. With the index, all later rows get a new name when one is removed, and an input can suddenly stand next to the wrong row.

```drawing
list-key
```

**In simple words:** `v-for` is a rubber stamp. You design one card, and Vue stamps it for every item in the list.

**The key is a name tag.** Without tags, you recognise people by their place in the queue. If the first one leaves, everybody is suddenly someone else. With a tag you always know who is who.

**What examiners ask you to write,** more than anything else in Vue:

```html
<ul>
  <li v-for="item in items" :key="item.id">{{ item.name }}</li>
</ul>
```

Learn it with a list of objects, because "loop through objects and show the fields" is the usual wording.

**You can also get the index:** `v-for="(item, index) in items"`, for example to print a number in front of each row.

```html
<tr v-for="item in items" :key="item.id">
  <td>{{ item.name }}</td>
</tr>
```
T: Each row has an input, and you delete row 1. With the index as the key, the typed text appears next to the wrong row.
F: Can v-if and v-for be on the same element? (Avoid it. In Vue 3 v-if runs first and can't see the loop variable. Filter with a computed property.)

### 78
What does v-cloak do?
> With a CDN, the browser shows your HTML before Vue has started. For a moment you see {{ name }} in raw form. `v-cloak` is a marker that Vue removes as soon as it is ready. A CSS rule hides everything that still has this marker, so nobody sees the raw text.

**In simple words:** it is a cloth over a statue until the unveiling. When Vue is ready, it pulls the cloth away.

**Both halves are needed:** the attribute `v-cloak` on the element (usually the `#app` div), and the CSS rule. Without the rule, the attribute does nothing.

**How does it know when to stop?** Vue removes the `v-cloak` attribute itself after it has mounted. The CSS rule then no longer matches, and the element appears.

```css
[v-cloak] { display: none; }
```
With `.vue` files it isn't needed, because templates are compiled before they reach the browser.

### 412
What is v-on? Which event modifiers do you know?
> `v-on`, or short @, says: when this happens, do that. Often you want a small addition, for example "but don't reload the page" or "only with the Enter key". Instead of writing it into the method, you hang it on with a dot: `@submit.prevent`, `@keyup.enter`.

```vue
<template>
  <form @submit.prevent="save">
    <input v-model="name" @keyup.esc="name = ''">
    <button @click.once="count++">Save</button>
  </form>
</template>
<script setup>
import { ref } from "vue";
const name = ref(""), count = ref(0);
function save() { console.log(name.value); }
</script>
```

**In simple words:** `v-bind` carries data *into* the page. `v-on` carries what the user does *back* to the code.

**The most important one is `@submit.prevent`.** Without it, the browser sends the form itself and reloads the page, and your app starts from the beginning.

**With or without brackets?** `@click="save"` passes the event to the method. `@click="save(item)"` passes your own value. For both, write `save(item, $event)`.
