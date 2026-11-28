import{w as It,k as Wt}from"./vendor-react-6z4eij2j.js";import{Q as Kt}from"./index-B5V1gsIG.js";import{c as Vt,a as Q,g as bt,n as ut}from"./chemicals-cRUsv7Cl.js";import{G as v,H as Yt,l as Zt,r as Jt}from"./index-Pq1dGWQv.js";import"./vendor-pdf-xlsx-BoKqdsj4.js";import"./vendor-firebase-V1xyB863.js";import"./vendor-charts-Cu8ARVQL.js";import"./vendor-icons-Bb8HOPt_.js";function Xt(i,r=36){try{return It.renderToStaticMarkup(Wt.createElement(Kt,{value:i||"LAB-STOCK-CARD",size:r,level:"M",includeMargin:!1}))}catch{return'<div style="font-size:6pt;font-weight:bold;border:1px solid #0f172a;padding:2px;">QR</div>'}}const te=new Set(["مسؤول / ملحق المخبر","المسؤول / ملحق المخبر","مسؤول المخبر","المسؤول عن المخبر","مسير المخبر","مدير المؤسسة التعليمية","الناظر (المشرف البيداغوجي)","أستاذ المادة التعليمية","المقتصد / المسير المالي والمادي"]);function ee(i){const r=(i||"").trim();return!r||te.has(r)?!0:r.includes("مسؤول / ملحق")||r.includes("المسؤول / ملحق")}function ie(i,r){const a=([i,...r||[]].find(m=>!ee(m))||"").trim();return a?a.includes("ملحق")||a.includes("عون")||a.includes("معاون")?Jt(a):a:"الملحق الرئيس بالمخابر"}function ae(i,r){const s=(i||"").trim(),e=(r||"").trim();return s==="CEM"||s.includes("متوسط")?"مدير المتوسطة":s==="Lycée"||s.includes("ثانوي")?"مدير الثانوية":s.includes("ابتدائي")?"مدير المدرسة":e.includes("متوسط")?"مدير المتوسطة":e.includes("ثانوي")?"مدير الثانوية":e.includes("ابتدائي")||e.includes("مدرسة")?"مدير المدرسة":"مدير المؤسسة"}function xt(i="a5",r="portrait"){const s=r==="landscape";switch(i){case"a3":return s?{widthMm:420,heightMm:297}:{widthMm:297,heightMm:420};case"a4":return s?{widthMm:297,heightMm:210}:{widthMm:210,heightMm:297};case"letter":return s?{widthMm:279.4,heightMm:215.9}:{widthMm:215.9,heightMm:279.4};case"a5":default:return s?{widthMm:210,heightMm:148}:{widthMm:148,heightMm:210}}}function re(i){const{heightMm:r}=xt(i.paperSize,i.orientation),s=i.margins==="compact"?1:i.margins==="spacious"?-1:0,e=i.hasFooter?-1:0,a=(i.fontScale??1)>1.06?-2:(i.fontScale??1)<.92?1:0;let m=17,g=i.showGhs&&i.ghsCount>4?15:i.showGhs&&i.ghsCount>0?16:18;r<170?(m=8,g=i.showGhs&&i.ghsCount>0?6:8):r>=380?(m=45,g=43):r>=270&&(m=28,g=i.showGhs&&i.ghsCount>0?27:29);let k=m+s+e+a;i.showHeader||(k+=3),i.showSafetyStrip||(k+=1);let b=g+s+e+a;return i.showSafetyRules||(b+=3),i.showFiscalClose||(b+=2),i.showSignatures||(b+=3),{frontBlankRows:Math.max(3,k),backBlankRows:Math.max(2,b)}}function o(i){return String(i??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function oe(i){if(!i||!i.trim())return"غير محدد";if(!i.includes("-"))return i;const[r,s,e]=i.split("-");return!r||!s||!e?i:`${e}/${s}/${r}`}function se(i){var s,e;const r=((s=i.appearance)==null?void 0:s.watermark)||"none";return r==="official"?"رسمي":r==="draft"?"مسودة":r==="confidential"?"سري للغاية":r==="certified"?"نسخة مصادق عليها":r==="lab_copy"?"خاص بالمخبر":r==="custom"?(((e=i.appearance)==null?void 0:e.customWatermarkText)||"").trim()||"معاينة":""}function he(i,r,s){const e=s!=null&&s.settings?{...v,...s.settings,institution:{...v.institution,...s.settings.institution},layout:{...v.layout,...s.settings.layout},appearance:{...v.appearance,...s.settings.appearance},signatures:{...v.signatures,...s.settings.signatures}}:v,a={...Yt,...(s==null?void 0:s.cardOptions)||{}},m=e.layout.paperSize||"a5",g=e.layout.orientation&&e.layout.orientation!=="auto"?e.layout.orientation:"portrait",{widthMm:k,heightMm:b}=xt(m,g),R=e.layout.margins||"standard",l=R==="compact"?4:R==="spacious"?8.5:6,$=Math.max(0,Math.min(20,e.layout.gutterMm||0)),U=Math.max(1,Math.min(5,e.layout.copies||1)),$t=e.layout.fontSizeScale==="small"?.88:e.layout.fontSizeScale==="large"?1.12:1,yt=(e.layout.customScalePercent||100)/100,T=Number(($t*yt).toFixed(3)),I=Number((5.9*Math.max(.95,Math.min(1.15,T))).toFixed(2)),n=t=>`${(t*T).toFixed(2)}pt`,j=e.layout.lineHeight==="compact"?"1.25":e.layout.lineHeight==="relaxed"?"1.65":"1.42",A=e.layout.fontFamily||"Cairo",W=A==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":A==="Amiri"?"'Amiri', 'Cairo', serif":A==="system"?"system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif":"'Cairo', 'Amiri', sans-serif",K=e.appearance.colorMode||"color",c=K==="blackAndWhite",F=K==="grayscale",u=a.accentTheme==="ministry_green"?{primary:"#2b3d22",primaryDark:"#1d2b16",primarySoft:"#eef3ea",pillBorder:"#b7c9aa",fieldBg:"#f4f8f1"}:a.accentTheme==="slate_dark"?{primary:"#334155",primaryDark:"#0f172a",primarySoft:"#f1f5f9",pillBorder:"#cbd5e1",fieldBg:"#f8fafc"}:{primary:"#0f4c6e",primaryDark:"#09354d",primarySoft:"#eef5f9",pillBorder:"#93c5fd",fieldBg:"#f0f7fb"},d=c?{primary:"#000000",primaryDark:"#000000",primarySoft:"#ffffff",pillBorder:"#000000",fieldBg:"#ffffff",secondary:"#111111",borderColor:"#000000",danger:"#000000",dangerBg:"#ffffff",dangerBorder:"#000000",stripDangerBg:"#ffffff",stripDangerText:"#000000",stripSafeBg:"#ffffff",stripSafeText:"#000000",thBg:"#f2f2f2",zebraBg:"#ffffff",initialRowBg:"#f5f5f5"}:F?{primary:"#262626",primaryDark:"#111111",primarySoft:"#efefef",pillBorder:"#a3a3a3",fieldBg:"#f5f5f5",secondary:"#404040",borderColor:"#9ca3af",danger:"#171717",dangerBg:"#f4f4f5",dangerBorder:"#737373",stripDangerBg:"#262626",stripDangerText:"#ffffff",stripSafeBg:"#404040",stripSafeText:"#ffffff",thBg:"#ebebeb",zebraBg:"#f7f7f7",initialRowBg:"#efefef"}:{primary:u.primary,primaryDark:u.primaryDark,primarySoft:u.primarySoft,pillBorder:u.pillBorder,fieldBg:u.fieldBg,secondary:"#475569",borderColor:"#cbd5e1",danger:"#b91c1c",dangerBg:"#fef2f2",dangerBorder:"#fecaca",stripDangerBg:"#7f1d1d",stripDangerText:"#ffffff",stripSafeBg:u.primary,stripSafeText:"#ffffff",thBg:u.primarySoft,zebraBg:"#f8fafc",initialRowBg:"#f0fdf4"},y=e.appearance.borderStyle||"standard",f=!!(e.appearance.highContrastBorders||y==="high_contrast"||c),V=y==="double_official"?`3.5px double ${d.primaryDark}`:f?"2px solid #000000":y==="minimal"?`1px solid ${d.borderColor}`:`1.5px solid ${d.primary}`,S=f?"0.9pt solid #000000":`0.6pt solid ${F?"#888888":"#94a3b8"}`,wt=!!e.appearance.tableStriped,H=a.showHeader&&e.institution.headerStyle!=="minimal",G=e.institution.headerStyle||"official",vt=a.showLogo!==!1&&e.institution.showLogo!==!1,L=a.showQrCode!==!1,kt=(r.schoolLogo||e.institution.customLogoUrl||"./ministry-logo.png").trim(),B=a.showStampBox&&e.signatures.reserveStampSpace,P=e.signatures.showSignatures&&a.signersMode!=="none",_=!!e.appearance.showPrintDateTime,N=!!e.appearance.showPageNumbers,Y=o(se(e)),St=new Date().toLocaleDateString("en-GB"),Bt=o(`${new Date().toLocaleDateString("ar-DZ")} · ${new Date().toLocaleTimeString("ar-DZ",{hour:"2-digit",minute:"2-digit"})}`),Z=o(Zt(r.schoolName||e.institution.school||"المؤسسة التربوية",r.commune??e.institution.commune??"")),Mt=o(r.directorate||e.institution.directorate||"مديرية التربية"),Dt=o(r.academicYear||e.institution.academicYear||"2025 / 2026"),Ct=o((a.officerTitleOverride||"").trim()||ie(r.officerRank,r.officerRankCandidates)),J=o((a.directorTitleOverride||"").trim()||ae(r.educationLevel,r.schoolName)),X=a.sides!=="back",tt=a.sides!=="front",E=[];i.forEach((t,O)=>{for(let M=0;M<U;M++)E.push({item:t,sourceIndex:O,copyIndex:M})});const zt=(X?1:0)+(tt?1:0),Rt=Math.max(1,E.length*zt);let et=0;const Tt=E.map(({item:t,sourceIndex:O,copyIndex:M})=>{var lt,ct,ft,pt,mt,gt,ht;const q=`5.10.2-${String(O+1).padStart(3,"0")}${U>1?`-${M+1}`:""}`,jt=`CHEM|${q}|${(t.nameAr||t.nameEn||"").trim()}|${(t.formula||"-").trim()}|CAS:${(t.casNumber||"-").trim()}|${t.quantity}${t.unit||"g"}|${(t.shelf||"-").trim()}`,it=L?Xt(jt,54):"",At=t.state==="solid"?"صلب":t.state==="liquid"?"سائل":"غاز",D=t.hazardClass==="danger"||Array.isArray(t.ghs)&&t.ghs.length>0,x=Array.isArray(t.ghs)?t.ghs.filter(Boolean):[],at=re({paperSize:m,orientation:g,ghsCount:x.length,showHeader:H,showSafetyStrip:a.showSafetyStrip,showGhs:a.showGhs,showSafetyRules:a.showSafetyRules,showFiscalClose:a.showFiscalClose,showSignatures:P,margins:R,hasFooter:_||N,fontScale:T}),rt=Vt(t.formula),Ft=(lt=t.formula)!=null&&lt.trim()?`${o(t.formula.trim())}${rt?` <span class="molar-tag">(${rt} g/mol)</span>`:""}`:"—",Ht=oe(t.expiryDate),ot=!!(t.expiryDate&&!Number.isNaN(new Date(t.expiryDate).getTime())&&new Date(t.expiryDate)<new Date),st=x.map(p=>Q(p)).filter(Boolean),Gt=D?`مادة خطرة${st.length>0?` — ${st.join(" · ")}`:""}`:"مادة آمنة (الاستعمال المخبري القياسي)",Lt=x.length>0?x.slice(0,4).map(p=>{const h=bt(p),z=o(Q(p)),w=o(ut(p));return h?`<div class="ghs-mini" title="${z}"><img src="${h}" alt="${w}" /><span>${w}</span></div>`:`<div class="ghs-mini"><span>${w}</span></div>`}).join(""):'<div class="ghs-safe-box"><span>آمن</span><small>بدون مخاطر GHS</small></div>',C=x.length>0?x.map(p=>{const h=bt(p),z=o(Q(p)),w=o(ut(p));return`
                  <div class="ghs-detail-item">
                    ${h?`<img src="${h}" alt="${w}" />`:""}
                    <div>
                      <strong>${w}</strong>
                      <span>${z}</span>
                    </div>
                  </div>
                `}).join(""):"",Pt=D?"يجب ارتداء القفازات المقاومة للمواد الكيميائية والنظارات الواقية والمعطف المخبري، والعمل تحت ساحب الهواء عند اللزوم. يُحفظ في عبوة محكمة الإغلاق بعيداً عن المواد المتعارضة ومصادر الحرارة.":"يُحفظ في مكان جاف وجيد التهوية ضمن الرف المخصص مع الالتزام بقواعد السلامة المخبرية المدرسية.",_t=o((ct=t.notes)!=null&&ct.trim()?t.notes.trim():Pt),Nt=a.showInitialStockRow?`
          <tr class="initial-stock">
            <td class="mono">${St}</td>
            <td>—</td>
            <td>—</td>
            <td>رصيد افتتاحي مسجل</td>
            <td>—</td>
            <td>—</td>
            <td class="mono">${o(t.quantity)}</td>
            <td class="bold mono">${o(t.quantity)}</td>
            <td>${ot?"منتهية الصلاحية":"رصيد أول المدة"}</td>
          </tr>
        `:"<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>",Et=a.showInitialStockRow?`
          <tr class="initial-stock">
            <td colspan="5">المجموع المنقول من وجه البطاقة</td>
            <td></td>
            <td></td>
            <td class="bold">..........</td>
            <td>نقل ←</td>
          </tr>
        `:"<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>",nt=p=>!_&&!N?"":(et+=1,`
          <div class="pcard-footer">
            <span>${_?`طُبع بتاريخ: ${Bt}`:Z}</span>
            <span>${N?`بطاقة ${et} من ${Rt} (${p})`:p}</span>
          </div>
        `),dt=()=>Y?`<div class="pcard-watermark"><span>${Y}</span></div>`:"",Ot=()=>{if(!P)return"";const p=a.signersMode==="both"||a.signersMode==="officer_only",h=a.signersMode==="both"||a.signersMode==="director_only";return`
          <div class="signatures-strip ${(p?1:0)+(h?1:0)==1?"single-signer":""}">
            ${p?`
              <div class="sig-box">
                <div class="sig-title">${Ct}</div>
                <div class="sig-sub">${B?"(الختم والإمضاء)":"(الإمضاء)"}</div>
              </div>
            `:""}
            ${h?`
              <div class="sig-box">
                <div class="sig-title">${J}</div>
                <div class="sig-sub">${B?"(الختم والإمضاء)":"(الإمضاء)"}</div>
              </div>
            `:""}
          </div>
        `},qt=X?`
        <div class="pcard">
          ${dt()}
          ${H?`
          <div class="ph-container header-${G}">
            <div class="ph">
              <div class="ph-r">
                <div>${Mt}</div>
                <div>${Z}</div>
                <div>مخبر العلوم الفيزيائية والعلوم الطبيعية</div>
              </div>
              <div class="ph-c">
                ${G!=="compact"?`
                  <div>الجمهورية الجزائرية الديمقراطية الشعبية</div>
                  <div>وزارة التربية الوطنية</div>
                `:""}
                ${vt?`<div class="ph-logo-wrap"><img src="${o(kt)}" alt="شعار المؤسسة" class="ph-logo" /></div>`:""}
              </div>
              <div class="ph-l">
                <div class="ph-l-row">
                  ${L?`<div class="ph-qr ${B?"match-stack":"compact"}" title="QR">${it}</div>`:""}
                  <div class="ph-l-stack">
                    <div class="card-ref-pill">بطاقة رقم: <span dir="ltr" class="card-ref-code">${q}</span></div>
                    ${B?'<div class="header-stamp">ختم المؤسسة</div>':""}
                  </div>
                </div>
              </div>
            </div>
          </div>
          `:""}

          ${!H&&L?`
          <div class="pcard-title-row">
            <h1 class="pcard-title">بطاقة مخزون مادة كيميائية (Fiche de Stock)</h1>
            <div class="ph-qr" title="QR">${it}</div>
          </div>
          `:'<h1 class="pcard-title">بطاقة مخزون مادة كيميائية (Fiche de Stock)</h1>'}

          <div class="ic-top-row">
            <div class="ic-meta-expressive">
              <div class="ic-field main">
                <span class="l">التسمية بالعربية</span>
                <span class="v">${o(t.nameAr||t.nameEn||"—")}</span>
              </div>
              <div class="ic-field sub">
                <span class="l">NOM DU PRODUIT</span>
                <span class="v en">${o(t.nameEn||t.nameAr||"—")}</span>
              </div>
            </div>
            ${a.showGhs?`
              <div class="ic-ghs-panel ${x.length>2?"grid-2x2":"row-flex"}">
                ${Lt}
              </div>
            `:""}
          </div>

          <div class="ic-grid-info">
            <div class="ic-info-box">
              <span class="l">الصيغة والكتلة المولية</span>
              <span class="v mono">${Ft}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">رقم CAS</span>
              <span class="v mono">${o(((ft=t.casNumber)==null?void 0:ft.trim())||"—")}</span>
            </div>
            <div class="ic-info-box">
              <span class="l">الحالة / الوحدة</span>
              <span class="v">${At} (${o(t.unit||"g")})</span>
            </div>
            <div class="ic-info-box">
              <span class="l">الرف / الخزانة</span>
              <span class="v">${o(((pt=t.shelf)==null?void 0:pt.trim())||"غير محدد")}</span>
            </div>
            <div class="ic-info-box ${ot?"status-danger":""}">
              <span class="l">انتهاء الصلاحية</span>
              <span class="v mono">${o(Ht)}</span>
            </div>
          </div>

          ${a.showSafetyStrip?`
          <div class="ic-safety-strip ${D?"is-danger":"is-safe"}">
            <span><b>طبيعة الخطورة:</b> ${o(Gt)}</span>
            <span class="sep">|</span>
            <span><b>التخزين:</b> ${o(((mt=t.storageTemp)==null?void 0:mt.trim())||"حرارة الغرفة")}</span>
            <span class="sep">|</span>
            <span><b>الرصيد الحالي:</b> ${a.showInitialStockRow?`${o(t.quantity)} ${o(t.unit||"g")}`:`......... ${o(t.unit||"g")}`}</span>
          </div>
          `:""}

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="21%">المصدر / المخبر / الأستاذ</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${o(t.unit||"g")})</th>
                  <th rowspan="2">ملاحظات</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>الباقي</th>
                </tr>
              </thead>
              <tbody>
                ${Nt}
                ${Array(at.frontBlankRows).fill("<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>").join("")}
                <tr class="carry-over">
                  <td colspan="5">الرصيد المنقول إلى ظهر البطاقة</td>
                  <td></td>
                  <td></td>
                  <td class="bold">..........</td>
                  <td>ينقل ←</td>
                </tr>
              </tbody>
            </table>
          </div>
          ${nt("الوجه")}
        </div>
      `:"",Qt=a.showGhs&&!!C||a.showSafetyRules||a.showFiscalClose||P,Ut=tt?`
        <div class="pcard back">
          ${dt()}
          <div class="back-header">
            <span>تتمة حركة المخزون الكيميائي — ${o(t.nameAr||t.nameEn)}</span>
            <span class="ref">${q} · ${o(t.formula||"")}</span>
          </div>

          <div class="ic-table-container">
            <table class="ic-tbl">
              <thead>
                <tr>
                  <th rowspan="2" width="13%">التاريخ</th>
                  <th colspan="2" width="15%">سند الطلب</th>
                  <th rowspan="2" width="21%">المصدر / الاستعمال</th>
                  <th rowspan="2" width="9%">الثمن</th>
                  <th colspan="3" width="22%">الكمية (${o(t.unit||"g")})</th>
                  <th rowspan="2">ملاحظات / إتلاف</th>
                </tr>
                <tr>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>خروج</th>
                  <th>دخول</th>
                  <th>الباقي</th>
                </tr>
              </thead>
              <tbody>
                ${Et}
                ${Array(at.backBlankRows).fill("<tr><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>").join("")}
              </tbody>
            </table>
          </div>

          ${Qt?`
          <div class="ic-safety-rules">
            ${a.showSafetyRules||a.showGhs&&C?"<h3>إرشادات السلامة الكيميائية وشروط التخزين (FDS)</h3>":""}
            ${a.showGhs&&C?`<div class="ghs-details-grid">${C}</div>`:""}
            ${a.showSafetyRules?`
            <div class="rules-box ${D?"danger-box":""}">
              <div><b>تعليمات الحفظ والتعامل:</b> ${_t}</div>
              <div style="margin-top: 3px;">
                <b>درجة التخزين الموصى بها:</b> ${o(((gt=t.storageTemp)==null?void 0:gt.trim())||"درجة حرارة الغرفة المعتدلة")}
                <span style="margin: 0 8px; opacity: 0.5;">|</span>
                <b>مكان الحفظ:</b> ${o(((ht=t.shelf)==null?void 0:ht.trim())||"غير محدد")}
              </div>
            </div>
            `:""}
            ${a.showFiscalClose?`
            <div class="fiscal-close-box">
              <div class="fiscal-close-header">
                <span>إطار غلق البطاقة عند نهاية كل سنة مالية</span>
                <span class="fiscal-close-actor">خاص بـ ${J}</span>
              </div>
              <table class="fiscal-close-tbl">
                <thead>
                  <tr>
                    <th width="28%">السنة المالية</th>
                    <th width="37%">الرصيد عند الغلق (${o(t.unit||"g")})</th>
                    <th width="35%">تاريخ الغلق</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>${Dt}</td><td></td><td>.... / .... / ....</td></tr>
                </tbody>
              </table>
            </div>
            `:""}
            ${Ot()}
          </div>
          `:""}
          ${nt("الظهر")}
        </div>
      `:"";return`${qt}${Ut}`}).join("");return`
    <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8" />
        <title>بطاقات مخزون المواد الكيميائية</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Amiri:wght@400;700&display=swap" rel="stylesheet" />
        <style>
          @font-face {
            font-family: 'ManaraDocs';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }
          @font-face {
            font-family: 'ManaraDocsAmatti';
            src: url('/ManaraDocs_Amatti.ttf') format('truetype');
            font-weight: normal;
            font-style: normal;
          }

          :root {
            --primary: ${d.primary};
            --primary-dark: ${d.primaryDark};
            --primary-soft: ${d.primarySoft};
            --secondary: ${d.secondary};
            --border-color: ${d.borderColor};
            --danger: ${d.danger};
            --danger-bg: ${d.dangerBg};
            --danger-border: ${d.dangerBorder};
          }

          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: ${W};
            direction: rtl;
            background: transparent;
            color: #0f172a;
            line-height: ${j};
            padding: 0;
          }

          .pcard {
            background: #ffffff;
            width: ${k}mm;
            height: ${b}mm;
            margin: 0 auto 14px auto;
            padding: ${l}mm;
            padding-right: ${l+$}mm;
            border-radius: 6px;
            box-shadow: 0 6px 18px rgba(15, 76, 110, 0.12);
            display: flex;
            flex-direction: column;
            border: ${V};
            position: relative;
            overflow: hidden;
            font-family: ${W};
            line-height: ${j};
          }

          .pcard.back {
            border-style: ${y==="double_official"?"double":"dashed"};
            margin-bottom: 18px;
          }

          .pcard-watermark {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            pointer-events: none;
            user-select: none;
            z-index: 5;
            overflow: hidden;
          }
          .pcard-watermark span {
            transform: rotate(-35deg);
            font-size: ${n(36)};
            font-weight: 900;
            color: rgba(100, 116, 139, 0.12);
            border: 3px dashed rgba(100, 116, 139, 0.18);
            padding: 4px 20px;
            border-radius: 10px;
            white-space: nowrap;
            letter-spacing: 2px;
          }

          .ph-container {
            background: var(--primary-soft);
            margin: -${l}mm -${l+$}mm 1.5mm -${l}mm;
            padding: ${Math.max(1.8,l*.45)}mm ${l}mm ${Math.max(1.5,l*.38)}mm ${l}mm;
            padding-right: ${l+$}mm;
            border-bottom: 2px solid var(--primary);
          }
          .ph-container.header-modern {
            background: #ffffff;
            border-bottom: 2.5px solid var(--primary);
          }
          .ph-container.header-compact {
            padding-top: 2mm;
            padding-bottom: 1.5mm;
          }
          .ph {
            display: grid;
            grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
            font-size: ${n(6.2)};
            gap: 4px;
            align-items: center;
            color: #334155;
          }
          .ph-r { text-align: right; line-height: 1.35; font-weight: 700; }
          .ph-c { text-align: center; font-weight: 800; line-height: 1.35; color: #0f172a; display: flex; flex-direction: column; align-items: center; justify-content: center; justify-self: center; }
          .ph-c > div { white-space: nowrap; text-align: center; }
          .ph-logo-wrap {
            margin-top: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
          }
          .ph-logo {
            max-height: ${G==="compact"?"6.8mm":"8mm"};
            max-width: 13.5mm;
            width: auto;
            height: auto;
            object-fit: contain;
            border-radius: 3px;
          }
          .ph-l { text-align: left; line-height: 1.3; font-weight: 700; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 2px; }
          .ph-l-row { display: flex; flex-direction: row; align-items: stretch; justify-content: flex-end; gap: 4px; }
          .ph-l-stack { display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; gap: 2px; min-width: 0; }
          .ph-qr {
            width: 14mm;
            height: 14mm;
            background: #ffffff;
            border: 1px solid ${d.pillBorder};
            border-radius: 4px;
            padding: 0.8mm;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
          }
          .ph-qr.compact {
            width: 10.5mm;
            height: 10.5mm;
            padding: 0.7mm;
            align-self: center;
          }
          .ph-qr svg {
            width: 100%;
            height: 100%;
            display: block;
          }
          .pcard-title-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            margin: 0.5mm 0 1.6mm 0;
          }
          .pcard-title-row .pcard-title {
            margin: 0;
            flex: 1;
          }

          .card-ref-pill {
            background: #ffffff;
            color: var(--primary);
            border: 1px solid ${d.pillBorder};
            padding: 1px 6px;
            border-radius: 4px;
            font-size: ${n(6.2)};
            font-weight: 900;
            font-family: monospace;
            white-space: nowrap;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
          }
          .card-ref-code {
            direction: ltr;
            unicode-bidi: isolate;
            display: inline-block;
          }

          .header-stamp {
            flex: 1;
            min-width: 24mm;
            min-height: 9.5mm;
            border: 1px dashed ${f?"#000000":"#94a3b8"};
            border-radius: 4px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: ${n(5.8)};
            color: ${f?"#111111":"#64748b"};
            background: rgba(255, 255, 255, 0.85);
          }

          .pcard-title {
            text-align: center;
            font-size: ${n(11.8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin: 0.4mm 0 1.6mm 0;
          }

          .ic-top-row {
            display: flex;
            gap: 6px;
            align-items: stretch;
            margin-bottom: 1.6mm;
          }
          .ic-meta-expressive {
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .ic-field {
            border-radius: 6px;
            padding: 4px 9px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
          }
          .ic-field.main {
            background: ${d.fieldBg};
            border-right: 3px solid var(--primary);
            border-top: 1px solid ${d.pillBorder};
            border-bottom: 1px solid ${d.pillBorder};
            border-left: 1px solid ${d.pillBorder};
          }
          .ic-field.sub {
            background: ${c?"#ffffff":"#f8fafc"};
            border-right: 3px solid ${c?"#000000":"#64748b"};
            border-top: 1px solid ${f?"#000000":"#e2e8f0"};
            border-bottom: 1px solid ${f?"#000000":"#e2e8f0"};
            border-left: 1px solid ${f?"#000000":"#e2e8f0"};
          }
          .ic-field .l { font-weight: 700; color: ${c?"#000000":"#475569"}; font-size: ${n(7)}; white-space: nowrap; }
          .ic-field .v { font-weight: 800; font-size: ${n(9.2)}; text-align: left; color: #0f172a; }
          .ic-field .v.en { font-family: sans-serif; font-size: ${n(8)}; direction: ltr; color: #1e293b; text-transform: uppercase; }

          .ic-ghs-panel {
            min-width: 24mm;
            max-width: 30mm;
            background: #ffffff;
            border: ${f?"1.5px solid #000000":"1px solid var(--border-color)"};
            border-radius: 6px;
            padding: 3px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 3px;
            flex-shrink: 0;
          }
          .ic-ghs-panel.grid-2x2 {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 2px;
          }
          .ghs-mini {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 1px;
          }
          .ghs-mini img {
            width: 8.5mm;
            height: 8.5mm;
            object-fit: contain;
            display: block;
          }
          .ghs-mini span {
            font-size: ${n(5)};
            font-weight: 800;
            font-family: monospace;
            color: #334155;
            line-height: 1;
          }
          .ghs-safe-box {
            text-align: center;
            color: ${c?"#000000":F?"#262626":"#047857"};
            padding: 2px 4px;
          }
          .ghs-safe-box span {
            display: block;
            font-size: ${n(8.5)};
            font-weight: 900;
          }
          .ghs-safe-box small {
            display: block;
            font-size: ${n(5.5)};
            font-weight: 700;
          }

          .ic-grid-info {
            display: grid;
            grid-template-columns: 1.3fr 1fr 0.9fr 0.9fr 0.9fr;
            gap: 4px;
            margin-bottom: 1.6mm;
          }
          .ic-info-box {
            background: #ffffff;
            border: ${f?"1.2px solid #000000":"1px solid var(--border-color)"};
            border-radius: 5px;
            padding: 3.5px 4px;
            text-align: center;
          }
          .ic-info-box .l {
            display: block;
            font-size: ${n(5.8)};
            font-weight: 700;
            color: ${c?"#111111":"#64748b"};
            margin-bottom: 1px;
            white-space: nowrap;
          }
          .ic-info-box .v {
            font-weight: 800;
            font-size: ${n(7.4)};
            display: block;
            line-height: 1.25;
            color: #0f172a;
          }
          .ic-info-box .v.mono {
            font-family: monospace;
            direction: ltr;
            font-size: ${n(7.5)};
          }
          .molar-tag {
            font-size: ${n(6)};
            color: #475569;
            font-weight: 700;
          }
          .ic-info-box.status-danger {
            background: var(--danger-bg);
            border-color: var(--danger-border);
          }
          .ic-info-box.status-danger .v {
            color: var(--danger);
          }

          .ic-safety-strip {
            border-radius: 5px;
            padding: 4px 8px;
            font-size: ${n(6.8)};
            margin-bottom: 1.6mm;
            line-height: 1.35;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 4px;
            border: ${c?"1.5px solid #000000":"none"};
          }
          .ic-safety-strip.is-danger {
            background: ${d.stripDangerBg};
            color: ${d.stripDangerText};
          }
          .ic-safety-strip.is-safe {
            background: ${d.stripSafeBg};
            color: ${d.stripSafeText};
          }
          .ic-safety-strip .sep { margin: 0 3px; opacity: 0.55; }

          .ic-table-container {
            flex: 1;
            min-height: 0;
            display: flex;
            flex-direction: column;
            margin-bottom: 0;
          }
          .pcard.back .ic-table-container {
            margin-bottom: 2.5mm;
          }
          .ic-tbl {
            width: 100%;
            height: auto;
            border-collapse: collapse;
            font-size: ${n(7)};
            table-layout: fixed;
          }
          .ic-tbl th, .ic-tbl td { border: ${S}; padding: 1.5px 2.5px; text-align: center; line-height: 1.25; }
          .ic-tbl thead th { height: 4.8mm; }
          .ic-tbl th { background: ${d.thBg} !important; color: var(--primary-dark) !important; font-weight: 800; font-size: ${n(6.4)}; }
          .ic-tbl tbody tr { height: ${I}mm; }
          .ic-tbl tbody td { height: ${I}mm; background: #ffffff; color: #0f172a; }
          ${wt?`.ic-tbl tbody tr:not(.initial-stock):not(.carry-over):nth-child(even) td { background: ${d.zebraBg}; }`:""}
          .ic-tbl td.mono { font-family: monospace; font-size: ${n(6.8)}; }
          tr.initial-stock td { background: ${d.initialRowBg} !important; font-weight: 700; }
          tr.carry-over td { background: ${c?"#f5f5f5":"#f8fafc"} !important; font-weight: 700; }
          .bold { font-weight: 900; }

          .back-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid var(--primary);
            padding-bottom: 4px;
            margin-bottom: 3mm;
            font-weight: 900;
            font-size: ${n(9.5)};
            color: var(--primary-dark);
          }
          .back-header .ref { font-size: ${n(7.5)}; font-family: monospace; color: #475569; direction: ltr; }

          .ic-safety-rules h3 {
            font-size: ${n(8)};
            font-weight: 900;
            color: var(--primary-dark);
            margin-bottom: 4px;
          }
          .ghs-details-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
            margin-bottom: 5px;
          }
          .ghs-detail-item {
            display: flex;
            align-items: center;
            gap: 4px;
            background: ${c?"#ffffff":"#f8fafc"};
            border: 1px solid ${f?"#000000":"#e2e8f0"};
            border-radius: 4px;
            padding: 2px 6px;
            font-size: ${n(6.5)};
          }
          .ghs-detail-item img {
            width: 5.5mm;
            height: 5.5mm;
            object-fit: contain;
          }
          .ghs-detail-item strong {
            font-family: monospace;
            color: var(--danger);
            margin-left: 3px;
          }
          .ghs-detail-item span {
            font-weight: 700;
            color: #1e293b;
          }
          .rules-box {
            background: ${c?"#ffffff":"#f8fafc"};
            border: 1px solid ${f?"#000000":"#cbd5e1"};
            padding: 6px 9px;
            border-radius: 6px;
            font-size: ${n(7)};
            color: #1e293b;
            line-height: ${j};
          }
          .rules-box.danger-box {
            background: ${c?"#ffffff":"#fff8f8"};
            border-color: ${c?"#000000":"#fecaca"};
            color: ${c?"#000000":"#450a0a"};
          }
          .fiscal-close-box {
            margin-top: 6px;
            border: ${f?"1.5px solid #000000":y==="double_official"?"3px double var(--primary)":"1px solid var(--primary)"};
            border-radius: 6px;
            overflow: hidden;
            background: #ffffff;
          }
          .fiscal-close-header {
            background: var(--primary-soft);
            color: var(--primary-dark);
            border-bottom: 1px solid ${f?"#000000":"#cbd5e1"};
            padding: 3px 8px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: ${n(7)};
            font-weight: 900;
          }
          .fiscal-close-actor {
            font-size: ${n(6.4)};
            font-weight: 800;
            color: var(--primary);
          }
          .fiscal-close-tbl {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            font-size: ${n(6.5)};
          }
          .fiscal-close-tbl th,
          .fiscal-close-tbl td {
            border-top: ${S};
            border-left: ${S};
            text-align: center;
            padding: 2px 4px;
          }
          .fiscal-close-tbl th:last-child,
          .fiscal-close-tbl td:last-child {
            border-left: none;
          }
          .fiscal-close-tbl th {
            background: ${c?"#f2f2f2":"#f8fafc"};
            color: #334155;
            font-weight: 800;
            font-size: ${n(6.1)};
            height: 4.4mm;
          }
          .fiscal-close-tbl td {
            height: 4.8mm;
            color: #64748b;
            font-weight: 700;
            background: #ffffff;
          }
          .signatures-strip {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 6px;
          }
          .signatures-strip.single-signer {
            grid-template-columns: 1fr;
          }
          .sig-box {
            border: 1px dashed ${f?"#000000":"#94a3b8"};
            border-radius: 6px;
            background: ${c?"#ffffff":"#fafcff"};
            padding: 5px 10px 6px 10px;
            min-height: ${B?"21mm":"15mm"};
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            text-align: center;
          }
          .sig-title {
            font-size: ${n(7.6)};
            font-weight: 900;
            color: var(--primary-dark);
            border-bottom: 1px solid ${f?"#000000":"#e2e8f0"};
            padding-bottom: 3px;
          }
          .sig-sub {
            font-size: ${n(6.3)};
            font-weight: 700;
            color: ${c?"#111111":"#64748b"};
            margin-top: auto;
          }

          .pcard-footer {
            margin-top: 2mm;
            padding-top: 1.5mm;
            border-top: 0.6pt solid ${f?"#000000":"#cbd5e1"};
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: ${n(5.8)};
            font-weight: 700;
            color: ${c?"#111111":"#64748b"};
          }

          @media print {
            body { background: white !important; padding: 0 !important; }
            @page { size: ${m} ${g}; margin: 3mm; }
            .pcard {
              width: 100% !important;
              height: calc(${b}mm - 6mm) !important;
              margin: 0 !important;
              border: ${V} !important;
              border-radius: 6px !important;
              box-shadow: none !important;
              page-break-after: always !important;
              padding: ${l}mm !important;
              padding-right: ${l+$}mm !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .pcard.back { border-style: ${y==="double_official"?"double":"dashed"} !important; }
            .pcard:last-child { page-break-after: avoid !important; }
            .ph-container {
              margin: -${l}mm -${l+$}mm 2.5mm -${l}mm;
              padding: ${Math.max(2.5,l*.65)}mm ${l}mm ${Math.max(2,l*.5)}mm ${l}mm;
              padding-right: ${l+$}mm;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .ic-tbl th { background: ${d.thBg} !important; color: var(--primary-dark) !important; border: ${S} !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            .ic-tbl td { border: ${S} !important; }
            .ic-safety-strip, .ic-field, .ic-info-box, .rules-box, .card-ref-pill, .ghs-detail-item, .sig-box, .fiscal-close-box, .fiscal-close-header, .fiscal-close-tbl th { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div id="body">
          ${Tt}
        </div>
      </body>
    </html>
  `}export{he as buildChemicalStockCardsHtml,re as computeStockCardRowCounts,o as escapeHtml,ee as isGenericRolePlaceholder,Xt as renderStockCardQrSvg,ae as resolveDirectorTitle,ie as resolveOfficerRankTitle,xt as resolveStockCardDimensionsMm,se as resolveWatermarkText};
