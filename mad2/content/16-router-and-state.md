# Router and shared state | Many pages, and data that all of them can use. | JavaScript and Vue
@lesson
**An SPA has only one HTML page, so who changes the "pages"?** Vue Router does. It watches the URL and shows the matching component.

```javascript
import { createRouter, createWebHistory } from "vue-router";
import Items from "../views/Items.vue";
import ItemDetail from "../views/ItemDetail.vue";
import Login from "../views/Login.vue";

const routes = [
  { path: "/", component: Items },
  { path: "/items/:id", component: ItemDetail },
  { path: "/login", component: Login },
];

export default createRouter({ history: createWebHistory(), routes });
```

`App.vue` holds the layout. `<router-view>` is the hole where the current page appears:

```html
<nav>
  <router-link to="/">Items</router-link>
  <router-link to="/login">Log in</router-link>
</nav>
<router-view></router-view>
```

**Shared state** is data that many components need, such as the logged-in user. Passing it through every level as props becomes tiring. A **store** keeps it in one place, and any component can read it.

**Don't put everything in a store.** The text in one search box belongs to that component.
@end

## Routing
### 93 95
How does Vue Router work? How do you pass an ID and change the page from code?
> There is only one HTML page, but the user wants addresses, the Back button and bookmarks. The router plays this for them: it looks at the address and puts the matching component at the place marked with `router-view`. A part of the path can be a variable, such as :id, and the component reads it.

```drawing
router
```

**In simple words:** the router is a TV remote. The address is the channel number, `<router-view>` is the screen, and each component is a programme.

**The pieces to point to in your code:**

1. `router/index.js`: the list of paths and components
2. `main.js`: `app.use(router)`
3. `App.vue`: `<router-view>`, where the page appears
4. The navbar: `<router-link to="/items">`

**"Why not a normal `<a>` tag?"** An `<a href="/items">` makes the browser load the whole site again. Everything in memory is lost, and it is slower. `<router-link>` creates an `<a>` too, but catches the click and only swaps the component.

**A trap:** going from `/items/1` to `/items/2` uses the same component again, so `mounted` doesn't run a second time. Watch `$route.params.id`, or put `:key="$route.fullPath"` on the `<router-view>`.

```vue
<template>
  <p>Item number {{ $route.params.id }}</p>
  <button @click="goHome">Back</button>
</template>

<script>
export default {
  methods: {
    goHome() { this.$router.push("/"); },
  },
};
</script>
```
| | Meaning |
|---|---|
| `$route` | The current page: params, query, path |
| `$router` | The tool that changes the page: `push`, `replace`, `back` |
W: Going from `/items/1` to `/items/2` reuses the same component, so `mounted` doesn't run again. Watch `$route.params.id` to load the new item.

### 96
What are nested routes?
> Many pages share a part, such as the side menu of the admin area. If each page contained it, it would be rebuilt at every change. With nested routes, the outer component stays and has its own opening, in which only the inner part changes. It is a frame with changing pictures.

```drawing
nested-routes
```

**In simple words:** a shopping centre with a fixed entrance hall. You walk from shop to shop, and the hall stays the same.

**Without nested routes** you would put the side menu into every admin page. If a link changes, you change it ten times.

**The mistake that everybody makes once:** the parent component has no `<router-view>`. The address changes, but nothing new appears, because the child has no place to go.

**A small detail:** child paths are written without a slash, `users` and not `/users`. With a slash it would become a path from the root.

```javascript
const adminRoute = {
  path: "/admin",
  component: AdminLayout,              // has its own <router-view>
  children: [
    { path: "", component: AdminHome },        // /admin
    { path: "users", component: AdminUsers },  // /admin/users
  ],
};
```
W: A child path has no slash at the start. `/users` would mean the main path.

### 94
What is the difference between hash mode and history mode?
> The question is what happens at a refresh. With a #, the browser keeps the part behind it to itself and always asks for the same page, so it works everywhere. Without a #, the address looks nicer, but at a refresh the server is asked for /items, which it doesn't know. It must then answer with `index.html`, and the router does the rest.

```drawing
hash-history
```

**In simple words:** the part after the `#` is a private note to yourself. The postman, which is the browser sending the request, never shows it to the server.

**Why it matters in this project:** if Vue runs with Vite, the dev server already handles both modes. The problem with history mode appears when Flask serves the built files.

**Which one did you use?** Look at your address bar. If you see `#`, it is hash mode. A good reason: "It needs no server rule, so a refresh always works, even in the viva." For history mode: "The addresses are cleaner, and my server returns index.html for unknown paths."

| | Hash | History |
|---|---|---|
| URL | `/#/items/5` | `/items/5` |
| Created by | `createWebHashHistory()` | `createWebHistory()` |
| Refresh | Works | Needs a server rule |
F: You refresh `/items/5` and see 404. Why? (Flask or the web server looks for that path. Return `index.html` for unknown paths.)

### 97
What is a navigation guard? Is it enough for security?
> Before the router changes the page, it can ask a question: "May this user go there?" That is a guard. It is good for guiding people, such as sending visitors to the login. But it runs in the user's browser, and whoever owns the browser can remove it. The real door is in the API.

```drawing
real-wall
```

