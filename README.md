# Taskly — React Task Board

A small, modern task board built with **React + Vite** as a learning project. It
covers the full CRUD cycle (create, read, update, delete), plus the everyday
React patterns used in real apps: props, state, derived values, effects,
conditional rendering, lists, forms, and persistence.

The interface is deliberately polished: warm editorial colors, a serif display
font, subtle motion, light and dark themes, a progress ring, undo toast, and a
responsive layout that works from a 320px phone up to a wide desktop.

---

## Features

- **Create** a task with a name, notes, category, and priority.
- **Read** tasks in a searchable, filterable board (All / Active / Done).
- **Update** a task by checking it off or editing it in the form.
- **Delete** a task with a one-click **Undo** toast.
- **Search** across the task name, notes, and category.
- **Progress card** that calculates completed percentage and active task count.
- **Light and dark theme**, remembered between visits.
- **localStorage persistence** — tasks and theme survive a page refresh.
- **Empty states** for a new board and for searches with no matches.
- **Accessible details** — labels, native checkboxes, visible focus rings,
  `aria-live` counts, and reduced-motion support.
- **Beginner-friendly code** — small components, descriptive names, short
  comments, and no extra libraries beyond React and Vite.

---

## Quick start

### 1. Check Node.js

Vite 7 needs **Node.js 20.19+ or 22.12+**. Check your version:

```bash
node --version
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`). The page
updates automatically when you save a file.

### Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload. |
| `npm run build` | Create an optimized production build in `dist/`. |
| `npm run preview` | Serve the production build locally for a final check. |

---

## Project map

```text
ReactCrud/
├─ index.html                  HTML shell; loads fonts and /src/main.jsx
├─ package.json                Dependencies and npm scripts
├─ vite.config.js              Tells Vite to use the React plugin
├─ public/
│  └─ favicon.svg              Small orange check-mark icon
└─ src/
   ├─ main.jsx                 Entry point: mounts <App /> into #root
   ├─ App.jsx                  All shared state, CRUD handlers, and layout
   ├─ index.css                Design tokens and every component style
   ├─ components/
   │  ├─ Header.jsx            Brand, date chip, theme toggle
   │  ├─ ProgressCard.jsx      Circular completion ring and short message
   │  ├─ TaskForm.jsx          Add/edit form with local draft state
   │  ├─ TaskBoard.jsx         Search, filter tabs, list, and empty states
   │  ├─ TaskCard.jsx          One task row with checkbox and action buttons
   │  ├─ EmptyState.jsx        Illustration and call-to-action for empty views
   │  └─ Icon.jsx              Reusable inline SVG icons
   ├─ data/
   │  ├─ starterTasks.js       Four sample tasks used on the first visit
   │  └─ taskOptions.js        Categories, priorities, and priority labels
   └─ hooks/
      └─ useLocalStorage.js    useState + localStorage in one small hook
```

If you are new to the project, **start with `src/main.jsx`, then `src/App.jsx`,
then `TaskForm.jsx`, `TaskBoard.jsx`, and `TaskCard.jsx`.** Keep `index.css`
open beside them so you can connect each class name to its styling.

---

## React in five ideas

### 1. A component is a function that returns UI

```jsx
function EmptyState({ mode, onAction }) {
  return <button onClick={onAction}>Add your first task</button>;
}
```

`EmptyState` is a JavaScript function. It receives one object of inputs (called
**props**) and returns JSX, which React turns into real DOM elements.

### 2. Props flow down

`App` renders `<TaskForm />`, `<TaskBoard />`, and `<ProgressCard />`. Data goes
down through props:

```jsx
<TaskBoard tasks={visibleTasks} counts={counts} filter={filter} />
```

Children do not change props directly. They call a **callback prop** such as
`onToggleTask` or `onFilterChange`, and the parent decides what to update.

### 3. State is data that changes over time

`useState` creates a piece of state and a setter:

```jsx
const [filter, setFilter] = useState('all');
```

Calling `setFilter('done')` tells React to render `App` again. The new JSX
reflects the new value. **State changes are what make the screen update** —
never change the DOM by hand.

