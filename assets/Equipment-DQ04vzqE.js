const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./equipment-C6-rSso-.js","./equipmentCategory-D9HrjnK5.js","./equipment-DFHfneUN.js","./hybridCollection-CTT2Ngge.js","./index-DENtPHH7.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-Wxnj8ILr.js","./vendor-firebase-7AB9Tm7a.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-CEQgE_c0.js","./index-BmaOjPm4.css"])))=>i.map(i=>d[i]);
import{w as sa,k as na,r as w,j as e,v as ia,u as oa,h as la,H as ca}from"./vendor-react-6z4eij2j.js";import{Q as zr}from"./index-B5V1gsIG.js";import{p as Mt,A as Ge,m as Ee,t as Er,D as Dt,l as da,r as Qr,u as Lr,k as Ur,b as kr,g as lr,e as Sr,q as P,v as ua,P as $r,a as pa,c as B}from"./index-DENtPHH7.js";import{Q as ma}from"./QRScanner-Dw4fOS4T.js";import{g as ft,a as _e,i as xa,E as Rt,b as Kt,c as ba}from"./equipment-DFHfneUN.js";import{r as Se,g as fa,c as qt,a as ha,b as ga}from"./equipmentCategory-D9HrjnK5.js";import{aW as Yt,k as ya,z as Tt,X as bt,at as gr,ap as va,m as Pr,an as Na,ao as wa,R as ja,u as Cr,o as cr,a9 as Ht,ar as Ea,aG as ka,as as Ar,Q as Dr,a3 as dr,S as ur,aH as Vt,P as yr,aX as Sa,aY as Tr,T as Ir,aZ as $a,C as Ca,a_ as Aa,a$ as Ve,aT as pr,b0 as Da,i as qe,b1 as et,b2 as tt,j as Ta,p as Br,b3 as mr,a1 as Rr,b4 as Ia,f as Ra,b5 as qa,W as Ma,af as Oa,b6 as _a,e as za,a2 as Qa}from"./vendor-icons-CEQgE_c0.js";import{G as Fr,s as Hr,f as La,r as Ua,c as Pa}from"./glasswareStockCardPrintService-88AUkzhP.js";import{u as De,r as Ba,_ as Ce,w as It}from"./vendor-pdf-xlsx-Wxnj8ILr.js";import{Q as qr,m as Mr,q as Or,D as Fa,E as Ha,J as Va,H as Ga}from"./vendor-firebase-7AB9Tm7a.js";import{u as Ya}from"./index-DFRzkOUW.js";import{u as Ka}from"./useSqlCollection-IKMWosxd.js";import{e as xr,g as br}from"./geminiService-S54R4tyC.js";import{logActivity as pt,LogAction as mt,LogModule as xt}from"./loggingService-BAYANuUG.js";import{g as rt,e as I,f as Vr,s as vr,a as Za}from"./equipmentSort-DOwUc1pj.js";import{E as Gr,c as Wa,g as Xa,f as Ja}from"./equipmentStatusPrint-Cm_ZMDPn.js";import"./vendor-charts-Cu8ARVQL.js";import"./chemicalStockCardPrintService-BUuBTABp.js";import"./chemicals-cRUsv7Cl.js";function es(r){if(r.category&&r.category.trim())return r.category.trim();const t=Se({name:r.name,smartNameAr:r.smartNameAr,type:r.type});return ft(t)}function ts(r,t=64){try{return sa.renderToStaticMarkup(na.createElement(zr,{value:r,size:t,level:"M",includeMargin:!1}))}catch{return`<div style="width:${t}px;height:${t}px;border:1px solid #000;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:bold;">QR</div>`}}function rs(r,t=140,s=24){const d=(r||"INV-001").toUpperCase().replace(/[^A-Z0-9-]/g,"")||"INV-001",m=[2,1,2,1,3,1,1,2,1,3,2,1];for(let g=0;g<d.length;g++){const b=d.charCodeAt(g);m.push(b%3+1),m.push((b>>1)%2+1),m.push((b>>2)%3+1),m.push((b>>3)%2+1)}m.push(2,1,3,1,2);const h=m.reduce((g,b)=>g+b,0),k=t/h;let E=0,v="";for(let g=0;g<m.length;g++){const b=m[g]*k;g%2===0&&(v+=`<rect x="${E.toFixed(2)}" y="0" width="${b.toFixed(2)}" height="${s}" fill="#000000" />`),E+=b}return`
    <svg width="${t}" height="${s}" viewBox="0 0 ${t} ${s}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
      ${v}
    </svg>
  `}function as(r){const{items:t=[],schoolName:s="المؤسسة التربوية",commune:d="",directorate:m="",laboratoryName:h="مخبر العلوم الفيزيائية و العلوم الطبيعية",preset:k="standard_8",includeQrCode:E=!0,includeBarcode:v=!0,includeMinistryHeader:g=!0,includeSchoolName:b=!0,includeLocation:c=!0,includeDate:N=!0,includeStatusBadge:u=!0,includeWarningNotice:f=!0,cutGuides:z=!0,colorMode:M="color",copiesPerItem:F=1}=r,j=M==="bw",A=M==="grayscale",$=[],D=Math.max(1,Math.min(20,F||1));t.forEach(G=>{for(let Z=0;Z<D;Z++)$.push(G)});const ne=Mt(s,d);let Q=2,ue="65mm",Y=64,X=145,K=20,ee="11.5pt",V="12pt",oe="8pt",le="6mm";k==="compact_18"?(Q=3,ue="44mm",Y=46,X=110,K=16,ee="9.5pt",V="10pt",oe="6.8pt",le="5mm"):k==="mini_24"?(Q=3,ue="34mm",Y=36,X=85,K=12,ee="8pt",V="8.5pt",oe="6pt",le="4mm"):k==="single"&&(Q=1,ue="80mm",Y=82,X=180,K=26,ee="14pt",V="15pt",oe="10pt",le="10mm");const me=$.map((G,Z)=>{const re=G.name||G.smartNameAr||"عتاد مخبري",ae=G.serialNumber||(Z+1).toString().padStart(2,"0"),te=es(G),ie=G.location||"مخبر العلوم",se=G.registrationDate||G.foundationalInventory||"---",xe=G.source||G.supplier||"---",be=G.status||"functional",fe=be==="functional",ye=be==="maintenance"||be==="needs_inspection",J={functional:"سليم وصالح للاستعمال",maintenance:"تحت الصيانة",needs_inspection:"يحتاج فحص",reserved:"محجوز / قيد الاستخدام",in_storage:"في المخزن",broken:"تالف / مقترح للإسقاط",missing:"مفقود",written_off:"إسقاط"}[be]||be,R=be==="reserved"||be==="in_storage",L=j?"#ffffff":fe?"#e6f4ea":ye?"#fef7e0":R?"#e8f0fe":"#fce8e6",ve=j?"#000000":fe?"#137333":ye?"#b06000":R?"#1967d2":"#c5221f",_=j?"#000000":fe?"#0d652d":ye?"#8a4b00":R?"#174ea6":"#a50e0e",O=JSON.stringify({Application:"الأرضية الرقمية - فضاء موظفوا المخابر",app:"الأرضية الرقمية - فضاء موظفوا المخابر",id:G.id,inv:ae,name:re,loc:ie,school:s}),he=E?ts(O,Y):"",at=v?rs(`DZ-${ae}`,X,K):"";return`
      <div class="sticker-cell">
        <div class="sticker-card ${k}">
          <!-- Top Security Accent Strip -->
          <div class="accent-top-bar"></div>

          <!-- Official School Lab Header -->
          ${g||b?`
            <div class="sticker-header">
              ${g?`
                <div class="header-republic">الجمهورية الجزائرية الديمقراطية الشعبية</div>
                <div class="header-ministry">وزارة التربية الوطنية ${m?`· مديرية التربية لولاية ${m}`:""}</div>
              `:""}
              ${b?`
                <div class="header-school">
                  <span>${ne}</span>
                  <span class="header-sep">|</span>
                  <span class="header-lab">${h}</span>
                </div>
              `:""}
            </div>
          `:""}

          <!-- Badge: Inventory Number Bar -->
          <div class="inventory-bar">
            <div class="inventory-title">ملصق جرد وتعريف العتاد</div>
            <div class="inventory-badge">
              <span class="inv-lbl">رقم الجرد العام:</span>
              <span class="inv-val">${ae}</span>
            </div>
          </div>

          <!-- Middle Body: Details & QR Code -->
          <div class="sticker-body">
            <!-- Details Column -->
            <div class="details-col">
              <div class="item-name" title="${re}">${re}</div>
              
              <div class="meta-rows">
                <div class="meta-row">
                  <span class="meta-lbl">التصنيف:</span>
                  <span class="meta-val meta-cat">${te}</span>
                </div>

                ${c?`
                  <div class="meta-row meta-loc-row">
                    <span class="meta-lbl">مكان الحفظ:</span>
                    <span class="meta-val meta-loc">${ie}</span>
                  </div>
                `:""}

                ${N&&se!=="---"?`
                  <div class="meta-row">
                    <span class="meta-lbl">تاريخ القيد:</span>
                    <span class="meta-val">${se}</span>
                  </div>
                `:""}

                ${xe!=="---"&&k!=="mini_24"?`
                  <div class="meta-row">
                    <span class="meta-lbl">المصدر:</span>
                    <span class="meta-val truncate-text">${xe}</span>
                  </div>
                `:""}
              </div>

              ${u?`
                <div class="status-badge" style="background-color: ${L}; border-color: ${ve}; color: ${_};">
                  ${fe?"✓ ":ye?"⚠️ ":"✕ "}${J}
                </div>
              `:""}
            </div>

            <!-- QR Verification Column -->
            ${E?`
              <div class="qr-col">
                <div class="qr-box">
                  ${he}
                </div>
                <div class="qr-hint">امسح للجرد</div>
              </div>
            `:""}
          </div>

          <!-- Barcode Strip -->
          ${v?`
            <div class="barcode-zone">
              ${at}
              <div class="barcode-text">*DZ-LAB-${ae}*</div>
            </div>
          `:""}

          <!-- Legal Asset Protection Footer -->
          ${f?`
            <div class="sticker-footer">
              <span class="warning-icon">⚠️</span>
              <span>ملك الدولة والمؤسسة التعليمية — يمنع إتلاف أو نزع هذا الملصق</span>
            </div>
          `:""}
        </div>
      </div>
    `}).join("");return`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>ملصقات جرد وتعريف العتاد المخبري — ${ne}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Amiri:wght@400;700&display=swap');

    @page {
      size: A4 portrait !important;
      margin: ${le};
    }

    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
      font-family: 'Cairo', 'Amiri', Tahoma, Arial, sans-serif;
      direction: rtl;
      font-size: ${oe};
      line-height: 1.25;
      ${A?"filter: grayscale(100%);":""}
      ${j?"filter: grayscale(100%) contrast(150%);":""}
    }

    /* Screen toolbar wrapper for interactive preview & test */
    @media screen {
      body {
        background-color: #f1f5f9 !important;
        padding: 20px 10px !important;
        min-height: 100vh;
      }
      .screen-container {
        max-width: 210mm;
        margin: 0 auto;
        background: #ffffff;
        box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        border: 1px solid #cbd5e1;
        padding: ${le};
        border-radius: 6px;
      }
      .screen-toolbar {
        max-width: 210mm;
        margin: 0 auto 15px auto;
        background: #1e293b;
        color: #ffffff;
        padding: 10px 18px;
        border-radius: 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
      .screen-toolbar strong {
        font-size: 13px;
        color: #f8fafc;
      }
      .screen-toolbar .badge {
        background: #3b82f6;
        padding: 3px 10px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: bold;
      }
      .screen-toolbar button {
        background: #10b981;
        color: white;
        border: none;
        padding: 7px 16px;
        border-radius: 8px;
        font-weight: 800;
        cursor: pointer;
        font-family: 'Cairo', sans-serif;
        font-size: 12px;
      }
      .screen-toolbar button:hover {
        background: #059669;
      }
    }

    @media print {
      .no-print, .screen-toolbar {
        display: none !important;
      }
      .screen-container {
        padding: 0 !important;
        box-shadow: none !important;
        border: none !important;
      }
    }

    /* Stickers Layout Grid */
    .stickers-grid {
      display: grid;
      grid-template-columns: repeat(${Q}, 1fr);
      gap: 3.5mm;
      width: 100%;
      box-sizing: border-box;
    }

    .sticker-cell {
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
      ${z?"border: 1px dashed #94a3b8; padding: 1.5mm;":""}
      border-radius: 6px;
      background: #ffffff;
    }

    /* Sticker Card Surface */
    .sticker-card {
      background: #ffffff;
      border: 1.8px solid ${j?"#000000":"#1e3a8a"};
      border-radius: 6px;
      padding: 2.5mm 3.5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: ${ue};
      position: relative;
      box-sizing: border-box;
      overflow: hidden;
    }

    /* Top National/Official Color Strip */
    .accent-top-bar {
      position: absolute;
      top: 0;
      right: 0;
      left: 0;
      height: 3px;
      background: ${j?"#000000":"linear-gradient(90deg, #15803d 0%, #ffffff 50%, #dc2626 100%)"};
    }

    /* Header */
    .sticker-header {
      text-align: center;
      border-bottom: 1px solid ${j?"#000000":"#e2e8f0"};
      padding-bottom: 1.5mm;
      margin-bottom: 1.5mm;
      line-height: 1.2;
    }
    .header-republic {
      font-size: 6pt;
      font-weight: 800;
      color: #334155;
    }
    .header-ministry {
      font-size: 5.8pt;
      font-weight: 700;
      color: #475569;
    }
    .header-school {
      font-size: 6.5pt;
      font-weight: 900;
      color: ${j?"#000000":"#1e3a8a"};
      margin-top: 0.5mm;
    }
    .header-sep {
      color: #94a3b8;
      margin: 0 3px;
    }
    .header-lab {
      color: ${j?"#000000":"#047857"};
    }

    /* Inventory Bar */
    .inventory-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: ${j?"#f1f5f9":"#f8fafc"};
      border: 1px solid ${j?"#000000":"#cbd5e1"};
      border-radius: 4px;
      padding: 1.2mm 2.5mm;
      margin-bottom: 1.8mm;
    }
    .inventory-title {
      font-size: 6.8pt;
      font-weight: 800;
      color: #475569;
    }
    .inventory-badge {
      display: flex;
      align-items: center;
      gap: 3px;
      background: ${j?"#000000":"#1e3a8a"};
      color: #ffffff;
      padding: 1px 6px;
      border-radius: 3px;
    }
    .inv-lbl {
      font-size: 6.5pt;
      font-weight: 700;
    }
    .inv-val {
      font-size: ${V};
      font-weight: 900;
      font-family: 'Cairo', sans-serif;
      letter-spacing: 0.5px;
    }

    /* Body */
    .sticker-body {
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      gap: 2.5mm;
      flex: 1;
    }

    .details-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
    }

    .item-name {
      font-size: ${ee};
      font-weight: 900;
      color: ${j?"#000000":"#0f172a"};
      line-height: 1.2;
      margin-bottom: 1mm;
      word-break: break-word;
    }

    .meta-rows {
      display: flex;
      flex-direction: column;
      gap: 0.8mm;
    }

    .meta-row {
      display: flex;
      align-items: baseline;
      gap: 4px;
      font-size: ${oe};
    }
    .meta-lbl {
      color: #64748b;
      font-weight: 700;
      white-space: nowrap;
      min-width: 48px;
    }
    .meta-val {
      color: #1e293b;
      font-weight: 800;
    }
    .meta-cat {
      color: ${j?"#000000":"#2563eb"};
    }
    .meta-loc-row {
      background: ${j?"#f8fafc":"#eff6ff"};
      padding: 0.8mm 1.5mm;
      border-radius: 3px;
      border: 1px solid ${j?"#cbd5e1":"#bfdbfe"};
    }
    .meta-loc {
      color: ${j?"#000000":"#1d4ed8"};
      font-weight: 900;
    }

    .status-badge {
      display: inline-block;
      align-self: flex-start;
      font-size: 6.2pt;
      font-weight: 800;
      padding: 0.8mm 2mm;
      border-radius: 3px;
      border: 1px solid;
      margin-top: 1.2mm;
    }

    /* QR Column */
    .qr-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .qr-box {
      background: #ffffff;
      padding: 1.5mm;
      border: 1px solid ${j?"#000000":"#cbd5e1"};
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .qr-hint {
      font-size: 5.5pt;
      color: #64748b;
      font-weight: 800;
      margin-top: 0.8mm;
      text-align: center;
    }

    /* Barcode Zone */
    .barcode-zone {
      margin-top: 1.5mm;
      padding-top: 1mm;
      border-top: 1px dashed ${j?"#000000":"#e2e8f0"};
      text-align: center;
    }
    .barcode-text {
      font-family: 'Courier New', Courier, monospace;
      font-size: 6pt;
      font-weight: bold;
      color: #334155;
      letter-spacing: 1px;
      margin-top: 0.5mm;
    }

    /* Footer Warning */
    .sticker-footer {
      border-top: 1px solid ${j?"#000000":"#e2e8f0"};
      padding-top: 0.8mm;
      margin-top: 1mm;
      font-size: 5.5pt;
      font-weight: 800;
      color: ${j?"#000000":"#b91c1c"};
      text-align: center;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 3px;
    }
    .warning-icon {
      font-size: 6pt;
    }
  </style>
</head>
<body>
  <div class="screen-toolbar no-print">
    <div>
      <strong>ملصقات جرد وتعريف العتاد المخبري</strong>
      <span class="badge">${$.length} ملصق جاهز للطباعة</span>
    </div>
    <div style="display: flex; gap: 8px; align-items: center;">
      <span style="font-size: 11px; color: #94a3b8;">${ne}</span>
      <button onclick="window.print()">🖨️ طباعة الملصقات الآن</button>
    </div>
  </div>

  <div class="screen-container">
    <div class="stickers-grid">
      ${me}
    </div>
  </div>
</body>
</html>`}function ss({isOpen:r,onClose:t,equipment:s=[],selectedItem:d=null,selectedIds:m=[],schoolInfo:h}){var ve;const[k,E]=w.useState("standard_8"),[v,g]=w.useState(d?"single":m&&m.length>0?"selected":"all"),[b,c]=w.useState((d==null?void 0:d.id)||((ve=s[0])==null?void 0:ve.id)||""),[N,u]=w.useState(""),[f,z]=w.useState(!0),[M,F]=w.useState(!0),[j,A]=w.useState(!0),[$,D]=w.useState(!0),[ne,Q]=w.useState(!0),[ue,Y]=w.useState(!0),[X,K]=w.useState(!0),[ee,V]=w.useState(!0),[oe,le]=w.useState(!0),[me,G]=w.useState("color"),[Z,re]=w.useState(1),[ae,te]=w.useState(100),ie=w.useMemo(()=>{if(!r)return[];let _=[];if(v==="single"){const O=s.find(he=>he.id===b)||d||s[0];_=O?[O]:[]}else v==="selected"&&m&&m.length>0?(_=s.filter(O=>m.includes(O.id)),_.length===0&&(_=s)):_=s;if(N.trim()){const O=N.toLowerCase().trim();_=_.filter(he=>(he.name||"").toLowerCase().includes(O)||(he.smartNameAr||"").toLowerCase().includes(O)||(he.serialNumber||"").toLowerCase().includes(O)||(he.location||"").toLowerCase().includes(O))}return _.map(O=>({id:O.id,name:O.name,smartNameAr:O.smartNameAr,serialNumber:O.serialNumber,type:O.type,location:O.location,registrationDate:O.registrationDate,foundationalInventory:O.foundationalInventory,source:O.source||O.supplier,supplier:O.supplier||O.source,price:O.price,status:O.status,notes:O.notes}))},[r,s,v,b,d,m,N]),se=(h==null?void 0:h.schoolName)||"",xe=(h==null?void 0:h.commune)||"",be=(h==null?void 0:h.directorate)||"",fe=w.useMemo(()=>r?as({items:ie,schoolName:se,commune:xe,directorate:be,laboratoryName:"مخبر العلوم الفيزيائية و العلوم الطبيعية",preset:k,includeQrCode:ue,includeBarcode:X,includeMinistryHeader:f,includeSchoolName:M,includeLocation:j,includeDate:$,includeStatusBadge:ne,includeWarningNotice:ee,cutGuides:oe,colorMode:me,copiesPerItem:Z}):"",[r,ie,se,xe,be,k,ue,X,f,M,j,$,ne,ee,oe,me,Z]);if(!r)return null;const ye=ie.length*Z,J=Math.ceil(ye/(k==="standard_8"?8:k==="compact_18"?18:k==="mini_24"?24:1))||1,R=async()=>{await Er.printInNewTab(fe,{title:`ملصقات_جرد_العتاد_${h.schoolName}`,autoPrint:!0})},L=async()=>{await Er.printInNewTab(fe,{title:`معاينة_ملصقات_العتاد_${h.schoolName}`,autoPrint:!1})};return e.jsx(Ge,{children:e.jsxs("div",{className:"fixed inset-0 z-[130] flex items-center justify-center p-2 sm:p-4 md:p-6",dir:"rtl",children:[e.jsx(Ee.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:t,className:"absolute inset-0 bg-black/70 backdrop-blur-md"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.96,y:15},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:15},className:"relative bg-surface w-full max-w-[1500px] h-[94vh] rounded-3xl shadow-2xl flex flex-col border border-outline/10 overflow-hidden",children:[e.jsxs("header",{className:"px-6 py-4 bg-surface-container flex flex-wrap items-center justify-between gap-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner",children:e.jsx(Yt,{size:24})}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("h2",{className:"text-lg md:text-xl font-black text-primary",children:"طباعة ملصقات جرد وتعريف العتاد المخبري"}),e.jsx("span",{className:"text-[11px] font-black bg-primary/10 text-primary px-2.5 py-0.5 rounded-full border border-primary/20",children:"نموذج لاصق رسمي فوق الجهاز"})]}),e.jsxs("p",{className:"text-xs text-on-surface/60 font-bold",children:[Mt(h.schoolName,h.commune)," · ",ye," ملصق (",J," صفحة A4 تقريباً)"]})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{onClick:L,className:"bg-surface text-primary border border-outline/20 hover:border-primary/40 px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-sm active:scale-95",title:"فتح في نافذة مستقلة",children:[e.jsx(ya,{size:15}),e.jsx("span",{className:"hidden sm:inline",children:"نافذة جديدة"})]}),e.jsxs("button",{onClick:R,className:"bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20 active:scale-95",children:[e.jsx(Tt,{size:16}),e.jsx("span",{children:"طباعة الملصقات الآن"})]}),e.jsx("button",{onClick:t,className:"p-2.5 text-on-surface/50 hover:text-error hover:bg-surface-container-high rounded-xl transition-colors",title:"إغلاق",children:e.jsx(bt,{size:20})})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col lg:flex-row overflow-hidden bg-surface-container-low/30",children:[e.jsxs("aside",{className:"w-full lg:w-96 bg-surface border-b lg:border-b-0 lg:border-l border-outline/10 p-5 overflow-y-auto custom-scrollbar flex flex-col gap-6 text-xs",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(gr,{size:14}),e.jsx("span",{children:"حجم ونموذج الملصق (Sticker Preset)"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsxs("button",{onClick:()=>E("standard_8"),className:`p-3 rounded-2xl border text-start transition-all ${k==="standard_8"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"قياسي (8 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"92×65 مم · للأجهزة الكبيرة"})]}),e.jsxs("button",{onClick:()=>E("compact_18"),className:`p-3 rounded-2xl border text-start transition-all ${k==="compact_18"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"مدمج (18 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"63×44 مم · للأدوات والزجاجيات"})]}),e.jsxs("button",{onClick:()=>E("mini_24"),className:`p-3 rounded-2xl border text-start transition-all ${k==="mini_24"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"مصغر (24 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"48×32 مم · للأنابيب الدقيقة"})]}),e.jsxs("button",{onClick:()=>E("single"),className:`p-3 rounded-2xl border text-start transition-all ${k==="single"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"ملصق مفرد (Single)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"بطاقة تعريف فردية فائقة"})]})]})]}),e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(va,{size:14}),e.jsx("span",{children:"نطاق الأجهزة المراد طباعتها"})]}),e.jsxs("div",{className:"flex bg-surface-container p-1 rounded-2xl border border-outline/10",children:[e.jsxs("button",{onClick:()=>g("all"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${v==="all"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:["الكل (",s.length,")"]}),m&&m.length>0&&e.jsxs("button",{onClick:()=>g("selected"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${v==="selected"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:["المحددة (",m.length,")"]}),e.jsx("button",{onClick:()=>g("single"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${v==="single"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:"جهاز واحد"})]}),v==="single"&&e.jsxs("div",{className:"pt-2 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/60",children:"اختر الجهاز المطلوب:"}),e.jsx("select",{value:b,onChange:_=>c(_.target.value),className:"w-full bg-surface-container border border-outline/20 rounded-xl px-3 py-2 text-xs font-bold text-primary focus:ring-1 focus:ring-primary",children:s.map(_=>e.jsxs("option",{value:_.id,children:[_.serialNumber?`[${_.serialNumber}] `:"",_.name||_.smartNameAr]},_.id))})]})]}),e.jsxs("div",{className:"relative",children:[e.jsx(Pr,{size:14,className:"absolute start-3 top-1/2 -translate-y-1/2 text-on-surface/40"}),e.jsx("input",{type:"text",placeholder:"تصفية بالاسم أو رقم الجرد...",value:N,onChange:_=>u(_.target.value),className:"w-full bg-surface-container border border-outline/10 rounded-xl ps-9 pe-3 py-2 text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary"}),N&&e.jsx("button",{onClick:()=>u(""),className:"absolute end-2.5 top-1/2 -translate-y-1/2 text-on-surface/40 hover:text-primary p-0.5",children:e.jsx(bt,{size:12})})]}),e.jsxs("div",{className:"space-y-2 border-t border-outline/10 pt-4",children:[e.jsx("label",{className:"text-xs font-black text-primary",children:"خيارات وعناصر الملصق"}),e.jsx("div",{className:"space-y-1.5",children:[{label:"الترويسة الرسمية (الجمهورية والوزارة)",state:f,setter:z},{label:"اسم المؤسسة والبلدية والمخبر",state:M,setter:F},{label:"مكان الحفظ بالمخبر (الخزانة / الرف)",state:j,setter:A},{label:"تاريخ القيد والتكفل بالجرد",state:$,setter:D},{label:"شارة الحالة التشغيلية (سليم / صيانة)",state:ne,setter:Q},{label:"رمز الاستجابة السريعة (QR Code المتجهي)",state:ue,setter:Y},{label:"شريط الباركود التشبيهي (Barcode)",state:X,setter:K},{label:'عبارة التحذير: "ملك المؤسسة — لا ينزع"',state:ee,setter:V},{label:"خطوط القص والمحاذاة بالمقص (Cut Guides ✂)",state:oe,setter:le}].map((_,O)=>e.jsxs("label",{className:"flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-container cursor-pointer select-none",children:[e.jsx("input",{type:"checkbox",checked:_.state,onChange:he=>_.setter(he.target.checked),className:"w-4 h-4 rounded text-primary focus:ring-primary border-outline/30"}),e.jsx("span",{className:"font-bold text-on-surface/80",children:_.label})]},O))})]}),e.jsxs("div",{className:"space-y-3 border-t border-outline/10 pt-4",children:[e.jsxs("div",{children:[e.jsx("label",{className:"text-xs font-black text-primary block mb-1.5",children:"نمط الألوان والطباعة"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1 bg-surface-container p-1 rounded-xl",children:[e.jsx("button",{onClick:()=>G("color"),className:`py-1.5 rounded-lg text-xs font-bold ${me==="color"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,children:"ألوان رسمية"}),e.jsx("button",{onClick:()=>G("bw"),className:`py-1.5 rounded-lg text-xs font-bold ${me==="bw"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,title:"عالي التباين للطابعات الحرارية والليزر",children:"أبيض وأسود"}),e.jsx("button",{onClick:()=>G("grayscale"),className:`py-1.5 rounded-lg text-xs font-bold ${me==="grayscale"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,children:"تدرج رمادي"})]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-2 pt-1",children:[e.jsx("span",{className:"font-bold text-on-surface/70",children:"عدد النسخ لكل ملصق:"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{onClick:()=>re(_=>Math.max(1,_-1)),className:"w-7 h-7 bg-surface-container rounded-lg border border-outline/20 font-black flex items-center justify-center hover:bg-surface-container-high",children:"-"}),e.jsx("span",{className:"font-black text-primary w-6 text-center",children:Z}),e.jsx("button",{onClick:()=>re(_=>Math.min(20,_+1)),className:"w-7 h-7 bg-surface-container rounded-lg border border-outline/20 font-black flex items-center justify-center hover:bg-surface-container-high",children:"+"})]})]})]}),e.jsxs("div",{className:"p-3 bg-primary/5 rounded-2xl border border-primary/10 text-primary text-[11px] leading-relaxed",children:[e.jsx("strong",{className:"block mb-1",children:"💡 توجيهات الاستعمال المخبري:"}),"هذه الملصقات صممت لتلصق مباشرة فوق الجهاز أو المعدة المخبرية بعد قصها بالمقص أو عبر ورق الملصقات اللاصقة (A4 Sticker Sheets). يحتوي كل ملصق على رقم الجرد العام ورمز QR محلي فوري."]})]}),e.jsxs("main",{className:"flex-1 flex flex-col overflow-hidden relative",children:[e.jsxs("div",{className:"px-6 py-2.5 bg-surface border-b border-outline/10 flex items-center justify-between text-xs",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"font-bold text-on-surface/60",children:"معاينة مباشرة للصفحة:"}),e.jsxs("span",{className:"bg-surface-container px-2 py-0.5 rounded text-[11px] font-mono font-bold text-primary",children:["A4 Portrait · ",ie.length," صنف · ",ye," ملصق إجمالي"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface-container-low px-2 py-1 rounded-xl border border-outline/10",children:[e.jsx("button",{onClick:()=>te(_=>Math.max(50,_-15)),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"تصغير",children:e.jsx(Na,{size:15})}),e.jsxs("span",{className:"px-2 font-mono font-bold text-primary text-xs",children:[ae,"%"]}),e.jsx("button",{onClick:()=>te(_=>Math.min(160,_+15)),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"تكبير",children:e.jsx(wa,{size:15})}),e.jsx("button",{onClick:()=>te(100),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"إعادة ضبط",children:e.jsx(ja,{size:13})})]})]}),e.jsx("div",{className:"flex-1 overflow-auto p-4 md:p-8 flex items-start justify-center bg-slate-100 dark:bg-zinc-900 custom-scrollbar",children:e.jsx("div",{style:{transform:`scale(${ae/100})`,transformOrigin:"top center",transition:"transform 0.15s ease-out"},className:"shadow-2xl rounded-sm bg-white overflow-hidden",children:e.jsx("iframe",{title:"معاينة ملصقات الجرد",srcDoc:fe,className:"w-[210mm] min-h-[297mm] border-0 bg-white",sandbox:"allow-same-origin allow-scripts"})})})]})]})]})]})})}function ns(r,t,s){if(r)return r;if(!t&&!s)return;const d=Gr.find(m=>t&&m.titleAr===t.trim()||s&&m.headerDocLabel===s.trim());return d==null?void 0:d.status}function Yr(r,t){let s=0,d=0,m=0,h=0,k=0,E=0,v=0,g=0,b=0,c=0,N=0,u=0,f=0;const z=new Set;for(const A of r){const $=Math.max(0,Number(A.totalQuantity)||0),D=Math.max(0,Number(A.brokenQuantity)||0),ne=A.availableQuantity!==void 0&&A.availableQuantity!==null?Math.max(0,Number(A.availableQuantity)||0):Math.max(0,$-D);s+=$,d+=ne,m+=D,h+=D>0?D:Math.max(0,$-ne)||$;const Q=String(A.exitDate||"").trim(),ue=!!(Q&&Q!=="-"&&Q!=="---");ue&&(E+=1),(ue||A.status==="written_off"||A.status==="missing")&&(k+=1);const X=String(A.serialNumber||"").trim();X&&X!=="-"&&X!=="---"&&(v+=1),(A.lastCalibration&&A.lastCalibration.trim()&&A.lastCalibration.trim()!=="-"||A.nextCalibration&&A.nextCalibration.trim()&&A.nextCalibration.trim()!=="-")&&(g+=1);const K=String(A.location||"").trim();K&&K!=="-"&&K!=="---"&&z.add(K);const ee=Se(A);xa(ee)?b+=1:ee==="glassware"?c+=1:N+=1;const V=rt(A.price);V>=0&&(u+=V*($>0?$:1),f+=1)}const M=s>0?Math.round(d/s*100):100,F=[];b>0&&F.push(`${b} جهاز`),c>0&&F.push(`${c} زجاجيات`),N>0&&F.push(`${N} أخرى`);const j=F.length>0?F.join(" · "):"—";switch(t){case"broken":return[{label:"بنود مقترحة للإسقاط",valueHtml:q(r.length)},{label:"إجمالي الوحدات المعنية",valueHtml:q(s)},{label:"الوحدات التالفة",valueHtml:q(h)},{label:"تصنيف العتاد التالف",valueHtml:I(j)},{label:`القيمة المقدرة للإسقاط (${f} بند)`,valueHtml:Ye(u)}];case"written_off":return[{label:"بنود مسقطة ومخرجة",valueHtml:q(r.length)},{label:"إجمالي الوحدات المسقطة",valueHtml:q(s)},{label:"موثقة بتاريخ الخروج",valueHtml:`${q(E)} / ${q(r.length)}`},{label:"تصنيف العتاد المسقط",valueHtml:I(j)},{label:`القيمة المالية المسقطة (${f} بند)`,valueHtml:Ye(u)}];case"missing":return[{label:"عدد البنود المفقودة",valueHtml:q(r.length)},{label:"إجمالي الوحدات المفقودة",valueHtml:q(s)},{label:"بنود برقم جرد موثق",valueHtml:`${q(v)} / ${q(r.length)}`},{label:"مواقع الفقد المسجلة",valueHtml:q(z.size)},{label:`القيمة المقدرة للمفقودات (${f} بند)`,valueHtml:Ye(u)}];case"maintenance":return[{label:"بنود قيد الصيانة",valueHtml:q(r.length)},{label:"إجمالي الوحدات",valueHtml:q(s)},{label:"وحدات تحت الإصلاح",valueHtml:q(h)},{label:"بنود بسجل معايرة",valueHtml:`${q(g)} / ${q(r.length)}`},{label:`القيمة المقدرة (${f} بند)`,valueHtml:Ye(u)}];case"needs_inspection":return[{label:"بنود تستلزم الفحص",valueHtml:q(r.length)},{label:"إجمالي الوحدات",valueHtml:q(s)},{label:"بنود موثقة بالمعايرة",valueHtml:`${q(g)} / ${q(r.length)}`},{label:"مواقع / خزائن الفحص",valueHtml:q(z.size)},{label:`القيمة المقدرة (${f} بند)`,valueHtml:Ye(u)}];case"reserved":return[{label:"بنود قيد الاستخدام",valueHtml:q(r.length)},{label:"إجمالي الوحدات المحجوزة",valueHtml:q(s)},{label:"وحدات قيد الاستغلال",valueHtml:q(d>0?d:s)},{label:"مواقع الاستغلال",valueHtml:q(z.size)},{label:`القيمة المقدرة (${f} بند)`,valueHtml:Ye(u)}];case"in_storage":return[{label:"بنود محفوظة بالمخزن",valueHtml:q(r.length)},{label:"إجمالي الوحدات المخزنة",valueHtml:q(s)},{label:"وحدات الاحتياط السليمة",valueHtml:q(d)},{label:"مواقع التخزين",valueHtml:q(z.size)},{label:`قيمة المخزون الاحتياطي (${f} بند)`,valueHtml:Ye(u)}];case"functional":return[{label:"عدد البنود السليمة",valueHtml:q(r.length)},{label:"إجمالي الوحدات",valueHtml:q(s)},{label:"الوحدات السليمة والصالحة",valueHtml:q(d)},{label:"نسبة الصلاحية التشغيلية",valueHtml:`${M}%`},{label:`القيمة المقدرة (${f} بند)`,valueHtml:Ye(u)}];default:return[{label:"عدد البنود المسجلة",valueHtml:q(r.length)},{label:"إجمالي الوحدات",valueHtml:q(s)},{label:"المتوفرة والصالحة",valueHtml:q(d)},{label:"التالفة / المسقطة",valueHtml:`${q(m)} (${q(k)} خروج)`},{label:"نسبة الجاهزية",valueHtml:`${M}%`},{label:`القيمة المقدرة (${f} بند)`,valueHtml:Ye(u)}]}}const Kr=[{patterns:[/مجهر\s*(رقمي|إلكتروني|كاميرا)/i,/microscope\s*(num[ée]rique|[ée]lectronique)/i],fr:"MICROSCOPE NUMÉRIQUE À CAMÉRA INTÉGRÉE",ar:"مجهر رقمي مزود بكاميرا مدمجة"},{patterns:[/مجهر\s*(ضوئي|ثنائي|أحادي|بيولوجي|مخبري)?/i,/ميكروسكوب/i,/\bmicroscope\b/i],fr:"MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE",ar:"مجهر ضوئي ثنائي العينية"},{patterns:[/مكبرة\s*(ثنائية|زوجية|العين)?/i,/عدسة\s*مكبرة/i,/\bloupe\b/i],fr:"LOUPE BINOCULAIRE STÉRÉOSCOPIQUE",ar:"مكبرة ثنائية العينية مجسمة"},{patterns:[/شرائح\s*(مجهرية|زجاجية|جاهزة)/i,/لصاقات/i,/lames?\s*(pr[ée]par[ée]es|porte-objet)/i],fr:"COFFRET DE LAMES PRÉPARÉES POUR MICROSCOPIE",ar:"علبة شرائح مجهرية محضرة"},{patterns:[/راسم\s*(الاهتزاز|الذبذبات|المهبطي)/i,/أوسيلوسكوب/i,/\boscilloscope\b/i],fr:"OSCILLOSCOPE BI-COURBE DE LABORATOIRE",ar:"راسم الاهتزاز المهبطي ثنائي المسار"},{patterns:[/مولد\s*(التوترات|الترددات|الإشارات)?\s*(المنخفضة)?/i,/\bgbf\b/i,/g[ée]n[ée]rateur\s*basses?\s*fr[ée]quences?/i],fr:"GÉNÉRATEUR DE BASSES FRÉQUENCES (GBF)",ar:"مولد التوترات المنخفضة التردد"},{patterns:[/منبع\s*تغذية/i,/مولد\s*(تيار|كهربائي)?\s*(مستمر|متناوب|مقنن|متغير)?/i,/alimentation\s*(stabilis[ée]e|continue)/i],fr:"ALIMENTATION ÉLECTRIQUE STABILISÉE (CC / CA)",ar:"منبع تغذية كهربائية مقنن ومستقر"},{patterns:[/مولد/i,/g[ée]n[ée]rateur/i],fr:"GÉNÉRATEUR ÉLECTRIQUE DIDACTIQUE",ar:"مولد كهربائي تعليمي"},{patterns:[/متعدد\s*القياسات/i,/ملتيمتر/i,/\bmultim[èe]tre\b/i],fr:"MULTIMÈTRE NUMÉRIQUE DE PRÉCISION",ar:"جهاز متعدد القياسات الرقمي"},{patterns:[/أمبير\s*متر/i,/امبيرمتر/i,/\bamp[èe]rem[èe]tre\b/i],fr:"AMPÈREMÈTRE DE LABORATOIRE",ar:"جهاز قياس شدة التيار (أمبيرمتر)"},{patterns:[/فولط\s*متر/i,/فولتمتر/i,/\bvoltm[èe]tre\b/i],fr:"VOLTMÈTRE DE LABORATOIRE",ar:"جهاز قياس التوتر الكهربائي (فولطمتر)"},{patterns:[/أوم\s*متر/i,/\bohmm[èe]tre\b/i],fr:"OHMMÈTRE DE PRÉCISION",ar:"جهاز قياس المقاومة الكهربائية (أوممتر)"},{patterns:[/غلفانومتر/i,/جلفانومتر/i,/\bgalvanom[èe]tre\b/i],fr:"GALVANOMÈTRE SENSIBLE DE DÉMONSTRATION",ar:"مقياس غلفاني حساس للإيضاح"},{patterns:[/واطمتر/i,/\bwattm[èe]tre\b/i],fr:"WATTMÈTRE ÉLECTRODYNAMIQUE",ar:"جهاز قياس الاستطاعة الكهربائية"},{patterns:[/محول\s*(كهربائي|قابل\s*للتفكيك)?/i,/\btransformateur\b/i],fr:"TRANSFORMATEUR ÉLECTRIQUE DÉMONTABLE",ar:"محول كهربائي قابل للتفكيك"},{patterns:[/معدلة/i,/ريوسطا/i,/\brh[ée]ostat\b/i],fr:"RHÉOSTAT À CURSEUR DE LABORATOIRE",ar:"معدلة كهربائية منزلقة"},{patterns:[/علبة\s*(المقاومات|مقاومات)/i,/مقاومة\s*(عيارية|كهربائية)?/i,/bo[îi]te\s*de\s*r[ée]sistances/i],fr:"BOÎTE DE RÉSISTANCES ÉTALONS",ar:"علبة المقاومات العيارية"},{patterns:[/علبة\s*(المكثفات|مكثفات)/i,/مكثف(ة)?/i,/\bcondensateur\b/i],fr:"BOÎTE DE CAPACITÉS / CONDENSATEUR DE LABORATOIRE",ar:"علبة المكثفات الكهربائية"},{patterns:[/وشيعة/i,/وشائع/i,/\bbobine\b/i],fr:"BOBINE D’INDUCTION ÉLECTROMAGNÉTIQUE",ar:"وشيعة تحريض كهرومغناطيسي"},{patterns:[/قاطعة/i,/مبدلة/i,/\binterrupteur\b/i,/\bcommutateur\b/i],fr:"INTERRUPTEUR / COMMUTATEUR SUR SOCLE",ar:"قاطعة أو مبدلة كهربائية على قاعدة"},{patterns:[/أسلاك\s*(التوصيل|توصيل)/i,/fils?\s*de\s*connexion/i],fr:"JEU DE FILS DE CONNEXION À FICHES BANANES",ar:"مجموعة أسلاك التوصيل المخبرية"},{patterns:[/حامل\s*مصباح/i,/مصباح\s*(كهربائي|توهج)?/i,/\blampe\b/i],fr:"LAMPE SUR SUPPORT AVEC DOUILLE DE SÉCURITÉ",ar:"مصباح كهربائي مع حامل وغمد أمان"},{patterns:[/لوحة\s*(التجارب|التركيب|إلكترونية)/i,/breadboard/i,/plaque\s*d'essais/i],fr:"PLAQUE D’ESSAIS POUR MONTAGES ÉLECTRONIQUES",ar:"لوحة تجارب للتركيبات الإلكترونية"},{patterns:[/مغناطيس/i,/\baimant\b/i],fr:"AIMANT DROIT ET EN FER À CHEVAL",ar:"مغناطيس مستقيم وعلى شكل حدوة فرس"},{patterns:[/إبرة\s*ممغنطة/i,/بوصلة/i,/aiguille\s*aimant[ée]e/i,/\bboussole\b/i],fr:"AIGUILLE AIMANTÉE SUR PIVOT / BOUSSOLE",ar:"إبرة ممغنطة على محور وبوصلة"},{patterns:[/ph[\s-]*متر/i,/قياس\s*(الـ\s*)?ph/i,/حموضة/i,/\bph[\s-]*m[èe]tre\b/i],fr:"PH-MÈTRE NUMÉRIQUE AVEC ÉLECTRODE COMBINÉE",ar:"مقياس درجة الحموضة الرقمي"},{patterns:[/الناقلية/i,/كونداكتيمتر/i,/\bconductim[èe]tre\b/i],fr:"CONDUCTIMÈTRE NUMÉRIQUE DE LABORATOIRE",ar:"جهاز قياس الناقلية الكهربائية الرقمي"},{patterns:[/أكسيمتر/i,/الأكسجين\s*المذاب/i,/\boxym[èe]tre\b/i],fr:"OXYMÈTRE NUMÉRIQUE PORTATIF",ar:"جهاز قياس نسبة الأكسجين المذاب"},{patterns:[/مقياس\s*الطيف/i,/سبكترو/i,/\bspectrophotom[èe]tre\b/i],fr:"SPECTROPHOTOMÈTRE UV-VISIBLE DE LABORATOIRE",ar:"مطياف الامتصاص الضوئي المخبري"},{patterns:[/ميزان\s*(إلكتروني|رقمي|حساس|دقيق)/i,/balance\s*([ée]lectronique|de\s*pr[ée]cision|analytique)/i],fr:"BALANCE ÉLECTRONIQUE DE PRÉCISION",ar:"ميزان إلكتروني دقيق"},{patterns:[/ميزان\s*روبرفال/i,/ذو\s*كفتين/i,/balance\s*de\s*roberval/i],fr:"BALANCE DE ROBERVAL À DEUX PLATEAUX",ar:"ميزان ذو كفتين (روبرفال)"},{patterns:[/ميزان/i,/\bbalance\b/i],fr:"BALANCE DE LABORATOIRE",ar:"ميزان مخبري"},{patterns:[/علبة\s*(الأثقال|أثقال|عيارات)/i,/masses?\s*marqu[ée]es?/i],fr:"BOÎTE DE MASSES MARQUÉES ÉTALONS",ar:"علبة الكتل العيارية"},{patterns:[/ربيعة/i,/دينامومتر/i,/\bdynamom[èe]tre\b/i],fr:"DYNAMOMÈTRE TUBULAIRE DE PRÉCISION",ar:"ربيعة قياس القوة (دينامومتر)"},{patterns:[/قدم\s*قنوية/i,/ميكرومتر/i,/pied\s*[àa]\s*coulisse/i,/\bmicrom[èe]tre\b/i],fr:"PIED À COULISSE / MICROMÈTRE DE PRÉCISION",ar:"قدم قنوية للقياس الدقيق"},{patterns:[/ميقاتية/i,/ساعة\s*(توقيت|إيقاف)/i,/كرينومتر/i,/\bchronom[èe]tre\b/i],fr:"CHRONOMÈTRE ÉLECTRONIQUE DE LABORATOIRE",ar:"ميقاتية إلكترونية مخبرية"},{patterns:[/محرار/i,/ميزان\s*حرارة/i,/ترمومتر/i,/\bthermom[èe]tre\b/i],fr:"THERMOMÈTRE DE LABORATOIRE DE PRÉCISION",ar:"محرار مخبري دقيق"},{patterns:[/بارومتر/i,/ضغط\s*جوي/i,/\bbarom[èe]tre\b/i],fr:"BAROMÈTRE ANÉROÏDE DE LABORATOIRE",ar:"مقياس الضغط الجوي (بارومتر)"},{patterns:[/هيغرومتر/i,/مقياس\s*الرطوبة/i,/\bhygrom[èe]tre\b/i],fr:"HYGROMÈTRE DE LABORATOIRE",ar:"جهاز قياس الرطوبة النسبية"},{patterns:[/لوكسمتر/i,/شدة\s*الإضاءة/i,/\bluxm[èe]tre\b/i],fr:"LUXMÈTRE NUMÉRIQUE DE LABORATOIRE",ar:"جهاز قياس شدة الإضاءة الرقمي"},{patterns:[/سونومتر/i,/شدة\s*الصوت/i,/\bsonom[èe]tre\b/i],fr:"SONOMÈTRE NUMÉRIQUE DE PRÉCISION",ar:"جهاز قياس شدة الصوت الرقمي"},{patterns:[/حمام\s*مائي/i,/bain[\s-]*marie/i],fr:"BAIN-MARIE THERMOSTATÉ DE LABORATOIRE",ar:"حمام مائي حراري منظم"},{patterns:[/فرن\s*(تجفيف|تعقيم|مخبري)?/i,/إيتوف/i,/\b[ée]tuve\b/i,/\bautoclave\b/i],fr:"ÉTUVE DE SÉCHAGE ET DE STÉRILISATION",ar:"فرن التجفيف والتعقيم المخبري"},{patterns:[/طرد\s*مركزي/i,/نابذة/i,/\bcentrifugeuse\b/i],fr:"CENTRIFUGEUSE ÉLECTRIQUE DE LABORATOIRE",ar:"جهاز الطرد المركزي الكهربائي"},{patterns:[/محرك\s*مغناطيسي/i,/خلاط\s*مغناطيسي/i,/مخلاط/i,/agitateur\s*magn[ée]tique/i],fr:"AGITATEUR MAGNÉTIQUE CHAUFFANT",ar:"خلاط ومحرّك مغناطيسي مسخّن"},{patterns:[/صفيحة\s*(تسخين|مسخنة)/i,/plaque\s*chauffante/i],fr:"PLAQUE CHAUFFANTE DE LABORATOIRE",ar:"صفيحة تسخين مخبرية"},{patterns:[/موقد\s*(بنزن|غاز)/i,/bec\s*bunsen/i],fr:"BEC BUNSEN À GAZ DE LABORATOIRE",ar:"موقد بنزن غازي للمخبر"},{patterns:[/مسعر/i,/\bcalorim[èe]tre\b/i],fr:"CALORIMÈTRE DIDACTIQUE COMPLET",ar:"مسعر حراري مخبري متكامل"},{patterns:[/مقطر\s*(الماء|ماء)?/i,/جهاز\s*تقطير\s*الماء/i,/\bdistillateur\b/i],fr:"DISTILLATEUR D’EAU DE LABORATOIRE",ar:"جهاز تقطير الماء المخبري"},{patterns:[/مضخة\s*(تفريغ|تخلية|فراغ)/i,/pompe\s*[àa]\s*vide/i],fr:"POMPE À VIDE DE LABORATOIRE",ar:"مضخة تخلية وتفريغ الهواء"},{patterns:[/ناقوس\s*(مفرغ|زجاجي)/i,/جرس\s*زجاجي/i,/cloche\s*[àa]\s*vide/i],fr:"CLOCHE À VIDE EN VERRE SUR PLATINE",ar:"ناقوس زجاجي للتفريغ على صفيحة"},{patterns:[/بنك\s*بصري/i,/سكة\s*بصرية/i,/منضدة\s*بصرية/i,/banc\s*d['’]optique/i],fr:"BANC D’OPTIQUE COMPLET AVEC ACCESSOIRES",ar:"منضدة بصرية متكاملة مع الملحقات"},{patterns:[/حوض\s*(الأمواج|الموجات)/i,/cuve\s*[àa]\s*ondes/i],fr:"CUVE À ONDES POUR OPTIQUE ET MÉCANIQUE",ar:"حوض الأمواج البصري والميكانيكي"},{patterns:[/منضدة\s*(هوائية|وسادة\s*هوائية)/i,/نضد\s*هوائي/i,/banc\s*[àa]\s*coussin\s*d['’]air/i],fr:"BANC À COUSSIN D’AIR POUR MÉCANIQUE",ar:"نضد هوائي لتجارب الميكانيك"},{patterns:[/منبع\s*(ليزر|ضوئي)/i,/\blaser\b/i],fr:"SOURCE LASER DIDACTIQUE DE LABORATOIRE",ar:"منبع ضوئي ليزري تعليمي"},{patterns:[/موشور/i,/\bprisme\b/i],fr:"PRISME EN VERRE OPTIQUE",ar:"موشور من الزجاج البصري"},{patterns:[/عدس(ة|ات)\s*(مقربة|مفرقة|محدبة|مقعرة)?/i,/\blentille\b/i],fr:"JEU DE LENTILLES OPTIQUES SUR SUPPORT",ar:"مجموعة عدسات بصرية على حوامل"},{patterns:[/هيكل\s*عظمي/i,/\bsquelette\b/i],fr:"MODÈLE ANATOMIQUE DE SQUELETTE HUMAIN",ar:"مجسم تشريحي للهيكل العظمي البشري"},{patterns:[/مجسم\s*(القلب|قلب)/i,/mod[èe]le.*c[œo]ur/i],fr:"MODÈLE ANATOMIQUE DÉMONTABLE DU CŒUR",ar:"مجسم تشريحي للقلب قابل للتفكيك"},{patterns:[/مجسم\s*(الدماغ|المخ)/i,/mod[èe]le.*cerveau/i],fr:"MODÈLE ANATOMIQUE DÉMONTABLE DU CERVEAU",ar:"مجسم تشريحي للدماغ قابل للتفكيك"},{patterns:[/مجسم\s*(العين|عين)/i],fr:"MODÈLE ANATOMIQUE DE L’ŒIL HUMAIN",ar:"مجسم تشريحي للعين البشرية"},{patterns:[/مجسم\s*(الأذن|أذن)/i],fr:"MODÈLE ANATOMIQUE DE L’OREILLE HUMAINE",ar:"مجسم تشريحي للأذن البشرية"},{patterns:[/مجسم\s*(الجذع|جذع|جسم)/i,/\btorse\b/i],fr:"TORSE ANATOMIQUE HUMAIN DÉMONTABLE",ar:"مجسم تشريحي لجذع الإنسان قابل للتفكيك"},{patterns:[/مجسم/i,/نموذج\s*تشريحي/i,/لوحة\s*تشريح/i],fr:"MODÈLE ANATOMIQUE DIDACTIQUE DE BIOLOGIE",ar:"مجسم تشريحي تعليمي للعلوم الطبيعية"},{patterns:[/نموذج\s*(جزيئي|ذري|بلوري)/i,/mod[èe]les?\s*mol[ée]culaires?/i],fr:"COFFRET DE MODÈLES MOLÉCULAIRES",ar:"علبة النماذج الجزيئية والذرية"},{patterns:[/عدة\s*التشريح/i,/حافظة\s*التشريح/i,/trousse\s*de\s*dissection/i],fr:"TROUSSE DE DISSECTION EN ACIER INOXYDABLE",ar:"حافظة أدوات التشريح من الفولاذ المقاوم للصدأ"},{patterns:[/حوض\s*التشريح/i,/صينية\s*تشريح/i,/cuvette\s*[àa]\s*dissection/i],fr:"CUVETTE À DISSECTION POUR SCIENCES NATURELLES",ar:"حوض تشريح لعلوم الطبيعة والحياة"},{patterns:[/صخور/i,/معادن/i,/مستحاثات/i,/collection\s*de\s*(roches|min[ée]raux|fossiles)/i],fr:"COLLECTION DIDACTIQUE DE ROCHES ET MINÉRAUX",ar:"مجموعة تعليمية للصخور والمعادن والمستحاثات"},{patterns:[/إكزاو/i,/واجهة\s*قياسات/i,/لاقط/i,/ملتقط/i,/\bexao\b/i,/\bcapteur\b/i],fr:"SYSTÈME ET CAPTEURS D’EXPÉRIMENTATION EXAO",ar:"جهاز ولواقط التجريب المدعم بالحاسوب"},{patterns:[/حاسوب/i,/كمبيوتر/i,/micro[\s-]*ordinateur/i,/\bordinateur\b/i,/\bpc\b/i],fr:"MICRO-ORDINATEUR DE TRAVAIL SCIENTIFIQUE",ar:"حاسوب للعمل المخبري والعلمي"},{patterns:[/جهاز\s*(العرض|إسقاط)/i,/داتا\s*شو/i,/vid[ée]oprojecteur/i],fr:"VIDÉOPROJECTEUR MULTIMÉDIA DE LABORATOIRE",ar:"جهاز العرض المرئي التعليمي"},{patterns:[/طابعة/i,/\bimprimante\b/i],fr:"IMPRIMANTE MULTIFONCTION DE LABORATOIRE",ar:"طابعة متعددة الوظائف للمخبر"},{patterns:[/حامل\s*(الأنابيب|أنابيب)/i,/porte[\s-]*tubes/i],fr:"PORTE-TUBES À ESSAIS DE LABORATOIRE",ar:"حامل أنابيب الاختبار"},{patterns:[/حامل\s*(مخبري|معدني|ثلاثي)/i,/ساق\s*و?ملقط/i,/support\s*universel/i],fr:"SUPPORT UNIVERSEL AVEC NOIX ET PINCE",ar:"حامل مخبري شامل مع ملقط التثبيت"},{patterns:[/خزانة\s*(الأمان|حفظ|مواد)/i,/armoire\s*de\s*s[ée]curit[ée]/i],fr:"ARMOIRE DE SÉCURITÉ POUR PRODUITS CHIMIQUES",ar:"خزانة الأمان لحفظ المواد الكيميائية"},{patterns:[/مطفأة/i,/\bextincteur\b/i],fr:"EXTINCTEUR D’INCENDIE DE LABORATOIRE",ar:"مطفأة حريق مخبرية"},{patterns:[/دوش\s*(الطوارئ|أمان)/i,/غاسل\s*العيون/i,/douche\s*de\s*s[ée]curit[ée]/i],fr:"DOUCHE DE SÉCURITÉ ET RINCÉ-ŒIL D’URGENCE",ar:"مرش الطوارئ وغاسل العيون الوقائي"},{patterns:[/نظارات\s*(واقية|حماية)/i,/lunettes\s*de\s*protection/i],fr:"LUNETTES DE PROTECTION CHIMIQUE",ar:"نظارات واقية للعمل المخبري"},{patterns:[/مئزر/i,/معطف\s*مخبري/i,/\bblouse\b/i],fr:"BLOUSE DE LABORATOIRE EN COTON",ar:"مئزر مخبري قطني للوقاية"}];function Zr(r){const t=r.match(/\b(\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω))\b/i);return t?t[1].replace(/\s+/g," ").toUpperCase():""}function is(r){const t=r.replace(/[\u0600-\u06FF]+/g," ").replace(/\b\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm)\b/gi," ").replace(/[()[\]{}\-_—–/|\\:;,]+/g," ").replace(/\s+/g," ").trim();if(!t)return null;const s=(t.match(/[A-Za-zÀ-ÿ]/g)||[]).length,d=t.split(" ").filter(m=>/[A-Za-zÀ-ÿ]{3,}/.test(m));return s>=5&&d.length>=1&&!d.every(h=>/^(pyrex|borosilicate|class|type|modele|model|iso|din|labo|set)$/i.test(h))?t.toLocaleUpperCase("fr-FR"):null}function wr(r){const t=String(r.designationFr||"").trim();if(t)return t.toLocaleUpperCase("fr-FR");const s=String(r.name||r.smartNameAr||"").trim(),d=`${r.name||""} ${r.smartNameAr||""} ${r.smartDescriptionAr||""} ${r.imageKeyword||""}`.trim(),m=`${s} ${d}`.toLowerCase(),h=Zr(`${s} ${r.name||""}`);let k="",E=0;for(const b of Fr){const c=Hr(b,m);c>E&&(E=c,k=b.designationFr)}if(E>=16&&k){const b=k.toLocaleUpperCase("fr-FR");return h&&!b.includes(h)?`${b} (${h})`:b}for(const b of Kr)if(b.patterns.some(c=>c.test(m))){const c=b.fr.toLocaleUpperCase("fr-FR");return h&&!c.includes(h)?`${c} (${h})`:c}const v=is(s);if(v)return h&&!v.includes(h)?`${v} (${h})`:v;const g=Se(r);return fa(g,h)}function Nr(r){const t=r?typeof r=="string"?r:Se(r):"other";return t==="it_exao"?"عتاد الإعلام الآلي والتجريب المدعم بالحاسوب":ft(t)}const os=[[/(\d)\s*ml\b/gi,"$1 مل"],[/(\d)\s*cl\b/gi,"$1 سل"],[/(\d)\s*dl\b/gi,"$1 دسل"],[/(\d)\s*l\b/gi,"$1 ل"],[/(\d)\s*mm\b/gi,"$1 مم"],[/(\d)\s*cm\b/gi,"$1 سم"],[/(\d)\s*dm\b/gi,"$1 دسم"],[/(\d)\s*km\b/gi,"$1 كم"],[/(\d)\s*m\b/gi,"$1 م"],[/(\d)\s*mg\b/gi,"$1 مغ"],[/(\d)\s*kg\b/gi,"$1 كغ"],[/(\d)\s*g\b/gi,"$1 غ"],[/(\d)\s*kv\b/gi,"$1 كيلو فولط"],[/(\d)\s*mv\b/gi,"$1 ميلي فولط"],[/(\d)\s*v\b/gi,"$1 فولط"],[/(\d)\s*ka\b/gi,"$1 كيلو أمبير"],[/(\d)\s*ma\b/gi,"$1 ميلي أمبير"],[/(\d)\s*a\b/gi,"$1 أمبير"],[/(\d)\s*mhz\b/gi,"$1 ميغاهرتز"],[/(\d)\s*khz\b/gi,"$1 كيلوهرتز"],[/(\d)\s*hz\b/gi,"$1 هرتز"],[/(\d)\s*kw\b/gi,"$1 كيلوواط"],[/(\d)\s*mw\b/gi,"$1 ميلي واط"],[/(\d)\s*w\b/gi,"$1 واط"],[/(\d)\s*(?:ohm|Ω)\b/gi,"$1 أوم"],[/(\d)\s*nm\b/gi,"$1 نانومتر"],[/(\d)\s*(?:µm|um)\b/gi,"$1 ميكرومتر"],[/°\s*c\b/gi,"°م"],[/°\s*f\b/gi,"°ف"]];function fr(r){let t=r;for(const[s,d]of os)t=t.replace(s,d);return t=t.replace(/مقياس\s*pH\b/gi,"مقياس درجة الحموضة").replace(/\bpH[\s-]*متر\b/gi,"مقياس درجة الحموضة").replace(/\bpH\b/gi,"درجة الحموضة").replace(/واجهة\s*ExAO\b/gi,"واجهة التجريب المدعم بالحاسوب").replace(/\bExAO\b/gi,"التجريب المدعم بالحاسوب").replace(/مولد\s+التوترات\s+المنخفضة\s*\(?\s*GBF\s*\)?/gi,"مولد التوترات المنخفضة").replace(/\bGBF\b/gi,"مولد التوترات المنخفضة").replace(/\bCO2\b|CO₂/gi,"ثنائي أكسيد الكربون").replace(/\bO2\b|O₂/gi,"الأكسجين").replace(/\bH2O\b/gi,"الماء").replace(/\bPyrex\b/gi,"بيريكس").replace(/\bBorosilicate\b/gi,"البوروسيليكات").replace(/\bSDS\b/gi,"بطاقة السلامة الكيميائية").replace(/\bPC\b/gi,"حاسوب").replace(/\bUSB\b/gi,"منفذ رقمي").replace(/\bLED\b/gi,"ثنائي ضوئي").replace(/\bLCD\b/gi,"شاشة رقمية").replace(/\b(?:AC\s*\/\s*DC|CC\s*\/\s*CA)\b/gi,"تيار متناوب ومستمر").replace(/\bAC\b/gi,"تيار متناوب").replace(/\bDC\b/gi,"تيار مستمر"),t=t.replace(/\([^)]*[A-Za-zÀ-ÿ][^)]*\)/g,s=>/[\u0600-\u06FF]/.test(s)?s.replace(/[A-Za-zÀ-ÿ]+/g," "):"").replace(/\[[^\]]*[A-Za-zÀ-ÿ][^\]]*\]/g,s=>/[\u0600-\u06FF]/.test(s)?s.replace(/[A-Za-zÀ-ÿ]+/g," "):"").replace(/[A-Za-zÀ-ÿ]+(?:['’\-/][A-Za-zÀ-ÿ]+)*/g," ").replace(/\(\s*\)|\[\s*\]/g," ").replace(/\s*[-–—/|]+\s*$/g,"").replace(/^\s*[-–—/|]+\s*/g,"").replace(/\s{2,}/g," ").trim(),t}function Wr(r){const t=String(r.name||r.smartNameAr||"").trim();if(!t)return"وسيلة تعليمية";const s=Zr(`${t} ${r.name||""}`),d=s?fr(s):"";if(!/[\u0600-\u06FF]/.test(t)){const E=t.toLowerCase();let v="",g=0;for(const c of Fr){const N=Hr(c,E);N>g&&(g=N,v=c.nameAr)}if(g>=16&&v){const c=fr(v);return d&&!c.includes(d)?`${c} (${d})`:c}for(const c of Kr)if(c.patterns.some(N=>N.test(E)))return d?`${c.ar} (${d})`:c.ar;const b=Nr(r);return d?`${b} (${d})`:b}const m=t.split(/(<([A-Za-z][A-Za-z0-9]*)\b[^>]*>[\s\S]*?<\/\2>|<[^>]*>)/g),h=[];for(let E=0;E<m.length;E+=3){const v=m[E];if(v){const b=fr(v);b&&h.push(b)}const g=m[E+1];g&&h.push(g)}return h.join(" ").replace(/\s{2,}/g," ").trim()||Nr(r)}function q(r){return Number.isFinite(r)?r.toLocaleString("en-US"):"0"}function ls(r){return!Number.isFinite(r)||r<=0?"0.00 د.ج":`${r.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} د.ج`}function Ye(r){if(!Number.isFinite(r)||r<=0)return'<span dir="ltr">0.00</span> <span>د.ج</span>';const t=r.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});return`<span dir="ltr">${I(t)}</span> <span>د.ج</span>`}function cs(r){const t=Vr(r);if(!t||t==="-")return"—";const s=t.match(/^(.+?)\s*(د\.ج|دج|DA|DZD)$/i);return s?`<span dir="ltr">${I(s[1].trim())}</span> <span>${I(s[2])}</span>`:`<span dir="ltr">${I(t)}</span>`}function ds(r){return r.replace(/(\d)\s+(ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω)\b/gi,"$1 $2")}function us({items:r,settings:t=Dt,schoolInfo:s={},generatedDate:d=new Date,filterSummary:m,documentTitleAr:h,documentTitleFr:k,documentHeaderLabel:E,targetStatus:v}){const g=t.institution||Dt.institution,b=t.layout||Dt.layout,c=t.appearance||Dt.appearance,N=t.signatures||Dt.signatures,u=c.colorMode==="blackAndWhite",f=c.colorMode==="grayscale",z=!!c.compactRows,M=c.tableStriped!==!1,F=!!c.highContrastBorders||c.borderStyle==="high_contrast"||u,j=c.borderStyle==="double_official",A=g.headerStyle==="minimal",$=(b.fontSizeScale==="small"?.88:b.fontSizeScale==="large"?1.13:1)*((b.customScalePercent||100)/100),D=b.lineHeight==="compact"?"1.28":b.lineHeight==="relaxed"?"1.65":"1.42",ne=b.margins==="compact"?8:b.margins==="spacious"?20:10,Q=Math.max(0,Math.min(25,Number(b.gutterMm)||0)),ue=(b.paperSize||"a4").toUpperCase(),Y=b.orientation==="portrait"?"portrait":"landscape",X=b.fontFamily==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":`'${b.fontFamily||"Cairo"}', 'Cairo', 'Amiri', 'Segoe UI', Tahoma, sans-serif`,K=u?"#000000":f?"#18181b":"#1b2b16",ee=u?"#000000":f?"#27272a":"#243a1d",V=u?"#333333":f?"#52525b":"#4a5c41",oe=u?"#ffffff":f?"#e4e4e7":"#1f3318",le=u||f?"#000000":"#ffffff",me=u||f?"#f4f4f5":"#eef3ea",G=u?"#ffffff":f?"#f8f8f8":"#f7f9f5",Z=F?"#000000":f?"#71717a":"#2d4125",re=F?"#000000":f?"#d4d4d8":"#cfd7ca",ae=s.directorate||g.directorate||"مديرية التربية لولاية",te=s.schoolName||g.school||"المؤسسة التعليمية",ie=s.commune??g.commune??"",se=s.laboratory||g.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",xe=s.academicYear||g.academicYear||da(d,!0),be=Qr(s.jobTitle,N.labManagerTitle),fe=s.logoUrl||g.customLogoUrl||"/ministry-logo.png",ye=d.toLocaleDateString("ar-DZ",{year:"numeric",month:"long",day:"numeric"}),Le=`${d.getDate().toString().padStart(2,"0")}/${(d.getMonth()+1).toString().padStart(2,"0")}/${d.getFullYear()}`;let J=0,R=0;for(const C of r){const Ue=Math.max(0,Number(C.totalQuantity)||0);J+=Ue;const Ke=rt(C.price);Ke>=0&&(R+=Ke*(Ue>0?Ue:1))}const L=ns(v,h,E),ve=Yr(r,L),_=L?`ملخص قائمة ${_e(L)}`:"ملخص الجرد",O=[];N.showLabManager!==!1&&O.push({title:be,subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-lab"}),N.signersCount!==1&&N.showNazir!==!1&&O.push({title:(N.nazirTitle||"الناظر").replace(/ناظر\s*الدروس/g,"الناظر"),subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-nazir"}),N.showEconomist&&O.push({title:(N.economistTitle||"المقتصد / المسير المالي").trim()||"المقتصد / المسير المالي",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-economist"}),N.showTeacher&&O.push({title:N.teacherTitle||"الأستاذ مسؤول المادة",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-teacher"}),N.showInspector&&O.push({title:N.inspectorTitle||"مفتش المادة / التسيير المالي",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-inspector"}),N.signersCount!==1&&N.showPrincipal!==!1&&O.push({title:N.principalTitle||"مدير(ة) المؤسسة",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-principal"});const he=N.showSignatures===!1?[]:O,at=r.map((C,Ue)=>{var W;const Ke=Wr(C),wt=wr(C),st=Nr(C),ot=String(C.registrationDate||C.foundationalInventory||"").trim(),lt=String(C.decennialReview||"").trim(),jt=String(C.source||C.supplier||"").trim(),Pe=Math.max(0,Number(C.totalQuantity)||0),gt=Math.max(0,Number(C.brokenQuantity)||0),yt=C.availableQuantity!==void 0&&C.availableQuantity!==null?Math.max(0,Number(C.availableQuantity)||0):Math.max(0,Pe-gt),vt=rt(C.price),$e=cs(C.price),Be=vt>=0&&Pe>1?Ye(vt*Pe):"",ct=_e(C.status),Et=C.status==="broken"||C.status==="written_off"||C.status==="missing",Ze=C.status==="maintenance"||C.status==="needs_inspection",kt=u?"eq-reg-badge eq-reg-badge-bw":Et?"eq-reg-badge eq-reg-badge-danger":Ze?"eq-reg-badge eq-reg-badge-warn":"eq-reg-badge eq-reg-badge-ok",We=String(C.exitDate||"").trim(),Fe=[];C.lastCalibration&&Fe.push(`آخر معايرة: ${C.lastCalibration}`),C.nextCalibration&&Fe.push(`قادمة: ${C.nextCalibration}`);const Xe=[];return C.notes&&C.notes.trim()&&C.notes.trim()!=="-"&&C.notes.trim()!=="---"&&Xe.push(C.notes.trim()),C.smartDescriptionAr&&C.smartDescriptionAr.trim()&&C.smartDescriptionAr.trim()!==((W=C.notes)==null?void 0:W.trim())&&Xe.push(C.smartDescriptionAr.trim()),`
        <tr>
          <td class="eq-reg-num">${(Ue+1).toString().padStart(2,"0")}</td>
          <td class="eq-reg-serial"><span dir="ltr">${I(C.serialNumber||"—")}</span></td>
          <td class="eq-reg-dates">
            <div class="eq-reg-date-main" dir="ltr">${I(ot||"—")}</div>
            ${lt?`<div class="eq-reg-sub">عشرية: ${I(lt)}</div>`:""}
          </td>
          <td class="eq-reg-name-ar">
            <div class="eq-reg-ar-title">${I(ds(Ke))}</div>
            <div class="eq-reg-sub">${I(st)}</div>
          </td>
          <td class="eq-reg-name-fr" dir="ltr">
            <div class="eq-reg-fr-title">${I(wt)}</div>
          </td>
          <td class="eq-reg-qty">
            <div class="eq-reg-qty-total">${q(Pe)}</div>
            <div class="eq-reg-qty-split">صالح: ${q(yt)} | تالف: ${q(gt)}</div>
          </td>
          <td class="eq-reg-source">${I(jt||"—")}</td>
          <td class="eq-reg-price">
            <div class="eq-reg-price-unit">${$e}</div>
            ${Be?`<div class="eq-reg-sub">الإجمالي: ${Be}</div>`:""}
          </td>
          <td class="eq-reg-location">${I(C.location||"—")}</td>
          <td class="eq-reg-status">
            <span class="${kt}">${I(ct)}</span>
            ${We&&We!=="-"&&We!=="---"?`<div class="eq-reg-exit" dir="ltr">خروج: ${I(We)}</div>`:""}
            ${Fe.length>0?`<div class="eq-reg-sub">${I(Fe.join(" · "))}</div>`:""}
          </td>
          <td class="eq-reg-notes">${I(Xe.join(" — ")||"—")}</td>
        </tr>
      `}).join("");return`
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8" />
  <title>${I(h||"سجل الوسائل التعليمية للمؤسسة")} — ${I(te)}</title>
  <style>
    @page {
      size: ${ue} ${Y};
      margin: ${ne}mm;
    }
    ${Q>0?`
    @page :left {
      margin-right: ${ne+Q}mm;
      margin-left: ${ne}mm;
    }
    @page :right {
      margin-left: ${ne+Q}mm;
      margin-right: ${ne}mm;
    }
    `:""}
    .eq-reg-sheet {
      width: 100%;
      color: ${K};
      font-family: ${X};
      font-size: ${9.2*$}pt;
      line-height: ${D};
      direction: rtl;
      background: #ffffff;
    }
    .eq-reg-header {
      border-bottom: 2px solid ${Z};
      padding-bottom: 7px;
      margin-bottom: 8px;
    }
    .eq-reg-republic {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${12.5*$}pt;
      font-weight: 800;
      color: ${K};
      margin: 0;
      letter-spacing: 0.2px;
    }
    .eq-reg-ministry {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${10.5*$}pt;
      font-weight: 700;
      color: ${V};
      margin: 1px 0 6px;
    }
    .eq-reg-header-grid {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: ${8.8*$}pt;
    }
    .eq-reg-header-right {
      flex: 1.25;
      text-align: right;
      line-height: 1.55;
      font-weight: 700;
    }
    .eq-reg-header-center {
      flex: 0.45;
      text-align: center;
    }
    .eq-reg-logo {
      height: 46px;
      max-width: 60px;
      object-fit: contain;
    }
    .eq-reg-header-left {
      flex: 1.2;
      text-align: left;
      line-height: 1.5;
      border: 1px solid ${re};
      background: ${me};
      padding: 5px 9px;
      border-radius: 3px;
      font-size: ${8.2*$}pt;
    }
    .eq-reg-header-left-row {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      direction: rtl;
    }
    .eq-reg-banner {
      background: ${oe};
      color: ${le};
      border: ${u||f?`1.5px solid ${Z}`:"none"};
      ${j?`outline: 3px double ${Z}; outline-offset: 2px;`:""}
      padding: 7px 14px;
      margin: 8px 0;
      text-align: center;
      border-radius: 3px;
    }
    .eq-reg-banner-ar {
      font-size: ${13.5*$}pt;
      font-weight: 900;
      margin: 0;
      letter-spacing: 0.2px;
    }
    .eq-reg-banner-fr {
      font-size: ${8.5*$}pt;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      opacity: ${u?"1":"0.92"};
      margin-top: 2px;
    }
    .eq-reg-banner-meta {
      font-size: ${7.8*$}pt;
      margin-top: 2px;
      opacity: 0.9;
    }
    .eq-reg-kpi-strip {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      gap: 6px;
      margin-bottom: 8px;
    }
    .eq-reg-kpi {
      border: 1px solid ${re};
      border-top: 2.5px solid ${Z};
      background: ${u?"#ffffff":me};
      padding: 4px 6px;
      text-align: center;
      border-radius: 2px;
    }
    .eq-reg-kpi-label {
      font-size: ${7.3*$}pt;
      color: ${V};
      font-weight: 700;
      margin-bottom: 1px;
    }
    .eq-reg-kpi-val {
      font-size: ${10.5*$}pt;
      font-weight: 900;
      color: ${K};
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: ${z?7.6*$:8.2*$}pt;
      border: ${j?`3px double ${Z}`:`1.5px solid ${Z}`};
    }
    .eq-reg-table thead {
      display: table-header-group;
    }
    .eq-reg-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-table th {
      background: ${oe};
      color: ${le};
      border: 1px solid ${F?"#000000":u||f?Z:"#344c2b"};
      padding: ${z?"4px 3px":"6px 4px"};
      text-align: center;
      font-weight: 800;
      vertical-align: middle;
      line-height: 1.25;
      word-wrap: break-word;
    }
    .eq-reg-th-sub {
      display: block;
      font-size: ${6.7*$}pt;
      font-weight: 700;
      opacity: 0.9;
      margin-top: 2px;
      letter-spacing: 0.3px;
      direction: ltr;
      unicode-bidi: embed;
    }
    .eq-reg-th-sub-upper {
      text-transform: uppercase;
    }
    .eq-reg-table td {
      border: 1px solid ${re};
      padding: ${z?"3px 4px":"5px 5px"};
      vertical-align: middle;
      background: #ffffff;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    ${M?`
    .eq-reg-table tbody tr:nth-child(even) td {
      background: ${G};
    }
    `:""}
    .eq-reg-num {
      text-align: center;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: ${V};
    }
    .eq-reg-serial {
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: ${ee};
    }
    .eq-reg-dates {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-date-main {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 700;
    }
    .eq-reg-name-ar {
      text-align: right;
    }
    .eq-reg-ar-title {
      font-weight: 800;
      color: ${K};
    }
    .eq-reg-name-fr {
      text-align: left;
      direction: ltr;
    }
    .eq-reg-fr-title {
      font-family: 'Cairo', 'Segoe UI', Arial, sans-serif;
      font-weight: 800;
      font-size: ${z?7.3*$:7.8*$}pt;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.3;
      color: ${K};
    }
    .eq-reg-qty {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-qty-total {
      font-weight: 900;
      font-size: ${9.2*$}pt;
    }
    .eq-reg-qty-split {
      font-size: ${6.7*$}pt;
      color: ${V};
      margin-top: 1px;
    }
    .eq-reg-source,
    .eq-reg-location {
      text-align: center;
      font-weight: 600;
    }
    .eq-reg-price {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-price-unit {
      font-weight: 800;
    }
    .eq-reg-status {
      text-align: center;
    }
    .eq-reg-badge {
      display: inline-block;
      padding: 1.5px 6px;
      border-radius: 3px;
      font-size: ${7.1*$}pt;
      font-weight: 800;
      border: 1px solid transparent;
    }
    .eq-reg-badge-ok {
      background: #ecfdf5;
      color: #065f46;
      border-color: #a7f3d0;
    }
    .eq-reg-badge-warn {
      background: #fffbeb;
      color: #92400e;
      border-color: #fde68a;
    }
    .eq-reg-badge-danger {
      background: #fef2f2;
      color: #991b1b;
      border-color: #fecaca;
    }
    .eq-reg-badge-bw {
      background: #ffffff;
      color: #000000;
      border-color: #000000;
    }
    .eq-reg-exit {
      margin-top: 2px;
      font-size: ${6.9*$}pt;
      font-weight: 800;
      color: ${u?"#000000":"#991b1b"};
    }
    .eq-reg-sub {
      font-size: ${6.7*$}pt;
      color: ${V};
      margin-top: 1px;
      line-height: 1.25;
    }
    .eq-reg-notes {
      text-align: right;
      font-size: ${7.3*$}pt;
      color: ${K};
      line-height: 1.3;
    }
    .eq-reg-empty {
      text-align: center;
      padding: 20px;
      font-weight: 700;
      color: ${V};
    }
    .eq-reg-closing {
      margin-top: 9px;
      border: 1px solid ${re};
      border-right: 3px solid ${Z};
      background: ${u?"#ffffff":me};
      padding: 8px 14px;
      font-size: ${8.2*$}pt;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-closing-note {
      font-weight: 700;
      color: ${K};
    }
    .eq-reg-closing-date {
      font-weight: 800;
      white-space: nowrap;
      color: ${ee};
    }
    .eq-reg-signatures {
      margin-top: 10px;
      display: flex;
      justify-content: space-between;
      gap: 10px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-sig-card {
      flex: 1;
      border: 1px solid ${re};
      border-radius: 3px;
      padding: 6px 8px;
      text-align: center;
      min-height: ${N.reserveStampSpace?"76px":"58px"};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
    }
    .eq-reg-sig-title {
      font-weight: 800;
      font-size: ${8.8*$}pt;
      color: ${K};
    }
    .eq-reg-sig-sub {
      font-size: ${7.2*$}pt;
      color: ${V};
      margin-top: 1px;
    }
    .eq-reg-stamp-zone {
      margin: 6px auto 0;
      width: 48px;
      height: 48px;
      border: 1px dashed ${re};
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6.5pt;
      color: ${V};
    }
    @media print {
      .eq-reg-sheet {
        padding: 0;
      }
      .eq-reg-table th,
      .eq-reg-banner,
      .eq-reg-kpi {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
    }
  </style>
</head>
<body>
  <div class="eq-reg-sheet">
    ${A?"":`
    <header class="eq-reg-header official-header">
      ${g.showRepublicHeader!==!1?`<h2 class="eq-reg-republic republic-title">${I(g.country)}</h2>`:""}
      ${g.showMinistry!==!1?`<h3 class="eq-reg-ministry ministry-title">${I(g.ministry)}</h3>`:""}
      <div class="eq-reg-header-grid">
        ${g.showInstitutionDetails!==!1?`
        <div class="eq-reg-header-right">
          <div>${I(ae)}</div>
          <div>${I(Mt(te,ie))}</div>
          <div>المخبر / المصلحة: ${I(se)}</div>
        </div>
        `:'<div class="eq-reg-header-right"></div>'}

        ${g.showLogo!==!1?`
        <div class="eq-reg-header-center">
          <img src="${I(fe)}" alt="شعار الوزارة" class="eq-reg-logo" />
        </div>
        `:""}

        <div class="eq-reg-header-left">
          <div class="eq-reg-header-left-row">
            <strong>الوثيقة:</strong>
            <span>${I(E||"سجل الجرد العام للوسائل التعليمية")}</span>
          </div>
          <div class="eq-reg-header-left-row">
            <strong>السنة الدراسية:</strong>
            <span dir="ltr">${I(xe)}</span>
          </div>
          ${g.showDate!==!1?`
          <div class="eq-reg-header-left-row">
            <strong>تاريخ التحرير:</strong>
            <span dir="ltr">${I(Le)}</span>
          </div>
          `:""}
        </div>
      </div>
    </header>
    `}

    <div class="eq-reg-banner title-banner">
      <h1 class="eq-reg-banner-ar">${I(h||"سجل الوسائل التعليمية للمؤسسة")}</h1>
      <div class="eq-reg-banner-fr">${I(k||"REGISTRE OFFICIEL D’INVENTAIRE GÉNÉRAL DU MATÉRIEL DIDACTIQUE")}</div>
      ${m?`<div class="eq-reg-banner-meta">${I(m)}</div>`:""}
    </div>

    <section
      class="eq-reg-kpi-strip"
      style="grid-template-columns: repeat(${ve.length}, minmax(0, 1fr));"
      aria-label="${I(_)}"
    >
      ${ve.map(C=>`
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">${I(C.label)}</div>
        <div class="eq-reg-kpi-val">${C.valueHtml}</div>
      </div>`).join("")}
    </section>

    <table class="eq-reg-table">
      <colgroup>
        <col style="width: 3%;" />
        <col style="width: 7%;" />
        <col style="width: 8%;" />
        <col style="width: 15%;" />
        <col style="width: 19%;" />
        <col style="width: 8%;" />
        <col style="width: 8%;" />
        <col style="width: 8%;" />
        <col style="width: 7%;" />
        <col style="width: 8%;" />
        <col style="width: 9%;" />
      </colgroup>
      <thead>
        <tr>
          <th>#</th>
          <th>رقم التسجيل<span class="eq-reg-th-sub">N° INV.</span></th>
          <th>التكفل والعشرية<span class="eq-reg-th-sub">PRISE EN CHARGE</span></th>
          <th>تعيين الشيء<span class="eq-reg-th-sub">DÉSIGNATION (AR)</span></th>
          <th>تعيين الشيء<span class="eq-reg-th-sub eq-reg-th-sub-upper">DÉSIGNATION (FR)</span></th>
          <th>الكميات<span class="eq-reg-th-sub">QTÉ / DISP.</span></th>
          <th>المصدر / الممون<span class="eq-reg-th-sub">ORIGINE</span></th>
          <th>القيمة (د.ج)<span class="eq-reg-th-sub">VALEUR (DA)</span></th>
          <th>التعيين (الموقع)<span class="eq-reg-th-sub">AFFECTATION</span></th>
          <th>الحالة وخروجه<span class="eq-reg-th-sub">ÉTAT / SORTIE</span></th>
          <th>ملاحظات ومواصفات<span class="eq-reg-th-sub">OBSERVATIONS</span></th>
        </tr>
      </thead>
      <tbody>
        ${r.length>0?at:`
    <tr>
      <td colspan="11" class="eq-reg-empty">لا توجد وسائل تعليمية مسجلة مطابقة لمعايير العرض الحالية</td>
    </tr>
  `}
      </tbody>
    </table>

    <div class="eq-reg-closing">
      <div class="eq-reg-closing-note">
        حُصر وأُوقف هذا السجل الرسمي للوسائل التعليمية عند البند رقم (${q(r.length)})، بمجموع (${q(J)}) وحدة وبقيمة مالية إجمالية قدرها (${I(ls(R))}).${N.customDisclaimer?` — ${I(N.customDisclaimer)}`:""}
      </div>
      <div class="eq-reg-closing-date">
        حرر بـ ${I(ie||te)} في: ${I(ye)}
      </div>
    </div>

    ${he.length>0?`
    <section class="eq-reg-signatures signatures-section">
      ${he.map(C=>`
      <div class="eq-reg-sig-card ${C.className}">
        <div>
          <div class="eq-reg-sig-title">${I(C.title)}</div>
          <div class="eq-reg-sig-sub">${I(C.subtitle)}</div>
        </div>
        ${N.reserveStampSpace?'<div class="eq-reg-stamp-zone">الختم والإمضاء</div>':'<div style="height: 20px;"></div>'}
      </div>
      `).join("")}
    </section>
    `:""}
  </div>
</body>
</html>
  `.trim()}const Ot=[{key:"serialNumber",header:"رقم التسجيل",width:15,required:!0,description:"الرقم التسلسلي أو رقم القيد في سجل الجرد العام للمؤسسة",example:"INV-2026-001"},{key:"registrationDate",header:"تاريخ التكفل بالتسجيل",width:20,description:"تاريخ دخول الوسيلة أو الجهاز إلى المخبر بصيغة DD/MM/YYYY",example:"15/09/2023"},{key:"foundationalInventory",header:"الجرد التأسيسي",width:18,description:"مرجع أو سنة الجرد التأسيسي الأولي",example:"2023"},{key:"decennialReview",header:"المراجعة العشرية",width:18,description:"سنة أو مرجع المراجعة العشرية للجرد العام",example:"2026"},{key:"name",header:"تعيين الشيء",width:38,required:!0,description:"التسمية الرسمية الكاملة للجهاز أو الوسيلة التعليمية",example:"مجهر ضوئي ثنائي العينية"},{key:"smartNameAr",header:"التسمية المعتمدة (عربي)",width:34,description:"التسمية العلمية المنقحة باللغة العربية (اختياري)",example:"مجهر ضوئي ثنائي العينية تعليمي"},{key:"ignore",header:"التسمية بالفرنسية",width:38,description:"التسمية الرسمية بالفرنسية بحروف كبيرة (مرجعية)",example:"MICROSCOPE OPTIQUE BINOCULAIRE"},{key:"type",header:"الصنف / التصنيف",width:26,required:!0,description:"تصنيف الوسيلة من القائمة المعتمدة (انظر ورقة دليل الأعمدة والتصنيفات)",example:"أجهزة ومعدات بصرية"},{key:"status",header:"الحالة التشغيلية",width:22,required:!0,description:"الحالة الحالية للعتاد (سليم، صيانة، تالف / مقترح للإسقاط، إسقاط...)",example:"سليم"},{key:"totalQuantity",header:"الكمية الإجمالية",width:16,required:!0,description:"العدد الإجمالي للوحدات المسجلة (رقم صحيح)",example:"4"},{key:"availableQuantity",header:"الكمية المتوفرة (الصالحة)",width:22,description:"عدد الوحدات الصالحة والجاهزة للاستعمال",example:"4"},{key:"brokenQuantity",header:"الكمية التالفة",width:16,description:"عدد الوحدات المعطلة أو المكسورة",example:"0"},{key:"source",header:"المصدر / الممون",width:28,description:"الجهة الممولة أو المورد (ميزانية المؤسسة، وزارة التربية، إعانة...)",example:"وزارة التربية الوطنية"},{key:"price",header:"سعر الوحدة (دج)",width:18,description:"القيمة المالية للوحدة الواحدة بالدينار الجزائري",example:"45000.00 دج"},{key:"ignore",header:"القيمة الإجمالية (دج)",width:20,description:"القيمة الإجمالية المحسوبة تلقائياً (سعر الوحدة × الكمية الإجمالية)",example:"180000.00"},{key:"location",header:"التعيين (الموقع / المخبر)",width:28,description:"مكان الحفظ الفعلي (المخبر، الخزانة، الرف)",example:"مخبر العلوم الطبيعية - خزانة 02"},{key:"lastCalibration",header:"تاريخ آخر معايرة",width:18,description:"تاريخ آخر عملية فحص أو معايرة تقنية (DD/MM/YYYY)",example:"10/01/2026"},{key:"nextCalibration",header:"تاريخ المعايرة القادمة",width:20,description:"الموعد المبرمج للمعايرة الدورية القادمة (DD/MM/YYYY)",example:"10/01/2027"},{key:"exitDate",header:"خروجه (تاريخ / سند الإسقاط)",width:24,description:"تاريخ الإخراج أو مرجع محضر الإسقاط (اتركه --- إذا كان نشطاً)",example:"---"},{key:"smartDescriptionAr",header:"الوصف التقني والمواصفات",width:40,description:"وصف مختصر للمواصفات التقنية والملحقات والاستعمال المخبري",example:"عدسات 4x و10x و40x و100x مع إضاءة مدمجة"},{key:"notes",header:"ملاحظات",width:36,description:"أي ملاحظات إدارية أو تقنية أو تقارير حالة إضافية",example:"بحالة ممتازة مع الغطاء الواقي"},{key:"id",header:"المعرف النظامي (ID)",width:24,description:"المعرف الداخلي لتحديث السجل نفسه عند إعادة الاستيراد دون تكرار (اتركه فارغاً للإضافة الجديدة)",example:""}];function Xr(r){return String(r||"").trim().replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\s+/g," ").replace(/[\u06CC\u0649]/g,"ي").replace(/\u06A9/g,"ك").replace(/[\u0622\u0623\u0625\u0671]/g,"ا").replace(/\u0629/g,"ه").replace(/[\u064B-\u065F]/g,"").toLowerCase()}function Ae(r){if(r==null)return"";if(typeof r=="number")return String(r).trim();if(r instanceof Date){const t=r.getFullYear(),s=String(r.getMonth()+1).padStart(2,"0");return`${String(r.getDate()).padStart(2,"0")}/${s}/${t}`}return String(r).trim()}function Gt(r){if(r==null)return"";if(r instanceof Date){const d=r.getFullYear(),m=String(r.getMonth()+1).padStart(2,"0");return`${String(r.getDate()).padStart(2,"0")}/${m}/${d}`}if(typeof r=="number"&&r>1e3&&r<9e4){const d=new Date(Math.round((r-25569)*86400*1e3));if(!isNaN(d.getTime())){const m=d.getFullYear(),h=String(d.getMonth()+1).padStart(2,"0");return`${String(d.getDate()).padStart(2,"0")}/${h}/${m}`}}const t=String(r).trim();if(!t||t==="-"||t==="---")return"";const s=t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);return s?`${s[3].padStart(2,"0")}/${s[2].padStart(2,"0")}/${s[1]}`:t}function ps(r){if(r==null)return"";if(typeof r=="number")return r>0?`${r.toFixed(2)} دج`:"0 دج";const t=String(r).trim();return!t||t==="-"||t==="---"?"":/^\d+(\.\d+)?$/.test(t)?`${parseFloat(t).toFixed(2)} دج`:t}function hr(r){if(r==null||r==="")return null;if(typeof r=="number")return Number.isFinite(r)?Math.max(0,Math.round(r)):null;const t=String(r).trim();if(!t||t==="-"||t==="---")return null;const s=parseInt(t.replace(/[^\d-]/g,""),10);return isNaN(s)?null:Math.max(0,s)}function ms(r){const t=Xr(r);return t?t.includes("فرنس")||t.includes("(fr)")||t.includes("designation fr")||(t.includes("قيم")||t.includes("valeur")||t.includes("total"))&&(t.includes("اجمال")||t.includes("كلي")||t.includes("total"))?"ignore":t==="id"||t.includes("(id)")||t.includes("معرف")?"id":t.includes("معاير")||t.includes("calibration")?t.includes("قادم")||t.includes("مقبل")||t.includes("next")?"nextCalibration":"lastCalibration":t.includes("تصنيف")||t.includes("نوع")||t==="الصنف"||t.startsWith("الصنف /")||t.includes("type")||t.includes("categorie")?"type":t.includes("معتمد")||t.includes("ذكي")||t.includes("smartname")||t.includes("smart name")?"smartNameAr":t.includes("شيء")||t.includes("جهاز")||t.includes("عتاد")||t.includes("تسمي")||t.includes("اسم")||t.includes("designation")||t.includes("libelle")||t==="صنف"?"name":t.includes("وصف")||t.includes("مواصف")||t.includes("description")?"smartDescriptionAr":t.includes("تاسيس")||t.includes("foundational")?"foundationalInventory":t.includes("عشري")||t.includes("decennial")?"decennialReview":t.includes("تكفل")||t.includes("تسجيل")&&t.includes("تاريخ")||t.includes("اقتناء")||t.includes("دخول")||t.includes("حيازه")?"registrationDate":t.includes("خروج")||t.includes("اسقاط")||t.includes("شطب")||t.includes("sortie")||t.includes("reforme")||t.includes("exit")?"exitDate":t.includes("كمي")||t.includes("عدد")||t.includes("quantite")||t.includes("qty")?t.includes("متوفر")||t.includes("صالح")||t.includes("متاح")||t.includes("available")?"availableQuantity":t.includes("تالف")||t.includes("معطل")||t.includes("مكسور")||t.includes("broken")?"brokenQuantity":"totalQuantity":t.includes("قيم")||t.includes("قیم")||t.includes("سعر")||t.includes("مبلغ")||t.includes("ثمن")||t.includes("تكلف")||t.includes("prix")||t.includes("valeur")||t.includes("montant")||t.includes("price")||t.includes("cost")?"price":t.includes("مصدر")||t.includes("مورد")||t.includes("ممون")||t.includes("ممول")||t.includes("توريد")||t.includes("source")||t.includes("fournisseur")||t.includes("supplier")||t.includes("provenance")?"source":t.includes("حال")||t.includes("etat")||t.includes("status")?"status":t.includes("مكان")||t.includes("موقع")||t.includes("قاع")||t.includes("مخبر")||t.includes("مصلح")||t.includes("حفظ")||t.includes("تعيين")||t.includes("affectation")||t.includes("emplacement")||t.includes("destination")||t.includes("location")?"location":t.includes("ملاحظ")||t.includes("remarque")||t.includes("observation")||t.includes("note")||t.includes("تعليق")?"notes":t.includes("تسجيل")||t.includes("جرد")||t.includes("رقم")||t.includes("قيد")||t.includes("تسلسل")||t.startsWith("n")||t.includes("serial")||t.includes("code")?"serialNumber":null:null}function xs(r,t){const s=Xr(r);if(s){if((s.includes("تالف")||s.includes("معطل")||s.includes("مقترح")||s.includes("broken"))&&!s.includes("غير تالف"))return"broken";if(s.includes("اسقاط")||s.includes("مسقط")||s.includes("شطب")||s.includes("written_off")||s.includes("written off"))return"written_off";if(s.includes("مفقود")||s.includes("ضائع")||s.includes("missing"))return"missing";if(s.includes("فحص")||s.includes("معاين")||s.includes("needs_inspection")||s.includes("inspection"))return"needs_inspection";if(s.includes("محجوز")||s.includes("قيد الاستخدام")||s.includes("مستعار")||s.includes("reserved"))return"reserved";if(s.includes("مخزن")||s.includes("احتياط")||s.includes("in_storage")||s.includes("storage"))return"in_storage";if(s.includes("صيان")||s.includes("اصلاح")||s.includes("maintenance"))return"maintenance";if(s.includes("سليم")||s.includes("نشط")||s.includes("جاهز")||s.includes("صالح")||s.includes("functional"))return"functional"}return t?"written_off":"functional"}function Jr(r,t){const s=Se(r),d=Math.max(0,Number(r.totalQuantity)||0),m=Math.max(0,Number(r.brokenQuantity)||0),h=r.availableQuantity!==void 0&&r.availableQuantity!==null?Math.max(0,Number(r.availableQuantity)||0):Math.max(0,d-m),k=rt(r.price),E=k>=0?Number((k*Math.max(d,1)).toFixed(2)):0;return{"رقم التسجيل":r.serialNumber||String(t+1).padStart(2,"0"),"تاريخ التكفل بالتسجيل":r.registrationDate||r.foundationalInventory||"---","الجرد التأسيسي":r.foundationalInventory||r.registrationDate||"---","المراجعة العشرية":r.decennialReview||"---","تعيين الشيء":r.name||"---","التسمية المعتمدة (عربي)":r.smartNameAr||"---","التسمية بالفرنسية":wr(r),"الصنف / التصنيف":ft(s),"الحالة التشغيلية":_e(r.status),"الكمية الإجمالية":d,"الكمية المتوفرة (الصالحة)":h,"الكمية التالفة":m,"المصدر / الممون":r.source||r.supplier||"---","سعر الوحدة (دج)":r.price||"---","القيمة الإجمالية (دج)":k>=0?E:"---","التعيين (الموقع / المخبر)":r.location||"---","تاريخ آخر معايرة":r.lastCalibration||"---","تاريخ المعايرة القادمة":r.nextCalibration||"---","خروجه (تاريخ / سند الإسقاط)":r.exitDate||(r.status==="written_off"||r.status==="missing"?_e(r.status):"---"),"الوصف التقني والمواصفات":r.smartDescriptionAr||"---",ملاحظات:r.notes||"---","المعرف النظامي (ID)":r.id&&!r.id.startsWith("sample-")?r.id:""}}function ea(r,t,s,d){const m=(d==null?void 0:d.directorate)||"مديرية التربية",h=(d==null?void 0:d.schoolName)||"المؤسسة التعليمية",k=d!=null&&d.commune?` (${d.commune})`:"",E=(d==null?void 0:d.academicYear)||"",v=Math.max(0,s-1),g=["الجمهورية الجزائرية الديمقراطية الشعبية — وزارة التربية الوطنية"],b=[`${m} | ${h}${k}${E?` — السنة الدراسية: ${E}`:""}`],c=[`${r} — ${t}`];return{rows:[g,b,c,[]],merges:[{s:{r:0,c:0},e:{r:0,c:v}},{s:{r:1,c:0},e:{r:1,c:v}},{s:{r:2,c:0},e:{r:2,c:v}}]}}function ta(){const r=[["دليل استخدام نموذج سجل الجرد العام الشامل للوسائل التعليمية"],["اتبع الإرشادات التالية لضمان استيراد سليم ودقيق لكافة البيانات بدون أخطاء:"],[],["1. شرح أعمدة السجل","الإلزامية","الوصف التفصيلي","مثال تطبيقي"]];for(const s of Ot)r.push([s.header,s.required?"إلزامي":"اختياري",s.description,s.example]);r.push([]),r.push(["2. قائمة الأصناف / التصنيفات المعتمدة","الرمز النظامي","ملاحظات التصنيف"]);for(const s of Rt)r.push([s.label,s.value,"يمكن كتابة التسمية العربية أو ترك التصنيف ليتم آلياً"]);r.push([]),r.push(["3. قائمة الحالات التشغيلية المعتمدة","الرمز النظامي","ملاحظات الحالة"]);for(const s of Kt)r.push([s.label,s.value,"تُستخدم لفرز قوائم الصيانة والإسقاط والجرد"]);const t=De.aoa_to_sheet(r);return t["!views"]=[{rightToLeft:!0}],t["!merges"]=[{s:{r:0,c:0},e:{r:0,c:3}},{s:{r:1,c:0},e:{r:1,c:3}}],t["!cols"]=[{wch:30},{wch:18},{wch:52},{wch:34}],t}function bs(r){const t=[["الملخص الإحصائي والمالي لسجل الوسائل التعليمية"],[`تاريخ الإصدار: ${new Date().toLocaleDateString("ar-DZ")} · إجمالي البنود المسجلة: ${r.length}`],[],["أولاً: التوزيع حسب الصنف / التصنيف","عدد البنود","إجمالي الوحدات","الوحدات الصالحة","الوحدات التالفة","القيمة المقدرة (دج)"]];let s=0,d=0,m=0,h=0;for(const E of r){const v=Math.max(0,Number(E.totalQuantity)||0),g=Math.max(0,Number(E.brokenQuantity)||0),b=E.availableQuantity!==void 0&&E.availableQuantity!==null?Math.max(0,Number(E.availableQuantity)||0):Math.max(0,v-g),c=rt(E.price),N=c>=0?c*Math.max(v,1):0;s+=v,d+=b,m+=g,h+=N}for(const E of Rt){const v=r.filter(u=>Se(u)===E.value);if(v.length===0)continue;const g=v.reduce((u,f)=>u+Math.max(0,Number(f.totalQuantity)||0),0),b=v.reduce((u,f)=>u+Math.max(0,Number(f.brokenQuantity)||0),0),c=v.reduce((u,f)=>{const z=Math.max(0,Number(f.totalQuantity)||0),M=Math.max(0,Number(f.brokenQuantity)||0);return u+(f.availableQuantity!==void 0&&f.availableQuantity!==null?Math.max(0,Number(f.availableQuantity)||0):Math.max(0,z-M))},0),N=v.reduce((u,f)=>{const z=rt(f.price),M=Math.max(0,Number(f.totalQuantity)||0);return u+(z>=0?z*Math.max(M,1):0)},0);t.push([E.label,v.length,g,c,b,Number(N.toFixed(2))])}t.push(["المجموع العام",r.length,s,d,m,Number(h.toFixed(2))]),t.push([]),t.push(["ثانياً: التوزيع حسب الحالة التشغيلية","عدد البنود","إجمالي الوحدات","الوحدات الصالحة","الوحدات التالفة","القيمة المقدرة (دج)"]);for(const E of Kt){const v=r.filter(u=>u.status===E.value);if(v.length===0)continue;const g=v.reduce((u,f)=>u+Math.max(0,Number(f.totalQuantity)||0),0),b=v.reduce((u,f)=>u+Math.max(0,Number(f.brokenQuantity)||0),0),c=v.reduce((u,f)=>{const z=Math.max(0,Number(f.totalQuantity)||0),M=Math.max(0,Number(f.brokenQuantity)||0);return u+(f.availableQuantity!==void 0&&f.availableQuantity!==null?Math.max(0,Number(f.availableQuantity)||0):Math.max(0,z-M))},0),N=v.reduce((u,f)=>{const z=rt(f.price),M=Math.max(0,Number(f.totalQuantity)||0);return u+(z>=0?z*Math.max(M,1):0)},0);t.push([E.label,v.length,g,c,b,Number(N.toFixed(2))])}const k=De.aoa_to_sheet(t);return k["!views"]=[{rightToLeft:!0}],k["!merges"]=[{s:{r:0,c:0},e:{r:0,c:5}},{s:{r:1,c:0},e:{r:1,c:5}}],k["!cols"]=[{wch:32},{wch:14},{wch:16},{wch:16},{wch:16},{wch:22}],k}function Zt(r,t,s){const d=vr(r,"serialNumber","asc"),m=Ot.map(j=>j.header),h=(s==null?void 0:s.subtitle)||`تصدير شامل لكافة البيانات (${d.length} بند) · تاريخ: ${new Date().toLocaleDateString("ar-DZ")}`,k=ea((s==null?void 0:s.title)||"سجل الجرد العام الشامل للوسائل التعليمية والتجهيزات المخبرية",h,m.length,t),E=d.map((j,A)=>{const $=Jr(j,A);return m.map(D=>$[D])}),v=d.reduce((j,A)=>j+Math.max(0,Number(A.totalQuantity)||0),0),g=d.reduce((j,A)=>{const $=Math.max(0,Number(A.totalQuantity)||0),D=Math.max(0,Number(A.brokenQuantity)||0);return j+(A.availableQuantity!==void 0&&A.availableQuantity!==null?Math.max(0,Number(A.availableQuantity)||0):Math.max(0,$-D))},0),b=d.reduce((j,A)=>j+Math.max(0,Number(A.brokenQuantity)||0),0),c=d.reduce((j,A)=>{const $=rt(A.price),D=Math.max(0,Number(A.totalQuantity)||0);return j+($>=0?$*Math.max(D,1):0)},0),N=m.map(j=>j==="رقم التسجيل"?"المجموع العام":j==="تعيين الشيء"?`${d.length} بند مسجل`:j==="الكمية الإجمالية"?v:j==="الكمية المتوفرة (الصالحة)"?g:j==="الكمية التالفة"?b:j==="القيمة الإجمالية (دج)"?Number(c.toFixed(2)):""),u=[...k.rows,m,...E,N],f=k.rows.length,z=f+E.length,M=De.aoa_to_sheet(u);M["!views"]=[{rightToLeft:!0}],M["!merges"]=k.merges,M["!cols"]=Ot.map(j=>({wch:j.width})),M["!autofilter"]={ref:De.encode_range({s:{r:f,c:0},e:{r:z,c:m.length-1}})},M["!rows"]=u.map((j,A)=>A<=2?{hpt:22}:A===f?{hpt:28}:{hpt:20});const F=De.book_new();return De.book_append_sheet(F,M,"سجل الجرد العام"),De.book_append_sheet(F,bs(d),"ملخص إحصائي ومالي"),De.book_append_sheet(F,ta(),"دليل الأعمدة والتصنيفات"),F}const fs=[{id:"sample-1",serialNumber:"INV-2026-001",registrationDate:"15/09/2023",foundationalInventory:"2023",decennialReview:"2026",name:"مجهر ضوئي ثنائي العينية تعليمي",smartNameAr:"مجهر ضوئي ثنائي العينية عالي الدقة",type:"optics",typeManuallySet:!0,status:"functional",totalQuantity:4,availableQuantity:4,brokenQuantity:0,source:"ميزانية المؤسسة (الباب 22)",supplier:"ميزانية المؤسسة (الباب 22)",price:"45000.00 دج",location:"مخبر العلوم الطبيعية - خزانة 01",lastCalibration:"10/01/2026",nextCalibration:"10/01/2027",exitDate:"---",smartDescriptionAr:"مزود بعدسات شيئية 4x/10x/40x/100x وإضاءة LED مدمجة",notes:"بحالة ممتازة مع الملحقات والغطاء الواقي"},{id:"sample-2",serialNumber:"INV-2026-002",registrationDate:"02/10/2023",foundationalInventory:"2023",decennialReview:"2026",name:"حوجلة عيارية زجاجية 500 مل بايركس",smartNameAr:"حوجلة عيارية زجاجية 500 مل",type:"glassware",typeManuallySet:!0,status:"functional",totalQuantity:12,availableQuantity:11,brokenQuantity:1,source:"وزارة التربية الوطنية (تجهيز أولي)",supplier:"وزارة التربية الوطنية (تجهيز أولي)",price:"1200.00 دج",location:"مخبر الكيمياء - الرف B2",lastCalibration:"---",nextCalibration:"---",exitDate:"---",smartDescriptionAr:"زجاج البوروسيليكات المقاوم للحرارة صنف A مع سدادة محكمة",notes:"11 وحدة سليمة ووحدة واحدة مكسورة"},{id:"sample-3",serialNumber:"INV-2026-003",registrationDate:"11/01/2021",foundationalInventory:"2021",decennialReview:"2026",name:"راسم اهتزاز مهبطي رقمي ثنائي المسار",smartNameAr:"راسم اهتزاز مهبطي رقمي ثنائي المسار",type:"tech",typeManuallySet:!0,status:"written_off",totalQuantity:1,availableQuantity:0,brokenQuantity:1,source:"إعانة ولائية للتجهيز المخبري",supplier:"إعانة ولائية للتجهيز المخبري",price:"82000.00 دج",location:"مخبر الفيزياء والتكنولوجيا",lastCalibration:"15/03/2023",nextCalibration:"---",exitDate:"12/04/2024",smartDescriptionAr:"نطاق تردد 20 ميغاهرتز ثنائي المدخل للمعاينة الكهربائية",notes:"تم إسقاطه بمحضر شطب رسمي رقم 02/2024 لتعطل اللوحة الإلكترونية"}];function ra(r){const t=Ot.map(v=>v.header),s=ea("قالب سجل الجرد العام الشامل للوسائل التعليمية والتجهيزات المخبرية","أدخل بيانات التجهيزات الجديدة ابتداءً من السطر السادس أو استبدل الأمثلة الاسترشادية التالية",t.length,r),d=fs.map((v,g)=>{const b=Jr(v,g);return t.map(c=>b[c])}),m=[...s.rows,t,...d],h=s.rows.length,k=De.aoa_to_sheet(m);k["!views"]=[{rightToLeft:!0}],k["!merges"]=s.merges,k["!cols"]=Ot.map(v=>({wch:v.width})),k["!autofilter"]={ref:De.encode_range({s:{r:h,c:0},e:{r:h+d.length,c:t.length-1}})},k["!rows"]=m.map((v,g)=>g<=2?{hpt:22}:g===h?{hpt:28}:{hpt:20});const E=De.book_new();return De.book_append_sheet(E,k,"سجل الجرد العام"),De.book_append_sheet(E,ta(),"دليل الأعمدة والتصنيفات"),E}function hs(r,t=[]){return t.length>0?Zt(t,r,{title:"نموذج سجل الجرد العام الشامل (كافة بيانات المؤسسة)",subtitle:`يتضمن جميع بنود الجرد المسجلة (${t.length} بند) — يمكنك تعديلها أو إضافة أسطر جديدة ثم إعادة الاستيراد`}):ra(r)}function gs(r){const t=Ba(r,{type:"array",cellDates:!0});if(!t.SheetNames||t.SheetNames.length===0)throw new Error("الملف لا يحتوي على أوراق عمل صالحة.");let s=t.SheetNames[0];for(const b of t.SheetNames){const c=b.toLowerCase();if(c.includes("جرد")||c.includes("عتاد")||c.includes("تجهيز")||c.includes("invent")||c.includes("materiel")){s=b;break}}const d=t.Sheets[s],m=De.sheet_to_json(d,{header:1,defval:"",blankrows:!1});if(!m||m.length===0)throw new Error("الملف فارغ أو لا يحتوي على صفوف بيانات صالحة.");let h=-1,k=0,E={};for(let b=0;b<Math.min(25,m.length);b++){const c=m[b];if(!Array.isArray(c))continue;const N={};let u=0;c.forEach((f,z)=>{const M=String(f||"").trim();if(!M)return;const F=ms(M);if(F){if(F==="ignore"){N[z]="ignore";return}Object.values(N).includes(F)||(N[z]=F,u+=1)}}),u>k&&(k=u,h=b,E=N)}k<2&&(h=0,E={0:"serialNumber",1:"registrationDate",2:"name",3:"source",4:"price",5:"location",6:"exitDate",7:"notes"});const v=m.slice(h+1);if(v.length===0)throw new Error("لم يتم العثور على صفوف بيانات بعد رأس الجدول. يرجى التأكد من محتوى الملف.");const g=[];for(let b=0;b<v.length;b++){const c=v[b];if(!Array.isArray(c)||c.length===0||!c.some(J=>J!=null&&String(J).trim()!==""))continue;const u={};for(const[J,R]of Object.entries(E)){if(R==="ignore")continue;const L=Number(J);L<c.length&&(u[R]=c[L])}const f=J=>J==="---"||J==="-"?"":J,z=f(Ae(u.name)),M=f(Ae(u.smartNameAr)),F=f(Ae(u.serialNumber))||(b+1).toString().padStart(2,"0"),j=Gt(u.registrationDate),A=f(Ae(u.foundationalInventory)),$=f(Ae(u.decennialReview)),D=f(Ae(u.source)),ne=ps(u.price),Q=f(Ae(u.location)),ue=Gt(u.lastCalibration),Y=Gt(u.nextCalibration),X=Gt(u.exitDate),K=f(Ae(u.smartDescriptionAr)),ee=f(Ae(u.notes)),V=Object.values(u).map(J=>String(J||"")).join(" ").trim(),oe=f(Ae(u.serialNumber))||f(Ae(c.find(J=>String(J||"").trim()!=="")));if(/^(المجموع العام|المجموع|الإجمالي|الاجمالي|total|total general|sous-total)$/i.test(oe)||V.includes("المجموع العام")||V.includes("التوقيع")||V.includes("حرر بـ")||V.startsWith("Page ")||!z&&!M&&!F&&!ne)continue;const me=X!==""&&X!=="---"&&X!=="-"&&X!=="لا شيء"&&X!=="لا يوجد"&&X!=="سليم",G=xs(Ae(u.status),me),Z=hr(u.totalQuantity),re=hr(u.availableQuantity),ae=hr(u.brokenQuantity);let te=Z??1,ie=0,se=0;re!==null||ae!==null?(Z===null&&(te=Math.max(0,(re??0)+(ae??0))||1),re!==null&&ae!==null?(ie=re,se=ae):re!==null?(ie=re,se=Math.max(0,te-ie)):(se=ae??0,ie=Math.max(0,te-se))):me||G==="written_off"||G==="broken"||G==="missing"?(ie=0,se=G==="missing"?0:te):(ie=te,se=0);const xe=f(Ae(u.type)),be=qt({name:z||M,smartNameAr:M,smartDescriptionAr:K,rawType:xe}),fe=f(Ae(u.id)),ye=`صنف غير مسمى #${g.length+1}`,Le=z||M||ye;g.push({...fe&&!fe.startsWith("sample-")?{id:fe}:{},name:Le,...M&&M!==Le?{smartNameAr:M}:{},...K?{smartDescriptionAr:K}:{},serialNumber:F,registrationDate:j||A,foundationalInventory:A||j,...$?{decennialReview:$}:{},source:D,supplier:D,price:ne,location:Q,...ue?{lastCalibration:ue}:{},...Y?{nextCalibration:Y}:{},exitDate:X,notes:ee,type:be,...xe&&be!=="other"?{typeManuallySet:!0}:{},status:G,totalQuantity:te,availableQuantity:ie,brokenQuantity:se})}return g}function ys(r=!1){const{schoolId:t,schoolName:s,directorate:d,commune:m,academicYear:h,jobTitle:k}=Lr(),{openPrintPreview:E,settings:v}=Ur(),[g]=ia(),b=oa(),[c,N]=w.useState([]),[u,f]=w.useState(!0),[z,M]=w.useState(!1),[F,j]=w.useState(null),[A,$]=w.useState(""),[D,ne]=w.useState("all"),[Q,ue]=w.useState(g.get("filter")||"all"),[Y,X]=w.useState("all"),[K,ee]=w.useState(!1),[V,oe]=w.useState(null),[le,me]=w.useState(!1),[G,Z]=w.useState(!1),[re,ae]=w.useState({current:0,total:0}),[te,ie]=w.useState("serialNumber"),[se,xe]=w.useState("asc"),[be,fe]=w.useState(null),[ye,Le]=w.useState(!1),[J,R]=w.useState(!1),[L,ve]=w.useState([]),[_,O]=w.useState(!1),he=w.useRef(null),at=w.useRef(null),ht=w.useRef(new Set);w.useEffect(()=>{const n=g.get("id");if(n&&c.length>0&&at.current!==n){at.current=n;let a=n;n.startsWith("APP_ID_")&&(a=n.split("_").slice(2,-1).join("_")),$(a);const i=c.find(p=>p.id===n||p.id===a);i&&(oe(i),St({name:i.name,type:i.type,serialNumber:i.serialNumber,status:i.status,totalQuantity:i.totalQuantity,availableQuantity:i.availableQuantity,brokenQuantity:i.brokenQuantity,supplier:i.supplier||"",location:i.location||"",notes:i.notes||"",foundationalInventory:i.foundationalInventory||"",decennialReview:i.decennialReview||""}),ee(!0))}},[g,c]);const C=w.useRef(null),[Ue,Ke]=w.useState(!1),[wt,st]=w.useState(!1),[ot,lt]=w.useState([]),[jt,Pe]=w.useState(""),[gt,yt]=w.useState(!1),[vt,$e]=w.useState(!1),[Be,ct]=w.useState(null),[Et,Ze]=w.useState(!1),[kt,We]=w.useState(!1),[Fe,Xe]=w.useState(null),[W,St]=w.useState({name:"",type:"glassware",serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""}),{data:dt,loading:Te}=Ka("equipment");w.useEffect(()=>{dt&&(N(n=>n===dt||n.length===0&&dt.length===0?n:dt),f(Te))},[dt,Te]),w.useEffect(()=>{if(u||c.length===0)return;const n=[];for(const p of c){if(!p.id||ht.current.has(p.id)||p.typeManuallySet)continue;const x=p.type;if(x&&x!=="other")continue;const y=qt({name:p.name,smartNameAr:p.smartNameAr,smartDescriptionAr:p.smartDescriptionAr,imageKeyword:p.imageKeyword,forceReclassify:!0});y!=="other"&&n.push({id:p.id,type:y}),ht.current.add(p.id)}if(n.length===0)return;const a=new Map(n.map(p=>[p.id,p.type]));if(N(p=>p.map(x=>{const y=a.get(x.id);return y?{...x,type:y}:x})),!kr.currentUser||!t)return;let i=!1;return(async()=>{try{const p=lr(t,"equipment"),x=400;for(let y=0;y<n.length;y+=x){if(i)return;const T=qr(Sr);for(const S of n.slice(y,y+x))T.update(Mr(p,S.id),{type:S.type,updatedAt:Or()});await T.commit()}}catch(p){console.warn("Background equipment category classification sync skipped:",p)}})(),()=>{i=!0}},[c,u,t]);const Wt=async(n=!0)=>{if(c.length===0){P("لا توجد تجهيزات لتصنيفها.","warning");return}O(!0);try{const a=[];for(const p of c){if(!p.id||p.typeManuallySet)continue;const x=Se(p,n);x&&x!==p.type&&a.push({id:p.id,type:x})}if(a.length===0){P("جميع التجهيزات مصنفة بالفعل حسب نوعها بدقة.","info");return}const i=new Map(a.map(p=>[p.id,p.type]));if(N(p=>p.map(x=>{const y=i.get(x.id);return y?{...x,type:y}:x})),kr.currentUser&&t){const p=lr(t,"equipment"),x=400;for(let y=0;y<a.length;y+=x){const T=qr(Sr);for(const S of a.slice(y,y+x))T.update(Mr(p,S.id),{type:S.type,updatedAt:Or()});await T.commit()}}else{const{updateEquipment:p}=await Ce(async()=>{const{updateEquipment:x}=await import("./equipment-C6-rSso-.js");return{updateEquipment:x}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);for(const x of a)await p(x.id,{type:x.type})}await pt(t,mt.UPDATE,xt.EQUIPMENT,`تصنيف تلقائي لـ ${a.length} وسيلة وتجهيز حسب النوع`),P(`تم تصنيف ${a.length} وسيلة وتجهيز حسب نوعها بنجاح!`,"success")}catch(a){console.error("Failed auto-classifying equipment types:",a),P("حدث خطأ أثناء التصنيف التلقائي للتجهيزات.","error")}finally{O(!1)}},Xt=async n=>{n.preventDefault();try{const a=W.typeManuallySet?W.type||"other":qt({name:W.name,smartNameAr:W.smartNameAr,smartDescriptionAr:W.smartDescriptionAr,imageKeyword:W.imageKeyword,rawType:W.type}),i={...W,type:a};if(V){const{id:p}=V,{updateEquipment:x}=await Ce(async()=>{const{updateEquipment:y}=await import("./equipment-C6-rSso-.js");return{updateEquipment:y}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await x(p,i),await pt(t,mt.UPDATE,xt.EQUIPMENT,`تعديل بيانات الجهاز: ${W.name}`,p)}else{const{createEquipment:p}=await Ce(async()=>{const{createEquipment:y}=await import("./equipment-C6-rSso-.js");return{createEquipment:y}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url),x=await p(i);await pt(t,mt.CREATE,xt.EQUIPMENT,`إضافة جهاز جديد: ${W.name}`,x==null?void 0:x.id)}ee(!1),oe(null),St({name:"",type:"glassware",typeManuallySet:!1,serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""})}catch(a){console.error("Failed saving equipment:",a),P(V?"تعذر تحديث بيانات العتاد.":"تعذر إضافة العتاد الجديد.","error")}},Jt=async(n,a)=>{try{const{deleteEquipment:i}=await Ce(async()=>{const{deleteEquipment:p}=await import("./equipment-C6-rSso-.js");return{deleteEquipment:p}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await i(n),await pt(t,mt.DELETE,xt.EQUIPMENT,`حذف الجهاز: ${a}`,n),P(`تم حذف "${a}" من الجرد.`,"success")}catch(i){console.error("Failed deleting equipment:",i),P("تعذر حذف الجهاز.","error")}},er=async n=>{var i;const a=(i=n.target.files)==null?void 0:i[0];if(a){Ke(!0);try{const p=await a.arrayBuffer(),x=gs(p);if(x.length===0){P("لم يتم العثور على أي عتاد صالح للاستيراد في هذا الملف. يرجى التحقق من أعمدة النموذج الشامل أو سجل الجرد العام.","warning");return}const y=new Set(c.map(ce=>ce.id)),T=x.filter(ce=>ce.id&&y.has(ce.id)).length,S=x.length-T,{createEquipmentBulk:we}=await Ce(async()=>{const{createEquipmentBulk:ce}=await import("./equipment-C6-rSso-.js");return{createEquipmentBulk:ce}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url),He=await we(x)||x;N(ce=>{const Qe=new Map;return ce.forEach(je=>Qe.set(je.id,je)),He.forEach(je=>{je.id&&Qe.has(je.id)?Qe.set(je.id,{...Qe.get(je.id),...je}):Qe.set(je.id,je)}),Array.from(Qe.values())}),await pt(t,mt.CREATE,xt.EQUIPMENT,`استيراد ملف Excel الشامل (${S} إضافة جديدة، ${T} تحديث)`),P(T>0&&S>0?`تمت إضافة ${S} صنف وتحديث ${T} صنف من سجل الجرد العام بنجاح!`:T>0?`تم تحديث ${T} صنف من سجل الجرد العام بنجاح دون تكرار!`:`تم استيراد ${S} صنف بنجاح مع حفظ كافة البيانات والحقول!`,"success")}catch(p){console.error("Error importing XLS:",p),P(`حدث خطأ أثناء استيراد الملف: ${p instanceof Error?p.message:"يرجى التأكد من صيغة الملف وأعمدة النموذج المعتمد."}`,"error")}finally{Ke(!1),C.current&&(C.current.value="")}}},tr=()=>{const n=hs({schoolName:s,directorate:d,commune:m,academicYear:h},c);It(n,"نموذج_سجل_الجرد_العام_الشامل.xlsx")},_t=()=>{const n=ra({schoolName:s,directorate:d,commune:m,academicYear:h});It(n,"قالب_استيراد_وسائل_جديدة_الشامل.xlsx")},$t=()=>{if(c.length===0){P("لا توجد بيانات لتصديرها.","warning");return}const n=Zt(c,{schoolName:s,directorate:d,commune:m,academicYear:h});It(n,`سجل_الجرد_العام_الشامل_${new Date().toISOString().split("T")[0]}.xlsx`)},zt=async(n,a,i)=>{if(a!==i)try{N(x=>x.map(y=>y.id===n?{...y,status:i}:y));const{updateEquipment:p}=await Ce(async()=>{const{updateEquipment:x}=await import("./equipment-C6-rSso-.js");return{updateEquipment:x}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await p(n,{status:i})}catch(p){console.error("Failed to update status",p)}},rr=async(n,a,i)=>{const p=c.find(y=>y.id===n);let x;if(a==="name"&&p&&!p.typeManuallySet&&(!p.type||p.type==="other")){const y=qt({name:String(i||""),forceReclassify:!0});y!=="other"&&(x=y)}N(y=>y.map(T=>{if(T.id!==n)return T;const S={...T,[a]:i};return a==="source"&&(S.supplier=i),a==="supplier"&&(S.source=i),a==="type"&&(S.typeManuallySet=!0),x&&(S.type=x),S}));try{const{updateEquipment:y}=await Ce(async()=>{const{updateEquipment:S}=await import("./equipment-C6-rSso-.js");return{updateEquipment:S}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url),T={[a]:i};a==="source"&&(T.supplier=i),a==="supplier"&&(T.source=i),a==="type"&&(T.typeManuallySet=!0),x&&(T.type=x),await y(n,T)}catch(y){console.error(`Failed to inline update equipment ${n} field ${String(a)}:`,y)}},ze=async()=>{try{const n=c.map(ce=>parseInt(ce.serialNumber||"0",10)).filter(ce=>!isNaN(ce)&&ce>0),i=(n.length>0?Math.max(...n)+1:c.length+1).toString().padStart(2,"0"),p=new Date,x=String(p.getDate()).padStart(2,"0"),y=String(p.getMonth()+1).padStart(2,"0"),T=p.getFullYear(),S=`${x}/${y}/${T}`,we={name:"صنف جديد في سجل الجرد",serialNumber:i,registrationDate:S,foundationalInventory:S,totalQuantity:1,availableQuantity:1,brokenQuantity:0,source:"ميزانية المؤسسة",supplier:"ميزانية المؤسسة",price:"",location:"مخبر العلوم",status:"functional",type:"glassware",notes:""},{createEquipment:nt}=await Ce(async()=>{const{createEquipment:ce}=await import("./equipment-C6-rSso-.js");return{createEquipment:ce}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url),He=await nt(we);return He?(N(ce=>[He,...ce]),He):null}catch(n){return console.error("Failed to quick add row:",n),P("حدث خطأ أثناء إضافة السطر الجديد.","error"),null}},ar=async n=>{try{const a=c.map(S=>parseInt(S.serialNumber||"0",10)).filter(S=>!isNaN(S)&&S>0),p=(a.length>0?Math.max(...a)+1:c.length+1).toString().padStart(2,"0"),x={name:`${n.name} (نسخة)`,serialNumber:p,registrationDate:n.registrationDate||"",foundationalInventory:n.foundationalInventory||"",totalQuantity:n.totalQuantity||1,availableQuantity:n.availableQuantity||1,brokenQuantity:n.brokenQuantity||0,source:n.source||n.supplier||"",supplier:n.source||n.supplier||"",price:n.price||"",location:n.location||"",status:n.status||"functional",type:Se(n),exitDate:"",notes:n.notes||""},{createEquipment:y}=await Ce(async()=>{const{createEquipment:S}=await import("./equipment-C6-rSso-.js");return{createEquipment:S}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url),T=await y(x);T&&(N(S=>[T,...S]),P(`تم نسخ الصنف بنجاح برقم تسجيل جديد: ${p}`,"success"))}catch(a){console.error("Failed to duplicate equipment:",a),P("حدث خطأ أثناء نسخ الصنف.","error")}},ke=async(n,a)=>{Pe(a);try{const i=Fa(lr(t,"maintenance"),Ha("equipmentId","==",n),Va(50)),x=(await Ga(i)).docs.map(y=>({id:y.id,...y.data()})).sort((y,T)=>{const S=String(y.startDate??y.date??"");return String(T.startDate??T.date??"").localeCompare(S)});lt(x),st(!0)}catch(i){console.error("Failed loading maintenance history:",i),P("تعذر تحميل سجل الصيانة الخاص بهذا الجهاز.","error")}},sr=()=>{if(c.length===0){P("لا توجد بيانات لتصديرها.","warning");return}const n=Zt(c,{schoolName:s,directorate:d,commune:m,academicYear:h});It(n,`جرد_العتاد_الشامل_${new Date().toISOString().split("T")[0]}.xlsx`)},Ie=n=>{const a=new Date,i=`${a.getDate()}/${a.getMonth()+1}/${a.getFullYear()}`,p=Q!=="all"&&Q in ba?Q:void 0,x=n||p,y=n?Xa(n):null,T=n?vr(Ja(c,n),te,se):ge,S=[];n||(D!=="all"&&S.push(D==="smart"?"محدّث ذكياً":`الصنف: ${ft(D)}`),Q!=="all"&&S.push(`الحالة: ${_e(Q)}`),Y==="active"&&S.push("العتاد النشط فقط"),Y==="exited"&&S.push("العتاد المخرج / المسقط"));const we=y?y.filterSummary:S.length>0?`نطاق العرض: ${S.join(" · ")}`:void 0,nt=(U=v)=>{var Je,it;return us({items:T,settings:U,schoolInfo:{directorate:d,schoolName:s,commune:m,academicYear:h,jobTitle:k,laboratory:(Je=U.institution)==null?void 0:Je.laboratory,logoUrl:(it=U.institution)==null?void 0:it.customLogoUrl},generatedDate:a,filterSummary:we,documentTitleAr:y==null?void 0:y.titleAr,documentTitleFr:y==null?void 0:y.titleFr,documentHeaderLabel:y==null?void 0:y.headerDocLabel,targetStatus:x})},He=["#","رقم التسجيل","تاريخ التسجيل","تعيين الشيء (عربي)","تعيين الشيء (FR · LETTRES CAPITALES)","الكمية (صالح / تالف)","المصدر / المورد","سعر الوحدة","التعيين (الموقع)","الحالة","خروجه","المراجعة العشرية","ملاحظات"],ce=T.map((U,Je)=>{const it=Math.max(0,Number(U.totalQuantity)||0),jr=Math.max(0,Number(U.brokenQuantity)||0),aa=U.availableQuantity!==void 0&&U.availableQuantity!==null?Math.max(0,Number(U.availableQuantity)||0):Math.max(0,it-jr);return[(Je+1).toString().padStart(2,"0"),U.serialNumber||"-",U.registrationDate||U.foundationalInventory||"-",Wr(U),wr(U),`${it} (${aa} / ${jr})`,U.source||U.supplier||"-",Vr(U.price),U.location||"-",_e(U.status),U.exitDate||"-",U.decennialReview||"-",U.notes||"-"]}),Qe=T.reduce((U,Je)=>U+(Number(Je.totalQuantity)||0),0),je=T.filter(U=>U.status==="functional").length,Ft=x?Yr(T,x).slice(0,4).map(U=>({label:U.label,value:U.valueHtml.replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim()})):[{label:"إجمالي البنود المسجلة",value:T.length},{label:"إجمالي القطع والتجهيزات",value:Qe},{label:"الأجهزة السليمة والجاهزة",value:je},{label:"تحت الصيانة أو الإسقاط",value:T.length-je}];E({title:y?y.titleAr:"سجل الوسائل التعليمية للمؤسسة",subtitle:y?`المؤسسة: ${s} · الحالة: ${y.statusLabel} · عدد البنود: ${T.length} · التاريخ: ${i}`:`المؤسسة: ${s} · عدد البنود: ${T.length} · التاريخ: ${i}`,type:"table",suggestedOrientation:"landscape",headers:He,rows:ce,summaryCards:Ft,customHtml:nt(v),renderCustomHtml:U=>nt(U)})},Qt=n=>{j(n||null),M(!0)},nr=async()=>{const n=["#","رقم التسجيل","تاريخ التكفل بالتسجيل","تعيين الشيء","الكمية","مصدره","قیمته","التعيين","الحالة","خروجه","ملاحظات"],a=ge.map((i,p)=>[p+1,i.serialNumber||"---",i.registrationDate||i.foundationalInventory||"---",i.name||i.smartNameAr||"---",i.totalQuantity,i.source||i.supplier||"---",i.price||"---",i.location||"---",_e(i.status),i.exitDate||"---",i.notes||"---"]);await $r.generateTablePDF("تقرير سجل الوسائل التعليمية — الجرد العام",n,a,`educational_resources_registry_${new Date().toISOString().split("T")[0]}`,{subtitle:`سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${ge.length}`,schoolInfo:{school:s,directorate:d,laboratory:"مخبر العلوم الفيزيائية و العلوم الطبيعية"},summaryCards:[{label:"إجمالي أصناف الجرد",value:ge.length},{label:"أصناف سليمة ونشطة",value:ge.filter(i=>i.status==="functional").length},{label:"أصناف خارج الخدمة / شطب",value:ge.filter(i=>i.status==="broken"||i.status==="written_off"||i.status==="missing"||i.exitDate&&i.exitDate!=="---").length},{label:"تاريخ التقرير",value:new Date().toLocaleDateString("ar-DZ")}]})},Nt=()=>{const n=["#","رقم التسجيل","تاريخ التكفل بالتسجيل","تعيين الشيء","الكمية","مصدره","قیمته","التعيين","الحالة","خروجه","ملاحظات"],a=ge.map((i,p)=>[p+1,i.serialNumber||"---",i.registrationDate||i.foundationalInventory||"---",i.name||i.smartNameAr||"---",i.totalQuantity,i.source||i.supplier||"---",i.price||"---",i.location||"---",_e(i.status),i.exitDate||"---",i.notes||"---"]);$r.downloadTableWord("تقرير سجل الوسائل التعليمية — الجرد العام",n,a,`educational_resources_registry_${new Date().toISOString().split("T")[0]}.doc`,{subtitle:`سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${ge.length}`,schoolInfo:{school:s,directorate:d,laboratory:"مخبر العلوم الفيزيائية و العلوم الطبيعية"},summaryCards:[{label:"إجمالي أصناف الجرد",value:ge.length},{label:"أصناف سليمة ونشطة",value:ge.filter(i=>i.status==="functional").length},{label:"أصناف خارج الخدمة / شطب",value:ge.filter(i=>i.status==="broken"||i.status==="written_off"||i.status==="missing"||i.exitDate&&i.exitDate!=="---").length},{label:"تاريخ التقرير",value:new Date().toLocaleDateString("ar-DZ")}]})},pe=async()=>{if(c.length===0){P("لا توجد بيانات لتحديثها.","warning");return}if(Z(!1),!await xr()){P("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام ميزة التحديث الذكي.","warning");return}me(!0),ae({current:0,total:c.length});try{for(let i=0;i<c.length;i+=10){const x=c.slice(i,i+10).map(S=>({id:S.id,name:S.name})),y=await br(x);if(!y)throw new Error("فشل الحصول على بيانات الذكاء الاصطناعي.");const{updateEquipment:T}=await Ce(async()=>{const{updateEquipment:S}=await import("./equipment-C6-rSso-.js");return{updateEquipment:S}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await Promise.all(y.map(S=>T(S.id,{smartNameAr:S.smartNameAr,smartDescriptionAr:S.smartDescriptionAr,imageKeyword:S.imageKeyword}))),ae({current:Math.min(i+10,c.length),total:c.length}),i+10<c.length&&await new Promise(S=>setTimeout(S,5e3))}P("تم التحديث الذكي لجميع التجهيزات بنجاح!","success")}catch(a){console.error("Error in smart update:",a);const i=a.message||"";i.includes("429")||i.includes("quota")||i.includes("RESOURCE_EXHAUSTED")?P("تم تجاوز حد الاستخدام المسموح به للذكاء الاصطناعي (Quota Exceeded). يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.","error"):P("حدث خطأ أثناء التحديث الذكي. يرجى المحاولة لاحقاً.","error")}finally{me(!1),ae({current:0,total:0})}},ir=n=>{const a=`
      <html dir="rtl">
        <head>
          <title>بطاقة تقنية - ${n.name}</title>
          <style>
            body { font-family: 'Cairo', sans-serif; padding: 40px; background: #fdfdfb; }
            .header { text-align: center; border-bottom: 3px solid #1a2744; padding-bottom: 30px; margin-bottom: 40px; }
            .title { font-size: 32px; font-weight: 900; color: #1a2744; margin-bottom: 10px; }
            .subtitle { font-size: 14px; color: #666; font-weight: bold; }
            .details { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
            .item { border-bottom: 1px solid #eee; padding: 15px 0; display: flex; justify-content: space-between; }
            .label { font-weight: 900; color: #1a2744; }
            .value { font-weight: bold; color: #444; }
            .footer { margin-top: 80px; text-align: left; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">بطاقة تقنية للوسيلة التعليمية</div>
            <div class="subtitle">نظام تسيير المخابر المدرسية — سجل الوسائل التعليمية</div>
          </div>
          <div class="details">
            <div class="item"><span class="label">اسم الصنف:</span> <span class="value">${I(n.name)}</span></div>
            <div class="item"><span class="label">الصنف / التصنيف:</span> <span class="value">${I(ft(Se(n)))}</span></div>
            <div class="item"><span class="label">الرقم التسلسلي:</span> <span class="value">${I(n.serialNumber||"N/A")}</span></div>
            <div class="item"><span class="label">الحالة الحالية:</span> <span class="value">${I(_e(n.status))}</span></div>
            <div class="item"><span class="label">الكمية الإجمالية:</span> <span class="value">${I(n.totalQuantity)}</span></div>
            <div class="item"><span class="label">الكمية المتوفرة:</span> <span class="value">${I(n.availableQuantity)}</span></div>
            <div class="item"><span class="label">الكمية التالفة:</span> <span class="value">${I(n.brokenQuantity)}</span></div>
          </div>
          <div class="footer">طبع بتاريخ: ${new Date().toLocaleString("ar-DZ")}</div>
        </body>
      </html>
    `;E({title:`بطاقة تقنية - ${n.name||n.smartNameAr||""}`,subtitle:`رقم التسجيل: ${n.serialNumber||"—"} · المؤسسة: ${s}`,type:"cards",cards:[{title:n.name||n.smartNameAr||"",code:n.serialNumber,details:[{label:"الصنف / التصنيف",value:ft(Se(n))},{label:"الرقم التسلسلي",value:n.serialNumber||"—"},{label:"الحالة الحالية",value:n.status==="functional"?"سليم وجاهز":_e(n.status)},{label:"الكمية الإجمالية",value:n.totalQuantity},{label:"الكمية المتوفرة",value:n.availableQuantity},{label:"الكمية التالفة",value:n.brokenQuantity},{label:"مكان الحفظ",value:n.location||"—"},{label:"المصدر / المورد",value:n.source||n.supplier||"—"}]}],customHtml:a})},Me=n=>{te===n?xe(a=>a==="asc"?"desc":"asc"):(ie(n),xe(n==="price"||n==="totalQuantity"||n==="registrationDate"||n==="exitDate"||n==="foundationalInventory"?"desc":"asc"))},Ne=n=>{ve(a=>a.includes(n)?a.filter(i=>i!==n):[...a,n])},Ct=()=>{L.length===ge.length?ve([]):ve(ge.map(n=>n.id))},ut=async()=>{if(await ua({title:"حذف جماعي للعتاد",message:`هل أنت متأكد من حذف ${L.length} صنف نهائياً من السجل؟`,confirmLabel:"حذف المحدد"}))try{const{deleteEquipmentBulk:a}=await Ce(async()=>{const{deleteEquipmentBulk:i}=await import("./equipment-C6-rSso-.js");return{deleteEquipmentBulk:i}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await a(L),await pt(t,mt.DELETE,xt.EQUIPMENT,`حذف جماعي لـ ${L.length} صنف`),ve([]),P("تم حذف الأصناف المحددة بنجاح!","success")}catch(a){console.error("Failed to bulk delete equipment",a),P("حدث خطأ أثناء الحذف الجماعي.","error")}},At=async n=>{try{const{updateEquipment:a}=await Ce(async()=>{const{updateEquipment:i}=await import("./equipment-C6-rSso-.js");return{updateEquipment:i}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await Promise.all(L.map(i=>a(i,{status:n}))),await pt(t,mt.UPDATE,xt.EQUIPMENT,`تحديث حالة جماعي (${n}) لـ ${L.length} صنف`),ve([]),P("تم تحديث الحالة بنجاح!","success")}catch(a){console.error("Failed to bulk update status",a),P("حدث خطأ أثناء تحديث الحالة.","error")}},Re=async n=>{if(!await xr()){P("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام الميزات الذكية.","warning");return}yt(!0),Xe(n);try{const i=await br([{id:n.id,name:n.name}]);i&&i.length>0?(ct(i[0]),Ze(!0)):P("فشل الذكاء الاصطناعي في تحليل هذا الصنف.","error")}catch(i){console.error(i),P("حدث خطأ أثناء تحليل الصنف.","error")}finally{yt(!1)}},Lt=async()=>{if(!(!Be||!Fe))try{const{updateEquipment:n}=await Ce(async()=>{const{updateEquipment:a}=await import("./equipment-C6-rSso-.js");return{updateEquipment:a}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await n(Fe.id,{smartNameAr:Be.smartNameAr,smartDescriptionAr:Be.smartDescriptionAr,imageKeyword:Be.imageKeyword}),Ze(!1),ct(null),Xe(null),P("تم اعتماد تحديث بيانات الجهاز.","success")}catch(n){console.error("Failed to approve equipment update",n),P("حدث خطأ أثناء تحديث بيانات الجهاز.","error")}},or=async()=>{if(We(!1),!await xr()){P("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام الميزات الذكية.","warning");return}$e(!0);const a=5;let i=0;const p=c.length;ae({current:0,total:p});try{for(let x=0;x<p;x+=a){const y=c.slice(x,x+a),T=await br(y.map(S=>({id:S.id,name:S.name})));if(T){const{updateEquipment:S}=await Ce(async()=>{const{updateEquipment:we}=await import("./equipment-C6-rSso-.js");return{updateEquipment:we}},__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]),import.meta.url);await Promise.all(T.map(we=>S(we.id,{smartNameAr:we.smartNameAr,smartDescriptionAr:we.smartDescriptionAr,imageKeyword:we.imageKeyword})))}i+=y.length,ae({current:i,total:p})}P("تم تحديث جميع العتاد ذكياً بنجاح!","success")}catch(x){console.error(x),P("حدث خطأ أثناء التحديث الجماعي.","error")}finally{$e(!1)}},ge=w.useMemo(()=>{const n=c.filter(a=>{var S,we,nt,He,ce,Qe,je,Ft,U,Je,it;const i=(A||"").toLowerCase().trim(),p=!i||((S=a.name)==null?void 0:S.toLowerCase().includes(i))||((we=a.smartNameAr)==null?void 0:we.toLowerCase().includes(i))||((nt=a.serialNumber)==null?void 0:nt.toLowerCase().includes(i))||((He=a.source)==null?void 0:He.toLowerCase().includes(i))||((ce=a.supplier)==null?void 0:ce.toLowerCase().includes(i))||((Qe=a.location)==null?void 0:Qe.toLowerCase().includes(i))||((je=a.price)==null?void 0:je.toLowerCase().includes(i))||((Ft=a.registrationDate)==null?void 0:Ft.toLowerCase().includes(i))||((U=a.foundationalInventory)==null?void 0:U.toLowerCase().includes(i))||((Je=a.exitDate)==null?void 0:Je.toLowerCase().includes(i))||((it=a.notes)==null?void 0:it.toLowerCase().includes(i))||_e(a.status).toLowerCase().includes(i),x=D==="all"||(D==="smart"?!!a.smartNameAr:Se(a)===D),y=Q==="all"||a.status===Q,T=Y==="all"||(Y==="active"?!a.exitDate||a.exitDate==="---"||a.exitDate==="-":Y==="exited"?!!a.exitDate&&a.exitDate!=="---"&&a.exitDate!=="-":!0);return p&&x&&y&&T});return vr(n,te,se)},[c,A,D,Q,Y,te,se]),Ut=Ya({count:ge.length,getScrollElement:()=>he.current,estimateSize:()=>58,overscan:10}),Pt=w.useMemo(()=>Wa(c),[c]),Bt=w.useMemo(()=>ha(c),[c]),o=c.reduce((n,a)=>n+(Number(a.totalQuantity)||0),0),l=c.reduce((n,a)=>n+(Number(a.availableQuantity)||0),0),de=c.reduce((n,a)=>n+(Number(a.brokenQuantity)||0),0),H=c.length,Oe=c.reduce((n,a)=>{const i=rt(a.price);return i>0?n+i:n},0);return{schoolId:t,schoolName:s,directorate:d,commune:m,searchParams:g,navigate:b,equipment:c,setEquipment:N,loading:u,searchTerm:A,setSearchTerm:$,filterType:D,setFilterType:ne,filterStatus:Q,setFilterStatus:ue,filterExitStatus:Y,setFilterExitStatus:X,isAddModalOpen:K,setIsAddModalOpen:ee,editingEquipment:V,setEditingEquipment:oe,isSmartUpdating:le,isSmartUpdateConfirmOpen:G,setIsSmartUpdateConfirmOpen:Z,bulkProgress:re,sortField:te,setSortField:ie,sortDirection:se,setSortDirection:xe,qrCodeItem:be,setQrCodeItem:fe,isQRModalOpen:ye,setIsQRModalOpen:Le,isQRScannerOpen:J,setIsQRScannerOpen:R,selectedIds:L,setSelectedIds:ve,fileInputRef:C,isImporting:Ue,isHistoryModalOpen:wt,setIsHistoryModalOpen:st,selectedEquipHistory:ot,currentEquipName:jt,isAnalyzing:gt,isBulkUpdating:vt,suggestedUpdate:Be,setSuggestedUpdate:ct,isReviewModalOpen:Et,setIsReviewModalOpen:Ze,isBulkConfirmOpen:kt,setIsBulkConfirmOpen:We,selectedEquipment:Fe,newEquipment:W,setNewEquipment:St,handleAddEquipment:Xt,handleDeleteEquipment:Jt,handleImportXLS:er,handleDownloadGeneralInventoryTemplate:tr,handleDownloadStarterExcelTemplate:_t,handleExportGeneralInventoryXLS:$t,handleUpdateStatus:zt,handleInlineUpdate:rr,handleQuickAddRow:ze,handleDuplicateEquipment:ar,fetchHistory:ke,handleExportXLS:sr,handlePrintList:Ie,handlePrintInventoryCards:Qt,isStickerModalOpen:z,setIsStickerModalOpen:M,stickerModalItem:F,setStickerModalItem:j,handleExportPDF:nr,handleExportWord:Nt,handleSmartUpdate:pe,handlePrint:ir,handleSort:Me,handleToggleSelect:Ne,handleSelectAll:Ct,handleBulkDelete:ut,handleBulkStatusUpdate:At,handleRequestSmartUpdate:Re,handleApproveUpdate:Lt,handleBulkSmartUpdate:or,handleAutoClassifyAll:Wt,isClassifyingTypes:_,filteredEquipment:ge,statusCounts:Pt,typeCounts:Bt,rowVirtualizer:Ut,parentRef:he,totalPieces:o,totalAvailable:l,totalBroken:de,totalTypes:H,totalEstimatedValue:Oe}}function _r(r){switch(r){case"glassware":return e.jsx(Br,{size:14});case"tech":return e.jsx(Qa,{size:14});case"optics":return e.jsx(za,{size:14});case"measurement":return e.jsx(_a,{size:14});case"biology":return e.jsx(Oa,{size:14});case"tools":return e.jsx(Ma,{size:14});case"it_exao":return e.jsx(qa,{size:14});case"safety":return e.jsx(Ra,{size:14});case"furniture":return e.jsx(Ia,{size:14});default:return e.jsx(yr,{size:14})}}function Qs({isNested:r=!1}){var ge,Ut,Pt,Bt;const{t,i18n:s}=la(),{schoolName:d,directorate:m,commune:h,equipment:k,loading:E,searchTerm:v,setSearchTerm:g,filterType:b,setFilterType:c,filterStatus:N,setFilterStatus:u,filterExitStatus:f,setFilterExitStatus:z,isAddModalOpen:M,setIsAddModalOpen:F,editingEquipment:j,setEditingEquipment:A,bulkProgress:$,sortField:D,setSortField:ne,sortDirection:Q,setSortDirection:ue,qrCodeItem:Y,setQrCodeItem:X,isQRModalOpen:K,setIsQRModalOpen:ee,isQRScannerOpen:V,setIsQRScannerOpen:oe,selectedIds:le,setSelectedIds:me,fileInputRef:G,isImporting:Z,isHistoryModalOpen:re,setIsHistoryModalOpen:ae,selectedEquipHistory:te,currentEquipName:ie,isBulkUpdating:se,suggestedUpdate:xe,setSuggestedUpdate:be,isReviewModalOpen:fe,setIsReviewModalOpen:ye,isBulkConfirmOpen:Le,setIsBulkConfirmOpen:J,newEquipment:R,setNewEquipment:L,handleAddEquipment:ve,handleDeleteEquipment:_,handleImportXLS:O,handleDownloadGeneralInventoryTemplate:he,handleDownloadStarterExcelTemplate:at,handleExportGeneralInventoryXLS:ht,handleInlineUpdate:C,handleQuickAddRow:Ue,handleDuplicateEquipment:Ke,fetchHistory:wt,handlePrintList:st,handlePrintInventoryCards:ot,isStickerModalOpen:lt,setIsStickerModalOpen:jt,stickerModalItem:Pe,handleExportPDF:gt,handleExportWord:yt,handlePrint:vt,handleSort:$e,handleToggleSelect:Be,handleSelectAll:ct,handleBulkDelete:Et,handleBulkStatusUpdate:Ze,handleApproveUpdate:kt,handleBulkSmartUpdate:We,handleAutoClassifyAll:Fe,isClassifyingTypes:Xe,filteredEquipment:W,statusCounts:St,typeCounts:dt,rowVirtualizer:Te,parentRef:Wt,totalPieces:Xt,totalAvailable:Jt,totalBroken:er,totalTypes:tr,totalEstimatedValue:_t}=ys(r),{academicYear:$t,jobTitle:zt,educationLevel:rr}=Lr(),{userProfile:ze}=pa(),{openPrintPreview:ar}=Ur(),[ke,sr]=w.useState(!0),[Ie,Qt]=w.useState({}),[nr,Nt]=w.useState(!1),[pe,ir]=w.useState(!0),[Me,Ne]=w.useState(null),Ct=w.useRef(null),ut=w.useRef(!1);w.useEffect(()=>{if(!Me)return;const o=de=>{Ct.current&&!Ct.current.contains(de.target)&&Ne(null)},l=de=>{de.key==="Escape"&&Ne(null)};return document.addEventListener("mousedown",o),document.addEventListener("keydown",l),()=>{document.removeEventListener("mousedown",o),document.removeEventListener("keydown",l)}},[Me]);const At=()=>{ut.current=!1,F(!1),A(null),L({name:"",type:"glassware",typeManuallySet:!1,serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""})},Re=(o,l,de)=>{C(o,l,de);const H=`${o}_${String(l)}`;Qt(Oe=>({...Oe,[H]:!0})),setTimeout(()=>{Qt(Oe=>{const n={...Oe};return delete n[H],n})},1400)},Lt=o=>{ut.current=!!o.typeManuallySet,A(o),L({name:o.name,type:Se(o),typeManuallySet:!!o.typeManuallySet,serialNumber:o.serialNumber,status:o.status,totalQuantity:o.totalQuantity,availableQuantity:o.availableQuantity,brokenQuantity:o.brokenQuantity,supplier:o.source||o.supplier||"",location:o.location||"",notes:o.notes||"",source:o.source||o.supplier||"",price:o.price||"",registrationDate:o.registrationDate||o.foundationalInventory||"",exitDate:o.exitDate||"",foundationalInventory:o.foundationalInventory||"",decennialReview:o.decennialReview||""}),F(!0)},or=Qr(zt,ze==null?void 0:ze.grade);return e.jsxs("div",{className:B("space-y-6 max-w-7xl mx-auto pb-24 font-sans",!r&&"px-4 sm:px-6"),dir:s.language==="ar"?"rtl":"ltr",children:[!r&&e.jsx(ca,{children:e.jsx("title",{children:"سجل الوسائل التعليمية — نظام تسيير المخابر"})}),e.jsx("input",{type:"file",ref:G,onChange:O,className:"hidden",accept:".xls,.xlsx"}),e.jsxs("div",{className:"hidden print:block mb-8 border-b-2 border-black pb-6",children:[e.jsxs("div",{className:"flex justify-between items-start mb-4",children:[e.jsxs("div",{className:"text-right text-sm font-bold",children:[e.jsxs("p",{children:["مديرية التربية لولاية: ",m||"أم البواقي"]}),e.jsx("p",{children:Mt(d,h)||"المؤسسة التربوية"})]}),e.jsxs("div",{className:"text-center",children:[e.jsx("p",{className:"font-black text-base",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"font-bold text-sm",children:"وزارة التربية الوطنية"})]}),e.jsx("div",{className:"text-left text-sm font-bold",children:e.jsxs("p",{children:["السنة الدراسية: ",e.jsx("span",{dir:"ltr",children:$t||"2026/2027"})]})})]}),e.jsx("h2",{className:"text-center text-2xl font-black underline mt-6",children:t("equipment.title","سجل الوسائل التعليمية")})]}),!r&&e.jsxs("header",{className:"bg-surface-container-lowest rounded-2xl border border-outline/15 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5",children:[e.jsxs("div",{className:"space-y-1 min-w-0",children:[e.jsx("p",{className:"text-xs font-bold text-primary/75",children:t("equipment.badge","الجرد والمخزون · مخبر الوسائل التعليمية")}),e.jsx("h1",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:t("equipment.title","سجل الوسائل التعليمية")}),e.jsx("p",{className:"text-xs sm:text-sm font-medium text-on-surface/65 max-w-2xl",children:t("equipment.subtitle","إدارة وتتبع الوسائل التعليمية والأجهزة التقنية والزجاجيات وفق سجل الجرد العام")})]}),e.jsxs("div",{ref:Ct,className:"flex flex-wrap items-center gap-2.5 shrink-0",children:[e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-haspopup":"menu","aria-expanded":Me==="print",onClick:()=>Ne(o=>o==="print"?null:"print"),className:B("inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",Me==="print"?"bg-primary/10 border-primary/40 text-primary":"bg-surface border-outline/20 text-primary hover:bg-surface-container-low"),children:[e.jsx(Tt,{size:16}),e.jsx("span",{children:"الطباعة والمعاينة"}),e.jsx(Cr,{size:14,className:B("transition-transform duration-150",Me==="print"&&"rotate-180")})]}),Me==="print"&&e.jsxs("div",{role:"menu","aria-label":"خيارات الطباعة والمعاينة",className:"absolute end-0 mt-2 w-72 sm:w-80 max-h-[75vh] overflow-y-auto rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40",children:[e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),Nt(!0)},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(cr,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:"معاينة السجل الرسمي (8 أعمدة)"})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),st()},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Tt,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:t("equipment.btn_print_list","طباعة القائمة")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),ot()},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Yt,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:t("equipment.btn_print_cards","طباعة بطاقات / ملصقات الجرد")})]}),e.jsx("div",{className:"my-1.5 border-t border-outline/10"}),e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/55",children:"قوائم خاصة حسب الحالة"}),Gr.map(o=>e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),st(o.status)},className:"w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-2 min-w-0",children:[e.jsx("span",{className:B("w-2 h-2 rounded-full shrink-0",o.dotClass),"aria-hidden":"true"}),e.jsx("span",{className:"truncate",children:o.menuLabel})]}),e.jsx("span",{className:"px-1.5 py-0.5 rounded-md bg-surface-container text-[11px] font-mono tabular-nums text-on-surface/75 shrink-0",children:St[o.status]||0})]},o.status))]})]}),e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-haspopup":"menu","aria-expanded":Me==="export",onClick:()=>Ne(o=>o==="export"?null:"export"),className:B("inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",Me==="export"?"bg-primary/10 border-primary/40 text-primary":"bg-surface border-outline/20 text-primary hover:bg-surface-container-low"),children:[e.jsx(Ht,{size:16}),e.jsx("span",{children:"تصدير واستيراد"}),e.jsx(Cr,{size:14,className:B("transition-transform duration-150",Me==="export"&&"rotate-180")})]}),Me==="export"&&e.jsxs("div",{role:"menu","aria-label":"خيارات التصدير والاستيراد",className:"absolute end-0 mt-2 w-68 rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40",children:[e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/50",children:"تصدير السجل"}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),ht()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors text-start cursor-pointer",children:[e.jsx(Ht,{size:15,className:"text-emerald-600 shrink-0"}),e.jsx("span",{children:"تصدير السجل الشامل (Excel)"})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),gt()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(cr,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:t("common.export_pdf","تصدير PDF")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),yt()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300 transition-colors text-start cursor-pointer",children:[e.jsx(Ea,{size:15,className:"text-sky-600 shrink-0"}),e.jsx("span",{children:t("common.export_word","تصدير Word")})]}),e.jsx("div",{className:"my-1.5 border-t border-outline/10"}),e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/50",children:"الاستيراد والقوالب"}),e.jsxs("button",{type:"button",role:"menuitem",disabled:Z,onClick:()=>{var o;Ne(null),(o=G.current)==null||o.click()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-50 cursor-pointer",children:[e.jsx(ka,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:Z?"جاري الاستيراد...":t("common.import_xls","استيراد سجل الجرد (Excel)")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),he()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Ar,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:"تحميل نموذج Excel الشامل (كافة البيانات)"})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{Ne(null),at()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface/80 hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Ht,{size:15,className:"text-on-surface/60 shrink-0"}),e.jsx("span",{children:"تحميل قالب فارغ لإضافة وسائل جديدة"})]})]})]}),e.jsxs("div",{className:"inline-flex items-center rounded-xl border border-outline/20 bg-surface p-0.5",children:[e.jsxs("button",{type:"button",onClick:()=>oe(!0),className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer",children:[e.jsx(Dr,{size:15}),e.jsx("span",{children:t("common.scan_qr","مسح QR")})]}),e.jsx("span",{className:"h-4 w-px bg-outline/15","aria-hidden":"true"}),e.jsxs("button",{type:"button",onClick:()=>J(!0),disabled:se,className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer",children:[se?e.jsx(dr,{size:15,className:"animate-spin"}):e.jsx(ur,{size:15}),e.jsx("span",{children:t("equipment.btn_smart_update","تحديث ذكي للكل")})]}),e.jsx("span",{className:"h-4 w-px bg-outline/15","aria-hidden":"true"}),e.jsxs("button",{type:"button",onClick:()=>Fe(!0),disabled:Xe||k.length===0,title:"تصنيف جميع التجهيزات والوسائل تلقائياً حسب نوع كل جهاز",className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer",children:[Xe?e.jsx(dr,{size:15,className:"animate-spin"}):e.jsx(gr,{size:15}),e.jsx("span",{children:"تصنيف تلقائي"})]})]}),e.jsxs("button",{type:"button",onClick:()=>{ut.current=!1,A(null),L({name:"",type:"glassware",typeManuallySet:!1,serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""}),F(!0)},className:"inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer",children:[e.jsx(Vt,{size:16}),e.jsx("span",{children:t("equipment.btn_add","إضافة وسيلة")})]})]})]}),!r&&e.jsxs("section",{"aria-label":"إحصائيات سجل الوسائل التعليمية",className:"grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3",children:[e.jsxs("button",{type:"button",onClick:()=>u("all"),className:B("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",N==="all"?"border-primary/35":"border-outline/15 hover:border-primary/30"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:t("equipment.stat_types","أصناف الوسائل")}),e.jsx(gr,{size:15,className:"text-primary"})]}),e.jsx("p",{className:"text-2xl font-black text-primary font-mono tabular-nums mt-2",children:tr})]}),e.jsxs("button",{type:"button",onClick:()=>u("all"),className:"p-4 rounded-2xl border border-outline/15 hover:border-primary/30 bg-surface-container-lowest text-start transition-colors cursor-pointer",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:t("equipment.stat_total_pieces","إجمالي الكميات")}),e.jsx(yr,{size:15,className:"text-primary"})]}),e.jsx("p",{className:"text-2xl font-black text-primary font-mono tabular-nums mt-2",children:Xt})]}),e.jsxs("div",{className:"p-4 rounded-2xl border border-outline/15 bg-surface-container-lowest",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:"القيمة التقديرية"}),e.jsx(Sa,{size:15,className:"text-emerald-600 dark:text-emerald-400"})]}),e.jsx("p",{className:"text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2 truncate",children:_t>0?`${_t.toLocaleString("fr-DZ")} دج`:"قيد التسعير"})]}),e.jsxs("button",{type:"button",onClick:()=>u(N==="functional"?"all":"functional"),className:B("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",N==="functional"?"border-emerald-500/45 bg-emerald-500/[0.04]":"border-outline/15 hover:border-emerald-500/35"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:t("equipment.stat_functional","سليمة / جاهزة")}),e.jsx(Tr,{size:15,className:"text-emerald-600 dark:text-emerald-400"})]}),e.jsx("p",{className:"text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2",children:Jt})]}),e.jsxs("button",{type:"button",onClick:()=>u(N==="broken"?"all":"broken"),className:B("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",N==="broken"?"border-error/45 bg-error/[0.04]":"border-outline/15 hover:border-error/35"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:t("equipment.stat_broken","صيانة / مشطوبة")}),e.jsx(Ir,{size:15,className:"text-error"})]}),e.jsx("p",{className:"text-2xl font-black text-error font-mono tabular-nums mt-2",children:er})]})]}),e.jsxs("div",{className:"bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline/15",children:[e.jsxs("div",{className:"p-4 flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-surface-container-low/50 border-b border-outline/10",children:[e.jsxs("div",{className:"flex flex-1 flex-wrap items-center gap-2.5",children:[e.jsxs("div",{className:"relative min-w-[230px] flex-1 max-w-md group",children:[e.jsx(Pr,{className:"absolute start-3.5 top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors",size:16}),e.jsx("input",{type:"text","aria-label":"بحث في سجل الوسائل التعليمية",className:"w-full bg-surface border border-outline/15 rounded-xl ps-10 pe-8 py-2 text-xs font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"بحث بالتسمية، رقم التسجيل، المصدر، القيمة، الملاحظات...",value:v,onChange:o=>g(o.target.value)}),v&&e.jsx("button",{type:"button","aria-label":"مسح البحث",onClick:()=>g(""),className:"absolute end-2.5 top-1/2 -translate-y-1/2 text-on-surface/45 hover:text-primary p-1 cursor-pointer",children:e.jsx(bt,{size:14})})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx($a,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الصنف / التصنيف",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:b,onChange:o=>c(o.target.value),children:[e.jsx("option",{value:"all",children:"كل الأصناف والتصنيفات"}),Rt.map(o=>e.jsxs("option",{value:o.value,children:[o.label," (",dt[o.value]||0,")"]},o.value)),e.jsx("option",{value:"smart",children:"محدّث ذكياً"})]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(Ca,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الحالة",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:N,onChange:o=>u(o.target.value),children:[e.jsx("option",{value:"all",children:"كل الحالات"}),Kt.map(o=>e.jsx("option",{value:o.value,children:o.label},o.value))]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(Aa,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب وضعية التواجد",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:f,onChange:o=>z(o.target.value),children:[e.jsx("option",{value:"all",children:"الكل (الحالية + المشطوبة)"}),e.jsx("option",{value:"active",children:"المتواجدة حالياً فقط"}),e.jsx("option",{value:"exited",children:"المشطوبة / الخارجة"})]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-primary/20",children:[e.jsx(Ve,{size:14,className:"text-primary shrink-0"}),e.jsxs("select",{"aria-label":"ترتيب الجدول",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:`${D}_${Q}`,onChange:o=>{const l=o.target.value,[de,H]=l.split("_");ne(de),ue(H)},children:[e.jsx("option",{value:"serialNumber_asc",children:"رقم التسجيل (1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"رقم التسجيل (99 ← 1)"}),e.jsx("option",{value:"price_desc",children:"القيمة (الأعلى أولاً)"}),e.jsx("option",{value:"price_asc",children:"القيمة (الأدنى أولاً)"}),e.jsx("option",{value:"name_asc",children:"التسمية (أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"التسمية (ي ← أ)"}),e.jsx("option",{value:"registrationDate_desc",children:"تاريخ التكفل (الأحدث)"}),e.jsx("option",{value:"registrationDate_asc",children:"تاريخ التكفل (الأقدم)"}),e.jsx("option",{value:"totalQuantity_desc",children:"الكمية (الأكبر أولاً)"}),e.jsx("option",{value:"totalQuantity_asc",children:"الكمية (الأقل أولاً)"}),e.jsx("option",{value:"exitDate_desc",children:"تاريخ الخروج (الأحدث)"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2 justify-end shrink-0",children:[e.jsxs("button",{type:"button",onClick:Ue,className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",title:"إضافة سطر جديد فارغ مباشرة في الجدول",children:[e.jsx(Vt,{size:14}),e.jsx("span",{children:"سطر سريع"})]}),e.jsxs("button",{type:"button","aria-pressed":ke,onClick:()=>sr(!ke),className:B("inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer",ke?"bg-amber-500/12 border-amber-500/35 text-amber-800 dark:text-amber-300":"bg-surface border-outline/15 text-on-surface/65 hover:text-primary"),title:"تفعيل أو تعطيل التعديل المباشر داخل خلايا الجدول",children:[e.jsx(pr,{size:14}),e.jsx("span",{children:ke?"تعديل مباشر: مفعل":"تعديل مباشر: معطل"})]}),e.jsxs("button",{type:"button","aria-pressed":pe,onClick:()=>ir(!pe),className:B("inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer",pe?"bg-primary/10 border-primary/25 text-primary":"bg-surface border-outline/15 text-on-surface/65 hover:text-primary"),children:[e.jsx(Da,{size:14}),e.jsx("span",{children:pe?"ملائم للشاشة":"عرض موسّع"})]})]})]}),e.jsx("div",{className:B("overflow-y-auto max-h-[700px] custom-scrollbar",pe?"overflow-x-hidden w-full":"overflow-x-auto"),ref:Wt,children:e.jsxs("table",{className:B("w-full text-right border-collapse",pe?"table-fixed text-xs":"min-w-[1250px] text-xs"),children:[e.jsx("thead",{className:"sticky top-0 z-20",children:e.jsxs("tr",{className:"bg-surface-container-low text-on-surface/70 text-[11px] font-black border-b border-outline/15",children:[e.jsx("th",{className:B("py-3 text-center",pe?"w-9":"w-10"),children:e.jsx("button",{type:"button",role:"checkbox","aria-checked":le.length===W.length&&W.length>0,"aria-label":"تحديد كل الصفوف",onClick:ct,className:B("w-4 h-4 rounded border-2 cursor-pointer flex items-center justify-center transition-colors mx-auto",le.length===W.length&&W.length>0?"bg-primary border-primary text-on-primary":"border-outline/35 hover:border-primary/60"),children:le.length===W.length&&W.length>0&&e.jsx(qe,{size:10,strokeWidth:3})})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-20":"w-24",D==="serialNumber"&&"text-primary"),onClick:()=>$e("serialNumber"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"رقم التسجيل"}),D==="serialNumber"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-24":"w-28",D==="registrationDate"&&"text-primary"),onClick:()=>$e("registrationDate"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"تاريخ التكفل"}),D==="registrationDate"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-2 text-start",pe?"w-[21%]":"w-64",D==="name"&&"text-primary"),onClick:()=>$e("name"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("span",{children:"تعيين الشيء"}),D==="name"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-14":"w-16",D==="totalQuantity"&&"text-primary"),onClick:()=>$e("totalQuantity"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"الكمية"}),D==="totalQuantity"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-[10%]":"w-28",(D==="source"||D==="supplier")&&"text-primary"),onClick:()=>$e("source"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"مصدره"}),D==="source"||D==="supplier"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-20":"w-24",D==="price"&&"text-primary"),onClick:()=>$e("price"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"قیمته"}),D==="price"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-[10%]":"w-28",D==="location"&&"text-primary"),onClick:()=>$e("location"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"التعيين"}),D==="location"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-28":"w-32",D==="status"&&"text-primary"),onClick:()=>$e("status"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"الحالة"}),D==="status"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",pe?"w-20":"w-24",D==="exitDate"&&"text-primary"),onClick:()=>$e("exitDate"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"خروجه"}),D==="exitDate"?Q==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:B("py-3 text-center whitespace-nowrap px-1",pe?"w-[10%]":"w-32"),children:"ملاحظات"}),e.jsx("th",{className:B("py-3 text-center whitespace-nowrap px-1",pe?"w-28":"w-32"),children:"إجراءات"})]})}),e.jsx("tbody",{className:"divide-y divide-outline/10 relative w-full",children:E?e.jsx("tr",{children:e.jsx("td",{colSpan:12,className:"px-6 py-16 text-center",children:e.jsxs("div",{className:"flex flex-col items-center gap-3",children:[e.jsx("div",{className:"w-8 h-8 border-2 border-primary/15 border-t-primary rounded-full animate-spin"}),e.jsx("p",{className:"text-on-surface/55 font-bold text-xs",children:t("common.loading","جاري تحميل البيانات...")})]})})}):W.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:12,className:"px-6 py-16 text-center",children:e.jsxs("div",{className:"flex flex-col items-center gap-3",children:[e.jsx(yr,{size:44,className:"text-on-surface/25"}),e.jsx("p",{className:"text-sm font-black text-on-surface/70",children:t("common.empty","لا توجد وسائل تعليمية مطابقة للبحث")}),e.jsxs("button",{type:"button",onClick:Ue,className:"mt-1 bg-primary text-on-primary text-xs px-4 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer",children:[e.jsx(Vt,{size:14}),e.jsx("span",{children:"إضافة أول وسيلة الآن"})]})]})})}):e.jsxs(e.Fragment,{children:[Te.getVirtualItems().length>0&&Te.getVirtualItems()[0].start>0&&e.jsx("tr",{children:e.jsx("td",{style:{height:`${Te.getVirtualItems()[0].start}px`},colSpan:12})}),Te.getVirtualItems().map(o=>{const l=W[o.index],de=le.includes(l.id),H=l.name||l.smartNameAr||"",Oe=l.registrationDate||l.foundationalInventory||"",n=l.source||l.supplier||"";return e.jsxs("tr",{ref:Te.measureElement,"data-index":o.index,className:B("hover:bg-primary/[0.03] transition-colors group text-xs",de&&"bg-primary/[0.05]"),children:[e.jsx("td",{className:"py-2 px-1 text-center",children:e.jsx("button",{type:"button",role:"checkbox","aria-checked":de,"aria-label":`تحديد ${H}`,onClick:a=>{a.stopPropagation(),Be(l.id)},className:B("w-4 h-4 rounded border cursor-pointer flex items-center justify-center transition-colors mx-auto",de?"bg-primary border-primary text-on-primary":"border-outline/35 group-hover:border-primary/60"),children:de&&e.jsx(qe,{size:10,strokeWidth:3})})}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[ke?e.jsx("input",{type:"text",dir:"ltr","aria-label":"رقم التسجيل",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary/85 text-xs transition-colors",defaultValue:l.serialNumber||"",placeholder:"---",onBlur:a=>Re(l.id,"serialNumber",a.target.value),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_serial_${l.serialNumber||""}`):e.jsx("span",{dir:"ltr",className:"font-mono tabular-nums font-bold text-primary/85",children:l.serialNumber||"---"}),Ie[`${l.id}_serialNumber`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[ke?e.jsx("input",{type:"text",dir:"ltr","aria-label":"تاريخ التكفل",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-primary/80 text-[11px] transition-colors",defaultValue:Oe,placeholder:"DD/MM/YYYY",onBlur:a=>Re(l.id,"registrationDate",a.target.value),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_reg_${Oe}`):e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums font-semibold text-primary/80",children:Oe||"---"}),Ie[`${l.id}_registrationDate`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-2 text-start relative",children:[(()=>{const a=Se(l),i=ft(a),p=ga(a);return ke?e.jsxs("div",{className:"flex flex-col gap-1 w-full",children:[e.jsxs("div",{className:"flex items-center gap-1.5 w-full",children:[e.jsx("span",{className:"text-primary/60 shrink-0",title:i,children:_r(a)}),e.jsx("input",{type:"text","aria-label":"تعيين الشيء",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1.5 py-0.5 font-bold text-primary text-xs transition-colors truncate focus:truncate-none",defaultValue:H,placeholder:"اسم الوسيلة...",onBlur:x=>Re(l.id,"name",x.target.value),onKeyDown:x=>{x.key==="Enter"&&x.currentTarget.blur()}},`${l.id}_name_${H}`)]}),e.jsxs("div",{className:"flex items-center gap-1 ps-5",children:[e.jsx("select",{"aria-label":"الصنف / التصنيف",value:a,onChange:x=>Re(l.id,"type",x.target.value),className:B("max-w-full rounded-md border px-1.5 py-0.5 text-[10px] font-bold outline-none cursor-pointer transition-colors",p),children:Rt.map(x=>e.jsx("option",{value:x.value,className:"bg-surface text-on-surface",children:x.label},x.value))}),Ie[`${l.id}_type`]&&e.jsx(qe,{size:10,className:"text-emerald-600 shrink-0"})]})]}):e.jsxs("div",{className:"flex flex-col gap-0.5 min-w-0",children:[e.jsxs("div",{className:"flex items-center gap-1.5 truncate",children:[e.jsx("span",{className:"text-primary/60 shrink-0",title:i,children:_r(a)}),e.jsx("span",{className:"font-bold text-primary truncate",title:H,children:H})]}),e.jsx("div",{className:"ps-5",children:e.jsx("span",{className:B("inline-block rounded-md border px-1.5 py-0.5 text-[10px] font-bold",p),children:i})})]})})(),Ie[`${l.id}_name`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[ke?e.jsx("input",{type:"number",min:"0","aria-label":"الكمية",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary text-xs transition-colors",defaultValue:l.totalQuantity,onBlur:a=>Re(l.id,"totalQuantity",Number(a.target.value)||0),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_qty_${l.totalQuantity}`):e.jsx("span",{className:"font-mono tabular-nums font-bold text-primary text-xs",children:l.totalQuantity}),Ie[`${l.id}_totalQuantity`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[ke?e.jsx("input",{type:"text","aria-label":"مصدره",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate",defaultValue:n,placeholder:"المصدر...",onBlur:a=>Re(l.id,"source",a.target.value),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_src_${n}`):e.jsx("span",{className:"font-medium text-on-surface/75 text-[11px] truncate block",title:n||"---",children:n||"---"}),Ie[`${l.id}_source`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[ke?e.jsx("input",{type:"text",dir:"ltr","aria-label":"القيمة",className:"w-full bg-emerald-500/5 hover:bg-emerald-500/10 focus:bg-surface border border-emerald-500/15 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 text-[11px] transition-colors truncate",defaultValue:l.price||"",placeholder:"القيمة...",onBlur:a=>Re(l.id,"price",a.target.value),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_price_${l.price||""}`):e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 truncate block",children:l.price||"---"}),Ie[`${l.id}_price`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[ke?e.jsx("input",{type:"text","aria-label":"التعيين",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate",defaultValue:l.location||"",placeholder:"الموقع...",onBlur:a=>Re(l.id,"location",a.target.value),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_loc_${l.location||""}`):e.jsx("span",{className:"font-medium text-on-surface/75 text-[11px] truncate block",title:l.location||"---",children:l.location||"---"}),Ie[`${l.id}_location`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[e.jsxs("select",{"aria-label":`حالة ${H}`,className:B("w-full rounded-lg px-1 py-1 text-[11px] font-bold border transition-colors cursor-pointer text-center",l.status==="maintenance"?"bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300":l.status==="needs_inspection"?"bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300":l.status==="reserved"?"bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300":l.status==="in_storage"?"bg-slate-500/10 border-slate-500/25 text-slate-700 dark:text-slate-300":l.status==="missing"?"bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-300":l.status==="written_off"?"bg-zinc-500/10 border-zinc-500/30 text-zinc-700 dark:text-zinc-300":l.status==="broken"?"bg-error/10 border-error/25 text-error":"bg-primary/5 border-primary/15 text-primary"),value:l.status||"functional",onChange:a=>Re(l.id,"status",a.target.value),children:[e.jsx("option",{value:"functional",children:"سليم"}),e.jsx("option",{value:"maintenance",children:"صيانة"}),e.jsx("option",{value:"needs_inspection",children:"يحتاج فحص"}),e.jsx("option",{value:"reserved",children:"محجوز / قيد الاستخدام"}),e.jsx("option",{value:"in_storage",children:"في المخزن"}),e.jsx("option",{value:"broken",children:"تالف / مقترح للإسقاط"}),e.jsx("option",{value:"missing",children:"مفقود"}),e.jsx("option",{value:"written_off",children:"إسقاط"})]}),Ie[`${l.id}_status`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[ke?e.jsx("input",{type:"text",dir:"ltr","aria-label":"خروجه",className:B("w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-[11px] transition-colors truncate",l.exitDate&&l.exitDate!=="---"&&l.exitDate!=="-"?"text-error font-bold bg-error/5":"text-on-surface/60"),defaultValue:l.exitDate||"",placeholder:"---",onBlur:a=>Re(l.id,"exitDate",a.target.value),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_exit_${l.exitDate||""}`):e.jsx("span",{dir:"ltr",className:B("text-[11px] font-mono tabular-nums font-semibold block truncate",l.exitDate&&l.exitDate!=="---"&&l.exitDate!=="-"?"text-error font-bold":"text-on-surface/45"),children:l.exitDate||"---"}),Ie[`${l.id}_exitDate`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1.5 text-start relative",children:[ke?e.jsx("input",{type:"text","aria-label":"ملاحظات",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-[11px] text-on-surface/75 transition-colors truncate focus:truncate-none",defaultValue:l.notes||"",placeholder:"ملاحظات...",onBlur:a=>Re(l.id,"notes",a.target.value),onKeyDown:a=>{a.key==="Enter"&&a.currentTarget.blur()}},`${l.id}_notes_${l.notes||""}`):e.jsx("span",{className:"text-[11px] text-on-surface/60 truncate block",title:l.notes||"---",children:l.notes||"---"}),Ie[`${l.id}_notes`]&&e.jsx(qe,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsx("td",{className:"py-2 px-1 text-center",children:e.jsxs("div",{className:"flex items-center justify-center gap-0.5 opacity-85 group-hover:opacity-100 transition-opacity",children:[e.jsx("button",{type:"button",onClick:()=>Lt(l),"aria-label":`تعديل ${H}`,title:"تعديل تفصيلي",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(pr,{size:13})}),e.jsx("button",{type:"button",onClick:()=>Ke(l),"aria-label":`نسخ ${H}`,title:"نسخ برقم تسجيل جديد",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Ta,{size:13})}),e.jsx("button",{type:"button",onClick:()=>{X(l),ee(!0)},"aria-label":`رمز QR لـ ${H}`,title:"رمز الاستجابة السريعة QR",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Dr,{size:13})}),l.type==="glassware"?e.jsx("button",{type:"button",onClick:async()=>{const a=La(l.name||l.smartNameAr||"",l.smartNameAr||l.name),i=await Ua({schoolName:d,directorate:m,commune:h,academicYear:$t,jobTitle:zt,userGrade:ze==null?void 0:ze.grade,educationLevel:(ze==null?void 0:ze.educationLevel)||rr});ar(Pa({items:[{id:l.id,nameAr:l.name||l.smartNameAr||"",designationFr:a.designationFr,type:a.type,unit:"قطعة",quantity:Number(l.totalQuantity)||1,status:l.status==="broken"||l.status==="written_off"?"مكسورة":l.status==="missing"?"مفقودة":l.status==="maintenance"||l.status==="needs_inspection"?"تحتاج إصلاح":"جيدة",location:l.location||a.defaultLocation,notes:l.notes||a.careAndSafety}],schoolInfo:i,title:`بطاقة مخزون زجاجية — ${l.name||l.smartNameAr||""}`}))},"aria-label":`بطاقة مخزون لـ ${H}`,title:"طباعة بطاقة مخزون الزجاجية",className:"p-1.5 text-sky-600 hover:text-sky-700 hover:bg-sky-500/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Br,{size:13})}):e.jsx("button",{type:"button",onClick:()=>ot(l),"aria-label":`ملصق جرد لـ ${H}`,title:"طباعة ملصق الجرد والتعريف",className:"p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Yt,{size:13})}),e.jsx("button",{type:"button",onClick:()=>vt(l),"aria-label":`طباعة بطاقة ${H}`,title:"طباعة بطاقة تقنية فردية",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Tt,{size:13})}),e.jsx("button",{type:"button",onClick:()=>wt(l.id,H),"aria-label":`سجل صيانة ${H}`,title:"سجل الصيانة والحركات",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(mr,{size:13})}),e.jsx("button",{type:"button",onClick:()=>_(l.id,l.name),"aria-label":`حذف ${H}`,title:"حذف الصنف",className:"p-1.5 text-error/70 hover:text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Rr,{size:13})})]})})]},l.id)}),Te.getVirtualItems().length>0&&Te.getTotalSize()-(((Ut=(ge=Te.getVirtualItems())==null?void 0:ge.at(-1))==null?void 0:Ut.end)||0)>0&&e.jsx("tr",{children:e.jsx("td",{style:{height:`${Te.getTotalSize()-(((Bt=(Pt=Te.getVirtualItems())==null?void 0:Pt.at(-1))==null?void 0:Bt.end)||0)}px`},colSpan:12})})]})})]})})]}),e.jsx(Ge,{children:le.length>0&&e.jsxs(Ee.div,{initial:{y:80,opacity:0},animate:{y:0,opacity:1},exit:{y:80,opacity:0},className:"fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-secondary text-white px-5 py-3 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 w-[calc(100vw-2rem)] max-w-2xl border border-white/15",children:[e.jsxs("span",{className:"text-xs font-black font-mono tabular-nums",children:[le.length," صنف محدد"]}),e.jsxs("div",{className:"flex items-center gap-2 flex-wrap",children:[e.jsxs("button",{type:"button",onClick:()=>Ze("functional"),className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-100 hover:bg-emerald-600 hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Tr,{size:13}),e.jsx("span",{children:"سليم"})]}),e.jsxs("button",{type:"button",onClick:()=>Ze("broken"),className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Ir,{size:13}),e.jsx("span",{children:"تالف"})]}),e.jsxs("select",{"aria-label":"تغيير الحالة الجماعية",className:"px-2.5 py-1.5 rounded-lg bg-white/15 text-white border border-white/20 text-xs font-bold cursor-pointer focus:outline-none",value:"",onChange:o=>{o.target.value&&Ze(o.target.value)},children:[e.jsx("option",{value:"",className:"text-zinc-900",children:"تغيير الحالة إلى..."}),Kt.map(o=>e.jsx("option",{value:o.value,className:"text-zinc-900",children:o.label},o.value))]}),e.jsxs("button",{type:"button",onClick:()=>{const o=k.filter(de=>le.includes(de.id));if(o.length===0)return;const l=Zt(o,{schoolName:d,directorate:m,commune:h,academicYear:$t});It(l,`وسائل_تعليمية_محددة_${Date.now()}.xlsx`)},className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Ar,{size:13}),e.jsx("span",{children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:Et,className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Rr,{size:13}),e.jsx("span",{children:"حذف"})]}),e.jsx("button",{type:"button",onClick:()=>me([]),"aria-label":"إلغاء التحديد",className:"p-1.5 hover:bg-white/15 rounded-lg transition-colors cursor-pointer",children:e.jsx(bt,{size:16})})]})]})}),e.jsx(Ge,{children:M&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"equip-modal-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-4",children:[e.jsx(Ee.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:At,className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-outline/15",children:[e.jsxs("div",{className:"px-6 py-4 flex justify-between items-center bg-surface-container-low border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary rounded-xl text-on-primary",children:j?e.jsx(pr,{size:20}):e.jsx(Vt,{size:20})}),e.jsxs("div",{children:[e.jsx("h2",{id:"equip-modal-title",className:"text-lg font-black text-primary",children:j?t("equipment.modal_edit_title","تعديل بيانات الوسيلة"):t("equipment.modal_add_title","إضافة وسيلة تعليمية جديدة")}),e.jsx("p",{className:"text-on-surface/60 text-xs font-medium",children:j?"تحديث بيانات الوسيلة التعليمية أو الجهاز المخبري":"أدخل بيانات الوسيلة التعليمية الجديدة لإدراجها في سجل الجرد"})]})]}),e.jsx("button",{type:"button","aria-label":"إغلاق النافذة",onClick:At,className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(bt,{size:20})})]}),e.jsx("div",{className:"max-h-[75vh] overflow-y-auto custom-scrollbar",children:e.jsxs("form",{onSubmit:ve,className:"p-6 grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"تعيين الشيء / اسم الوسيلة"}),e.jsx("input",{required:!0,className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"مثال: مجهر ضوئي، بيشر 250مل...",value:R.name,onChange:o=>{const l=o.target.value;if(!j&&!ut.current){const de=qt({name:l});L({...R,name:l,type:de,typeManuallySet:!1})}else L({...R,name:l})}})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:t("equipment.field_type","الصنف / التصنيف")}),e.jsx("select",{"aria-label":"الصنف / التصنيف",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:R.type||"other",onChange:o=>{ut.current=!0,L({...R,type:o.target.value,typeManuallySet:!0})},children:Rt.map(o=>e.jsx("option",{value:o.value,children:o.label},o.value))})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"رقم التسجيل / رقم الجرد"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"رقم القيد في سجل الجرد العام",value:R.serialNumber,onChange:o=>L({...R,serialNumber:o.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"تاريخ التكفل بالتسجيل"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"DD/MM/YYYY",value:R.registrationDate||R.foundationalInventory||"",onChange:o=>L({...R,registrationDate:o.target.value,foundationalInventory:o.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"مصدره / الممون"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"ميزانية المؤسسة، وزارة التربية، هبة...",value:R.source||R.supplier||"",onChange:o=>L({...R,source:o.target.value,supplier:o.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"قیمته (دج)"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"45000.00 دج",value:R.price||"",onChange:o=>L({...R,price:o.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"التعيين / مكان التواجد"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"مخبر العلوم الطبيعية، مخبر الفيزياء...",value:R.location,onChange:o=>L({...R,location:o.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:t("equipment.field_status","الحالة التشغيلية")}),e.jsxs("select",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:R.status||"functional",onChange:o=>L({...R,status:o.target.value}),children:[e.jsx("option",{value:"functional",children:"سليم / نشط"}),e.jsx("option",{value:"maintenance",children:"قيد الصيانة"}),e.jsx("option",{value:"needs_inspection",children:"يحتاج فحص"}),e.jsx("option",{value:"reserved",children:"محجوز / قيد الاستخدام"}),e.jsx("option",{value:"in_storage",children:"في المخزن"}),e.jsx("option",{value:"broken",children:"تالف / مقترح للإسقاط"}),e.jsx("option",{value:"missing",children:"مفقود"}),e.jsx("option",{value:"written_off",children:"إسقاط"})]})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"خروجه (تاريخ أو سند الإسقاط)"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"اتركه فارغاً إذا كان الصنف نشطاً",value:R.exitDate||"",onChange:o=>L({...R,exitDate:o.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:t("equipment.field_quantity","إجمالي الكمية")}),e.jsx("input",{type:"number",required:!0,min:"0",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:R.totalQuantity,onChange:o=>{const l=Number(o.target.value)||0;L({...R,totalQuantity:l,availableQuantity:Math.max(0,l-(R.brokenQuantity||0))})}})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"الكمية التالفة"}),e.jsx("input",{type:"number",min:"0",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:R.brokenQuantity,onChange:o=>{const l=Number(o.target.value)||0;L({...R,brokenQuantity:l,availableQuantity:Math.max(0,(R.totalQuantity||0)-l)})}})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:t("inventory_cards.col_decennial","المراجعة العشرية")}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"بيانات المراجعة العشرية",value:R.decennialReview,onChange:o=>L({...R,decennialReview:o.target.value})})]}),e.jsxs("div",{className:"col-span-full space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:t("equipment.field_notes","ملاحظات")}),e.jsx("textarea",{rows:3,className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none",placeholder:"أي ملاحظات إضافية...",value:R.notes,onChange:o=>L({...R,notes:o.target.value})})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center justify-end gap-2.5 pt-2 border-t border-outline/10",children:[e.jsx("button",{type:"button",onClick:At,className:"px-5 py-2.5 rounded-xl bg-surface-container-low text-on-surface/70 text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"submit",className:"px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:j?t("common.save","حفظ التعديلات"):"تأكيد إضافة الوسيلة"})]})]})})]})]})}),e.jsx(Ge,{children:re&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"history-modal-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-4",children:[e.jsx(Ee.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>ae(!1),className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-2xl rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-hidden flex flex-col border border-outline/15",children:[e.jsxs("div",{className:"flex justify-between items-center pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary/10 rounded-xl text-primary",children:e.jsx(mr,{size:20})}),e.jsxs("div",{children:[e.jsx("h2",{id:"history-modal-title",className:"text-lg font-black text-primary",children:"سجل الصيانة والحركات"}),e.jsx("p",{className:"text-on-surface/60 text-xs font-bold",children:ie})]})]}),e.jsx("button",{type:"button","aria-label":"إغلاق سجل الحركات",onClick:()=>ae(!1),className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(bt,{size:20})})]}),e.jsx("div",{className:"flex-1 overflow-y-auto pt-4 space-y-3 custom-scrollbar",children:te.length===0?e.jsxs("div",{className:"flex flex-col items-center gap-3 py-16 text-on-surface/35",children:[e.jsx(mr,{size:48}),e.jsx("p",{className:"text-sm font-bold",children:"لا يوجد سجل حركات أو صيانة لهذه الوسيلة"})]}):te.map(o=>e.jsxs("div",{className:"p-4 rounded-xl bg-surface-container-low/60 border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex justify-between items-center gap-2 text-xs",children:[e.jsx("span",{className:"font-black text-primary",children:_e(o.newStatus)}),e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums text-on-surface/55",children:Za(o.date)})]}),e.jsx("p",{className:"text-xs text-on-surface/80 font-medium leading-relaxed",children:o.note})]},o.id))})]})]})}),e.jsx(Ge,{children:K&&Y&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"qr-modal-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(Ee.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>ee(!1),className:"absolute inset-0 bg-black/55 backdrop-blur-xs"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.95,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.95,y:16},className:"relative bg-surface w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-outline/15 p-6 flex flex-col items-center gap-5",children:[e.jsxs("div",{className:"text-center space-y-1",children:[e.jsx("h2",{id:"qr-modal-title",className:"text-lg font-black text-primary",children:Y.name||Y.smartNameAr}),e.jsx("p",{dir:"ltr",className:"text-xs font-mono tabular-nums text-on-surface/60 font-bold",children:Y.serialNumber||"بدون رقم تسجيل"})]}),e.jsx("div",{className:"bg-white p-4 rounded-2xl border border-outline/15",children:e.jsx(zr,{value:JSON.stringify({id:Y.id,type:"equipment",name:Y.name}),size:184,level:"M"})}),e.jsxs("div",{className:"w-full space-y-2.5",children:[e.jsxs("button",{type:"button",onClick:()=>{ot(Y),ee(!1)},className:"w-full bg-primary text-on-primary py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors cursor-pointer",children:[e.jsx(Yt,{size:15}),e.jsx("span",{children:"معاينة وطباعة ملصق الجرد"})]}),e.jsx("button",{type:"button",onClick:()=>ee(!1),className:"w-full py-2.5 rounded-xl border border-outline/20 text-xs font-bold text-on-surface/75 hover:bg-surface-container-low transition-colors cursor-pointer",children:"إغلاق"})]})]})]})}),e.jsx(Ge,{children:Le&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"bulk-smart-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(Ee.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>J(!1),className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},exit:{opacity:0,scale:.96},className:"relative bg-surface w-full max-w-md rounded-2xl border border-outline/15 shadow-2xl p-6 text-center space-y-4",children:[e.jsx("div",{className:"w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto text-primary",children:e.jsx(ur,{size:24})}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("h2",{id:"bulk-smart-title",className:"text-lg font-black text-primary",children:"تحديث ذكي شامل للوسائل التعليمية"}),e.jsx("p",{className:"text-on-surface/70 text-xs font-medium leading-relaxed",children:"سيقوم النظام بتحسين المسميات والأوصاف العلمية لجميع الوسائل المسجلة في القائمة. هل تود المتابعة؟"})]}),e.jsxs("div",{className:"flex gap-2.5 pt-2",children:[e.jsx("button",{type:"button",onClick:()=>J(!1),className:"flex-1 bg-surface-container-low text-on-surface/75 py-2.5 rounded-xl text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"button",onClick:We,className:"flex-1 bg-primary text-on-primary py-2.5 rounded-xl text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:"تأكيد التحديث"})]})]})]})}),e.jsx(Ge,{children:fe&&xe&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"review-smart-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(Ee.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},exit:{opacity:0,scale:.96},className:"relative bg-surface w-full max-w-lg rounded-2xl border border-outline/15 shadow-2xl p-6 space-y-5",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary/10 rounded-xl text-primary",children:e.jsx(ur,{size:20})}),e.jsx("h2",{id:"review-smart-title",className:"text-lg font-black text-primary",children:"اقتراح تحسين بيانات الوسيلة"})]}),e.jsxs("div",{className:"space-y-3",children:[e.jsxs("div",{className:"p-4 bg-surface-container-low rounded-xl border border-outline/10",children:[e.jsx("p",{className:"text-[11px] font-bold text-primary/65 mb-1",children:"الاسم المقترح"}),e.jsx("p",{className:"text-base font-black text-primary",children:xe.smartNameAr})]}),e.jsxs("div",{className:"p-4 bg-surface-container-low rounded-xl border border-outline/10",children:[e.jsx("p",{className:"text-[11px] font-bold text-primary/65 mb-1",children:"الوصف المقترح"}),e.jsx("p",{className:"text-xs font-medium text-on-surface/80 leading-relaxed",children:xe.smartDescriptionAr})]})]}),e.jsxs("div",{className:"flex gap-2.5",children:[e.jsx("button",{type:"button",onClick:()=>{ye(!1),be(null)},className:"flex-1 bg-surface-container-low text-on-surface/75 py-2.5 rounded-xl text-xs font-bold cursor-pointer",children:"تجاهل"}),e.jsx("button",{type:"button",onClick:kt,className:"flex-1 bg-primary text-on-primary py-2.5 rounded-xl text-xs font-black hover:bg-primary/90 cursor-pointer",children:"اعتماد التحديث"})]})]})]})}),e.jsx(Ge,{children:se&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-label":"تقدم التحديث الذكي",className:"fixed inset-0 z-[105] flex items-center justify-center p-4",children:[e.jsx("div",{className:"absolute inset-0 bg-black/45 backdrop-blur-xs"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},className:"relative bg-surface p-8 rounded-2xl border border-outline/15 shadow-2xl text-center max-w-sm w-full space-y-4",children:[e.jsx(dr,{className:"w-10 h-10 text-primary mx-auto animate-spin"}),e.jsxs("div",{children:[e.jsx("h2",{className:"text-lg font-black text-primary",children:"جاري التحديث الذكي"}),e.jsx("p",{className:"text-on-surface/65 text-xs font-medium mt-1",children:"يرجى عدم إغلاق الصفحة حتى اكتمال المعالجة"})]}),e.jsx("div",{className:"h-2.5 bg-surface-container-low rounded-full overflow-hidden",children:e.jsx("div",{className:"h-full bg-primary transition-all duration-300",style:{width:`${$.total>0?$.current/$.total*100:0}%`}})}),e.jsxs("p",{className:"text-xs font-mono tabular-nums font-bold text-primary",children:[$.current," / ",$.total]})]})]})}),e.jsx(Ge,{children:V&&e.jsx(ma,{onClose:()=>oe(!1),onScan:o=>{oe(!1);let l=o;try{const H=JSON.parse(o);if(H.id)l=H.id;else if(H.inv){const Oe=k.find(n=>n.serialNumber===H.inv);Oe&&(l=Oe.id)}}catch{o.startsWith("APP_ID_")&&(l=o.split("_").slice(2,-1).join("_"))}g(l);const de=k.find(H=>H.id===l||H.id===o);de?Lt(de):P("عذراً، لم يتم العثور على الوسيلة بهذه الشيفرة.","warning")}})}),e.jsx(Ge,{children:nr&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"official-registry-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6",children:[e.jsx(Ee.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>Nt(!1),className:"absolute inset-0 bg-black/55 backdrop-blur-xs"}),e.jsxs(Ee.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-6xl max-h-[92vh] rounded-2xl shadow-2xl overflow-hidden border border-outline/15 flex flex-col",children:[e.jsxs("div",{className:"px-5 py-4 bg-surface-container-low border-b border-outline/10 flex flex-wrap justify-between items-center gap-3 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary text-on-primary rounded-xl",children:e.jsx(cr,{size:18})}),e.jsxs("div",{children:[e.jsx("h2",{id:"official-registry-title",className:"text-base sm:text-lg font-black text-primary",children:"سجل الوسائل التعليمية — الجرد العام الرسمي"}),e.jsx("p",{className:"text-xs text-on-surface/60 font-medium",children:"النموذج الوزاري المعتمد وفق التشريع المدرسي الجزائري (8 أعمدة رسمية)"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{type:"button",onClick:ht,className:"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-colors cursor-pointer",children:[e.jsx(Ht,{size:14}),e.jsx("span",{children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:()=>{Nt(!1),st()},className:"inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold transition-colors cursor-pointer",children:[e.jsx(Tt,{size:14}),e.jsx("span",{children:"معاينة وطباعة السجل"})]}),e.jsx("button",{type:"button","aria-label":"إغلاق المعاينة الرسمية",onClick:()=>Nt(!1),className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(bt,{size:18})})]})]}),e.jsxs("div",{className:"p-5 sm:p-8 overflow-y-auto flex-1 custom-scrollbar bg-surface",children:[e.jsxs("div",{className:"border-b-2 border-primary pb-5 mb-6",children:[e.jsxs("div",{className:"flex flex-col md:flex-row justify-between items-center md:items-start gap-3 text-xs font-bold text-on-surface",children:[e.jsxs("div",{className:"text-right space-y-1",children:[e.jsx("p",{children:"وزارة التربية الوطنية"}),e.jsxs("p",{children:["مديرية التربية لولاية: ",m||"أم البواقي"]}),e.jsx("p",{children:Mt(d,h)||"المؤسسة التربوية"})]}),e.jsxs("div",{className:"text-center space-y-1",children:[e.jsx("p",{className:"font-black text-sm text-primary",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-xs text-on-surface/60",children:"نظام رقمنة سجلات المخابر المدرسية"})]}),e.jsxs("div",{className:"text-left text-xs space-y-1",children:[e.jsxs("p",{children:["التاريخ:"," ",e.jsx("span",{dir:"ltr",className:"font-mono tabular-nums",children:new Date().toLocaleDateString("ar-DZ")})]}),e.jsxs("p",{children:["عدد الأصناف:"," ",e.jsx("span",{className:"font-mono tabular-nums font-black text-primary",children:W.length})]})]})]}),e.jsx("div",{className:"text-center mt-5",children:e.jsx("h3",{className:"text-lg sm:text-xl font-black text-primary underline underline-offset-8",children:"سجل الوسائل التعليمية — الجرد العام للمؤسسة"})})]}),e.jsx("div",{className:"overflow-x-auto rounded-xl border border-outline/25",children:e.jsxs("table",{className:"w-full text-center border-collapse text-xs",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-surface-container-low border-b border-outline/25 font-black text-primary",children:[e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-16",children:"رقم التسجيل"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"تاريخ التكفل بالتسجيل"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-3 text-start w-72",children:"تعيين الشيء"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-36",children:"مصدره"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"قیمته"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-32",children:"التعيين"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"خروجه"}),e.jsx("th",{className:"py-3 px-3 text-start",children:"ملاحظات"})]})}),e.jsx("tbody",{className:"divide-y divide-outline/15",children:W.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:8,className:"py-12 text-center text-on-surface/50 font-bold",children:"لا توجد بيانات مسجلة حالياً"})}):W.map((o,l)=>e.jsxs("tr",{className:"hover:bg-primary/[0.02]",children:[e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-primary",children:o.serialNumber||(l+1).toString().padStart(2,"0")}),e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums text-[11px] font-semibold",children:o.registrationDate||o.foundationalInventory||"---"}),e.jsxs("td",{className:"border-e border-outline/15 py-2.5 px-3 text-start font-bold text-on-surface",children:[o.name||o.smartNameAr," ",o.totalQuantity>1?`(الكمية: ${o.totalQuantity})`:""]}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px]",children:o.source||o.supplier||"---"}),e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-[11px]",children:o.price||"---"}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px]",children:o.location||"مخبر العلوم"}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px] font-bold text-error",children:o.exitDate||"---"}),e.jsx("td",{className:"py-2.5 px-3 text-start text-[11px] text-on-surface/70",children:o.notes||"---"})]},o.id))})]})}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs font-black pt-8 pb-2 text-on-surface",children:[e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsx("p",{className:"mb-10",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]}),e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsxs("p",{className:"mb-10",children:[or," / الأستاذ المشرف"]}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]}),e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsx("p",{className:"mb-10",children:"مدير المؤسسة التربوية"}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]})]})]})]})]})}),lt&&e.jsx(ss,{isOpen:lt,onClose:()=>jt(!1),equipment:W.filter(o=>Se(o)!=="glassware"),selectedItem:Pe&&Se(Pe)!=="glassware"?Pe:null,selectedIds:le,schoolInfo:{schoolName:d,commune:h,directorate:m}})]})}export{Qs as default};
