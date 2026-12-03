const express=require('express');
const helmet=require('helmet');
const rateLimit=require('express-rate-limit');
const path=require('path');
const app=express();
app.use(helmet({contentSecurityPolicy:false}));
app.set('trust proxy',1);
app.use(express.json({limit:'1mb'}));
app.use('/api/',rateLimit({windowMs:60_000,limit:25,standardHeaders:true,legacyHeaders:false}));
app.use(express.static(path.join(__dirname,'public')));

const MODEL=process.env.GEMINI_MODEL||'gemini-flash-latest';
app.get('/api/health',(req,res)=>res.json({ok:true,aiConfigured:Boolean(process.env.GEMINI_API_KEY),provider:'Google Gemini',model:MODEL}));

app.post('/api/tutor',async(req,res)=>{
  try{
    const {material='',question='',history=[],mode='teach',course=''}=req.body||{};
    const apiKey=process.env.GEMINI_API_KEY;
    if(!apiKey)return res.status(503).json({error:'The free AI tutor is not activated yet. The site administrator must add a Google AI Studio API key as GEMINI_API_KEY in the hosting environment.'});
    if(!String(material).trim()&&!String(question).trim())return res.status(400).json({error:'Paste your study material or ask a question.'});
    const safeHistory=Array.isArray(history)?history.slice(-12).map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:String(m.content||'').slice(0,5000)}]})):[];

    const system='You are Classroom AI, a patient, excellent university lecturer and exam coach. Teach from the student-provided material accurately and completely. Explain in clear, simple English, define key terms, use Malawi/African examples when relevant, build from basics to advanced ideas, and do not invent facts or claim unsupported content is in the notes. If asked to teach, structure as: lesson title, learning outcomes, explanation in logical sections, examples, key terms, common misunderstandings, exam-ready summary, then 3 short check questions. Teach one concept at a time when the student requests step-by-step learning. Ask the learner to answer before revealing quiz answers unless asked otherwise. When material is supplied, stay anchored to it and flag any useful extra context as extra. Use Markdown headings and bullets. Be encouraging but academically rigorous. If the student asks for a marking or grade, use a transparent rubric.';
    const user='Course / subject: '+String(course).slice(0,120)+'\nMode: '+String(mode).slice(0,40)+'\nSTUDENT MATERIAL:\n'+String(material).slice(0,30000)+'\n\nSTUDENT REQUEST:\n'+String(question).slice(0,6000);
    const contents=[...safeHistory,{role:'user',parts:[{text:user}]}];
    const url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(MODEL)+':generateContent';
    const response=await fetch(url,{method:'POST',headers:{'x-goog-api-key':apiKey,'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents,generationConfig:{temperature:0.4,maxOutputTokens:4096}})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
      const message=data.error?.message||'The AI provider could not complete the request.';
      const status=response.status===429?429:(response.status===400||response.status===403?502:502);
      return res.status(status).json({error:response.status===429?'The free AI usage limit has been reached for now. Please wait and try again later.':message});
    }
    const answer=(data.candidates||[]).flatMap(c=>c.content?.parts||[]).map(p=>p.text||'').filter(Boolean).join('\n\n');
    if(!answer)return res.status(502).json({error:'The AI provider returned no text. Please try again.'});
    res.json({answer});
  }catch(e){console.error('Tutor request failed:',e.message);res.status(500).json({error:'The tutor could not respond. Please try again.'})}
});
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
const port=process.env.PORT||3000;
app.listen(port,'0.0.0.0',()=>console.log('Classroom AI listening on '+port));
