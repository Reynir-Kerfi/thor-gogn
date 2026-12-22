# Þór – veður- og færðargögn

Gögnin sem vefurinn [vedur.kerfi.pro](https://vedur.kerfi.pro) sýnir.

- `collect.py` sækir veðurspá frá met.no og færð og vegaveður frá Vegagerðinni.
- GitHub Actions keyrir það á klukkutíma fresti kl. 6–23 og vistar `docs/live.json`.
- GitHub Pages birtir skrána á https://reynir-kerfi.github.io/thor-gogn/live.json og vefurinn sækir hana þaðan.

Þetta er aðskilið frá vefnum sjálfum (Netlify) svo hver uppfærsla kosti ekki Netlify-inneign.
