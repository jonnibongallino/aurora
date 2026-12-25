# Aurora

Generatore di anelli tipografici: ogni anello è anche un timbro. Scegli una lettera, misura il dito, scarica il modello 3D e stampalo.

Il configuratore è una pagina statica: l'anello viene costruito nel browser, senza server e senza inviare dati.

## Usarlo sul computer

```bash
python3 -m http.server 8123
```

Poi apri http://localhost:8123.

## Stampare

- Appoggiato com'è, senza supporti
- Strati da 0,12 mm, 3 pareti, riempimento 100%
- Bordo (brim) da 4 mm, primo strato lento
- Provato in PETG su Bambu Lab A1 mini, ugello 0,4, misura 47 mm. Le altre misure sono verificate solo al computer.

La lettera è al contrario apposta: si raddrizza timbrando.

## Com'è fatto

- `anello.js`: costruisce l'anello (fascia, zoccolo, lettera a terrazze) con [Manifold](https://github.com/elalish/manifold)
- `lettere.json`: le sagome delle 26 lettere
- `tremf.js`: esporta il 3MF
- `app.js`, `index.html`: la pagina, con anteprima in [three.js](https://threejs.org)
- `npm install && npm test`: prova le 26 lettere su sei misure

## Crediti

Font **TUTU** e **TUTU Pittogrammi** di [La Scuola Open Source](https://github.com/lascuolaopensource/xyz-tuturano-font-TUTU), Tuturano 2026, licenza SIL Open Font License (`font/OFL.txt`). Licenze delle librerie in `vendor/`.
