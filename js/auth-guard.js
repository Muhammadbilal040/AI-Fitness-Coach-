/* auth-guard.js — include this (type="module") BEFORE common.js on every
   protected page. It waits for Firebase to confirm the real session
   before common.js / the page script run, so AFC.requireAuth() (100%
   unchanged) always sees accurate, verified login state on first read.
   No other file on this page needs to change. */

import { syncSession } from "./auth-session.js";

await syncSession();
