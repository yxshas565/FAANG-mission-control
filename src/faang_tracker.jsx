import { useState, useEffect, useCallback } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const store = {
  async get(key) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } },
  async set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};

const DAILY_TASKS = [
  { id: "morning_dsa",   label: "Morning LeetCode",          cat: "DSA",      icon: "⚡", points: 3, freq: "daily" },
  { id: "evening_dsa",   label: "Evening DSA Review",        cat: "DSA",      icon: "🔁", points: 2, freq: "daily" },
  { id: "cp_practice",   label: "CP Practice",               cat: "DSA",      icon: "🏆", points: 2, freq: "daily" },
  { id: "lc_contest",    label: "LC Weekly Contest",         cat: "DSA",      icon: "🎯", points: 5, freq: "sunday" },
  { id: "project_work",  label: "Project Sprint",            cat: "Projects", icon: "🛠️", points: 3, freq: "daily" },
  { id: "github_commit", label: "GitHub Commit",             cat: "GitHub",   icon: "💾", points: 2, freq: "daily" },
  { id: "concept_study", label: "Concept Study (ML/OS/CN)", cat: "Learning", icon: "📖", points: 3, freq: "daily" },
  { id: "reading",       label: "AI Paper / Blog Read",      cat: "Learning", icon: "🧠", points: 1, freq: "daily" },
  { id: "linkedin",      label: "LinkedIn Activity",         cat: "Network",  icon: "🔗", points: 2, freq: "daily" },
  { id: "applications",  label: "Applications (5+)",         cat: "Career",   icon: "📨", points: 3, freq: "mwf" },
];

const MILESTONES = [
  { id:"m1",  date:"2026-03-31", label:"30 LC solved",                    cat:"DSA",      done:false },
  { id:"m2",  date:"2026-03-31", label:"Resume v2 with metrics",          cat:"Career",   done:false },
  { id:"m3",  date:"2026-03-31", label:"LLM project on HuggingFace",      cat:"Projects", done:false },
  { id:"m4",  date:"2026-03-31", label:"Codeforces first contest",        cat:"DSA",      done:false },
  { id:"m5",  date:"2026-04-30", label:"60 LC solved",                    cat:"DSA",      done:false },
  { id:"m6",  date:"2026-04-30", label:"20+ applications sent",           cat:"Career",   done:false },
  { id:"m7",  date:"2026-04-30", label:"LinkedIn 100+ connections",       cat:"Network",  done:false },
  { id:"m8",  date:"2026-05-31", label:"80 LC solved",                    cat:"DSA",      done:false },
  { id:"m9",  date:"2026-05-31", label:"1 interview/OA received",         cat:"Career",   done:false },
  { id:"m10", date:"2026-06-30", label:"120 LC solved",                   cat:"DSA",      done:false },
  { id:"m11", date:"2026-06-30", label:"Andrew Ng ML 50% done",           cat:"Learning", done:false },
  { id:"m12", date:"2026-06-30", label:"RAG project on GitHub",           cat:"Projects", done:false },
  { id:"m13", date:"2026-07-31", label:"160 LC solved",                   cat:"DSA",      done:false },
  { id:"m14", date:"2026-07-31", label:"PyTorch basics done",             cat:"Learning", done:false },
  { id:"m15", date:"2026-07-31", label:"RAG project live URL",            cat:"Projects", done:false },
  { id:"m16", date:"2026-08-31", label:"200 LC solved",                   cat:"DSA",      done:false },
  { id:"m17", date:"2026-08-31", label:"Codeforces 1200+ rating",        cat:"DSA",      done:false },
  { id:"m18", date:"2026-08-31", label:"FAANG tracker ready",             cat:"Career",   done:false },
  { id:"m19", date:"2026-09-30", label:"250 LC solved",                   cat:"DSA",      done:false },
  { id:"m20", date:"2026-09-30", label:"Applied to G/MS/Amazon",         cat:"Career",   done:false },
  { id:"m21", date:"2026-10-31", label:"280 LC solved",                   cat:"DSA",      done:false },
  { id:"m22", date:"2026-10-31", label:"2+ FAANG OA cleared",            cat:"Career",   done:false },
  { id:"m23", date:"2026-12-31", label:"320 LC solved",                   cat:"DSA",      done:false },
  { id:"m24", date:"2026-12-31", label:"GPA 8.0+ Sem 4",                  cat:"Academics",done:false },
  { id:"m25", date:"2027-03-31", label:"400 LC solved",                   cat:"DSA",      done:false },
  { id:"m26", date:"2027-03-31", label:"System Design: 10 systems",      cat:"Learning", done:false },
  { id:"m27", date:"2027-06-30", label:"🎯 FAANG Internship SECURED",    cat:"Career",   done:false },
  { id:"m28", date:"2027-12-31", label:"🏆 Full-time offer in hand",     cat:"Career",   done:false },
];

