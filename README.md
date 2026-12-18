<p align="center">
  <a href="https://golmok-jeomdeung.vercel.app"><img src="docs/images/cover.jpg" alt="골목점등. 야구가 끝난 밤, 골목에 불이 켜지기까지" width="100%"></a>
</p>

<h1 align="center">골목점등</h1>

<p align="center">
  <b>야구 경기가 끝난 밤, 일찍 닫던 골목 식당을 늦게까지 열게 하는 서비스</b><br>
  사장님은 야구 이벤트를 걸고, 손님은 그 장면을 함께 기다리다 가게로 갑니다.
</p>

<p align="center">
  <a href="https://golmok-jeomdeung.vercel.app/app/"><b>▶ 바로 체험하기</b></a> ·
  <a href="https://golmok-jeomdeung.vercel.app/story/">2분 30초 이야기 보기</a> ·
  <a href="https://golmok-jeomdeung.vercel.app/about/">소개와 데이터 출처</a><br>
  <sub>로그인과 설치 없이 열립니다 · 2026 서울 야간경제 활성화 해커톤(Dopamine Seoul 24) 본선 · 팀 9생활관</sub>
</p>

---

## 왜 만들었나요?

**밤에 사람은 있는데, 골목 식당은 일찍 불을 끕니다.**

- 프로야구 경기 날 밤 10시대, 고척돔 앞 동네에는 평소보다 사람이 **약 6,300명 더** 많습니다(2026년 10월 7일 경기를 전날까지의 자료만으로 예측해 본 값. 실제 집계는 약 6,800명).
- 그런데 고척1·2동 식당의 저녁 결제 100건당 밤(9~12시) 결제는 **13건**입니다. 서울 평균 **26건**의 절반입니다.

사장님은 손님이 올지 몰라 일찍 닫고, 손님은 갈 곳이 마땅치 않아 집으로 갑니다. 골목점등은 **사장님에게는 열어도 될 근거를, 손님에게는 골목에 들를 이유를** 줍니다.

<sub>6,300명은 동네 전체에서 늘어난 인구이며 가게 손님 수가 아닙니다. 자료: 서울 열린데이터광장 OA-23016, OA-22175. 기간은 <a href="#서울-열린데이터를-이렇게-썼습니다">아래 표</a>에 있습니다.</sub>

## 이렇게 작동합니다

> "홈런이 나오면 닭꼬치 1개!" 사장님이 건 약속 하나로, 손님은 경기를 더 재미있게 보고 가게는 올 손님을 미리 압니다.

### 손님: 응모하고, 함께 기다리고, 가게로 갑니다

<table>
  <tr>
    <th align="center" valign="top" width="25%">1. 응모</th>
    <th align="center" valign="top" width="25%">2. 함께 기다리기</th>
    <th align="center" valign="top" width="25%">3. 조건 달성, 방문 확정</th>
    <th align="center" valign="top" width="25%">4. QR 인증, 혜택 받기</th>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/images/guest-1-join.jpg" alt="홈런이 나오면 닭꼬치 1개를 주는 이벤트에 응모하는 화면" width="100%"></td>
    <td align="center" valign="top"><img src="docs/images/guest-2-live.jpg" alt="가상 경기 중계와 응모한 조건의 진행도" width="100%"></td>
    <td align="center" valign="top"><img src="docs/images/guest-3-hit.jpg" alt="홈런이 나와 방문 확정 단추가 켜진 화면" width="100%"></td>
    <td align="center" valign="top"><img src="docs/images/guest-4-benefit.jpg" alt="가게에서 인증하고 기본 혜택과 조건 혜택을 받은 화면" width="100%"></td>
  </tr>
  <tr>
    <td align="center" valign="top">지도에서 마음에 드는 이벤트를 고릅니다</td>
    <td align="center" valign="top">중계를 보며 조건이 이뤄지길 기다립니다</td>
    <td align="center" valign="top">정해진 시간 안에 <b>방문 확정</b>을 누릅니다</td>
    <td align="center" valign="top">조건이 안 이뤄져도 기본 혜택은 받습니다</td>
  </tr>
</table>

### 사장님: 손해인지 먼저 보고, 열지 말지 정합니다

