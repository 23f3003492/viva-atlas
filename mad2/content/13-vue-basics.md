# Vue basics | Create an app, and let the data drive the page. | JavaScript and Vue
@lesson
**Vue has one big idea: you change the data, and the page follows.** You don't write "find that element and change its text".

```html
<div id="app">
  <p>{{ count }} clicks</p>
  <button @click="add">Add</button>
</div>

<script src="https://unpkg.com/vue@3/dist/vue.global.js"></script>
<script>
Vue.createApp({
  data() {
    return { count: 0 };
  },
  methods: {
    add() { this.count += 1; },
  },
}).mount("#app");
</script>
```

- `data()` returns the **state**: the values the page depends on.
- `methods` holds the functions.
- `{{ }}` shows a value.
- `@click` runs a method.
- `mount("#app")` tells Vue which part of the page it controls.

**In a real project each component has its own `.vue` file:**

```vue
<template>
  <p>{{ count }} clicks</p>
  <button @click="add">Add</button>
</template>

<script>
export default {
  data() {
    return { count: 0 };
  },
  methods: {
    add() { this.count += 1; },
  },
};
</script>

<style scoped>
button { margin-top: 8px; }
</style>
```

**These answers use Vue 3 with the Options API** (`data`, `methods`), because it is the easiest to read aloud. If your project uses `<script setup>`, the ideas are the same.
@end

## Starting Vue
### 55
How is a Vue app created and mounted?
> The browser gets an almost empty page with one div. Then `main.js` runs: it creates the app from your main component, adds things such as the router, and hangs it into this div (mount). From that moment on, Vue is in charge of everything inside it. That is why the page is empty if the JavaScript fails.

**In simple words:** `index.html` is an empty stage, `App.vue` is the play, and `mount("#app")` raises the curtain.

**The order of events:**

1. The browser loads `index.html`. It has a `<div id="app">` and a script tag.
2. The script `main.js` runs and creates the app from the root component.
3. `use(router)` adds the router. A store is added in the same way.
4. `mount("#app")` finds the div, and Vue draws the page inside it.

**What if the id doesn't match?** The page stays empty, and the console shows a warning that the target wasn't found. An empty white page nearly always means an error in this chain, so look at the console first.

**"Why do we write export default?"** It makes the component available to other files, so that they can import it. "Default" means that it is the main thing in this file, so the importer can choose the name.

```javascript
import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";

createApp(App).use(router).mount("#app");
```
Order matters: `use(router)` comes before `mount`.
F: Why is data a function? (So that each copy of a component gets its own data instead of sharing one object.)

### 58
Which Vue version did you use? What changed from Vue 2 to Vue 3?
> The version decides how you write things. In Vue 2, an app began with `new Vue`, and in Vue 3 with `createApp`. Vue 3 also notices more changes by itself, because it watches the whole object and not only the properties that existed at the start. If you find an example on the internet, look first which version it is for.

**In simple words:** Vue 3 is the same house after a renovation. The rooms are where they were, but the wiring is new.

**How to answer if you only know Vue 3:** "I used Vue 3. The main change is the Composition API and the new reactivity with Proxies. The template directives stayed nearly the same." That is enough for most examiners.

**Why Proxies matter:** in Vue 2, Vue could only watch properties that existed at the start. If you added a new one later, the page didn't change. A Proxy stands in front of the whole object and notices everything.

**Know your exact version.** "Which version?" is an easy question if you are prepared. Look it up the day before.

| | Vue 2 | Vue 3 |
|---|---|---|
| Start | `new Vue({...}).$mount("#app")` | `createApp(App).mount("#app")` |
| Root elements | One | Several allowed |
| Adding a property | `Vue.set(...)` | Just assign it |
| Cleanup hooks | `beforeDestroy`, `destroyed` | `beforeUnmount`, `unmounted` |

Check yours in `package.json`, or in the CDN link. If you used Vue 2, say so and learn the left column.

### 63
How does Vue reach the browser when you use a CDN?
> Vue is just a JavaScript file. With a CDN, the browser loads it from a public server, and afterwards there is an object called Vue that your code can use. So the order matters: first Vue, then your script. And without internet, the page doesn't work, unless the file is still in the browser's cache.

**In simple words:** a CDN is a network of copy shops all over the world. Your page asks the nearest one for a copy of Vue, instead of keeping its own.

**What the letters mean:** Content Delivery Network.

