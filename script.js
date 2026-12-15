const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const toast = (message) => {
  const el = $("#toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(window.toastTimer); window.toastTimer = setTimeout(()=>el.classList.remove("show"),2600);
};
$("#year").textContent = new Date().getFullYear();

const menuToggle = $("#menuToggle"), mainNav = $("#mainNav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "×" : "☰";
});
$$(".main-nav a").forEach(a => a.addEventListener("click", () => {
  mainNav.classList.remove("open"); menuToggle.setAttribute("aria-expanded","false"); menuToggle.textContent="☰";
}));

$("#pixelHello").addEventListener("click",()=>toast("Pixel says: Hey! So glad you're here. Let's explore! ✨"));

const modal = $("#toolModal"), modalTitle = $("#modalTitle"), modalBody = $("#modalBody");
const closeModal = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden","true"); };
$$("[data-close]").forEach(el=>el.addEventListener("click",closeModal));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});

const toolContent = {
  timer: {title:"Classroom Timer", html:`<p>Choose a quick timer for your next classroom activity.</p><div class="modal-output" id="timerDisplay">02:00</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="modal-action" data-min="1">1 minute</button><button class="modal-action" data-min="2">2 minutes</button><button class="modal-action" data-min="5">5 minutes</button><button class="modal-action" id="timerStart">Start</button></div>`},
  groups: {title:"Random Groups", html:`<p>Enter student names separated by commas, then choose how many groups you'd like.</p><textarea id="studentNames" rows="3" style="width:100%;border:1px solid #e4d5ed;border-radius:12px;padding:12px" placeholder="Avery, Jordan, Riley, Sam..."></textarea><p><label>Number of groups <input id="groupCount" type="number" min="2" max="12" value="3" style="width:65px;padding:6px;border:1px solid #e4d5ed;border-radius:8px"></label></p><button class="modal-action" id="makeGroups">Make groups</button><div id="groupOutput"></div>`},
  spinner: {title:"Choice Spinner", html:`<p>Add a few choices and let chance make the decision!</p><input id="spinChoices" style="width:100%;padding:12px;border:1px solid #e4d5ed;border-radius:12px" value="Partner work, Independent work, Team challenge, Teacher choice"><button class="modal-action" id="spinNow">Spin the wheel</button><div class="modal-output" id="spinOutput">Ready when you are!</div>`},
  dice: {title:"Digital Dice", html:`<p>Roll a die for a quick classroom decision, movement break, or game.</p><div class="modal-output" id="diceOutput" style="font-size:48px;text-align:center">⚄</div><button class="modal-action" id="rollDice">Roll the dice</button>`}
};
$$(".tool-card").forEach(card=>card.addEventListener("click",()=>{
  const tool=toolContent[card.dataset.tool]; modalTitle.textContent=tool.title; modalBody.innerHTML=tool.html;
  modal.classList.add("open");modal.setAttribute("aria-hidden","false");wireTool(card.dataset.tool);
}));
let timerInterval=null, timerSeconds=120;
function wireTool(name){
  if(name==="timer"){
    const display=$("#timerDisplay");
    const render=()=>display.textContent=`${String(Math.floor(timerSeconds/60)).padStart(2,"0")}:${String(timerSeconds%60).padStart(2,"0")}`;
    $$("[data-min]").forEach(b=>b.addEventListener("click",()=>{clearInterval(timerInterval);timerSeconds=Number(b.dataset.min)*60;render();}));
    $("#timerStart").addEventListener("click",()=>{clearInterval(timerInterval);if(timerSeconds<=0)timerSeconds=60;timerInterval=setInterval(()=>{timerSeconds--;render();if(timerSeconds<=0){clearInterval(timerInterval);toast("Time's up! Great work, everyone!");}},1000);});
  }
  if(name==="groups") $("#makeGroups").addEventListener("click",()=>{
    const names=$("#studentNames").value.split(",").map(x=>x.trim()).filter(Boolean);
    const count=Math.max(2,Math.min(12,Number($("#groupCount").value)||2));
    if(names.length<count){$("#groupOutput").innerHTML='<p>Please enter at least as many names as groups.</p>';return;}
    names.sort(()=>Math.random()-.5);const groups=Array.from({length:count},()=>[]);
    names.forEach((n,i)=>groups[i%count].push(n));
    $("#groupOutput").innerHTML=groups.map((g,i)=>`<div class="modal-output"><b>Group ${i+1}</b><br>${g.map(escapeHtml).join(", ")}</div>`).join("");
  });
  if(name==="spinner") $("#spinNow").addEventListener("click",()=>{
    const choices=$("#spinChoices").value.split(",").map(x=>x.trim()).filter(Boolean);
    $("#spinOutput").textContent=choices.length?choices[Math.floor(Math.random()*choices.length)]:"Add a few choices first!";
  });
  if(name==="dice") $("#rollDice").addEventListener("click",()=>{$("#diceOutput").textContent=["⚀","⚁","⚂","⚃","⚄","⚅"][Math.floor(Math.random()*6)];});
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

const ideas = [
  ["design challenge","Invite students to design and build a model that solves a problem connected to {topic}. Give them a small set of materials and a test-and-improve round.","Add a measurement challenge: compare versions and explain which design worked best."],
  ["data detectives","Have students collect, sort, and represent simple data about {topic}. Ask them to look for patterns and share what the data suggests.","Add a technology connection by creating a simple digital graph or infographic."],
  ["build a model","Students create a labeled model that shows how {topic} works. Then they explain what each part does and what might happen if one part changed.","Add an engineering twist: build it, test it, and revise one feature."],
  ["create a classroom game","Teams invent a short game that helps someone practice or explain {topic}. They write the rules, test the game, and improve it after feedback.","Add coding by turning the rules into a step-by-step algorithm."]
];
$("#ideaForm").addEventListener("submit",e=>{
  e.preventDefault();const topic=$("#lessonTopic").value.trim();if(!topic)return;
  const idea=ideas[Math.floor(Math.random()*ideas.length)];
  $("#ideaResult").innerHTML=`<div class="result-icon">✦</div><div class="eyebrow">A STEM SPARK FOR ${escapeHtml(topic.toUpperCase())}</div><strong>${idea[0]}</strong><p>${idea[1].replaceAll("{topic}",escapeHtml(topic))}</p><p><b>Try this extension:</b> ${idea[2]}</p><div class="result-doodles">✦　✧　✦</div>`;
});

const searchTargets = [
  {terms:["teacher","classroom","lesson","resource","printable","morning meeting","brain break"],target:"#teacher"},
  {terms:["stem","engineering","coding","ai","science","design","lesson enhancer"],target:"#stem"},
  {terms:["student","game","challenge","explore","experiment","coding activity"],target:"#student"},
  {terms:["timer","groups","spinner","dice","tool","toolbox"],target:"#toolbox"},
  {terms:["idea","inspiration","stem idea"],target:"#stem-idea"}
];
$("#siteSearchForm").addEventListener("submit",e=>{
  e.preventDefault();
  const query=$("#siteSearch").value.trim().toLowerCase();
  if(!query){toast("Try searching for lessons, STEM, games, or classroom tools.");return;}
  const match=searchTargets.find(item=>item.terms.some(term=>term.includes(query)||query.includes(term)));
  if(match){document.querySelector(match.target).scrollIntoView({behavior:"smooth"});toast("Taking you to the "+(match.target==="#toolbox"?"Teacher Toolbox":match.target==="#stem-idea"?"STEM Idea Starter":match.target==="#teacher"?"Teacher Playground":match.target==="#stem"?"STEM Playground":"Student Playground")+"!");}
  else{toast("We're still adding resources for that search. Try teacher, STEM, student, games, or tools.");}
});
