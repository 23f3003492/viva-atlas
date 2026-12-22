# Connect Vue to Flask | One request, all the way there and back. | JavaScript and Vue
@lesson
**You have both halves now. This chapter joins them.**

**Put the repeated work in one small file.** Every call needs the address, the token and error handling:

```javascript
// api.js
const BASE = "http://127.0.0.1:5000/api";

export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = localStorage.getItem("token");
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  const response = await fetch(BASE + path, {
    method, headers, body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.msg || `Error ${response.status}`);
  return data;
}
```

**Then every page looks the same:** loading, error, data.

```vue
<template>
  <p v-if="loading">Loading...</p>
  <p v-else-if="error" class="text-danger">{{ error }}</p>
  <ul v-else>
    <li v-for="item in items" :key="item.id">{{ item.name }}</li>
  </ul>
</template>

<script>
import { api } from "../api";

export default {
  data() { return { items: [], loading: true, error: "" }; },
  async mounted() {
    try {
      this.items = await api("/items");
    } catch (error) {
      this.error = error.message;
    } finally {
      this.loading = false;
    }
  },
};
</script>
```

**The first error everyone meets is CORS.** Vue runs on port 5173 and Flask on 5000, so the browser treats them as two different sites and blocks the answer until Flask says it is allowed.
@end

## One full request
### 178
Trace a click from a Vue component to Flask and back. ~demo
> This is the whole app in one movement. The method switches on "loading" and sends the request. Flask checks and answers. Then the method decides by the status: if all is well, it changes the data, and otherwise it shows the message. At the end, loading is switched off in every case. The page itself is never touched, because it follows the data.

```drawing
click-to-database
```

**Open four windows before you start:** the component, the route, the browser with the Network tab, and the Flask terminal. Then follow one click through all four. This makes a much stronger impression than telling it.

**What to say at each stop:**

1. **Component:** "The click calls `book`. I set `busy` to true, so the button is disabled."
2. **Network tab:** "Here is the request: the method, the token and the body."
3. **Terminal:** "Flask received it and answered 201."
4. **Route:** "This function checked the rules and saved the row."
5. **Component again:** "I put the message into data, and the page shows it."

**Then show a failure.** Book the same item again. The status is 409, and the message on the page comes from the API. That proves that both halves work together.

```vue
<template>
  <button :disabled="busy" @click="book">Book</button>
  <p>{{ message }}</p>
</template>

<script>
import { api } from "../api";

export default {
  props: { itemId: { type: Number, required: true } },
  emits: ["booked"],
  data() { return { busy: false, message: "" }; },
  methods: {
    async book() {
      this.busy = true;
      try {
        await api(`/items/${this.itemId}/book`, { method: "POST" });
        this.message = "Booked";
        this.$emit("booked");
      } catch (error) {
        this.message = error.message;
      } finally {
        this.busy = false;
      }
    },
  },
};
</script>
```
Show it with the Network tab open: the method, the token header, the status and the response.

## CORS
### 177 77
What is CORS? What is a preflight request?
> The browser is suspicious: a page from one address shouldn't be able to read data from another one unnoticed. Different ports already count as different addresses. So Flask must say "this page may read my answers", with CORS headers. For requests with a token or JSON, the browser asks beforehand with an OPTIONS request: that is the preflight.

```drawing
preflight
```

**In simple words:** the browser is a careful assistant. A page asks for data from another house. The assistant calls that house first: "Is this visitor allowed to know?" Only if the house says yes does the page get the answer.

**What you see without it:** a red message in the console, "blocked by CORS policy". The request may even have reached Flask, and the terminal shows it. But the browser doesn't hand the answer to your code.

**"What if CORS isn't enabled?"** With Vue on 5173 and Flask on 5000, every API call fails in the browser. If Flask serves the frontend itself from the same address, you don't need CORS at all.

**`CORS(app)` without settings allows every website.** That is practical while developing. In production you name your own frontend.

**Be careful with false alarms:** when Flask crashes with a 500, or isn't running, the browser sometimes also reports a CORS error. Look at the Flask terminal first.

```python
from flask_cors import CORS

CORS(app, resources={r"/api/*": {"origins": "http://localhost:5173"}})
```
| Header from the server | Meaning |
|---|---|
| `Access-Control-Allow-Origin` | Which site may read the answer |
| `Access-Control-Allow-Methods` | Which methods |
| `Access-Control-Allow-Headers` | Which headers, such as `Authorization` |
W: `localhost` and `127.0.0.1` count as different origins.
F: Why does the same request work in Postman? (CORS is enforced by browsers only.) | Does CORS protect your API? (No. It protects users in browsers. Login checks protect the API.)

