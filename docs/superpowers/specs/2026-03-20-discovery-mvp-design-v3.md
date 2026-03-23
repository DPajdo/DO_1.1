# Dizajn Discovery MVP-a v3

## Svrha

Ovaj dokument definira prvi stvarni MVP platforme za duhovne obnove i hodočašća.

Ovaj MVP je javna, `discovery-first` web aplikacija za krajnje korisnike, odnosno vjernike. Pomaže korisnicima da otkriju relevantne duhovne događaje, pregledaju detalje događaja i razumiju vrijednost proizvoda bez logina i bez organizatorskih workflowa.

MVP je namijenjen stvarnoj implementaciji, a ne samo klikabilnom prototipu.

## Cilj proizvoda

Omogućiti posjetitelju da u jednoj sesiji brzo otkrije relevantne duhovne događaje i otvori pouzdan prikaz detalja događaja.

Primarni uspjeh MVP-a:
- korisnik brzo otkrije relevantne događaje

Sekundarni uspjeh:
- korisnik otvori detalj događaja i stekne povjerenje kroz voditelja, datum, mjesto i opis

U ovoj fazi klikovi na CTA gumbe su placeholderi i ne pokreću poslovne workflowe.

## Tehnologija

Tehnološki stack za implementaciju MVP-a:
- `Next.js`
- `Supabase`

## Ciljana publika

Primarna publika:
- vjernici / krajnji korisnici koji traže duhovne događaje

Ovaj MVP nije organizer-first. Ownership, claim, transport i monetizacija izričito su odgođeni za kasnije faze.

## Scope

### U scopeu

- javni homepage
- hero sekcija
- quick filteri
- inline panel za pretragu i filtriranje
- grid događaja
- detalj događaja unutar iste stranice
- seedani dataset spremljen u bazu
- AI ekstrakcija i seedanje podataka iz odobrenih HTML prototipa
- placeholder ponašanje CTA gumba
- responsive ponašanje za desktop i mobile

### Izvan scopea

- login
- prisilna autentikacija
- user-facing admin UI
- organizatorske role
- ownership / claim eventa
- transport funkcionalnost
- monetizacija
- stvarne obavijesti
- supply-side workflowi

## Izvori istine

Trenutni izvorni dokumenti za ponašanje MVP-a su:
- `docs/20260320_brainstorm/docs/summary.md`
- `docs/20260320_brainstorm/docs/roadmap.md`
- `docs/20260320_brainstorm/docs/transcript.md`
- `docs/20260320_brainstorm/html/spec_v2.html`
- `docs/20260320_brainstorm/html/produkt_v2.html`

Za samu implementaciju i izgled aplikacije stranica treba slijediti `produkt_v2.html`.

`spec_v2.html` služi kao pomoćni dokument za razumijevanje logike, rasporeda i detalja MVP-a.

## UX principi

- discovery first
- bez prisilnog logina
- korisnik mora odmah vidjeti vrijednost
- event je centralni entitet
- povjerenje primarno dolazi kroz duhovnika / voditelja, a zatim datum, mjesto i opis
- same-page interakcija za detalj ima prednost pred odlaskom na novu stranicu

## Funkcionalna specifikacija

### 1. Homepage

Homepage je primarna discovery površina.

Sadrži:
- hero naslov i uvodni tekst
- quick filtere
- `Pretraži` trigger
- grid događaja
- pagination kontrole
- detail area

Početno stanje stranice:
- quick filteri su vidljivi, ali nisu aktivni
- search panel je zatvoren
- događaji su odmah prikazani
- login prompt se ne prikazuje

### 2. Quick filteri

Homepage uključuje tri top-level kontrole:
- `Ovaj vikend`
- `U blizini`
- `Pretraži`

Ponašanje:
- `Ovaj vikend` uključuje i isključuje filtriranje po stvarnom datumu događaja
- sustav mora znati trenutni datum i izračunati granice “ovog vikenda”
- filtriranje za `Ovaj vikend` mora se raditi nad datumima iz baze kroz query prema bazi, a ne preko ručno spremljenog atributa tipa `is_weekend`
- `U blizini` uključuje i isključuje nearby filtriranje
- u ovom MVP-u `U blizini` uvijek pretpostavlja da je korisnik u Zagrebu
- filtriranje za `U blizini` također ide kroz query prema bazi, koristeći MVP pretpostavku Zagreba
- kasnije faze mogu redefinirati logiku lokacije kroz IP, geolokaciju ili drugi pristup
- `Pretraži` otvara i zatvara inline panel za pretragu

Quick filteri nisu aktivni po defaultu.

### 3. Inline panel za pretragu

Inline panel se otvara unutar iste stranice, ne kao modal i ne kao posebna ruta.

Panel sadrži:
- kategorije / tipove događaja
- duhovnike / voditelje
- odabir mjesta

#### 3.1 Kategorije

Kategorije su `single-select`.

Pravila:
- korisnik može imati nula ili jednu aktivnu kategoriju
- ponovni klik na istu kategoriju briše odabir
- klik na drugu kategoriju zamjenjuje prethodni odabir

