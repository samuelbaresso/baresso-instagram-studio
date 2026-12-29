# Baresso Instagram Studio
Gör ett manus (JSON) till karuseller (1080x1350), Stories och Reels (1080x1920) i Baressos design.

- `gor.py` renderar och stoppar pris, rabatt, medicinska påståenden, för långa texter och krockar i bilden.
- `mall.html` är designen. Produkten står alltid på vit yta och ändras aldrig: ingen friläggning, färgning eller beskärning.
- `innehall.py` är faktabanken (24 fakta med källor) och de 16 första utkasten. `python3 allt.py` gör om alla.
- `n8n/` har publiceringens spärrar med tester: `node n8n/test.js`.
- `agenter/` har instruktionerna till skaparen och granskaren.
- `.github/workflows/gor.yml` startas av n8n och hämtar produktbilder direkt från baressoshop.se.

Lägg aldrig nycklar, kunduppgifter, inpris eller marginaler här. Musiken är egen och genererad. Typsnitt: Antonio och Manrope (SIL Open Font License).