**In simple words:** a guard at the door of each room looks at your badge before you enter. But the guard works in your own house, and you could tell them to go home. That is why the real safe is on the server.

**How to read the code:** `to` is the page the user wants. If the function returns nothing, they may go. If it returns a path, they are sent there instead.

**"How do you stop someone from opening the dashboard without login?"** Give both layers: "The router guard sends them to login. And even if they get past it, the API answers 401, so no data appears."

**`meta` is just a label** that you put on a route yourself. Vue doesn't know what `needsLogin` means. Your guard reads it.

```javascript
router.beforeEach((to) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  if (to.meta.needsLogin && !token) return "/login";
  if (to.meta.role && to.meta.role !== role) return "/";
});
// route: { path: "/admin", component: Admin, meta: { needsLogin: true, role: "admin" } }
```

### 382
Why use router-link instead of a normal link?
> A normal link tells the browser: throw everything away and load this address. Your app would start from zero, and its memory would be empty. `router-link` stops the browser from doing that and only swaps the component. For the user, it still behaves like a link.

**In simple words:** with a normal link, you leave the building and come in through another door. With `router-link`, you just walk into the next room.

**Prove it in ten seconds:** open the Network tab. Click a `<router-link>`: only the API request appears. Click an `<a href="/items">`: the document, the scripts and the styles are loaded again.

**An extra that you get for free:** the link to the current page receives the class `router-link-active`. One CSS rule is enough to highlight the active menu entry.

**When is `<a>` right?** For other websites and for files to download, because these aren't Vue pages.

F: How do you change the page from code? (With `this.$router.push("/items")`, for example after a successful login.)

### 415
What is an SPA? What are its advantages and disadvantages?
> An SPA is one page that pretends to be many. After the first visit, only data travels, and that makes it fast. But the first visit has to bring the whole program, and until it has started, the page is empty. A search engine that doesn't run JavaScript sees nothing.

```drawing
spa-mpa
```

| | SPA (Vue) | Several pages (Jinja) |
|---|---|---|
| First load | Larger | Small |
| Changing pages | Fast, no reload | New page each time |
| HTML is made | In the browser | On the server |
| Search engines | Harder | Easy |

**In simple words:** a theatre in which only the scenery changes, against one in which you go to another hall for each scene.

**Reloading `/items/5` gives 404. Why?** The server doesn't know this address. Only Vue Router does. The server must return `index.html` for all these addresses, or you use the hash mode with `#`.

**Is your MAD2 project one?** With Vue Router and an API, yes. If Flask sends a page for each address and Vue only improves parts of it, no.

## Shared state
### 98 100 62
When do you need a shared store instead of component data?
> The name of the user stands in the navbar, on the profile and in the bookings. If each component keeps its own copy, they will differ after a change. A store keeps the value once, and all of them look at it. For data that only one component needs, that would be unnecessary effort.

```drawing
store
```

**In simple words:** a family has a calendar on the kitchen wall, because everybody needs it. Your own diary stays in your room.

**The sign that you need one:** you pass the same prop through three components, and the ones in the middle don't use it. This is called prop drilling.

**What a store doesn't do:** it doesn't survive a refresh. It lives in memory. If the login should stay, save the token in localStorage too, and fill the store again when the app starts.

**If you didn't use a store,** give the reason: "Only the navbar needed the user's name. I read it from localStorage. With more shared data, I would add Pinia."

| | Component `data` | Store |
|---|---|---|
| Who can use it | That component, and children by props | Any component |
| Lives until | The component is removed | The page is refreshed |
| Example | Search text | Logged-in user |
W: A store is only in memory, so a refresh clears it. Save the token in localStorage and load it again at the start.

### 99 101
What are Vuex and Pinia? How are they different?
> Both are a common memory for all components. The difference is how strict they are. Vuex wants every change to go through a mutation, so that you can follow it, and that means a lot of writing. Pinia is its successor and leaves this out: an action changes the value directly. Tools can still show you the changes.

**In simple words:** both are the shared calendar on the wall. With Vuex, you must fill in a form to change it, which is a mutation. With Pinia, you just write on it.

**The four words of Vuex,** which examiners ask for:

- **State:** the data
- **Getters:** values calculated from it, like `computed`
- **Mutations:** the only place that may change the state, and always immediately
- **Actions:** may wait for the API, and then call a mutation

**What changed in Pinia:** no mutations, less code, better support for TypeScript, and each store is its own small file. It is the official recommendation for Vue 3.

**Is Vuex wrong?** No. It still works and is maintained. New projects just start with Pinia.

```javascript
import { defineStore } from "pinia";

export const useUserStore = defineStore("user", {
  state: () => ({ name: "", role: "" }),
  getters: {
    isAdmin: state => state.role === "admin",
  },
  actions: {
    async load() {
      const response = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (response.ok) Object.assign(this, await response.json());
    },
  },
});
```
| | Vuex | Pinia |
|---|---|---|
| Change the state | `commit("setUser", u)` | `this.name = u.name` in an action |
| Async work | `dispatch("load")` | `store.load()` |
| Structure | One store with modules | Several small stores |

Vuex flow: component → **dispatch** action → **commit** mutation → state → component.
F: You didn't use either. Is that wrong? (No. Say that props and localStorage were enough for your app, and when you would add a store.)
