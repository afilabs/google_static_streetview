# Google Street View Static API Demo

Embed a static (non-interactive) Street View panorama or thumbnail into your web page with a simple URL.

Search an address, drop a marker, and see the Street View picture of that spot in a card above
the marker. There is **no Street View JavaScript** involved: the picture is a plain `<img>` tag
whose `src` is a **Street View Static API** URL.

![Demo: map with the Location search card, a red marker and the Street View card above it](docs/screenshot.jpg)

```html
<img
  src="https://maps.googleapis.com/maps/api/streetview?size=640x300&location=49.2745,-123.1255&key=YOUR_API_KEY"
  width="640"
  height="300"
  alt="Street View of 499 Beach Ave, Vancouver"
/>
```

That one line is the whole idea. Everything else in this repo is a small React app around it.

---

## 1. What it does

- **Search** an address or place name in the **Location** box (Places API (New) autocomplete, biased to the map area).
- **Marker**: the map zooms to the place and drops a red pin.
- **Street View card** above the marker shows the 640×300 Street View image of that spot.
- **No imagery?** The card says so (remote areas, countries without Street View) instead of showing a grey image.
- Close the card with **×**, **Escape** or a click on the map; click the marker to open it again.

Try `499 Beach Ave, Vancouver` first; the map starts in downtown Vancouver.

---

## 2. How it works

```
User types an address
    ↓
<gmp-place-autocomplete>  (Places API New)  →  place ID + text
    ↓
place.fetchFields(['formattedAddress', 'location'])  →  lat/lng
    ↓
Street View metadata endpoint (free)  →  status OK / ZERO_RESULTS
    ↓
Street View Static API URL  →  <img src="https://maps.googleapis.com/maps/api/streetview?...">
```

The key rule: **a Street View image is just a URL.** Build the URL with the location and the
camera parameters you want, put it in an `<img>` tag, and Google returns a JPEG. No script,
no SDK, no library. The metadata call before it is optional; it only tells you whether
imagery exists so you can show a message instead of a broken picture.

---

## 3. The Street View Static API URL

```
https://maps.googleapis.com/maps/api/streetview?size=640x300&location=49.2745,-123.1255&key=YOUR_API_KEY
```

| Parameter           | Required | Description                                                                                  |
| ------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `size`              | yes      | `WIDTHxHEIGHT` in pixels, max `640x640`. The demo uses `640x300`; `240x150` is a thumbnail.  |
| `location`          | yes\*    | `lat,lng` or a text address. Google uses the nearest panorama within `radius`.               |
| `pano`              | yes\*    | A panorama ID instead of `location`, when you want one exact panorama.                       |
| `heading`           | no       | Camera direction `0`–`360` (`0` = north, `90` = east). Default: face the location.           |
| `pitch`             | no       | Camera tilt `-90` (down) to `90` (up). Default `0`.                                          |
| `fov`               | no       | Field of view `10`–`120` degrees. Default `90`. Smaller = zoomed in.                          |
| `radius`            | no       | Search radius around `location` in metres. Default `50`.                                     |
| `source`            | no       | `default` or `outdoor`. `outdoor` skips panoramas taken inside businesses.                   |
| `return_error_code` | no       | `true` → HTTP 404 when there is no imagery, instead of a grey placeholder image.             |
| `key`               | yes      | Your API key.                                                                                |
| `signature`         | no       | Digital signature of the URL. Optional, recommended by Google for production.                |

\* Use either `location` or `pano`.

### Metadata endpoint (free)

Same parameters, different path. Tells you whether imagery exists before you request the image:

```
https://maps.googleapis.com/maps/api/streetview/metadata?location=49.2745,-123.1255&key=YOUR_API_KEY
```

```json
{
  "status": "OK",
  "date": "2024-08",
  "pano_id": "hY4BEdAmA-ufJ8Tq6P93XQ",
  "location": { "lat": 49.274491, "lng": -123.125518 },
  "copyright": "© 2026 Google"
}
```

- `status`: `OK` or `ZERO_RESULTS` (no imagery). `REQUEST_DENIED` means the key or the API setup is wrong.
- `date`: capture month, e.g. `2024-08`.
- `pano_id`: pass it as `pano=` to always get this exact panorama.
- `location`: where the photo was really taken (can be a few metres away).

---

## 4. Tech stack

