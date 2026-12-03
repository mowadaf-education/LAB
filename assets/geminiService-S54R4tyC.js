import{Y as J}from"./vendor-firebase-7AB9Tm7a.js";import{logger as u}from"./loggingService-BAYANuUG.js";import{b as G,a1 as P}from"./index-DENtPHH7.js";const z=[".github.io",".gitlab.io",".bitbucket.io"];function _(t){if(!t||typeof t!="string")return!1;const n=t.trim().toLowerCase();return z.some(i=>n.endsWith(i))}function k(t){return!_(t)}function T(t,n,i=!1){const a=(n||"").trim();return t===405||i&&(t===404||t===405)?"تعذر الاتصال بخادم الذكاء الاصطناعي لأن الموقع مستضاف كصفحة ثابتة (GitHub Pages) ولا يضم خادم API خلفي (HTTP 405). يرجى فتح المنصة عبر رابط الخادم الكامل أو تسجيل الدخول لتفعيل التحليل السحابي، أو استخدام «تعبئة النموذج يدوياً» أدناه.":t===401?"يرجى تسجيل الدخول بحساب Firebase الرسمي لتفعيل التحليل بالذكاء الاصطناعي (أو استخدم التعبئة اليدوية أدناه).":t===403?a||"تعذر التحليل بالذكاء الاصطناعي (HTTP 403): يرجى التحقق من صلاحيات الحساب.":t===429?a||"تم تجاوز الحد المسموح من طلبات الذكاء الاصطناعي حالياً. يرجى المحاولة بعد قليل.":a||`تعذر التحليل بالذكاء الاصطناعي (HTTP ${t})`}const e={STRING:"STRING",NUMBER:"NUMBER",INTEGER:"INTEGER",BOOLEAN:"BOOLEAN",ARRAY:"ARRAY",OBJECT:"OBJECT"},S="gemini-4-hydrogen",v="gemini-4-hydrogen",K=["beaker","erlenmeyer","graduated_cylinder","volumetric_flask","mohr_burette","volumetric_pipette","graduated_pipette","test_tube","round_flask","stirring_rod","separatory_funnel","liebig_condenser","filter_funnel","woulfe_bottle","petri_dish","watch_glass","dropper_bottle","porcelain_crucible","desiccator","alcohol_lamp","mortar_pestle","crystallizer","buchner_funnel","reagent_bottle","lab_thermometer","kipp_apparatus","microscope_slides","evaporating_dish","wash_bottle","soxhlet_extractor","vigreux_column","u_tube_electrolysis","gas_syringe","dropping_funnel","reagent_bottle_clear","buchner_vacuum_flask","allihn_condenser","vacuum_bell_jar","side_arm_test_tube","footed_glass"];function b(t,n=1e3){return t?t.slice(0,n).replace(/</g,"&lt;").replace(/>/g,"&gt;"):""}function H(){return typeof window<"u"&&window.location?window.location.hostname:""}function M(t){const n=t.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"").trim();return JSON.parse(n)}async function x(t){var a,r;if(!((a=G)!=null&&a.currentUser))throw new Error("UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS");const i=await J(P,"generateContent")(t);return{text:String(((r=i==null?void 0:i.data)==null?void 0:r.text)||"")}}function O(t,n){const i=t instanceof Error?t.message:String(t||""),a=typeof t=="object"&&t!==null&&"code"in t?String(t.code||""):"";return i==="UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS"||a.includes("unauthenticated")?new Error(T(401,"",n)):a.includes("resource-exhausted")?new Error(T(429,"",n)):a.includes("permission-denied")?new Error(T(403,"",n)):new Error(T(405,"",n))}async function Y(t,n=2,i=1e3){var o,R,w,A;const a=H(),r=_(a),s=k(a),c="/api/gemini";let l="";try{(o=G)!=null&&o.currentUser&&(l=await G.currentUser.getIdToken())}catch(d){console.warn("Could not retrieve Firebase token for Gemini API:",d)}if(s){for(let d=0;d<=n;d++)try{const m={"Content-Type":"application/json"};l&&(m.Authorization=`Bearer ${l}`);const p=await fetch(c,{method:"POST",headers:m,body:JSON.stringify(t)});if(!p.ok){const f=(await p.json().catch(()=>({}))).error||"";if(p.status===405||p.status===404){try{const I=await x(t);if(I.text)return{data:{text:I.text}}}catch{}throw new Error(T(p.status,f,r))}if((p.status===503||p.status===429||f.includes("503")||f.includes("high demand"))&&d<n){await new Promise(I=>setTimeout(I,i*(d+1)));continue}throw new Error(T(p.status,f,r))}return{data:{text:(await p.json()).text}}}catch(m){if((((R=m==null?void 0:m.message)==null?void 0:R.includes("503"))||((w=m==null?void 0:m.message)==null?void 0:w.includes("high demand"))||((A=m==null?void 0:m.message)==null?void 0:A.includes("fetch")))&&d<n){await new Promise(C=>setTimeout(C,i*(d+1)));continue}throw m}throw new Error("خدمة الذكاء الاصطناعي تشهد ضغطاً حالياً، يرجى المحاولة لاحقاً.")}try{const d=await x(t);if(d.text)return{data:{text:d.text}}}catch(d){throw O(d,r)}throw new Error(T(405,"",r))}const y=null,g=(t,n)=>Y;async function h(){return!0}async function q(t,n=5,i=3e3){var a;try{if(!await h())return u.error("No API key available for Gemini."),null;const l=(await g(y,"generateContent")({model:S,contents:`Provide detailed chemical information for: \`<input>${b(t,200)}</input>\`. 
      Return the data in JSON format with the following fields:
      - nameEn: English name
      - nameAr: Arabic name
      - formula: Chemical formula
      - casNumber: CAS registry number
      - storageTemp: Recommended storage temperature (e.g. "2-8°C", "Room Temp")
      - hazardClass: either 'safe' or 'danger'
      - ghs: array of GHS codes (e.g. ["GHS01", "GHS02"])
      - expiryYears: typical shelf life in years as a number
      - notes: brief safety and storage notes in Arabic`,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},storageTemp:{type:e.STRING},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},expiryYears:{type:e.NUMBER},notes:{type:e.STRING}},required:["nameEn","nameAr","formula","casNumber","storageTemp","hazardClass","ghs","expiryYears","notes"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(r){const s=(r==null?void 0:r.message)||String(r),c=s.includes("quota")||s.includes("RESOURCE_EXHAUSTED");if((r==null?void 0:r.status)==="RESOURCE_EXHAUSTED"||(r==null?void 0:r.code)===429||c){if(s.includes("check your plan and billing details")||s.includes("Hard quota limit reached"))return u.error("Hard quota limit reached. Please check your Gemini API billing/plan."),typeof window<"u"&&((a=window.aistudio)!=null&&a.openSelectKey)&&!await window.aistudio.hasSelectedApiKey()?(u.warn("Prompting user to select their own API key due to quota exhaustion."),await window.aistudio.openSelectKey(),q(t,1,i)):null;if(n>0)return u.warn(`Rate limit hit for "${t}". Retrying in ${i}ms... (${n} retries left)`),await new Promise(l=>setTimeout(l,i)),q(t,n-1,i*1.5)}return u.error("Error fetching chemical intelligence:",r),null}}async function $(t,n=3,i=2500){if(!t||t.length===0)return[];try{if(!await h())return u.error("No API key available for Gemini."),null;const r=t.map(R=>({id:R.id,name:b(R.name,160)})),l=(await g(y,"generateContent")({model:S,contents:`You are a laboratory chemistry reference expert.
Provide accurate chemical metadata for each item in the input array, keeping the exact same "id" for every item.
Input items: ${JSON.stringify(r)}

For each item return JSON object fields:
- id: exact matching id from input
- nameEn: standard English IUPAC/common chemical name
- nameAr: standard Arabic chemical name
- formula: chemical formula (e.g. "H2SO4", "NaCl", or "" if complex mixture)
- casNumber: CAS registry number (e.g. "7664-93-9", or "" if unknown/mixture)
- storageTemp: recommended storage temperature (e.g. "Room Temp", "2-8°C", "Cool & Dry")
- hazardClass: either "safe" or "danger"
- ghs: array of applicable GHS codes from ["GHS01","GHS02","GHS03","GHS04","GHS05","GHS06","GHS07","GHS08","GHS09"]
- expiryYears: typical shelf life in years as a number (e.g. 2, 3, 5)
- notes: concise Arabic laboratory safety & storage instructions (1-2 short sentences)`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{id:{type:e.STRING},nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},storageTemp:{type:e.STRING},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},expiryYears:{type:e.NUMBER},notes:{type:e.STRING}},required:["id","nameEn","nameAr","formula","casNumber","storageTemp","hazardClass","ghs","expiryYears","notes"]}}}})).data.text;if(!l)return null;const o=JSON.parse(l.trim());return Array.isArray(o)?o:null}catch(a){const r=(a==null?void 0:a.message)||String(a);if(r.includes("quota")||r.includes("RESOURCE_EXHAUSTED")||r.includes("429")||r.includes("تم تجاوز الحد")){if(r.includes("check your plan and billing details")||r.includes("Hard quota limit reached"))throw u.error("Hard quota limit reached during batch chemical update."),new Error("RESOURCE_EXHAUSTED: تم تجاوز حصة الاستخدام المسموح بها (Quota Exceeded).");if(n>0)return u.warn(`Rate limit hit for chemical batch. Retrying in ${i}ms... (${n} retries left)`),await new Promise(c=>setTimeout(c,i)),$(t,n-1,Math.round(i*1.6));throw new Error("RESOURCE_EXHAUSTED: تم تجاوز حد الطلبات المؤقت (429). يرجى المحاولة بعد دقيقة.")}return u.error("Error fetching batch chemical intelligence:",a),null}}async function V(t){try{if(!await h())return null;const i=b(`${t.nameEn||""} ${t.nameAr?`(${t.nameAr})`:""} ${t.formula||""} ${t.casNumber?`CAS:${t.casNumber}`:""}`.trim(),240);if(!i)return null;const s=(await g(y,"generateContent")({model:S,contents:`You are an Algerian high-school laboratory safety specialist (FDS / MSDS expert).
Generate a concise, practical Arabic safety & lab preparation card for this reagent: "${i}".
Return JSON with:
- ppe: array of 3-5 required personal protective equipment items in Arabic (e.g. ["نظارات واقية", "قفازات نيتريل", "ساحب هواء (Hotte)"])
- incompatibleWith: array of 3-5 chemical classes or common reagents that must NOT be stored/mixed with it (Arabic)
- firstAid: clear emergency first-aid summary for skin/eye contact or inhalation (Arabic, 2-3 sentences)
- spillAndDisposal: safe neutralization/disposal instructions for a school lab (Arabic, 1-2 sentences)
- prepTips: practical solution preparation or dilution advice for teachers/technicians (Arabic, 1-2 sentences)
- storageRules: specific cabinet/shelf ventilation & containment advice (Arabic, 1-2 sentences)`,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{ppe:{type:e.ARRAY,items:{type:e.STRING}},incompatibleWith:{type:e.ARRAY,items:{type:e.STRING}},firstAid:{type:e.STRING},spillAndDisposal:{type:e.STRING},prepTips:{type:e.STRING},storageRules:{type:e.STRING}},required:["ppe","incompatibleWith","firstAid","spillAndDisposal","prepTips","storageRules"]}}})).data.text;return s?JSON.parse(s.trim()):null}catch(n){return u.error("Error generating chemical safety guide:",n),null}}async function ee(t){try{if(!await h())return null;const i=b(t,6e3);if(!i.trim())return[];const s=(await g(y,"generateContent")({model:S,contents:`Parse the following unstructured laboratory chemical supply list (in Arabic, French, or English) into structured chemical inventory entries.
Text:
"""
${i}
"""

For each chemical mentioned, infer accurate chemistry metadata and return a JSON array of objects:
- nameEn: standard English chemical name
- nameAr: standard Arabic chemical name
- formula: chemical formula (e.g. "HCl", "NaOH", "CuSO4")
- casNumber: CAS registry number if known, else ""
- quantity: numeric quantity mentioned (default 100 if unspecified)
- unit: one of "g", "kg", "ml", "L", "unit"
- state: "solid", "liquid", or "gas"
- hazardClass: "safe" or "danger"
- ghs: applicable GHS codes from ["GHS01","GHS02","GHS03","GHS04","GHS05","GHS06","GHS07","GHS08","GHS09"]
- storageTemp: e.g. "Room Temp" or "2-8°C"
- shelf: shelf/cabinet if mentioned in text, else ""
- notes: short Arabic safety/storage note`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},quantity:{type:e.NUMBER},unit:{type:e.STRING,enum:["g","kg","ml","L","unit"]},state:{type:e.STRING,enum:["solid","liquid","gas"]},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},storageTemp:{type:e.STRING},shelf:{type:e.STRING},notes:{type:e.STRING}},required:["nameEn","nameAr","formula","casNumber","quantity","unit","state","hazardClass","ghs","storageTemp","shelf","notes"]}}}})).data.text;if(!s)return null;const c=JSON.parse(s.trim());return Array.isArray(c)?c:null}catch(n){return u.error("Error parsing chemicals from text:",n),null}}async function B(t,n=3,i=5e3){try{if(!await h())return null;const r=g(y,"generateContent"),s=t.slice(0,150).map(o=>({nameEn:o.nameEn,nameAr:o.nameAr,hazardClass:o.hazardClass,ghs:o.ghs,shelf:o.shelf||"Unassigned"})),l=(await r({model:S,contents:`You are an expert in chemical laboratory safety and storage matrices. 
      Analyze the provided laboratory chemical inventory and its current physical shelf locations.
      
      1. Group the chemicals into ideal "Storage Zones" (e.g., Acids, Flammables, Oxidizers, Bases, General).
      2. Analyze their CURRENT "shelf" locations. Identify any dangerous incompatibilities (e.g., storing an oxidizer with a flammable on the same shelf, or an acid with a base).
      3. Return a safety grade (A, B, C, D, F).
      
      Inventory Data: ${JSON.stringify(s)}
      
      Return Arabic translated descriptions for the zones and hazard reasons where applicable.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{storageZones:{type:e.ARRAY,items:{type:e.OBJECT,properties:{zoneName:{type:e.STRING},colorCode:{type:e.STRING},recommendedChemicals:{type:e.ARRAY,items:{type:e.STRING}},description:{type:e.STRING}},required:["zoneName","colorCode","recommendedChemicals","description"]}},hazards:{type:e.ARRAY,items:{type:e.OBJECT,properties:{severity:{type:e.STRING,enum:["high","medium","low"]},location:{type:e.STRING},chemicalsInvolved:{type:e.ARRAY,items:{type:e.STRING}},reason:{type:e.STRING}},required:["severity","location","chemicalsInvolved","reason"]}},overallSafetyGrade:{type:e.STRING}},required:["storageZones","hazards","overallSafetyGrade"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(a){return((a==null?void 0:a.status)==="RESOURCE_EXHAUSTED"||(a==null?void 0:a.code)===429)&&n>0?(await new Promise(r=>setTimeout(r,i)),B(t,n-1,i*1.5)):(u.error("Error analyzing chemical storage:",a),null)}}async function U(t,n=3,i=5e3){var a;try{if(!await h())return null;const l=(await g(y,"generateContent")({model:S,contents:`Analyze these laboratory equipment items and provide: 
      1. A better Arabic name (smartNameAr).
      2. A concise Arabic description (smartDescriptionAr).
      3. An English keyword for image search (imageKeyword).
      Items: ${JSON.stringify(t)}`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{id:{type:e.STRING},smartNameAr:{type:e.STRING},smartDescriptionAr:{type:e.STRING},imageKeyword:{type:e.STRING}},required:["id","smartNameAr","smartDescriptionAr","imageKeyword"]}}}})).data.text;return JSON.parse(l)}catch(r){const s=r.message||String(r);if(s.includes("429")||s.includes("quota")||s.includes("RESOURCE_EXHAUSTED")){if(n>0)return u.warn(`Quota exceeded for equipment. Retrying in ${i/1e3}s...`),await new Promise(c=>setTimeout(c,i)),U(t,n-1,i*2);if((s.includes("check your plan and billing details")||s.includes("Hard quota limit reached"))&&typeof window<"u"&&(a=window.aistudio)!=null&&a.openSelectKey&&!await window.aistudio.hasSelectedApiKey())return await window.aistudio.openSelectKey(),U(t,1,i)}return u.error("Error fetching equipment intelligence:",r),null}}async function D(t,n=3,i=5e3){try{if(!await h())return null;const r=g(y,"generateContent"),s=t.slice(0,100).map(o=>({equipmentName:o.equipmentName,issue:o.issue,status:o.status,priority:o.priority,date:o.startDate})),l=(await r({model:S,contents:`You are an expert laboratory technician and maintenance manager in Algeria. 
      Analyze the provided equipment maintenance logs for a high school laboratory.
      
      Provide:
      1. A brief overview of the equipment health status.
      2. Identify urgent logs or equipment that break down frequently and give specific action recommendations (repair, calibrate, or scrap/replace).
      3. Recommend preventive measures for the laboratory equipment.
      
      Respond completely in Arabic.
      
      Logs: ${JSON.stringify(s)}
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{overview:{type:e.STRING},urgentActions:{type:e.ARRAY,items:{type:e.OBJECT,properties:{equipmentName:{type:e.STRING},issue:{type:e.STRING},recommendation:{type:e.STRING},actionRequired:{type:e.STRING}},required:["equipmentName","issue","recommendation","actionRequired"]}},preventiveMeasures:{type:e.ARRAY,items:{type:e.STRING}}},required:["overview","urgentActions","preventiveMeasures"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(a){return((a==null?void 0:a.status)==="RESOURCE_EXHAUSTED"||(a==null?void 0:a.code)===429)&&n>0?(await new Promise(r=>setTimeout(r,i)),D(t,n-1,i*1.5)):(u.error("Error analyzing maintenance logs:",a),null)}}async function te(t,n){try{if(!await h())return null;const s=(await g(y,"generateContent")({model:S,contents:`You are an intelligent assistant for a laboratory management system in Algeria.
      The user is asking for a specific document, form, or process.
      Match their request to one of the available forms.
      
      User query: "${b(t,500)}"
      
      Available Forms:
      ${JSON.stringify(n)}
      
      Return the path of the most appropriate form and a brief reason (in Arabic) explaining why.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{recommendedPath:{type:e.STRING},reasoning:{type:e.STRING}},required:["recommendedPath","reasoning"]}}})).data.text;return s?JSON.parse(s.trim()):null}catch(i){return u.error("Error finding smart form:",i),null}}async function j(t,n=3,i=5e3){try{if(!await h())return null;const r=g(y,"generateContent"),s=t.slice(0,100).map(o=>({subject:o.subject,level:o.level,branch:o.branch,teacher:o.teacher,progress:o.progress,status:o.status,delayWeeks:o.delayWeeks,delayReason:o.delayReason})),l=(await r({model:S,contents:`You are an expert pedagogical inspector and school director in Algeria. 
      Analyze the provided pedagogical progression tracking data for a high school.
      
      Provide:
      1. A brief overview of the progression (overview).
      2. Identify critical delays, their reasons, and provide a concrete pedagogical recommendation for the teacher/administration to catch up (criticalDelays).
      3. Provide a list of general recommendations to improve the curriculum tracking process (generalRecommendations).
      
      Respond completely in Arabic.
      
      Data: ${JSON.stringify(s)}
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{overview:{type:e.STRING},criticalDelays:{type:e.ARRAY,items:{type:e.OBJECT,properties:{subject:{type:e.STRING},teacher:{type:e.STRING},reason:{type:e.STRING},recommendation:{type:e.STRING}},required:["subject","teacher","reason","recommendation"]}},generalRecommendations:{type:e.ARRAY,items:{type:e.STRING}}},required:["overview","criticalDelays","generalRecommendations"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(a){return((a==null?void 0:a.status)==="RESOURCE_EXHAUSTED"||(a==null?void 0:a.code)===429)&&n>0?(await new Promise(r=>setTimeout(r,i)),j(t,n-1,i*1.5)):(u.error("Error analyzing pedagogical tracking:",a),null)}}async function F(t,n=3,i=5e3){try{if(!await h())return null;const c=(await g(y,"generateContent")({model:S,contents:`You are a laboratory safety expert in Algeria. 
      Analyze this laboratory incident and provide a professional investigation report.
      
      Incident: ${JSON.stringify(t)}
      
      Provide:
      1. Potential root cause analysis (rootCause).
      2. Immediate suggested corrective actions (suggestedActions - as an array).
      3. Specific safety tips in Arabic (safetyTipsAr).
      4. Long-term mitigation strategies (longTermMitigation).
      
      Respond completely in Arabic for all text fields.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{rootCause:{type:e.STRING},suggestedActions:{type:e.ARRAY,items:{type:e.STRING}},safetyTipsAr:{type:e.STRING},longTermMitigation:{type:e.STRING}},required:["rootCause","suggestedActions","safetyTipsAr","longTermMitigation"]}}})).data.text;return c?JSON.parse(c.trim()):null}catch(a){return((a==null?void 0:a.status)==="RESOURCE_EXHAUSTED"||(a==null?void 0:a.code)===429)&&n>0?(await new Promise(r=>setTimeout(r,i)),F(t,n-1,i*1.5)):(u.error("Error analyzing incident:",a),null)}}async function ae(t){try{if(!await h())return"لم يتم تمكين مفتاح API. يرجى مراجعة الإعدادات.";const i=g(y,"generateContent"),a=`You are "Mekhbari AI" (مخبري الذكي), an expert laboratory assistant specialized in the Algerian education system (Middle and High School). 
    Your expertise includes:
    1. Chemical safety and compatibility (MSDS knowledge).
    2. Physics and Chemistry experiment procedures according to the Algerian curriculum.
    3. Lab management best practices (inventory, storage, waste disposal).
    4. Laboratory calculations (normality, molarity, dilutions).
    
    Guidelines:
    - Respond strictly in Arabic (Algerian professional terminology).
    - Be precise and safety-oriented. If a request is dangerous, warn clearly.
    - Reference Algerian school legislation when relevant.
    - Keep responses concise but helpful.
    `,r=t.slice(-10).map(o=>`${o.role==="user"?"User":"Model"}: ${b(o.parts,2e3)}`).join(`
`),s=`${a}

Conversation history:
${r}

Model response:`;return(await i({model:v,contents:s})).data.text||"عذراً، لم أتمكن من توليد إجابة."}catch(n){return u.error("Lab Assistant Chat Error:",n),"عذراً، حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى المحاولة لاحقاً."}}async function re(t){try{if(!await h())return null;const r=(await g(y,"generateContent")({model:v,contents:[{role:"user",parts:[{text:"Identify the laboratory equipment or chemical in this image. Provide its name in Arabic, its primary use in school labs, and common safety warnings. Respond in JSON format with fields: nameAr, primaryUse, safetyWarnings."},{inlineData:{mimeType:"image/jpeg",data:t}}]}],config:{responseMimeType:"application/json"}})).data.text;return JSON.parse(r||"{}")}catch(n){return u.error("AI Image Analysis Error:",n),null}}async function L(t,n=3,i=5e3){try{if(!await h())return null;const c=(await g(y,"generateContent")({model:S,contents:`You are an expert laboratory technician in Algeria. 
      Review this laboratory experiment and provide a professional summary and safety guidance.
      
      Experiment Data: ${JSON.stringify(t)}
      
      Provide:
      1. A professional Arabic title (smartTitle).
      2. A concise pedagogical outcome in Arabic (smartOutcome).
      3. Critical safety notes in Arabic (suggestedSafetyNotes).
      4. List of materials likely needed based on the title if they are missing (materialsNeeded).
      
      Respond completely in Arabic.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{smartTitle:{type:e.STRING},smartOutcome:{type:e.STRING},suggestedSafetyNotes:{type:e.STRING},materialsNeeded:{type:e.ARRAY,items:{type:e.OBJECT,properties:{name:{type:e.STRING},estimatedQty:{type:e.STRING}},required:["name","estimatedQty"]}}},required:["smartTitle","smartOutcome","suggestedSafetyNotes","materialsNeeded"]}}})).data.text;return c?JSON.parse(c.trim()):null}catch(a){return((a==null?void 0:a.status)==="RESOURCE_EXHAUSTED"||(a==null?void 0:a.code)===429)&&n>0?(await new Promise(r=>setTimeout(r,i)),L(t,n-1,i*1.5)):(u.error("Error analyzing experiment:",a),null)}}function X(t){const n=t.catalogSummary.slice(0,80).map(r=>`${String(r.id||"")}: ${String(r.nameAr||"")} (${String(r.designationFr||"")}) [img:${String(r.imageKey||"")}]`).join(`
`),a=[{text:`You are an expert Algerian Ministry of National Education physics, chemistry, and biology laboratory curator & equipment specialist.
Identify the laboratory glassware or porcelain item described by the user or shown in the uploaded image.

${t.query?`User query / name hint: "${t.query}"`:"User uploaded an image without text; identify the glassware precisely from visual shape, necks, graduations, spouts, stoppers, or side-arms."}

Existing catalog reference (check if it matches an exact existing model, or leave matchedCatalogId empty if this is a distinct new model such as a 3-neck flask, Graham coil condenser, Soxhlet adapter, Thiele tube, Dean-Stark trap, etc.):
${n||"(none provided)"}

Return strictly structured JSON using professional Algerian Arabic scientific terminology and accurate French designation:
- nameAr: concise Arabic model name without forcing capacity if multi-size (e.g. "حوجلة كروية بثلاث أعناق")
- designationFr: accurate French lab designation (e.g. "Ballon tricol à cols rodés en verre borosilicaté")
- type: short Arabic type label (e.g. "حوجلة ثلاثية الأعناق", "مكثف", "قمع")
- category: one of ['heating_mixing', 'volumetric_measuring', 'titration_pipetting', 'tubes_rods', 'distillation_separation', 'biology_containers', 'storage_general']
- categoryAr: Arabic category title matching category
- material: construction material in Arabic (e.g. "زجاج البوروسيليكات 3.3 (Pyrex)")
- capacities: array of 2-5 standard lab capacities/dimensions (e.g. ["100 ml", "250 ml", "500 ml"])
- defaultCapacity: primary capacity from capacities array (or matching user query)
- precisionClass: accuracy or design class in Arabic
- thermalResistance: thermal/chemical resistance note in Arabic
- primaryUses: practical school/university laboratory uses in Arabic (1-2 sentences)
- careAndSafety: cleaning, storage, and breakage prevention rules in Arabic (1-2 sentences)
- defaultUnit: "قطعة" or "علبة" or "كغ"
- defaultLocation: recommended cabinet/shelf location in Arabic (e.g. "خزانة الفصل والتقطير — الرف E2")
- suggestedQuantity: sensible integer stock quantity (e.g. 2 to 10)
- keywords: 4-6 search keywords in Arabic and French
- matchedCatalogId: exact matching ID from existing catalog ONLY if it is the exact same apparatus; otherwise ""
- imageKey: closest visual silhouette key from the allowed enum
- confidenceNote: 1 short Arabic sentence explaining what was detected`}];return t.imageBase64&&a.push({inlineData:{mimeType:t.mimeType,data:t.imageBase64}}),{model:v,contents:[{role:"user",parts:a}],config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{nameAr:{type:e.STRING},designationFr:{type:e.STRING},type:{type:e.STRING},category:{type:e.STRING,enum:["heating_mixing","volumetric_measuring","titration_pipetting","tubes_rods","distillation_separation","biology_containers","storage_general"]},categoryAr:{type:e.STRING},material:{type:e.STRING},capacities:{type:e.ARRAY,items:{type:e.STRING}},defaultCapacity:{type:e.STRING},precisionClass:{type:e.STRING},thermalResistance:{type:e.STRING},primaryUses:{type:e.STRING},careAndSafety:{type:e.STRING},defaultUnit:{type:e.STRING},defaultLocation:{type:e.STRING},suggestedQuantity:{type:e.NUMBER},keywords:{type:e.ARRAY,items:{type:e.STRING}},matchedCatalogId:{type:e.STRING},imageKey:{type:e.STRING,enum:K},confidenceNote:{type:e.STRING}},required:["nameAr","designationFr","type","category","material","capacities","defaultCapacity","precisionClass","thermalResistance","primaryUses","careAndSafety","defaultUnit","defaultLocation","suggestedQuantity","keywords","matchedCatalogId","imageKey","confidenceNote"]}}}}async function ne(t){var d;const n=H(),i=_(n),a=k(n),r="/api/gemini/glassware-identify",s=t.query?b(t.query,900):"",c=t.imageBase64||"",l=t.mimeType||"image/jpeg",o=(t.catalogSummary||[]).slice(0,80);let R="";try{(d=G)!=null&&d.currentUser&&(R=await G.currentUser.getIdToken())}catch(m){console.warn("Could not retrieve Firebase token for glassware AI:",m)}const w=async()=>{try{const m=X({query:s,imageBase64:c,mimeType:l,catalogSummary:o}),p=await x(m);return p.text?{result:M(p.text),error:null}:{result:null,error:null}}catch(m){return{result:null,error:m}}};if(a){const m={"Content-Type":"application/json"};R&&(m.Authorization=`Bearer ${R}`);const p=await fetch(r,{method:"POST",headers:m,body:JSON.stringify({query:s,imageBase64:c,mimeType:l,catalogSummary:o})}),E=(p.headers.get("content-type")||"").includes("application/json"),f=E?await p.json().catch(()=>({})):{};if(p.ok&&E)return f;if(p.status===405||p.status===404||!E){const N=await w();if(N.result&&N.result.nameAr)return N.result;throw N.error?O(N.error,i):new Error(T(p.status,f==null?void 0:f.error,i))}throw new Error(T(p.status,f==null?void 0:f.error,i))}const A=await w();if(A.result&&A.result.nameAr)return A.result;throw A.error?O(A.error,!0):new Error(T(405,"",!0))}export{B as a,$ as b,q as c,V as d,h as e,F as f,U as g,Y as h,re as i,D as j,ne as k,te as l,L as m,ae as n,j as o,ee as p};