#### 3.2 Duhovnici

Duhovnici su `multi-select`.

Pravila:
- korisnik može odabrati više duhovnika
- klik na već odabranog duhovnika ga miče iz odabira
- događaj odgovara filteru ako sadrži barem jednog od odabranih duhovnika

#### 3.3 Mjesto

Mjesto je ručni odabir grada / mjesta.

Pravila:
- u jednom trenutku može biti aktivno jedno mjesto
- `Sve` znači da nema ograničenja po mjestu
- mjesto je korisnički odabrano, a ne temeljeno na stvarnoj geolokaciji
- u MVP-u se koriste gradovi iz odobrenog prototipa i oni moraju postojati u bazi kao zasebni entiteti

### 4. Grid događaja

Grid prikazuje duhovne događaje koji odgovaraju aktivnoj kombinaciji filtera.

Svaka kartica uključuje:
- tip događaja
- naslov događaja
- sažetak voditelja
- datum
- mjesto
- sažetak venue-a
- gumb `Detalji`

Desktop ponašanje:
- 3 stupca
- pagination je grupirana kao 9 događaja po stranici

Mobile ponašanje:
- 2 stupca
- vertikalni scroll

Kada nema rezultata:
- prikazuje se empty state poruka

### 5. Pagination

Pagination kontrole su:
- `Nazad`
- `Vidi još`

Pravila:
- pagination navigira kroz grupe događaja
- skriveno ili disabled ponašanje je prihvatljivo kada postoji samo jedna stranica, ali kontrole ne smiju sugerirati dodatne stranice ako ih nema
- indikator stranice mora prikazivati trenutnu i ukupnu stranicu

### 6. Detalj događaja

Klik na `Detalji` ne vodi korisnika na novu stranicu.

Umjesto toga, aplikacija puni detail prikaz unutar iste stranice.

Detalj mora prikazati:
- tip događaja
- naslov
- mali thumbnail / vizualni placeholder uz naslov
- voditelja ili voditelje
- datum
- mjesto
- venue
- opis
- CTA gumbe

Pravila prikaza:
- na desktopu detail ide desno od grida
- na mobitelu detail ide ispod grida jer je ekran uži
- MVP implementacija mora zadržati same-page interakciju i ne smije uvoditi novu rutu za detail

### 7. CTA ponašanje

Detail prikaz uključuje dva CTA gumba:
- `Polasci i dolasci`
- `Obavijestite me`

U ovom MVP-u oba gumba su placeholderi.

Na klik oba moraju prikazati točno ovu poruku:

`Uskoro - radimo na projektu. Božiji blagoslov`

U ovom MVP-u se iz tih klikova ne sprema nikakav podatak.

## Model podataka

### Core entiteti

#### `places`

Minimalno potrebna polja:
- `id`
- `name`
- `slug`

Napomena:
- u MVP-u ovaj entitet pokriva gradove / mjesta koja se pojavljuju u filterima i na događajima
- početni seed uključuje mjesta iz odobrenog prototipa

#### `events`

Minimalno potrebna polja:
- `id`
- `title`
- `type`
- `place_id`
- `venue`
- `start_date`
- `end_date`
- `date_label`
- `description`

Napomena:
- `date_label` služi za prikaz korisniku
- `start_date` i `end_date` služe za stvarno filtriranje po datumu
- `is_weekend` i `is_nearby` ne spremaju se kao atributi jer su izvedene vrijednosti iz trenutnog datuma i MVP lokacijske pretpostavke Zagreba

#### `leaders`

Minimalno potrebna polja:
- `id`
- `name`

#### `event_leaders`

Polja:
- `event_id`
- `leader_id`

### Pravila modeliranja

- `event` je source of truth
- baza mora od početka podržavati više duhovnika po događaju
- događaj referencira mjesto preko `place_id`, a ne preko slobodnog stringa za grad
- ownership i organizatorske strukture nisu dio MVP schema zahtjeva osim ako nisu interno potrebne radi kasnijih migracija

Za seed treba dodati barem jedan dodatni događaj s dva duhovnika kako bi se moglo vidjeti i testirati kako to ponašanje radi u stvarnoj aplikaciji.

## Seed strategija podataka

- baza se inicijalizira seed podacima
- seed sadržaj se izvodi iz trenutnog HTML prototipa
- dataset je simuliran, ali realističan
- simulirani događaji su utemeljeni na stvarnim duhovnicima i poznatim mjestima iz odobrenih materijala
- seed uključuje i mjesta iz prototipa kao zasebne zapise u entitetu `places`
- seed podaci trebaju dovoljno vjerno očuvati vidljivo ponašanje prototipa tako da MVP odgovara trenutno odobrenom UX-u i očekivanjima sadržaja

## User stories

### Story 1 - Trenutna vrijednost

Kao posjetitelj,
želim odmah na prvom učitavanju vidjeti više duhovnih događaja,
kako bih brzo razumio vrijednost platforme.

