import { useState, useEffect, useCallback } from "react";

// ─── FONTS ────────────────────────────────────────────────────────────────────
const FONT_LINK = document.createElement("link");
FONT_LINK.rel = "stylesheet";
FONT_LINK.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap";
document.head.appendChild(FONT_LINK);

const STYLE = document.createElement("style");
STYLE.textContent = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root { font-family: 'DM Sans', sans-serif; }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #2d3748; border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
  @keyframes pop { 0%{transform:scale(1)} 40%{transform:scale(1.3)} 100%{transform:scale(1)} }
  @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
  @keyframes streakFire { 0%,100%{transform:scaleY(1) rotate(-2deg)} 50%{transform:scaleY(1.1) rotate(2deg)} }
  @keyframes badgePop { 0%{transform:scale(0) rotate(-20deg);opacity:0} 70%{transform:scale(1.2) rotate(3deg);opacity:1} 100%{transform:scale(1) rotate(0deg);opacity:1} }
  .check-pop { animation: pop 0.3s ease; }
  .fade-up { animation: fadeUp 0.4s ease both; }
  .badge-pop { animation: badgePop 0.5s cubic-bezier(0.34,1.56,0.64,1) both; }
  .fire { animation: streakFire 1.2s ease-in-out infinite; display:inline-block; }
  input[type=checkbox] { display:none; }
  button:hover { filter: brightness(1.08); }