const COMPANIES = [
  { name:"Google India",       tier:"S",  window:"Aug–Sep 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Microsoft India",    tier:"S",  window:"Sep–Oct 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Amazon India",       tier:"S",  window:"Aug–Oct 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Meta India",         tier:"S",  window:"Aug–Oct 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Atlassian",          tier:"A",  window:"Jul–Dec 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Adobe India",        tier:"A",  window:"Aug–Oct 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Goldman Sachs",      tier:"A",  window:"Aug–Sep 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Flipkart/Walmart",   tier:"A",  window:"Sep–Nov 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"DE Shaw",            tier:"A",  window:"Sep–Oct 2026", applied:false, oa:false, interview:false, offer:false },
  { name:"Anthropic",          tier:"S+", window:"2028 Target",  applied:false, oa:false, interview:false, offer:false },
  { name:"OpenAI",             tier:"S+", window:"2028 Target",  applied:false, oa:false, interview:false, offer:false },
  { name:"Perplexity AI",      tier:"S+", window:"Rolling",      applied:false, oa:false, interview:false, offer:false },
];

const CC = { DSA:"#22d3ee", Projects:"#a78bfa", GitHub:"#4ade80", Learning:"#fb923c", Network:"#f472b6", Career:"#fbbf24", Academics:"#94a3b8" };
const TC = { "S+":"#f59e0b", S:"#22d3ee", A:"#a78bfa" };

const toS = () => new Date().toISOString().split("T")[0];
const fmt = d => new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short"});
const dU = d => Math.ceil((new Date(d)-new Date())/86400000);

function getWeek() {
  const t=new Date(), day=t.getDay(), m=new Date(t);
  m.setDate(t.getDate()-(day===0?6:day-1));
  return Array.from({length:7},(_,i)=>{const d=new Date(m);d.setDate(m.getDate()+i);return d.toISOString().split("T")[0];});
}
function get30() {
  return Array.from({length:30},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(29-i));return d.toISOString().split("T")[0];});
}

