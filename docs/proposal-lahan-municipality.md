# Proposal to Lahan Municipality
## Metric Street Addressing Pilot — One Ward, Low Cost, High Impact

**Date:** _______________  
**To:** Hon. Mayor, Lahan Municipality (लहान नगरपालिका)  
& Municipal Executive / Ward Chairs  
**From:** _______________ (Resident / Citizen Initiative)  
**Subject:** Pilot rollout of Metric Addressing System (MAS) in one ward — aligned with DUDBC & Birgunj model  
**Contact:** _______________ | Phone: _______________ | Email: _______________

---

## 1. Executive summary

Lahan is a fast-growing commercial hub (~102,000 population, 24 wards) on the Mahendra Highway, yet most residents **do not know their official street name or house number**. Delivery services, emergency response, property tax, and national programs such as **passport home delivery** all depend on locatable addresses.

Nepal already has an official **Metric Addressing System (MAS)** under the Department of Urban Development and Building Construction (DUDBC, 2018). It has been implemented in **Birgunj** (same province), Lalitpur, and Kathmandu.

This proposal requests **municipal endorsement and minimal support** for a **one-ward pilot** using:

- **Neutral road codes** (e.g. *Ward 7 Road 12*, *Main Market Road*) — no political naming disputes  
- **Scientific house numbers** (distance-based, odd/even sides)  
- **Plus Codes** on every address (works on Google Maps today)  
- **Physical signage** (painted or basic plates) + a simple digital database  
- **Resident cost-sharing** (~Rs 150–250 per household for plates)

**Estimated municipal cash cost for pilot:** **Rs 1.5 – 4 lakh** (one ward, basic version).  
Database and mapping software can be provided **at no cost** by the citizen initiative (open-source).

---

## 2. Problem

| Issue | Impact |
| --- | --- |
| No standard street names / house numbers | Residents cannot give a clear address after living here for years |
| Navigation by landmarks only | Wasted time for ambulance, police, delivery, postal service |
| Weak link to Malpot (kitta) records | Land parcel ID exists but is not usable for daily location |
| Digital services expanding nationally | Passport delivery, e-governance, and commerce need verifiable addresses |

**This is not a technology problem.** Birgunj solved it with survey + naming + plates + municipal ownership. Lahan can do the same at ward scale first.

---

## 3. Proposed solution (compatible with national MAS)

### 3.1 Principles

1. **Municipality owns the address registry** permanently.  
2. **New buildings/roads** receive numbers at ward approval / building permit / tax registration.  
3. **Neutral naming** — numbered roads and functional names (*Hospital Road*, *Bus Park Road*) in Nepali / Maithili / English.  
4. **Metric numbering** — house number = distance (metres) from road intersection; odd one side, even the other (DUDBC MAS logic).  
5. **Plus Code** on every plate for instant digital navigation.

### 3.2 What the pilot delivers (one ward, ~4–6 weeks)

| Deliverable | Description |
| --- | --- |
| Road map | Survey + naming of all road segments in pilot ward |
| House numbering | Every permanent structure assigned a number |
| Physical plates | Painted stencil or basic board on each house |
| Street signs | 15–30 signs at key junctions (sticks + board + paint) |
| Database | Ward-level register: ward, road, house no, owner, kitta no, lat/lng, Plus Code, photo |
| Printed ward map | Large format map for ward office wall |
| Export files | CSV + GeoJSON for future Google Maps / OpenStreetMap upload |

A **working demo app** (Lahan Map) already exists and can generate draft addresses from real OpenStreetMap data for demonstration.

---

## 4. Pilot plan (recommended: Ward ___)

### Phase A — Approval (Week 1)
- Ward chair + municipal section meeting  
- Ward resolution endorsing neutral road naming scheme  
- Appoint one **municipal focal person** (engineer, GIS staff, or ward secretary)  
- Select pilot area (one ward or one neighborhood within a ward)

### Phase B — Survey & naming (Weeks 2–3)
- Walk survey with 2–4 local enumerators  
- Assign neutral road codes  
- Link Malpot kitta numbers where available  
- Generate metric house numbers + Plus Codes  
- Public notice in ward (7 days for objections)

### Phase C — Installation (Week 4)
- Paint / install plates (resident cost-sharing where possible)  
- Install street signs at main junctions  
- Mount printed ward map at ward office  
- Enter all records into database

### Phase D — Official use (Week 5–6)
- Require metric address on **one official form** (e.g. ward recommendation letter OR property tax register update)  
- Hand over database to municipality  
- Plan expansion ward-by-ward

---

## 5. Budget (minimized)

### Option A — Ultra-low cost (volunteer-led, cost-sharing)

