# Parametri

Ovaj dokument je jedinstveno mjesto za operativne parametre Discovery MVP-a koje često mijenjamo tijekom iteracija.

## Tekstualni parametri (copy)

- `Duhovne obnove i hodočašća`
- `Što ima za tebe, za tvoj duhovni rast`
- `Pronađi događaje koji te vode dublje u vjeru kroz vikend obnove, hodočašća i susrete u zajednici.`

Kod: `src/lib/discovery/copy.ts`

## Parametri za `U blizini`

- `originPlaceSlug`: `zagreb`
- `radiusKm`: `20`

Kod: `src/lib/discovery/params.ts`

Napomena: udaljenost se računa zračnom linijom (haversine) nad koordinatama mjesta koje su također definirane u `src/lib/discovery/params.ts`.

## Disclaimer parametar

- `disclaimer`: `Testna verzija: podaci su demonstracijski i mogu odstupati od stvarnih termina, lokacija i voditelja.`

Kod: `src/lib/discovery/params.ts`

## Dobre prakse za sljedeće iteracije

- Sve promjenjive tekstove i pragove držati centralizirano (jedan izvor istine).
- Nazive i lokacijske pragove ne hardkodirati po komponentama.
- Svaku promjenu parametra pratiti barem jednim testom (unit/integration/e2e ovisno o utjecaju).
- Za produkciju izvući ključne parametre u env varijable kad model i UX postanu stabilni.
