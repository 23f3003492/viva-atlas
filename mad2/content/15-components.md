# Components and lifecycle | Split the page into parts that talk to each other. | JavaScript and Vue
@lesson
**A component is a custom HTML tag that you make.** Write a card once, then use it for every item.

**Components talk in two directions, with two different tools:**

- **Props go down.** The parent gives data to the child.
- **Events go up.** The child tells the parent that something happened.

Think of a manager and an employee. The manager hands over work (props). The employee reports back (events), but doesn't edit the manager's files.

```vue
<!-- ItemCard.vue: the child -->
<template>
  <div class="card">
    <h3>{{ item.name }}</h3>
    <button @click="$emit('book', item.id)">Book</button>
  </div>
</template>

<script>
export default {
  props: { item: { type: Object, required: true } },
  emits: ["book"],
};
</script>
```

The parent uses it like this:

```html
<item-card v-for="i in items" :key="i.id" :item="i" @book="bookItem"></item-card>
```

**Every component has a life.** It is created, put on the page (mounted), updated when data changes, and removed (unmounted). You can run code at each step. The one you will use most is `mounted`, to load data.
@end

## Building components
### 81
What is a component, and how do you create a reusable one? ~code
> If you copy the same piece of HTML for the third time, it wants to be a component. A component is an HTML tag that you invent: with its own look, its own data and its own behaviour. What differs from case to case comes in from outside as props. What happens inside is reported to the outside as an event.

**In simple words:** a component is a stamp you design once: a card, a badge, a dialog. After that, you only say what should be printed on it.

**When is something worth a component?** When you use it in more than one place, or when a page has become so long that you can't find anything.

**Good candidates in any project:** the navbar, a card for one item, a status badge, a confirm dialog, a table with a search box.

**The three steps that beginners forget:** import it, register it in `components`, and use it in the template. If one is missing, the console says "Failed to resolve component". With `<script setup>`, the import alone is enough.

**Be able to show the whole way:** which file, which page uses it, and which props it receives.

```vue
<template>
  <status-badge text="Open" :good="true" />
</template>

<script>
import StatusBadge from "./StatusBadge.vue";

export default {
  components: { StatusBadge },
};
</script>
```
```vue
<!-- StatusBadge.vue -->
<template>
  <span :class="good ? 'text-success' : 'text-danger'">{{ text }}</span>
</template>

<script>
export default {
  props: { text: String, good: Boolean },
};
</script>
```
With `components`, it is available only in that parent. `app.component("StatusBadge", StatusBadge)` makes it available everywhere.

### 82 83 87
What are the template, script and style parts of a .vue file?
> A .vue file keeps together what belongs together: what it looks like (template), what it does (script) and its style. Without `scoped`, the style would apply to the whole page, because CSS knows no borders. With `scoped`, Vue marks the elements of this component, so that the rules reach only them.

**In simple words:** the template is what you see, the script is how it thinks, and the style is what it wears.

**Why are they together in one file?** They change together. If you add a button, you need the HTML, the method and the colour. In separate files, you would jump between three places.

**The style block is optional.** If you use Bootstrap, many components won't have one.

**What `scoped` prevents:** without it, `h2 { color: red }` in one component turns every heading of the site red. With it, only the headings in this component change.

**`<script>` or `<script setup>`?** The second is a shorter form for the Composition API. You don't need `export default` or `return`.

W: Without `scoped`, a rule like `button { color: red }` changes buttons in the whole app.
F: Can the browser read a .vue file? (No. Vite or the CLI turns it into JavaScript and CSS.)

### 413
What is a composable?
> Three components load data, and each one has the same lines for loading, error and result. A component can't be the solution, because it isn't about HTML. A composable is a function that contains this logic, including the reactive values, and gives them to each component that calls it.

```javascript norun
import { ref } from "vue";

export function useItems() {
  const items = ref([]), loading = ref(false), error = ref("");
  async function load() {
    loading.value = true;
    try {
      items.value = await (await fetch("/api/items")).json();
    } catch {
      error.value = "The list could not be loaded";
    } finally {
      loading.value = false;
    }
  }
  return { items, loading, error, load };
}
```