`;
document.head.appendChild(STYLE);

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const QUOTES = [
  { text: "Every line of code is a brick in the house your mother deserves.", author: "Your Purpose" },
  { text: "One year. 365 chances to become unstoppable.", author: "The Clock" },
  { text: "The engineer you're becoming will change the story your siblings tell about their lives.", author: "Legacy" },
  { text: "Hard days are proof you're doing something that matters.", author: "Resilience" },
  { text: "You didn't come this far to only come this far.", author: "Momentum" },
  { text: "A difficult year can change your entire bloodline.", author: "Truth" },
  { text: "Your family doesn't need a perfect you — they need a persistent you.", author: "Reality" },
  { text: "Commit to the process. Results will show up uninvited.", author: "Discipline" },
  { text: "Every algorithm you master is a door you open — for everyone behind you.", author: "Impact" },
  { text: "Systems save people when feelings fluctuate. This app is your system.", author: "Strategy" },
  { text: "Your future family is depending on the discipline you build today.", author: "Accountability" },
  { text: "Emotion brought you here. Structure will take you there.", author: "The Path" },
];

const BADGES = [
  { id: "first_check", label: "First Step", emoji: "👣", desc: "Checked your first task", threshold: 1 },
  { id: "ten_tasks", label: "Getting Warmed Up", emoji: "🔥", desc: "Completed 10 tasks", threshold: 10 },
  { id: "streak_3", label: "3-Day Streak", emoji: "⚡", desc: "3 days in a row", streakThreshold: 3 },
  { id: "streak_7", label: "Week Warrior", emoji: "🗡️", desc: "7-day streak", streakThreshold: 7 },
  { id: "streak_30", label: "Unstoppable", emoji: "🏔️", desc: "30-day streak", streakThreshold: 30 },
  { id: "fifty_tasks", label: "Halfway Hero", emoji: "🥇", desc: "Completed 50 tasks", threshold: 50 },
  { id: "python_done", label: "Python Slayer", emoji: "🐍", desc: "Finished Python track", trackDone: "python" },
  { id: "sql_done", label: "Data Architect", emoji: "🗄️", desc: "Finished SQL track", trackDone: "sql" },
  { id: "node_done", label: "Node Master", emoji: "💚", desc: "Finished Node.js track", trackDone: "nodejs" },
  { id: "devops_done", label: "Cloud Engineer", emoji: "☁️", desc: "Finished DevOps track", trackDone: "devops" },
  { id: "interview_done", label: "Job Ready", emoji: "💼", desc: "Finished Interview Prep", trackDone: "interview" },
  { id: "all_done", label: "Full-Stack Beast", emoji: "👑", desc: "Completed every track", allDone: true },
];

const ROADMAPS = {
  python: {
    id: "python", label: "Python", emoji: "🐍",
    color: "#3B82F6", accent: "#93C5FD",
    bg: "linear-gradient(135deg,#1e3a5f,#0a1628)",
    steps: [
      { id:"py1", step:1, icon:"🧠", title:"Python Fundamentals",
        items:["Variables & Data Types","Input & Output","Conditional Statements","Loops (for/while)","Functions & Scope","Error Handling (try/except)","File Handling","Modules & Packages"],
        tags:["Lists & Tuples","Dictionaries","List Comprehensions","Virtual Environments","pip","VS Code"] },
      { id:"py2", step:2, icon:"⚙️", title:"Intermediate Python",
        items:["Classes & Objects (OOP)","Inheritance & Polymorphism","Decorators","Iterators & Generators","Lambda Functions","JSON Handling","REST API Calls with requests","Exception Handling Deep Dive"],
        tags:["requests","datetime","os","pathlib","Type Hints","dataclasses"] },
      { id:"py3", step:3, icon:"🌐", title:"Web Frameworks",
        items:["Flask Routing & Views","Flask Templates (Jinja2)","REST API with Flask","FastAPI Basics","Pydantic Models","Async with FastAPI","Django Intro","Django ORM Basics"],
        tags:["Flask","FastAPI","Django","Uvicorn","Postman"] },
      { id:"py4", step:4, icon:"🔒", title:"Auth & Security",
        items:["JWT Authentication","bcrypt Password Hashing","Session Management","User Roles & Permissions","CORS Configuration","Input Validation","Rate Limiting","Environment Variables"],
        tags:["bcrypt","PyJWT","python-dotenv","Flask-Limiter"] },
      { id:"py5", step:5, icon:"🧪", title:"Testing & Quality",
        items:["Unit Testing with pytest","Test-Driven Development","Mocking & Fixtures","Code Coverage","Linting with flake8","Type Checking with mypy","Debugging Techniques"],
        tags:["pytest","pytest-cov","flake8","mypy","black"] },
      { id:"py6", step:6, icon:"📡", title:"Advanced Concepts",
        items:["WebSockets","Caching Strategies","Background Tasks (Celery)","Rate Limiting","Scalability Basics","Microservices Intro","Message Queues (RabbitMQ)"],
        tags:["Redis","Celery","RabbitMQ","asyncio"] },
      { id:"py7", step:7, icon:"🚀", title:"Deployment",
        items:["Linux Basics","Docker Containers","docker-compose","Environment Variables","CI/CD with GitHub Actions","Hosting on Render/Railway","AWS Basics"],
        tags:["Docker","Render","Railway","GitHub Actions","AWS"] },
      { id:"py8", step:8, icon:"🔥", title:"Build Real Projects",
        items:["Authentication API","Blog REST API","Task Management System","Expense Tracker Backend","Chat Application Backend","AI-powered SaaS Backend"] },
    ],
  },
  sql: {
    id:"sql", label:"SQL & Databases", emoji:"🗄️",
    color:"#10B981", accent:"#6EE7B7",
    bg:"linear-gradient(135deg,#0d3d2e,#041a12)",
    steps: [
      { id:"sql1", step:1, icon:"🧠", title:"SQL Fundamentals",
        items:["What is a Database?","Tables, Rows & Columns","SELECT Statements","WHERE Clauses","ORDER BY & LIMIT","INSERT, UPDATE, DELETE","Basic Data Types"],
        tags:["PostgreSQL","MySQL","SQLite","DB Browser"] },
      { id:"sql2", step:2, icon:"🔗", title:"Relationships & Joins",
        items:["Primary & Foreign Keys","One-to-Many Relationships","Many-to-Many Relationships","INNER JOIN","LEFT/RIGHT JOIN","FULL OUTER JOIN","Self Joins"],
        tags:["Normalization 1NF/2NF/3NF","ER Diagrams","Referential Integrity","Cascading Deletes"] },
      { id:"sql3", step:3, icon:"⚡", title:"Advanced Queries",
        items:["Aggregate Functions (COUNT,SUM,AVG)","GROUP BY & HAVING","Subqueries","CTEs (WITH clause)","Window Functions","CASE WHEN","UNION & INTERSECT"],
        tags:["Query Optimization","EXPLAIN ANALYZE","Index Types"] },
      { id:"sql4", step:4, icon:"🏗️", title:"Database Design",
        items:["Schema Design Best Practices","Indexes & Performance","Views","Stored Procedures","Triggers","Transactions (ACID)","Database Migrations"],
        tags:["pgAdmin","DBeaver","Flyway","Alembic"] },
      { id:"sql5", step:5, icon:"🐘", title:"PostgreSQL Deep Dive",
        items:["PostgreSQL vs MySQL","JSONB & Array Types","Full-Text Search","Table Partitioning","Replication Basics","Connection Pooling","Performance Tuning"],
        tags:["psycopg2","SQLAlchemy","asyncpg","PgBouncer"] },
      { id:"sql6", step:6, icon:"🌊", title:"NoSQL & Redis",
        items:["When to Use NoSQL","MongoDB CRUD Operations","Documents & Collections","Aggregation Pipeline","Indexing in MongoDB","Redis Basics","Redis Caching Patterns"],
        tags:["MongoDB","Redis","Mongoose","redis-py"] },
      { id:"sql7", step:7, icon:"🔥", title:"Build Real Projects",
        items:["Design an e-commerce schema","Build a blog database","Analytics dashboard queries","User auth tables","Report generation with CTEs","Full-text search feature"] },
    ],
  },
  nodejs: {
    id:"nodejs", label:"Node.js & Express", emoji:"💚",
    color:"#F59E0B", accent:"#FDE68A",
    bg:"linear-gradient(135deg,#3d2a00,#1a1200)",
    steps: [
      { id:"node1", step:1, icon:"🧠", title:"Node.js Fundamentals",
        items:["What is Node.js?","Event Loop & Non-blocking I/O","npm & package.json","CommonJS vs ES Modules","Built-in Modules (fs,path,http)","Streams & Buffers","Process & Environment"],
        tags:["Node.js","npm","nodemon","nvm"] },
      { id:"node2", step:2, icon:"🚂", title:"Express.js",
        items:["Setting Up Express","Routing (GET,POST,PUT,DELETE)","Middleware Concept","Request & Response Objects","Router Modules","Error Handling Middleware","Serving Static Files"],
        tags:["Express.js","Postman","Thunder Client"] },
      { id:"node3", step:3, icon:"🗄️", title:"Database Integration",
        items:["Connecting PostgreSQL (pg)","ORM with Prisma","Mongoose & MongoDB","Query Building","Database Migrations","Connection Pooling","Seeding Data"],
        tags:["Prisma","Mongoose","pg","Sequelize"] },
      { id:"node4", step:4, icon:"🔒", title:"Auth & Security",
        items:["JWT Authentication","bcrypt Password Hashing","Passport.js Strategies","OAuth 2.0 Basics","Helmet.js Security Headers","CORS Configuration","Input Sanitization"],
        tags:["jsonwebtoken","bcryptjs","passport","helmet"] },
      { id:"node5", step:5, icon:"📡", title:"Real-time & Advanced",
        items:["WebSockets with Socket.io","Server-Sent Events","File Upload (Multer)","Email with Nodemailer","Background Jobs (Bull)","Rate Limiting","API Versioning"],
        tags:["Socket.io","Multer","Nodemailer","Bull","Redis"] },
      { id:"node6", step:6, icon:"🔥", title:"Build Real Projects",
        items:["REST API with Full Auth","Real-time Chat App","File Upload Service","Email Notification System","Job Queue Service","GraphQL API"] },
    ],
  },
  devops: {
    id:"devops", label:"DevOps & Cloud", emoji:"☁️",
    color:"#8B5CF6", accent:"#C4B5FD",
    bg:"linear-gradient(135deg,#2d1b69,#100a2e)",
    steps: [
      { id:"dv1", step:1, icon:"🐧", title:"Linux & CLI",
        items:["File System Navigation","File Permissions (chmod)","Process Management","Shell Scripting","cron Jobs","SSH & Remote Access","Package Managers"],
        tags:["Ubuntu","Bash","Vim","tmux","zsh"] },
      { id:"dv2", step:2, icon:"🐋", title:"Docker",
        items:["What are Containers?","Dockerfile Syntax","Docker Images & Layers","docker-compose","Volumes & Networks","Multi-stage Builds","Container Registries"],
        tags:["Docker","Docker Hub","Docker Compose"] },
      { id:"dv3", step:3, icon:"🔄", title:"CI/CD Pipelines",
        items:["What is CI/CD?","GitHub Actions Workflows","Automated Testing in CI","Build & Push Docker Images","Staging vs Production","Rollback Strategies","Secrets Management"],
        tags:["GitHub Actions","CircleCI","ArgoCD"] },
      { id:"dv4", step:4, icon:"☁️", title:"Cloud Platforms",
        items:["AWS Core Services (EC2,S3,RDS)","VPCs & Security Groups","Load Balancers","Auto Scaling","Serverless with Lambda","Cloud Storage Patterns","Cost Optimization"],
        tags:["AWS","Railway","Render","Vercel","Supabase"] },
      { id:"dv5", step:5, icon:"📊", title:"Monitoring & Observability",
        items:["Structured Logging","Application Metrics","Uptime Monitoring","Error Tracking","Performance Profiling","Alerting Strategies","On-call Basics"],
        tags:["Sentry","Datadog","Grafana","New Relic"] },
      { id:"dv6", step:6, icon:"🔥", title:"Build Real Projects",
        items:["Dockerize a full-stack app","Deploy with GitHub Actions","Set up monitoring & alerts","Scalable API on AWS","Zero-downtime deploys"] },
    ],
  },
  interview: {
    id:"interview", label:"Interview Prep", emoji:"💼",
    color:"#EC4899", accent:"#F9A8D4",
    bg:"linear-gradient(135deg,#4a0020,#1f000d)",
    steps: [
      { id:"int1", step:1, icon:"🧩", title:"Data Structures",
        items:["Arrays & Strings","Linked Lists","Stacks & Queues","Hash Maps / Dictionaries","Trees & Binary Trees","Graphs Basics","Heaps"],
        tags:["LeetCode","HackerRank","Big-O Notation"] },
      { id:"int2", step:2, icon:"⚙️", title:"Algorithms",
        items:["Linear & Binary Search","Bubble, Merge & Quick Sort","Recursion & Backtracking","Dynamic Programming Intro","Two Pointers Pattern","Sliding Window","BFS & DFS"],
        tags:["Time Complexity","Space Complexity","Pattern Recognition"] },
      { id:"int3", step:3, icon:"🌐", title:"System Design Basics",
        items:["Client-Server Architecture","REST vs GraphQL","Databases: SQL vs NoSQL","Caching Strategies","Load Balancing","Scalability Concepts","API Design Principles"],
        tags:["System Design Interview","Whiteboarding","Diagramming"] },
      { id:"int4", step:4, icon:"🗣️", title:"Behavioral & Soft Skills",
        items:["STAR Method Stories","Talk Through Your Projects","Handle 'Tell Me About Yourself'","Answer 'Why Software Engineering?'","Disagreement & Conflict Stories","Leadership Examples","Questions to Ask Interviewers"],
        tags:["Confidence","Clarity","Storytelling"] },
      { id:"int5", step:5, icon:"💻", title:"Technical Interview Practice",
        items:["Solve 50 LeetCode Easy Problems","Solve 30 LeetCode Medium Problems","Mock Interviews (Pramp/Interviewing.io)","Code Review Practice","Explain Solutions Out Loud","Time Yourself on Problems","Review Failed Attempts"],
        tags:["LeetCode","Pramp","Interviewing.io","NeetCode"] },
      { id:"int6", step:6, icon:"📁", title:"Portfolio & Applications",
        items:["Polish GitHub Profile","Write Strong README files","Build 3+ Deployed Projects","Create LinkedIn Profile","Write Technical Blog Posts","Craft Your CV/Resume","Apply to 5 Jobs per Week"],
        tags:["GitHub","LinkedIn","Hashnode","Dev.to"] },
      { id:"int7", step:7, icon:"🏆", title:"Get Hired",
        items:["Research Companies Thoroughly","Customize Each Application","Follow Up After Interviews","Negotiate Salary","Review Offer Letters","Accept & Onboard","Keep Learning on the Job"] },
    ],
  },
};

const TRACK_ORDER = ["python","sql","nodejs","devops","interview"];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function useLS(key, init) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV];
}

function getProgress(id, checked) {
  const rm = ROADMAPS[id];
  let total=0, done=0;
  rm.steps.forEach(s => s.items.forEach(item => {
    total++;
    if (checked[`${id}|${s.id}|${item}`]) done++;
  }));
  return total ? Math.round((done/total)*100) : 0;
}

function totalChecked(checked) {
  return Object.values(checked).filter(Boolean).length;
}

function trackComplete(id, checked) {
  return getProgress(id, checked) === 100;
}

function allTracksComplete(checked) {
  return TRACK_ORDER.every(id => trackComplete(id, checked));
}

function getDaysLeft() {
  const end = new Date(); end.setFullYear(end.getFullYear()+1);
  return Math.ceil((end - new Date()) / 86400000);
}

function todayKey() {
  return new Date().toISOString().slice(0,10);
}

function computeStreak(activityLog) {
  if (!activityLog || !activityLog.length) return 0;
  const sorted = [...new Set(activityLog)].sort().reverse();
  let streak = 0;
  let cursor = new Date(); cursor.setHours(0,0,0,0);
  for (const dateStr of sorted) {
    const d = new Date(dateStr);
    const diff = Math.round((cursor - d) / 86400000);
    if (diff === 0 || diff === 1) { streak++; cursor = d; }
    else break;
  }
  return streak;
}

function earnedBadges(checked, streak) {
  const done = totalChecked(checked);
  return BADGES.filter(b => {
    if (b.threshold) return done >= b.threshold;
    if (b.streakThreshold) return streak >= b.streakThreshold;
    if (b.trackDone) return trackComplete(b.trackDone, checked);
    if (b.allDone) return allTracksComplete(checked);
    return false;
  }).map(b => b.id);
}

// ─── SUB-COMPONENTS ──────────────────────────────────────────────────────────

function StreakWidget({ streak }) {
  const color = streak >= 30 ? "#fbbf24" : streak >= 7 ? "#f97316" : streak >= 3 ? "#ef4444" : "#64748b";
  return (
    <div style={{
      background: `linear-gradient(135deg,${color}22,${color}08)`,
      border:`1px solid ${color}44`, borderRadius:14,
      padding:"14px 18px", display:"flex", alignItems:"center", gap:14,
    }}>
      <span style={{fontSize:32, lineHeight:1}} className={streak>=3?"fire":""}>🔥</span>
      <div>
        <div style={{fontSize:26, fontWeight:900, color, fontFamily:"'Syne',sans-serif", lineHeight:1}}>{streak}</div>
        <div style={{fontSize:11, color:"#94a3b8", marginTop:2, fontWeight:600}}>
          {streak===0?"Start your streak today!":streak===1?"Day 1 — keep going!":streak<7?`${streak}-day streak 💪`:`${streak}-day streak 🔥 You're on fire!`}
        </div>
      </div>
      <div style={{marginLeft:"auto", textAlign:"right"}}>
        <div style={{fontSize:11, color:"#475569"}}>Best: keep going!</div>
        <div style={{fontSize:10, color:"#334155", marginTop:2}}>Check a task daily</div>
      </div>
    </div>
  );
}

