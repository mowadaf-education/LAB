import{p as F,r as I,w as H}from"./index-BUnSMf0i.js";const B=["جانفي","فيفري","مارس","أفريل","ماي","جوان","جويلية","أوت","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];function A(e){if(!e)return 0;if(typeof e=="number")return e>1e12?Math.floor(e/1e3):e;if(e instanceof Date)return Math.floor(e.getTime()/1e3);if(typeof e=="string"){const t=Date.parse(e);return Number.isNaN(t)?0:Math.floor(t/1e3)}if(typeof e=="object"){const t=e;if(typeof t.seconds=="number")return t.seconds;if(typeof t.toDate=="function"){const i=t.toDate();if(i instanceof Date&&!Number.isNaN(i.getTime()))return Math.floor(i.getTime()/1e3)}}return 0}function P(e){if(!e)return"غير محدد";const t=A(e);return t>0?new Date(t*1e3).toLocaleDateString("ar-DZ",{day:"numeric",month:"long",year:"numeric"}):"غير محدد"}function M(e){if(e.periodType==="monthly"||e.periodType==="quarterly"||e.periodType==="annual"||e.periodType==="inventory")return e.periodType;const t=(e.title||"").toLowerCase();return t.includes("فصل")||e.term?"quarterly":t.includes("سنوي")||!e.month&&t.includes("حصيلة")?"annual":t.includes("جرد")||t.includes("إمداد")?"inventory":"monthly"}function W(e){switch(e){case"quarterly":return"تقرير فصلي";case"annual":return"تقرير سنوي";case"inventory":return"تقرير جرد وإمداد";case"monthly":default:return"تقرير شهري"}}function U(e){const{periodType:t,month:i=new Date().getMonth()+1,term:n=1,year:d}=e;return t==="quarterly"?`التقرير الإحصائي لـ${n===1?"الفصل الأول":n===2?"الفصل الثاني":"الفصل الثالث"} ${d}`:t==="annual"?`الحصيلة السنوية الشاملة لنشاط المخبر ${d}`:t==="inventory"?`تقرير الجرد والإمداد الدوري — ${B[Math.max(0,Math.min(11,i-1))]} ${d}`:`تقرير النشاط الشهري — ${B[Math.max(0,Math.min(11,i-1))]} ${d}`}function D(e){var t,i;return!!((t=e.supervisorNotes)!=null&&t.trim()||(i=e.directorNotes)!=null&&i.trim()||e.signature)}function Z(e,t=new Date){const i=t.getFullYear(),n=String(t.getMonth()+1).padStart(2,"0"),d=`${i}-${n}`;let c=0,s=0,r=0,l=0;const f=[...e].sort((a,u)=>{const g=String(u.date||"").localeCompare(String(a.date||""));return g!==0?g:A(u.createdAt)-A(a.createdAt)});for(const a of f)if(a.date&&a.date.startsWith(d)&&(c+=1),D(a)&&(s+=1),a.noActivities)r+=1;else{const u=Array.isArray(a.rows)?a.rows.filter(g=>{var m,v,w,$;return((m=g.teacher)==null?void 0:m.trim())||((v=g.class)==null?void 0:v.trim())||((w=g.activityTitle)==null?void 0:w.trim())||(($=g.equipment)==null?void 0:$.trim())}):[];l+=u.length}const p=f.slice(0,4).map(a=>{var w,$,C,S;const u=Array.isArray(a.rows)?a.rows.filter(h=>{var b,y,T,z;return((b=h.teacher)==null?void 0:b.trim())||((y=h.class)==null?void 0:y.trim())||((T=h.activityTitle)==null?void 0:T.trim())||((z=h.equipment)==null?void 0:z.trim())}):[],g=Array.from(new Set(u.map(h=>{var b;return(b=h.class)==null?void 0:b.trim()}).filter(Boolean))),m=Array.from(new Set(u.map(h=>{var b;return(b=h.teacher)==null?void 0:b.trim()}).filter(Boolean))),v=($=(w=u.find(h=>{var b;return(b=h.activityTitle)==null?void 0:b.trim()}))==null?void 0:w.activityTitle)==null?void 0:$.trim();return{id:a.id,date:a.date||"",dayName:a.dayName||"",reportNumber:a.reportNumber||"",sessionsCount:a.noActivities?0:u.length,classSummary:a.noActivities?"يوم بدون أنشطة تطبيقية":g.length>0?g.slice(0,2).join("، ")+(g.length>2?` (+${g.length-2})`:""):"نشاط مخبري عام",teacherSummary:m.length>0?m.slice(0,2).join("، ")+(m.length>2?` (+${m.length-2})`:""):a.sender||"موظف المخبر",observationSummary:a.noActivities?((C=a.noActivitiesReason)==null?void 0:C.trim())||"لا توجد أنشطة تطبيقية مبرمجة لهذا اليوم":((S=a.labNotes)==null?void 0:S.trim())||(v?`نشاط مسجل: ${v}`:"تم توثيق الحصص المخبرية وفق السجل اليومي."),isSigned:D(a),noActivities:!!a.noActivities}});return{totalCount:f.length,thisMonthCount:c,signedCount:s,noActivitiesCount:r,totalSessions:l,recent:p}}function G(e){const t=[...e].sort((r,l)=>A(l.generatedAt||l.createdAt)-A(r.generatedAt||r.createdAt));let i=0,n=0,d=0,c=0;for(const r of t){const l=M(r);l==="quarterly"?n+=1:l==="annual"?d+=1:l==="inventory"?c+=1:i+=1}const s=t[0];return{totalCount:t.length,monthlyCount:i,quarterlyCount:n,annualCount:d,inventoryCount:c,latestTitle:(s==null?void 0:s.title)||"",latestDateStr:s?P(s.generatedAt||s.createdAt):""}}function K(e,t){const i=t.search.trim().toLowerCase();return e.filter(n=>!(t.year==="all"||Number(n.year)===t.year)||!(t.periodType==="all"||M(n)===t.periodType)?!1:i?(n.title||"").toLowerCase().includes(i)||(n.notes||"").toLowerCase().includes(i)||(n.generatedBy||"").toLowerCase().includes(i)||n.id.toLowerCase().includes(i)||String(n.year||"").includes(i):!0)}function Q(e,t){const i=t.search.trim().toLowerCase();return e.filter(n=>{var c;return t.month!=="all"&&!(n.date||"").startsWith(t.month)||t.status==="signed"&&!D(n)||t.status==="pending"&&D(n)||t.status==="no_activities"&&!n.noActivities?!1:!i||(n.date||"").toLowerCase().includes(i)||(n.reportNumber||"").toLowerCase().includes(i)||(n.dayName||"").toLowerCase().includes(i)||(n.labNotes||"").toLowerCase().includes(i)||(n.noActivitiesReason||"").toLowerCase().includes(i)?!0:!!((c=n.rows)!=null&&c.some(s=>(s.teacher||"").toLowerCase().includes(i)||(s.class||"").toLowerCase().includes(i)||(s.activityTitle||"").toLowerCase().includes(i)||(s.equipment||"").toLowerCase().includes(i)))})}function V(e,t=[]){let i=0,n=0,d=0,c=0;const s=r=>{const l=r.toLowerCase();l&&(l.includes("فيزيا")||l.includes("phys")?i+=1:l.includes("كيميا")||l.includes("chem")||l.includes("طرائق")?n+=1:l.includes("طبيع")||l.includes("حياة")||l.includes("أحياء")||l.includes("bio")||l.includes("snv")?d+=1:c+=1)};return e.length>0?e.forEach(r=>s(`${r.subject||""} ${r.category||""}`)):t.forEach(r=>{!r.noActivities&&Array.isArray(r.rows)&&r.rows.forEach(l=>{(l.teacherSubject||l.activityTitle)&&s(`${l.teacherSubject||""} ${l.activityTitle||""}`)})}),{physics:i,chemistry:n,biology:d,other:c,total:i+n+d+c}}function X(e,t=[],i=new Date){const n=[{label:"الأسبوع 1",count:0},{label:"الأسبوع 2",count:0},{label:"الأسبوع 3",count:0},{label:"الأسبوع 4",count:0}],d=i.getFullYear(),c=i.getMonth(),s=(r,l=1)=>{if(!r)return;let f=null;if(r instanceof Date)f=r;else if(typeof r=="string"){const p=new Date(r);Number.isNaN(p.getTime())||(f=p)}else if(typeof r=="object"){const p=A(r);p>0&&(f=new Date(p*1e3))}if(!(!f||Number.isNaN(f.getTime()))&&f.getFullYear()===d&&f.getMonth()===c){const p=f.getDate(),a=Math.min(3,Math.floor((p-1)/7));n[a].count+=l}};return e.length>0?e.forEach(r=>s(r.date,1)):t.forEach(r=>{!r.noActivities&&Array.isArray(r.rows)&&r.rows.length>0&&s(r.date,r.rows.length)}),n}function o(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function tt(e){const{report:t,schoolName:i,commune:n,directorate:d,academicYear:c="2026/2027",labRank:s="موظف المخبر"}=e,r=W(M(t)),l=t.dateStr||P(t.generatedAt||t.createdAt),f=n&&!i.includes(n)?`${i} - ${n}`:i,p=t.stats||{},a=t.subjectBreakdown,u=[["التقارير اليومية المسجلة",p.dailyReports??"—"],["إجمالي الحصص التطبيقية",p.sessionsCount??"—"],["التجارب المخبرية المدونة",p.experiments??"—"],["الكواشف والمواد الكيميائية",p.chemicals??0],["الأجهزة والعتاد المخبري",p.equipment??0],["الأساتذة المؤطرون",p.teachers??0],["حوادث وبلاغات السلامة",p.incidents??0]];return`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8" />
      <title>${o(t.title||r)}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body {
          font-family: 'Cairo', 'Amiri', 'Segoe UI', Tahoma, sans-serif;
          direction: rtl;
          color: #1e293b;
          margin: 0;
          padding: 0;
          line-height: 1.5;
          background: #ffffff;
        }
        .header-republic { text-align: center; font-weight: 800; font-size: 14px; color: #1e2819; }
        .header-ministry { text-align: center; font-weight: 700; font-size: 12.5px; color: #334155; margin-bottom: 10px; }
        .inst-bar {
          display: flex; justify-content: space-between; font-size: 11px; font-weight: 700;
          border-bottom: 2px solid #2b3d22; padding-bottom: 8px; margin-bottom: 14px;
        }
        .title-box {
          background: #2b3d22; color: #ffffff; padding: 12px 16px; border-radius: 6px; text-align: center; margin-bottom: 16px;
        }
        .title-box h1 { margin: 0; font-size: 17px; font-weight: 900; }
        .title-box p { margin: 4px 0 0; font-size: 11px; opacity: 0.9; }
        .meta-row {
          display: flex; justify-content: space-between; font-size: 11px; font-weight: 700;
          background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; margin-bottom: 16px;
        }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 12px; }
        th, td { border: 1px solid #94a3b8; padding: 8px 10px; text-align: right; }
        th { background: #f1f5f9; font-weight: 800; color: #0f172a; }
        td.num { text-align: center; font-family: 'JetBrains Mono', monospace; font-weight: 800; width: 140px; }
        .notes-box {
          border: 1px solid #94a3b8; border-radius: 6px; padding: 10px 12px; margin-bottom: 20px; background: #fcfcfd; font-size: 11.5px;
        }
        .notes-box h3 { margin: 0 0 6px; font-size: 12px; color: #2b3d22; }
        .signatures { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; text-align: center; margin-top: 28px; font-size: 12px; font-weight: 800; }
        .sig-box { border-top: 1px dashed #94a3b8; margin-top: 46px; padding-top: 6px; font-size: 10px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="header-republic">الجمهورية الجزائرية الديمقراطية الشعبية</div>
      <div class="header-ministry">وزارة التربية الوطنية</div>
      <div class="inst-bar">
        <div>
          <div>${o(d)}</div>
          <div>${o(f)}</div>
        </div>
        <div style="text-align: left;">
          <div>السنة الدراسية: <span dir="ltr">${o(c)}</span></div>
          <div>المرجع: <span dir="ltr">${o(t.id.slice(0,8).toUpperCase())}</span></div>
        </div>
      </div>

      <div class="title-box">
        <h1>${o(t.title||r)}</h1>
        <p>${o(r)} · صادر عن مصلحة المخابر العلمية</p>
      </div>

      <div class="meta-row">
        <span>نوع التقرير: ${o(r)}</span>
        <span>السنة: <strong dir="ltr">${o(t.year||new Date().getFullYear())}</strong></span>
        <span>تاريخ الأرشفة: ${o(l)}</span>
      </div>

      <table>
        <thead>
          <tr>
            <th>المؤشر الإحصائي المخبري</th>
            <th style="text-align: center;">القيمة المسجلة</th>
          </tr>
        </thead>
        <tbody>
          ${u.map(([g,m])=>`
            <tr>
              <td>${o(g)}</td>
              <td class="num"><span dir="ltr">${o(m)}</span></td>
            </tr>`).join("")}
        </tbody>
      </table>

      ${a&&(a.physics||a.chemistry||a.biology||a.other)?`
        <table>
          <thead>
            <tr>
              <th>توزيع الأنشطة حسب المادة</th>
              <th style="text-align: center;">الفيزياء</th>
              <th style="text-align: center;">الكيمياء</th>
              <th style="text-align: center;">العلوم الطبيعية</th>
              <th style="text-align: center;">أخرى</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>عدد الأنشطة المسجلة</td>
              <td class="num">${o(a.physics||0)}</td>
              <td class="num">${o(a.chemistry||0)}</td>
              <td class="num">${o(a.biology||0)}</td>
              <td class="num">${o(a.other||0)}</td>
            </tr>
          </tbody>
        </table>`:""}

      ${t.notes?`
        <div class="notes-box">
          <h3>ملاحظات وتوصيات التقرير الدوري:</h3>
          <div>${o(t.notes).replace(/\n/g,"<br />")}</div>
        </div>`:""}

      <div class="signatures">
        <div>
          <div>${o(s)}</div>
          <div class="sig-box">الإمضاء والختم</div>
        </div>
        <div>
          <div>السيد الناظر</div>
          <div class="sig-box">الملاحظة والتأشيرة</div>
        </div>
        <div>
          <div>السيد مدير المؤسسة</div>
          <div class="sig-box">المصادقة النهائية</div>
        </div>
      </div>
    </body>
    </html>
  `}function Y(e){return Array.isArray(e)?e.map((t,i)=>{const n=t&&typeof t=="object"?t:{};return{id:i+1,teacher:String(n.teacher??""),teacherSubject:String(n.teacherSubject??""),time:String(n.time??""),class:String(n.class??""),activityType:String(n.activityType||"عملي"),activityTitle:String(n.activityTitle??n.activity??""),equipment:String(n.equipment??""),notes:String(n.notes??"")}}):[]}function et(e,t,i,n){if(!Array.isArray(e)||e.length===0)return null;if(n){const s=e.find(r=>r.id===n);if(s)return s}const d=String(t||"").trim();if(!d)return null;const c=e.filter(s=>String(s.date||"").trim()===d);if(c.length===0)return null;if(i){const s=c.find(r=>r.createdBy===i);if(s)return s}return c[0]}function _(e){if(!e)return"";if(typeof e=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e.trim()))return e.trim();const t=new Date(e);if(Number.isNaN(t.getTime()))return String(e);const i=t.getFullYear(),n=String(t.getMonth()+1).padStart(2,"0"),d=String(t.getDate()).padStart(2,"0");return`${i}-${n}-${d}`}function L(e){const t=(e||"").trim();return t?o(t).replace(/\n/g,"<br>"):""}function it(e){const t=e.report,i=!!e.isBlank,n=e.overrideNoActivities!==void 0?e.overrideNoActivities:!!(t?t.noActivities:e.noActivities),d=(t==null?void 0:t.date)||e.date||new Date().toISOString().split("T")[0],c=i?[]:t!=null&&t.rows?Y(t.rows):n?[]:Y(e.rows||[]),s=(t==null?void 0:t.department)||e.department||"مخبر العلوم الفيزيائية و العلوم الطبيعية",r=(t==null?void 0:t.academicYear)||e.academicYear||"2026 / 2027",l=(t==null?void 0:t.location)||e.location||e.commune||"عين كرشة",f=(t==null?void 0:t.reportNumber)||e.reportNumber||"01",p=(t==null?void 0:t.noActivitiesReason)||e.noActivitiesReason||"أعمال الصيانة الدورية وتنظيم وتصنيف عتاد المخبر وتحضير المحاليل والتجارب",a=i?"":L((t==null?void 0:t.labNotes)??e.labNotes),u=i?"":L((t==null?void 0:t.supervisorNotes)??e.supervisorNotes),g=i?"":L((t==null?void 0:t.directorNotes)??e.directorNotes),m="الجمهورية الجزائرية الديمقراطية الشعبية",v="وزارة التربية الوطنية",w=e.directorate||"مديرية التربية الوطنية",$=e.schoolName||"المؤسسة التعليمية",C=F($,e.commune||l),S=I(e.jobTitle,t==null?void 0:t.sender,(t==null?void 0:t.signers)&&t.signers[0],e.signers&&e.signers[0],e.sender),h="مدير المؤسسة",b=_(d),y=`<span dir="ltr" style="direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: 'Cairo', Arial, sans-serif;">${o(b)}</span>`,T=H(b),z=`<span dir="ltr" style="direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: 'Cairo', Arial, sans-serif;">${o(T)}</span>`,R=i?"استمارة التقرير اليومي للمخبر (نموذج رسمي فارغ)":"التقرير اليومي للمخبر",E=i?"استمارة رسمية جاهزة للطباعة والملء اليدوي المباشر أثناء اليوم الدراسي":n?`سجل الحصص المخبرية ليوم: ${y} (يوم بدون أنشطة تطبيقية)`:`سجل الحصص المخبرية المنجزة ليوم: ${y}`,j=`<span dir="ltr" style="direction: ltr; unicode-bidi: isolate; display: inline-block; font-family: 'Cairo', Arial, sans-serif;">${o(f)}</span>`,O=i?[{label:"رقم التقرير",value:j},{label:"النوع",value:"استمارة بيضاء للتحرير اليدوي"},{label:"تاريخ الاستخراج",value:y}]:n?[{label:"رقم التقرير",value:j},{label:"الوضعية",value:"لا توجد نشاطات تطبيقية"},{label:"تاريخ اليوم",value:y}]:[{label:"رقم التقرير",value:j},{label:"إجمالي الحصص المسجلة",value:o(String(c.length))},{label:"تاريخ النشاط",value:y}],q=e.signature??(t==null?void 0:t.signature)??null;let N="";return i?N=Array.from({length:7},(x,k)=>`
      <tr style="height: 38px;">
        <td style="border: 1px solid #d2d7cd; padding: 6px 4px; font-weight: bold; text-align: center; color: #2b3d22;">${k+1}</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">........................................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; text-align: center; color: #94a3b8; font-size: 11px;">...... : ......</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; text-align: center; color: #94a3b8; font-size: 11px;">....................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">................................................................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">................................................................</td>
        <td style="border: 1px solid #d2d7cd; padding: 6px 8px; color: #94a3b8; font-size: 11px;">..............................</td>
      </tr>
    `).join(""):n?N=`
      <tr style="background-color: #fafbf9;">
        <td style="border: 1px solid #d2d7cd; padding: 10px 6px; font-weight: bold; text-align: center; color: #64735f;">-</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: right; font-weight: bold; color: #2b3d22;">
          لا توجد نشاطات تطبيقية لهذا اليوم (${o(p)})
        </td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; color: #94a3b8;">---</td>
        <td style="border: 1px solid #d2d7cd; padding: 10px 8px; text-align: center; font-weight: bold; color: #64735f; font-size: 11px;">يوم بدون حصص مخبرية</td>
      </tr>
    `:c.length===0?N=`
      <tr>
        <td colspan="7" style="border: 1px solid #d2d7cd; padding: 16px; text-align: center; color: #64735f; font-weight: bold;">
          لا توجد حصص مسجلة في هذا التقرير
        </td>
      </tr>
    `:N=c.map((x,k)=>`
      <tr style="background-color: ${k%2===0?"#ffffff":"#fcfaf6"};">
        <td style="border: 1px solid #e1e6d7; padding: 6px 4px; font-weight: bold; text-align: center; color: #2b3d22;">${k+1}</td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; font-weight: bold; text-align: right; color: #1e293b;">
          ${o(x.teacher||"---")}
          ${x.teacherSubject?`<span style="font-size: 10px; color: #64748b; font-weight: normal; margin-right: 4px;">(${o(x.teacherSubject)})</span>`:""}
        </td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: center; font-weight: bold; color: #2b3d22;"><span dir="ltr">${o(x.time||"---")}</span></td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: center; font-weight: bold; color: #1e293b;">${o(x.class||"---")}</td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: right;">
          ${x.activityType?`<span style="display: inline-block; background-color: #eaf0e6; color: #2b3d22; font-size: 10px; font-weight: bold; padding: 1px 6px; border-radius: 4px; margin-left: 5px;">[${o(x.activityType)}]</span>`:""}
          <strong style="color: #0f172a;">${o(x.activityTitle||"---")}</strong>
        </td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; text-align: right; font-size: 11px; color: #334155; line-height: 1.4;">${o(x.equipment||"---")}</td>
        <td style="border: 1px solid #e1e6d7; padding: 6px 8px; font-size: 10.5px; text-align: right; color: #475569;">${o(x.notes||"---")}</td>
      </tr>
    `).join(""),`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="utf-8">
      <title>${o(R)} - ${o(b)}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">
      <style>
        @page { size: A4 portrait; margin: 8mm 10mm 8mm 10mm; }
        * { box-sizing: border-box; }
        body {
          font-family: 'Amiri', 'Traditional Arabic', serif;
          margin: 0;
          padding: 4px;
          color: #282d23;
          line-height: 1.35;
          direction: rtl;
          background: #fff;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .republic-header {
          text-align: center;
          font-size: 14.5px;
          font-weight: 900;
          color: #1e2819;
          margin-bottom: 2px;
          font-family: 'Amiri', serif;
          letter-spacing: 0.3px;
        }
        .ministry-header {
          text-align: center;
          font-size: 12.5px;
          font-weight: 700;
          color: #3c4632;
          margin-bottom: 5px;
          font-family: 'Amiri', serif;
        }
        .institution-bar {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          font-size: 11px;
          font-weight: bold;
          color: #32382c;
          border-bottom: 1.5px solid #c8d2c3;
          padding-bottom: 6px;
          margin-bottom: 8px;
          line-height: 1.5;
          font-family: 'Amiri', serif;
        }
        .title-banner {
          background-color: #2b3d22;
          color: #ffffff;
          border-radius: 5px;
          padding: 7px 14px;
          text-align: center;
          margin: 6px 0 8px;
          box-shadow: 0 1px 3px rgba(43,61,34,0.2);
        }
        .title-banner h1 {
          margin: 0;
          font-size: 16px;
          font-weight: 800;
          color: #ffffff;
          font-family: 'Cairo', sans-serif;
          letter-spacing: 0.4px;
        }
        .title-banner .subtitle {
          margin: 2px 0 0;
          font-size: 10.5px;
          color: #e6f0dc;
          font-family: 'Amiri', serif;
        }
        .summary-cards {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
        }
        .summary-card {
          flex: 1;
          background: #f5f8f2;
          border: 1px solid #d7e1cd;
          border-radius: 4px;
          padding: 5px 8px;
          text-align: center;
        }
        .summary-card .label {
          font-size: 9px;
          color: #64735f;
          font-family: 'Amiri', serif;
          margin-bottom: 1px;
        }
        .summary-card .value {
          font-size: 12px;
          font-weight: bold;
          color: #2b3d22;
          font-family: 'Cairo', sans-serif;
        }
        table.data-table {
          width: 100%;
          border-collapse: collapse;
          margin: 6px 0;
          font-size: 11.5px;
        }
        table.data-table th {
          background-color: #2b3d22;
          color: #ffffff;
          font-weight: bold;
          border: 1px solid #2b3d22;
          padding: 6px 7px;
          text-align: right;
          font-family: 'Cairo', sans-serif;
          font-size: 10.5px;
        }
        table.data-table td {
          border: 1px solid #e1e6d7;
          padding: 5px 7px;
          vertical-align: middle;
        }
        table.observations-table {
          width: 100%;
          border-collapse: collapse;
          margin: 6px 0 4px;
          font-size: 11px;
        }
        table.observations-table th {
          background-color: #f5f8f2;
          color: #2b3d22;
          font-weight: bold;
          border: 1px solid #d7e1cd;
          padding: 4px 6px;
          text-align: center;
          font-family: 'Cairo', sans-serif;
          font-size: 10.5px;
        }
        table.observations-table td {
          border: 1px solid #d7e1cd;
          padding: 6px 8px;
          vertical-align: top;
          height: 48px;
          line-height: 1.4;
          background: #ffffff;
        }
        .release-line {
          text-align: left;
          margin: 6px 0 6px;
          font-weight: bold;
          font-size: 11.5px;
          color: #2b3d22;
          font-family: 'Cairo', sans-serif;
        }
        .signatures-grid {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 6px;
          text-align: center;
        }
        .sig-box {
          flex: 1;
          border: 1px solid #d2d7cd;
          border-radius: 4px;
          padding: 6px 8px;
          background: #fefefd;
          height: 72px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .sig-title {
          font-weight: bold;
          font-size: 12px;
          color: #2b3d22;
          font-family: 'Cairo', sans-serif;
        }
        .sig-content {
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .sig-placeholder {
          color: #828c7d;
          font-size: 10px;
          font-family: 'Amiri', serif;
        }
        @media print {
          body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="republic-header">${m}</div>
      <div class="ministry-header">${v}</div>

      <div class="institution-bar">
        <div style="text-align: right;">
          <div>${o(w)}</div>
          <div>${o(C)}</div>
        </div>
        <div style="text-align: left;">
          <div><strong>السنة الدراسية:</strong> <span dir="ltr">${o(r)}</span></div>
          <div><strong>المخبر:</strong> ${o(s)}</div>
        </div>
      </div>

      <div class="title-banner">
        <h1>${R}</h1>
        <div class="subtitle">${E}</div>
      </div>

      <div class="summary-cards">
        ${O.map(x=>`
          <div class="summary-card">
            <div class="label">${o(x.label)}</div>
            <div class="value">${x.value}</div>
          </div>
        `).join("")}
      </div>

      <table class="data-table">
        <thead>
          <tr>
            <th style="width: 35px; text-align: center;">#</th>
            <th style="width: 170px;">الأستاذ(ة) والمادة</th>
            <th style="width: 85px; text-align: center;">التوقيت</th>
            <th style="width: 70px; text-align: center;">القسم</th>
            <th>عنوان النشاط البيداغوجي والنوع</th>
            <th style="width: 230px;">الأدوات والمواد المستعملة</th>
            <th style="width: 120px;">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          ${N}
        </tbody>
      </table>

      <table class="observations-table">
        <thead>
          <tr>
            <th style="width: 33.33%;">ملاحظات ${o(S)}</th>
            <th style="width: 33.33%;">ملاحظات الناظر</th>
            <th style="width: 33.33%;">ملاحظات السيد المدير</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${a}</td>
            <td>${u}</td>
            <td>${g}</td>
          </tr>
        </tbody>
      </table>

      <div class="release-line">
        حرر بـ : ${o(l)} في : ${z}
      </div>

      <div class="signatures-grid">
        <div class="sig-box sig-box-manager">
          <div class="sig-title">${o(S)}</div>
          <div class="sig-content">
            ${q?`<img src="${o(q)}" style="max-height: 48px; max-width: 130px; object-fit: contain;" alt="Signature" />`:'<span class="sig-placeholder">(الختم والإمضاء)</span>'}
          </div>
        </div>
        <div class="sig-box sig-box-nazir">
          <div class="sig-title">الناظر</div>
          <div class="sig-content">
            <span class="sig-placeholder">(الختم والإمضاء)</span>
          </div>
        </div>
        <div class="sig-box sig-box-principal">
          <div class="sig-title">${o(h)}</div>
          <div class="sig-content">
            <span class="sig-placeholder">(الختم والإمضاء)</span>
          </div>
        </div>
      </div>
    </body>
    </html>
  `}export{Z as a,X as b,V as c,U as d,tt as e,P as f,W as g,K as h,M as i,Q as j,D as k,A as l,it as m,Y as n,et as o,G as s};
