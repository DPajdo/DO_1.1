# Dizajn Discovery MVP-a

## Svrha

Ovaj dokument definira prvi stvarni MVP platforme za duhovne obnove i hodočašća.

Ovaj MVP je javna, `discovery-first` web aplikacija za krajnje korisnike, odnosno vjernike. Pomaže korisnicima da otkriju relevantne duhovne događaje, pregledaju detalje događaja i razumiju vrijednost proizvoda bez logina i bez organizatorskih workflowa.

MVP je namijenjen stvarnoj implementaciji, a ne samo klikabilnom prototipu.

## Cilj proizvoda

Omogućiti posjetitelju da u jednoj sesiji brzo otkrije relevantne duhovne događaje i otvori pouzdan prikaz detalja događaja.

Primarni uspjeh MVP-a:
- korisnik brzo otkrije relevantne događaje

Sekundarni uspjeh:
- korisnik otvori detalj događaja i stekne povjerenje kroz voditelja, datum, lokaciju i opis

U ovoj fazi klikovi na CTA gumbe su placeholderi i ne pokreću poslovne workflowe.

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
- ručno punjenje sadržaja u Fazi 1 kroz seed / manual back-office setup
neču ja ručno unositi - sve ćeš sam ti AI iz html-ova pokupiti u seed-ati u bazu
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

UI logika mora ostati usklađena sa `spec_v2.html` i `produkt_v2.html`.
Strancia treba izgledati kao produkt_v2.html, `spec_v2.html` sluzi da bi ti shvatio što trebaš raditi

Gdje starije bilješke odstupaju od trenutno odobrenog HTML-a i `summary.md`, ovaj spec slijedi odobrene HTML varijante i `summary.md` kao najnoviji MVP baseline.
ovo niti ne razumijem niti ima ikakvu vrijednost

## UX principi

- discovery first
- bez prisilnog logina
- korisnik mora odmah vidjeti vrijednost
- event je centralni entitet
- povjerenje primarno dolazi kroz duhovnika / voditelja, a zatim datum, lokaciju i opis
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
- `Ovaj vikend` uključuje/isključuje weekend filter
- `U blizini` uključuje/isključuje nearby filter
- `Pretraži` otvara i zatvara inline panel za pretragu

Treba biti implementirana funkcionalnost "ovaj vikend" - znači treba postojati kalendar, sustav treba znati koji je datum , u bazi događaji imaju datume kao atribut i to treba raditi (filtriranje), u prototipu je to mozda simulirano u mvp-u to treba raditi

"u Blizini" predpostavi uvijek da sam u Zagrebu - i to tako treba funkcionirati; kasnije u drugoj fazi čemo definirati - hoće li se čitati IP adresa ili nekako drugačije

"u pretrazi" -  po gradovima - uzmi ove gradove koji su u protopipu 
ali trebju biti u bazi ... znači treba funkcionirati s bazom komunikacija (jesi li to predvidio)

Quick filteri nisu aktivni po defaultu.

Za odobreni MVP baseline, quick filteri postoje i funkcionalni su, ali su neaktivni pri prvom učitavanju.

### 3. Inline panel za pretragu

Inline panel se otvara unutar iste stranice, ne kao modal i ne kao posebna ruta.

Panel sadrži:
- kategorije / tipove događaja
- duhovnike / voditelje
- odabir lokacije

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

#### 3.3 Lokacija

Lokacija je ručni odabir grada.

Pravila:
- u jednom trenutku može biti aktivna jedna lokacija
- `Sve` znači da nema ograničenja po lokaciji
- lokacija je korisnički odabrana, a ne temeljena na stvarnoj geolokaciji

### 4. Grid događaja

Grid prikazuje duhovne događaje koji odgovaraju aktivnoj kombinaciji filtera.

Svaka kartica uključuje:
- tip događaja
- naslov događaja
- sažetak voditelja
- datum
- lokaciju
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
- lokaciju
- venue
- opis
- CTA gumbe

Pravila prezentacije:
- u specifikacijskoj varijanti detail je vizualno ispod grida
ovo ne treba pisati - ti se fokusiraj što je u product varijanti (postoji samo jedna varijanta - jesi li to razumio - specifiakcija varijanta je tu samo da bi bolje razumio - neke detalje koje si gore definirao npr. 3*3 i sl.)

- u produkt varijanti detail je uz grid na desktopu i ispod na manjim ekranima
- obje odobrene varijante dijele istu logiku i istu informacijsku strukturu te se razlikuju samo u prezentacijskom / objašnjavajućem sloju
- MVP implementacija mora zadržati same-page interakciju i ne smije mijenjati odobreni interaction model

Vazno je to da na desktopu detalji idu desno, a na mobitelu ispod (jer je mobitel uzi - to definiraj - predlozi ako ima što bolje jeli razumiješ)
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

#### `events`

Minimalno potrebna polja:
- `id`
- `title`
- `type`
- `location`
- `venue`
- `start_date`
- `end_date` ili ekvivalent za prikaz datuma
- `description`
- `is_weekend`
- `is_nearby`

Ova dva zadnja atributa ne trebaju one su "izvedenica" iz trenutnog datuma i trenutne lokacije korisnika .... znači ovo je bilo za "prototip bez baze" ali sada radimo s bazom - razumiješ?
Napomena:
- prototip trenutno koristi display-friendly stringove za datum; implementacija može spremati normalizirana polja datuma uz dodatni display label ako je potrebno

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
- ownership i organizatorske strukture nisu dio MVP schema zahtjeva osim ako nisu interno potrebne radi kasnijih migracija

Za seed ćeš ipak dodati još jedan extra događaj s dva duhovnika da vidimo kako će to izgledati i raditi

## Seed strategija podataka

- baza se inicijalizira seed podacima
- seed sadržaj se izvodi iz trenutnog HTML prototipa
- dataset je simuliran, ali realističan
- simulirani događaji su utemeljeni na stvarnim duhovnicima i poznatim mjestima iz odobrenih materijala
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

### Story 4 - Filtriranje po lokaciji

Kao posjetitelj,
želim odabrati grad ili zadržati `Sve`,
kako bih pregledavao događaje po lokaciji.

#### Acceptance kriteriji
- odabir lokacije je dostupan unutar search panela
- korisnik može odabrati jedan grad odjednom
- `Sve` miče ograničenje lokacije
- grid se ažurira nakon promjene lokacije

### Story 5 - Korištenje quick filtera

Kao posjetitelj,
želim brzo suziti događaje na `Ovaj vikend` ili `U blizini`,
kako bih brže došao do relevantnih događaja.

#### Acceptance kriteriji
- `Ovaj vikend` radi kao toggle
- `U blizini` radi kao toggle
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
- detail prikazuje tip, naslov, voditelja/e, datum, lokaciju, venue i opis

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
- homepage je javno dostupan
- login nije potreban nigdje u MVP flowu
- podaci se čitaju iz seedanih zapisa u bazi
- UI ponašanje odgovara odobrenoj MVP logici iz `spec_v2.html` i `produkt_v2.html`
- zahtjev za ručni unos sadržaja u Fazi 1 zadovoljen je kroz seed / manual setup i ne traži user-facing admin panel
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
