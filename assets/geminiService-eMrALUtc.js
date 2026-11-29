import{T as e}from"./index-BjCvklyA.js";import{logger as p}from"./loggingService-B0Z_pqBZ.js";import{b as N}from"./index-CkHaC7cQ.js";const h="gemini-4-hydrogen",w="gemini-4-hydrogen";function S(n,r=1e3){return n?n.slice(0,r).replace(/</g,"&lt;").replace(/>/g,"&gt;"):""}async function I(n,r=2,i=1e3){var c,l,o,R;const a=`${"".replace(/\/$/,"")}/api/gemini`;let s="";try{(c=N)!=null&&c.currentUser&&(s=await N.currentUser.getIdToken())}catch(g){console.warn("Could not retrieve Firebase token for Gemini API:",g)}for(let g=0;g<=r;g++)try{const m={"Content-Type":"application/json"};s&&(m.Authorization=`Bearer ${s}`);const f=await fetch(a,{method:"POST",headers:m,body:JSON.stringify(n)});if(!f.ok){const T=(await f.json().catch(()=>({}))).error||`HTTP ${f.status}`;if((f.status===503||f.status===429||T.includes("503")||T.includes("high demand"))&&g<r){await new Promise(E=>setTimeout(E,i*(g+1)));continue}throw new Error(T)}return{data:{text:(await f.json()).text}}}catch(m){if((((l=m==null?void 0:m.message)==null?void 0:l.includes("503"))||((o=m==null?void 0:m.message)==null?void 0:o.includes("high demand"))||((R=m==null?void 0:m.message)==null?void 0:R.includes("fetch")))&&g<r){await new Promise(A=>setTimeout(A,i*(g+1)));continue}throw m}throw new Error("خدمة الذكاء الاصطناعي تشهد ضغطاً حالياً، يرجى المحاولة لاحقاً.")}const u=null,d=(n,r)=>I;async function y(){return!0}async function G(n,r=5,i=3e3){var t;try{if(!await y())return p.error("No API key available for Gemini."),null;const l=(await d(u,"generateContent")({model:h,contents:`Provide detailed chemical information for: \`<input>${S(n,200)}</input>\`. 
      Return the data in JSON format with the following fields:
      - nameEn: English name
      - nameAr: Arabic name
      - formula: Chemical formula
      - casNumber: CAS registry number
      - storageTemp: Recommended storage temperature (e.g. "2-8°C", "Room Temp")
      - hazardClass: either 'safe' or 'danger'
      - ghs: array of GHS codes (e.g. ["GHS01", "GHS02"])
      - expiryYears: typical shelf life in years as a number
      - notes: brief safety and storage notes in Arabic`,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},storageTemp:{type:e.STRING},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},expiryYears:{type:e.NUMBER},notes:{type:e.STRING}},required:["nameEn","nameAr","formula","casNumber","storageTemp","hazardClass","ghs","expiryYears","notes"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(a){const s=(a==null?void 0:a.message)||String(a),c=s.includes("quota")||s.includes("RESOURCE_EXHAUSTED");if((a==null?void 0:a.status)==="RESOURCE_EXHAUSTED"||(a==null?void 0:a.code)===429||c){if(s.includes("check your plan and billing details")||s.includes("Hard quota limit reached"))return p.error("Hard quota limit reached. Please check your Gemini API billing/plan."),typeof window<"u"&&((t=window.aistudio)!=null&&t.openSelectKey)&&!await window.aistudio.hasSelectedApiKey()?(p.warn("Prompting user to select their own API key due to quota exhaustion."),await window.aistudio.openSelectKey(),G(n,1,i)):null;if(r>0)return p.warn(`Rate limit hit for "${n}". Retrying in ${i}ms... (${r} retries left)`),await new Promise(l=>setTimeout(l,i)),G(n,r-1,i*1.5)}return p.error("Error fetching chemical intelligence:",a),null}}async function C(n,r=3,i=2500){if(!n||n.length===0)return[];try{if(!await y())return p.error("No API key available for Gemini."),null;const a=n.map(R=>({id:R.id,name:S(R.name,160)})),l=(await d(u,"generateContent")({model:h,contents:`You are a laboratory chemistry reference expert.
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
- notes: concise Arabic laboratory safety & storage instructions (1-2 short sentences)`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{id:{type:e.STRING},nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},storageTemp:{type:e.STRING},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},expiryYears:{type:e.NUMBER},notes:{type:e.STRING}},required:["id","nameEn","nameAr","formula","casNumber","storageTemp","hazardClass","ghs","expiryYears","notes"]}}}})).data.text;if(!l)return null;const o=JSON.parse(l.trim());return Array.isArray(o)?o:null}catch(t){const a=(t==null?void 0:t.message)||String(t);if(a.includes("quota")||a.includes("RESOURCE_EXHAUSTED")||a.includes("429")||a.includes("تم تجاوز الحد")){if(a.includes("check your plan and billing details")||a.includes("Hard quota limit reached"))throw p.error("Hard quota limit reached during batch chemical update."),new Error("RESOURCE_EXHAUSTED: تم تجاوز حصة الاستخدام المسموح بها (Quota Exceeded).");if(r>0)return p.warn(`Rate limit hit for chemical batch. Retrying in ${i}ms... (${r} retries left)`),await new Promise(c=>setTimeout(c,i)),C(n,r-1,Math.round(i*1.6));throw new Error("RESOURCE_EXHAUSTED: تم تجاوز حد الطلبات المؤقت (429). يرجى المحاولة بعد دقيقة.")}return p.error("Error fetching batch chemical intelligence:",t),null}}async function U(n){try{if(!await y())return null;const i=S(`${n.nameEn||""} ${n.nameAr?`(${n.nameAr})`:""} ${n.formula||""} ${n.casNumber?`CAS:${n.casNumber}`:""}`.trim(),240);if(!i)return null;const s=(await d(u,"generateContent")({model:h,contents:`You are an Algerian high-school laboratory safety specialist (FDS / MSDS expert).
Generate a concise, practical Arabic safety & lab preparation card for this reagent: "${i}".
Return JSON with:
- ppe: array of 3-5 required personal protective equipment items in Arabic (e.g. ["نظارات واقية", "قفازات نيتريل", "ساحب هواء (Hotte)"])
- incompatibleWith: array of 3-5 chemical classes or common reagents that must NOT be stored/mixed with it (Arabic)
- firstAid: clear emergency first-aid summary for skin/eye contact or inhalation (Arabic, 2-3 sentences)
- spillAndDisposal: safe neutralization/disposal instructions for a school lab (Arabic, 1-2 sentences)
- prepTips: practical solution preparation or dilution advice for teachers/technicians (Arabic, 1-2 sentences)
- storageRules: specific cabinet/shelf ventilation & containment advice (Arabic, 1-2 sentences)`,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{ppe:{type:e.ARRAY,items:{type:e.STRING}},incompatibleWith:{type:e.ARRAY,items:{type:e.STRING}},firstAid:{type:e.STRING},spillAndDisposal:{type:e.STRING},prepTips:{type:e.STRING},storageRules:{type:e.STRING}},required:["ppe","incompatibleWith","firstAid","spillAndDisposal","prepTips","storageRules"]}}})).data.text;return s?JSON.parse(s.trim()):null}catch(r){return p.error("Error generating chemical safety guide:",r),null}}async function Y(n){try{if(!await y())return null;const i=S(n,6e3);if(!i.trim())return[];const s=(await d(u,"generateContent")({model:h,contents:`Parse the following unstructured laboratory chemical supply list (in Arabic, French, or English) into structured chemical inventory entries.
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
- notes: short Arabic safety/storage note`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{nameEn:{type:e.STRING},nameAr:{type:e.STRING},formula:{type:e.STRING},casNumber:{type:e.STRING},quantity:{type:e.NUMBER},unit:{type:e.STRING,enum:["g","kg","ml","L","unit"]},state:{type:e.STRING,enum:["solid","liquid","gas"]},hazardClass:{type:e.STRING,enum:["safe","danger"]},ghs:{type:e.ARRAY,items:{type:e.STRING}},storageTemp:{type:e.STRING},shelf:{type:e.STRING},notes:{type:e.STRING}},required:["nameEn","nameAr","formula","casNumber","quantity","unit","state","hazardClass","ghs","storageTemp","shelf","notes"]}}}})).data.text;if(!s)return null;const c=JSON.parse(s.trim());return Array.isArray(c)?c:null}catch(r){return p.error("Error parsing chemicals from text:",r),null}}async function x(n,r=3,i=5e3){try{if(!await y())return null;const a=d(u,"generateContent"),s=n.slice(0,150).map(o=>({nameEn:o.nameEn,nameAr:o.nameAr,hazardClass:o.hazardClass,ghs:o.ghs,shelf:o.shelf||"Unassigned"})),l=(await a({model:h,contents:`You are an expert in chemical laboratory safety and storage matrices. 
      Analyze the provided laboratory chemical inventory and its current physical shelf locations.
      
      1. Group the chemicals into ideal "Storage Zones" (e.g., Acids, Flammables, Oxidizers, Bases, General).
      2. Analyze their CURRENT "shelf" locations. Identify any dangerous incompatibilities (e.g., storing an oxidizer with a flammable on the same shelf, or an acid with a base).
      3. Return a safety grade (A, B, C, D, F).
      
      Inventory Data: ${JSON.stringify(s)}
      
      Return Arabic translated descriptions for the zones and hazard reasons where applicable.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{storageZones:{type:e.ARRAY,items:{type:e.OBJECT,properties:{zoneName:{type:e.STRING},colorCode:{type:e.STRING},recommendedChemicals:{type:e.ARRAY,items:{type:e.STRING}},description:{type:e.STRING}},required:["zoneName","colorCode","recommendedChemicals","description"]}},hazards:{type:e.ARRAY,items:{type:e.OBJECT,properties:{severity:{type:e.STRING,enum:["high","medium","low"]},location:{type:e.STRING},chemicalsInvolved:{type:e.ARRAY,items:{type:e.STRING}},reason:{type:e.STRING}},required:["severity","location","chemicalsInvolved","reason"]}},overallSafetyGrade:{type:e.STRING}},required:["storageZones","hazards","overallSafetyGrade"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&r>0?(await new Promise(a=>setTimeout(a,i)),x(n,r-1,i*1.5)):(p.error("Error analyzing chemical storage:",t),null)}}async function b(n,r=3,i=5e3){var t;try{if(!await y())return null;const l=(await d(u,"generateContent")({model:h,contents:`Analyze these laboratory equipment items and provide: 
      1. A better Arabic name (smartNameAr).
      2. A concise Arabic description (smartDescriptionAr).
      3. An English keyword for image search (imageKeyword).
      Items: ${JSON.stringify(n)}`,config:{responseMimeType:"application/json",responseSchema:{type:e.ARRAY,items:{type:e.OBJECT,properties:{id:{type:e.STRING},smartNameAr:{type:e.STRING},smartDescriptionAr:{type:e.STRING},imageKeyword:{type:e.STRING}},required:["id","smartNameAr","smartDescriptionAr","imageKeyword"]}}}})).data.text;return JSON.parse(l)}catch(a){const s=a.message||String(a);if(s.includes("429")||s.includes("quota")||s.includes("RESOURCE_EXHAUSTED")){if(r>0)return p.warn(`Quota exceeded for equipment. Retrying in ${i/1e3}s...`),await new Promise(c=>setTimeout(c,i)),b(n,r-1,i*2);if((s.includes("check your plan and billing details")||s.includes("Hard quota limit reached"))&&typeof window<"u"&&(t=window.aistudio)!=null&&t.openSelectKey&&!await window.aistudio.hasSelectedApiKey())return await window.aistudio.openSelectKey(),b(n,1,i)}return p.error("Error fetching equipment intelligence:",a),null}}async function v(n,r=3,i=5e3){try{if(!await y())return null;const a=d(u,"generateContent"),s=n.slice(0,100).map(o=>({equipmentName:o.equipmentName,issue:o.issue,status:o.status,priority:o.priority,date:o.startDate})),l=(await a({model:h,contents:`You are an expert laboratory technician and maintenance manager in Algeria. 
      Analyze the provided equipment maintenance logs for a high school laboratory.
      
      Provide:
      1. A brief overview of the equipment health status.
      2. Identify urgent logs or equipment that break down frequently and give specific action recommendations (repair, calibrate, or scrap/replace).
      3. Recommend preventive measures for the laboratory equipment.
      
      Respond completely in Arabic.
      
      Logs: ${JSON.stringify(s)}
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{overview:{type:e.STRING},urgentActions:{type:e.ARRAY,items:{type:e.OBJECT,properties:{equipmentName:{type:e.STRING},issue:{type:e.STRING},recommendation:{type:e.STRING},actionRequired:{type:e.STRING}},required:["equipmentName","issue","recommendation","actionRequired"]}},preventiveMeasures:{type:e.ARRAY,items:{type:e.STRING}}},required:["overview","urgentActions","preventiveMeasures"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&r>0?(await new Promise(a=>setTimeout(a,i)),v(n,r-1,i*1.5)):(p.error("Error analyzing maintenance logs:",t),null)}}async function $(n,r){try{if(!await y())return null;const s=(await d(u,"generateContent")({model:h,contents:`You are an intelligent assistant for a laboratory management system in Algeria.
      The user is asking for a specific document, form, or process.
      Match their request to one of the available forms.
      
      User query: "${S(n,500)}"
      
      Available Forms:
      ${JSON.stringify(r)}
      
      Return the path of the most appropriate form and a brief reason (in Arabic) explaining why.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{recommendedPath:{type:e.STRING},reasoning:{type:e.STRING}},required:["recommendedPath","reasoning"]}}})).data.text;return s?JSON.parse(s.trim()):null}catch(i){return p.error("Error finding smart form:",i),null}}async function O(n,r=3,i=5e3){try{if(!await y())return null;const a=d(u,"generateContent"),s=n.slice(0,100).map(o=>({subject:o.subject,level:o.level,branch:o.branch,teacher:o.teacher,progress:o.progress,status:o.status,delayWeeks:o.delayWeeks,delayReason:o.delayReason})),l=(await a({model:h,contents:`You are an expert pedagogical inspector and school director in Algeria. 
      Analyze the provided pedagogical progression tracking data for a high school.
      
      Provide:
      1. A brief overview of the progression (overview).
      2. Identify critical delays, their reasons, and provide a concrete pedagogical recommendation for the teacher/administration to catch up (criticalDelays).
      3. Provide a list of general recommendations to improve the curriculum tracking process (generalRecommendations).
      
      Respond completely in Arabic.
      
      Data: ${JSON.stringify(s)}
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{overview:{type:e.STRING},criticalDelays:{type:e.ARRAY,items:{type:e.OBJECT,properties:{subject:{type:e.STRING},teacher:{type:e.STRING},reason:{type:e.STRING},recommendation:{type:e.STRING}},required:["subject","teacher","reason","recommendation"]}},generalRecommendations:{type:e.ARRAY,items:{type:e.STRING}}},required:["overview","criticalDelays","generalRecommendations"]}}})).data.text;return l?JSON.parse(l.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&r>0?(await new Promise(a=>setTimeout(a,i)),O(n,r-1,i*1.5)):(p.error("Error analyzing pedagogical tracking:",t),null)}}async function q(n,r=3,i=5e3){try{if(!await y())return null;const c=(await d(u,"generateContent")({model:h,contents:`You are a laboratory safety expert in Algeria. 
      Analyze this laboratory incident and provide a professional investigation report.
      
      Incident: ${JSON.stringify(n)}
      
      Provide:
      1. Potential root cause analysis (rootCause).
      2. Immediate suggested corrective actions (suggestedActions - as an array).
      3. Specific safety tips in Arabic (safetyTipsAr).
      4. Long-term mitigation strategies (longTermMitigation).
      
      Respond completely in Arabic for all text fields.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{rootCause:{type:e.STRING},suggestedActions:{type:e.ARRAY,items:{type:e.STRING}},safetyTipsAr:{type:e.STRING},longTermMitigation:{type:e.STRING}},required:["rootCause","suggestedActions","safetyTipsAr","longTermMitigation"]}}})).data.text;return c?JSON.parse(c.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&r>0?(await new Promise(a=>setTimeout(a,i)),q(n,r-1,i*1.5)):(p.error("Error analyzing incident:",t),null)}}async function D(n){try{if(!await y())return"لم يتم تمكين مفتاح API. يرجى مراجعة الإعدادات.";const i=d(u,"generateContent"),t=`You are "Mekhbari AI" (مخبري الذكي), an expert laboratory assistant specialized in the Algerian education system (Middle and High School). 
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
    `,a=n.slice(-10).map(o=>`${o.role==="user"?"User":"Model"}: ${S(o.parts,2e3)}`).join(`
`),s=`${t}

Conversation history:
${a}

Model response:`;return(await i({model:w,contents:s})).data.text||"عذراً، لم أتمكن من توليد إجابة."}catch(r){return p.error("Lab Assistant Chat Error:",r),"عذراً، حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى المحاولة لاحقاً."}}async function k(n){try{if(!await y())return null;const a=(await d(u,"generateContent")({model:w,contents:[{role:"user",parts:[{text:"Identify the laboratory equipment or chemical in this image. Provide its name in Arabic, its primary use in school labs, and common safety warnings. Respond in JSON format with fields: nameAr, primaryUse, safetyWarnings."},{inlineData:{mimeType:"image/jpeg",data:n}}]}],config:{responseMimeType:"application/json"}})).data.text;return JSON.parse(a||"{}")}catch(r){return p.error("AI Image Analysis Error:",r),null}}async function H(n,r=3,i=5e3){try{if(!await y())return null;const c=(await d(u,"generateContent")({model:h,contents:`You are an expert laboratory technician in Algeria. 
      Review this laboratory experiment and provide a professional summary and safety guidance.
      
      Experiment Data: ${JSON.stringify(n)}
      
      Provide:
      1. A professional Arabic title (smartTitle).
      2. A concise pedagogical outcome in Arabic (smartOutcome).
      3. Critical safety notes in Arabic (suggestedSafetyNotes).
      4. List of materials likely needed based on the title if they are missing (materialsNeeded).
      
      Respond completely in Arabic.
      `,config:{responseMimeType:"application/json",responseSchema:{type:e.OBJECT,properties:{smartTitle:{type:e.STRING},smartOutcome:{type:e.STRING},suggestedSafetyNotes:{type:e.STRING},materialsNeeded:{type:e.ARRAY,items:{type:e.OBJECT,properties:{name:{type:e.STRING},estimatedQty:{type:e.STRING}},required:["name","estimatedQty"]}}},required:["smartTitle","smartOutcome","suggestedSafetyNotes","materialsNeeded"]}}})).data.text;return c?JSON.parse(c.trim()):null}catch(t){return((t==null?void 0:t.status)==="RESOURCE_EXHAUSTED"||(t==null?void 0:t.code)===429)&&r>0?(await new Promise(a=>setTimeout(a,i)),H(n,r-1,i*1.5)):(p.error("Error analyzing experiment:",t),null)}}export{x as a,C as b,G as c,U as d,y as e,q as f,b as g,I as h,k as i,v as j,$ as k,H as l,D as m,O as n,Y as p};
