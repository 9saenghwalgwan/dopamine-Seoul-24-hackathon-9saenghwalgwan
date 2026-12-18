/** 표 사진에서 예매번호 읽기. 사진은 손님 기기 안에서만 읽고 서버로 보내지 않는다 */

const LABEL = /예매|예약|번호|booking|reserv|ticket\s*no|\bno\b/i;

/** 읽은 글자에서 예매번호로 보이는 것 하나를 고른다. 전화번호, 날짜, 사업자번호는 뺀다 */
export function ticketNoFrom(text: string): string | null {
  let best: { no: string; score: number } | null = null;
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    const near = LABEL.test(line) || LABEL.test(lines[i - 1] ?? "");
    for (const m of line.matchAll(/(?<![\w,.])(?:[A-Za-z] |[A-Za-z]{0,3})\d(?:[ -]?\d){6,17}(?![\w,])/g)) {
      const raw = m[0], no = raw.replace(/[ -]/g, "").toUpperCase(), digits = no.replace(/\D/g, "");
      if (digits.length < 7 || no.length > 18) continue;
      if (/^0(1\d|2|[3-7]\d)\d{7,8}$/.test(no) || /^1[5-9]\d{2}[ -]\d{4}$/.test(raw)) continue;
      if (/^\d{3}-\d{2}-\d{5}$/.test(raw)) continue;
      if (/^20\d{2}[ -]?(0[1-9]|1[0-2])[ -]?([0-2]\d|3[01])([ -]?\d{1,4})?$/.test(raw)) continue;
      const score = (near ? 4 : 0) + (/^[A-Z]/.test(no) ? 3 : 0) + (digits.length >= 9 && digits.length <= 12 ? 1 : 0);
      if (!best || score > best.score) best = { no, score };
    }
  });
  return (best as { no: string } | null)?.no ?? null;
}

/** 글자가 또렷하게 보이는 크기로 맞추고 흑백으로 바꾼다 */
async function prepare(file: File): Promise<HTMLCanvasElement> {
  const img = await createImageBitmap(file), long = Math.max(img.width, img.height);
  const k = Math.min(3, Math.max(0.1, 2000 / long)), c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
  g.filter = "grayscale(1) contrast(1.25)";
  g.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return c;
}

/** 사진을 읽어 예매번호를 돌려준다. 못 찾으면 null. 글자를 읽는 프로그램은 처음 쓸 때만 내려받는다 */
export async function readTicket(file: File, onProgress: (ratio: number) => void): Promise<string | null> {
  const [{ createWorker }, canvas] = await Promise.all([import("tesseract.js"), prepare(file)]);
  const worker = await createWorker("eng", 1, {
    workerPath: "/ocr/worker.min.js", corePath: "/ocr", langPath: "/ocr",
    logger: (m) => { if (m.status === "recognizing text") onProgress(m.progress); },
  });
  try {
    return ticketNoFrom((await worker.recognize(canvas)).data.text);
  } finally {
    canvas.width = 0;
    await worker.terminate();
  }
}