In a component: `const { items, load } = useItems()`.

**In simple words:** a component shares *look and logic*. A composable shares *only the logic*.

**Why not a mixin?** With a mixin, you can't see where a variable comes from, and two of them can use the same name. With a composable, everything is named openly.

**Every call has its own data.** For data that all components share, use Pinia.

## Communication
### 79 46
How do a parent and a child component communicate?
> Data flows down, and messages flow up. The parent owns the data and gives it to the child as a prop. The child may show it but not change it. If something should change, the child calls upwards with `$emit`, and the parent does it. So there is always only one place where a value is changed.

```drawing
props-emit
```

**In simple words:** props are pocket money: parents give it to the child. Events are the child calling "I need new shoes!" The child can't take the money from the parents' account. It has to ask.

**The short rule:** props down, events up.

**Why isn't the child allowed to change a prop?** Imagine three components showing the same number, and each of them could change it. When the number is wrong, you wouldn't know who did it. With events, only the parent changes it, in one place.

**Props or slots?** Props pass data, such as a title or a number. A **slot** passes a piece of the page: the parent writes HTML between the tags, and the child decides where it appears. A dialog is a good example: the frame is always the same, and the content comes through a slot.

**Look for a real example in your project,** such as a list page that gives each card its `item` and listens for `@booked`.

```vue
<!-- Child: Stepper.vue -->
<template>
  <button @click="$emit('change', value - 1)">-</button>
  {{ value }}
  <button @click="$emit('change', value + 1)">+</button>
</template>

<script>
export default {
  props: { value: { type: Number, required: true } },
  emits: ["change"],
};
</script>
```
```html
<!-- Parent -->
<stepper :value="places" @change="places = $event"></stepper>
```
`$event` is the value that the child sent.
F: What if you change a prop anyway? (Vue warns in the console, and a new value from the parent overwrites it.)

### 80
How do two components that are not parent and child share data?
> Two siblings can't talk to each other directly. The simplest way is through the parent, which both know. If they are far apart, the message would have to pass through many components that don't care about it. Then it is better to put the data into a common place, a store, where everyone can look.

```drawing
store
```

**In simple words:** two cousins who want to share news can ask their common grandparent to pass it on. If the family is large, it is easier to have a notice board that everybody can read. That is the store.

**Don't start with the store.** First ask whether the two components have a close parent. If so, "lift the state up": keep the data there, and pass it down to both.

**Another simple way:** both components ask the API. The data comes from the database anyway, so neither depends on the other. For a page that is opened fresh, this is often enough.

| Situation | Use |
|---|---|
| Parent and child | Props and events |
| Two children of one parent | Keep the data in the parent |
| Far apart, or many users | A store |

### 379
What is the difference between props and slots?
> With a prop, you hand over a value: a title, a number. With a slot, you hand over a piece of the page itself. Imagine a picture frame: the frame is the component, its colour is a prop, and the picture that you put inside is the slot.

```drawing
slot
```

**In simple words:** a picture frame. The colour of the frame is a prop. The picture that you put into it is the slot.

```vue
<!-- BaseCard.vue -->
<template>
  <div class="card">
    <h3>{{ title }}</h3>
    <slot>Nothing here yet.</slot>
  </div>
</template>
<script>
export default {
  props: { title: String },
};
</script>
```

```html
<base-card title="My bookings">
  <p>You have 3 bookings.</p>
  <button>Show all</button>
</base-card>
```

The text inside `<slot>` in the child is shown only if the parent gives nothing.

**Several places in one component** need names: `<slot name="footer">` in the child, and `<template #footer>` in the parent.

**You have already used a slot** without noticing: the text between `<router-link>` and `</router-link>` is one.

F: Can a prop have a default value? (Yes: `props: { title: { type: String, default: "Untitled" } }`.)

## Lifecycle
### 88 18
Explain the Vue lifecycle. Which hooks did you use?
> A component has a life: it is `created`, appears on the page, changes, and disappears. At each of these moments, you can hook in some code. Two are really important: at the beginning you load data, and at the end you clean up, for example stop a timer that would otherwise run forever.

