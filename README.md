# Þór – sól, veður og færð

Vefurinn á https://vedur.kerfi.pro.

- `site/` er vefurinn sjálfur.
- `collect.py` sækir veðurspá frá met.no og færð og vegaveður frá Vegagerðinni og skrifar `site/data/live.json`. Það sækir líka jarðskjálfta frá Veðurstofu Íslands og norðurljósavirkni frá NOAA og skrifar `site/data/jord.json`.
- `site/earth.js` er flipinn Jörðin: tungl, flóðatafla, jarðhræringar og norðurljós.
- `site/data/flod.json` eru sjávarfallatöflur Landhelgisgæslunnar út árið 2027. Bæta þarf við töflu fyrir hvert nýtt ár; annars notar síðan reiknuð gildi.
- GitHub Actions (`.github/workflows/uppfaera-gogn.yml`) keyrir það á klukkutíma fresti kl. 6–23 og við hverja breytingu, og birtir vefinn á GitHub Pages. Gögnin eru ekki vistuð í geymslunni.
- `build_roads.py` og `build_relief.py` smíða vegakort og landslagsmynd; þarf sjaldan að keyra.
