import { useEffect, useState } from 'react'

const PIECES = [
  { id: 'opposition', n: '01', title: 'Opposition report', text: 'Arsenal\'s next opponent, broken down from live match data: shape, form, when they score and concede, key players and a game plan.', live: true },
  { id: 'post-match', n: '02', title: 'Post-match report', text: 'What happened and why: xG story, pressing, key moments and what to fix.' },
  { id: 'scouting', n: '03', title: 'Player scouting report', text: 'One target, one page: role fit, strengths, risks, contract and value.' },
  { id: 'recruitment', n: '04', title: 'Recruitment shortlist', text: 'Three players for one position, compared side by side, with a recommendation.' },
  { id: 'set-pieces', n: '05', title: 'Set-piece study', text: 'How one team scores and concedes from corners and free kicks.' },
  { id: 'xg', n: '06', title: 'Beyond the Shot', text: 'A relational graph framework for contextually accurate expected goals. Original research.' },
]

const STAT_LABELS = [
  ['BALL_POSSESSION', 'Possession %'], ['SHOTS_TOTAL', 'Shots'], ['SHOTS_ON_TARGET', 'Shots on target'],
  ['DANGEROUS_ATTACKS', 'Dangerous attacks'], ['CORNERS', 'Corners'], ['PASSES', 'Passes'],
  ['SUCCESSFUL_PASSES_PERCENTAGE', 'Pass accuracy %'], ['TACKLES', 'Tackles'], ['INTERCEPTIONS', 'Interceptions'],
  ['FOULS', 'Fouls'], ['YELLOWCARDS', 'Yellow cards'], ['OFFSIDES', 'Offsides'], ['SAVES', 'Saves'],
]
const WINDOWS = ['1-15', '16-30', '31-45', '46-60', '61-75', '76-90+']