| Item | Cost (NPR) | Notes |
| --- | ---: | --- |
| Survey & data entry (local volunteers + 1 coordinator) | 50,000 – 1,50,000 | Honorarium for enumerators |
| Street signs (DIY: bamboo/wood + paint, ~20 signs) | 25,000 – 50,000 | |
| House plates (resident pays Rs 150–250 each) | **0 from municipality** | 500 houses × Rs 200 avg = Rs 1,00,000 collected locally |
| Printed ward map + notices | 10,000 – 25,000 | |
| Database / software | **0** | Open-source; hosted free tier |
| **Municipal contribution** | **Rs 1.5 – 3 lakh** | |

### Option B — Municipality-supported basic rollout

| Item | Cost (NPR) |
| --- | ---: |
| All of Option A | 1.5 – 3 lakh |
| Municipality-funded plates for vulnerable households | +50,000 – 1,00,000 |
| **Total** | **Rs 2 – 4 lakh** |

*For comparison: Birgunj targeted 10,000+ houses in phase one with ADB/RUDP support. Lalitpur registered 60,000+ structures over several years. A one-ward pilot is intentionally small and provable.*

### Funding model
- **Municipality:** signs, survey coordination, printing, one staff focal point  
- **Households:** Rs 150–250 per plate (voluntary but encouraged via ward notice)  
- **Citizen initiative:** free software, mapping tools, technical support

---

## 6. Municipal role (what we ask from you)

1. **Endorse** the one-ward pilot via ward / executive committee decision.  
2. **Assign one focal person** to maintain the address database after pilot.  
3. **Allow** enumerators to walk streets and collect basic household data.  
4. **Issue public notice** that the ward is adopting MAS-style addressing.  
5. **Add one compliance hook:** require the new address on ward recommendation OR tax/permit form.  
6. **Authorize** upload of official address data to **Google Maps Content Partners** and **OpenStreetMap** once verified (see Section 8).

---

## 7. Citizen initiative role (what we offer)

- Working map demo and addressing engine (already built)  
- Draft road numbering and house list for pilot area  
- Database setup and training for ward staff  
- Coordination of volunteer survey team  
- Large printed ward map for demonstration  
- Technical support for Google / OSM data upload **after** municipal approval

---

## 8. Google Maps & digital maps (realistic path)

**Important:** Street View photos in Lahan do **not** mean Google already knows street names or house numbers. Those are separate data layers.

**What works:**

| Step | Who | Result |
| --- | --- | --- |
| Now | Anyone | **Plus Codes** work on Google Maps immediately for any location |
| After pilot | Lahan Municipality | Register on **Google Maps Content Partners** (free) and upload official address points (shapefile/KML with street name + house number) |
| After pilot | Lahan Municipality | Contribute verified data to **OpenStreetMap** (free; used by many apps) |

Google accepts data only from **authoritative organizations** (municipality), not private individuals. A **municipal resolution + official dataset** is the correct path — not a personal request.

**Timeline for Google:** after municipal upload, Google reviews data — typically **weeks to months**, not instant. Starting with one ward keeps the first upload manageable.

---

## 9. Why now

- **Birgunj** (Madhesh Province) already proved MAS works in our region.  
- **National e-services** (passport delivery, digital governance) need addresses.  
- **Cost is low** if done ward-by-ward with cost-sharing.  
- **Risk is low** — one ward pilot before full municipality rollout.

---

## 10. Specific request

We respectfully request that Lahan Municipality:

- [ ] Approve a **one-ward MAS pilot** (Ward ___ recommended)  
- [ ] Pass ward/municipal endorsement for **neutral road naming**  
- [ ] Assign a **focal officer** for the address registry  
- [ ] Allocate approximately **Rs ___ lakh** for pilot signage and survey coordination  
- [ ] Require metric address on **one official form** during pilot  
- [ ] Authorize official data upload to Google Maps Content Partners after verification  

---

## 11. Attachments (to include when sending)

1. Printed ward map (draft)  
2. Sample house number plates (3–5 examples)  
3. Sample database export (CSV / GeoJSON)  
4. Photos of pilot lane with painted numbers (if demo already done)  
5. Copy of DUDBC MAS guideline reference + Birgunj news/precedent  
6. Link to Lahan Map demo: _______________

---

**Respectfully submitted,**

Signature: _______________  
Name: _______________  
Date: _______________

**For municipal use:**

| Decision | Yes / No | Notes |
| --- | --- | --- |
| Pilot approved | | |
| Ward selected | | |
| Focal person assigned | | |
| Budget allocated | | |

Approved by: _______________  
Title: _______________  
Date: _______________