#### Acceptance kriteriji
- stranica se učitava bez potrebe za loginom
- event grid je popunjen pri prvom učitavanju
- quick filteri su vidljivi pri prvom učitavanju
- quick filteri nisu aktivni po defaultu

### Story 2 - Filtriranje po tipu događaja

Kao posjetitelj,
želim filtrirati događaje po tipu,
kako bih suzio listu na vrstu duhovnog događaja koja me zanima.

#### Acceptance kriteriji
- `Pretraži` otkriva filtere za kategorije
- kategorije se ponašaju kao single-select
- odabir kategorije filtrira grid
- ponovni klik na istu kategoriju briše odabir

### Story 3 - Filtriranje po duhovniku

Kao posjetitelj,
želim filtrirati događaje po jednom ili više duhovnika,
kako bih pronašao događaje koje vode osobe kojima vjerujem ili koje želim pratiti.

#### Acceptance kriteriji
- `Pretraži` otkriva filtere za duhovnike
- duhovnici se ponašaju kao multi-select
- više duhovnika može biti odabrano istovremeno
- grid se ažurira prema odabranim duhovnicima

### Story 4 - Filtriranje po mjestu

Kao posjetitelj,
želim odabrati mjesto ili zadržati `Sve`,
kako bih pregledavao događaje po mjestu.

#### Acceptance kriteriji
- odabir mjesta je dostupan unutar search panela
- korisnik može odabrati jedno mjesto odjednom
- `Sve` miče ograničenje mjesta
- grid se ažurira nakon promjene mjesta

### Story 5 - Korištenje quick filtera

Kao posjetitelj,
želim brzo suziti događaje na `Ovaj vikend` ili `U blizini`,
kako bih brže došao do relevantnih događaja.

#### Acceptance kriteriji
- `Ovaj vikend` radi kao toggle
- `Ovaj vikend` filtrira prema stvarnim datumima događaja iz baze
- `U blizini` radi kao toggle
- `U blizini` u MVP-u računa blizinu kao da je korisnik u Zagrebu
- svaki quick filter može biti aktivan neovisno
- oba quick filtera mogu biti aktivna istovremeno
- grid se ažurira nakon svake promjene

### Story 6 - Pregled više stranica događaja

Kao posjetitelj,
želim se kretati kroz grupe događaja,
kako bih mogao pregledavati više događaja nego što stane u prvi prikaz.

#### Acceptance kriteriji
- desktop grupira događaje u stranice od 9 elemenata
- indikator stranice prikazuje trenutnu i ukupnu stranicu
- `Nazad` vodi na prethodnu stranicu kad postoji
- `Vidi još` vodi na sljedeću stranicu kad postoji

### Story 7 - Otvaranje detalja bez odlaska na novu stranicu

Kao posjetitelj,
želim otvoriti detalje događaja bez napuštanja stranice,
kako bih brzo usporedio više opcija.

#### Acceptance kriteriji
- klik na `Detalji` ne otvara novu rutu
- detail area se puni podacima kliknutog događaja
- na desktopu se detail prikazuje desno od grida
- na mobitelu se detail prikazuje ispod grida
- detail prikazuje tip, naslov, voditelja/e, datum, mjesto, venue i opis

### Story 8 - Jasni placeholder CTA-i

Kao posjetitelj,
želim da CTA gumbi jasno komuniciraju da funkcionalnost još nije spremna,
kako ne bih bio zbunjen nedovršenim funkcijama.

#### Acceptance kriteriji
- klik na `Polasci i dolasci` prikazuje `Uskoro - radimo na projektu. Božiji blagoslov`
- klik na `Obavijestite me` prikazuje `Uskoro - radimo na projektu. Božiji blagoslov`
- klikovi ne navigiraju korisnika dalje
- klikovi ne spremaju korisničke podatke

## Globalni acceptance kriteriji

- MVP je implementiran kao stvarna web aplikacija, a ne kao statični mockup
- aplikacija je izgrađena u `Next.js` uz `Supabase` bazu
- homepage je javno dostupan
- login nije potreban nigdje u MVP flowu
- podaci se čitaju iz seedanih zapisa u bazi
- seed podaci u bazu dolaze iz odobrenih HTML prototipa uz AI ekstrakciju i prilagodbu za seed
- UI ponašanje odgovara odobrenoj MVP logici iz `produkt_v2.html`
- MVP ostaje unutar discovery scopea i isključuje transport, ownership i monetization workflowe

## Ne-ciljevi

Ovaj MVP ne pokušava riješiti:
- organizer acquisition
- claim workflowe za događaje
- stvarnu logistiku prijevoza
- slanje obavijesti
- monetizaciju
- moderation i verification sustave

To pripada kasnijim fazama.

## Granica implementacije

Ovaj dokument definira što mora biti izgrađeno za MVP.

Još ne definira:
- redoslijed taskova
- strukturu repozitorija
- detalje migracijske strategije
- dekompoziciju UI komponenti
- testing plan na razini taskova

To pripada implementation planu nakon prihvaćanja ovog speca.