function Ring({pct,color,size=70}){
  const r=size*.38,c=2*Math.PI*r,d=(pct/100)*c;
  return (
    <svg width={size} height={size} style={{display:"block",margin:"0 auto"}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e293b" strokeWidth={size*.1}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={size*.1}
        strokeDasharray={`${d} ${c}`} strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{transition:"stroke-dasharray .3s"}}/>
      <text x={size/2} y={size/2+3} textAnchor="middle" fill={pct>0?color:"#334155"}
        fontSize={size*.17} fontWeight="700" fontFamily="monospace">{pct}%</text>
    </svg>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("today");
  const [logs, setLogs] = useState({});
  const [stats, setStats] = useState({lc:0,cf:0,cc:0,proj:0,apps:0,li:0,gh:0});
  const [ms, setMs] = useState(MILESTONES);
  const [cos, setCos] = useState(COMPANIES);
  const [sk, setSk] = useState({DSA:5,Python:40,ML:10,DL:10,GenAI:45,FS:35,SD:5,Math:10});
  const [date, setDate] = useState(toS());
  const [loaded, setLoaded] = useState(false);

  useEffect(()=>{
    (async()=>{
      const a=await store.get("yt_logs"),b=await store.get("yt_stats"),c=await store.get("yt_ms"),
            d=await store.get("yt_cos"),e=await store.get("yt_sk");
      if(a)setLogs(a);if(b)setStats(b);if(c)setMs(c);if(d)setCos(d);if(e)setSk(e);
      setLoaded(true);
    })();
  },[]);

  const sL=useCallback(async v=>{setLogs(v);await store.set("yt_logs",v);},[]);
  const sS=useCallback(async v=>{setStats(v);await store.set("yt_stats",v);},[]);
  const sM=useCallback(async v=>{setMs(v);await store.set("yt_ms",v);},[]);
  const sC=useCallback(async v=>{setCos(v);await store.set("yt_cos",v);},[]);
  const sSk=useCallback(async v=>{setSk(v);await store.set("yt_sk",v);},[]);

  const tog=(d,id)=>sL({...logs,[d]:{...(logs[d]||{}),[id]:!(logs[d]?.[id])}});
  const togMs=id=>sM(ms.map(m=>m.id===id?{...m,done:!m.done}:m));
  const togCo=(i,s)=>sC(cos.map((c,j)=>j===i?{...c,[s]:!c[s]}:c));

  const tLog=logs[date]||{};
  const done=DAILY_TASKS.filter(t=>tLog[t.id]).length;
  const total=DAILY_TASKS.length;
  const pts=DAILY_TASKS.filter(t=>tLog[t.id]).reduce((s,t)=>s+t.points,0);
  const maxPts=DAILY_TASKS.reduce((s,t)=>s+t.points,0);

  const streak=(()=>{let s=0,d=new Date();while(true){const ds=d.toISOString().split("T")[0];if(DAILY_TASKS.filter(t=>(logs[ds]||{})[t.id]).length>=4){s++;d.setDate(d.getDate()-1);}else break;}return s;})();
  const wk=getWeek();
  const WL=["M","T","W","T","F","S","S"];
  const h30=get30().map(d=>{const dn=DAILY_TASKS.filter(t=>(logs[d]||{})[t.id]).length;return{date:d,done:dn,pct:Math.round((dn/total)*100)};});
  const phases=[{id:1,l:"P1 Foundations",t:80,c:"#22d3ee"},{id:2,l:"P2 Intermediate",t:200,c:"#a78bfa"},{id:3,l:"P3 Advanced",t:350,c:"#fb923c"},{id:4,l:"P4 FAANG Ready",t:500,c:"#4ade80"}]
    .map(p=>({...p,pct:Math.min(100,Math.round((stats.lc/p.t)*100))}));
  const msG={};ms.forEach(m=>{const mo=m.date.substring(0,7);if(!msG[mo])msG[mo]=[];msG[mo].push(m);});
  const rdData=[
    {s:"DSA",v:sk.DSA},{s:"Python",v:sk.Python},{s:"ML",v:sk.ML},{s:"DL",v:sk.DL},
    {s:"GenAI",v:sk.GenAI},{s:"FS",v:sk.FS},{s:"SysD",v:sk.SD},{s:"Math",v:sk.Math}
  ];
  const lcChart=[
    {m:"Mar",t:30,d:Math.min(stats.lc,30)},{m:"Apr",t:60,d:Math.min(stats.lc,60)},
    {m:"May",t:80,d:Math.min(stats.lc,80)},{m:"Jun",t:120,d:Math.min(stats.lc,120)},
    {m:"Aug",t:200,d:Math.min(stats.lc,200)},{m:"Sep",t:250,d:Math.min(stats.lc,250)},
    {m:"Dec",t:320,d:Math.min(stats.lc,320)},
  ];

  if(!loaded) return <div style={{background:"#050a14",height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",color:"#22d3ee",fontFamily:"monospace"}}>Loading...</div>;

  // ── shared styles ──
  const card={background:"#0d1b2a",border:"1px solid #1e3a5f",borderRadius:7};
  const H="100vh";

  const TABS=[
    {id:"today",l:"⚡ Today"},{id:"week",l:"📅 Week"},{id:"heatmap",l:"🔥 Heatmap"},
    {id:"milestones",l:"🎯 Milestones"},{id:"companies",l:"🏢 Companies"},
    {id:"skills",l:"📊 Skills"},{id:"stats",l:"📈 Stats"},
  ];

  return (
    <div style={{background:"#050a14",height:"100vh",width:"100vw",fontFamily:"'Fira Code','DM Mono',monospace",color:"#e2e8f0",display:"flex",flexDirection:"column",overflow:"hidden",boxSizing:"border-box"}}>

      {/* ── HEADER 36px ── */}
      <div style={{background:"linear-gradient(135deg,#0d1b2a,#1a2744)",borderBottom:"1px solid #1e3a5f",padding:"0 14px",display:"flex",alignItems:"center",justifyContent:"space-between",height:36,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"baseline",gap:8}}>
          <span style={{fontSize:13,fontWeight:700,color:"#fff"}}>YASHAS</span>
          <span style={{fontSize:13,fontWeight:700,color:"#22d3ee"}}>//FAANG</span>
          <span style={{fontSize:8,color:"#475569"}}>PES CSE 2024–28</span>
        </div>
        <div style={{display:"flex",gap:14,alignItems:"center"}}>
          {[{l:"STREAK",v:`${streak}d`,c:"#f59e0b"},{l:"LC",v:stats.lc,c:"#22d3ee"},{l:"CF",v:stats.cf||"—",c:"#a78bfa"},{l:"TODAY",v:`${done}/${total}`,c:"#4ade80"}].map(s=>(
            <div key={s.l} style={{textAlign:"center",lineHeight:1}}>
              <div style={{fontSize:13,fontWeight:700,color:s.c}}>{s.v}</div>
              <div style={{fontSize:7,color:"#475569"}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── NAV 28px ── */}
      <div style={{background:"#080f1a",borderBottom:"1px solid #1e293b",display:"flex",height:28,flexShrink:0,overflowX:"auto"}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            background:"none",border:"none",padding:"0 11px",
            color:tab===t.id?"#22d3ee":"#64748b",
            borderBottom:tab===t.id?"2px solid #22d3ee":"2px solid transparent",
            cursor:"pointer",fontSize:9,fontFamily:"inherit",fontWeight:600,
            whiteSpace:"nowrap",flexShrink:0,height:"100%"
          }}>{t.l}</button>
        ))}
      </div>

      {/* ── CONTENT fills remaining height ── */}
      <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>

        {/* ════ TODAY ════ */}
        {tab==="today" && (
          <div style={{display:"grid",gridTemplateColumns:"1fr 200px",gap:8,padding:8,height:"100%",overflow:"hidden"}}>
            {/* LEFT: scrollable tasks */}
            <div style={{display:"flex",flexDirection:"column",gap:0,overflow:"hidden"}}>
              {/* progress bar */}
              <div style={{...card,padding:"6px 10px",marginBottom:5,flexShrink:0}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontSize:8,color:"#94a3b8"}}>DAILY PROGRESS</span>
                  <span style={{fontSize:10,fontWeight:700,color:"#22d3ee"}}>{pts}/{maxPts}pts · {done}/{total} tasks</span>
                </div>
                <div style={{background:"#1e293b",borderRadius:999,height:5,overflow:"hidden"}}>
                  <div style={{width:`${(pts/maxPts)*100}%`,height:"100%",background:"linear-gradient(90deg,#22d3ee,#a78bfa)",borderRadius:999,transition:"width .3s"}}/>
                </div>
              </div>
              {/* date row */}
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:5,flexShrink:0}}>
                <span style={{fontSize:8,color:"#64748b"}}>Date:</span>
                <input type="date" value={date} onChange={e=>setDate(e.target.value)}
                  style={{background:"#0d1b2a",border:"1px solid #1e3a5f",color:"#22d3ee",padding:"2px 6px",borderRadius:4,fontFamily:"inherit",fontSize:9,height:20}}/>
                <button onClick={()=>setDate(toS())} style={{background:"#1e3a5f",border:"none",color:"#94a3b8",padding:"2px 8px",borderRadius:4,cursor:"pointer",fontSize:8,fontFamily:"inherit",height:20}}>Today</button>
              </div>
              {/* tasks — 2 column grid */}
              <div style={{flex:1,overflowY:"auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:4,alignContent:"start"}}>
                {DAILY_TASKS.map(task=>{
                  const dn=!!tLog[task.id];
                  return (
                    <div key={task.id} onClick={()=>tog(date,task.id)}
                      style={{display:"flex",alignItems:"center",gap:6,padding:"5px 8px",borderRadius:5,
                        background:dn?`${CC[task.cat]}12`:"#080f1a",
                        border:`1px solid ${dn?CC[task.cat]+"40":"#1e293b"}`,cursor:"pointer"}}>
                      <div style={{width:13,height:13,borderRadius:2,border:`2px solid ${dn?CC[task.cat]:"#334155"}`,
                        background:dn?CC[task.cat]:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        {dn&&<span style={{fontSize:7,color:"#000",fontWeight:900}}>✓</span>}
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:9,color:dn?"#e2e8f0":"#64748b",textDecoration:dn?"line-through":"none",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>
                          {task.icon} {task.label}
                        </div>
                        {task.freq!=="daily"&&<div style={{fontSize:7,color:"#475569"}}>{task.freq==="mwf"?"MWF":"Sun"}</div>}
                      </div>
                      <span style={{fontSize:8,color:dn?CC[task.cat]:"#334155",fontWeight:700,flexShrink:0}}>+{task.points}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: sidebar */}
            <div style={{display:"flex",flexDirection:"column",gap:5,overflowY:"auto"}}>
              {/* ring */}
              <div style={{...card,padding:"8px 6px",textAlign:"center",flexShrink:0}}>
                <Ring pct={Math.round((done/total)*100)} color="#22d3ee" size={72}/>
                <div style={{fontSize:7,color:"#64748b",marginTop:3}}>COMPLETION</div>
              </div>
              {/* stats */}
              <div style={{...card,padding:"7px 9px"}}>
                <div style={{fontSize:7,color:"#64748b",letterSpacing:2,marginBottom:6}}>STATS</div>
                {[
                  {l:"LeetCode",v:stats.lc,t:500,c:"#22d3ee"},
                  {l:"CF Rating",v:stats.cf,t:1600,c:"#a78bfa"},
                  {l:"Projects",v:stats.proj,t:5,c:"#4ade80"},
                  {l:"Apps",v:stats.apps,t:200,c:"#fbbf24"},
                  {l:"LinkedIn",v:stats.li,t:1000,c:"#f472b6"},
                ].map(s=>(
                  <div key={s.l} style={{marginBottom:5}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:1}}>
                      <span style={{fontSize:8,color:"#94a3b8"}}>{s.l}</span>
                      <span style={{fontSize:8,color:s.c,fontWeight:700}}>{s.v}<span style={{color:"#334155"}}>/{s.t}</span></span>
                    </div>
                    <div style={{background:"#1e293b",borderRadius:999,height:3}}>
                      <div style={{width:`${Math.min(100,(s.v/s.t)*100)}%`,height:"100%",background:s.c,borderRadius:999}}/>
                    </div>
                  </div>
                ))}
              </div>
              {/* phases */}
              <div style={{...card,padding:"7px 9px"}}>
                <div style={{fontSize:7,color:"#64748b",letterSpacing:2,marginBottom:6}}>DSA PHASES</div>
                {phases.map(p=>(
                  <div key={p.id} style={{marginBottom:5}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:1}}>
                      <span style={{fontSize:7,color:"#64748b"}}>{p.l}</span>
                      <span style={{fontSize:7,color:p.c}}>{p.pct}%</span>
                    </div>
                    <div style={{background:"#1e293b",borderRadius:999,height:3}}>
                      <div style={{width:`${p.pct}%`,height:"100%",background:p.c,borderRadius:999}}/>
                    </div>
                  </div>
                ))}
              </div>
              {/* next milestone */}
              <div style={{...card,padding:"7px 9px"}}>
                <div style={{fontSize:7,color:"#64748b",letterSpacing:2,marginBottom:6}}>NEXT UP</div>
                {ms.filter(m=>!m.done&&dU(m.date)>=0).slice(0,3).map(m=>(
                  <div key={m.id} style={{marginBottom:5}}>
                    <div style={{fontSize:8,color:CC[m.cat]||"#64748b"}}>{m.cat}</div>
                    <div style={{fontSize:8,color:"#e2e8f0",lineHeight:1.3}}>{m.label}</div>
                    <div style={{fontSize:7,color:dU(m.date)<=14?"#f87171":"#475569"}}>{dU(m.date)}d · {fmt(m.date)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════ WEEK ════ */}
        {tab==="week" && (
          <div style={{display:"flex",flexDirection:"column",gap:6,padding:8,height:"100%",overflow:"hidden"}}>
            {/* day rings row */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:5,flexShrink:0}}>
              {wk.map((d,i)=>{
                const dn=DAILY_TASKS.filter(t=>(logs[d]||{})[t.id]).length;
                const isT=d===toS();
                return (
                  <div key={d} onClick={()=>{setDate(d);setTab("today");}}
                    style={{...card,padding:"5px 4px",textAlign:"center",cursor:"pointer",border:`1px solid ${isT?"#22d3ee":"#1e3a5f"}`}}>
                    <div style={{fontSize:7,color:"#64748b"}}>{WL[i]}</div>
                    <div style={{fontSize:11,fontWeight:700,color:isT?"#22d3ee":"#e2e8f0",marginBottom:3}}>{new Date(d+"T12:00").getDate()}</div>
                    <Ring pct={Math.round((dn/total)*100)} color="#22d3ee" size={38}/>
                    <div style={{fontSize:7,color:"#64748b",marginTop:2}}>{dn}/{total}</div>
                  </div>
                );
              })}
            </div>
            {/* task grid */}
            <div style={{flex:1,overflow:"auto",...card}}>
              <div style={{minWidth:480}}>
                <div style={{display:"grid",gridTemplateColumns:"140px repeat(7,1fr)",borderBottom:"1px solid #1e293b",background:"#080f1a"}}>
                  <div style={{padding:"4px 8px",fontSize:7,color:"#475569"}}>TASK</div>
                  {wk.map((d,i)=>(
                    <div key={d} style={{padding:"4px 2px",fontSize:7,color:d===toS()?"#22d3ee":"#475569",textAlign:"center",background:d===toS()?"#1e3a5f22":"transparent"}}>
                      {WL[i]}<br/>{new Date(d+"T12:00").getDate()}
                    </div>
                  ))}
                </div>
                {DAILY_TASKS.map((task,ti)=>(
                  <div key={task.id} style={{display:"grid",gridTemplateColumns:"140px repeat(7,1fr)",borderBottom:ti<DAILY_TASKS.length-1?"1px solid #1e293b11":"none"}}>
                    <div style={{padding:"4px 8px",fontSize:8,color:"#94a3b8",display:"flex",alignItems:"center",gap:3,overflow:"hidden"}}>
                      <span style={{fontSize:9}}>{task.icon}</span>
                      <span style={{fontSize:7,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{task.label}</span>
                    </div>
                    {wk.map(d=>{
                      const dn=!!(logs[d]?.[task.id]);
                      return (
                        <div key={d} onClick={()=>tog(d,task.id)}
                          style={{display:"flex",alignItems:"center",justifyContent:"center",padding:"4px 2px",cursor:"pointer",background:d===toS()?"#1e3a5f11":"transparent"}}>
                          <div style={{width:13,height:13,borderRadius:2,border:`2px solid ${dn?CC[task.cat]:"#334155"}`,background:dn?CC[task.cat]+"30":"transparent",display:"flex",alignItems:"center",justifyContent:"center"}}>
                            {dn&&<span style={{fontSize:7,color:CC[task.cat]}}>✓</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════ HEATMAP ════ */}
        {tab==="heatmap" && (
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,padding:8,height:"100%",overflow:"hidden"}}>
            {/* left col */}
            <div style={{display:"flex",flexDirection:"column",gap:6,overflow:"hidden"}}>
              <div style={{...card,padding:"8px 10px",flexShrink:0}}>
                <div style={{fontSize:8,color:"#64748b",letterSpacing:2,marginBottom:7}}>30-DAY HEATMAP</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:3}}>
                  {h30.map(({date:d,done:dn,pct})=>{
                    const op=pct===0?.07:pct<30?.25:pct<60?.5:pct<80?.75:1;
                    return (
                      <div key={d} title={`${d}: ${dn}/${total} (${pct}%)`}
                        style={{width:22,height:22,borderRadius:4,background:`rgba(34,211,238,${op})`,border:d===toS()?"2px solid #22d3ee":"1px solid transparent",display:"flex",alignItems:"center",justifyContent:"center"}}>
                        <span style={{fontSize:6,color:"rgba(255,255,255,.5)"}}>{new Date(d+"T12:00").getDate()}</span>
                      </div>
                    );
                  })}
                </div>
                <div style={{display:"flex",alignItems:"center",gap:3,marginTop:5}}>
                  <span style={{fontSize:7,color:"#475569"}}>Less</span>
                  {[.07,.25,.5,.75,1].map(op=><div key={op} style={{width:10,height:10,borderRadius:2,background:`rgba(34,211,238,${op})`}}/>)}
                  <span style={{fontSize:7,color:"#475569"}}>More</span>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
                {[
                  {l:"Streak",v:`${streak}d`,c:"#f59e0b"},
                  {l:"Days Logged",v:Object.keys(logs).length,c:"#22d3ee"},
                  {l:"Best Day",v:`${Math.max(...Object.values(logs).map(l=>DAILY_TASKS.filter(t=>l[t.id]).length),0)}t`,c:"#4ade80"},
                  {l:"Avg Completion",v:`${h30.length>0?Math.round(h30.reduce((s,d)=>s+d.pct,0)/h30.length):0}%`,c:"#a78bfa"},
                ].map(s=>(
                  <div key={s.l} style={{...card,padding:"7px 8px",textAlign:"center"}}>
                    <div style={{fontSize:16,fontWeight:700,color:s.c,lineHeight:1}}>{s.v}</div>
                    <div style={{fontSize:7,color:"#64748b",marginTop:2}}>{s.l.toUpperCase()}</div>
                  </div>
                ))}
              </div>
            </div>
            {/* right col: LC chart */}
            <div style={{...card,padding:"8px 10px",overflow:"hidden"}}>
              <div style={{fontSize:8,color:"#64748b",letterSpacing:2,marginBottom:6}}>LEETCODE vs TARGET</div>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={lcChart} margin={{top:0,right:5,left:-20,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b"/>
                  <XAxis dataKey="m" tick={{fill:"#64748b",fontSize:8}}/>
                  <YAxis tick={{fill:"#64748b",fontSize:8}}/>
                  <Tooltip contentStyle={{background:"#0d1b2a",border:"1px solid #1e3a5f",borderRadius:5,color:"#e2e8f0",fontFamily:"monospace",fontSize:8}}/>
                  <Bar dataKey="t" fill="#1e3a5f" name="Target" radius={[2,2,0,0]}/>
                  <Bar dataKey="d" fill="#22d3ee" name="Solved" radius={[2,2,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ════ MILESTONES ════ */}
        {tab==="milestones" && (
          <div style={{padding:8,height:"100%",overflow:"hidden",display:"flex",flexDirection:"column",gap:6}}>
            {/* summary strip */}
            <div style={{display:"flex",gap:6,flexShrink:0}}>
              {[
                {l:"Total",v:ms.length,c:"#64748b"},
                {l:"Done",v:ms.filter(m=>m.done).length,c:"#4ade80"},
                {l:"Overdue",v:ms.filter(m=>!m.done&&dU(m.date)<0).length,c:"#f87171"},
                {l:"Upcoming",v:ms.filter(m=>!m.done&&dU(m.date)>=0&&dU(m.date)<=30).length,c:"#fbbf24"},
              ].map(s=>(
                <div key={s.l} style={{...card,padding:"4px 10px",textAlign:"center",flex:1}}>
                  <div style={{fontSize:14,fontWeight:700,color:s.c}}>{s.v}</div>
                  <div style={{fontSize:7,color:"#64748b"}}>{s.l.toUpperCase()}</div>
                </div>
              ))}
            </div>
            {/* milestones list — 3 col grid */}
            <div style={{flex:1,overflowY:"auto",display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:5,alignContent:"start"}}>
              {ms.map(m=>{
                const ov=!m.done&&dU(m.date)<0;
                const ug=!m.done&&dU(m.date)>=0&&dU(m.date)<=14;
                return (
                  <div key={m.id} onClick={()=>togMs(m.id)}
                    style={{background:m.done?"#052e16":ov?"#2d0a0a":"#0d1b2a",
                      border:`1px solid ${m.done?"#166534":ov?"#7f1d1d":ug?"#78350f":"#1e293b"}`,
                      borderRadius:6,padding:"6px 8px",cursor:"pointer"}}>
                    <div style={{display:"flex",alignItems:"flex-start",gap:5}}>
                      <div style={{width:12,height:12,borderRadius:2,flexShrink:0,marginTop:1,
                        border:`2px solid ${m.done?"#22c55e":CC[m.cat]||"#475569"}`,
                        background:m.done?"#22c55e":"transparent",display:"flex",alignItems:"center",justifyContent:"center"}}>
                        {m.done&&<span style={{fontSize:7,color:"#000",fontWeight:900}}>✓</span>}
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:8,color:m.done?"#86efac":ov?"#fca5a5":"#e2e8f0",lineHeight:1.3}}>{m.label}</div>
                        <div style={{display:"flex",gap:4,marginTop:2,flexWrap:"wrap"}}>
                          <span style={{fontSize:7,color:CC[m.cat],background:`${CC[m.cat]}15`,padding:"1px 4px",borderRadius:2}}>{m.cat}</span>
                          <span style={{fontSize:7,color:ov?"#f87171":ug?"#fbbf24":"#475569"}}>
                            {m.done?"✓":ov?`${Math.abs(dU(m.date))}d over`:`${dU(m.date)}d`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ════ COMPANIES ════ */}
        {tab==="companies" && (
          <div style={{padding:8,height:"100%",overflow:"hidden",display:"flex",flexDirection:"column",gap:6}}>
            {/* pipeline summary */}
            <div style={{display:"flex",gap:6,flexShrink:0}}>
              {[
                {l:"Applied",v:cos.filter(c=>c.applied).length,c:"#22d3ee"},
                {l:"OA Done",v:cos.filter(c=>c.oa).length,c:"#a78bfa"},
                {l:"Interview",v:cos.filter(c=>c.interview).length,c:"#fb923c"},
                {l:"Offers",v:cos.filter(c=>c.offer).length,c:"#4ade80"},
              ].map(s=>(
                <div key={s.l} style={{...card,padding:"4px 10px",textAlign:"center",flex:1}}>
                  <div style={{fontSize:14,fontWeight:700,color:s.c}}>{s.v}</div>
                  <div style={{fontSize:7,color:"#64748b"}}>{s.l.toUpperCase()}</div>
                </div>
              ))}
            </div>
            {/* table */}
            <div style={{flex:1,overflow:"auto",...card}}>
              <div style={{minWidth:460}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 38px 100px repeat(4,50px)",background:"#080f1a",borderBottom:"1px solid #1e293b",padding:"4px 10px",gap:4}}>
                  {["Company","Tier","Window","App","OA","Intv","Offer"].map(h=>(
                    <div key={h} style={{fontSize:7,color:"#475569",fontWeight:700,textAlign:h.length>5?"left":"center"}}>{h}</div>
                  ))}
                </div>
                {cos.map((co,idx)=>(
                  <div key={co.name} style={{display:"grid",gridTemplateColumns:"1fr 38px 100px repeat(4,50px)",padding:"5px 10px",gap:4,borderBottom:idx<cos.length-1?"1px solid #1e293b22":"none",alignItems:"center",background:co.offer?"#052e1615":"transparent"}}>
                    <div style={{fontSize:9,color:"#e2e8f0",fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{co.name}</div>
                    <div style={{textAlign:"center"}}>
                      <span style={{fontSize:7,fontWeight:700,color:TC[co.tier],background:`${TC[co.tier]}18`,padding:"1px 4px",borderRadius:2}}>{co.tier}</span>
                    </div>
                    <div style={{fontSize:7,color:"#64748b",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{co.window}</div>
                    {["applied","oa","interview","offer"].map(stage=>(
                      <div key={stage} style={{display:"flex",justifyContent:"center"}}>
                        <div onClick={()=>togCo(idx,stage)}
                          style={{width:18,height:18,borderRadius:3,cursor:"pointer",
                            border:`2px solid ${co[stage]?(stage==="offer"?"#22c55e":"#22d3ee"):"#334155"}`,
                            background:co[stage]?(stage==="offer"?"#22c55e28":"#22d3ee18"):"transparent",
                            display:"flex",alignItems:"center",justifyContent:"center"}}>
                          {co[stage]&&<span style={{fontSize:8,color:stage==="offer"?"#22c55e":"#22d3ee"}}>✓</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════ SKILLS ════ */}
        {tab==="skills" && (
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,padding:8,height:"100%",overflow:"hidden"}}>
            {/* radar */}
            <div style={{...card,padding:"8px 6px",overflow:"hidden"}}>
              <div style={{fontSize:7,color:"#64748b",letterSpacing:2,marginBottom:4}}>RADAR MAP</div>
              <ResponsiveContainer width="100%" height="90%">
                <RadarChart data={rdData}>
                  <PolarGrid stroke="#1e293b"/>
                  <PolarAngleAxis dataKey="s" tick={{fill:"#64748b",fontSize:7}}/>
                  <Radar name="Skills" dataKey="v" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.2}/>
                </RadarChart>
              </ResponsiveContainer>
            </div>
            {/* sliders */}
            <div style={{...card,padding:"8px 10px",overflowY:"auto"}}>
              <div style={{fontSize:7,color:"#64748b",letterSpacing:2,marginBottom:8}}>ADJUST LEVELS</div>
              {[["DSA","DSA"],["Python","Python"],["ML","ML Core"],["DL","Deep Learning"],["GenAI","GenAI/LLM"],["FS","Full Stack"],["SD","Sys Design"],["Math","Math/AI"]].map(([k,l])=>{
                const v=sk[k];
                const c=v<25?"#f87171":v<50?"#fb923c":v<75?"#fbbf24":"#4ade80";
                return (
                  <div key={k} style={{marginBottom:7}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                      <span style={{fontSize:8,color:"#94a3b8"}}>{l}</span>
                      <span style={{fontSize:8,color:c,fontWeight:700}}>{v}%</span>
                    </div>
                    <input type="range" min={0} max={100} value={v}
                      onChange={async e=>sSk({...sk,[k]:+e.target.value})}
                      style={{width:"100%",accentColor:c,height:4}}/>
                  </div>
                );
              })}
            </div>
            {/* bar chart */}
            <div style={{...card,padding:"8px 6px",overflow:"hidden"}}>
              <div style={{fontSize:7,color:"#64748b",letterSpacing:2,marginBottom:4}}>SKILL BARS</div>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={rdData} layout="vertical" margin={{top:0,right:5,left:-5,bottom:0}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false}/>
                  <XAxis type="number" domain={[0,100]} tick={{fill:"#64748b",fontSize:7}}/>
                  <YAxis type="category" dataKey="s" tick={{fill:"#94a3b8",fontSize:7}} width={38}/>
                  <Tooltip contentStyle={{background:"#0d1b2a",border:"1px solid #1e3a5f",borderRadius:5,color:"#e2e8f0",fontFamily:"monospace",fontSize:8}}/>
                  <Bar dataKey="v" fill="#22d3ee" radius={[0,3,3,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ════ STATS ════ */}
        {tab==="stats" && (
          <div style={{padding:8,height:"100%",overflow:"hidden",display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <div style={{...card,padding:"10px 14px",overflowY:"auto"}}>
              <div style={{fontSize:8,color:"#64748b",letterSpacing:2,marginBottom:10}}>UPDATE YOUR REAL NUMBERS</div>
              {[
                {k:"lc",  l:"LeetCode Solved",       icon:"⚡", max:1000},
                {k:"cf",  l:"Codeforces Rating",      icon:"🏆", max:2400},
                {k:"cc",  l:"CodeChef Stars (1–7)",   icon:"⭐", max:7},
                {k:"proj",l:"Projects Live",          icon:"🛠️", max:20},
                {k:"apps",l:"Applications Sent",      icon:"📨", max:500},
                {k:"li",  l:"LinkedIn Connections",   icon:"🔗", max:5000},
                {k:"gh",  l:"GitHub Stars",           icon:"⭐", max:1000},
              ].map(f=>(
                <div key={f.k} style={{marginBottom:10}}>
                  <label style={{display:"block",fontSize:8,color:"#94a3b8",marginBottom:4}}>{f.icon} {f.l}</label>
                  <div style={{display:"flex",gap:7,alignItems:"center"}}>
                    <input type="number" min={0} max={f.max} value={stats[f.k]||0}
                      onChange={async e=>sS({...stats,[f.k]:+e.target.value||0})}
                      style={{background:"#080f1a",border:"1px solid #1e3a5f",color:"#22d3ee",padding:"4px 8px",borderRadius:5,fontFamily:"inherit",fontSize:13,fontWeight:700,width:75,height:26}}/>
                    <div style={{flex:1,background:"#1e293b",borderRadius:999,height:5}}>
                      <div style={{width:`${Math.min(100,((stats[f.k]||0)/f.max)*100)}%`,height:"100%",background:"#22d3ee",borderRadius:999,transition:"width .3s"}}/>
                    </div>
                    <span style={{fontSize:7,color:"#475569",minWidth:28}}>/{f.max}</span>
                  </div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {/* current snapshot */}
              <div style={{...card,padding:"10px 14px",flex:1}}>
                <div style={{fontSize:8,color:"#64748b",letterSpacing:2,marginBottom:10}}>CURRENT SNAPSHOT</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                  {[
                    {l:"LC Solved",v:stats.lc,c:"#22d3ee"},{l:"CF Rating",v:stats.cf||"—",c:"#a78bfa"},
                    {l:"Projects",v:stats.proj,c:"#4ade80"},{l:"Apps Sent",v:stats.apps,c:"#fbbf24"},
                    {l:"LinkedIn",v:stats.li,c:"#f472b6"},{l:"Streak",v:`${streak}d`,c:"#f59e0b"},
                  ].map(s=>(
                    <div key={s.l} style={{...card,padding:"6px 8px",textAlign:"center"}}>
                      <div style={{fontSize:16,fontWeight:700,color:s.c,lineHeight:1}}>{s.v}</div>
                      <div style={{fontSize:7,color:"#64748b",marginTop:2}}>{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{...card,padding:"8px 12px"}}>
                <div style={{fontSize:7,color:"#475569",lineHeight:1.7}}>
                  💡 Update weekly every Sunday.<br/>
                  All data auto-saves to localStorage.<br/>
                  Daily checkboxes save on click.
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ── FOOTER 16px ── */}
      <div style={{borderTop:"1px solid #1e293b",padding:"0 14px",height:16,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <span style={{fontSize:7,color:"#1e3a5f"}}>YASHAS SADANANDA // PES CSE 2024-2028 // FAANG MISSION CONTROL</span>
        <span style={{fontSize:7,color:"#1e3a5f"}}>Auto-saved · {new Date().toLocaleDateString("en-IN")}</span>
      </div>
    </div>
  );
}
