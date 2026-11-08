# Assignment 7 - React Multi-Page Application

## File Organization
The project is built using Vite and structured into several folders under `src`:
- `api/`: Contains vanilla JS files for Fetch logic (`productsApi.js`, `authApi.js`).
- `components/`: Shared UI parts like `NavBar`, `Layout`, `ProductCard`, and `ProtectedRoute`.
- `context/`: `AuthContext.jsx` for global user state.
- `hooks/`: Reusable custom hooks (`useFetch`, `useLocalStorage`).
- `pages/`: Route-level components (`Home`, `ProductList`, `ProductDetail`, `Cart`, `Login`, `NotFound`).
- `store/`: Zustand setup for the cart (`cartStore.js`).

## Reasoning Questions

**1. State choices.** 
- Signed-in user: Placed in Context because it is global data that doesn't change frequently.
- Cart: Placed in a Zustand store because it updates often and many components only need to read specific parts of it.
- Filter values: Placed in the URL (query strings) so users can bookmark or share the exact filtered page.
- Product list: Local state (via custom hook) in `ProductList.jsx` because no other page needs this exact data array.
- Theme: Placed in `useLocalStorage` custom hook inside NavBar/Layout to persist the user's choice across reloads.

**2. Context versus store.** 
The signed-in user is in Context because login/logout happens rarely, so re-rendering all context consumers isn't a performance issue. The cart is in a Zustand store because items are added/removed often. If the cart was in Context, every component using the cart context would re-render on every tiny cart change, making the app much less efficient.

**3. Custom hooks.** 
`useFetch` shares the fetching logic lifecycle between `ProductList` and `ProductDetail` (managing loading, error, and data states + abort controller cleanup). It deliberately does *not* share the actual data. If two components call `useFetch`, they make two separate network requests.

**4. Route parameters.** 
The `id` read from `useParams()` in the URL is a string type. This matters when I do things like `Number(id) + 1` for the "Next Product" link, because adding 1 to a string "3" would result in "31" instead of 4 if I didn't cast it to a number first.

**5. Protected routes.** 
My `ProtectedRoute` is not real security because all the frontend code (including protected pages) is already downloaded to the user's browser, and they can easily modify the JS to bypass the check. To make it truly secure, a backend API must verify a real authentication token (like JWT) before sending sensitive cart or user data.

**6. Deep links.** 
If deployed on a plain static file server, reloading `/products/3` would return a 404 error because there is no actual `products/3/index.html` file on the server. It works on the Vite development server because Vite intercepts 404 errors and serves the root `index.html`, allowing React Router to take over the URL on the client side.

## Notes on Self-Study Items
- Updating query params: I learned to use `new URLSearchParams(searchParams)` to clone the existing parameters. Then I can `.set()` or `.delete()` just one parameter without wiping out the others, and finally call `setSearchParams` with the new object.
- Initializing localStorage for store: I wrote a `loadInitialCart` function in my Zustand file. It uses a `try-catch` block to handle cases where the data is corrupted (invalid JSON). If it fails, it safely returns an empty array.
- Theme: I used my `useLocalStorage` hook to keep a string ('light' or 'dark'). In my `Layout` component, I used a `useEffect` to attach a class (`light-theme` or `dark-theme`) directly to `document.body` so CSS can easily change colors.

## Challenges Faced
- Managing the cart syncing to localStorage from *outside* React was new to me, but I found the `store.subscribe()` method in Zustand documentation to handle it cleanly without using `useEffect`.
- Building the `useFetch` hook with `useReducer` was slightly tricky to get the abort controller right when unmounting, but using the `fetchReducer` made the loading/error states much more predictable.