# Transcript

Napomena: Ovo je radni transcript ove sesije, složen iz vidljivih ključnih razmjena i odluka, kako bi bio koristan za nastavak rada u drugoj sesiji ili projektu.

## 1. Početna ideja
- Tema: centralna platforma za duhovne obnove i hodočašća.
- Početni cilj: jedno mjesto gdje korisnici mogu vidjeti duhovne obnove, a kasnije i optimizirati prijevoz, autobuse i troškove organizatora.

## 2. Ključna produktna usmjerenja
- Platforma nije samo listing site, nego dugoročno može postati širi ekosustav.
- U fokusu je `duhovni događaj`, a ne prijevoznik.
- Discovery layer ide prvi; ownership, role i transport kasnije.
- MVP ne kreće od složene hijerarhije prava.

## 3. Ključni akteri
- Krajnji korisnik / sudionik
- Organizator događaja
- Organizator prijevoza / voditelj autobusa
- Duhovnik

## 4. UX i ulaz u proizvod
- Bez prisilnog logina u MVP-u
- Korisnik odmah treba vidjeti vrijednost
- Hero naslov evoluirao u:
  - “Što ima za tebe, za tvoj duhovni rast”
- Sekcija s gridom:
  - “Duhovni događaji”

## 5. Search i filter logika
- “Pretraži” otvara inline panel
- Kategorije / tip događaja
- Duhovnici
- Ručni izbor lokacije
- Quick filteri “Ovaj vikend” i “U blizini” u kasnijim iteracijama
- Početno stanje: quick filteri nisu uključeni da se vidi više događaja

## 6. Grid i detail
- Desktop:
  - 3 x 3 grid događaja
- Mobile:
  - 2 stupca + vertikalni scroll
- Pagination:
  - “Nazad” i “Vidi još”
- Klik na “Detalji” ne vodi na novu stranicu
- Detail je interaktivan:
  - u specifikaciji ide ispod grida
  - u produkt verziji ide desno na desktopu i dolje na mobitelu
- Detail koristi mali thumbnail uz naslov

## 7. CTA logika
- “Polasci i dolasci”
- “Obavijestite me”
- oba u ovoj fazi daju poruku:
  - “Uskoro - radimo na projektu. Božiji blagoslov”

## 8. Razlika između dvije varijante
- Samo 2 varijante:
  - specifikacija
  - produkt
- Moraju biti usklađene po logici i rasporedu
- Razlika je samo u načinu prezentacije:
  - specifikacija ima objašnjenja
  - produkt ima real feel i manje objašnjenja

## 9. Model podataka
- Event kao source of truth
- Više duhovnika po događaju
- Tagovi / atributi su fleksibilan sloj iznad osnovnog event modela
- Organizatori, claim i prava dolaze kasnije

## 10. Roadmap
- Faza 1: discovery + event model + detail + ručni admin unos
- Faza 2: validacija i tracking
- Faza 3: supply side / organizatori
- Faza 4: transport / monetizacija

## 11. Snapshot / export standard
Zaključano pravilo:
- Naziv ZIP-a:
  - `YYYY-MM-DD_snapshot_vX.zip`
- Struktura:
  - `/snapshot`
    - `/docs`
      - `transcript.md`
      - `summary.md`
    - `/images`
    - `/html`
    - `README.md`
- README mora imati:
  - datum exporta
  - vrijeme exporta
  - verziju

## 12. Simulirani dataset za prezentaciju
- Strategija promijenjena:
  - ne odmah stvarni dataset
  - nego realističan simulirani dataset za prezentaciju
- Ulaz:
  - stvarni duhovnici i poznati tipovi događaja
- Izlaz:
  - uvjerljivi, ali jasno simulirani događaji

## 13. Vanjski materijali i reference
- U projektu postoje dodatni dokumenti:
  - brainstorming transkripti
  - rezimei
  - analiza feedanja contenta
- Posebno važan input:
  - `2026-18-3-Analiza_feedanja_CT.docx`

## 14. Trenutno stanje
- Postoje višestruke iteracije prototipa
- Najnovije odvojene verzije:
  - `spec_v2.html`
  - `produkt_v2.html`
- Sljedeći veći korak:
  - finalno usklađivanje prototipa
  - nakon toga simulirani dataset za prezentaciju
