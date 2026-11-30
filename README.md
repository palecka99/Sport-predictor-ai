# SPORT PREDICTOR AI – Football Edition (MVP 0.1)

Panel analityczny PRE-MATCH dla piłki nożnej. Zawiera:
- model bazowy Poissona dla 1X2 i dokładnych wyników,
- obliczanie HT/FT 1/2 oraz 2/1,
- ranking diagnostyczny Lamak Hunter,
- import danych CSV,
- historię prognoz w SQLite,
- import rezultatów i prosty pomiar trafności.

## Uruchomienie

Wymagany Python 3.10+.

```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
streamlit run app.py
```

Aplikacja otworzy się w przeglądarce pod lokalnym adresem wskazanym przez Streamlit.

## Dane wejściowe

CSV musi zawierać kolumny:

| Kolumna | Znaczenie |
|---|---|
| fixture_id | unikalny identyfikator meczu |
| kickoff | data i godzina rozpoczęcia |
| league | liga/rozgrywki |
| home_team, away_team | drużyny |
| home_xg, away_xg | przedmeczowe oczekiwane gole drużyn |
| first_half_share | opcjonalny udział oczekiwanych goli w I połowie, domyślnie 0.44 |
| htft_odds_12, htft_odds_21 | opcjonalne kursy HT/FT |

Kolumny kursów 1X2 są opcjonalne. Wartości xG muszą pochodzić z wiarygodnego źródła lub własnego modelu. Dane w `sample_fixtures.csv` są fikcyjne i służą wyłącznie demonstracji.

## Ważne ograniczenia MVP

1. To działający prototyp analityczny, nie gotowy globalny agregator danych. Nie pobiera samodzielnie terminarzy, składów, xG ani kursów z internetu.
2. Do produkcyjnego działania potrzebne jest wybrane źródło danych/API, klucz API, zgodność licencyjna i mapowanie identyfikatorów drużyn oraz rozgrywek.
3. Prognoza HT/FT jest liczona przez bazowy model niezależnych rozkładów Poissona dla obu połówek. Nie jest jeszcze modelem wytrenowanym i skalibrowanym na dużym zbiorze historycznym.
4. `lamak_signal` jest wskaźnikiem rankingowym, a nie prawdopodobieństwem. Prawdopodobieństwa 1/2 i 2/1 są prezentowane oddzielnie.
5. Przed wykorzystaniem decyzyjnym konieczne są backtesting, kalibracja, testy poza próbą i kontrola jakości danych.

## Następne kroki do wersji produkcyjnej

- integracja dostawcy terminarzy, wyników, statystyk i kursów,
- historyczna baza meczów i zdarzeń HT/FT,
- osobne modele ligowe lub hierarchiczne,
- kalibracja prawdopodobieństw (np. isotonic / Platt),
- Brier Score, log loss, ROI i CLV,
- automatyczny harmonogram T-24h oraz aktualizacje przedmeczowe,
- zamrażanie prognoz przy rozpoczęciu meczu,
- alerty dla zmian składów, kursów i jakości danych.

## Bezpieczeństwo

Nie wpisuj kluczy API do kodu. W wersji produkcyjnej przechowuj je w zmiennych środowiskowych lub bezpiecznym magazynie sekretów.
