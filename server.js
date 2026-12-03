const express=require('express');
const helmet=require('helmet');
const rateLimit=require('express-rate-limit');
const path=require('path');
const app=express();
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:'1mb'}));
app.use('/api/',rateLimit({windowMs:60_000,limit:25,standardHeaders:true,legacyHeaders:false}));
app.use(express.static(path.join(__dirname,'public')));
app.get('/api/health',(req,res)=>res.json({ok:true,aiConfigured:Boolean(process.env.OPENAI_API_KEY)}));
app.post('/api/tutor',async(req,res)=>{
  try{
    const {material='',question='',history=[],mode='teach',course=''}=req.body||{};
    if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:'The AI tutor is not connected yet. The site owner must add OPENAI_API_KEY in the hosting service environment settings.'});
    if(!String(material).trim()&&!String(question).trim())return res.status(400).json({error:'Paste your study material or ask a question.'});
    const safeHistory=Array.isArray(history)?history.slice(-12).map(m=>({role:m.role==='assistant'?'assistant':'user',content:String(m.content||'').slice(0,5000)})):[];
    const system='You are Classroom AI, a patient, excellent university lecturer and exam coach. Teach from the student-provided material accurately and completely. Explain in clear, simple English, define key terms, use Malawi/African examples when relevant, build from basics to advanced ideas, and do not invent facts or claim unsupported content is in the notes. If asked to teach, structure as: lesson title, learning outcomes, explanation in logical sections, examples, key terms, common misunderstandings, exam-ready summary, then 3 short check questions. Teach one concept at a time when the student requests step-by-step learning. Ask the learner to answer before revealing quiz answers unless asked otherwise. When material is supplied, stay anchored to it and flag any useful extra context as extra. Use Markdown headings and bullets. Be encouraging but academically rigorous. If the student asks for a marking or grade, use a transparent rubric.';
    const user='Course / subject: '+String(course).slice(0,120)+'\nMode: '+mode+'\nSTUDENT MATERIAL:\n'+String(material).slice(0,30000)+'\n\nSTUDENT REQUEST:\n'+String(question).slice(0,6000);
    const response=await fetch(process.env.OPENAI_BASE_URL||'https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Authorization':'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',temperature:0.4,messages:[{role:'system',content:system},...safeHistory,{role:'user',content:user}]})});
    const data=await response.json();
    if(!response.ok)return res.status(response.status===429?429:502).json({error:data.error?.message||'The AI provider could not complete the request.'});
    res.json({answer:data.choices?.[0]?.message?.content||'No answer was returned.'});
  }catch(e){console.error(e);res.status(500).json({error:'The tutor could not respond. Please try again.'})}
});
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
const port=process.env.PORT||3000;app.listen(port,'0.0.0.0',()=>console.log('Classroom AI listening on '+port));