const fmtDate = s => s ? new Date(s.replace(' ', 'T') + 'Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

function useRoute() {
  const [r, setR] = useState(location.hash.slice(2) || '')
  useEffect(() => { const f = () => { setR(location.hash.slice(2) || ''); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return r
}

export default function App() {
  const route = useRoute()
  return route === 'opposition' ? <Opposition /> : <Home />
}

function Home() {
  return (
    <main className="home">
      <header className="hero">
        <div className="kicker">Football analysis portfolio</div>
        <h1>Melo Doumani</h1>
        <p className="lede">Analyst work built on live match data, with the reasoning shown. Twenty years as a writer, fifteen of them on football, now turning the numbers into decisions.</p>
      </header>
      <section className="pieces">
        {PIECES.map(p => (
          <a key={p.id} className={`piece ${p.live ? 'live' : ''}`} href={p.live ? `#/${p.id}` : undefined}>
            <span className="pn">{p.n}</span>
            <h2>{p.title}</h2>
            <p>{p.text}</p>
            <span className="pstate">{p.live ? 'Open report →' : 'In production'}</span>
          </a>
        ))}
      </section>
      <footer className="foot">melo@thereflectivefootball.com</footer>
    </main>
  )
}

function Opposition() {
  const [d, setD] = useState(null), [err, setErr] = useState(null)
  useEffect(() => {
    const qs = new URLSearchParams(location.search)
    fetch(`/api/report?team=${encodeURIComponent(qs.get('team') || 'Arsenal')}${qs.get('opp') ? `&opp=${encodeURIComponent(qs.get('opp'))}` : ''}`)
      .then(r => r.json()).then(j => j.error ? Promise.reject(j.error) : setD(j))
      .catch(async e => {
        if (import.meta.env.DEV) { const m = await import('./dev-mock.json'); return setD(m.default) }
        setErr(String(e))
      })
  }, [])
  if (err) return <main className="report"><a className="back" href="#/">← Portfolio</a><div className="slide"><h2>Report unavailable</h2><p className="muted">{err}</p></div></main>
  if (!d) return <main className="report"><a className="back" href="#/">← Portfolio</a><div className="loading">Pulling the latest match data…</div></main>
  const o = d.opponent.name
  return (
    <main className="report">
      <nav className="bar"><a className="back" href="#/">← Portfolio</a><button className="print" onClick={() => print()}>Save as PDF</button></nav>

      <section className="slide cover">
        <div className="kicker">Opposition report</div>
        <div className="crests">
          {d.opponent.logo && <img src={d.opponent.logo} alt="" />}
          <h1>{o}</h1>
        </div>
        {d.nextFixture && <p className="fixture">Next: {d.nextFixture.home === d.team.name ? `${d.team.name} v ${o}` : `${o} v ${d.team.name}`} · {fmtDate(d.nextFixture.date)}{d.nextFixture.league ? ` · ${d.nextFixture.league}` : ''}</p>}
        <p className="muted">Prepared for {d.team.name} · based on {o}'s last {d.matches.length} matches · data: Sportmonks · updated {fmtDate(d.generatedAt.slice(0, 10) + ' 00:00')}</p>
      </section>

      <Slide n="1" title="Key findings">
        <ul className="findings">{d.findings.map((f, i) => <li key={i}>{f}</li>)}</ul>
      </Slide>

      <Slide n="2" title="Form">
        <div className="form-strip">{d.matches.map(m => <span key={m.id} className={`res ${m.result}`}>{m.result}</span>)}</div>
        <table className="results"><tbody>
          {d.matches.slice().reverse().map(m => (
            <tr key={m.id}><td className="muted">{fmtDate(m.date)}</td><td>{m.venue === 'home' ? 'v' : '@'} {m.opp}</td><td className={`score ${m.result}`}>{m.gf}–{m.ga}</td><td className="muted">{m.formation || ''}</td></tr>
          ))}
        </tbody></table>
      </Slide>

      <Slide n="3" title="Shape and usual XI">
        {d.mainFormation ? <>
          <p className="muted">Most used: <b>{d.mainFormation}</b>{Object.keys(d.formations).length > 1 ? ` · also ${Object.entries(d.formations).filter(([f]) => f !== d.mainFormation).map(([f, c]) => `${f} (${c})`).join(', ')}` : ''}</p>
          <Pitch xi={d.xi} />
        </> : <p className="muted">No formation data in this window.</p>}
      </Slide>

      <Slide n="4" title="When the goals happen">
        <WindowChart data={d.goalsByWindow} />
        <div className="legend"><span className="lg for" /> Scored <span className="lg ag" /> Conceded</div>
      </Slide>

      <Slide n="5" title="How they score and concede">
        <div className="two">
          <Breakdown title="Scored" data={d.goalTypes} cls="for" />
          <Breakdown title="Conceded" data={d.concededTypes} cls="ag" />
        </div>
        <p className="muted small">First goal of the game: they scored it {d.firstGoal.for}x, conceded it {d.firstGoal.against}x.</p>
      </Slide>

      <Slide n="6" title="The numbers, per match">
        <StatBars f={d.statsFor} a={d.statsAgainst} name={o} />
      </Slide>

      <Slide n="7" title="Key players">
        <div className="two">
          <div><h3>Goals</h3>{d.scorers.length ? d.scorers.map(s => <Row key={s.name} k={s.name} v={s.goals} />) : <p className="muted">No scorers recorded.</p>}</div>
          <div><h3>Most starts</h3>{d.starters.slice(0, 8).map(s => <Row key={s.name} k={s.name} v={`${s.starts}/${d.matches.length}`} />)}</div>
        </div>
      </Slide>

      <Slide n="8" title={`How ${d.team.name} beat them`}>
        <ul className="plan">{gamePlan(d).map((p, i) => <li key={i}>{p}</li>)}</ul>
        <p className="muted small">Starting points drawn from the data. The final plan is set with the coaching staff after the video review.</p>
      </Slide>

      <Slide n="9" title="Video">
        <p className="muted">Three to five annotated clips go here: build-up pattern, pressing trigger, defensive weakness, set piece.</p>
      </Slide>
    </main>
  )
}

function gamePlan(d) {
  const out = [], ag = d.goalsByWindow.against, fo = d.goalsByWindow.for
  const sum = a => a.reduce((x, y) => x + y, 0)
  if (sum(ag) && (ag[4] + ag[5]) / sum(ag) >= 0.4) out.push('Keep the tempo high after the hour and bring fresh legs on around 60 minutes to attack their late drop.')
  if (sum(ag) && (ag[0] + ag[1]) / sum(ag) >= 0.4) out.push('Start fast: press from the first whistle while they are still settling.')
  if (sum(fo) && (fo[4] + fo[5]) / sum(fo) >= 0.4) out.push('Do not sit on a lead: their goals come late, so keep the ball and the shape until the end.')
  const pos = d.statsFor.BALL_POSSESSION
  if (pos >= 55) out.push('Let them have the ball in their own half and set pressing traps on the side where they build most.')
  if (pos != null && pos <= 45) out.push('Expect a low block and quick counters: keep a rest-defence of three behind the ball when we attack.')
  if (d.scorers[0]) out.push(`Plan around ${d.scorers[0].name}: limit service to him rather than man-marking him out of the game.`)
  const pens = d.goalTypes['Penalty'] || 0
  if (pens >= 2) out.push('Defend the box without lunging: they win and score penalties.')
  if (!out.length) out.push('No single pattern dominates the data: the plan comes from the video review.')
  return out
}

function Slide({ n, title, children }) {
  return <section className="slide"><div className="sn">{n}</div><h2>{title}</h2>{children}</section>
}
function Row({ k, v }) { return <div className="row"><span>{k}</span><b>{v}</b></div> }

function Pitch({ xi }) {
  const rows = {}
  for (const p of xi) { const [r, c] = p.field.split(':').map(Number); (rows[r] = rows[r] || []).push({ ...p, c }) }
  const rk = Object.keys(rows).map(Number).sort((a, b) => a - b), W = 320, H = 440
  return (
    <svg className="pitch" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Usual starting eleven">
      <rect x="6" y="6" width={W - 12} height={H - 12} rx="6" className="turf" />
      <line x1="6" y1={H / 2} x2={W - 6} y2={H / 2} className="ln" />
      <circle cx={W / 2} cy={H / 2} r="40" className="ln" fill="none" />
      <rect x={W / 2 - 80} y={H - 70} width="160" height="64" className="ln" fill="none" />
      <rect x={W / 2 - 80} y="6" width="160" height="64" className="ln" fill="none" />
      {rk.map((r, ri) => {
        const ps = rows[r].sort((a, b) => a.c - b.c), y = H - 40 - ri * ((H - 80) / Math.max(1, rk.length - 1))
        return ps.map((p, i) => {
          const x = W / (ps.length + 1) * (i + 1), last = p.name.split(' ').slice(-1)[0]
          return <g key={p.field}><circle cx={x} cy={y} r="13" className="dot" /><text x={x} y={y + 28} className="pname">{last}</text></g>
        })
      })}
    </svg>
  )
}

function WindowChart({ data }) {
  const max = Math.max(1, ...data.for, ...data.against)
  return (
    <div className="wchart">{WINDOWS.map((w, i) => (
      <div key={w} className="wcol">
        <div className="wbars"><div className="wb for" style={{ height: `${data.for[i] / max * 100}%` }}><i>{data.for[i] || ''}</i></div><div className="wb ag" style={{ height: `${data.against[i] / max * 100}%` }}><i>{data.against[i] || ''}</i></div></div>
        <small>{w}</small>
      </div>))}
    </div>
  )
}

function Breakdown({ title, data, cls }) {
  const rows = Object.entries(data).sort((a, b) => b[1] - a[1]), tot = rows.reduce((s, [, v]) => s + v, 0)
  return (
    <div><h3>{title} <span className="muted">({tot})</span></h3>
      {rows.length ? rows.map(([k, v]) => <div key={k} className="bd"><span>{k}</span><div className="bdbar"><div className={cls} style={{ width: `${v / tot * 100}%` }} /></div><b>{v}</b></div>) : <p className="muted">None.</p>}
    </div>
  )
}

function StatBars({ f, a, name }) {
  const rows = STAT_LABELS.filter(([k]) => f[k] != null)
  if (!rows.length) return <p className="muted">No match statistics in this window.</p>
  return (
    <div className="stats">
      <div className="shead"><span>{name}</span><span /><span>Opponents</span></div>
      {rows.map(([k, label]) => {
        const x = f[k], y = a[k] ?? 0, t = (x + y) || 1
        return <div key={k} className="srow"><b>{x}</b><div className="sbar"><div className="for" style={{ width: `${x / t * 100}%` }} /><div className="ag" style={{ width: `${y / t * 100}%` }} /><span>{label}</span></div><b>{a[k] ?? '–'}</b></div>
      })}
    </div>
  )
}