- **React 19 + Vite 8**, plain JavaScript (no TypeScript), like the other demos in this series
- **@vis.gl/react-google-maps**: React wrapper for the Maps JavaScript API (map + Advanced Marker)
- **Places API (New)**: `<gmp-place-autocomplete>` web component for the search box
- **Street View Static API**: the image and the metadata endpoint, called with plain URLs

---

## 5. Project structure

```
google-static-streetview/
├── src/
│   ├── main.jsx                      # Loads the Maps JavaScript API (APIProvider), renders App
│   ├── App.jsx                       # Everything except the search box: map, marker, Street View card
│   ├── App.css                       # Search card and Street View card styles
│   ├── PlaceSearch.jsx               # Search box: <gmp-place-autocomplete> → place object
│   ├── PlaceSearch.css               # Search box border
│   ├── analytics.js                  # trackEvent(): custom events to Google Analytics (section 12)
│   └── index.css                     # Base styles
├── .env.example                      # Copy to .env and add your key
├── docs/screenshot.jpg
└── README.md
```

Everything except the search box lives in `App.jsx`, so you can read the whole flow in one file,
top to bottom: the constants, then the two Street View functions (`streetViewImageUrl()` builds
the image URL, `fetchStreetViewMetadata()` asks whether imagery exists), then the `StreetViewCard`
component (how the URL becomes an image), and last `App` (the selected place, the map and the
marker). `PlaceSearch.jsx` is the Google Places search box, kept in its own file. The selected
place is passed around as a plain object: `{ id, address, location: { lat, lng } }`.

---

## 6. Requirements

- **Node.js 20.19+** (Node 22 is fine) and npm.
- A **Google Cloud project** with billing enabled and these APIs turned on:
  **Maps JavaScript API**, **Places API (New)**, **Street View Static API**.
- A **Google Maps API key** from that project (see next section).

---

## 7. Google Cloud setup

