# Why doesn't the water come in? (hôtel sous-marin)

- Durée : 81 s, 1080x1920, 30 i/s, anglais.
- Images : 3D originale en code (three.js). Voix : Kokoro (Apache 2.0). Musique et bruitages : synthétisés par `mix.py`. Police : Poppins (OFL).
- Chaîne : `mesh.py` -> mesh.json, `say.py` -> vo.wav + words.json, `ren.js` -> images, `mix.py` -> son, puis ffmpeg.
  Dépendances : npm `three` et `@fontsource/poppins`, pip `kokoro-onnx faster-whisper scikit-image scipy`.

## Sources des faits
- Histoire (La Chalupa, Porto Rico, années 1970, hôtel depuis 1986) : https://fla-keys.com/news/article/9420
- Avion après plongée (24 h, conseil général) : https://dan.org/health-medicine/health-resource/health-safety-guidelines/guidelines-for-flying-after-diving/
- Volume d'air divisé par deux à 10 m : loi de Boyle.
