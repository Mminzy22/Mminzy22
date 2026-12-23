// README에 들어가는 그림을 만든다. 실행: node build.mjs
// 자격증은 CERTS, 논문과 포스터는 PAPERS, 기술은 STACK, 프로젝트는 PJ와 ROW를 고친 뒤 다시 실행하고 assets까지 커밋한다.
import { mkdirSync, writeFileSync } from "node:fs"

const T = {
  dark: { bg: "#090c11", panel: "#141a22", panel2: "#1d2530", line: "#2c3642", fg: "#eef3f8", dim: "#b4bfca", mute: "#8995a1", acc: "#e58a92", star: "#c9d6e2" },
  light: { bg: "#e4e8ec", panel: "#eef1f4", panel2: "#dde2e7", line: "#bcc5ce", fg: "#10161d", dim: "#2f3842", mute: "#55616d", acc: "#8f2438", star: "#4a5764" },
}
const SANS = `-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Segoe UI','Malgun Gothic','Noto Sans KR',sans-serif`
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
const t = (x, y, s, z, fill, o = "") => `<text x="${x}" y="${y}" font-size="${z}" fill="${fill}" ${o}>${esc(s)}</text>`
const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" font-family="${SANS}"><style>.tw{animation:tw 5s ease-in-out infinite}.sg{stroke-dasharray:14 400;animation:sg 6s linear infinite}@keyframes tw{50%{opacity:.35}}@keyframes sg{from{stroke-dashoffset:414}to{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){.tw,.sg{animation:none}.sg{opacity:0}}</style>${body}</svg>`

// 별자리 그래프: 고정된 씨앗으로 점을 뿌리고 가까운 점끼리 잇는다
function graph(c, x0, y0, w, h, n, seed, hub = true) {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const p = []; let tries = 0
  while (p.length < n && tries++ < 4000) { const q = { x: x0 + r() * w, y: y0 + r() * h }; if (p.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > Math.sqrt((w * h) / n) * 0.62)) p.push(q) }
  const e = new Set(); p.forEach((a, i) => p.map((b, j) => [Math.hypot(a.x - b.x, a.y - b.y), j]).sort((m, k) => m[0] - k[0]).slice(1, 4).forEach(([, j]) => e.add([Math.min(i, j), Math.max(i, j)].join())))
  const f = (v) => v.toFixed(1); let o = ""
  const es = [...e].map((k) => k.split(",").map(Number))
  for (const [a, b] of es) o += `<path d="M${f(p[a].x)} ${f(p[a].y)}L${f(p[b].x)} ${f(p[b].y)}" stroke="${c.mute}" stroke-opacity=".42" fill="none"/>`
  es.filter((_, i) => i % 4 === 0).forEach(([a, b], i) => (o += `<path class="sg" style="animation-delay:-${i * 1.3}s" d="M${f(p[a].x)} ${f(p[a].y)}L${f(p[b].x)} ${f(p[b].y)}" stroke="${c.acc}" stroke-width="1.6" fill="none"/>`))
  const deg = p.map((_, i) => es.filter((k) => k.includes(i)).length), top = deg.indexOf(Math.max(...deg))
  p.forEach((q, i) => { const m = hub && i === top; o += `<circle ${m ? "" : `class="tw" style="animation-delay:-${(i * 0.7).toFixed(1)}s"`} cx="${f(q.x)}" cy="${f(q.y)}" r="${m ? 5.5 : 1.6 + deg[i] * 0.45}" fill="${m ? c.acc : c.star}"/>` })
  return o
}