**The advantage** is a quick start: no Node, no build, no `node_modules` in your project. **The disadvantage** in a viva is the internet. If the connection drops, Vue doesn't load, and you see raw `{{ }}` on the page. You can download the file and load it from your own folder instead.

**Can you use components without `.vue` files?** Yes. A component can be a normal JavaScript object with a `template` text. The router and Pinia also work from a CDN.

W: If your project uses a CDN, a weak connection during the viva can break the whole page. Keep a local copy of the file if your term's rules allow it.

### 56 116
What is the difference between using Vue from a CDN and with the Vue CLI or Vite?
> There are two ways to work with Vue. With a CDN you add one line and begin, but everything stands in one file. With a build tool you write each component in its own .vue file, and the tool turns them into something that a browser understands. The first is quick for a small page. The second stays readable when the project grows.

```drawing
build-tool
```

**In simple words:** the CDN is ready-made food. You open it and eat. The CLI or Vite is a kitchen. It takes time to set up, but you can cook larger meals.

**This is one of the most important questions.** Give three parts: what each one is, which one you used, and why.

- **If you used the CDN:** "My frontend is small. I didn't need a build step, and the project runs without Node. For a larger app I would use Vite, because of the `.vue` files and hot reload."
- **If you used Vite or the CLI:** "I have many components, and `.vue` files keep the template, the script and the style of each one together. I also get instant reload while developing."

**Don't mix the names.** The Vue CLI and Vite are two different tools for the same purpose. If your command is `npm run dev` and you have a `vite.config.js`, you used Vite. If it is `npm run serve` and you have a `vue.config.js`, you used the CLI.

| | CDN | CLI or Vite |
|---|---|---|
| Setup | One script tag | Node and `npm install` |
| `.vue` files | No | Yes |
| Start | Open the page or serve it | `npm run dev` or `npm run serve` |
| For deployment | Files as they are | `npm run build` makes `dist/` |

The Vue CLI is older and now only maintained. New projects use Vite.
F: What does the build do? (Joins and shrinks the files, and turns `.vue` files into plain JavaScript.)

### 65 64
What are package.json, node_modules and package-lock.json?
> `package.json` is the shopping list, `package-lock.json` is the receipt with the exact versions, and `node_modules` is the full fridge. You pass on the list and the receipt, but not the fridge, because it is huge and everybody can fill it with `npm install`.

**In simple words:** `package.json` is the shopping list, `package-lock.json` is the receipt with exact brands and sizes, and `node_modules` is the full fridge.

**Why both the list and the lock?** The list may say "version 3.4 or newer". The lock says "3.4.21". With the lock, everybody gets exactly the same, and "it works on my laptop" happens less often.

**In your `package.json`, look at two parts:** `scripts`, which are the commands behind `npm run ...`, and `dependencies`, which are the packages that the app needs. Be able to say what each dependency does. If there is one that you never use, remove it.

**Remember for the viva:** `node_modules` isn't in your zip, so run `npm install` in the downloaded copy beforehand.

```bash
npm install        # download the packages
npm run dev        # start the development server
npm run build      # create the files for deployment
```
They are the frontend's version of `requirements.txt` and `venv`.

### 68
What is a Vue plugin? How do you add one?
> Some abilities are needed by the whole app and not only by one component, such as the router. A plugin adds something like this. app.use is the moment when it is plugged in. Technically it is an object with an install function, which receives the app and may add things to it.

**In simple words:** a plugin is an extra lens for a camera. The camera works without it, but with it every photo can do something new.

**Which ones do you use?** Vue Router, and maybe Pinia. Both are added with `app.use(...)` in `main.js`, before `mount`.

**What does `use` do?** It calls the plugin's `install` function and gives it the app. The plugin can then register components, such as `<router-link>`, or add values that every component can reach, such as `this.$router`.

**Plugin or component?** A component is a piece of the page. A plugin adds an ability to the whole app.

```javascript
const pricePlugin = {
  install(app) {
    app.config.globalProperties.$rupees = n => `Rs ${Number(n).toFixed(2)}`;
  },
};
// main.js:  createApp(App).use(pricePlugin).mount("#app");
// template: {{ $rupees(item.price) }}
```

### 383
Why do we write export default in a component?
> Each file is closed: what is written inside isn't visible to others. export opens a door. With default you say "this is the main thing in this file", so the other file can choose any name for it. If a file gives out several things, each has its own name, and you take them with curly braces.

**In simple words:** a file is a closed room. `export` puts something in front of the door, so that others can take it.