### 4. Derived values are calculated during render

Completed counts and the visible task list are not separate state. They are
computed from `tasks`, `filter`, and `query` every time `App` renders:

```jsx
const completedCount = tasks.filter((task) => task.completed).length;
const visibleTasks = tasks.filter((task) => {
  // matches filter + search
});
```

Because they are derived, they cannot get out of sync with the real data.

### 5. Effects are for things outside React

`useEffect` runs after a render. Use it for side effects such as saving to
`localStorage` or setting a value on `document.documentElement`. Do **not** use
it just to calculate a value you could compute during render.

`src/hooks/useLocalStorage.js` is the clearest example: it reads storage on the
first render, then writes storage whenever the stored value changes.

---

## How data flows

```text
 User action (submit form, check a box, edit, delete)
                         │
                         ▼
          callback prop passed to a child
                         │
                         ▼
      App event handler calls setTasks(...)
                         │
                         ▼
            React re-renders App
                         │
          ┌──────────────┴──────────────┐
          ▼                             ▼
  derived values recalculated   useLocalStorage saves
  (counts, visibleTasks)        the new task array
          │
          ▼
 TaskBoard, TaskCard, ProgressCard receive new props
          │
          ▼
               UI updates on screen
```

The state is kept in one place. That makes the data easy to follow: **if the
screen is wrong, look at the state that produces it.**

---

## CRUD, step by step

| Operation | What the user does | Handler in `App.jsx` | What changes |
| --- | --- | --- | --- |
| **Create** | Fills in the form and clicks **Add to board** | `handleSaveTask` | Creates a task with a new id and puts it at the top of `tasks`. Filters are reset so the new task is visible. |
| **Read** | Looks at the board, searches, or filters | render logic | `visibleTasks` is calculated, then passed to `TaskBoard` → `TaskCard`. |
| **Update** | Checks the checkbox | `handleToggleTask` | Replaces the matching task with a copy whose `completed` value is flipped. |
| **Update** | Clicks the pencil, changes fields, clicks **Save changes** | `handleSaveTask` | Replaces the matching task with a merged copy. `editingId` is cleared, closing edit mode. |
| **Delete** | Clicks the trash icon | `handleDeleteTask` | Removes the task from `tasks` and saves it in `recentlyDeleted`. The toast offers **Undo**. |
| **Undo delete** | Clicks **Undo** in the toast | `handleUndoDelete` | Re-inserts the saved task at its previous position. |

### Three details worth noticing

1. **We never mutate the task array.** Every update creates a new array with
   `.map()`, `.filter()`, or the spread operator (`[...current]`). React relies
   on new references to notice changes.
2. **The edit form always works on a draft.** Typing in `TaskForm` only changes
   that component's local `draft` state. The real task changes when the form is
   submitted.
3. **Functional updates are used for task changes**:

   ```jsx
   setTasks((current) => current.map(/* ... */));
   ```

   React passes the latest state into the function, which is safer than reading
   a possibly stale `tasks` variable from the surrounding render.

---

## Which component owns which state?

| State | Owner | Why it lives there |
| --- | --- | --- |
| `tasks` | `App` | Shared by the form, board, counts, and progress card. |
| `theme` | `App` | Needed by the header toggle and the page root. |
| `editingId` | `App` | Links the edit action on a card to the form. |
| `filter`, `query` | `App` | Used to calculate `visibleTasks`; creating a task resets them. |
| `recentlyDeleted` | `App` | Needed by both the delete handler and the undo toast. |
| `draft`, `error` | `TaskForm` | Only the form cares while the user is typing. |
| Search input ref | `TaskBoard` | Used only for focusing the input after clearing a search. |

Rule of thumb: **state belongs in the lowest common parent of every component
that needs it.** The board needs filters and tasks, so those live in `App`.
Form typing only affects the form, so it stays in `TaskForm`.

---

## Reading the code in a useful order