<table>
  <tr>
    <th align="center" valign="top" width="25%">1. 몇 시까지 열까</th>
    <th align="center" valign="top" width="25%">2. 어떤 이벤트를 걸까</th>
    <th align="center" valign="top" width="25%">3. 몇 명이 올까</th>
    <th align="center" valign="top" width="25%">4. 얼마가 남았나</th>
  </tr>
  <tr>
    <td align="center" valign="top"><img src="docs/images/owner-1-prepare.jpg" alt="닫는 시각마다 몇 테이블부터 남는지 비교하는 화면" width="100%"></td>
    <td align="center" valign="top"><img src="docs/images/owner-2-event.jpg" alt="이벤트를 걸었을 때 남는 돈을 미리 계산한 화면" width="100%"></td>
    <td align="center" valign="top"><img src="docs/images/owner-3-guests.jpg" alt="온다고 한 손님 수와 도착한 손님 목록" width="100%"></td>
    <td align="center" valign="top"><img src="docs/images/owner-4-result.jpg" alt="경기가 끝난 뒤 남은 돈을 보여 주는 화면" width="100%"></td>
  </tr>
  <tr>
    <td align="center" valign="top">닫는 시각마다 <b>몇 테이블부터 남는지</b> 비교합니다</td>
    <td align="center" valign="top">혜택을 주고도 <b>얼마가 남는지</b> 보고 올립니다</td>
    <td align="center" valign="top">방문을 확정한 손님 수를 보고 준비합니다</td>
    <td align="center" valign="top">결과를 기록해 다음 예상에 씁니다</td>
  </tr>
</table>

컴퓨터가 서툰 사장님도 쓸 수 있게, 화면마다 할 일 하나만 크게 보여 줍니다. 처음 들어가면 캐릭터 점등이가 화면을 돌아다니며 예시 이벤트 하나를 함께 만들어 봅니다.

### 넓은 화면에서는 골목이 한눈에 보입니다

<img src="docs/images/web-map.jpg" alt="경인로47길 지도 위에 가게별 이벤트 포스터가 켜진 웹 화면" width="100%">

<sub>화면은 모두 2026년 12월 19일 배포된 앱을 직접 조작해 찍었습니다. 가게 이름은 실제지만 <b>모두 참여 전</b>이고, 이벤트·경기·손님·금액은 시연용 예시입니다. <a href="#실제와-예시를-구분했습니다">무엇이 실제인지 보기</a></sub>

## 무엇이 다른가요?

**쿠폰이 아니라 기대감을 줍니다.**

| | 흔히 보는 할인 쿠폰 | 골목점등 |
|---|---|---|
| **손님이 오는 이유** | 할인받으려고 | 같이 기다린 장면이 이뤄져서 |
| **시작되는 때** | 가게를 찾을 때 | 경기를 보는 동안 |
| **사장님의 판단** | 뿌린 뒤에 결과를 앎 | 걸기 전에 몇 테이블부터 남는지 앎 |
| **올 손님 수** | 알기 어려움 | 방문 확정 인원으로 미리 보임 |
| **효과 확인** | 방문까지 이어졌는지 알기 어려움 | QR 인증으로 실제 방문을 셈 |