```javascript norun
// api.js: named exports
export function api(path) { /* ... */ }
export const BASE_URL = "/api";

// ItemList.vue: one default export
export default { data() { return { items: [] }; } };

// another file
import ItemList from "./ItemList.vue";        // default: no braces
import { api, BASE_URL } from "./api.js";     // named: braces, exact name
```

**What if you forget it?** The import gives an error such as "does not provide an export named default", and the page stays empty.

**With `<script setup>`** you don't write it. Vue's compiler adds it for you.

## Reactive data
### 59
What is reactivity in Vue?
> In plain JavaScript, a variable changes and nobody notices. Vue watches your data. While it draws the page, it remembers which value was used where. If the value changes, it knows exactly which places to redraw. You only change data, and never the page.

```drawing
reactivity
```

**In simple words:** a spreadsheet. When you change a cell, every formula that uses it changes too. You never tell the formulas to recalculate.

**`ref` and `reactive`** are the two ways to create such values in the Composition API, and examiners like to compare them:

| | `ref` | `reactive` |
|---|---|---|
| Works for | Any value | Only objects and lists |
| In the script | `count.value` | `form.name` |
| In the template | `count` | `form.name` |
| Replacing it completely | Allowed | Breaks the connection |

A simple rule: use `ref` by default.

**In the Options API** everything that `data()` returns is reactive already.

**When the page doesn't update,** the value usually isn't in `data`. You added it to `this` later, or you changed a normal variable.

```vue
<template>
  <input v-model="name">
  <p>Hello {{ name || "there" }}</p>
</template>

<script>
export default {
  data() {
    return { name: "" };
  },
};
</script>
```
W: Changes are not drawn at once. Vue groups them and updates the page a moment later. Use `await this.$nextTick()` if you must read the new HTML.

### 57 91
What is the difference between computed, methods and watch?
> Ask what you want. A value that results from others, such as a total? That is `computed`: Vue calculates it, remembers it, and recalculates only when something changes. An action after a click? That is a method. Something should happen because a value changed, for example a request? That is `watch`.

```drawing
computed-method-watch
```

**In simple words:** `computed` is a formula in a spreadsheet, a method is a button you press, and `watch` is an alarm that rings when something changes.

**How to choose, in three questions:**

1. Do you need a value that follows from other values? → `computed`
2. Should something happen when the user does something? → `methods`
3. Should something happen because a value changed? → `watch`

**Why not use a method for a filtered list?** It works, but it runs again at every update of the page, even if the list and the search word are the same. `computed` remembers the result.

**A mistake to avoid:** don't change data inside a computed value, and don't call the API there. It should only calculate and return.

**For the coding part,** a component with a search box, a filter and `computed` covers a lot. It is worth learning by heart.

```vue
<template>
  <input v-model="search" placeholder="Search">
  <p>{{ found.length }} found</p>
  <button @click="clear">Clear</button>
</template>

<script>
export default {
  data() {
    return { search: "", items: ["Art", "Music", "Dance"] };
  },
  computed: {
    found() {
      return this.items.filter(i => i.toLowerCase().includes(this.search.toLowerCase()));
    },
  },
  watch: {
    search(newValue) { localStorage.setItem("lastSearch", newValue); },
  },
  methods: {
    clear() { this.search = ""; },
  },
};
</script>
```
| | Use it for | Remembers the result |
|---|---|---|
| `computed` | Filtered lists, totals | Yes |
| `methods` | Clicks and actions | No |
| `watch` | Saving, calling an API | - |

### 44 51 162
What are the DOM and the virtual DOM?
> Changing the real page is slow compared to changing JavaScript objects. So Vue keeps a light copy of the page as objects: the virtual DOM. When data changes, it makes a new copy, compares it with the old one, and touches only the differences on the real page. From 1,000 rows, perhaps one is changed.

```drawing
virtual-dom
```

**In simple words:** the DOM is the real building. The virtual DOM is the architect's drawing. It is cheaper to change the drawing, compare it with the old one, and then move only the walls that differ.

**What does DOM stand for?** Document Object Model. The browser reads your HTML and builds a tree of objects from it. JavaScript works with that tree and not with the HTML text.

**See the difference:** "View page source" shows the HTML that the server sent, which is nearly empty in a Vue app. "Inspect" shows the live DOM, with everything that Vue added.

**What do you no longer do by hand?** Find an element, change its text, add a row, remove a row. You change the data, and Vue does these four things.

Without Vue:
```javascript
function showCount(count) {
  document.querySelector("#count").textContent = count;   // find it and change it
}
```
With Vue you write `{{ count }}` and change `this.count`.
F: Is the virtual DOM always faster? (No, comparing also costs time. Its main benefit is that you describe the result and Vue works out the changes.)