```drawing
lifecycle
```

**In simple words:** a component has a life. It is born (created), moves into the page (mounted), changes (updated), and leaves (unmounted). At each moment, Vue calls you, if you left your number.

**The two questions behind this question:** "Which hook did you use?" and "Show me where." So open one component and point to it: "I load the list in `mounted`, so that the data is there when the page appears."

**Why clean up in `unmounted`?** A timer doesn't stop when you leave the page. If you open the page five times, five timers are running. This matters if you ask for a job's status every second.

**In the Composition API** the names are `onMounted`, `onUpdated` and `onUnmounted`. There is no `created`, because the code in `setup` already runs at that moment.

| Hook | When | Use it for |
|---|---|---|
| `created` | Data is ready, no HTML yet | Loading data |
| `mounted` | HTML is on the page | Charts, focus, loading data |
| `updated` | After the page changed | Rarely |
| `unmounted` | Removed | Stop timers and listeners |

```vue
<template><p>{{ seconds }} s</p></template>

<script>
export default {
  data() { return { seconds: 0 }; },
  mounted() {
    this.timer = setInterval(() => { this.seconds += 1; }, 1000);
  },
  unmounted() {
    clearInterval(this.timer);
  },
};
</script>
```
Each one also has a "before" hook, such as `beforeMount`. In Vue 2 the last pair is `beforeDestroy` and `destroyed`.

### 89
What is the difference between created and mounted?
> There is a short time in which the component already exists, but its HTML doesn't. That is `created`. You can load data then, but you can't touch any element. In `mounted`, the HTML is on the page. So everything that needs a real element, such as a chart, has to wait until `mounted`.

```drawing
lifecycle
```

**In simple words:** in `created`, the furniture is bought, but the house isn't built. In `mounted`, you can put the sofa against a real wall.

**Which one should load the data?** Both work. `created` starts a tiny moment earlier. Many people use `mounted` out of habit, and that is fine. If you are asked for the reason, say: "The request takes much longer than the difference between the two hooks."

**What must be in `mounted`:** anything that needs a real element, such as a chart, a map, or putting the cursor into a field.

**One detail:** `mounted` doesn't wait for your request. The page is shown first, without data, and the list appears when the answer comes. That is why you need the loading message.

T: Chart.js needs a `<canvas>`. In `created`, `this.$refs.chart` is undefined. In `mounted` it is the element.

### 90
What makes a component update? How can that cause an endless loop?
> A component is redrawn when a value changes that it shows. If the code that runs after redrawing changes this value again, it is redrawn again, and so on without end. It is like a mirror in front of a mirror. If a value results from another, computed is the right place, because it doesn't change anything.

**In simple words:** you tidy a room every time it changes. But tidying is a change, so you tidy again, and again.

**What Vue does about it:** it stops after a number of rounds and warns "Maximum recursive updates exceeded" in the console.

**The same thing can happen with `watch`:** a watcher on `total` that changes `total`, or two watchers that change each other's values.

**The way out** is nearly always `computed`. If B follows from A, don't write "when A changes, set B". Write "B is this formula of A".

### 414
What does nextTick do? What does keep-alive do?
> You change a value, and on the next line you look at the page, but the page is still old. Vue collects changes and draws them together, a tiny moment later. `nextTick` means "wait for this moment". `keep-alive` is about something else: it keeps a component that you leave instead of destroying it, so that it looks the same when you return.

```vue
<template>
  <button @click="edit">Edit</button>
  <input v-if="open" ref="field">
</template>
<script setup>
import { nextTick, ref } from "vue";
const open = ref(false), field = ref(null);
async function edit() {
  open.value = true;
  await nextTick();                 // now the input exists
  field.value.focus();
}
</script>
```

**In simple words:** the waiter waits until everybody at the table has ordered, and then goes to the kitchen once. `nextTick` means "tell me when the food is there".

**Without `nextTick`** in the example, `field.value` is still null, and you get an error.

**When is `keep-alive` useful?** For tabs or a half-filled form. Its hooks are `onActivated` and `onDeactivated`, because the component isn't mounted again.
