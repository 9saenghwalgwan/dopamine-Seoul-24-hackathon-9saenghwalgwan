import assert from "node:assert/strict";
import { test } from "node:test";
import { ticketNoFrom } from "./ticketPhoto.ts";

test("표 사진: 예매번호를 고르고 전화번호, 날짜, 금액, 사업자번호는 고르지 않는다", () => {
  assert.equal(ticketNoFrom("2026-12-19 18:30\nTEL 010-1234-5678\nBooking No. T1234567890\n25,000"), "T1234567890");
  assert.equal(ticketNoFrom("예매번호 1234-5678-90\n1588-7890"), "1234567890");
  assert.equal(ticketNoFrom("Reservation\nM 2012 3456 78\n123-45-67890"), "M2012345678");
  assert.equal(ticketNoFrom("987654321098\nNo. 20987654321"), "20987654321");
  for (const x of ["", "20261219", "2026-12-19 1830", "02-123-4567", "010-1234-5678", "1588-7890", "123-45-67890", "15,000,000", "3루 205블록 12열 7번"]) assert.equal(ticketNoFrom(x), null, x);
});