### 378
What is the difference between ref and reactive?
> JavaScript can't watch a single number, only objects. So `ref` packs the number into a small box, and you reach it with .value. `reactive` makes an object itself watchable, without a box. In the template, Vue opens the box for you, so you don't see the difference there.

**In simple words:** `ref` is a box with one thing in it. You open the box (`.value`) to reach it, and you can put in something completely new. `reactive` is the thing itself, with sensors on every part.

```vue
<template>
  <button @click="count += 1">{{ count }}</button>
  <input v-model="form.name">
  <button @click="clear">Clear</button>
</template>
<script setup>
import { ref, reactive } from "vue";
const count = ref(0);
const form = reactive({ name: "" });
function clear() {
  count.value = 0;        // ref: with .value
  form.name = "";         // reactive: directly
}
</script>
```

**The trap with `reactive`:** you can't replace it as a whole. After `let list = reactive([])` and `list = await load()`, the page doesn't change, because the template still watches the old object. With `ref`, `list.value = await load()` works.

**So which one?** Many people use `ref` for everything, and the Vue documentation recommends that too.

F: And in the Options API? (There you don't need them. Everything that data() returns is reactive.)

## Choices
### 60
Why Vue and not React or Angular?
> All three solve the same problem: keep the page and the data in agreement. They differ in how much they give you. React is small, and you choose the rest yourself. Angular brings everything and expects you to learn it. Vue lies in between and stays close to normal HTML, so beginners get on quickly.

**In simple words:** all three build the same kind of house. React gives you good bricks and lets you choose the rest. Angular gives you a complete kit with thick instructions. Vue is in between.

**"What does Vue give me that plain HTML and JavaScript don't?"** This version is asked more often:

- The page follows the data, so there is no manual updating.
- Components can be reused.
- Routing without reloads.
- Lists, conditions and forms need only one attribute each.

**Be honest about the reason.** "The course uses Vue" is a fair answer. Add one real advantage that you noticed yourself, for example that the template looks like normal HTML.

| | Vue | React | Angular |
|---|---|---|---|
| Template | HTML with directives | JSX | HTML with directives |
| Form binding | `v-model` | Value and change handler | `[(ngModel)]` |
| Type | Framework | Library | Full framework |

### 61
What is the difference between the Options API and the Composition API?
> The two are different ways to order the same code. The Options API sorts by kind: all data here, all methods there. In a small component that is clear. In a large one, a single feature is spread over many places. The Composition API sorts by feature: everything that belongs together stands together and can be reused.

**In simple words:** the Options API is a kitchen sorted by type: all knives here, all pans there. The Composition API is sorted by dish: everything for the soup in one place.

**The same component in words:** with Options you write the search text in `data`, the filtered list in `computed`, and the clearing in `methods`. The three pieces of one feature are in three places. With Composition they stand next to each other.

**What you no longer need** in the Composition API: `this`. You use the variables directly.

**Which one should you use?** Both are supported, and both are right. Say which one is in your project, and don't mix them inside one component without a reason. If you use `<script setup>`, know that everything you declare there is available in the template automatically.

```vue
<template>
  <button @click="add">{{ count }} (double {{ double }})</button>
</template>

<script setup>
import { ref, computed } from "vue";

const count = ref(0);
const double = computed(() => count.value * 2);
function add() { count.value += 1; }
</script>
```
W: In the script you write `count.value`. In the template you write just `count`.

### 384
What does Vue give you that plain HTML and JavaScript don't?
> With plain JavaScript, you give orders: find this element, change its text, add a row. The more the page can do, the more orders you must not forget. With Vue, you describe the goal: "show a row for each item". What has to be changed for that is Vue's job.

**In simple words:** with plain JavaScript you are a painter who repaints the wall after each change. With Vue you change the plan, and the wall repaints itself.

**The same feature twice:** a list with a delete button.

| Step | Plain JavaScript | Vue |
|---|---|---|
| Show the rows | Create elements in a loop and append them | `v-for` |
| Delete one | Find the row and remove it | Remove it from the array |
| Update the count | Find the counter and change it | Nothing, it follows |
| Show "empty" | Check by hand after each change | `v-if` |

Forget one of the steps on the left, and the page shows something wrong. That is the kind of mistake that Vue removes.

**When is plain JavaScript enough?** For a page with one small effect, such as a menu that opens. A framework would only make it heavier.
