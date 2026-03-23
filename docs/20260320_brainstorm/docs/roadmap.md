# 1. TEMELJNA LOGIKA (NAJVAŽNIJE)

## SLOJEVI (TOP-DOWN)

### 1. DISCOVERY LAYER (javni)
- lista događaja
- filteri (tip događaja, duhovnik…)
- detalj događaja

### 2. CONTENT LAYER (podaci)
- event (naziv, lokacija, datum…)
- duhovnik (ime)
- tagovi

### 3. OWNERSHIP LAYER (kasnije)
- organizator
- voditelj puta
- claim eventa

### 4. ACTION LAYER (najkasnije)
- prijave
- prijevoz
- notifikacije

---

# 2. ROADMAP (FAZE)

## FAZA 1 — MVP
- Event model (minimalni)
- Homepage
- Pretraži
- Event detail
- Ručni unos (admin)

NAPOMENA:
- bez logina
- bez role sustava

---

## FAZA 2 — VALIDACIJA
- tracking
- obavijesti (email/whatsapp)
- više događaja
- bolji filteri

---

## FAZA 3 — SUPPLY SIDE
- dodaj događaj
- claim event
- verifikacija

---

## FAZA 4 — TRANSPORT / MONETIZACIJA
- polasci
- kapaciteti
- monetizacija

---

# 3. ARHITEKTURA

## CORE ENTITETI

### EVENT
- id
- title
- type
- location
- start_date
- end_date
- description

### LEADER
- id
- name

### EVENT_LEADER
- event_id
- leader_id

### TAG (kasnije)
- id
- name

### EVENT_TAG (kasnije)
- event_id
- tag_id

---

# KLJUČNO
- event je source of truth
- nema role sustava u MVP-u
- fokus na sadržaj
