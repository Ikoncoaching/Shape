# Shape

A calisthenics workout app for your phone. No equipment beyond a floor, a wall
and a sturdy chair.

- **Three levels**: Beginner, Medium and Advanced.
- **A full-body system**: every level has four workouts done in rotation
  (Push, Legs, Back & Core, Full Body), so each cycle trains everything.
- **Two timers**: one for the whole workout and one for the exercise you are on,
  plus hands-free countdowns for holds and rests. Pause, skip an exercise,
  repeat it, or go back to the previous one at any time, and go again from the finish
  screen on the whole workout or a single exercise. A started workout can be
  cancelled (nothing is saved) or finished early (what you did is saved).
- **Tracking**: a checklist of what you have done during the workout, and a
  calendar of the days you trained.
- **Training report**: every day you trained over the last 7 or 30 days or all
  time, what you did on each day, and the detail of every exercise (planned,
  done, time spent, and its history).
- **Pictures and animations**: every one of the 54 exercises has a picture and a
  "Watch how" view with a looping animation and coaching points.
- **Spotify**: a Music button opens your playlist in the Spotify app, which keeps
  playing while you train.
- **Works offline** once it has been opened, and installs to the Home Screen.

It is a plain web app: no build step, no server, no accounts. Everything it
remembers is stored on the phone.

## Put it on your iPhone

The app needs to be hosted at an `https://` address once. GitHub Pages does this
for free straight from this repository:

1. On GitHub, open **Settings → Pages** for this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**, pick the
   branch that holds these files and the **/ (root)** folder, then **Save**.
3. After a minute the page shows the address, something like
   `https://<owner>.github.io/<repo>/`.

Then on the iPhone:

1. Open that address in **Safari**.
2. Tap the **Share** button, then **Add to Home Screen**.
3. Open Shape from its icon. It runs full screen and works without a connection.

(GitHub Pages on a private repository needs a paid GitHub plan. Any static host
works just as well: Netlify, Vercel and Cloudflare Pages can all serve this
folder as-is with no build command.)

## Music

In Spotify, open a playlist, tap the three dots, then **Share → Copy link**. In
Shape go to **Settings → Music** and paste it. The Music button (top of the home
screen, the workout preview and the workout itself) then opens that playlist in
the Spotify app. Start it, switch back to Shape, and it keeps playing. The
timers keep running while you are away.

## Run it on a computer

Any static file server works:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## How it is put together

```
index.html            page shell
css/                  app.css (design), figure.css (the animated figures)
js/app.js             routing and the single click handler
js/session.js         the workout state machine and timers
js/store.js           saved data (localStorage) and stats
js/coach.js           every encouraging message
js/device.js          Spotify hand-off, screen wake lock, sound
js/figure.js          the 2D skeleton: IK solver, SVG drawing, animation
js/data/              exercises (poses + coaching text) and the programmes
js/views/             one file per screen
sw.js                 offline cache
dev/poses.html        contact sheet of every keyframe, for checking poses
```

### Changing the workouts

`js/data/programs.js` holds all twelve workouts as compact tables. Each line is
`[exercise, sets, target, rest seconds]`, where the target is a rep count (`10`),
a time (`'30s'`), or either per side (`'8/side'`, `'20s/side'`).

### Adding an exercise

Add an entry to the matching file in `js/data/` (`push.js`, `legs.js`, …). The
picture and the animation both come from the `anim` keyframes: you say where the
hips, hands and feet are, and the elbows and knees are worked out for you. The
format is described at the top of `js/figure.js`. Open `dev/poses.html?cat=push`
to see every keyframe side by side while you adjust it.

After adding or removing files, bump `VERSION` in `sw.js` so phones pick up the
change.

## Your data

History and settings live in the browser storage of the phone. **Settings →
Export backup** saves them to a file, and **Import backup** restores them, which
is how you move to a new phone.
