/** 받침이 있으면 앞의 조사, 없으면 뒤의 조사를 붙인다. 숫자와 한글로 끝나는 말만 다룬다. */
export function josa(word: string, withFinal: string, without: string) {
  const c = word.trim().at(-1) ?? "";
  const code = c.charCodeAt(0);
  const final = code >= 0xac00 && code <= 0xd7a3 ? (code - 0xac00) % 28 > 0 : "013678".includes(c);
  return word + (final ? withFinal : without);
}
