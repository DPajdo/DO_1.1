# Summary

## Projekt
Platforma za duhovne obnove i hodočašća s fokusom na HR, BiH i dijasporu.

## Trenutno zaključene stvari
- Event / duhovni događaj je centralni entitet.
- MVP ide bez prisilnog logina.
- Dvije UX varijante:
  - specifikacija
  - produkt
- Obje varijante moraju biti iste po logici, a razlikovati se samo po prezentaciji.
- Detail prikaz je interaktivan i ostaje na istoj stranici.
- Grid je:
  - desktop 3 x 3
  - mobile 2 stupca + scroll
- CTA-i u ovoj fazi:
  - Polasci i dolasci
  - Obavijestite me
- Početni filteri nisu aktivni po defaultu da korisnik odmah vidi više događaja.

## Model i arhitektura
- Discovery first
- Ownership / role / claim kasnije
- Transport i monetizacija tek nakon validacije

## Sadržaj i podaci
- Simulirani, realistični događaji koristit će se za prezentaciju MVP-a
- Stvarni duhovnici i poznata mjesta služe kao temelj za feedanje baze

## Ključni fajlovi
- `spec_v2.html` — specifikacijska UX varijanta
- `produkt_v2.html` — produkt UX varijanta
- `roadmap.md` — roadmap i arhitektura
- `2026-18-3-Analiza_feedanja_CT.docx` — dodatni input za dataset i duhovnike