// 프로젝트마다 다른 작은 그림(96x56)
const box = (c, x, y, w, h, hot) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${hot ? c.acc : c.panel2}" stroke="${hot ? c.acc : c.mute}"/>`
const ln = (c, d) => `<path d="${d}" stroke="${c.mute}" fill="none"/>`
const art = {
  aiops: (c) => ln(c, "M28 28H48M48 9V47M48 9H66M48 28H66M48 47H66") + box(c, 4, 16, 24, 24, 1) + box(c, 66, 2, 26, 14) + box(c, 66, 21, 26, 14) + box(c, 66, 40, 26, 14),
  rag: (c) => box(c, 4, 4, 34, 48) + ln(c, "M10 14H32M10 22H32M10 30H26M10 38H32M38 28H58") + `<circle cx="66" cy="28" r="7" fill="${c.acc}"/>` + ln(c, "M71 23L84 12M71 33L84 44M73 28H88") + [[86, 10], [90, 28], [86, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c.star}"/>`).join(""),
  sim: (c) => `<path d="M2 30L10 18 18 38 26 12 34 34 42 28" stroke="${c.acc}" stroke-width="2" fill="none" stroke-linejoin="round"/>` + ln(c, "M44 28H58") + [4, 22, 40].map((y) => box(c, 60, y, 32, 13)).join(""),
  kick: (c) => `<rect x="4" y="4" width="88" height="48" rx="3" fill="${c.panel2}" stroke="${c.mute}"/>` + ln(c, "M48 4V52M4 18H16V38H4M92 18H80V38H92") + `<circle cx="48" cy="28" r="9" fill="none" stroke="${c.mute}"/><circle cx="48" cy="28" r="4" fill="${c.acc}"/>`,
  ainfo: (c) => `<rect x="4" y="4" width="54" height="22" rx="4" fill="${c.panel2}" stroke="${c.mute}"/><rect x="34" y="32" width="58" height="20" rx="4" fill="${c.acc}"/>` + ln(c, "M12 12H48M12 18H38"),
  intv: (c) => `<rect x="4" y="6" width="88" height="44" rx="3" fill="${c.panel2}" stroke="${c.mute}"/>` + ln(c, "M12 18H60M12 26H50") + `<path d="M12 38l6 5 12-11" stroke="${c.acc}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
}

const PJ = [
  { k: "aiops", n: "AIOps 에이전트", when: "2026.03 – 2026.11", s: ["LangGraph", "FastAPI", "MCP"] },
  { k: "rag", n: "문서 RAG 플랫폼", when: "2026.11 – 진행 중", s: ["FastAPI", "LightRAG", "pgvector"] },
  { k: "sim", n: "시뮬레이터 파이프라인", when: "2026.07 – 2026.09", s: ["Kafka", "HDFS", "Hive"] },
  { k: "kick", n: "Kickytime", when: "2025.08", s: ["Spring Boot", "AWS ECS"] },
  { k: "ainfo", n: "AInfo", when: "2025.02 – 2025.03", s: ["Django", "Celery", "CrewAI"] },
  { k: "intv", n: "면접 챗봇", when: "2025.02", s: ["LangChain", "PostgreSQL"] },
]
const STACK = [["언어", ["Python", "Java"]], ["AI", ["LangGraph", "LangChain", "LightRAG", "Ragas", "LangSmith", "Phoenix"]], ["백엔드", ["FastAPI", "MCP", "Django", "Spring Boot", "Kafka"]], ["데이터", ["PostgreSQL", "pgvector", "OpenSearch", "Redis", "HDFS", "Hive"]], ["인프라", ["Docker", "AWS", "GitHub Actions", "Nginx"]]]

const clear = (c) => ({ ...c, panel2: "none" })
const intro4 = { w: 840, h: 200, f: (c) => svg(840, 200, "박민지. AI 에이전트, 백엔드, 인프라", graph(c, 440, 10, 390, 180, 26, 77) + t(0, 50, "AI 에이전트 · 백엔드 · 인프라", 15, c.acc, 'font-weight="600"') + t(1, 106, "박민지", 50, c.fg, 'font-weight="800" letter-spacing="-2"') + t(0, 146, "LLM 에이전트와 문서 검색 파이프라인을 만들고", 15, c.dim) + t(0, 169, "데이터 적재와 운영까지 함께 다룹니다.", 15, c.dim)) }
const intro4M = { w: 400, h: 300, f: (c) => svg(400, 300, "박민지. AI 에이전트, 백엔드, 인프라", graph(c, 6, 10, 388, 108, 16, 41) + t(0, 164, "AI 에이전트 · 백엔드 · 인프라", 17, c.acc, 'font-weight="600"') + t(1, 216, "박민지", 50, c.fg, 'font-weight="800" letter-spacing="-2"') + t(0, 256, "LLM 에이전트와 문서 검색 파이프라인을", 17, c.dim) + t(0, 281, "만들고 데이터 적재와 운영까지 다룹니다.", 17, c.dim)) }
// 진행 중인 것 먼저, 그다음 시작한 때가 최근인 순
const ROW = [["rag", "문서 파싱부터 검색, 평가까지"], ["sim", "구성이 바뀌는 시계열을 검증해 적재"], ["aiops", "말로 묻고, 승인한 조치만 실행"], ["kick", "풋살 매칭. 팀장, AWS 인프라와 CI/CD"], ["ainfo", "공공서비스 추천 챗봇. 배포, 에이전트"], ["intv", "기술 면접 연습 챗봇. DB 설계"]]
const span = (s) => s.replace(/^(\d{4})\.(\d\d) – \1\./, "$1.$2 – ")
const cell = (w, k, d) => { const p = PJ.find((x) => x.k === k); return { w, h: 100, f: (c) => svg(w, 100, `${p.n}, ${p.when}. ${d}. ${p.s.join(", ")}`, `<path d="M0 .5H${w}" stroke="${c.line}"/><g transform="translate(0 26) scale(.78)">${art[k](clear(c))}</g>` + t(92, 34, p.n, 17, c.fg, 'font-weight="700"') + (p.when.endsWith("진행 중") ? `<circle class="tw" cx="${w - 54}" cy="29.5" r="4" fill="${c.acc}"/>` + t(w - 2, 34, "진행 중", 12.5, c.acc, 'text-anchor="end" font-weight="700"') + t(w - 2, 58, p.when.split(" – ")[0] + " –", 12, c.mute, 'text-anchor="end"') : t(w - 2, 34, span(p.when), 12, c.mute, 'text-anchor="end"')) + t(92, 58, d, 14, c.dim) + t(92, 80, p.s.join(" · "), 12.5, c.mute)) } }
// 기술: 분야마다 굵은 윗줄이 있는 세로 칸. 휴대폰은 두 칸씩
const skills = (w, cols) => {
  const gap = 20, cw = (w - gap * (cols - 1)) / cols, lh = 25, ys = []; let y = 0
  for (let r = 0; r < STACK.length; r += cols) { ys.push(y); y += 58 + Math.max(...STACK.slice(r, r + cols).map(([, l]) => l.length)) * lh + 14 }
  return { w, h: y, f: (c) => svg(w, y, "기술. " + STACK.map(([k, l]) => k + ": " + l.join(", ")).join(". "), STACK.map(([k, l], n) => { const x = (n % cols) * (cw + gap), y0 = ys[Math.floor(n / cols)]; return `<rect x="${x}" y="${y0}" width="${cw}" height="2" fill="${c.fg}"/>` + t(x, y0 + 30, k, 15.5, c.fg, 'font-weight="700"') + l.map((s, q) => t(x, y0 + 60 + q * lh, s, 14.5, c.dim)).join("") }).join("")) }
}
// 논문, 포스터, 자격증: 선으로 그린 그림이 있는 세 칸
const ICON = {
  paper: (c) => `<path d="M6 3H30L42 15V55H6ZM30 3V15H42" fill="none" stroke="${c.mute}" stroke-width="1.4" stroke-linejoin="round"/>` + ln(c, "M14 34H34M14 41H34M14 48H26") + `<rect x="14" y="20" width="12" height="5" fill="${c.acc}"/>`,
  poster: (c) => `<path d="M2 5H58V45H2ZM30 45V50M20 57L30 50 40 57" fill="none" stroke="${c.mute}" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 34L19 22 28 30 38 15 51 25" fill="none" stroke="${c.acc}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`,
  cert: (c) => `<path d="M17 36L12 57 25 50 38 57 33 36" fill="none" stroke="${c.mute}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="25" cy="21" r="18" fill="none" stroke="${c.mute}" stroke-width="1.4"/><path d="M17 21l6 6 11-12" fill="none" stroke="${c.acc}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
}
// 최근 것을 맨 위에. 한 줄만 더하면 아래로 늘어난다
const PAPERS = [["paper", "논문", "2026", ["원전 사건보고의 원인", "자동분류와 유사사건 검색"], "에너지공학 35(4)"], ["poster", "포스터", "2026", ["시뮬레이터 시계열의", "Long/Wide 스키마 안정성"], "한국에너지학회 추계학술발표회"]]
const CERTS = [["정보처리기사", "2026.06"]]
const papersH = PAPERS.length * 122, certsH = (l) => 44 + l.length * 30
const papers = (w, h) => ({ w, h, f: (c) => svg(w, h, PAPERS.map((r) => `${r[1]} ${r[2]}: ${r[3].join(" ")}, ${r[4]}`).join(". "), PAPERS.map(([k, n, d, l, s], q) => { const y = q * 122; return `<path d="M0 ${y + 0.5}H${w}" stroke="${c.line}"/><g transform="translate(4 ${y + 24}) scale(.92)">${ICON[k](c)}</g>` + t(92, y + 34, n, 13.5, c.acc, 'font-weight="700"') + t(w - 2, y + 34, d, 12.5, c.mute, 'text-anchor="end"') + l.map((a, z) => t(92, y + 58 + z * 22, a, 15.5, c.fg, 'font-weight="700"')).join("") + t(92, y + 58 + l.length * 22, s, 13, c.mute) }).join("")) })
const certs = (w, h, list) => ({ w, h, f: (c) => svg(w, h, "자격증. " + list.map((r) => r.join(" ")).join(", "), `<path d="M0 .5H${w}" stroke="${c.line}"/><g transform="translate(8 24) scale(.92)">${ICON.cert(c)}</g>` + t(92, 34, "자격증", 13.5, c.acc, 'font-weight="700"') + list.map(([n, d], q) => { const y = q * 30 + 22; return t(92, y + 38, n, 15.5, c.fg, 'font-weight="700"') + t(w - 2, y + 38, d, 12.5, c.mute, 'text-anchor="end"') }).join("")) })
const intro4L = { w: 620, h: 200, f: (c) => svg(620, 200, "박민지. AI 에이전트, 백엔드, 인프라", graph(c, 344, 10, 270, 180, 20, 77) + t(0, 50, "AI 에이전트 · 백엔드 · 인프라", 15, c.acc, 'font-weight="600"') + t(1, 106, "박민지", 50, c.fg, 'font-weight="800" letter-spacing="-2"') + t(0, 146, "LLM 에이전트와 문서 검색 파이프라인을 만들고", 15, c.dim) + t(0, 169, "데이터 적재와 운영까지 함께 다룹니다.", 15, c.dim)) }

// PC에서는 정해진 크기로 두 단. 그림 오른쪽에 6px를 비워 단 사이를 벌린다
const pad = (a) => ({ w: a.w + 6, h: a.h, f: (c) => a.f(c).replace(`viewBox="0 0 ${a.w} ${a.h}" width="${a.w}"`, `viewBox="0 0 ${a.w + 6} ${a.h}" width="${a.w + 6}"`) })
// 그보다 좁은 화면에서는 한 단. 원래 크기를 크게 적어 두면 GitHub가 화면 폭에 맞춰 줄이므로 항상 폭을 채운다
const fill = (a) => ({ ...a, f: (c) => a.f(c).replace(`width="${a.w}" height="${a.h}"`, `width="2000" height="${Math.round((2000 * a.h) / a.w)}"`) })
const HR = Math.max(papersH, certsH(CERTS))
const A = { intro: intro4, skills: skills(840, 5), papers: pad(papers(410, HR)), certs: pad(certs(410, HR, CERTS)) }
ROW.forEach(([k, d]) => (A["row-" + k] = pad(cell(410, k, d))))
// s: 일반 휴대폰, m: 폴드 바깥 화면처럼 넓은 휴대폰, l: 폴드 안쪽 화면과 태블릿
for (const [z, w, intro, cols] of [["s", 360, intro4M, 2], ["m", 460, intro4M, 3], ["l", 620, intro4L, 5]]) {
  const B = { intro, skills: skills(w, cols), papers: papers(w, papersH), certs: certs(w, certsH(CERTS) + 26, CERTS) }
  ROW.forEach(([k, d]) => (B["row-" + k] = cell(w, k, d)))
  for (const k in B) A[`${k}-${z}`] = fill(B[k])
}

const dir = new URL("assets/", import.meta.url)
mkdirSync(dir, { recursive: true })
for (const [k, a] of Object.entries(A)) for (const m of ["light", "dark"]) writeFileSync(new URL(`${k}-${m}.svg`, dir), a.f(T[m]) + "\n")