function BadgeShelf({ earned }) {
  return (
    <div>
      <div style={{fontSize:12, fontWeight:800, color:"#64748b", letterSpacing:2, marginBottom:10}}>ACHIEVEMENTS</div>
      <div style={{display:"flex", flexWrap:"wrap", gap:8}}>
        {BADGES.map(b => {
          const have = earned.includes(b.id);
          return (
            <div key={b.id} className={have?"badge-pop":""} title={b.desc} style={{
              padding:"6px 12px", borderRadius:20,
              background: have ? "linear-gradient(90deg,#fbbf2422,#f59e0b22)" : "rgba(255,255,255,0.03)",
              border:`1px solid ${have?"#fbbf2444":"rgba(255,255,255,0.06)"}`,
              display:"flex", alignItems:"center", gap:6, opacity: have?1:0.35,
              transition:"all 0.3s",
            }}>
              <span style={{fontSize:16}}>{b.emoji}</span>
              <span style={{fontSize:11, fontWeight:700, color: have?"#fde68a":"#475569"}}>{b.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeeklyGoals({ goals, setGoals }) {
  const [input, setInput] = useState("");
  const add = () => {
    if (!input.trim()) return;
    setGoals(g => [...g, { id: Date.now(), text: input.trim(), done: false, week: todayKey().slice(0,7) }]);
    setInput("");
  };
  const toggle = id => setGoals(g => g.map(x => x.id===id ? {...x,done:!x.done} : x));
  const remove = id => setGoals(g => g.filter(x => x.id!==id));
  const thisWeek = goals.filter(g => g.week === todayKey().slice(0,7));
  const done = thisWeek.filter(g => g.done).length;

  return (
    <div style={{
      background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)",
      borderRadius:16, padding:20, marginBottom:20,
    }}>
      <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14}}>
        <div>
          <div style={{fontSize:13, fontWeight:800, color:"#f1f5f9", fontFamily:"'Syne',sans-serif"}}>📅 This Week's Goals</div>
          <div style={{fontSize:11, color:"#475569", marginTop:2}}>{done}/{thisWeek.length} complete</div>
        </div>
        {thisWeek.length>0 && (
          <div style={{width:60, height:6, background:"rgba(255,255,255,0.08)", borderRadius:6}}>
            <div style={{height:"100%", width:`${thisWeek.length?Math.round(done/thisWeek.length*100):0}%`, background:"#10b981", borderRadius:6, transition:"width 0.4s"}} />
          </div>
        )}
      </div>
      <div style={{display:"flex", gap:8, marginBottom:12}}>
        <input
          value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&add()}
          placeholder="Add a goal for this week..."
          style={{
            flex:1, padding:"9px 12px", background:"rgba(255,255,255,0.05)",
            border:"1px solid rgba(255,255,255,0.1)", borderRadius:8,
            color:"#f1f5f9", fontSize:13, outline:"none",
          }}
        />
        <button onClick={add} style={{
          padding:"9px 14px", background:"#10b981", border:"none",
          borderRadius:8, color:"#fff", fontSize:13, fontWeight:800, cursor:"pointer",
        }}>+</button>
      </div>
      {thisWeek.length===0 && (
        <div style={{textAlign:"center", color:"#334155", fontSize:12, padding:"10px 0"}}>
          Set a goal for this week. Be specific. Be ruthless.
        </div>
      )}
      {thisWeek.map(goal => (
        <div key={goal.id} style={{
          display:"flex", alignItems:"center", gap:10, padding:"8px 0",
          borderBottom:"1px solid rgba(255,255,255,0.04)",
        }}>
          <div onClick={()=>toggle(goal.id)} style={{
            width:18, height:18, minWidth:18, borderRadius:5, cursor:"pointer",
            border:`2px solid ${goal.done?"#10b981":"#374151"}`,
            background: goal.done?"#10b981":"transparent",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:11, color:"#000", fontWeight:900, transition:"0.2s",
          }}>{goal.done?"✓":""}</div>
          <span style={{flex:1, fontSize:13, color: goal.done?"#475569":"#cbd5e1", textDecoration: goal.done?"line-through":"none"}}>
            {goal.text}
          </span>
          <button onClick={()=>remove(goal.id)} style={{background:"none",border:"none",color:"#334155",cursor:"pointer",fontSize:14,padding:2}}>×</button>
        </div>
      ))}
    </div>
  );
}

function Archive({ checked }) {
  const [filter, setFilter] = useState("all");
  const items = [];
  TRACK_ORDER.forEach(id => {
    const rm = ROADMAPS[id];
    rm.steps.forEach(s => {
      s.items.forEach(item => {
        if (checked[`${id}|${s.id}|${item}`]) {
          items.push({ track: rm.label, color: rm.color, emoji: rm.emoji, step: s.title, item });
        }
      });
    });
  });
  const filtered = filter==="all" ? items : items.filter(x=>x.track===filter);

  return (
    <div>
      <div style={{display:"flex", gap:8, marginBottom:16, flexWrap:"wrap"}}>
        {["all",...TRACK_ORDER.map(id=>ROADMAPS[id].label)].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{
            padding:"5px 12px", borderRadius:20, fontSize:11, fontWeight:700, cursor:"pointer",
            background: filter===f?"#8b5cf6":"rgba(255,255,255,0.05)",
            border:`1px solid ${filter===f?"#8b5cf6":"rgba(255,255,255,0.1)"}`,
            color: filter===f?"#fff":"#64748b",
          }}>{f==="all"?`All (${items.length})`:f}</button>
        ))}
      </div>
      {filtered.length===0 && (
        <div style={{textAlign:"center",color:"#334155",fontSize:13,padding:"30px 0"}}>
          No completed tasks yet. Get to work! 💪
        </div>
      )}
      <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:8}}>
        {filtered.map((x,i)=>(
          <div key={i} className="fade-up" style={{
            background:`${x.color}10`,
            border:`1px solid ${x.color}25`,
            borderRadius:10, padding:"10px 12px",
            animationDelay:`${i*0.02}s`,
          }}>
            <div style={{fontSize:10, color:x.color, fontWeight:800, marginBottom:4}}>
              {x.emoji} {x.track} · {x.step}
            </div>
            <div style={{fontSize:12, color:"#94a3b8"}}>✓ {x.item}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmailModal({ open, onClose, checked, streak }) {
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState("reminder");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const unfinished = [];
  const milestones = [];
  TRACK_ORDER.forEach(id => {
    const rm = ROADMAPS[id];
    if (trackComplete(id, checked)) {
      milestones.push(`🏆 You completed the entire ${rm.label} track!`);
    }
    rm.steps.forEach(s => {
      const stepDone = s.items.filter(item => checked[`${id}|${s.id}|${item}`]).length;
      if (stepDone===s.items.length && s.items.length>0) {
        milestones.push(`✅ ${rm.label} — ${s.title} complete!`);
      }
      s.items.forEach(item => {
        if (!checked[`${id}|${s.id}|${item}`]) unfinished.push(`[${rm.emoji} ${rm.label}] ${s.title} → ${item}`);
      });
    });
  });

  const simulateSend = () => {
    if (!email) return;
    setLoading(true);
    setTimeout(()=>{ setLoading(false); setSent(true); }, 1800);
  };

  if (!open) return null;

  return (
    <div style={{
      position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",
      zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",
      backdropFilter:"blur(8px)",
    }} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:"#0c1220", border:"1px solid rgba(255,255,255,0.1)",
        borderRadius:20, padding:28, width:"min(480px,92vw)", maxHeight:"85vh", overflowY:"auto",
      }}>
        <div style={{fontSize:28,marginBottom:8}}>📧</div>
        <h2 style={{color:"#f1f5f9",margin:"0 0 4px",fontSize:18,fontWeight:900,fontFamily:"'Syne',sans-serif"}}>Email Reminder System</h2>
        <p style={{color:"#475569",fontSize:12,margin:"0 0 18px"}}>Stay accountable. Your family is counting on you.</p>

        <div style={{display:"flex",gap:6,marginBottom:18}}>
          {["reminder","milestone","motivation"].map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{
              flex:1, padding:"7px 0", borderRadius:8, fontSize:11, fontWeight:700,
              cursor:"pointer", border:`1px solid ${tab===t?"#8b5cf6":"rgba(255,255,255,0.08)"}`,
              background: tab===t?"#8b5cf6":"rgba(255,255,255,0.03)",
              color: tab===t?"#fff":"#64748b", textTransform:"capitalize",
            }}>{t}</button>
          ))}
        </div>

        {!sent ? (
          <>
            {tab==="reminder" && (
              <div style={{marginBottom:16}}>
                <div style={{fontSize:11,color:"#64748b",fontWeight:700,letterSpacing:1,marginBottom:8}}>
                  UNFINISHED TASKS ({unfinished.length})
                </div>
                <div style={{
                  background:"rgba(239,68,68,0.06)",border:"1px solid rgba(239,68,68,0.15)",
                  borderRadius:10,padding:12,maxHeight:150,overflowY:"auto",
                }}>
                  {unfinished.slice(0,10).map((t,i)=>(
                    <div key={i} style={{fontSize:11,color:"#fca5a5",padding:"2px 0",borderBottom:"1px solid rgba(255,255,255,0.03)"}}>○ {t}</div>
                  ))}
                  {unfinished.length>10&&<div style={{fontSize:11,color:"#64748b",paddingTop:4}}>...and {unfinished.length-10} more</div>}
                </div>
              </div>
            )}
            {tab==="milestone" && (
              <div style={{marginBottom:16}}>
                <div style={{fontSize:11,color:"#64748b",fontWeight:700,letterSpacing:1,marginBottom:8}}>
                  YOUR MILESTONES ({milestones.length})
                </div>
                <div style={{background:"rgba(16,185,129,0.06)",border:"1px solid rgba(16,185,129,0.15)",borderRadius:10,padding:12,maxHeight:150,overflowY:"auto"}}>
                  {milestones.length===0&&<div style={{fontSize:11,color:"#475569"}}>Complete steps to unlock milestones!</div>}
                  {milestones.map((m,i)=><div key={i} style={{fontSize:11,color:"#6ee7b7",padding:"3px 0"}}>{m}</div>)}
                </div>
              </div>
            )}
            {tab==="motivation" && (
              <div style={{marginBottom:16,background:"rgba(139,92,246,0.08)",border:"1px solid rgba(139,92,246,0.2)",borderRadius:10,padding:16}}>
                <div style={{fontSize:13,color:"#c4b5fd",fontStyle:"italic",lineHeight:1.6,marginBottom:8}}>
                  "Your current {streak}-day streak is proof that you show up. The discipline you build today is the life your family lives tomorrow. Don't stop now."
                </div>
                <div style={{fontSize:11,color:"#475569"}}>— A reminder from your future self</div>
              </div>
            )}

            <div style={{marginBottom:14}}>
              <label style={{display:"block",color:"#64748b",fontSize:11,marginBottom:6,fontWeight:700,letterSpacing:1}}>YOUR EMAIL</label>
              <input
                value={email}
                onChange={e=>setEmail(e.target.value)}
                placeholder="your@email.com"
                style={{
                  width:"100%",padding:"11px 13px",background:"rgba(255,255,255,0.04)",
                  border:"1px solid rgba(255,255,255,0.12)",borderRadius:9,
                  color:"#f1f5f9",fontSize:13,outline:"none",
                }}
              />
            </div>
            <button onClick={simulateSend} disabled={loading||!email} style={{
              width:"100%",padding:13,
              background: loading||!email?"#1e293b":"linear-gradient(90deg,#6366f1,#8b5cf6)",
              border:"none",borderRadius:9,color:loading||!email?"#475569":"#fff",
              fontSize:14,fontWeight:800,cursor:"pointer",letterSpacing:0.3,
              fontFamily:"'Syne',sans-serif",
            }}>
              {loading?"Sending...":"📤 Send Email"}
            </button>
          </>
        ) : (
          <div style={{textAlign:"center",padding:"16px 0"}}>
            <div style={{fontSize:44,marginBottom:10}}>✅</div>
            <div style={{color:"#10b981",fontSize:16,fontWeight:800,fontFamily:"'Syne',sans-serif"}}>Email Sent!</div>
            <div style={{color:"#475569",fontSize:12,marginTop:8,lineHeight:1.7}}>
              Check <span style={{color:"#60a5fa"}}>{email}</span><br/>
              You've got things to do. For them. 💛
            </div>
            <button onClick={()=>{setSent(false);onClose();}} style={{
              marginTop:16,padding:"9px 22px",background:"rgba(255,255,255,0.06)",
              border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,color:"#94a3b8",
              cursor:"pointer",fontSize:12,
            }}>Close</button>
          </div>
        )}
      </div>
    </div>
  );
}