1. **`src/main.jsx`** — find the `#root` mount and the `import './index.css'`.
2. **`src/App.jsx`** — read the state declarations, then the derived values,
   then each handler. This is the "brain" of the app.
3. **`src/components/TaskForm.jsx`** — see local state, form events, validation,
   and how editing prefills the form with an effect.
4. **`src/components/TaskBoard.jsx`** — see how lists are rendered with `.map()`
   and how empty states are chosen.
5. **`src/components/TaskCard.jsx`** — see props and callbacks on a single item.
6. **`src/hooks/useLocalStorage.js`** — see a small reusable hook.
7. **`src/index.css`** — start with the tokens in `:root` and
   `[data-theme="dark"]`, then find the class names you saw in the JSX.

Useful browser tools while reading:

- **React Developer Tools** → Components tab: click a component and inspect its
  props and state.
- **React Developer Tools** → Profiler tab: see which components render when an
  action happens.
- The browser **Console** for errors and **Application → Local Storage** to see
  the saved task data.

---

## The everyday React workflow

This is the loop you will repeat for almost every feature:

1. **Start the dev server**

   ```bash
   npm run dev
   ```

   Keep this terminal open while you work.

2. **Make one small change** in a file under `src/`. Save it. Vite's hot module
   reloading updates the browser immediately.

3. **Watch the result**, then check the browser console if something is wrong.
   React error messages usually name the component and line that failed.

4. **Use React DevTools** to confirm the state and props you expect. If the UI
   is wrong, find which prop is wrong first; then work backward to the state
   that creates it.

5. **Test the full path**, not just the happy click: blank title, very long
   notes, refresh after creating, edit while a filter is active, delete then
   undo, and both themes.

6. **Build and check the production version**

   ```bash
   npm run build
   npm run preview
   ```

7. **Deploy the `dist/` folder** to any static host (Netlify, Vercel, Cloudflare
   Pages, GitHub Pages). Build command: `npm run build`; output directory:
   `dist`.

> **StrictMode note:** `src/main.jsx` wraps the app in `<StrictMode>`. In
> development this renders components twice and may run effects an extra time to
> help catch mistakes. That is expected — production builds do not do it.

> **Hot reload note:** component state is usually preserved during an edit. If
> a change does not appear, refresh once. If you edit `index.css` heavily, a
> refresh is also a quick way to reset animations.

---

## Put the project on GitHub

This folder is GitHub-ready: `.gitignore` keeps dependencies and build output
out of the repository. It is not a Git repository yet, so the first step is to
turn it into one.

### Option A — create the repo on GitHub, then push

1. On GitHub, click **New repository**.
2. Name it `taskly-task-board`, choose Public or Private, and leave **Add a
   README**, **.gitignore**, and **license** unchecked. You want an empty
   repository so the first push has no conflicts.
3. Open a terminal in the project folder and run:

   ```powershell
   cd "G:\AI Agents\ReactCrud"
   git init
   git add .
   git commit -m "Initial commit: Taskly React task board"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/taskly-task-board.git
   git push -u origin main
   ```

4. Replace `YOUR-USERNAME` with your GitHub username. The first push will ask
   you to sign in (usually through a browser window from Git Credential
   Manager).

If Git says your identity is not configured, run these once and repeat the
commit:

