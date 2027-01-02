const responseSchema = {
  type:"OBJECT",
  properties:{
    intro:{type:"STRING"},
    observations:{type:"ARRAY",items:{type:"STRING"}},
    strengths:{type:"ARRAY",items:{type:"STRING"}},
    pathways:{type:"ARRAY",items:{type:"OBJECT",properties:{name:{type:"STRING"},why:{type:"STRING"}},required:["name","why"]}},
    majors:{type:"ARRAY",items:{type:"OBJECT",properties:{code:{type:"STRING"},name:{type:"STRING"},why:{type:"STRING"}},required:["code","name","why"]}},
    questions:{type:"ARRAY",items:{type:"STRING"}}
  },
  required:["intro","observations","strengths","pathways","majors","questions"]
};
module.exports = async function handler(req,res){
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed"});}
  const key=process.env.GEMINI_API_KEY;
  if(!key)return res.status(503).json({error:"Reflection service unavailable"});
  try{
    const {story="",answers={},questions=[],mbti="",ennea=""}=req.body||{};
    if(typeof story!=="string"||story.length>8000)return res.status(400).json({error:"Invalid story length"});
    const majors=require("../data/majors.json");
    const quizSummary=Object.entries(answers).map(([i,v])=>`${questions[Number(i)]||"คำถาม"}: ${v}`).join("\n");
    const prompt=`คุณเป็นผู้ช่วยด้านการแนะแนวสำหรับนักเรียนชั้น ม.3 ทำหน้าที่สังเคราะห์ข้อมูลอย่างระมัดระวัง ไม่วินิจฉัย ไม่ติดป้าย ไม่ทำนายอนาคต และไม่กำหนดอาชีพแทนนักเรียน
ตอบเป็นภาษาไทย กระชับ เข้าใจง่าย เป็นธรรมชาติ เรียกผู้รับผลว่า "นักเรียน" ห้ามกล่าวถึง AI การประมวลผล หรือระบบเบื้องหลัง
ใช้เฉพาะข้อมูลที่นักเรียนให้มา ห้ามแต่งข้อเท็จจริง ห้ามอนุมานบุคลิกภาพจาก MBTI/Enneagram ให้ใช้เฉพาะเมื่อผู้เรียนกรอก และถือเป็นข้อมูลประกอบเท่านั้น ประสบการณ์จริงและเรื่องเล่ามีน้ำหนักมากกว่า
เรื่องเล่าอาจยาวได้ถึง 8,000 ตัวอักษร โปรดอ่านภาพรวมและดึงประเด็นที่มีหลักฐานจากข้อความ หลีกเลี่ยงคำชมลอย ๆ ทุกข้อสังเกตต้องโยงกับคำตอบ/เรื่องเล่า
เลือกวิชาเอกจากรายการที่ให้เท่านั้น ไม่สร้างชื่อหรือรหัสเอง เลือกไม่เกิน 5 รายการ และอธิบายว่าเป็นเพียงตัวเลือกให้สำรวจ หากข้อมูลไม่พอให้เลือกน้อยกว่า ห้ามอ้างว่าเป็นข้อกำหนดเข้าศึกษาต่อ
กลุ่มอาชีพให้เสนอเป็นกลุ่มกว้าง ๆ ไม่เกิน 3 กลุ่ม ไม่จำเป็นต้องระบุอาชีพเฉพาะเจาะจงมาก
คำตอบแบบสอบถาม:\n${quizSummary}\nบุคลิกภาพที่นักเรียนระบุเอง: MBTI=${mbti||"ไม่ได้ระบุ"}, Enneagram=${ennea||"ไม่ได้ระบุ"}\nเรื่องเล่าของนักเรียน:\n${story}\nรายการวิชาเอกที่เปิดตามข้อมูลปี 2570:\n${majors.map(m=>`${m.code}: ${m.name} (${m.group})`).join("\n")}\nคืนค่า JSON ตาม schema เท่านั้น`;
    const model=process.env.GEMINI_MODEL||"gemini-3.5-flash-lite";
    let lastStatus=0;
    for(let attempt=0;attempt<3;attempt++){
      const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",responseJsonSchema:responseSchema,temperature:0.45,maxOutputTokens:3500}})
      });
      lastStatus=response.status;
      if(response.ok){
        const raw=await response.json();
        const text=raw.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";
        const result=JSON.parse(text);
        return res.status(200).json(result);
      }
      if(response.status!==429&&response.status!==500&&response.status!==502&&response.status!==503)break;
      await new Promise(r=>setTimeout(r,700*(2**attempt)+Math.floor(Math.random()*400)));
    }
    console.error("Reflection provider unavailable", {status:lastStatus});
    return res.status(503).json({error:"Reflection service unavailable"});
  }catch(err){
    console.error("Reflection request failed", {name:err.name});
    return res.status(500).json({error:"Could not create reflection"});
  }
};