### 130
What is an opaque response?
> If you get a CORS error, you will find the tip to write mode: "no-cors". The error goes away, but the answer is sealed: you can't see the status or the content. That is an opaque response. So you have only silenced the warning. The solution belongs on the server, which has to allow your address.

**In simple words:** you get a sealed envelope. You know that something arrived, but you may not open it.

**Why does it exist?** Sometimes a page only needs to send something or load a file, and doesn't need to read the answer. For that, the browser allows it without permission.

**How you meet it:** you have a CORS error, you search for it, and someone suggests `mode: "no-cors"`. The red message disappears, but your data doesn't come. `response.ok` is false and `response.status` is 0.

**The right answer in the viva:** "I would not use no-cors for my API. I would allow my frontend's address in Flask."

## Data kept in the browser
### 102 316
What is the difference between localStorage and sessionStorage?
> Both are small stores in the browser that survive a refresh. The difference is how long they last. `localStorage` stays until somebody deletes it, and all tabs see it. `sessionStorage` belongs to a single tab and disappears with it. So a language setting fits the first, and a half-filled form the second.

**In simple words:** localStorage is a notebook that you keep. sessionStorage is a sticky note on this one browser tab.

**A quick experiment to show:** save a value in both, and open a second tab with the same address. The first is there and the second isn't. Close the tab and open it again: the sessionStorage value is gone.

**What they have in common:** about 5 MB, only text, readable by every script on the page, and never sent to the server by themselves.

**What belongs there?** A theme, the last search word, or a token if you accept the risk. Not passwords, and nothing that the server should trust. The user can change every value in the dev tools.

```javascript
localStorage.setItem("user", JSON.stringify({ name: "Asha" }));
const user = JSON.parse(localStorage.getItem("user"));
localStorage.removeItem("user");
```
They store only text, so objects need `JSON.stringify` and `JSON.parse`.

### 318
Compare cookies, localStorage and sessionStorage.
> All three store text in the browser. The big difference is who gets to see it. A cookie travels to the server with every request, by itself. The two others stay where they are until your code reads them. And a cookie can be hidden from JavaScript (HttpOnly), which the others can't.

```drawing
browser-storage
```

**In simple words:** a cookie is a stamp on your hand, which you show at every entrance without thinking about it. The two storages are your own pocket. Nobody sees what is in it until you take it out.

**"Why not use a cookie for the token?"** A fair answer weighs both sides. An HttpOnly cookie is safer against harmful scripts, because JavaScript can't read it. But it is sent automatically, so you need protection against CSRF, and it is harder to set up when the frontend and the API have different addresses. For this project you chose storage and avoided `v-html`.

**What is a session cookie?** A cookie without an expiry date. It ends when the browser is closed. Don't mix it up with sessionStorage, which belongs to one tab.

| | Cookie | localStorage | sessionStorage |
|---|---|---|---|
| Size | About 4 KB | About 5 MB | About 5 MB |
| Sent automatically | Yes | No | No |
| Ends | At its expiry date | When deleted | When the tab closes |
| Hidden from scripts | With `HttpOnly` | No | No |

A hard reload clears cached files, not storage.

### 317
What does your app keep after a refresh, and what does logout clear? ~demo
> A refresh is a new beginning: all variables are empty again. What remains is what was stored outside of JavaScript, such as the token in `localStorage`. With it, the app can fetch everything else again. Logging out deletes this token, and so the next refresh is really a beginning.

**In simple words:** a refresh is like waking up without memory. You only know what you wrote down.

**The three places and what they survive:**

| Kept in | Refresh | Closed browser | Other computer |
|---|---|---|---|
| Component or store | No | No | No |
| localStorage | Yes | Yes | No |
| Database | Yes | Yes | Yes |

**"What happens to localStorage when you log out?"** Only what your code does. The browser doesn't know what a logout is. If you remove only the token and leave the role, the next user might see the wrong menu for a moment. `localStorage.clear()` removes everything for your site, including a saved theme.

```javascript
function logout(router) {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  router.push("/login");
}
```
Show it: F12 → Application → Local Storage. Refresh, then log out, and watch the values.