```powershell
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

If you have already run `npm install`, the generated `package-lock.json` is
included automatically by `git add .`. It is good practice to commit it.

### Option B — use the GitHub CLI

If you have the GitHub CLI installed and are signed in with `gh auth login`,
this creates the repository and pushes the first commit in one step:

```powershell
cd "G:\AI Agents\ReactCrud"
git init
git add .
git commit -m "Initial commit: Taskly React task board"
git branch -M main
gh repo create taskly-task-board --public --source=. --remote=origin --push
```

After the push, open the repository page on GitHub and refresh. You should see
the project files, the README, and the first commit.

---

## Persistence and themes

| localStorage key | Stores |
| --- | --- |
| `taskly.tasks.v1` | The array of task objects. |
| `taskly.theme.v1` | `"light"` or `"dark"`. |

The theme is applied in two places:

- An inline script in `index.html` reads the saved theme **before** React
  renders, preventing a light flash when the page loads in dark mode.
- `App` keeps `data-theme` on `<html>` in sync whenever the toggle is used.

Colors and shadows for both themes are CSS custom properties at the top of
`src/index.css`. Change a token there and every component follows.

### Reset the demo data

Open the browser console on the app page and run:

```js
localStorage.removeItem('taskly.tasks.v1');
location.reload();
```

Or open DevTools → Application → Local Storage and delete the two `taskly.*`
entries. Storage is **per browser and per origin** (including the port), and it
never leaves the user's device.

---

## Try it: beginner exercises

Start with one exercise at a time. After each one, test a refresh to make sure
the new data still saves.

1. **Add a due date.** Add a `dueDate` field to the form and each task, show it
   on the card, and sort tasks with the nearest date first. This practices
   controlled inputs, object updates, and derived sorting.
2. **Add priority filters.** Extend the filter tabs with Low / Medium / High.
   Decide whether the status filter and priority filter should combine.
3. **Add a "Clear completed" button.** Show it only when at least one completed
   task exists. Filter out completed tasks, then offer undo if you want a
   challenge.
4. **Add a confirmation dialog before delete.** Replace the immediate delete +
   undo flow with a small modal. This practices conditional rendering and
   focus management.
5. **Add a `/` keyboard shortcut.** Pressing `/` should focus the search input,
   except while the user is typing in a form field. This practices `useEffect`
   with event listeners and cleanup functions.
6. **Persist a sort order.** Add a "Newest / Oldest" selector. Think about
   whether sort order belongs in state or can be derived.
7. **Write tests.** Add Vitest and React Testing Library, then test that
   submitting the form adds a task, that toggling flips `completed`, and that
   deleting + undo restores the task.
8. **Move to a backend.** Replace `useLocalStorage` with `fetch` calls to an
   API and add loading and error states. The rest of the UI should barely need
   to change — that is the benefit of keeping data flow in `App`.

---

## Design and accessibility notes

- The markup uses real sections, headings, lists, labels, fieldsets, and native
  radio and checkbox inputs. Keyboard users can reach every control.
- Focus rings use a strong accent for visible contrast. Inputs add their own
  soft ring when focused.
- Counts that change after filtering are announced with `aria-live="polite"`.
- Icons are decorative and hidden from screen readers; buttons carry text or
  `aria-label` descriptions.
- Deleting a task can be undone immediately, and the toast stays until it is
  dismissed, undone, or replaced by another deletion.
- Motion is intentionally short and is disabled for people who set
  `prefers-reduced-motion` in their operating system.
- The layout switches to one column below 900px and rearranges card actions on
  small phones. Form fields switch to 16px text on smaller screens so mobile
  browsers do not zoom in when an input gets focus.

The project intentionally uses **no UI, icon, or state-management library** so
that each concept stays visible in the code.

---

## Common fixes

- **`npm install` complains about the Node version** — upgrade to Node 20.19+
  or 22.12+.
- **The app is blank** — open the browser console and read the first error; then
  check that you are running `npm run dev` from the project root.
- **Tasks disappear after changing the local URL/port** — localStorage is tied
  to the origin. Open the app through the URL Vite prints.
- **The page looks like plain system fonts** — the display and body fonts are
  loaded from Google Fonts. If you are offline, the app falls back to Georgia
  and the system sans-serif stack; everything still works.
- **The old demo tasks keep coming back after you delete them** — delete the
  `taskly.tasks.v1` key in devtools as shown above and refresh.

---

## What you have practised

After reading and customising this project, you should be able to explain:

- how a Vite React app starts, runs, and builds;
- the difference between props and state;
- why derived values should be calculated during render;
- how a parent updates shared data through callback props;
- how to update arrays and objects immutably;
- how controlled forms and validation work;
- when to use `useEffect` and how cleanup works;
- how to persist state with a custom hook;
- how CSS variables, themes, and responsive layouts fit into a real app.

That is a solid foundation for any React app — from a todo list to a much
larger product.