비슷한 방식은 미국에서 먼저 쓰였습니다. 신시내티에서 투수들이 삼진 11개를 잡으면 관중에게 피자를 주는 행사의 쿠폰 사용률은 <b>79%</b>였습니다. 업계 평균은 1~2%입니다(행사 대행사의 [자체 발표](https://hyperdrivei.com/turning-stadium-fans-into-first-party-data-larosas-strikeouts-for-slices-wins-ama-pinnacle-award/)이며, 골목점등의 실적이 아닙니다).

**경기장에 못 가도, 늦게 알아도 참여할 수 있습니다.**

- **같이 보는 밤**: 표가 없어도 됩니다. 정해진 인원이 모이면 가게에서 처음부터 함께 경기를 봅니다.
- **늦참 환영**: 경기가 끝난 뒤에도 응모할 수 있는 가게가 있습니다.
- **단골 온도**: 가겠다고 한 약속을 지키면 오르고, 오지 않으면 내려갑니다. 사장님이 확정 인원을 믿고 준비하게 돕습니다.

## 3분 체험 순서

**[앱 열기](https://golmok-jeomdeung.vercel.app/app/)** (휴대폰과 PC 모두 됩니다)

1. 지도나 목록에서 이벤트를 하나 골라 **응모하기**를 누릅니다.
2. **경기 모의 시작**을 누릅니다. 96초짜리 가상 경기가 중계됩니다. **다음 장면**으로 빨리 넘길 수 있습니다.
3. 조건이 이뤄지면 **방문 확정**을 누르고, 경기가 끝나면 **방문 인증**을 합니다.
4. **사장님 모드**로 바꿔 몇 시까지 열지 정하고 이벤트를 걸어 봅니다. 올린 이벤트는 손님 지도에 나타납니다.

조건에 따라 이뤄지지 않는 이벤트도 있습니다. 그때는 방문하면 기본 혜택을 받습니다.

## 서울 열린데이터를 이렇게 썼습니다

서울 열린데이터광장 자료 **6종**을 씁니다. 실시간 도시데이터만 서버가 API로 바로 받고, 나머지는 팀이 미리 분석한 결과만 화면에 넣었습니다. 원자료는 저장소에 없습니다.

| 궁금한 것 | 자료 | 기간 |
|---|---|---|
| 경기 날 밤, 동네에 몇 명이 더 있을까? | 행정동별 생활인구(내국인) OA-23016 | 2026년 3월~10월 |
| 저녁 손님이 밤까지 이어지지 않는 골목은? | 상권분석서비스 추정매출(행정동) OA-22175 | 2025년 1~4분기 |
| 예측이 맞는지 지하철 이용객으로 확인하면? | 지하철 호선별 역별 승하차 OA-12914 | 2026년 8월 1일~10월 14일 |
| 근처에 다른 행사가 있을까? | 문화행사 정보 OA-23041 | 2026년 12월 17일 수집 |
| 골목에 어떤 음식점이 있을까? | 구로구 일반음식점 인허가 정보 OA-18668 | 가게 수와 건물 자리: 2026년 12월 15일 갱신분<br>앱 지도의 가게 이름과 위치: 12월 19일 받음 |
| 지금 고척돔 주변은 얼마나 붐빌까? | 실시간 도시데이터(인구) OA-21285 | 실시간, 5분마다 갱신 |

그 밖에 조건별 달성 확률은 KBO 홈페이지의 2026 정규시즌 고척 홈팀 기록(2026년 12월 18일 확인)으로 어림했습니다. 지도는 카카오맵과 © OpenStreetMap contributors(ODbL)를 씁니다.

## 실제와 예시를 구분했습니다

| 실제 | 시연용으로 지어낸 예시 |
|---|---|
| 위 표의 공공데이터와 분석 결과 | 이벤트, 혜택, 영업 시간, 응모 수와 정원 |
| 경인로47길 음식점의 이름과 위치 | 사장님 '연장순'과 '연장순 분식', 참가자 |
| 안우진, 박해민 선수의 이름 | 경기와 기록, 팀, 나머지 선수 |
| | 방문 비율, 혜택 비용, 남는 돈 계산의 기본값 |

- **가게와 제휴하지 않았습니다.** 지도의 실제 음식점은 모두 참여 전입니다. 그중 14곳에 예시 이벤트를 붙이고 '예시'라고 표시했습니다. 가게가 실제로 주는 혜택이 아닙니다. 카카오맵에 함께 보이는 다른 가게들도 같습니다.
- **선수·구단과 제휴하지 않았습니다.** 두 선수의 이름은 첫 화면의 이야기와 예시 이벤트, 중계에 나옵니다.
- **아직 실적은 없습니다.** 수수료, 광고, 기업 협업, 비시즌 모임은 본선 이후 계획이나 예시이고, 협의한 기업은 없습니다.

<details>
<summary>첫 화면 이야기 "공 하나"에 나오는 내용의 근거</summary>

- 신시내티 홈경기 장면: 투수들이 삼진 11개를 잡으면 관중이 피자를 받는 [실제 행사](https://www.larosas.com/pdf/reds/Strikeouts_For_Slices_Details_2024.pdf)를 새로 그렸습니다. 구단이나 피자 가게와 관계없습니다.
- 쿠폰 사용률: 100장 중 79장은 그 행사의 2025 시즌 값, 2장은 업계 평균 1~2%입니다. 둘 다 행사를 운영한 대행사의 [자체 발표](https://hyperdrivei.com/turning-stadium-fans-into-first-party-data-larosas-strikeouts-for-slices-wins-ama-pinnacle-award/)입니다.
- 동네 예상 매출(고척 1.6억 원, 잠실새내 5.3억 원): 팀이 어림한 전망이고 실적이 아닙니다.

</details>

---

## 개발자를 위한 안내

### 실행

```bash
npm install
npm run dev
```

`localhost:3000`에서 열립니다. 환경 변수 없이도 실행됩니다. `npm test`는 규칙, 계산, 서버 API를 확인합니다.

| 환경 변수 | 쓰는 곳 | 없으면 |
|---|---|---|
| `NEXT_PUBLIC_KAKAO_MAP_KEY` | `/app/`의 카카오맵 | OpenStreetMap으로 대신합니다 |
| `SEOUL_API_KEY` | 고척돔 실시간 혼잡도. 서버에서만 씁니다 | 혼잡도 칸만 비어 있습니다 |
| `DATABASE_URL` | 두 기기 체험의 Postgres | 개발 중에는 컴퓨터 안의 PGlite를 쓰고, 서버를 끄면 지워집니다 |

키는 `.env.local`과 Vercel 환경 변수에만 둡니다. 카카오맵은 쓰는 주소를 JavaScript SDK 도메인에 등록하고, 키를 바꾸면 다시 배포해야 합니다. 배포는 `npx vercel deploy --prod`로 하며, push로는 배포되지 않습니다.

### 화면과 코드

| 주소 | 내용 | 코드 |
|---|---|---|
| `/app/` | **시연용 앱.** 손님 화면과 사장님 모드. `?view=app`, `?view=web`으로 앱/웹 화면을 고릅니다. 상태는 이 기기에만 저장합니다 | `app/app/`, `components/jd/`, `lib/jd/` |
| `/` → `/story/` | 첫 화면 이야기. 1분 이야기와 "공 하나"(88초). 건너뛸 수 있습니다 | `public/story/` |
| `/about/` | 소개, 데이터 출처, 휴대폰으로 여는 QR | `app/about/` |
| `/owner/`, `/m/`, `/fan/` | 사장님과 손님이 **서로 다른 기기로 함께 체험**하는 화면 | `app/owner/`, `app/m/`, `app/fan/` |

<details>
<summary>두 기기로 함께 체험하기와 방 API</summary>

체험마다 방이 하나 생깁니다. `/owner/` 화면의 QR로 들어온 사람은 같은 방에서 같은 공약과 경기를 보고, 참여와 방문 확정이 2초 안팎으로 사장님 화면에 나타납니다.

- `POST /api/rooms/:id/`: 참여, 확정, 도착, 경기 시작 같은 행동을 보냅니다. 시간, 횟수, 권한 규칙은 서버가 다시 확인합니다.
- `GET /api/rooms/:id/`: 방의 지금 상태와 참여자를 받습니다.
- 인터넷이 끊기면 기기에 먼저 저장했다가 다시 보냅니다. DB가 없으면 혼자 체험만 됩니다.
- 로그인은 없습니다. 프로필은 응원 팀만 필수이고, 체험 기록은 7일 뒤 새 방이 만들어질 때 지웁니다.

내 컴퓨터에서는 사장님은 `localhost:3000`, 손님은 `127.0.0.1:3000`으로 열고 QR 주소에서 앞부분만 바꿉니다.

</details>

<details>
<summary>규칙과 계산이 있는 곳</summary>

- `lib/jd/model.ts`: `/app/`의 이벤트, 응모 규칙, 사장님 손익 계산, 가상 선수 이름
- `lib/jd/store.tsx`: `/app/`의 화면 상태
- `lib/promise.ts`: 방문 확정 30분, 도착 1시간, 단골 온도
- `lib/profit.ts`: 남는 돈과 가정
- `lib/game.ts`, `lib/gameScript.ts`: 가상 경기의 시각과 공약 판정, 경기 기록과 야구 규칙
- `lib/room.ts`: 방의 규칙. 브라우저와 서버가 함께 씁니다
- `lib/store.ts`: 두 기기 체험의 화면 상태와 서버 맞추기
- `lib/server/`: DB 표, 방 API, 실시간 혼잡도. 혼잡도는 요청이 실패하면 마지막 값을 측정 시각과 함께 보여 주고, 손익 계산에는 넣지 않습니다
- `scripts/alley.mjs`: 인허가 정보에서 골목 가게의 이름과 위치를 뽑습니다

</details>

### 쓴 도구

- Next.js, React, Leaflet, Postgres(`pg`, PGlite), qrcode-generator, tesseract.js(표 사진의 번호를 손님 기기 안에서 읽음), Vercel
- 글꼴: Pretendard, Do Hyeon, IBM Plex Sans KR
- 로고(야구공 등불)와 캐릭터 점등이: 팀이 방향을 정하고 AI 코딩 도구로 그린 SVG(`components/jd/Brand.tsx`, `public/icon.svg`)
- AI 코딩 도구: Claude Code