1. **Project + billing**: in the [Cloud Console](https://console.cloud.google.com/) create or
   pick a project, then enable billing under **Billing**. Maps Platform needs a billing account
   even for free-tier usage; without it the map shows a "For development purposes only"
   watermark and Street View requests are refused.

2. **Enable the APIs**: **Google Maps Platform → APIs & Services**, search each one, click **Enable**.

   | API                        | Used for                               | If it is missing                                                                                   |
   | -------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------- |
   | **Maps JavaScript API**    | The map and the marker                 | Grey map, "This page can't load Google Maps correctly", console error `ApiNotActivatedMapError`     |
   | **Places API (New)**       | Autocomplete search box, place details | No suggestions; console shows `403 PERMISSION_DENIED` from `places.googleapis.com`                  |
   | **Street View Static API** | The image and the metadata endpoint    | Card says "The Street View image could not be loaded."; metadata returns `REQUEST_DENIED`           |

   Enable **Places API (New)**, not the legacy **Places API**. The autocomplete component only
   works with the new one.

3. **Create the key**: **Google Maps Platform → Keys & Credentials → Create credentials → API key**.

4. **Restrict the key** (it is visible in the browser, so lock it down):
   - **Application restrictions → Websites**: add `http://localhost:5173/*` and your production domain.
   - **API restrictions → Restrict key**: tick exactly the three APIs above.

   Restriction changes take a few minutes. A console error `RefererNotAllowedMapError` means the
   current page URL is not in the website list.

5. **Optional, Map ID**: Advanced Markers need one. The demo ships with `DEMO_MAP_ID`, which
   Google provides for development. For production create one under
   **Google Maps Platform → Map Management** (map type **JavaScript**) and put it in `VITE_GOOGLE_MAP_ID`.

---

## 8. Setup and run

```bash
npm install
cp .env.example .env    # then add your key
npm run dev             # http://localhost:5173
```

**`.env`**

| Variable                   | Description                                           | Default       |
| -------------------------- | ----------------------------------------------------- | ------------- |
| `VITE_GOOGLE_MAPS_API_KEY` | API key with the three APIs enabled                   | (required)    |
| `VITE_GOOGLE_MAP_ID`       | Map ID for Advanced Markers                           | `DEMO_MAP_ID` |

`.env` is git-ignored. Vite inlines `VITE_*` variables at build time, so build with the `.env`
of the environment you deploy to.

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Dev server with hot reload on port 5173        |
| `npm run build`   | Production build into `dist/`                  |
| `npm run preview` | Serve the production build locally            |
| `npm run lint`    | ESLint                                         |

---

## 9. Quick test without the app

The API is only URLs, so you can try it from a terminal or a browser tab:

```bash
# Is there imagery at 499 Beach Ave, Vancouver? (free)
curl "https://maps.googleapis.com/maps/api/streetview/metadata?location=49.2745,-123.1255&key=YOUR_API_KEY"
```

```bash
# Download the picture (billed as one Street View Static request)
curl -o streetview.jpg "https://maps.googleapis.com/maps/api/streetview?size=640x300&location=49.2745,-123.1255&key=YOUR_API_KEY"
```

Paste the second URL into a browser tab and you get the same JPEG.

---

## 10. Things to try

- **Address instead of coordinates**: `location=499 Beach Ave, Vancouver` works too; the API geocodes it.
  Coordinates are more precise, which is why the demo uses the Places result.
- **Camera options**: add `heading`, `pitch` or `fov` to the `URLSearchParams` in
  `streetViewImageUrl()` (`App.jsx`), e.g. `heading: '90'` to look east.
- **Thumbnail**: set `IMAGE_WIDTH` / `IMAGE_HEIGHT` in `App.jsx` to `240` / `150`, and the card
  `width` and frame `aspect-ratio` in `App.css` to match.
- **Move the marker**: `MARKER_POSITION` in `App.jsx` puts the marker at 80% of the map height,
  and `bottom: calc(20% + 52px)` in `App.css` puts the card just above it. Change the two together.
- **Pin one panorama**: take `pano_id` from the metadata and request `pano=<id>` instead of `location`.
- **Four directions at once**: build four URLs with `heading=0`, `90`, `180`, `270` and `size=200x150`.
- **Indoor imagery**: remove `source: 'outdoor'` from both `streetViewImageUrl()` and
  `fetchStreetViewMetadata()` in `App.jsx`, so the metadata check and the image look at the same
  panoramas.
- **Skip the metadata call**: keep `return_error_code=true` and handle the image's `onError` instead.

---

## 11. Notes

- **Billing**: each image request is billed under the Street View Static SKU; metadata requests are
  free. Autocomplete and place details are billed under Places API (New); each map load under
  Maps JavaScript API. All have a monthly free usage amount, see the
  [pricing page](https://developers.google.com/maps/billing-and-pricing/pricing).
- **Cache**: every place is a new URL, so a new request. The browser caches each URL, so opening
  the card again for the same place is free.
- **Key exposure**: the key is in the page source and in every image URL. That is normal for the
  Maps JavaScript API; the referrer and API restrictions in section 7 are what protect it. URLs
  generated on a server can also carry a `signature`.
- **`overrides` in package.json**: forces `minimatch` to 11.x because ESLint 10
  still pulls in minimatch 10, which `npm audit` flags
  ([GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), dev-only). Remove the
  override once ESLint updates.

---

## 12. Analytics

`index.html` loads Google Analytics (GA4, Measurement ID `G-XVRTNLV3M3`). Page views, sessions,
traffic sources and devices are recorded automatically. `src/analytics.js` wraps `gtag()` so the
app can also send these custom events (Reports → Engagement → Events in Analytics):

| Event                    | When                                              | Params                             |
| ------------------------ | ------------------------------------------------- | ---------------------------------- |
| `search_place`           | A place is picked in the search box               | –                                  |
| `streetview_shown`       | Metadata says imagery exists; the card shows it   | –                                  |
| `streetview_unavailable` | No imagery, or the metadata/image request failed  | `reason`: `no_imagery` or `error`  |
| `card_close`             | The card is closed                                | `method`: `button`, `escape`, `map` |

No address, place ID or coordinates are sent to Analytics. To turn tracking off, remove the
Google tag snippet from `index.html`; `trackEvent()` then becomes a no-op.

---

## Reference docs

- [Street View Static API overview](https://developers.google.com/maps/documentation/streetview/overview)
- [Request a Street View image (parameters)](https://developers.google.com/maps/documentation/streetview/request-streetview)
- [Street View metadata](https://developers.google.com/maps/documentation/streetview/metadata)
- [API keys and signatures](https://developers.google.com/maps/documentation/streetview/get-api-key)
- [Place Autocomplete element (Places API New)](https://developers.google.com/maps/documentation/javascript/place-autocomplete-new)
- [@vis.gl/react-google-maps](https://visgl.github.io/react-google-maps/)
- [Cloud Console: Maps Platform APIs](https://console.cloud.google.com/google/maps-apis/api-list) ·
  [Keys & Credentials](https://console.cloud.google.com/google/maps-apis/credentials)
