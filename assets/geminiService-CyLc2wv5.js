import{u as F}from"./vendor-firebase-CZCMBbb3.js";import{logger as p}from"./loggingService-hOAz1aUy.js";import{aa as J,ab as P,b as O,ac as Y,ad as z,ae as M,k as d,af as h,ag as $}from"./index-DStzjhTn.js";const e={STRING:"STRING",NUMBER:"NUMBER",INTEGER:"INTEGER",BOOLEAN:"BOOLEAN",ARRAY:"ARRAY",OBJECT:"OBJECT"},R="gemini-4-hydrogen",K="gemini-4-hydrogen",L=["beaker","erlenmeyer","graduated_cylinder","volumetric_flask","mohr_burette","volumetric_pipette","graduated_pipette","test_tube","round_flask","stirring_rod","separatory_funnel","liebig_condenser","filter_funnel","woulfe_bottle","petri_dish","watch_glass","dropper_bottle","porcelain_crucible","desiccator","alcohol_lamp","mortar_pestle","crystallizer","buchner_funnel","reagent_bottle","lab_thermometer","kipp_apparatus","microscope_slides","evaporating_dish","wash_bottle","soxhlet_extractor","vigreux_column","u_tube_electrolysis","gas_syringe","dropping_funnel","reagent_bottle_clear","buchner_vacuum_flask","allihn_condenser","vacuum_bell_jar","side_arm_test_tube","footed_glass"];function G(n,i=1e3){return n?n.slice(0,i).replace(/</g,"&lt;").replace(/>/g,"&gt;"):""}function B(){return typeof window<"u"&&window.location?window.location.hostname:""}function j(n){const i=n.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"").trim();return JSON.parse(i)}async function q(n){var t,a,s;if(!((t=O)!=null&&t.currentUser))throw new d("UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS",{code:"UNAUTHENTICATED",statusCode:401});const r=await F($,"generateContent")(n);return{text:String(((a=r==null?void 0:r.data)==null?void 0:a.text)||""),keySource:(s=r==null?void 0:r.data)==null?void 0:s.keySource}}function U(n,i){var u,o;if(n instanceof d&&n.message==="UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS")return new d(h(401,"",i),{code:"UNAUTHENTICATED",statusCode:401});const r=n,t=r!=null&&r.message?String(r.message).replace(/^FirebaseError:\s*/i,"").trim():"",a=String((r==null?void 0:r.code)||"").toLowerCase(),s=(u=r==null?void 0:r.details)==null?void 0:u.code,c=(o=r==null?void 0:r.details)==null?void 0:o.keySource;return t==="UNAUTHENTICATED_FOR_CLOUD_FUNCTIONS"||a.includes("unauthenticated")?new d(h(401,"",i),{code:"UNAUTHENTICATED",statusCode:401}):a.includes("invalid-argument")?new d(h(400,t,i,s),{code:s||"USER_KEY_INVALID",keySource:c,statusCode:400}):a.includes("resource-exhausted")?new d(h(429,t,i,s),{code:s||"KEY_QUOTA_EXCEEDED",keySource:c,statusCode:429}):a.includes("permission-denied")?new d(h(403,t,i,s),{code:s||"USER_KEY_INVALID",keySource:c,statusCode:403}):a.includes("failed-precondition")?new d(h(503,t,i,s),{code:s||"SHARED_KEY_MISSING",keySource:c,statusCode:503}):a.includes("not-found")||a.includes("internal")||a.includes("unavailable")||t.toLowerCase()==="internal"?new d(h(405,"",i),{code:s||"FUNCTIONS_UNAVAILABLE",statusCode:503}):new d(h(405,"",i),{code:s||"FUNCTIONS_UNAVAILABLE",statusCode:405})}async function Q(n,i=2,r=1e3){var N,_,w,x;const t=B(),a=J(t),s=P(t),c="/api/gemini",u=Y();let o="";try{(N=O)!=null&&N.currentUser&&(o=await O.currentUser.getIdToken())}catch(y){console.warn("Could not retrieve Firebase token for Gemini API:",y)}if(s){const y=o?await z().catch(()=>null):null;for(let T=0;T<=i;T++)try{const g={"Content-Type":"application/json"};o&&(g.Authorization=`Bearer ${o}`);const m=await fetch(c,{method:"POST",headers:g,body:JSON.stringify({...n,...u?{preferPersonalKey:!0}:{},...y?{encryptedEnvelope:y}:{}})}),C=(m.headers.get("content-type")||"").includes("application/json");if(!m.ok){const b=C?await m.json().catch(()=>({})):{},v=b.error||"",E=b.code||"";if(M(m.status,E,C)){try{const I=await q(n);if(I.text)return{data:{text:I.text,keySource:I.keySource}}}catch(I){if(m.status===503&&E==="VAULT_DELEGATE_TO_FUNCTIONS")throw U(I,a)}throw new d(h(m.status,v,a,E),{code:E,keySource:b.keySource,statusCode:m.status})}if((m.status===503||v.includes("503")||v.includes("high demand"))&&E!=="VAULT_DELEGATE_TO_FUNCTIONS"&&T<i){await new Promise(I=>setTimeout(I,r*(T+1)));continue}throw new d(h(m.status,v,a,E),{code:E,keySource:b.keySource,statusCode:m.status})}const l=await m.json();return{data:{text:l.text,keySource:l.keySource}}}catch(g){if(g instanceof d)throw g;if((((_=g==null?void 0:g.message)==null?void 0:_.includes("503"))||((w=g==null?void 0:g.message)==null?void 0:w.includes("high demand"))||((x=g==null?void 0:g.message)==null?void 0:x.includes("fetch")))&&T<i){await new Promise(k=>setTimeout(k,r*(T+1)));continue}throw g}throw new d("خدمة الذكاء الاصطناعي تشهد ضغطاً حالياً، يرجى المحاولة لاحقاً.",{code:"AI_SERVICE_BUSY",statusCode:503})}try{const y=await q(n);if(y.text)return{data:{text:y.text,keySource:y.keySource}}}catch(y){throw U(y,a)}throw new d(h(405,"",a),{code:"FUNCTIONS_UNAVAILABLE",statusCode:405})}const f=null,S=(n,i)=>Q;async function A(){return!0}async function H(n,i=5,r=3e3){var t;try{if(!await A())return p.error("No API key available for Gemini."),null;const u=(await S(f,"generateContent")({model:R,contents:`Provide detailed chemical information for: \`<input>${G(n,200)}</input>\`. 
      Return the data in JSON format with the following fields:
      - nameEn: English name
      - nameAr: Arabic name
      - formula: Chemical formula
      - casNumber: CAS registry number
      - storageTemp: Recommended storage temperature (e.g. "2-8°C", "Room Temp")
      - hazardClass: either 'safe' or 'danger'
      - ghs: array of GHS codes (e.g. ["GHS01", "GHS02"])
      - expiryYears: typical shelf life in years as a number
      - notes: brief safety and storage notes in Arabic`,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},storageTemp:{type:e.STRING},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},expiryYears:{type:e.NUMBER},notes:{type:e.STRING}},required:["nameEn","nameAr","formula","casNumber","storageTemp","hazardClass","ghs","expiryYears","notes"]}}})).data.text;return u?JSON.parse(u.trim()):null}catch(a){const s=(a==null?void 0:a.message)||String(a),c=s.includes("quota")||s.includes("RESOURCE_EXHAUSTED");if((a==null?void 0:a.status)==="RESOURCE_EXHAUSTED"||(a==null?void 0:a.code)===429||c){if(s.includes("check your plan and billing details")||s.includes("Hard quota limit reached"))return p.error("Hard quota limit reached. Please check your Gemini API billing/plan."),typeof window<"u"&&((t=window.aistudio)!=null&&t.openSelectKey)&&!await window.aistudio.hasSelectedApiKey()?(p.warn("Prompting user to select their own API key due to quota exhaustion."),await window.aistudio.openSelectKey(),H(n,1,r)):null;if(i>0)return p.warn(`Rate limit hit for "${n}". Retrying in ${r}ms... (${i} retries left)`),await new Promise(u=>setTimeout(u,r)),H(n,i-1,r*1.5)}return p.error("Error fetching chemical intelligence:",a),null}}async function X(n,i=3,r=2500){if(!n||n.length===0)return[];try{if(!await A())return p.error("No API key available for Gemini."),null;const a=n.map(N=>({id:N.id,name:G(N.name,160)})),u=(await S(f,"generateContent")({model:R,contents:`You are a laboratory chemistry reference expert.
Provide accurate chemical metadata for each item in the input array, keeping the exact same "id" for every item.
Input items: ${JSON.stringify(a)}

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
- notes: concise Arabic laboratory safety & storage instructions (1-2 short sentences)`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{id:{type:e.STRING},nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},storageTemp:{type:e.STRING},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},expiryYears:{type:e.NUMBER},notes:{type:e.STRING}},required:["id","nameEn","nameAr","formula","casNumber","storageTemp","hazardClass","ghs","expiryYears","notes"]}}}})).data.text;if(!u)return null;const o=JSON.parse(u.trim());return Array.isArray(o)?o:null}catch(t){const a=(t==null?void 0:t.message)||String(t);if(a.includes("quota")||a.includes("RESOURCE_EXHAUSTED")||a.includes("429")||a.includes("تم تجاوز الحد")){if(a.includes("check your plan and billing details")||a.includes("Hard quota limit reached"))throw p.error("Hard quota limit reached during batch chemical update."),new Error("RESOURCE_EXHAUSTED: تم تجاوز حصة الاستخدام المسموح بها (Quota Exceeded).");if(i>0)return p.warn(`Rate limit hit for chemical batch. Retrying in ${r}ms... (${i} retries left)`),await new Promise(c=>setTimeout(c,r)),X(n,i-1,Math.round(r*1.6));throw new Error("RESOURCE_EXHAUSTED: تم تجاوز حد الطلبات المؤقت (429). يرجى المحاولة بعد دقيقة.")}return p.error("Error fetching batch chemical intelligence:",t),null}}async function oe(n){try{if(!await A())return null;const r=G(`${n.nameEn||""} ${n.nameAr?`(${n.nameAr})`:""} ${n.formula||""} ${n.casNumber?`CAS:${n.casNumber}`:""}`.trim(),240);if(!r)return null;const s=(await S(f,"generateContent")({model:R,contents:`You are an Algerian high-school laboratory safety specialist (FDS / MSDS expert).
Generate a concise, practical Arabic safety & lab preparation card for this reagent: "${r}".
Return JSON with:
- ppe: array of 3-5 required personal protective equipment items in Arabic (e.g. ["نظارات واقية", "قفازات نيتريل", "ساحب هواء (Hotte)"])
- incompatibleWith: array of 3-5 chemical classes or common reagents that must NOT be stored/mixed with it (Arabic)
- firstAid: clear emergency first-aid summary for skin/eye contact or inhalation (Arabic, 2-3 sentences)
- spillAndDisposal: safe neutralization/disposal instructions for a school lab (Arabic, 1-2 sentences)
- prepTips: practical solution preparation or dilution advice for teachers/technicians (Arabic, 1-2 sentences)
- storageRules: specific cabinet/shelf ventilation & containment advice (Arabic, 1-2 sentences)`,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{ppe:{type:e.ARRAY,items:{type:e.STRING}},incompatibleWith:{type:e.ARRAY,items:{type:e.STRING}},firstAid:{type:e.STRING},spillAndDisposal:{type:e.STRING},prepTips:{type:e.STRING},storageRules:{type:e.STRING}},required:["ppe","incompatibleWith","firstAid","spillAndDisposal","prepTips","storageRules"]}}})).data.text;return s?JSON.parse(s.trim()):null}catch(i){return p.error("Error generating chemical safety guide:",i),null}}async function ce(n){try{if(!await A())return null;const r=G(n,6e3);if(!r.trim())return[];const s=(await S(f,"generateContent")({model:R,contents:`Parse the following unstructured laboratory chemical supply list (in Arabic, French, or English) into structured chemical inventory entries.
Text:
"""
${r}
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
- notes: short Arabic safety/storage note`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},quantity:{type:e.NUMBER},unit:{type:e.STRING,enum:["g","kg","ml","L","unit"]},state:{type:e.STRING,enum:["solid","liquid","gas"]},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},storageTemp:{type:e.STRING},shelf:{type:e.STRING},notes:{type:e.STRING}},required:["nameEn","nameAr","formula","casNumber","quantity","unit","state","hazardClass","ghs","storageTemp","shelf","notes"]}}}})).data.text;if(!s)return null;const c=JSON.parse(s.trim());return Array.isArray(c)?c:null}catch(i){if(i instanceof d)throw i;return p.error("Error parsing chemicals from text:",i),null}}async function V(n,i=3,r=5e3){try{if(!await A())return null;const a=S(f,"generateContent"),s=n.slice(0,150).map(o=>({nameEn:o.nameEn,nameAr:o.nameAr,hazardClass:o.hazardClass,ghs:o.ghs,shelf:o.shelf||"Unassigned"})),u=(await a({model:R,contents:`You are an expert in chemical laboratory safety and storage matrices. 
      Analyze the provided laboratory chemical inventory and its current physical shelf locations.
      
      1. Group the chemicals into ideal "Storage Zones" (e.g., Acids, Flammables, Oxidizers, Bases, General).
      2. Analyze their CURRENT "shelf" locations. Identify any dangerous incompatibilities (e.g., storing an oxidizer with a flammable on the same shelf, or an acid with a base).
      3. Return a safety grade (A, B, C, D, F).
      
      Inventory Data: ${JSON.stringify(s)}
      
      Return Arabic translated descriptions for the zones and hazard reasons where applicable.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{storageZones:{type:e.ARRAY,items:{type:e.OBJECT,properties:{zoneName:{type:e.STRING},colorCode:{type:e.STRING},recommendedChemicals:{type:e.ARRAY,items:{type:e.STRING}},description:{type:e.STRING}},required:["zoneName","colorCode","recommendedChemicals","description"]}},hazards:{type:e.ARRAY,items:{type:e.OBJECT,properties:{severity:{type:e.STRING,enum:["high","medium","low"]},location:{type:e.STRING},chemicalsInvolved:{type:e.ARRAY,items:{type:e.STRING}},reason:{type:e.STRING}},required:["severity","location","chemicalsInvolved","reason"]}},overallSafetyGrade:{type:e.STRING}},required:["storageZones","hazards","overallSafetyGrade"]}}})).data.text;return u?JSON.parse(u.trim()):null}catch(t){if(((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&i>0)return await new Promise(a=>setTimeout(a,r)),V(n,i-1,r*1.5);if(t instanceof d)throw t;return p.error("Error analyzing chemical storage:",t),null}}async function D(n,i=3,r=5e3){var t;try{if(!await A())return null;const u=(await S(f,"generateContent")({model:R,contents:`Analyze these laboratory equipment items and provide: 
      1. A better Arabic name (smartNameAr).
      2. A concise Arabic description (smartDescriptionAr).
      3. An English keyword for image search (imageKeyword).
      Items: ${JSON.stringify(n)}`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{id:{type:e.STRING},smartNameAr:{type:e.STRING},smartDescriptionAr:{type:e.STRING},imageKeyword:{type:e.STRING}},required:["id","smartNameAr","smartDescriptionAr","imageKeyword"]}}}})).data.text;return JSON.parse(u)}catch(a){const s=a.message||String(a);if(s.includes("429")||s.includes("quota")||s.includes("RESOURCE_EXHAUSTED")){if(i>0)return p.warn(`Quota exceeded for equipment. Retrying in ${r/1e3}s...`),await new Promise(c=>setTimeout(c,r)),D(n,i-1,r*2);if((s.includes("check your plan and billing details")||s.includes("Hard quota limit reached"))&&typeof window<"u"&&(t=window.aistudio)!=null&&t.openSelectKey&&!await window.aistudio.hasSelectedApiKey())return await window.aistudio.openSelectKey(),D(n,1,r)}return p.error("Error fetching equipment intelligence:",a),null}}async function W(n,i=3,r=5e3){try{if(!await A())return null;const a=S(f,"generateContent"),s=n.slice(0,100).map(o=>({equipmentName:o.equipmentName,issue:o.issue,status:o.status,priority:o.priority,date:o.startDate})),u=(await a({model:R,contents:`You are an expert laboratory technician and maintenance manager in Algeria. 
      Analyze the provided equipment maintenance logs for a high school laboratory.
      
      Provide:
      1. A brief overview of the equipment health status.
      2. Identify urgent logs or equipment that break down frequently and give specific action recommendations (repair, calibrate, or scrap/replace).
      3. Recommend preventive measures for the laboratory equipment.
      
      Respond completely in Arabic.
      
      Logs: ${JSON.stringify(s)}
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{overview:{type:e.STRING},urgentActions:{type:e.ARRAY,items:{type:e.OBJECT,properties:{equipmentName:{type:e.STRING},issue:{type:e.STRING},recommendation:{type:e.STRING},actionRequired:{type:e.STRING}},required:["equipmentName","issue","recommendation","actionRequired"]}},preventiveMeasures:{type:e.ARRAY,items:{type:e.STRING}}},required:["overview","urgentActions","preventiveMeasures"]}}})).data.text;return u?JSON.parse(u.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&i>0?(await new Promise(a=>setTimeout(a,r)),W(n,i-1,r*1.5)):(p.error("Error analyzing maintenance logs:",t),null)}}async function le(n,i){try{if(!await A())return null;const s=(await S(f,"generateContent")({model:R,contents:`You are an intelligent assistant for a laboratory management system in Algeria.
      The user is asking for a specific document, form, or process.
      Match their request to one of the available forms.
      
      User query: "${G(n,500)}"
      
      Available Forms:
      ${JSON.stringify(i)}
      
      Return the path of the most appropriate form and a brief reason (in Arabic) explaining why.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{recommendedPath:{type:e.STRING},reasoning:{type:e.STRING}},required:["recommendedPath","reasoning"]}}})).data.text;return s?JSON.parse(s.trim()):null}catch(r){return p.error("Error finding smart form:",r),null}}async function Z(n,i=3,r=5e3){try{if(!await A())return null;const a=S(f,"generateContent"),s=n.slice(0,100).map(o=>({subject:o.subject,level:o.level,branch:o.branch,teacher:o.teacher,progress:o.progress,status:o.status,delayWeeks:o.delayWeeks,delayReason:o.delayReason})),u=(await a({model:R,contents:`You are an expert pedagogical inspector and school director in Algeria. 
      Analyze the provided pedagogical progression tracking data for a high school.
      
      Provide:
      1. A brief overview of the progression (overview).
      2. Identify critical delays, their reasons, and provide a concrete pedagogical recommendation for the teacher/administration to catch up (criticalDelays).
      3. Provide a list of general recommendations to improve the curriculum tracking process (generalRecommendations).
      
      Respond completely in Arabic.
      
      Data: ${JSON.stringify(s)}
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{overview:{type:e.STRING},criticalDelays:{type:e.ARRAY,items:{type:e.OBJECT,properties:{subject:{type:e.STRING},teacher:{type:e.STRING},reason:{type:e.STRING},recommendation:{type:e.STRING}},required:["subject","teacher","reason","recommendation"]}},generalRecommendations:{type:e.ARRAY,items:{type:e.STRING}}},required:["overview","criticalDelays","generalRecommendations"]}}})).data.text;return u?JSON.parse(u.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&i>0?(await new Promise(a=>setTimeout(a,r)),Z(n,i-1,r*1.5)):(p.error("Error analyzing pedagogical tracking:",t),null)}}async function ee(n,i=3,r=5e3){try{if(!await A())return null;const c=(await S(f,"generateContent")({model:R,contents:`You are a laboratory safety expert in Algeria. 
      Analyze this laboratory incident and provide a professional investigation report.
      
      Incident: ${JSON.stringify(n)}
      
      Provide:
      1. Potential root cause analysis (rootCause).
      2. Immediate suggested corrective actions (suggestedActions - as an array).
      3. Specific safety tips in Arabic (safetyTipsAr).
      4. Long-term mitigation strategies (longTermMitigation).
      
      Respond completely in Arabic for all text fields.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{rootCause:{type:e.STRING},suggestedActions:{type:e.ARRAY,items:{type:e.STRING}},safetyTipsAr:{type:e.STRING},longTermMitigation:{type:e.STRING}},required:["rootCause","suggestedActions","safetyTipsAr","longTermMitigation"]}}})).data.text;return c?JSON.parse(c.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&i>0?(await new Promise(a=>setTimeout(a,r)),ee(n,i-1,r*1.5)):(p.error("Error analyzing incident:",t),null)}}async function ue(n){try{if(!await A())return"لم يتم تمكين مفتاح API. يرجى مراجعة الإعدادات.";const r=S(f,"generateContent"),t=`You are "Mekhbari AI" (مخبري الذكي), an expert laboratory assistant specialized in the Algerian education system (Middle and High School). 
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
    `,a=n.slice(-10).map(o=>`${o.role==="user"?"User":"Model"}: ${G(o.parts,2e3)}`).join(`
`),s=`${t}

Conversation history:
${a}

Model response:`;return(await r({model:K,contents:s})).data.text||"عذراً، لم أتمكن من توليد إجابة."}catch(i){return p.error("Lab Assistant Chat Error:",i),"عذراً، حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى المحاولة لاحقاً."}}async function me(n){try{if(!await A())return null;const a=(await S(f,"generateContent")({model:K,contents:[{role:"user",parts:[{text:"Identify the laboratory equipment or chemical in this image. Provide its name in Arabic, its primary use in school labs, and common safety warnings. Respond in JSON format with fields: nameAr, primaryUse, safetyWarnings."},{inlineData:{mimeType:"image/jpeg",data:n}}]}],config:{responseMimeType:"application/json"}})).data.text;return JSON.parse(a||"{}")}catch(i){return p.error("AI Image Analysis Error:",i),null}}async function te(n,i=3,r=5e3){try{if(!await A())return null;const c=(await S(f,"generateContent")({model:R,contents:`You are an expert laboratory technician in Algeria. 
      Review this laboratory experiment and provide a professional summary and safety guidance.
      
      Experiment Data: ${JSON.stringify(n)}
      
      Provide:
      1. A professional Arabic title (smartTitle).
      2. A concise pedagogical outcome in Arabic (smartOutcome).
      3. Critical safety notes in Arabic (suggestedSafetyNotes).
      4. List of materials likely needed based on the title if they are missing (materialsNeeded).
      
      Respond completely in Arabic.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{smartTitle:{type:e.STRING},smartOutcome:{type:e.STRING},suggestedSafetyNotes:{type:e.STRING},materialsNeeded:{type:e.ARRAY,items:{type:e.OBJECT,properties:{name:{type:e.STRING},estimatedQty:{type:e.STRING}},required:["name","estimatedQty"]}}},required:["smartTitle","smartOutcome","suggestedSafetyNotes","materialsNeeded"]}}})).data.text;return c?JSON.parse(c.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&i>0?(await new Promise(a=>setTimeout(a,r)),te(n,i-1,r*1.5)):(p.error("Error analyzing experiment:",t),null)}}function ae(n){const i=n.catalogSummary.slice(0,80).map(a=>`${String(a.id||"")}: ${String(a.nameAr||"")} (${String(a.designationFr||"")}) [img:${String(a.imageKey||"")}]`).join(`
`),t=[{text:`You are an expert Algerian Ministry of National Education physics, chemistry, and biology laboratory curator & equipment specialist.
Identify the laboratory glassware or porcelain item described by the user or shown in the uploaded image.

${n.query?`User query / name hint: "${n.query}"`:"User uploaded an image without text; identify the glassware precisely from visual shape, necks, graduations, spouts, stoppers, or side-arms."}

Existing catalog reference (check if it matches an exact existing model, or leave matchedCatalogId empty if this is a distinct new model such as a 3-neck flask, Graham coil condenser, Soxhlet adapter, Thiele tube, Dean-Stark trap, etc.):
${i||"(none provided)"}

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
- confidenceNote: 1 short Arabic sentence explaining what was detected`}];return n.imageBase64&&t.push({inlineData:{mimeType:n.mimeType,data:n.imageBase64}}),{model:K,contents:[{role:"user",parts:t}],config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{nameAr:{type:e.STRING},designationFr:{type:e.STRING},type:{type:e.STRING},category:{type:e.STRING,enum:["heating_mixing","volumetric_measuring","titration_pipetting","tubes_rods","distillation_separation","biology_containers","storage_general"]},categoryAr:{type:e.STRING},material:{type:e.STRING},capacities:{type:e.ARRAY,items:{type:e.STRING}},defaultCapacity:{type:e.STRING},precisionClass:{type:e.STRING},thermalResistance:{type:e.STRING},primaryUses:{type:e.STRING},careAndSafety:{type:e.STRING},defaultUnit:{type:e.STRING},defaultLocation:{type:e.STRING},suggestedQuantity:{type:e.NUMBER},keywords:{type:e.ARRAY,items:{type:e.STRING}},matchedCatalogId:{type:e.STRING},imageKey:{type:e.STRING,enum:L},confidenceNote:{type:e.STRING}},required:["nameAr","designationFr","type","category","material","capacities","defaultCapacity","precisionClass","thermalResistance","primaryUses","careAndSafety","defaultUnit","defaultLocation","suggestedQuantity","keywords","matchedCatalogId","imageKey","confidenceNote"]}}}}async function pe(n){var x;const i=B(),r=J(i),t=P(i),a="/api/gemini/glassware-identify",s=n.query?G(n.query,900):"",c=n.imageBase64||"",u=n.mimeType||"image/jpeg",o=(n.catalogSummary||[]).slice(0,80);let N="";try{(x=O)!=null&&x.currentUser&&(N=await O.currentUser.getIdToken())}catch(y){console.warn("Could not retrieve Firebase token for glassware AI:",y)}const _=async()=>{try{const y=ae({query:s,imageBase64:c,mimeType:u,catalogSummary:o}),T=await q(y);return T.text?{result:j(T.text),error:null}:{result:null,error:null}}catch(y){return{result:null,error:y}}};if(t){const y=Y(),T=N?await z().catch(()=>null):null,g={"Content-Type":"application/json"};N&&(g.Authorization=`Bearer ${N}`);const m=await fetch(a,{method:"POST",headers:g,body:JSON.stringify({query:s,imageBase64:c,mimeType:u,catalogSummary:o,...y?{preferPersonalKey:!0}:{},...T?{encryptedEnvelope:T}:{}})}),C=(m.headers.get("content-type")||"").includes("application/json"),l=C?await m.json().catch(()=>({})):{};if(m.ok&&C)return l;if(M(m.status,l==null?void 0:l.code,C)){const b=await _();if(b.result&&b.result.nameAr)return b.result;throw b.error?U(b.error,r):new d(h(m.status,l==null?void 0:l.error,r,l==null?void 0:l.code),{code:l==null?void 0:l.code,keySource:l==null?void 0:l.keySource,statusCode:m.status})}throw new d(h(m.status,l==null?void 0:l.error,r,l==null?void 0:l.code),{code:l==null?void 0:l.code,keySource:l==null?void 0:l.keySource,statusCode:m.status})}const w=await _();if(w.result&&w.result.nameAr)return w.result;throw w.error?U(w.error,!0):new d(h(405,"",!0),{code:"FUNCTIONS_UNAVAILABLE",statusCode:405})}export{V as a,X as b,H as c,oe as d,A as e,ee as f,D as g,Q as h,me as i,W as j,pe as k,le as l,te as m,ue as n,Z as o,ce as p};
