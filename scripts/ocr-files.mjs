// 표 사진에서 글자를 읽는 데 쓰는 파일을 public/ocr/로 옮긴다. 개발과 빌드 앞에 저절로 돌고, 저장소에는 올리지 않는다
import { copyFileSync, mkdirSync } from "node:fs";
const to = new URL("../public/ocr/", import.meta.url), from = (p) => new URL(`../node_modules/${p}`, import.meta.url);
mkdirSync(to, { recursive: true });
for (const p of [
  "tesseract.js/dist/worker.min.js",
  ...["", "simd-", "relaxedsimd-"].map((x) => `tesseract.js-core/tesseract-core-${x}lstm.wasm.js`),
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
]) copyFileSync(from(p), new URL(p.split("/").at(-1), to));
