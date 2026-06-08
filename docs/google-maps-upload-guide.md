# How to get Lahan streets & addresses on Google Maps (honest guide)

## Short answer

**Yes, it can be done — but not by you personally, and not instantly.**  
The **fastest legitimate path** is:

1. Lahan Municipality creates an **official address registry** (MAS pilot).  
2. Municipality registers on **Google Maps Content Partners** (free).  
3. Municipality uploads verified roads + address points.  
4. Google reviews and publishes (typically **weeks to months**).

Street View already being in Lahan **does not help** — photos and address data are separate.

---

## What does NOT work

| Approach | Why it fails |
| --- | --- |
| Email Google as a private citizen asking to name all streets | Google needs an **authoritative government source** |
| Edit Google Maps randomly as a Local Guide | Edits are crowdsourced, not official; may be rejected |
| Assume Street View = addresses done | Imagery ≠ street names or house numbers |
| Build your own map and expect Google to copy it | Google does not sync from private projects |

---

## What DOES work (in order)

### Step 0 — Today (no permission needed)
**Plus Codes** already work in Lahan on Google Maps. Any location can be shared as a Plus Code immediately. Your Lahan Map app generates these.

### Step 1 — Municipal official registry
Run the one-ward pilot so the municipality has:
- Official road name/code per segment  
- Official house number per building  
- Ward, coordinates, Plus Code  
- Optional: link to Malpot kitta number  

Export as **shapefile** or **KML/KMZ** with fields:
- `street_number` (house no)  
- `street_name` (road name/code)  
- `locality` (Lahan)  
- `admin_area` (Siraha / Madhesh)  
- `country_code` (NP)

### Step 2 — Google Maps Content Partners (GMCP)
- Website: https://contentpartners.maps.google.com/  
- **Who can register:** municipalities, government agencies, mapping authorities  
- **Cost:** free  
- **What to upload:** address points, road network updates, administrative boundaries  
- **Requirements:** organization must be authoritative; data must have full address components  

**Lahan Municipality** (or Madhesh provincial government) should register — not an individual.

A **municipal resolution** stating that the uploaded dataset is the official address registry strengthens the application.

### Step 3 — OpenStreetMap (parallel, recommended)
- Free, open, editable  
- Many apps use OSM data  
- Municipality can publish data under an open license and import to OSM  
- Your project's GeoJSON export is already OSM-compatible (`addr:housenumber`, `addr:street`)

Doing **both** GMCP + OSM gives maximum coverage.

---

## Timeline (realistic)

| Milestone | Time |
| --- | --- |
| One-ward pilot + plates | 4–8 weeks |
| Municipal resolution + dataset | +1–2 weeks |
| GMCP account + upload | 1–3 days |
| Google review & integration | **2–12 weeks** (varies) |
| Full Lahan on Google | **1–3 years** (ward-by-ward rollout) |

There is no “name all Lahan in one week on Google” button — but **one ward can appear in months** if the municipality submits official data.

---

## Does a government letter help?

**Yes — but the letter must come from the municipality (or higher government), and it must accompany structured data**, not just a request.

Useful documents:
1. Ward / municipal executive decision endorsing MAS pilot  
2. Letter on municipal letterhead authorizing GMCP upload  
3. Shapefile/KML of verified addresses  
4. Named municipal contact (engineer / GIS focal person)

Send the **data + letter** through GMCP portal, not only by post to Google.

---

## Recommended wording for municipal resolution (one line)

> “Lahan Municipality hereby adopts the Metric Addressing System (DUDBC-aligned) for Ward ___ and authorizes submission of the official address registry to Google Maps Content Partners and OpenStreetMap.”

---

## Links

- Google Maps Content Partners: https://contentpartners.maps.google.com/  
- Data format specifications: https://support.google.com/mapcontentpartners/answer/144284  
- Google Plus Codes / Address Maker: https://maps.google.com/pluscodes/  
- Nepal DUDBC (Urban Development): https://dudbc.gov.np/  
- OpenStreetMap Nepal community: https://www.openstreetmap.org/
