const express=require('express');
const helmet=require('helmet');
const rateLimit=require('express-rate-limit');
const path=require('path');
const app=express();
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:'80kb'}));
app.use('/api/',rateLimit({windowMs:60*1000,max:12,standardHeaders:true,legacyHeaders:false}));
const PORT=process.env.PORT||3000;
const roles=[
['CV & Resume Writer','Prepare tailored CVs, cover letters and professional bios.'],
['Document Formatter','Format reports, proposals, assignments and business documents.'],
['Proofreader','Correct grammar, clarity and consistency without changing meaning.'],
['Research Assistant','Create structured desk research summaries with source-verification reminders.'],
['Social Media Planner','Draft ethical social posts, calendars and campaign ideas for small businesses.'],
['Product Description Writer','Write accurate product listings from supplied facts.'],
['Transcription Editor','Clean up user-provided transcripts and meeting notes.'],
['Tutoring Assistant','Create lessons, explanations and quizzes from supplied study material.'],
['Grant Proposal Assistant','Draft grant narratives and budgets from verified organisation facts.'],
['Business Plan Assistant','Prepare practical business plans and simple market research outlines.'],
['Spreadsheet Assistant','Design spreadsheet formulas, data-cleaning steps and reporting templates.'],
['Customer Support Writer','Draft helpful FAQs, support replies and knowledge-base articles.'],
['Email Outreach Writer','Draft honest, personalised business outreach without spam or false claims.'],
['Translation Assistant','Prepare draft translations for human review, preserving meaning.'],
['Presentation Designer','Create slide outlines, speaker notes and concise presentation copy.'],
['Local Business Researcher','Build prospect lists only from public, verifiable business information.'],
['E-commerce Listing Assistant','Prepare shop category copy, titles and buyer-friendly descriptions.'],
['Podcast & Video Scriptwriter','Write original scripts, captions and short-form content.'],
['Community Project Reporter','Turn verified project updates into transparent donor reports.'],
['Data Quality Assistant','Clean, classify and summarise non-sensitive datasets supplied by clients.']
];
const markets=['Malawi small businesses','NGOs and community projects','Students and graduates','Online shops and traders','Schools and tutors','Farmers and cooperatives','Local service providers','Diaspora-owned businesses','Community organisations','Freelancers and creators'];
const agents=Array.from({length:200},(_,i)=>{const role=roles[Math.floor(i/10)],market=markets[i%10];return{id:'AG-'+String(i+1).padStart(3,'0'),name:role[0]+' — '+market,skill:role[0],market,mission:role[1],status:'ready',mode:'human-reviewed'}});
const services=[
{name:'CV and job application pack',price:'Quote per job',description:'CV refresh, cover letter and short professional bio.'},
{name:'Business social media starter pack',price:'Quote per pack',description:'One-week post calendar, captions and simple campaign ideas.'},
{name:'Document typing and formatting',price:'Quote per document',description:'Clean, professional formatting for reports and proposals.'},
{name:'Research and summary brief',price:'Quote per brief',description:'Structured desk research with links and clear source notes.'},
{name:'Small business product listings',price:'Quote per batch',description:'Accurate product titles, descriptions and FAQ copy.'},
{name:'Tutoring and revision materials',price:'Quote per topic',description:'Study notes, worked examples and practice quizzes.'}
];
app.get('/api/health',(req,res)=>res.json({ok:true,aiConfigured:!!process.env.GEMINI_API_KEY,agentCount:agents.length,mode:process.env.GEMINI_API_KEY?'ai-assisted':'manual-fallback'}));
app.get('/api/agents',(req,res)=>res.json({agents}));
app.get('/api/services',(req,res)=>res.json({services}));
app.post('/api/generate',async(req,res)=>{const {agentId,task,clientBrief}=req.body||{};const agent=agents.find(a=>a.id===agentId);if(!agent)return res.status(400).json({error:'Choose a valid agent.'});if(typeof task!=='string'||task.trim().length<8||task.length>5000)return res.status(400).json({error:'Describe the deliverable in 8–5000 characters.'});if(!process.env.GEMINI_API_KEY)return res.status(503).json({error:'AI is not activated yet. Add GEMINI_API_KEY in the Render service Environment settings. Until then, use the manual work plan and templates; no agent is earning in the background.'});
try{const model=process.env.GEMINI_MODEL||'gemini-2.5-flash';const prompt='You are an ethical freelance production assistant. Produce an original, useful client deliverable based only on supplied facts. Do not invent credentials, statistics, testimonials, sources, client results, or guarantees. If facts are missing, use clearly marked placeholders. Do not assist deception, spam, plagiarism, academic cheating, or fabricated citations. The human operator must review the output before delivery.\nAgent role: '+agent.name+'\nMission: '+agent.mission+'\nClient brief: '+(clientBrief||'Not supplied')+'\nRequested task: '+task;
const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(process.env.GEMINI_API_KEY),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.5,maxOutputTokens:2500}})});
const data=await response.json();if(!response.ok)return res.status(502).json({error:data.error?.message||'AI provider request failed.'});
const output=data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('\n').trim();if(!output)return res.status(502).json({error:'The AI provider returned no usable content.'});res.json({agentId,output,reviewRequired:true,notice:'Review facts, quality and rights before sending to a paying client.'});
}catch(e){res.status(502).json({error:'Could not reach the AI provider. Try again later.'})}});
app.use(express.static(path.join(__dirname,'public')));
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.listen(PORT,()=>console.log('AI Income Workbench listening on '+PORT));