function StepCard({ step, roadmapId, checked, onToggle, color }) {
  const [open, setOpen] = useState(false);
  const total = step.items.length;
  const done = step.items.filter(i => checked[`${roadmapId}|${step.id}|${i}`]).length;
  const pct = Math.round((done/total)*100);
  const complete = pct===100;

  return (
    <div style={{
      background: complete?`${color}10`:"rgba(255,255,255,0.02)",
      border:`1px solid ${complete?color+"33":"rgba(255,255,255,0.07)"}`,
      borderRadius:14, marginBottom:10, overflow:"hidden", transition:"all 0.3s",
    }}>
      <div onClick={()=>setOpen(o=>!o)} style={{
        padding:"15px 16px",cursor:"pointer",
        display:"flex",alignItems:"center",gap:12,userSelect:"none",
      }}>
        <span style={{fontSize:22,flexShrink:0}}>{step.icon}</span>
        <div style={{flex:1,minWidth:0}}>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
            <span style={{fontSize:10,fontWeight:800,color,letterSpacing:1.2}}>STEP {step.step}</span>
            {complete&&<span style={{fontSize:9,background:color,color:"#000",padding:"1px 7px",borderRadius:20,fontWeight:900}}>✓ DONE</span>}
          </div>
          <div style={{fontWeight:700,fontSize:14,color:"#f1f5f9",marginTop:2,fontFamily:"'Syne',sans-serif"}}>{step.title}</div>
          <div style={{marginTop:6,height:3,background:"rgba(255,255,255,0.06)",borderRadius:3}}>
            <div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:3,transition:"width 0.4s"}}/>
          </div>
          <div style={{fontSize:10,color:"#475569",marginTop:2}}>{done}/{total}</div>
        </div>
        <span style={{color:"#2d3748",fontSize:16,transform:open?"rotate(90deg)":"none",transition:"0.2s"}}>›</span>
      </div>

      {open && (
        <div style={{padding:"0 16px 16px"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:7}}>
            {step.items.map(item=>{
              const key=`${roadmapId}|${step.id}|${item}`;
              const ticked=!!checked[key];
              return (
                <label key={item} style={{
                  display:"flex",alignItems:"flex-start",gap:9,cursor:"pointer",
                  padding:"8px 10px",
                  background:ticked?`${color}12`:"rgba(255,255,255,0.02)",
                  borderRadius:8,border:`1px solid ${ticked?color+"28":"transparent"}`,
                  transition:"all 0.2s",
                }}>
                  <input type="checkbox" checked={!!ticked} onChange={()=>onToggle(key)}/>
                  <span className={ticked?"check-pop":""} style={{
                    width:16,height:16,minWidth:16,borderRadius:4,
                    border:`2px solid ${ticked?color:"#2d3748"}`,
                    background:ticked?color:"transparent",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    fontSize:10,color:"#000",fontWeight:900,transition:"0.2s",flexShrink:0,marginTop:1,
                  }}>{ticked?"✓":""}</span>
                  <span style={{fontSize:12,color:ticked?"#475569":"#cbd5e1",textDecoration:ticked?"line-through":"none",lineHeight:1.5}}>
                    {item}
                  </span>
                </label>
              );
            })}
          </div>
          {step.tags&&step.tags.length>0&&(
            <div style={{marginTop:12,display:"flex",flexWrap:"wrap",gap:6}}>
              {step.tags.map(t=>(
                <span key={t} style={{
                  padding:"3px 9px",borderRadius:20,fontSize:10,fontWeight:700,
                  background:`${color}18`,color,border:`1px solid ${color}28`,
                }}>{t}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TrackView({ track, checked, onToggle }) {
  const rm = ROADMAPS[track];
  const pct = getProgress(track, checked);
  return (
    <div className="fade-up">
      <div style={{
        background:rm.bg,borderRadius:18,padding:"24px 22px 20px",
        marginBottom:22,position:"relative",overflow:"hidden",
      }}>
        <div style={{position:"absolute",right:-14,top:-14,fontSize:110,opacity:0.07,transform:"rotate(-8deg)",pointerEvents:"none"}}>{rm.emoji}</div>
        <div style={{fontSize:32,marginBottom:6}}>{rm.emoji}</div>
        <h2 style={{color:"#fff",margin:"0 0 4px",fontSize:22,fontWeight:900,fontFamily:"'Syne',sans-serif"}}>{rm.label}</h2>
        <p style={{color:"rgba(255,255,255,0.4)",fontSize:12,margin:"0 0 16px"}}>{rm.steps.length} steps · Build real things</p>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{flex:1,height:6,background:"rgba(255,255,255,0.08)",borderRadius:6}}>
            <div style={{height:"100%",width:`${pct}%`,background:rm.color,borderRadius:6,transition:"width 0.5s"}}/>
          </div>
          <span style={{fontSize:18,fontWeight:900,color:rm.accent,minWidth:44,fontFamily:"'Syne',sans-serif"}}>{pct}%</span>
        </div>
      </div>
      {rm.steps.map(s=>(
        <StepCard key={s.id} step={s} roadmapId={rm.id} checked={checked} onToggle={onToggle} color={rm.color}/>
      ))}
    </div>
  );
}

function Overview({ checked, streak, goals, setGoals, earned }) {
  const [qIdx, setQIdx] = useState(0);
  useEffect(()=>{ const t=setInterval(()=>setQIdx(i=>(i+1)%QUOTES.length),28000); return()=>clearInterval(t); },[]);
  const total = TRACK_ORDER.reduce((s,id)=>s+ROADMAPS[id].steps.reduce((a,st)=>a+st.items.length,0),0);
  const done = totalChecked(checked);
  const overall = Math.round((done/total)*100);
  const daysLeft = getDaysLeft();
  const urgency = daysLeft<100?"#ef4444":daysLeft<200?"#f59e0b":"#10b981";

  return (
    <div className="fade-up">
      {/* Hero */}
      <div style={{
        background:"linear-gradient(135deg,#0f0728,#08061e)",
        borderRadius:20,padding:"26px 22px",marginBottom:20,position:"relative",overflow:"hidden",
      }}>
        <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at top left,rgba(139,92,246,0.2) 0%,transparent 65%)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",inset:0,background:"radial-gradient(ellipse at bottom right,rgba(236,72,153,0.1) 0%,transparent 60%)",pointerEvents:"none"}}/>
        <div style={{fontSize:12,fontWeight:800,color:"#8b5cf6",letterSpacing:2,marginBottom:8}}>YOUR MISSION</div>
        <h1 style={{color:"#f1f5f9",fontSize:24,fontWeight:900,margin:"0 0 6px",lineHeight:1.2,fontFamily:"'Syne',sans-serif"}}>
          Full-Stack Engineer<br/><span style={{color:"#a78bfa"}}>One Year. Five Tracks.</span>
        </h1>
        <p style={{color:"#334155",fontSize:12,margin:"0 0 18px"}}>Python · SQL · Node.js · DevOps · Interview Prep</p>

        {/* Countdown */}
        <div style={{
          background:`${urgency}14`,border:`1px solid ${urgency}33`,borderLeft:`3px solid ${urgency}`,
          borderRadius:10,padding:"12px 16px",marginBottom:16,display:"flex",alignItems:"center",gap:10,
        }}>
          <span style={{fontSize:22}}>⏰</span>
          <div>
            <div style={{fontSize:20,fontWeight:900,color:urgency,fontFamily:"'Syne',sans-serif"}}>{daysLeft} days left</div>
            <div style={{fontSize:11,color:"#475569",marginTop:1}}>Your one-year deadline · For Mama & your siblings 💛</div>
          </div>
        </div>

        {/* Overall progress */}
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{flex:1,height:8,background:"rgba(255,255,255,0.06)",borderRadius:8}}>
            <div style={{
              height:"100%",width:`${overall}%`,borderRadius:8,
              background:"linear-gradient(90deg,#8b5cf6,#ec4899)",transition:"width 0.6s",
            }}/>
          </div>
          <span style={{fontSize:20,fontWeight:900,color:"#c4b5fd",fontFamily:"'Syne',sans-serif"}}>{overall}%</span>
        </div>
        <div style={{fontSize:11,color:"#334155",marginTop:4}}>{done} of {total} tasks complete</div>
      </div>

      <StreakWidget streak={streak}/>

      {/* Track cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10,margin:"16px 0"}}>
        {TRACK_ORDER.map(id=>{
          const rm=ROADMAPS[id]; const pct=getProgress(id,checked);
          return (
            <div key={id} style={{background:rm.bg,borderRadius:14,padding:14,position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",right:-6,top:-6,fontSize:48,opacity:0.1}}>{rm.emoji}</div>
              <div style={{fontSize:18,marginBottom:3}}>{rm.emoji}</div>
              <div style={{fontSize:12,fontWeight:800,color:"#f1f5f9",fontFamily:"'Syne',sans-serif"}}>{rm.label}</div>
              <div style={{fontSize:20,fontWeight:900,color:rm.accent,margin:"4px 0",fontFamily:"'Syne',sans-serif"}}>{pct}%</div>
              <div style={{height:3,background:"rgba(255,255,255,0.06)",borderRadius:3}}>
                <div style={{height:"100%",width:`${pct}%`,background:rm.color,borderRadius:3,transition:"width 0.5s"}}/>
              </div>
            </div>
          );
        })}
      </div>

      <WeeklyGoals goals={goals} setGoals={setGoals}/>

      {/* Quote */}
      <div style={{
        background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",
        borderRadius:14,padding:"18px 20px",marginBottom:16,position:"relative",overflow:"hidden",
      }}>
        <div style={{position:"absolute",top:-8,left:10,fontSize:60,opacity:0.05,fontFamily:"Georgia",color:"#fff",lineHeight:1}}>"</div>
        <p style={{fontSize:14,lineHeight:1.8,color:"#e2e8f0",fontStyle:"italic",position:"relative",zIndex:1}}>
          {QUOTES[qIdx].text}
        </p>
        <p style={{margin:"10px 0 0",fontSize:11,color:"#475569",fontWeight:800,letterSpacing:1}}>— {QUOTES[qIdx].author}</p>
      </div>

      <BadgeShelf earned={earned}/>

      {/* Why */}
      <div style={{
        background:"rgba(255,215,0,0.05)",border:"1px solid rgba(255,215,0,0.15)",
        borderRadius:14,padding:18,textAlign:"center",marginTop:16,
      }}>
        <div style={{fontSize:24,marginBottom:6}}>👨‍👩‍👧‍👦</div>
        <div style={{color:"#fcd34d",fontSize:13,fontWeight:800,marginBottom:4,fontFamily:"'Syne',sans-serif"}}>Your Why</div>
        <div style={{color:"#64748b",fontSize:12,lineHeight:1.8}}>
          Every checkbox is a promise kept.<br/>
          Mama and your siblings are counting on <strong style={{color:"#f1f5f9"}}>you</strong>.<br/>
          You are enough. Keep going.
        </div>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [checked, setChecked] = useLS("cv2_checked", {});
  const [activityLog, setActivityLog] = useLS("cv2_activity", []);
  const [goals, setGoals] = useLS("cv2_goals", []);
  const [seenBadges, setSeenBadges] = useLS("cv2_seen_badges", []);
  const [activeTab, setActiveTab] = useState("overview");
  const [emailOpen, setEmailOpen] = useState(false);
  const [newBadge, setNewBadge] = useState(null);

  const streak = computeStreak(activityLog);
  const earned = earnedBadges(checked, streak);

  // Badge notification
  useEffect(()=>{
    const fresh = earned.filter(id=>!seenBadges.includes(id));
    if (fresh.length>0) {
      const b = BADGES.find(b=>b.id===fresh[0]);
      setNewBadge(b);
      setSeenBadges(s=>[...s,...fresh]);
      setTimeout(()=>setNewBadge(null),4000);
    }
  },[earned.join(",")]);

  const onToggle = useCallback(key => {
    setChecked(c=>({...c,[key]:!c[key]}));
    const today = todayKey();
    setActivityLog(log=> log.includes(today)?log:[...log,today]);
  },[]);

  const tabs = [
    {id:"overview",label:"Home",emoji:"🏠"},
    {id:"python",label:"Python",emoji:"🐍"},
    {id:"sql",label:"SQL",emoji:"🗄️"},
    {id:"nodejs",label:"Node.js",emoji:"💚"},
    {id:"devops",label:"DevOps",emoji:"☁️"},
    {id:"interview",label:"Interview",emoji:"💼"},
    {id:"archive",label:"Archive",emoji:"📁"},
  ];

  const total = TRACK_ORDER.reduce((s,id)=>s+ROADMAPS[id].steps.reduce((a,st)=>a+st.items.length,0),0);
  const done = totalChecked(checked);
  const overall = Math.round((done/total)*100);

  return (
    <div style={{minHeight:"100vh",background:"#06080f",color:"#f1f5f9"}}>

      {/* Badge toast */}
      {newBadge && (
        <div className="badge-pop" style={{
          position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",
          zIndex:2000,background:"linear-gradient(90deg,#1e1b4b,#2d1b69)",
          border:"1px solid #8b5cf644",borderRadius:14,padding:"12px 20px",
          display:"flex",alignItems:"center",gap:12,boxShadow:"0 20px 60px rgba(0,0,0,0.6)",
        }}>
          <span style={{fontSize:28}}>{newBadge.emoji}</span>
          <div>
            <div style={{fontSize:11,color:"#8b5cf6",fontWeight:800,letterSpacing:1}}>BADGE UNLOCKED</div>
            <div style={{fontSize:14,fontWeight:800,color:"#f1f5f9",fontFamily:"'Syne',sans-serif"}}>{newBadge.label}</div>
            <div style={{fontSize:11,color:"#64748b"}}>{newBadge.desc}</div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{
        background:"rgba(6,8,15,0.96)",borderBottom:"1px solid rgba(255,255,255,0.06)",
        padding:"11px 14px",position:"sticky",top:0,zIndex:100,
        backdropFilter:"blur(16px)",display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,
      }}>
        <div>
          <div style={{fontSize:14,fontWeight:900,color:"#f1f5f9",fontFamily:"'Syne',sans-serif",letterSpacing:-0.3}}>
            🚀 Chariey's Journey
          </div>
          <div style={{fontSize:10,color:"#334155"}}>{overall}% · {streak}🔥 · {getDaysLeft()}d left</div>
        </div>
        <button onClick={()=>setEmailOpen(true)} style={{
          padding:"7px 12px",background:"linear-gradient(90deg,#6366f1,#8b5cf6)",
          border:"none",borderRadius:8,color:"#fff",fontSize:11,fontWeight:800,cursor:"pointer",
        }}>📧 Remind Me</button>
      </div>

      {/* Tabs */}
      <div style={{
        display:"flex",overflowX:"auto",borderBottom:"1px solid rgba(255,255,255,0.05)",
        background:"rgba(6,8,15,0.9)",padding:"0 6px",gap:0,scrollbarWidth:"none",
      }}>
        {tabs.map(tab=>(
          <button key={tab.id} onClick={()=>setActiveTab(tab.id)} style={{
            padding:"11px 12px",background:"transparent",border:"none",
            borderBottom:`2px solid ${activeTab===tab.id?"#8b5cf6":"transparent"}`,
            color:activeTab===tab.id?"#f1f5f9":"#334155",cursor:"pointer",
            fontSize:11,fontWeight:activeTab===tab.id?800:500,
            whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4,
            transition:"all 0.2s",fontFamily:"'DM Sans',sans-serif",
          }}>
            <span>{tab.emoji}</span><span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{maxWidth:700,margin:"0 auto",padding:"18px 14px 72px"}}>
        {activeTab==="overview" && <Overview checked={checked} streak={streak} goals={goals} setGoals={setGoals} earned={earned}/>}
        {TRACK_ORDER.includes(activeTab) && <TrackView track={activeTab} checked={checked} onToggle={onToggle}/>}
        {activeTab==="archive" && (
          <div className="fade-up">
            <div style={{marginBottom:20}}>
              <h2 style={{color:"#f1f5f9",fontFamily:"'Syne',sans-serif",fontSize:20,fontWeight:900,marginBottom:4}}>📁 Completed Tasks</h2>
              <p style={{color:"#334155",fontSize:12}}>{done} tasks done · Every one of these is a win.</p>
            </div>
            <Archive checked={checked}/>
          </div>
        )}
      </div>

      <EmailModal open={emailOpen} onClose={()=>setEmailOpen(false)} checked={checked} streak={streak}/>
    </div>
  );
}