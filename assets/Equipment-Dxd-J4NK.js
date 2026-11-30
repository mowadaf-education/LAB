const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./equipment-DruvGj9L.js","./hybridCollection-rqAnw39D.js","./index-Cx7-3iZj.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-CShnEzbn.js","./vendor-firebase-V1xyB863.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-CxTvDrXt.js","./index-D0eAYQob.css"])))=>i.map(i=>d[i]);
import{w as Wr,k as Xr,r as d,j as e,v as Jr,u as es,h as ts,H as rs}from"./vendor-react-6z4eij2j.js";import{Q as Or}from"./index-B5V1gsIG.js";import{p as Mt,A as Je,m as be,t as Nr,D as _t,l as ss,r as _r,u as Lr,k as Mr,q as A,v as as,P as jr,g as ns,a as is,d as O}from"./index-Cx7-3iZj.js";import{Q as os}from"./QRScanner-CDnplwv2.js";import{aW as Yt,l as ls,$ as Lt,X as ht,au as zr,ap as cs,g as Ur,an as ds,ao as us,at as ps,ag as wr,n as ur,a5 as pr,ar as ms,aI as xs,as as Er,aj as kr,_ as Sr,S as mr,aJ as Kt,P as Ir,aX as bs,aY as Cr,T as $r,aZ as fs,C as hs,a_ as gs,a$ as We,aT as xr,b0 as ys,j as ze,b1 as st,b2 as at,Z as Dr,B as br,k as vs,b3 as fr,Y as Ar}from"./vendor-icons-CxTvDrXt.js";import{G as Ns,s as js,f as ws,r as Es,c as ks}from"./glasswareStockCardPrintService-_NyI3HZE.js";import{g as Ue,c as Ss,a as Is,f as Cs,E as $s,b as Tr}from"./equipmentStatusPrint-CxRz6rCw.js";import{_ as De,u as Ae,w as Zt,r as Ds}from"./vendor-pdf-xlsx-CShnEzbn.js";import{D as As,E as Ts,I as Rs,n as qs}from"./vendor-firebase-V1xyB863.js";import{u as Os}from"./index-DFRzkOUW.js";import{u as _s}from"./useSqlCollection-KYAkcM6j.js";import{e as hr,g as gr}from"./geminiService-CYaR4L3C.js";import{logActivity as Et,LogAction as kt,LogModule as St}from"./loggingService-BMtQ9Ej0.js";import{g as yr,e as v,f as Qr,s as Rr,a as Ls}from"./equipmentSort-DOwUc1pj.js";import"./vendor-charts-Cu8ARVQL.js";import"./chemicalStockCardPrintService-7sFlbY4A.js";import"./chemicals-cRUsv7Cl.js";import"./index-BjCvklyA.js";function Ms(l){if(l.category&&l.category.trim())return l.category.trim();const i=(l.smartNameAr||l.name||"").toLowerCase();return i.includes("مجهر")||i.includes("عدسة")||i.includes("موشور")||i.includes("مرآة")||i.includes("منظار")?"عتاد بصري ومجهري":i.includes("مولد")||i.includes("فولطمتر")||i.includes("أمبيرمتر")||i.includes("راسم")||i.includes("مقاومة")||i.includes("وشيعة")||i.includes("مكثفة")?"أجهزة كهربائية وإلكترونية":i.includes("ميزان")||i.includes("ثرمومتر")||i.includes("محرار")||i.includes("دينامومتر")||i.includes("بارومتر")?"أجهزة قياس ومعايرة":i.includes("أنبوب")||i.includes("بيشر")||i.includes("حوجلة")||i.includes("مخبار")||i.includes("دورق")||i.includes("قمع")||l.type==="glassware"?"زجاجيات وأدوات مخبرية":i.includes("مجسم")||i.includes("هيكل")||i.includes("كرة أرضية")||i.includes("لوحة")?"وسائل إيضاح ومجسمات":i.includes("منبع")||i.includes("مسخن")||i.includes("طرد مركزي")||i.includes("حمام مائي")?"تجهيزات مخبرية عامة":l.type==="tech"?"أجهزة وتجهيزات تقنية":"عتاد وأدوات مخبرية"}function zs(l,i=64){try{return Wr.renderToStaticMarkup(Xr.createElement(Or,{value:l,size:i,level:"M",includeMargin:!1}))}catch{return`<div style="width:${i}px;height:${i}px;border:1px solid #000;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:bold;">QR</div>`}}function Us(l,i=140,g=24){const T=(l||"INV-001").toUpperCase().replace(/[^A-Z0-9-]/g,"")||"INV-001",E=[2,1,2,1,3,1,1,2,1,3,2,1];for(let b=0;b<T.length;b++){const j=T.charCodeAt(b);E.push(j%3+1),E.push((j>>1)%2+1),E.push((j>>2)%3+1),E.push((j>>3)%2+1)}E.push(2,1,3,1,2);const f=E.reduce((b,j)=>b+j,0),L=i/f;let K=0,S="";for(let b=0;b<E.length;b++){const j=E[b]*L;b%2===0&&(S+=`<rect x="${K.toFixed(2)}" y="0" width="${j.toFixed(2)}" height="${g}" fill="#000000" />`),K+=j}return`
    <svg width="${i}" height="${g}" viewBox="0 0 ${i} ${g}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
      ${S}
    </svg>
  `}function Qs(l){const{items:i=[],schoolName:g="المؤسسة التربوية",commune:T="",directorate:E="",laboratoryName:f="مخبر العلوم الفيزيائية و العلوم الطبيعية",preset:L="standard_8",includeQrCode:K=!0,includeBarcode:S=!0,includeMinistryHeader:b=!0,includeSchoolName:j=!0,includeLocation:M=!0,includeDate:c=!0,includeStatusBadge:_=!0,includeWarningNotice:ye=!0,cutGuides:et=!0,colorMode:ve="color",copiesPerItem:Ee=1}=l,$=ve==="bw",C=ve==="grayscale",ee=[],D=Math.max(1,Math.min(20,Ee||1));i.forEach(R=>{for(let W=0;W<D;W++)ee.push(R)});const G=Mt(g,T);let Y=2,te="65mm",ne=64,z=145,ke=20,Q="11.5pt",fe="12pt",Z="8pt",P="6mm";L==="compact_18"?(Y=3,te="44mm",ne=46,z=110,ke=16,Q="9.5pt",fe="10pt",Z="6.8pt",P="5mm"):L==="mini_24"?(Y=3,te="34mm",ne=36,z=85,ke=12,Q="8pt",fe="8.5pt",Z="6pt",P="4mm"):L==="single"&&(Y=1,te="80mm",ne=82,z=180,ke=26,Q="14pt",fe="15pt",Z="10pt",P="10mm");const Se=ee.map((R,W)=>{const Ie=R.smartNameAr||R.name||"عتاد مخبري",me=R.serialNumber||(W+1).toString().padStart(2,"0"),le=Ms(R),ce=R.location||"مخبر العلوم",Ne=R.registrationDate||R.foundationalInventory||"---",xe=R.source||R.supplier||"---",re=R.status||"functional",je=re==="functional",we=re==="maintenance"||re==="needs_inspection",Ce={functional:"سليم وصالح للاستعمال",maintenance:"تحت الصيانة",needs_inspection:"يحتاج فحص",reserved:"محجوز / قيد الاستخدام",in_storage:"في المخزن",broken:"تالف / مقترح للإسقاط",missing:"مفقود",written_off:"إسقاط"}[re]||re,N=re==="reserved"||re==="in_storage",B=$?"#ffffff":je?"#e6f4ea":we?"#fef7e0":N?"#e8f0fe":"#fce8e6",ie=$?"#000000":je?"#137333":we?"#b06000":N?"#1967d2":"#c5221f",h=$?"#000000":je?"#0d652d":we?"#8a4b00":N?"#174ea6":"#a50e0e",I=JSON.stringify({Application:"الأرضية الرقمية - فضاء موظفوا المخابر",app:"الأرضية الرقمية - فضاء موظفوا المخابر",id:R.id,inv:me,name:Ie,loc:ce,school:g}),F=K?zs(I,ne):"",Pe=S?Us(`DZ-${me}`,z,ke):"";return`
      <div class="sticker-cell">
        <div class="sticker-card ${L}">
          <!-- Top Security Accent Strip -->
          <div class="accent-top-bar"></div>

          <!-- Official School Lab Header -->
          ${b||j?`
            <div class="sticker-header">
              ${b?`
                <div class="header-republic">الجمهورية الجزائرية الديمقراطية الشعبية</div>
                <div class="header-ministry">وزارة التربية الوطنية ${E?`· مديرية التربية لولاية ${E}`:""}</div>
              `:""}
              ${j?`
                <div class="header-school">
                  <span>${G}</span>
                  <span class="header-sep">|</span>
                  <span class="header-lab">${f}</span>
                </div>
              `:""}
            </div>
          `:""}

          <!-- Badge: Inventory Number Bar -->
          <div class="inventory-bar">
            <div class="inventory-title">ملصق جرد وتعريف العتاد</div>
            <div class="inventory-badge">
              <span class="inv-lbl">رقم الجرد العام:</span>
              <span class="inv-val">${me}</span>
            </div>
          </div>

          <!-- Middle Body: Details & QR Code -->
          <div class="sticker-body">
            <!-- Details Column -->
            <div class="details-col">
              <div class="item-name" title="${Ie}">${Ie}</div>
              
              <div class="meta-rows">
                <div class="meta-row">
                  <span class="meta-lbl">التصنيف:</span>
                  <span class="meta-val meta-cat">${le}</span>
                </div>

                ${M?`
                  <div class="meta-row meta-loc-row">
                    <span class="meta-lbl">مكان الحفظ:</span>
                    <span class="meta-val meta-loc">${ce}</span>
                  </div>
                `:""}

                ${c&&Ne!=="---"?`
                  <div class="meta-row">
                    <span class="meta-lbl">تاريخ القيد:</span>
                    <span class="meta-val">${Ne}</span>
                  </div>
                `:""}

                ${xe!=="---"&&L!=="mini_24"?`
                  <div class="meta-row">
                    <span class="meta-lbl">المصدر:</span>
                    <span class="meta-val truncate-text">${xe}</span>
                  </div>
                `:""}
              </div>

              ${_?`
                <div class="status-badge" style="background-color: ${B}; border-color: ${ie}; color: ${h};">
                  ${je?"✓ ":we?"⚠️ ":"✕ "}${Ce}
                </div>
              `:""}
            </div>

            <!-- QR Verification Column -->
            ${K?`
              <div class="qr-col">
                <div class="qr-box">
                  ${F}
                </div>
                <div class="qr-hint">امسح للجرد</div>
              </div>
            `:""}
          </div>

          <!-- Barcode Strip -->
          ${S?`
            <div class="barcode-zone">
              ${Pe}
              <div class="barcode-text">*DZ-LAB-${me}*</div>
            </div>
          `:""}

          <!-- Legal Asset Protection Footer -->
          ${ye?`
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
  <title>ملصقات جرد وتعريف العتاد المخبري — ${G}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Amiri:wght@400;700&display=swap');

    @page {
      size: A4 portrait !important;
      margin: ${P};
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
      font-size: ${Z};
      line-height: 1.25;
      ${C?"filter: grayscale(100%);":""}
      ${$?"filter: grayscale(100%) contrast(150%);":""}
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
        padding: ${P};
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
      grid-template-columns: repeat(${Y}, 1fr);
      gap: 3.5mm;
      width: 100%;
      box-sizing: border-box;
    }

    .sticker-cell {
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
      ${et?"border: 1px dashed #94a3b8; padding: 1.5mm;":""}
      border-radius: 6px;
      background: #ffffff;
    }

    /* Sticker Card Surface */
    .sticker-card {
      background: #ffffff;
      border: 1.8px solid ${$?"#000000":"#1e3a8a"};
      border-radius: 6px;
      padding: 2.5mm 3.5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: ${te};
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
      background: ${$?"#000000":"linear-gradient(90deg, #15803d 0%, #ffffff 50%, #dc2626 100%)"};
    }

    /* Header */
    .sticker-header {
      text-align: center;
      border-bottom: 1px solid ${$?"#000000":"#e2e8f0"};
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
      color: ${$?"#000000":"#1e3a8a"};
      margin-top: 0.5mm;
    }
    .header-sep {
      color: #94a3b8;
      margin: 0 3px;
    }
    .header-lab {
      color: ${$?"#000000":"#047857"};
    }

    /* Inventory Bar */
    .inventory-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: ${$?"#f1f5f9":"#f8fafc"};
      border: 1px solid ${$?"#000000":"#cbd5e1"};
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
      background: ${$?"#000000":"#1e3a8a"};
      color: #ffffff;
      padding: 1px 6px;
      border-radius: 3px;
    }
    .inv-lbl {
      font-size: 6.5pt;
      font-weight: 700;
    }
    .inv-val {
      font-size: ${fe};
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
      font-size: ${Q};
      font-weight: 900;
      color: ${$?"#000000":"#0f172a"};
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
      font-size: ${Z};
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
      color: ${$?"#000000":"#2563eb"};
    }
    .meta-loc-row {
      background: ${$?"#f8fafc":"#eff6ff"};
      padding: 0.8mm 1.5mm;
      border-radius: 3px;
      border: 1px solid ${$?"#cbd5e1":"#bfdbfe"};
    }
    .meta-loc {
      color: ${$?"#000000":"#1d4ed8"};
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
      border: 1px solid ${$?"#000000":"#cbd5e1"};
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
      border-top: 1px dashed ${$?"#000000":"#e2e8f0"};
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
      border-top: 1px solid ${$?"#000000":"#e2e8f0"};
      padding-top: 0.8mm;
      margin-top: 1mm;
      font-size: 5.5pt;
      font-weight: 800;
      color: ${$?"#000000":"#b91c1c"};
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
      <span class="badge">${ee.length} ملصق جاهز للطباعة</span>
    </div>
    <div style="display: flex; gap: 8px; align-items: center;">
      <span style="font-size: 11px; color: #94a3b8;">${G}</span>
      <button onclick="window.print()">🖨️ طباعة الملصقات الآن</button>
    </div>
  </div>

  <div class="screen-container">
    <div class="stickers-grid">
      ${Se}
    </div>
  </div>
</body>
</html>`}function Ps({isOpen:l,onClose:i,equipment:g=[],selectedItem:T=null,selectedIds:E=[],schoolInfo:f}){var ie;const[L,K]=d.useState("standard_8"),[S,b]=d.useState(T?"single":E&&E.length>0?"selected":"all"),[j,M]=d.useState((T==null?void 0:T.id)||((ie=g[0])==null?void 0:ie.id)||""),[c,_]=d.useState(""),[ye,et]=d.useState(!0),[ve,Ee]=d.useState(!0),[$,C]=d.useState(!0),[ee,D]=d.useState(!0),[G,Y]=d.useState(!0),[te,ne]=d.useState(!0),[z,ke]=d.useState(!0),[Q,fe]=d.useState(!0),[Z,P]=d.useState(!0),[Se,R]=d.useState("color"),[W,Ie]=d.useState(1),[me,le]=d.useState(100),ce=d.useMemo(()=>{if(!l)return[];let h=[];if(S==="single"){const I=g.find(F=>F.id===j)||T||g[0];h=I?[I]:[]}else S==="selected"&&E&&E.length>0?(h=g.filter(I=>E.includes(I.id)),h.length===0&&(h=g)):h=g;if(c.trim()){const I=c.toLowerCase().trim();h=h.filter(F=>(F.name||"").toLowerCase().includes(I)||(F.smartNameAr||"").toLowerCase().includes(I)||(F.serialNumber||"").toLowerCase().includes(I)||(F.location||"").toLowerCase().includes(I))}return h.map(I=>({id:I.id,name:I.name,smartNameAr:I.smartNameAr,serialNumber:I.serialNumber,type:I.type,location:I.location,registrationDate:I.registrationDate,foundationalInventory:I.foundationalInventory,source:I.source||I.supplier,supplier:I.supplier||I.source,price:I.price,status:I.status,notes:I.notes}))},[l,g,S,j,T,E,c]),Ne=(f==null?void 0:f.schoolName)||"",xe=(f==null?void 0:f.commune)||"",re=(f==null?void 0:f.directorate)||"",je=d.useMemo(()=>l?Qs({items:ce,schoolName:Ne,commune:xe,directorate:re,laboratoryName:"مخبر العلوم الفيزيائية و العلوم الطبيعية",preset:L,includeQrCode:te,includeBarcode:z,includeMinistryHeader:ye,includeSchoolName:ve,includeLocation:$,includeDate:ee,includeStatusBadge:G,includeWarningNotice:Q,cutGuides:Z,colorMode:Se,copiesPerItem:W}):"",[l,ce,Ne,xe,re,L,te,z,ye,ve,$,ee,G,Q,Z,Se,W]);if(!l)return null;const we=ce.length*W,Ce=Math.ceil(we/(L==="standard_8"?8:L==="compact_18"?18:L==="mini_24"?24:1))||1,N=async()=>{await Nr.printInNewTab(je,{title:`ملصقات_جرد_العتاد_${f.schoolName}`,autoPrint:!0})},B=async()=>{await Nr.printInNewTab(je,{title:`معاينة_ملصقات_العتاد_${f.schoolName}`,autoPrint:!1})};return e.jsx(Je,{children:e.jsxs("div",{className:"fixed inset-0 z-[130] flex items-center justify-center p-2 sm:p-4 md:p-6",dir:"rtl",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:i,className:"absolute inset-0 bg-black/70 backdrop-blur-md"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:15},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:15},className:"relative bg-surface w-full max-w-[1500px] h-[94vh] rounded-3xl shadow-2xl flex flex-col border border-outline/10 overflow-hidden",children:[e.jsxs("header",{className:"px-6 py-4 bg-surface-container flex flex-wrap items-center justify-between gap-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner",children:e.jsx(Yt,{size:24})}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("h2",{className:"text-lg md:text-xl font-black text-primary",children:"طباعة ملصقات جرد وتعريف العتاد المخبري"}),e.jsx("span",{className:"text-[11px] font-black bg-primary/10 text-primary px-2.5 py-0.5 rounded-full border border-primary/20",children:"نموذج لاصق رسمي فوق الجهاز"})]}),e.jsxs("p",{className:"text-xs text-on-surface/60 font-bold",children:[Mt(f.schoolName,f.commune)," · ",we," ملصق (",Ce," صفحة A4 تقريباً)"]})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{onClick:B,className:"bg-surface text-primary border border-outline/20 hover:border-primary/40 px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-sm active:scale-95",title:"فتح في نافذة مستقلة",children:[e.jsx(ls,{size:15}),e.jsx("span",{className:"hidden sm:inline",children:"نافذة جديدة"})]}),e.jsxs("button",{onClick:N,className:"bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20 active:scale-95",children:[e.jsx(Lt,{size:16}),e.jsx("span",{children:"طباعة الملصقات الآن"})]}),e.jsx("button",{onClick:i,className:"p-2.5 text-on-surface/50 hover:text-error hover:bg-surface-container-high rounded-xl transition-colors",title:"إغلاق",children:e.jsx(ht,{size:20})})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col lg:flex-row overflow-hidden bg-surface-container-low/30",children:[e.jsxs("aside",{className:"w-full lg:w-96 bg-surface border-b lg:border-b-0 lg:border-l border-outline/10 p-5 overflow-y-auto custom-scrollbar flex flex-col gap-6 text-xs",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(zr,{size:14}),e.jsx("span",{children:"حجم ونموذج الملصق (Sticker Preset)"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsxs("button",{onClick:()=>K("standard_8"),className:`p-3 rounded-2xl border text-start transition-all ${L==="standard_8"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"قياسي (8 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"92×65 مم · للأجهزة الكبيرة"})]}),e.jsxs("button",{onClick:()=>K("compact_18"),className:`p-3 rounded-2xl border text-start transition-all ${L==="compact_18"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"مدمج (18 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"63×44 مم · للأدوات والزجاجيات"})]}),e.jsxs("button",{onClick:()=>K("mini_24"),className:`p-3 rounded-2xl border text-start transition-all ${L==="mini_24"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"مصغر (24 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"48×32 مم · للأنابيب الدقيقة"})]}),e.jsxs("button",{onClick:()=>K("single"),className:`p-3 rounded-2xl border text-start transition-all ${L==="single"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"ملصق مفرد (Single)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"بطاقة تعريف فردية فائقة"})]})]})]}),e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(cs,{size:14}),e.jsx("span",{children:"نطاق الأجهزة المراد طباعتها"})]}),e.jsxs("div",{className:"flex bg-surface-container p-1 rounded-2xl border border-outline/10",children:[e.jsxs("button",{onClick:()=>b("all"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${S==="all"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:["الكل (",g.length,")"]}),E&&E.length>0&&e.jsxs("button",{onClick:()=>b("selected"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${S==="selected"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:["المحددة (",E.length,")"]}),e.jsx("button",{onClick:()=>b("single"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${S==="single"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:"جهاز واحد"})]}),S==="single"&&e.jsxs("div",{className:"pt-2 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/60",children:"اختر الجهاز المطلوب:"}),e.jsx("select",{value:j,onChange:h=>M(h.target.value),className:"w-full bg-surface-container border border-outline/20 rounded-xl px-3 py-2 text-xs font-bold text-primary focus:ring-1 focus:ring-primary",children:g.map(h=>e.jsxs("option",{value:h.id,children:[h.serialNumber?`[${h.serialNumber}] `:"",h.smartNameAr||h.name]},h.id))})]})]}),e.jsxs("div",{className:"relative",children:[e.jsx(Ur,{size:14,className:"absolute start-3 top-1/2 -translate-y-1/2 text-on-surface/40"}),e.jsx("input",{type:"text",placeholder:"تصفية بالاسم أو رقم الجرد...",value:c,onChange:h=>_(h.target.value),className:"w-full bg-surface-container border border-outline/10 rounded-xl ps-9 pe-3 py-2 text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary"}),c&&e.jsx("button",{onClick:()=>_(""),className:"absolute end-2.5 top-1/2 -translate-y-1/2 text-on-surface/40 hover:text-primary p-0.5",children:e.jsx(ht,{size:12})})]}),e.jsxs("div",{className:"space-y-2 border-t border-outline/10 pt-4",children:[e.jsx("label",{className:"text-xs font-black text-primary",children:"خيارات وعناصر الملصق"}),e.jsx("div",{className:"space-y-1.5",children:[{label:"الترويسة الرسمية (الجمهورية والوزارة)",state:ye,setter:et},{label:"اسم المؤسسة والبلدية والمخبر",state:ve,setter:Ee},{label:"مكان الحفظ بالمخبر (الخزانة / الرف)",state:$,setter:C},{label:"تاريخ القيد والتكفل بالجرد",state:ee,setter:D},{label:"شارة الحالة التشغيلية (سليم / صيانة)",state:G,setter:Y},{label:"رمز الاستجابة السريعة (QR Code المتجهي)",state:te,setter:ne},{label:"شريط الباركود التشبيهي (Barcode)",state:z,setter:ke},{label:'عبارة التحذير: "ملك المؤسسة — لا ينزع"',state:Q,setter:fe},{label:"خطوط القص والمحاذاة بالمقص (Cut Guides ✂)",state:Z,setter:P}].map((h,I)=>e.jsxs("label",{className:"flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-container cursor-pointer select-none",children:[e.jsx("input",{type:"checkbox",checked:h.state,onChange:F=>h.setter(F.target.checked),className:"w-4 h-4 rounded text-primary focus:ring-primary border-outline/30"}),e.jsx("span",{className:"font-bold text-on-surface/80",children:h.label})]},I))})]}),e.jsxs("div",{className:"space-y-3 border-t border-outline/10 pt-4",children:[e.jsxs("div",{children:[e.jsx("label",{className:"text-xs font-black text-primary block mb-1.5",children:"نمط الألوان والطباعة"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1 bg-surface-container p-1 rounded-xl",children:[e.jsx("button",{onClick:()=>R("color"),className:`py-1.5 rounded-lg text-xs font-bold ${Se==="color"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,children:"ألوان رسمية"}),e.jsx("button",{onClick:()=>R("bw"),className:`py-1.5 rounded-lg text-xs font-bold ${Se==="bw"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,title:"عالي التباين للطابعات الحرارية والليزر",children:"أبيض وأسود"}),e.jsx("button",{onClick:()=>R("grayscale"),className:`py-1.5 rounded-lg text-xs font-bold ${Se==="grayscale"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,children:"تدرج رمادي"})]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-2 pt-1",children:[e.jsx("span",{className:"font-bold text-on-surface/70",children:"عدد النسخ لكل ملصق:"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{onClick:()=>Ie(h=>Math.max(1,h-1)),className:"w-7 h-7 bg-surface-container rounded-lg border border-outline/20 font-black flex items-center justify-center hover:bg-surface-container-high",children:"-"}),e.jsx("span",{className:"font-black text-primary w-6 text-center",children:W}),e.jsx("button",{onClick:()=>Ie(h=>Math.min(20,h+1)),className:"w-7 h-7 bg-surface-container rounded-lg border border-outline/20 font-black flex items-center justify-center hover:bg-surface-container-high",children:"+"})]})]})]}),e.jsxs("div",{className:"p-3 bg-primary/5 rounded-2xl border border-primary/10 text-primary text-[11px] leading-relaxed",children:[e.jsx("strong",{className:"block mb-1",children:"💡 توجيهات الاستعمال المخبري:"}),"هذه الملصقات صممت لتلصق مباشرة فوق الجهاز أو المعدة المخبرية بعد قصها بالمقص أو عبر ورق الملصقات اللاصقة (A4 Sticker Sheets). يحتوي كل ملصق على رقم الجرد العام ورمز QR محلي فوري."]})]}),e.jsxs("main",{className:"flex-1 flex flex-col overflow-hidden relative",children:[e.jsxs("div",{className:"px-6 py-2.5 bg-surface border-b border-outline/10 flex items-center justify-between text-xs",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"font-bold text-on-surface/60",children:"معاينة مباشرة للصفحة:"}),e.jsxs("span",{className:"bg-surface-container px-2 py-0.5 rounded text-[11px] font-mono font-bold text-primary",children:["A4 Portrait · ",ce.length," صنف · ",we," ملصق إجمالي"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface-container-low px-2 py-1 rounded-xl border border-outline/10",children:[e.jsx("button",{onClick:()=>le(h=>Math.max(50,h-15)),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"تصغير",children:e.jsx(ds,{size:15})}),e.jsxs("span",{className:"px-2 font-mono font-bold text-primary text-xs",children:[me,"%"]}),e.jsx("button",{onClick:()=>le(h=>Math.min(160,h+15)),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"تكبير",children:e.jsx(us,{size:15})}),e.jsx("button",{onClick:()=>le(100),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"إعادة ضبط",children:e.jsx(ps,{size:13})})]})]}),e.jsx("div",{className:"flex-1 overflow-auto p-4 md:p-8 flex items-start justify-center bg-slate-100 dark:bg-zinc-900 custom-scrollbar",children:e.jsx("div",{style:{transform:`scale(${me/100})`,transformOrigin:"top center",transition:"transform 0.15s ease-out"},className:"shadow-2xl rounded-sm bg-white overflow-hidden",children:e.jsx("iframe",{title:"معاينة ملصقات الجرد",srcDoc:je,className:"w-[210mm] min-h-[297mm] border-0 bg-white",sandbox:"allow-same-origin allow-scripts"})})})]})]})]})]})})}const Bs=[{patterns:[/مجهر\s*(رقمي|إلكتروني|كاميرا)/i,/microscope\s*(num[ée]rique|[ée]lectronique)/i],fr:"MICROSCOPE NUMÉRIQUE À CAMÉRA INTÉGRÉE"},{patterns:[/مجهر\s*(ضوئي|ثنائي|أحادي|بيولوجي|مخبري)?/i,/ميكروسكوب/i,/\bmicroscope\b/i],fr:"MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE"},{patterns:[/مكبرة\s*(ثنائية|زوجية|العين)?/i,/عدسة\s*مكبرة/i,/\bloupe\b/i],fr:"LOUPE BINOCULAIRE STÉRÉOSCOPIQUE"},{patterns:[/شرائح\s*(مجهرية|زجاجية|جاهزة)/i,/لصاقات/i,/lames?\s*(pr[ée]par[ée]es|porte-objet)/i],fr:"COFFRET DE LAMES PRÉPARÉES POUR MICROSCOPIE"},{patterns:[/راسم\s*(الاهتزاز|الذبذبات|المهبطي)/i,/أوسيلوسكوب/i,/\boscilloscope\b/i],fr:"OSCILLOSCOPE BI-COURBE DE LABORATOIRE"},{patterns:[/مولد\s*(التوترات|الترددات|الإشارات)?\s*(المنخفضة)?/i,/\bgbf\b/i,/g[ée]n[ée]rateur\s*basses?\s*fr[ée]quences?/i],fr:"GÉNÉRATEUR DE BASSES FRÉQUENCES (GBF)"},{patterns:[/منبع\s*تغذية/i,/مولد\s*(تيار|كهربائي)?\s*(مستمر|متناوب|مقنن|متغير)?/i,/alimentation\s*(stabilis[ée]e|continue)/i],fr:"ALIMENTATION ÉLECTRIQUE STABILISÉE (CC / CA)"},{patterns:[/مولد/i,/g[ée]n[ée]rateur/i],fr:"GÉNÉRATEUR ÉLECTRIQUE DIDACTIQUE"},{patterns:[/متعدد\s*القياسات/i,/ملتيمتر/i,/\bmultim[èe]tre\b/i],fr:"MULTIMÈTRE NUMÉRIQUE DE PRÉCISION"},{patterns:[/أمبير\s*متر/i,/امبيرمتر/i,/\bamp[èe]rem[èe]tre\b/i],fr:"AMPÈREMÈTRE DE LABORATOIRE"},{patterns:[/فولط\s*متر/i,/فولتمتر/i,/\bvoltm[èe]tre\b/i],fr:"VOLTMÈTRE DE LABORATOIRE"},{patterns:[/أوم\s*متر/i,/\bohmm[èe]tre\b/i],fr:"OHMMÈTRE DE PRÉCISION"},{patterns:[/غلفانومتر/i,/جلفانومتر/i,/\bgalvanom[èe]tre\b/i],fr:"GALVANOMÈTRE SENSIBLE DE DÉMONSTRATION"},{patterns:[/واطمتر/i,/\bwattm[èe]tre\b/i],fr:"WATTMÈTRE ÉLECTRODYNAMIQUE"},{patterns:[/محول\s*(كهربائي|قابل\s*للتفكيك)?/i,/\btransformateur\b/i],fr:"TRANSFORMATEUR ÉLECTRIQUE DÉMONTABLE"},{patterns:[/معدلة/i,/ريوسطا/i,/\brh[ée]ostat\b/i],fr:"RHÉOSTAT À CURSEUR DE LABORATOIRE"},{patterns:[/علبة\s*(المقاومات|مقاومات)/i,/مقاومة\s*(عيارية|كهربائية)?/i,/bo[îi]te\s*de\s*r[ée]sistances/i],fr:"BOÎTE DE RÉSISTANCES ÉTALONS"},{patterns:[/علبة\s*(المكثفات|مكثفات)/i,/مكثف(ة)?/i,/\bcondensateur\b/i],fr:"BOÎTE DE CAPACITÉS / CONDENSATEUR DE LABORATOIRE"},{patterns:[/وشيعة/i,/وشائع/i,/\bbobine\b/i],fr:"BOBINE D’INDUCTION ÉLECTROMAGNÉTIQUE"},{patterns:[/قاطعة/i,/مبدلة/i,/\binterrupteur\b/i,/\bcommutateur\b/i],fr:"INTERRUPTEUR / COMMUTATEUR SUR SOCLE"},{patterns:[/أسلاك\s*(التوصيل|توصيل)/i,/fils?\s*de\s*connexion/i],fr:"JEU DE FILS DE CONNEXION À FICHES BANANES"},{patterns:[/حامل\s*مصباح/i,/مصباح\s*(كهربائي|توهج)?/i,/\blampe\b/i],fr:"LAMPE SUR SUPPORT AVEC DOUILLE DE SÉCURITÉ"},{patterns:[/لوحة\s*(التجارب|التركيب|إلكترونية)/i,/breadboard/i,/plaque\s*d'essais/i],fr:"PLAQUE D’ESSAIS POUR MONTAGES ÉLECTRONIQUES"},{patterns:[/مغناطيس/i,/\baimant\b/i],fr:"AIMANT DROIT ET EN FER À CHEVAL"},{patterns:[/إبرة\s*ممغنطة/i,/بوصلة/i,/aiguille\s*aimant[ée]e/i,/\bboussole\b/i],fr:"AIGUILLE AIMANTÉE SUR PIVOT / BOUSSOLE"},{patterns:[/ph[\s-]*متر/i,/قياس\s*(الـ\s*)?ph/i,/حموضة/i,/\bph[\s-]*m[èe]tre\b/i],fr:"PH-MÈTRE NUMÉRIQUE AVEC ÉLECTRODE COMBINÉE"},{patterns:[/الناقلية/i,/كونداكتيمتر/i,/\bconductim[èe]tre\b/i],fr:"CONDUCTIMÈTRE NUMÉRIQUE DE LABORATOIRE"},{patterns:[/أكسيمتر/i,/الأكسجين\s*المذاب/i,/\boxym[èe]tre\b/i],fr:"OXYMÈTRE NUMÉRIQUE PORTATIF"},{patterns:[/مقياس\s*الطيف/i,/سبكترو/i,/\bspectrophotom[èe]tre\b/i],fr:"SPECTROPHOTOMÈTRE UV-VISIBLE DE LABORATOIRE"},{patterns:[/ميزان\s*(إلكتروني|رقمي|حساس|دقيق)/i,/balance\s*([ée]lectronique|de\s*pr[ée]cision|analytique)/i],fr:"BALANCE ÉLECTRONIQUE DE PRÉCISION"},{patterns:[/ميزان\s*روبرفال/i,/ذو\s*كفتين/i,/balance\s*de\s*roberval/i],fr:"BALANCE DE ROBERVAL À DEUX PLATEAUX"},{patterns:[/ميزان/i,/\bbalance\b/i],fr:"BALANCE DE LABORATOIRE"},{patterns:[/علبة\s*(الأثقال|أثقال|عيارات)/i,/masses?\s*marqu[ée]es?/i],fr:"BOÎTE DE MASSES MARQUÉES ÉTALONS"},{patterns:[/ربيعة/i,/دينامومتر/i,/\bdynamom[èe]tre\b/i],fr:"DYNAMOMÈTRE TUBULAIRE DE PRÉCISION"},{patterns:[/قدم\s*قنوية/i,/ميكرومتر/i,/pied\s*[àa]\s*coulisse/i,/\bmicrom[èe]tre\b/i],fr:"PIED À COULISSE / MICROMÈTRE DE PRÉCISION"},{patterns:[/ميقاتية/i,/ساعة\s*(توقيت|إيقاف)/i,/كرينومتر/i,/\bchronom[èe]tre\b/i],fr:"CHRONOMÈTRE ÉLECTRONIQUE DE LABORATOIRE"},{patterns:[/محرار/i,/ميزان\s*حرارة/i,/ترمومتر/i,/\bthermom[èe]tre\b/i],fr:"THERMOMÈTRE DE LABORATOIRE DE PRÉCISION"},{patterns:[/بارومتر/i,/ضغط\s*جوي/i,/\bbarom[èe]tre\b/i],fr:"BAROMÈTRE ANÉROÏDE DE LABORATOIRE"},{patterns:[/هيغرومتر/i,/مقياس\s*الرطوبة/i,/\bhygrom[èe]tre\b/i],fr:"HYGROMÈTRE DE LABORATOIRE"},{patterns:[/لوكسمتر/i,/شدة\s*الإضاءة/i,/\bluxm[èe]tre\b/i],fr:"LUXMÈTRE NUMÉRIQUE DE LABORATOIRE"},{patterns:[/سونومتر/i,/شدة\s*الصوت/i,/\bsonom[èe]tre\b/i],fr:"SONOMÈTRE NUMÉRIQUE DE PRÉCISION"},{patterns:[/حمام\s*مائي/i,/bain[\s-]*marie/i],fr:"BAIN-MARIE THERMOSTATÉ DE LABORATOIRE"},{patterns:[/فرن\s*(تجفيف|تعقيم|مخبري)?/i,/إيتوف/i,/\b[ée]tuve\b/i,/\bautoclave\b/i],fr:"ÉTUVE DE SÉCHAGE ET DE STÉRILISATION"},{patterns:[/طرد\s*مركزي/i,/نابذة/i,/\bcentrifugeuse\b/i],fr:"CENTRIFUGEUSE ÉLECTRIQUE DE LABORATOIRE"},{patterns:[/محرك\s*مغناطيسي/i,/خلاط\s*مغناطيسي/i,/مخلاط/i,/agitateur\s*magn[ée]tique/i],fr:"AGITATEUR MAGNÉTIQUE CHAUFFANT"},{patterns:[/صفيحة\s*(تسخين|مسخنة)/i,/plaque\s*chauffante/i],fr:"PLAQUE CHAUFFANTE DE LABORATOIRE"},{patterns:[/موقد\s*(بنزن|غاز)/i,/bec\s*bunsen/i],fr:"BEC BUNSEN À GAZ DE LABORATOIRE"},{patterns:[/مسعر/i,/\bcalorim[èe]tre\b/i],fr:"CALORIMÈTRE DIDACTIQUE COMPLET"},{patterns:[/مقطر\s*(الماء|ماء)?/i,/جهاز\s*تقطير\s*الماء/i,/\bdistillateur\b/i],fr:"DISTILLATEUR D’EAU DE LABORATOIRE"},{patterns:[/مضخة\s*(تفريغ|تخلية|فراغ)/i,/pompe\s*[àa]\s*vide/i],fr:"POMPE À VIDE DE LABORATOIRE"},{patterns:[/ناقوس\s*(مفرغ|زجاجي)/i,/جرس\s*زجاجي/i,/cloche\s*[àa]\s*vide/i],fr:"CLOCHE À VIDE EN VERRE SUR PLATINE"},{patterns:[/بنك\s*بصري/i,/سكة\s*بصرية/i,/منضدة\s*بصرية/i,/banc\s*d['’]optique/i],fr:"BANC D’OPTIQUE COMPLET AVEC ACCESSOIRES"},{patterns:[/حوض\s*(الأمواج|الموجات)/i,/cuve\s*[àa]\s*ondes/i],fr:"CUVE À ONDES POUR OPTIQUE ET MÉCANIQUE"},{patterns:[/منضدة\s*(هوائية|وسادة\s*هوائية)/i,/نضد\s*هوائي/i,/banc\s*[àa]\s*coussin\s*d['’]air/i],fr:"BANC À COUSSIN D’AIR POUR MÉCANIQUE"},{patterns:[/منبع\s*(ليزر|ضوئي)/i,/\blaser\b/i],fr:"SOURCE LASER DIDACTIQUE DE LABORATOIRE"},{patterns:[/موشور/i,/\bprisme\b/i],fr:"PRISME EN VERRE OPTIQUE"},{patterns:[/عدس(ة|ات)\s*(مقربة|مفرقة|محدبة|مقعرة)?/i,/\blentille\b/i],fr:"JEU DE LENTILLES OPTIQUES SUR SUPPORT"},{patterns:[/هيكل\s*عظمي/i,/\bsquelette\b/i],fr:"MODÈLE ANATOMIQUE DE SQUELETTE HUMAIN"},{patterns:[/مجسم\s*(القلب|قلب)/i,/mod[èe]le.*c[œo]ur/i],fr:"MODÈLE ANATOMIQUE DÉMONTABLE DU CŒUR"},{patterns:[/مجسم\s*(الدماغ|المخ)/i,/mod[èe]le.*cerveau/i],fr:"MODÈLE ANATOMIQUE DÉMONTABLE DU CERVEAU"},{patterns:[/مجسم\s*(العين|عين)/i],fr:"MODÈLE ANATOMIQUE DE L’ŒIL HUMAIN"},{patterns:[/مجسم\s*(الأذن|أذن)/i],fr:"MODÈLE ANATOMIQUE DE L’OREILLE HUMAINE"},{patterns:[/مجسم\s*(الجذع|جذع|جسم)/i,/\btorse\b/i],fr:"TORSE ANATOMIQUE HUMAIN DÉMONTABLE"},{patterns:[/مجسم/i,/نموذج\s*تشريحي/i,/لوحة\s*تشريح/i],fr:"MODÈLE ANATOMIQUE DIDACTIQUE DE BIOLOGIE"},{patterns:[/نموذج\s*(جزيئي|ذري|بلوري)/i,/mod[èe]les?\s*mol[ée]culaires?/i],fr:"COFFRET DE MODÈLES MOLÉCULAIRES"},{patterns:[/عدة\s*التشريح/i,/حافظة\s*التشريح/i,/trousse\s*de\s*dissection/i],fr:"TROUSSE DE DISSECTION EN ACIER INOXYDABLE"},{patterns:[/حوض\s*التشريح/i,/صينية\s*تشريح/i,/cuvette\s*[àa]\s*dissection/i],fr:"CUVETTE À DISSECTION POUR SCIENCES NATURELLES"},{patterns:[/صخور/i,/معادن/i,/مستحاثات/i,/collection\s*de\s*(roches|min[ée]raux|fossiles)/i],fr:"COLLECTION DIDACTIQUE DE ROCHES ET MINÉRAUX"},{patterns:[/إكزاو/i,/واجهة\s*قياسات/i,/لاقط/i,/ملتقط/i,/\bexao\b/i,/\bcapteur\b/i],fr:"SYSTÈME ET CAPTEURS D’EXPÉRIMENTATION EXAO"},{patterns:[/حاسوب/i,/كمبيوتر/i,/micro[\s-]*ordinateur/i,/\bordinateur\b/i,/\bpc\b/i],fr:"MICRO-ORDINATEUR DE TRAVAIL SCIENTIFIQUE"},{patterns:[/جهاز\s*(العرض|إسقاط)/i,/داتا\s*شو/i,/vid[ée]oprojecteur/i],fr:"VIDÉOPROJECTEUR MULTIMÉDIA DE LABORATOIRE"},{patterns:[/طابعة/i,/\bimprimante\b/i],fr:"IMPRIMANTE MULTIFONCTION DE LABORATOIRE"},{patterns:[/حامل\s*(الأنابيب|أنابيب)/i,/porte[\s-]*tubes/i],fr:"PORTE-TUBES À ESSAIS DE LABORATOIRE"},{patterns:[/حامل\s*(مخبري|معدني|ثلاثي)/i,/ساق\s*و?ملقط/i,/support\s*universel/i],fr:"SUPPORT UNIVERSEL AVEC NOIX ET PINCE"},{patterns:[/خزانة\s*(الأمان|حفظ|مواد)/i,/armoire\s*de\s*s[ée]curit[ée]/i],fr:"ARMOIRE DE SÉCURITÉ POUR PRODUITS CHIMIQUES"},{patterns:[/مطفأة/i,/\bextincteur\b/i],fr:"EXTINCTEUR D’INCENDIE DE LABORATOIRE"},{patterns:[/دوش\s*(الطوارئ|أمان)/i,/غاسل\s*العيون/i,/douche\s*de\s*s[ée]curit[ée]/i],fr:"DOUCHE DE SÉCURITÉ ET RINCÉ-ŒIL D’URGENCE"},{patterns:[/نظارات\s*(واقية|حماية)/i,/lunettes\s*de\s*protection/i],fr:"LUNETTES DE PROTECTION CHIMIQUE"},{patterns:[/مئزر/i,/معطف\s*مخبري/i,/\bblouse\b/i],fr:"BLOUSE DE LABORATOIRE EN COTON"}];function Fs(l){const i=l.match(/\b(\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω))\b/i);return i?i[1].replace(/\s+/g," ").toUpperCase():""}function Hs(l){const i=l.replace(/[\u0600-\u06FF]+/g," ").replace(/\b\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm)\b/gi," ").replace(/[()[\]{}\-_—–/|\\:;,]+/g," ").replace(/\s+/g," ").trim();if(!i)return null;const g=(i.match(/[A-Za-zÀ-ÿ]/g)||[]).length,T=i.split(" ").filter(E=>/[A-Za-zÀ-ÿ]{3,}/.test(E));return g>=5&&T.length>=1&&!T.every(f=>/^(pyrex|borosilicate|class|type|modele|model|iso|din|labo|set)$/i.test(f))?i.toLocaleUpperCase("fr-FR"):null}function Pr(l){const i=String(l.designationFr||"").trim();if(i)return i.toLocaleUpperCase("fr-FR");const g=String(l.smartNameAr||l.name||"").trim(),T=`${l.name||""} ${l.smartNameAr||""} ${l.smartDescriptionAr||""} ${l.imageKeyword||""}`.trim(),E=`${g} ${T}`.toLowerCase(),f=Fs(`${g} ${l.name||""}`);let L="",K=0;for(const b of Ns){const j=js(b,E);j>K&&(K=j,L=b.designationFr)}if(K>=16&&L){const b=L.toLocaleUpperCase("fr-FR");return f&&!b.includes(f)?`${b} (${f})`:b}for(const b of Bs)if(b.patterns.some(j=>j.test(E))){const j=b.fr.toLocaleUpperCase("fr-FR");return f&&!j.includes(f)?`${j} (${f})`:j}const S=Hs(g);return S?f&&!S.includes(f)?`${S} (${f})`:S:l.type==="glassware"?f?`VERRERIE ET USTENSILES DE LABORATOIRE (${f})`:"VERRERIE ET USTENSILES DE LABORATOIRE":l.type==="tech"?f?`APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE (${f})`:"APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE":f?`MATÉRIEL DIDACTIQUE ET ÉQUIPEMENT DE LABORATOIRE (${f})`:"MATÉRIEL DIDACTIQUE ET ÉQUIPEMENT DE LABORATOIRE"}function Vs(l){return l==="glassware"?"زجاجيات مخبرية":l==="tech"?"أجهزة تقنية":"وسائل أخرى"}function Xe(l){return Number.isFinite(l)?l.toLocaleString("en-US"):"0"}function Gs(l){return!Number.isFinite(l)||l<=0?"0.00 د.ج":`${l.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} د.ج`}function qr(l){if(!Number.isFinite(l)||l<=0)return'<span dir="ltr">0.00</span> <span>د.ج</span>';const i=l.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});return`<span dir="ltr">${v(i)}</span> <span>د.ج</span>`}function Ks(l){const i=Qr(l);if(!i||i==="-")return"—";const g=i.match(/^(.+?)\s*(د\.ج|دج|DA|DZD)$/i);return g?`<span dir="ltr">${v(g[1].trim())}</span> <span>${v(g[2])}</span>`:`<span dir="ltr">${v(i)}</span>`}function Ys(l){return l.replace(/(\d)\s+(ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω)\b/gi,"$1 $2")}function Zs({items:l,settings:i=_t,schoolInfo:g={},generatedDate:T=new Date,filterSummary:E,documentTitleAr:f,documentTitleFr:L,documentHeaderLabel:K}){const S=i.institution||_t.institution,b=i.layout||_t.layout,j=i.appearance||_t.appearance,M=i.signatures||_t.signatures,c=j.colorMode==="blackAndWhite",_=j.colorMode==="grayscale",ye=!!j.compactRows,et=j.tableStriped!==!1,ve=!!j.highContrastBorders||j.borderStyle==="high_contrast"||c,Ee=j.borderStyle==="double_official",$=S.headerStyle==="minimal",C=(b.fontSizeScale==="small"?.88:b.fontSizeScale==="large"?1.13:1)*((b.customScalePercent||100)/100),ee=b.lineHeight==="compact"?"1.28":b.lineHeight==="relaxed"?"1.65":"1.42",D=b.margins==="compact"?8:b.margins==="spacious"?20:10,G=Math.max(0,Math.min(25,Number(b.gutterMm)||0)),Y=(b.paperSize||"a4").toUpperCase(),te=b.orientation==="portrait"?"portrait":"landscape",ne=b.fontFamily==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":`'${b.fontFamily||"Cairo"}', 'Cairo', 'Amiri', 'Segoe UI', Tahoma, sans-serif`,z=c?"#000000":_?"#18181b":"#1b2b16",ke=c?"#000000":_?"#27272a":"#243a1d",Q=c?"#333333":_?"#52525b":"#4a5c41",fe=c?"#ffffff":_?"#e4e4e7":"#1f3318",Z=c||_?"#000000":"#ffffff",P=c||_?"#f4f4f5":"#eef3ea",Se=c?"#ffffff":_?"#f8f8f8":"#f7f9f5",R=ve?"#000000":_?"#71717a":"#2d4125",W=ve?"#000000":_?"#d4d4d8":"#cfd7ca",Ie=g.directorate||S.directorate||"مديرية التربية لولاية",me=g.schoolName||S.school||"المؤسسة التعليمية",le=g.commune??S.commune??"",ce=g.laboratory||S.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",Ne=g.academicYear||S.academicYear||ss(T,!0),xe=_r(g.jobTitle,M.labManagerTitle),re=g.logoUrl||S.customLogoUrl||"/ministry-logo.png",je=T.toLocaleDateString("ar-DZ",{year:"numeric",month:"long",day:"numeric"}),we=`${T.getDate().toString().padStart(2,"0")}/${(T.getMonth()+1).toString().padStart(2,"0")}/${T.getFullYear()}`;let Qe=0,Ce=0,N=0,B=0,ie=0,h=0;for(const u of l){const Be=Math.max(0,Number(u.totalQuantity)||0),Ge=Math.max(0,Number(u.brokenQuantity)||0),tt=u.availableQuantity!==void 0&&u.availableQuantity!==null?Math.max(0,Number(u.availableQuantity)||0):Math.max(0,Be-Ge);Qe+=Be,Ce+=tt,N+=Ge,(!!(u.exitDate&&u.exitDate.trim()&&u.exitDate.trim()!=="-"&&u.exitDate.trim()!=="---")||u.status==="written_off"||u.status==="missing")&&(B+=1);const nt=yr(u.price);nt>=0&&(ie+=nt*(Be>0?Be:1),h+=1)}const I=Qe>0?Math.round(Ce/Qe*100):100,F=[];M.showLabManager!==!1&&F.push({title:xe,subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-lab"}),M.signersCount!==1&&M.showNazir!==!1&&F.push({title:(M.nazirTitle||"الناظر").replace(/ناظر\s*الدروس/g,"الناظر"),subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-nazir"}),M.showEconomist&&F.push({title:(M.economistTitle||"المقتصد / المسير المالي").trim()||"المقتصد / المسير المالي",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-economist"}),M.showTeacher&&F.push({title:M.teacherTitle||"الأستاذ مسؤول المادة",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-teacher"}),M.showInspector&&F.push({title:M.inspectorTitle||"مفتش المادة / التسيير المالي",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-inspector"}),M.signersCount!==1&&M.showPrincipal!==!1&&F.push({title:M.principalTitle||"مدير(ة) المؤسسة",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-principal"});const Pe=M.showSignatures===!1?[]:F,It=l.map((u,Be)=>{var xt;const Ge=String(u.smartNameAr||u.name||"وسيلة تعليمية").trim(),tt=Pr(u),dt=Vs(u.type),nt=String(u.registrationDate||u.foundationalInventory||"").trim(),it=String(u.decennialReview||"").trim(),yt=String(u.source||u.supplier||"").trim(),ot=Math.max(0,Number(u.totalQuantity)||0),ut=Math.max(0,Number(u.brokenQuantity)||0),de=u.availableQuantity!==void 0&&u.availableQuantity!==null?Math.max(0,Number(u.availableQuantity)||0):Math.max(0,ot-ut),lt=yr(u.price),Ct=Ks(u.price),ct=lt>=0&&ot>1?qr(lt*ot):"",pt=Ue(u.status),vt=u.status==="broken"||u.status==="written_off"||u.status==="missing",mt=u.status==="maintenance"||u.status==="needs_inspection",ue=c?"eq-reg-badge eq-reg-badge-bw":vt?"eq-reg-badge eq-reg-badge-danger":mt?"eq-reg-badge eq-reg-badge-warn":"eq-reg-badge eq-reg-badge-ok",Te=String(u.exitDate||"").trim(),se=[];u.lastCalibration&&se.push(`آخر معايرة: ${u.lastCalibration}`),u.nextCalibration&&se.push(`قادمة: ${u.nextCalibration}`);const Fe=[];return u.notes&&u.notes.trim()&&u.notes.trim()!=="-"&&u.notes.trim()!=="---"&&Fe.push(u.notes.trim()),u.smartDescriptionAr&&u.smartDescriptionAr.trim()&&u.smartDescriptionAr.trim()!==((xt=u.notes)==null?void 0:xt.trim())&&Fe.push(u.smartDescriptionAr.trim()),`
        <tr>
          <td class="eq-reg-num">${(Be+1).toString().padStart(2,"0")}</td>
          <td class="eq-reg-serial"><span dir="ltr">${v(u.serialNumber||"—")}</span></td>
          <td class="eq-reg-dates">
            <div class="eq-reg-date-main" dir="ltr">${v(nt||"—")}</div>
            ${it?`<div class="eq-reg-sub">عشرية: ${v(it)}</div>`:""}
          </td>
          <td class="eq-reg-name-ar">
            <div class="eq-reg-ar-title">${v(Ys(Ge))}</div>
            <div class="eq-reg-sub">${v(dt)}</div>
          </td>
          <td class="eq-reg-name-fr" dir="ltr">
            <div class="eq-reg-fr-title">${v(tt)}</div>
          </td>
          <td class="eq-reg-qty">
            <div class="eq-reg-qty-total">${Xe(ot)}</div>
            <div class="eq-reg-qty-split">صالح: ${Xe(de)} | تالف: ${Xe(ut)}</div>
          </td>
          <td class="eq-reg-source">${v(yt||"—")}</td>
          <td class="eq-reg-price">
            <div class="eq-reg-price-unit">${Ct}</div>
            ${ct?`<div class="eq-reg-sub">الإجمالي: ${ct}</div>`:""}
          </td>
          <td class="eq-reg-location">${v(u.location||"—")}</td>
          <td class="eq-reg-status">
            <span class="${ue}">${v(pt)}</span>
            ${Te&&Te!=="-"&&Te!=="---"?`<div class="eq-reg-exit" dir="ltr">خروج: ${v(Te)}</div>`:""}
            ${se.length>0?`<div class="eq-reg-sub">${v(se.join(" · "))}</div>`:""}
          </td>
          <td class="eq-reg-notes">${v(Fe.join(" — ")||"—")}</td>
        </tr>
      `}).join("");return`
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8" />
  <title>${v(f||"سجل الوسائل التعليمية للمؤسسة")} — ${v(me)}</title>
  <style>
    @page {
      size: ${Y} ${te};
      margin: ${D}mm;
    }
    ${G>0?`
    @page :left {
      margin-right: ${D+G}mm;
      margin-left: ${D}mm;
    }
    @page :right {
      margin-left: ${D+G}mm;
      margin-right: ${D}mm;
    }
    `:""}
    .eq-reg-sheet {
      width: 100%;
      color: ${z};
      font-family: ${ne};
      font-size: ${9.2*C}pt;
      line-height: ${ee};
      direction: rtl;
      background: #ffffff;
    }
    .eq-reg-header {
      border-bottom: 2px solid ${R};
      padding-bottom: 7px;
      margin-bottom: 8px;
    }
    .eq-reg-republic {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${12.5*C}pt;
      font-weight: 800;
      color: ${z};
      margin: 0;
      letter-spacing: 0.2px;
    }
    .eq-reg-ministry {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${10.5*C}pt;
      font-weight: 700;
      color: ${Q};
      margin: 1px 0 6px;
    }
    .eq-reg-header-grid {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      font-size: ${8.8*C}pt;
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
      border: 1px solid ${W};
      background: ${P};
      padding: 5px 9px;
      border-radius: 3px;
      font-size: ${8.2*C}pt;
    }
    .eq-reg-header-left-row {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      direction: rtl;
    }
    .eq-reg-banner {
      background: ${fe};
      color: ${Z};
      border: ${c||_?`1.5px solid ${R}`:"none"};
      ${Ee?`outline: 3px double ${R}; outline-offset: 2px;`:""}
      padding: 7px 14px;
      margin: 8px 0;
      text-align: center;
      border-radius: 3px;
    }
    .eq-reg-banner-ar {
      font-size: ${13.5*C}pt;
      font-weight: 900;
      margin: 0;
      letter-spacing: 0.2px;
    }
    .eq-reg-banner-fr {
      font-size: ${8.5*C}pt;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      opacity: ${c?"1":"0.92"};
      margin-top: 2px;
    }
    .eq-reg-banner-meta {
      font-size: ${7.8*C}pt;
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
      border: 1px solid ${W};
      border-top: 2.5px solid ${R};
      background: ${c?"#ffffff":P};
      padding: 4px 6px;
      text-align: center;
      border-radius: 2px;
    }
    .eq-reg-kpi-label {
      font-size: ${7.3*C}pt;
      color: ${Q};
      font-weight: 700;
      margin-bottom: 1px;
    }
    .eq-reg-kpi-val {
      font-size: ${10.5*C}pt;
      font-weight: 900;
      color: ${z};
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: ${ye?7.6*C:8.2*C}pt;
      border: ${Ee?`3px double ${R}`:`1.5px solid ${R}`};
    }
    .eq-reg-table thead {
      display: table-header-group;
    }
    .eq-reg-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-table th {
      background: ${fe};
      color: ${Z};
      border: 1px solid ${ve?"#000000":c||_?R:"#344c2b"};
      padding: ${ye?"4px 3px":"6px 4px"};
      text-align: center;
      font-weight: 800;
      vertical-align: middle;
      line-height: 1.25;
      word-wrap: break-word;
    }
    .eq-reg-th-sub {
      display: block;
      font-size: ${6.7*C}pt;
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
      border: 1px solid ${W};
      padding: ${ye?"3px 4px":"5px 5px"};
      vertical-align: middle;
      background: #ffffff;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    ${et?`
    .eq-reg-table tbody tr:nth-child(even) td {
      background: ${Se};
    }
    `:""}
    .eq-reg-num {
      text-align: center;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: ${Q};
    }
    .eq-reg-serial {
      text-align: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: ${ke};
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
      color: ${z};
    }
    .eq-reg-name-fr {
      text-align: left;
      direction: ltr;
    }
    .eq-reg-fr-title {
      font-family: 'Cairo', 'Segoe UI', Arial, sans-serif;
      font-weight: 800;
      font-size: ${ye?7.3*C:7.8*C}pt;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.3;
      color: ${z};
    }
    .eq-reg-qty {
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-qty-total {
      font-weight: 900;
      font-size: ${9.2*C}pt;
    }
    .eq-reg-qty-split {
      font-size: ${6.7*C}pt;
      color: ${Q};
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
      font-size: ${7.1*C}pt;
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
      font-size: ${6.9*C}pt;
      font-weight: 800;
      color: ${c?"#000000":"#991b1b"};
    }
    .eq-reg-sub {
      font-size: ${6.7*C}pt;
      color: ${Q};
      margin-top: 1px;
      line-height: 1.25;
    }
    .eq-reg-notes {
      text-align: right;
      font-size: ${7.3*C}pt;
      color: ${z};
      line-height: 1.3;
    }
    .eq-reg-empty {
      text-align: center;
      padding: 20px;
      font-weight: 700;
      color: ${Q};
    }
    .eq-reg-closing {
      margin-top: 9px;
      border: 1px solid ${W};
      border-right: 3px solid ${R};
      background: ${c?"#ffffff":P};
      padding: 8px 14px;
      font-size: ${8.2*C}pt;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-closing-note {
      font-weight: 700;
      color: ${z};
    }
    .eq-reg-closing-date {
      font-weight: 800;
      white-space: nowrap;
      color: ${ke};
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
      border: 1px solid ${W};
      border-radius: 3px;
      padding: 6px 8px;
      text-align: center;
      min-height: ${M.reserveStampSpace?"76px":"58px"};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
    }
    .eq-reg-sig-title {
      font-weight: 800;
      font-size: ${8.8*C}pt;
      color: ${z};
    }
    .eq-reg-sig-sub {
      font-size: ${7.2*C}pt;
      color: ${Q};
      margin-top: 1px;
    }
    .eq-reg-stamp-zone {
      margin: 6px auto 0;
      width: 48px;
      height: 48px;
      border: 1px dashed ${W};
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6.5pt;
      color: ${Q};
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
    ${$?"":`
    <header class="eq-reg-header official-header">
      ${S.showRepublicHeader!==!1?`<h2 class="eq-reg-republic republic-title">${v(S.country)}</h2>`:""}
      ${S.showMinistry!==!1?`<h3 class="eq-reg-ministry ministry-title">${v(S.ministry)}</h3>`:""}
      <div class="eq-reg-header-grid">
        ${S.showInstitutionDetails!==!1?`
        <div class="eq-reg-header-right">
          <div>${v(Ie)}</div>
          <div>${v(Mt(me,le))}</div>
          <div>المخبر / المصلحة: ${v(ce)}</div>
        </div>
        `:'<div class="eq-reg-header-right"></div>'}

        ${S.showLogo!==!1?`
        <div class="eq-reg-header-center">
          <img src="${v(re)}" alt="شعار الوزارة" class="eq-reg-logo" />
        </div>
        `:""}

        <div class="eq-reg-header-left">
          <div class="eq-reg-header-left-row">
            <strong>الوثيقة:</strong>
            <span>${v(K||"سجل الجرد العام للوسائل التعليمية")}</span>
          </div>
          <div class="eq-reg-header-left-row">
            <strong>السنة الدراسية:</strong>
            <span dir="ltr">${v(Ne)}</span>
          </div>
          ${S.showDate!==!1?`
          <div class="eq-reg-header-left-row">
            <strong>تاريخ التحرير:</strong>
            <span dir="ltr">${v(we)}</span>
          </div>
          `:""}
        </div>
      </div>
    </header>
    `}

    <div class="eq-reg-banner title-banner">
      <h1 class="eq-reg-banner-ar">${v(f||"سجل الوسائل التعليمية للمؤسسة")}</h1>
      <div class="eq-reg-banner-fr">${v(L||"REGISTRE OFFICIEL D’INVENTAIRE GÉNÉRAL DU MATÉRIEL DIDACTIQUE")}</div>
      ${E?`<div class="eq-reg-banner-meta">${v(E)}</div>`:""}
    </div>

    <section class="eq-reg-kpi-strip" aria-label="ملخص الجرد">
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">عدد البنود المسجلة</div>
        <div class="eq-reg-kpi-val">${Xe(l.length)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">إجمالي الوحدات</div>
        <div class="eq-reg-kpi-val">${Xe(Qe)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">المتوفرة والصالحة</div>
        <div class="eq-reg-kpi-val">${Xe(Ce)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">التالفة / المسقطة</div>
        <div class="eq-reg-kpi-val">${Xe(N)} (${Xe(B)} خروج)</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">نسبة الجاهزية</div>
        <div class="eq-reg-kpi-val">${I}%</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">القيمة المقدرة (${h} بند)</div>
        <div class="eq-reg-kpi-val">${qr(ie)}</div>
      </div>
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
          <th>تعيين الشيء (عربي)<span class="eq-reg-th-sub">DÉSIGNATION (AR)</span></th>
          <th>تعيين الشيء بالفرنسية<span class="eq-reg-th-sub eq-reg-th-sub-upper">DÉSIGNATION EN FRANÇAIS · LETTRES CAPITALES D'IMPRIMERIE</span></th>
          <th>الكميات<span class="eq-reg-th-sub">QTÉ / DISP.</span></th>
          <th>المصدر / الممون<span class="eq-reg-th-sub">ORIGINE</span></th>
          <th>القيمة (د.ج)<span class="eq-reg-th-sub">VALEUR (DA)</span></th>
          <th>التعيين (الموقع)<span class="eq-reg-th-sub">AFFECTATION</span></th>
          <th>الحالة وخروجه<span class="eq-reg-th-sub">ÉTAT / SORTIE</span></th>
          <th>ملاحظات ومواصفات<span class="eq-reg-th-sub">OBSERVATIONS</span></th>
        </tr>
      </thead>
      <tbody>
        ${l.length>0?It:`
    <tr>
      <td colspan="11" class="eq-reg-empty">لا توجد وسائل تعليمية مسجلة مطابقة لمعايير العرض الحالية</td>
    </tr>
  `}
      </tbody>
    </table>

    <div class="eq-reg-closing">
      <div class="eq-reg-closing-note">
        حُصر وأُوقف هذا السجل الرسمي للوسائل التعليمية عند البند رقم (${Xe(l.length)})، بمجموع (${Xe(Qe)}) وحدة وبقيمة مالية إجمالية قدرها (${v(Gs(ie))}).${M.customDisclaimer?` — ${v(M.customDisclaimer)}`:""}
      </div>
      <div class="eq-reg-closing-date">
        حرر بـ ${v(le||me)} في: ${v(je)}
      </div>
    </div>

    ${Pe.length>0?`
    <section class="eq-reg-signatures signatures-section">
      ${Pe.map(u=>`
      <div class="eq-reg-sig-card ${u.className}">
        <div>
          <div class="eq-reg-sig-title">${v(u.title)}</div>
          <div class="eq-reg-sig-sub">${v(u.subtitle)}</div>
        </div>
        ${M.reserveStampSpace?'<div class="eq-reg-stamp-zone">الختم والإمضاء</div>':'<div style="height: 20px;"></div>'}
      </div>
      `).join("")}
    </section>
    `:""}
  </div>
</body>
</html>
  `.trim()}function Ws(l=!1){const{schoolId:i,schoolName:g,directorate:T,commune:E,academicYear:f,jobTitle:L}=Lr(),{openPrintPreview:K,directPrint:S,settings:b}=Mr(),[j]=Jr(),M=es(),[c,_]=d.useState([]),[ye,et]=d.useState(!0),[ve,Ee]=d.useState(!1),[$,C]=d.useState(null),[ee,D]=d.useState(""),[G,Y]=d.useState("all"),[te,ne]=d.useState(j.get("filter")||"all"),[z,ke]=d.useState("all"),[Q,fe]=d.useState(!1),[Z,P]=d.useState(null),[Se,R]=d.useState(!1),[W,Ie]=d.useState(!1),[me,le]=d.useState({current:0,total:0}),[ce,Ne]=d.useState("serialNumber"),[xe,re]=d.useState("asc"),[je,we]=d.useState(null),[Qe,Ce]=d.useState(!1),[N,B]=d.useState(!1),[ie,h]=d.useState([]),I=d.useRef(null),F=d.useRef(null);d.useEffect(()=>{const r=j.get("id");if(r&&c.length>0&&F.current!==r){F.current=r;let t=r;r.startsWith("APP_ID_")&&(t=r.split("_").slice(2,-1).join("_")),D(t);const s=c.find(o=>o.id===r||o.id===t);s&&(P(s),se({name:s.name,type:s.type,serialNumber:s.serialNumber,status:s.status,totalQuantity:s.totalQuantity,availableQuantity:s.availableQuantity,brokenQuantity:s.brokenQuantity,supplier:s.supplier||"",location:s.location||"",notes:s.notes||"",foundationalInventory:s.foundationalInventory||"",decennialReview:s.decennialReview||""}),fe(!0))}},[j,c]);const Pe=d.useRef(null),[It,gt]=d.useState(!1),[u,Be]=d.useState(!1),[Ge,tt]=d.useState([]),[dt,nt]=d.useState(""),[it,yt]=d.useState(!1),[ot,ut]=d.useState(!1),[de,lt]=d.useState(null),[Ct,ct]=d.useState(!1),[pt,vt]=d.useState(!1),[mt,ue]=d.useState(null),[Te,se]=d.useState({name:"",type:"glassware",serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""}),{data:Fe,loading:xt}=_s("equipment","/api/db/equipment");d.useEffect(()=>{Fe&&(_(r=>r===Fe||r.length===0&&Fe.length===0?r:Fe),et(xt))},[Fe,xt]);const Wt=async r=>{r.preventDefault();try{if(Z){const{id:t}=Z,{updateEquipment:s}=await De(async()=>{const{updateEquipment:o}=await import("./equipment-DruvGj9L.js");return{updateEquipment:o}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await s(t,Te),await Et(i,kt.UPDATE,St.EQUIPMENT,`تعديل بيانات الجهاز: ${Te.name}`,t)}else{const{createEquipment:t}=await De(async()=>{const{createEquipment:o}=await import("./equipment-DruvGj9L.js");return{createEquipment:o}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),s=await t(Te);await Et(i,kt.CREATE,St.EQUIPMENT,`إضافة جهاز جديد: ${Te.name}`,s.id)}fe(!1),P(null),se({name:"",type:"glassware",serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""})}catch(t){console.error("Failed saving equipment:",t),A(Z?"تعذر تحديث بيانات العتاد.":"تعذر إضافة العتاد الجديد.","error")}},Xt=async(r,t)=>{try{const{deleteEquipment:s}=await De(async()=>{const{deleteEquipment:o}=await import("./equipment-DruvGj9L.js");return{deleteEquipment:o}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await s(r),await Et(i,kt.DELETE,St.EQUIPMENT,`حذف الجهاز: ${t}`,r),A(`تم حذف "${t}" من الجرد.`,"success")}catch(s){console.error("Failed deleting equipment:",s),A("تعذر حذف الجهاز.","error")}},Jt=r=>String(r||"").trim().replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\s+/g," ").replace(/[\u06CC\u0649]/g,"ي").replace(/\u06A9/g,"ك").replace(/[\u0622\u0623\u0625\u0671]/g,"ا").replace(/\u0629/g,"ه").replace(/[\u064B-\u065F]/g,"").toLowerCase(),Ke=r=>{if(r==null)return"";if(typeof r=="number")return String(r).trim();if(r instanceof Date){const t=r.getFullYear(),s=String(r.getMonth()+1).padStart(2,"0");return`${String(r.getDate()).padStart(2,"0")}/${s}/${t}`}return String(r).trim()},$t=r=>{if(r==null)return"";if(r instanceof Date){const o=r.getFullYear(),x=String(r.getMonth()+1).padStart(2,"0");return`${String(r.getDate()).padStart(2,"0")}/${x}/${o}`}if(typeof r=="number"&&r>1e3&&r<9e4){const o=new Date(Math.round((r-25569)*86400*1e3));if(!isNaN(o.getTime())){const x=o.getFullYear(),w=String(o.getMonth()+1).padStart(2,"0");return`${String(o.getDate()).padStart(2,"0")}/${w}/${x}`}}const t=String(r).trim();if(!t||t==="-"||t==="---")return"";const s=t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);return s?`${s[3].padStart(2,"0")}/${s[2].padStart(2,"0")}/${s[1]}`:t},zt=r=>{if(r==null)return"";if(typeof r=="number")return r>0?`${r.toFixed(2)} دج`:"0 دج";const t=String(r).trim();return!t||t==="-"||t==="---"?"":/^\d+(\.\d+)?$/.test(t)?`${parseFloat(t).toFixed(2)} دج`:t},er=r=>{if(typeof r=="number")return Math.max(1,Math.round(r));const s=String(r||"").trim().replace(/\D/g,""),o=parseInt(s,10);return isNaN(o)||o<1?1:o},He=r=>{const t=Jt(r);return t?t.includes("شيء")||t.includes("جهاز")||t.includes("عتاد")||t.includes("صنف")||t.includes("اسم")||t.includes("designation")||t.includes("libelle")?"name":t.includes("تكفل")||t.includes("تسجيل")&&t.includes("تاريخ")||t.includes("اقتناء")||t.includes("دخول")||t.includes("حيازه")?"registrationDate":t.includes("خروج")||t.includes("اسقاط")||t.includes("شطب")||t.includes("sortie")||t.includes("reforme")?"exitDate":t.includes("قيم")||t.includes("قیم")||t.includes("سعر")||t.includes("مبلغ")||t.includes("ثمن")||t.includes("تكلف")||t.includes("prix")||t.includes("valeur")||t.includes("montant")||t.includes("price")||t.includes("cost")?"price":t.includes("كمي")||t.includes("عدد")||t.includes("quantite")||t.includes("qty")?"totalQuantity":t.includes("مصدر")||t.includes("مورد")||t.includes("ممون")||t.includes("ممول")||t.includes("توريد")||t.includes("source")||t.includes("fournisseur")||t.includes("supplier")||t.includes("provenance")?"source":t.includes("ملاحظ")||t.includes("remarque")||t.includes("observation")||t.includes("note")||t.includes("تعليق")?"notes":t.includes("حال")||t.includes("etat")||t.includes("status")?"status":t.includes("نوع")||t.includes("تصنيف")||t.includes("type")||t.includes("categorie")?"type":t.includes("مكان")||t.includes("موقع")||t.includes("قاع")||t.includes("مخبر")||t.includes("مصلح")||t.includes("حفظ")||t.includes("تعيين")||t.includes("affectation")||t.includes("emplacement")||t.includes("destination")||t.includes("location")?"location":t.includes("تسجيل")||t.includes("جرد")||t.includes("رقم")||t.includes("قيد")||t.includes("تسلسل")||t.startsWith("n")||t.includes("serial")||t.includes("code")?"serialNumber":null:null},tr=async r=>{var s;const t=(s=r.target.files)==null?void 0:s[0];if(t){gt(!0);try{const o=await t.arrayBuffer(),x=Ds(o,{type:"array",cellDates:!0});if(!x.SheetNames||x.SheetNames.length===0){A("الملف لا يحتوي على أوراق عمل صالحة.","warning");return}let w=x.SheetNames[0];for(const q of x.SheetNames){const U=q.toLowerCase();if(U.includes("جرد")||U.includes("عتاد")||U.includes("تجهيز")||U.includes("invent")||U.includes("materiel")){w=q;break}}const ae=x.Sheets[w],y=Ae.sheet_to_json(ae,{header:1,defval:"",blankrows:!1});if(!y||y.length===0){A("الملف فارغ أو لا يحتوي على صفوف بيانات صالحة.","warning");return}let oe=-1,Ye=0,$e={};for(let q=0;q<Math.min(25,y.length);q++){const U=y[q];if(!Array.isArray(U))continue;const Me={};let H=0;U.forEach((Tt,Vt)=>{const Rt=String(Tt||"").trim();if(!Rt)return;const jt=He(Rt);jt&&!Object.values(Me).includes(jt)&&(Me[Vt]=jt,H++)}),H>Ye&&(Ye=H,oe=q,$e=Me)}Ye<2&&(oe=0,$e={0:"serialNumber",1:"registrationDate",2:"name",3:"source",4:"price",5:"location",6:"exitDate",7:"notes"});const pe=y.slice(oe+1);if(pe.length===0){A("لم يتم العثور على صفوف بيانات بعد رأس الجدول. يرجى التأكد من محتوى الملف.","warning");return}const Le=[];for(let q=0;q<pe.length;q++){const U=pe[q];if(!Array.isArray(U)||U.length===0||!U.some(rt=>rt!=null&&String(rt).trim()!==""))continue;const H={};for(const[rt,cr]of Object.entries($e)){const Ot=Number(rt);Ot<U.length&&(H[cr]=U[Ot])}const Tt=Ke(H.name),Vt=Ke(H.serialNumber)||(q+1).toString().padStart(2,"0"),Rt=$t(H.registrationDate),jt=Ke(H.source),vr=zt(H.price),Vr=Ke(H.location),ft=$t(H.exitDate),Gr=Ke(H.notes),or=er(H.totalQuantity),Gt=Object.values(H).map(rt=>String(rt||"")).join(" ");if(Gt.includes("المجموع")||Gt.includes("التوقيع")||Gt.includes("حرر بـ")||Gt.startsWith("Page ")||!Tt&&!Vt&&!vr)continue;const lr=ft!==""&&ft!=="---"&&ft!=="-"&&ft!=="لا شيء"&&ft!=="لا يوجد"&&ft!=="سليم",V=Ke(H.status).toLowerCase();let Ze="functional";V.includes("إسقاط")&&!V.includes("مقترح")&&!V.includes("تالف")||V.includes("written_off")||V.includes("written off")||V==="اسقاط"?Ze="written_off":V.includes("مفقود")||V.includes("missing")?Ze="missing":V.includes("فحص")||V.includes("needs_inspection")||V.includes("inspection")?Ze="needs_inspection":V.includes("محجوز")||V.includes("قيد الاستخدام")||V.includes("reserved")?Ze="reserved":V.includes("مخزن")||V.includes("in_storage")||V.includes("storage")?Ze="in_storage":V.includes("صيانة")||V.includes("maintenance")?Ze="maintenance":V.includes("تالف")||V.includes("معطل")||V.includes("مقترح")||V.includes("broken")?Ze="broken":lr&&(Ze="written_off");const Kr=lr?0:or,Yr=lr?or:0,wt=Ke(H.type).toLowerCase();let qt="other";if(wt.includes("زجاج")||wt.includes("glass"))qt="glassware";else if(wt.includes("تقن")||wt.includes("tech")||wt.includes("إلكترون")||wt.includes("علمي"))qt="tech";else{const rt=["زجاج","بيشر","حوجلة","أنبوب","مخبار","ماصة","دورق","سحاحة","عدسة","موشور","قمع","بوتقة","غطاء","شريحة"],cr=["مجهر","حاسوب","شاشة","طابعة","مسلاط","راسم","مولد","مقياس","عداد","ميزان","مطياف","مضخة","محرك","كهربا","إلكترو","رقمي","تلسكوب"],Ot=(Tt||"").toLowerCase();rt.some(dr=>Ot.includes(dr))?qt="glassware":cr.some(dr=>Ot.includes(dr))&&(qt="tech")}const Zr=`صنف غير مسمى #${Le.length+1}`;Le.push({name:Tt||Zr,serialNumber:Vt,registrationDate:Rt,foundationalInventory:Rt,source:jt,supplier:jt,price:vr,location:Vr,exitDate:ft,notes:Gr,type:qt,status:Ze,totalQuantity:or,availableQuantity:Kr,brokenQuantity:Yr})}if(Le.length===0){A("لم يتم العثور على أي عتاد صالح للاستيراد في هذا الملف. يرجى التحقق من أعمدة سجل الجرد العام.","warning");return}const{createEquipmentBulk:bt}=await De(async()=>{const{createEquipmentBulk:q}=await import("./equipment-DruvGj9L.js");return{createEquipmentBulk:q}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),k=await bt(Le);_(q=>{const U=new Set(q.map(H=>H.id)),Me=(k||Le).filter(H=>!U.has(H.id));return[...q,...Me]}),await Et(i,kt.CREATE,St.EQUIPMENT,`استيراد ${Le.length} عتاد من سجل الجرد العام (XLS)`),A(`تم استيراد ${Le.length} صنف بنجاح وبترتيب سليم وفق سجل الجرد العام!`,"success")}catch(o){console.error("Error importing XLS:",o),A(`حدث خطأ أثناء استيراد الملف: ${o instanceof Error?o.message:"يرجى التأكد من صيغة الملف وأعمدة سجل الجرد العام."}`,"error")}finally{gt(!1),Pe.current&&(Pe.current.value="")}}},he=()=>{const r=[{"رقم التسجيل":"01","تاريخ التكفل بالتسجيل":"15/09/2022","تعيين الشيء":"مجهر ضوئي ثنائي العينية تعليمي عالي الدقة",مصدره:"ميزانية المؤسسة (الباب 22)",قیمته:"45000.00 دج",التعيين:"مخبر العلوم الفيزيائية و العلوم الطبيعية",خروجه:"---",ملاحظات:"بحالة جيدة جداً، مع الملحقات وعدسات التكبير"},{"رقم التسجيل":"02","تاريخ التكفل بالتسجيل":"02/10/2023","تعيين الشيء":"حوجلة عيارية زجاجية 500 مل بايركس",مصدره:"وزارة التربية الوطنية (تجهيز أولي)",قیمته:"1200.00 دج",التعيين:"مخبر الكيمياء والفيزياء",خروجه:"---",ملاحظات:"سليمة مع السدادة البلاستيكية الأصلية"},{"رقم التسجيل":"03","تاريخ التكفل بالتسجيل":"11/01/2021","تعيين الشيء":"راسم اهتزاز مهبطي رقمي ثنائي المسار",مصدره:"إعانة ولائية للتجهيز المخبري",قیمته:"82000.00 دج",التعيين:"مخبر الفيزياء والتكنولوجيا",خروجه:"12/04/2024",ملاحظات:"تم إسقاطه بمحضر شطب رسمي رقم 02/2024 لتعطل اللوحة الإلكترونية"}],t=Ae.json_to_sheet(r);t["!cols"]=[{wch:14},{wch:22},{wch:42},{wch:32},{wch:18},{wch:32},{wch:16},{wch:45}];const s=Ae.book_new();Ae.book_append_sheet(s,t,"سجل الجرد العام"),Zt(s,"نموذج_سجل_الجرد_العام_الخاص_بالمؤسسة.xlsx")},rr=()=>{if(c.length===0){A("لا توجد بيانات لتصديرها.","warning");return}const r=c.map((o,x)=>({"رقم التسجيل":o.serialNumber||(x+1).toString().padStart(2,"0"),"تاريخ التكفل بالتسجيل":o.registrationDate||o.foundationalInventory||"---","تعيين الشيء":o.smartNameAr||o.name,مصدره:o.source||o.supplier||"---",قیمته:o.price||"---",التعيين:o.location||"---",خروجه:o.exitDate||(o.status==="broken"||o.status==="written_off"||o.status==="missing"?Ue(o.status):"---"),ملاحظات:o.notes||"---"})),t=Ae.json_to_sheet(r);t["!cols"]=[{wch:14},{wch:22},{wch:42},{wch:32},{wch:18},{wch:32},{wch:16},{wch:45}];const s=Ae.book_new();Ae.book_append_sheet(s,t,"سجل الجرد العام"),Zt(s,`سجل_الجرد_العام_الخاص_بالمؤسسة_${new Date().toISOString().split("T")[0]}.xlsx`)},Re=async(r,t,s)=>{if(t!==s)try{_(x=>x.map(w=>w.id===r?{...w,status:s}:w));const{updateEquipment:o}=await De(async()=>{const{updateEquipment:x}=await import("./equipment-DruvGj9L.js");return{updateEquipment:x}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await o(r,{status:s})}catch(o){console.error("Failed to update status",o)}},Ut=async(r,t,s)=>{_(o=>o.map(x=>{if(x.id!==r)return x;const w={...x,[t]:s};return t==="source"&&(w.supplier=s),t==="supplier"&&(w.source=s),w}));try{const{updateEquipment:o}=await De(async()=>{const{updateEquipment:w}=await import("./equipment-DruvGj9L.js");return{updateEquipment:w}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),x={[t]:s};t==="source"&&(x.supplier=s),t==="supplier"&&(x.source=s),await o(r,x)}catch(o){console.error(`Failed to inline update equipment ${r} field ${String(t)}:`,o)}},sr=async()=>{try{const r=c.map(pe=>parseInt(pe.serialNumber||"0",10)).filter(pe=>!isNaN(pe)&&pe>0),s=(r.length>0?Math.max(...r)+1:c.length+1).toString().padStart(2,"0"),o=new Date,x=String(o.getDate()).padStart(2,"0"),w=String(o.getMonth()+1).padStart(2,"0"),ae=o.getFullYear(),y=`${x}/${w}/${ae}`,oe={name:"صنف جديد في سجل الجرد",serialNumber:s,registrationDate:y,foundationalInventory:y,totalQuantity:1,availableQuantity:1,brokenQuantity:0,source:"ميزانية المؤسسة",supplier:"ميزانية المؤسسة",price:"",location:"مخبر العلوم",status:"functional",type:"glassware",notes:""},{createEquipment:Ye}=await De(async()=>{const{createEquipment:pe}=await import("./equipment-DruvGj9L.js");return{createEquipment:pe}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),$e=await Ye(oe);return $e?(_(pe=>[$e,...pe]),$e):null}catch(r){return console.error("Failed to quick add row:",r),A("حدث خطأ أثناء إضافة السطر الجديد.","error"),null}},Nt=async r=>{try{const t=c.map(y=>parseInt(y.serialNumber||"0",10)).filter(y=>!isNaN(y)&&y>0),o=(t.length>0?Math.max(...t)+1:c.length+1).toString().padStart(2,"0"),x={name:`${r.name} (نسخة)`,serialNumber:o,registrationDate:r.registrationDate||"",foundationalInventory:r.foundationalInventory||"",totalQuantity:r.totalQuantity||1,availableQuantity:r.availableQuantity||1,brokenQuantity:r.brokenQuantity||0,source:r.source||r.supplier||"",supplier:r.source||r.supplier||"",price:r.price||"",location:r.location||"",status:r.status||"functional",type:r.type||"glassware",exitDate:"",notes:r.notes||""},{createEquipment:w}=await De(async()=>{const{createEquipment:y}=await import("./equipment-DruvGj9L.js");return{createEquipment:y}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),ae=await w(x);ae&&(_(y=>[ae,...y]),A(`تم نسخ الصنف بنجاح برقم تسجيل جديد: ${o}`,"success"))}catch(t){console.error("Failed to duplicate equipment:",t),A("حدث خطأ أثناء نسخ الصنف.","error")}},X=async(r,t)=>{nt(t);try{const s=As(ns(i,"maintenance"),Ts("equipmentId","==",r),Rs(50)),x=(await qs(s)).docs.map(w=>({id:w.id,...w.data()})).sort((w,ae)=>{const y=String(w.startDate??w.date??"");return String(ae.startDate??ae.date??"").localeCompare(y)});tt(x),Be(!0)}catch(s){console.error("Failed loading maintenance history:",s),A("تعذر تحميل سجل الصيانة الخاص بهذا الجهاز.","error")}},ar=()=>{if(c.length===0){A("لا توجد بيانات لتصديرها.","warning");return}const r=c.map(o=>({"رقم الجرد":o.serialNumber||"---","تعيين الجهاز":o.name,النوع:o.type==="glassware"?"زجاجيات":o.type==="tech"?"أجهزة تقنية":"أخرى",الكمية:o.totalQuantity,الممون:o.supplier||"---",الموقع:o.location||"---",الحالة:Ue(o.status),"الجرد التأسيسي":o.foundationalInventory||"---","المراجعة العشرية":o.decennialReview||"---",ملاحظات:o.notes||"---"})),t=Ae.json_to_sheet(r),s=Ae.book_new();Ae.book_append_sheet(s,t,"Equipment"),Zt(s,`جرد_العتاد_${new Date().toISOString().split("T")[0]}.xlsx`)},qe=r=>{const t=new Date,s=`${t.getDate()}/${t.getMonth()+1}/${t.getFullYear()}`,o=r?Is(r):null,x=r?Rr(Cs(c,r),ce,xe):m,w=[];r||(G!=="all"&&w.push(G==="glassware"?"الزجاجيات":G==="tech"?"الأجهزة التقنية":"وسائل أخرى"),te!=="all"&&w.push(`الحالة: ${Ue(te)}`),z==="active"&&w.push("العتاد النشط فقط"),z==="exited"&&w.push("العتاد المخرج / المسقط"));const ae=o?o.filterSummary:w.length>0?`نطاق العرض: ${w.join(" · ")}`:void 0,y=(k=b)=>{var q,U;return Zs({items:x,settings:k,schoolInfo:{directorate:T,schoolName:g,commune:E,academicYear:f,jobTitle:L,laboratory:(q=k.institution)==null?void 0:q.laboratory,logoUrl:(U=k.institution)==null?void 0:U.customLogoUrl},generatedDate:t,filterSummary:ae,documentTitleAr:o==null?void 0:o.titleAr,documentTitleFr:o==null?void 0:o.titleFr,documentHeaderLabel:o==null?void 0:o.headerDocLabel})},oe=["#","رقم التسجيل","تاريخ التسجيل","تعيين الشيء (عربي)","تعيين الشيء (FR · LETTRES CAPITALES)","الكمية (صالح / تالف)","المصدر / المورد","سعر الوحدة","التعيين (الموقع)","الحالة","خروجه","المراجعة العشرية","ملاحظات"],Ye=x.map((k,q)=>{const U=Math.max(0,Number(k.totalQuantity)||0),Me=Math.max(0,Number(k.brokenQuantity)||0),H=k.availableQuantity!==void 0&&k.availableQuantity!==null?Math.max(0,Number(k.availableQuantity)||0):Math.max(0,U-Me);return[(q+1).toString().padStart(2,"0"),k.serialNumber||"-",k.registrationDate||k.foundationalInventory||"-",k.smartNameAr||k.name,Pr(k),`${U} (${H} / ${Me})`,k.source||k.supplier||"-",Qr(k.price),k.location||"-",Ue(k.status),k.exitDate||"-",k.decennialReview||"-",k.notes||"-"]}),$e=x.reduce((k,q)=>k+(Number(q.totalQuantity)||0),0),pe=x.reduce((k,q)=>k+(Number(q.availableQuantity)||0),0),Le=x.reduce((k,q)=>k+(Number(q.brokenQuantity)||0),0),bt=x.filter(k=>k.status==="functional").length;K({title:o?o.titleAr:"سجل الوسائل التعليمية للمؤسسة",subtitle:o?`المؤسسة: ${g} · الحالة: ${o.statusLabel} · عدد البنود: ${x.length} · التاريخ: ${s}`:`المؤسسة: ${g} · عدد البنود: ${x.length} · التاريخ: ${s}`,type:"table",suggestedOrientation:"landscape",headers:oe,rows:Ye,summaryCards:o?[{label:"عدد البنود في القائمة",value:x.length},{label:"إجمالي الوحدات",value:$e},{label:"الوحدات الصالحة",value:pe},{label:"الوحدات التالفة",value:Le}]:[{label:"إجمالي البنود المسجلة",value:x.length},{label:"إجمالي القطع والتجهيزات",value:$e},{label:"الأجهزة السليمة والجاهزة",value:bt},{label:"تحت الصيانة أو الإسقاط",value:x.length-bt}],customHtml:y(b),renderCustomHtml:k=>y(k)})},ge=r=>{C(r||null),Ee(!0)},Dt=async()=>{const r=["#","رقم التسجيل","تاريخ التكفل بالتسجيل","تعيين الشيء","الكمية","مصدره","قیمته","التعيين","الحالة","خروجه","ملاحظات"],t=m.map((s,o)=>[o+1,s.serialNumber||"---",s.registrationDate||s.foundationalInventory||"---",s.smartNameAr||s.name,s.totalQuantity,s.source||s.supplier||"---",s.price||"---",s.location||"---",Ue(s.status),s.exitDate||"---",s.notes||"---"]);await jr.generateTablePDF("تقرير سجل الوسائل التعليمية — الجرد العام",r,t,`educational_resources_registry_${new Date().toISOString().split("T")[0]}`,{subtitle:`سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${m.length}`,schoolInfo:{school:g,directorate:T,laboratory:"مخبر العلوم الفيزيائية و العلوم الطبيعية"},summaryCards:[{label:"إجمالي أصناف الجرد",value:m.length},{label:"أصناف سليمة ونشطة",value:m.filter(s=>s.status==="functional").length},{label:"أصناف خارج الخدمة / شطب",value:m.filter(s=>s.status==="broken"||s.status==="written_off"||s.status==="missing"||s.exitDate&&s.exitDate!=="---").length},{label:"تاريخ التقرير",value:new Date().toLocaleDateString("ar-DZ")}]})},At=()=>{const r=["#","رقم التسجيل","تاريخ التكفل بالتسجيل","تعيين الشيء","الكمية","مصدره","قیمته","التعيين","الحالة","خروجه","ملاحظات"],t=m.map((s,o)=>[o+1,s.serialNumber||"---",s.registrationDate||s.foundationalInventory||"---",s.smartNameAr||s.name,s.totalQuantity,s.source||s.supplier||"---",s.price||"---",s.location||"---",Ue(s.status),s.exitDate||"---",s.notes||"---"]);jr.downloadTableWord("تقرير سجل الوسائل التعليمية — الجرد العام",r,t,`educational_resources_registry_${new Date().toISOString().split("T")[0]}.doc`,{subtitle:`سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${m.length}`,schoolInfo:{school:g,directorate:T,laboratory:"مخبر العلوم الفيزيائية و العلوم الطبيعية"},summaryCards:[{label:"إجمالي أصناف الجرد",value:m.length},{label:"أصناف سليمة ونشطة",value:m.filter(s=>s.status==="functional").length},{label:"أصناف خارج الخدمة / شطب",value:m.filter(s=>s.status==="broken"||s.status==="written_off"||s.status==="missing"||s.exitDate&&s.exitDate!=="---").length},{label:"تاريخ التقرير",value:new Date().toLocaleDateString("ar-DZ")}]})},Oe=async()=>{if(c.length===0){A("لا توجد بيانات لتحديثها.","warning");return}if(Ie(!1),!await hr()){A("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام ميزة التحديث الذكي.","warning");return}R(!0),le({current:0,total:c.length});try{for(let s=0;s<c.length;s+=10){const x=c.slice(s,s+10).map(y=>({id:y.id,name:y.name})),w=await gr(x);if(!w)throw new Error("فشل الحصول على بيانات الذكاء الاصطناعي.");const{updateEquipment:ae}=await De(async()=>{const{updateEquipment:y}=await import("./equipment-DruvGj9L.js");return{updateEquipment:y}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await Promise.all(w.map(y=>ae(y.id,{smartNameAr:y.smartNameAr,smartDescriptionAr:y.smartDescriptionAr,imageKeyword:y.imageKeyword}))),le({current:Math.min(s+10,c.length),total:c.length}),s+10<c.length&&await new Promise(y=>setTimeout(y,5e3))}A("تم التحديث الذكي لجميع التجهيزات بنجاح!","success")}catch(t){console.error("Error in smart update:",t);const s=t.message||"";s.includes("429")||s.includes("quota")||s.includes("RESOURCE_EXHAUSTED")?A("تم تجاوز حد الاستخدام المسموح به للذكاء الاصطناعي (Quota Exceeded). يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.","error"):A("حدث خطأ أثناء التحديث الذكي. يرجى المحاولة لاحقاً.","error")}finally{R(!1),le({current:0,total:0})}},Qt=r=>{const t=`
      <html dir="rtl">
        <head>
          <title>بطاقة تقنية - ${r.name}</title>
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
            <div class="item"><span class="label">اسم الصنف:</span> <span class="value">${v(r.name)}</span></div>
            <div class="item"><span class="label">النوع:</span> <span class="value">${r.type==="glassware"?"زجاجيات":r.type==="tech"?"أجهزة تقنية":"أخرى"}</span></div>
            <div class="item"><span class="label">الرقم التسلسلي:</span> <span class="value">${v(r.serialNumber||"N/A")}</span></div>
            <div class="item"><span class="label">الحالة الحالية:</span> <span class="value">${v(Ue(r.status))}</span></div>
            <div class="item"><span class="label">الكمية الإجمالية:</span> <span class="value">${v(r.totalQuantity)}</span></div>
            <div class="item"><span class="label">الكمية المتوفرة:</span> <span class="value">${v(r.availableQuantity)}</span></div>
            <div class="item"><span class="label">الكمية التالفة:</span> <span class="value">${v(r.brokenQuantity)}</span></div>
          </div>
          <div class="footer">طبع بتاريخ: ${new Date().toLocaleString("ar-DZ")}</div>
        </body>
      </html>
    `;K({title:`بطاقة تقنية - ${r.smartNameAr||r.name}`,subtitle:`رقم التسجيل: ${r.serialNumber||"—"} · المؤسسة: ${g}`,type:"cards",cards:[{title:r.smartNameAr||r.name,code:r.serialNumber,details:[{label:"النوع والتصنيف",value:r.type==="glassware"?"زجاجيات":r.type==="tech"?"أجهزة ومعدات تقنية":"أخرى"},{label:"الرقم التسلسلي",value:r.serialNumber||"—"},{label:"الحالة الحالية",value:r.status==="functional"?"سليم وجاهز":Ue(r.status)},{label:"الكمية الإجمالية",value:r.totalQuantity},{label:"الكمية المتوفرة",value:r.availableQuantity},{label:"الكمية التالفة",value:r.brokenQuantity},{label:"مكان الحفظ",value:r.location||"—"},{label:"المصدر / المورد",value:r.source||r.supplier||"—"}]}],customHtml:t})},nr=r=>{ce===r?re(t=>t==="asc"?"desc":"asc"):(Ne(r),re(r==="price"||r==="totalQuantity"||r==="registrationDate"||r==="exitDate"||r==="foundationalInventory"?"desc":"asc"))},Pt=r=>{h(t=>t.includes(r)?t.filter(s=>s!==r):[...t,r])},Bt=()=>{ie.length===m.length?h([]):h(m.map(r=>r.id))},Ft=async()=>{if(await as({title:"حذف جماعي للعتاد",message:`هل أنت متأكد من حذف ${ie.length} صنف نهائياً من السجل؟`,confirmLabel:"حذف المحدد"}))try{const{deleteEquipmentBulk:t}=await De(async()=>{const{deleteEquipmentBulk:s}=await import("./equipment-DruvGj9L.js");return{deleteEquipmentBulk:s}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await t(ie),await Et(i,kt.DELETE,St.EQUIPMENT,`حذف جماعي لـ ${ie.length} صنف`),h([]),A("تم حذف الأصناف المحددة بنجاح!","success")}catch(t){console.error("Failed to bulk delete equipment",t),A("حدث خطأ أثناء الحذف الجماعي.","error")}},Ht=async r=>{try{const{updateEquipment:t}=await De(async()=>{const{updateEquipment:s}=await import("./equipment-DruvGj9L.js");return{updateEquipment:s}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await Promise.all(ie.map(s=>t(s,{status:r}))),await Et(i,kt.UPDATE,St.EQUIPMENT,`تحديث حالة جماعي (${r}) لـ ${ie.length} صنف`),h([]),A("تم تحديث الحالة بنجاح!","success")}catch(t){console.error("Failed to bulk update status",t),A("حدث خطأ أثناء تحديث الحالة.","error")}},n=async r=>{if(!await hr()){A("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام الميزات الذكية.","warning");return}yt(!0),ue(r);try{const s=await gr([{id:r.id,name:r.name}]);s&&s.length>0?(lt(s[0]),ct(!0)):A("فشل الذكاء الاصطناعي في تحليل هذا الصنف.","error")}catch(s){console.error(s),A("حدث خطأ أثناء تحليل الصنف.","error")}finally{yt(!1)}},a=async()=>{if(!(!de||!mt))try{const{updateEquipment:r}=await De(async()=>{const{updateEquipment:t}=await import("./equipment-DruvGj9L.js");return{updateEquipment:t}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await r(mt.id,{smartNameAr:de.smartNameAr,smartDescriptionAr:de.smartDescriptionAr,imageKeyword:de.imageKeyword}),ct(!1),lt(null),ue(null),A("تم اعتماد تحديث بيانات الجهاز.","success")}catch(r){console.error("Failed to approve equipment update",r),A("حدث خطأ أثناء تحديث بيانات الجهاز.","error")}},J=async()=>{if(vt(!1),!await hr()){A("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام الميزات الذكية.","warning");return}ut(!0);const t=5;let s=0;const o=c.length;le({current:0,total:o});try{for(let x=0;x<o;x+=t){const w=c.slice(x,x+t),ae=await gr(w.map(y=>({id:y.id,name:y.name})));if(ae){const{updateEquipment:y}=await De(async()=>{const{updateEquipment:oe}=await import("./equipment-DruvGj9L.js");return{updateEquipment:oe}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await Promise.all(ae.map(oe=>y(oe.id,{smartNameAr:oe.smartNameAr,smartDescriptionAr:oe.smartDescriptionAr,imageKeyword:oe.imageKeyword})))}s+=w.length,le({current:s,total:o})}A("تم تحديث جميع العتاد ذكياً بنجاح!","success")}catch(x){console.error(x),A("حدث خطأ أثناء التحديث الجماعي.","error")}finally{ut(!1)}},m=d.useMemo(()=>{const r=c.filter(t=>{var y,oe,Ye,$e,pe,Le,bt,k,q,U,Me;const s=(ee||"").toLowerCase().trim(),o=!s||((y=t.name)==null?void 0:y.toLowerCase().includes(s))||((oe=t.smartNameAr)==null?void 0:oe.toLowerCase().includes(s))||((Ye=t.serialNumber)==null?void 0:Ye.toLowerCase().includes(s))||(($e=t.source)==null?void 0:$e.toLowerCase().includes(s))||((pe=t.supplier)==null?void 0:pe.toLowerCase().includes(s))||((Le=t.location)==null?void 0:Le.toLowerCase().includes(s))||((bt=t.price)==null?void 0:bt.toLowerCase().includes(s))||((k=t.registrationDate)==null?void 0:k.toLowerCase().includes(s))||((q=t.foundationalInventory)==null?void 0:q.toLowerCase().includes(s))||((U=t.exitDate)==null?void 0:U.toLowerCase().includes(s))||((Me=t.notes)==null?void 0:Me.toLowerCase().includes(s))||Ue(t.status).toLowerCase().includes(s),x=G==="all"||(G==="smart"?!!t.smartNameAr:t.type===G),w=te==="all"||t.status===te,ae=z==="all"||(z==="active"?!t.exitDate||t.exitDate==="---"||t.exitDate==="-":z==="exited"?!!t.exitDate&&t.exitDate!=="---"&&t.exitDate!=="-":!0);return o&&x&&w&&ae});return Rr(r,ce,xe)},[c,ee,G,te,z,ce,xe]),_e=Os({count:m.length,getScrollElement:()=>I.current,estimateSize:()=>58,overscan:10}),Ve=d.useMemo(()=>Ss(c),[c]),p=c.reduce((r,t)=>r+(Number(t.totalQuantity)||0),0),ir=c.reduce((r,t)=>r+(Number(t.availableQuantity)||0),0),Br=c.reduce((r,t)=>r+(Number(t.brokenQuantity)||0),0),Fr=c.length,Hr=c.reduce((r,t)=>{const s=yr(t.price);return s>0?r+s:r},0);return{schoolId:i,schoolName:g,directorate:T,commune:E,searchParams:j,navigate:M,equipment:c,setEquipment:_,loading:ye,searchTerm:ee,setSearchTerm:D,filterType:G,setFilterType:Y,filterStatus:te,setFilterStatus:ne,filterExitStatus:z,setFilterExitStatus:ke,isAddModalOpen:Q,setIsAddModalOpen:fe,editingEquipment:Z,setEditingEquipment:P,isSmartUpdating:Se,isSmartUpdateConfirmOpen:W,setIsSmartUpdateConfirmOpen:Ie,bulkProgress:me,sortField:ce,setSortField:Ne,sortDirection:xe,setSortDirection:re,qrCodeItem:je,setQrCodeItem:we,isQRModalOpen:Qe,setIsQRModalOpen:Ce,isQRScannerOpen:N,setIsQRScannerOpen:B,selectedIds:ie,setSelectedIds:h,fileInputRef:Pe,isImporting:It,isHistoryModalOpen:u,setIsHistoryModalOpen:Be,selectedEquipHistory:Ge,currentEquipName:dt,isAnalyzing:it,isBulkUpdating:ot,suggestedUpdate:de,setSuggestedUpdate:lt,isReviewModalOpen:Ct,setIsReviewModalOpen:ct,isBulkConfirmOpen:pt,setIsBulkConfirmOpen:vt,selectedEquipment:mt,newEquipment:Te,setNewEquipment:se,handleAddEquipment:Wt,handleDeleteEquipment:Xt,handleImportXLS:tr,handleDownloadGeneralInventoryTemplate:he,handleExportGeneralInventoryXLS:rr,handleUpdateStatus:Re,handleInlineUpdate:Ut,handleQuickAddRow:sr,handleDuplicateEquipment:Nt,fetchHistory:X,handleExportXLS:ar,handlePrintList:qe,handlePrintInventoryCards:ge,isStickerModalOpen:ve,setIsStickerModalOpen:Ee,stickerModalItem:$,setStickerModalItem:C,handleExportPDF:Dt,handleExportWord:At,handleSmartUpdate:Oe,handlePrint:Qt,handleSort:nr,handleToggleSelect:Pt,handleSelectAll:Bt,handleBulkDelete:Ft,handleBulkStatusUpdate:Ht,handleRequestSmartUpdate:n,handleApproveUpdate:a,handleBulkSmartUpdate:J,filteredEquipment:m,statusCounts:Ve,rowVirtualizer:_e,parentRef:I,totalPieces:p,totalAvailable:ir,totalBroken:Br,totalTypes:Fr,totalEstimatedValue:Hr}}function fa({isNested:l=!1}){var Pt,Bt,Ft,Ht;const{t:i,i18n:g}=ts(),{schoolName:T,directorate:E,commune:f,equipment:L,loading:K,searchTerm:S,setSearchTerm:b,filterType:j,setFilterType:M,filterStatus:c,setFilterStatus:_,filterExitStatus:ye,setFilterExitStatus:et,isAddModalOpen:ve,setIsAddModalOpen:Ee,editingEquipment:$,setEditingEquipment:C,bulkProgress:ee,sortField:D,setSortField:G,sortDirection:Y,setSortDirection:te,qrCodeItem:ne,setQrCodeItem:z,isQRModalOpen:ke,setIsQRModalOpen:Q,isQRScannerOpen:fe,setIsQRScannerOpen:Z,selectedIds:P,setSelectedIds:Se,fileInputRef:R,isImporting:W,isHistoryModalOpen:Ie,setIsHistoryModalOpen:me,selectedEquipHistory:le,currentEquipName:ce,isBulkUpdating:Ne,suggestedUpdate:xe,setSuggestedUpdate:re,isReviewModalOpen:je,setIsReviewModalOpen:we,isBulkConfirmOpen:Qe,setIsBulkConfirmOpen:Ce,newEquipment:N,setNewEquipment:B,handleAddEquipment:ie,handleDeleteEquipment:h,handleImportXLS:I,handleDownloadGeneralInventoryTemplate:F,handleExportGeneralInventoryXLS:Pe,handleInlineUpdate:It,handleQuickAddRow:gt,handleDuplicateEquipment:u,fetchHistory:Be,handlePrintList:Ge,handlePrintInventoryCards:tt,isStickerModalOpen:dt,setIsStickerModalOpen:nt,stickerModalItem:it,handleExportPDF:yt,handleExportWord:ot,handlePrint:ut,handleSort:de,handleToggleSelect:lt,handleSelectAll:Ct,handleBulkDelete:ct,handleBulkStatusUpdate:pt,handleApproveUpdate:vt,handleBulkSmartUpdate:mt,filteredEquipment:ue,statusCounts:Te,rowVirtualizer:se,parentRef:Fe,totalPieces:xt,totalAvailable:Wt,totalBroken:Xt,totalTypes:Jt,totalEstimatedValue:Ke}=Ws(l),{academicYear:$t,jobTitle:zt,educationLevel:er}=Lr(),{userProfile:He}=is(),{openPrintPreview:tr}=Mr(),[he,rr]=d.useState(!0),[Re,Ut]=d.useState({}),[sr,Nt]=d.useState(!1),[X,ar]=d.useState(!0),[qe,ge]=d.useState(null),Dt=d.useRef(null);d.useEffect(()=>{if(!qe)return;const n=J=>{Dt.current&&!Dt.current.contains(J.target)&&ge(null)},a=J=>{J.key==="Escape"&&ge(null)};return document.addEventListener("mousedown",n),document.addEventListener("keydown",a),()=>{document.removeEventListener("mousedown",n),document.removeEventListener("keydown",a)}},[qe]);const At=()=>{Ee(!1),C(null),B({name:"",type:"glassware",serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""})},Oe=(n,a,J)=>{It(n,a,J);const m=`${n}_${String(a)}`;Ut(_e=>({..._e,[m]:!0})),setTimeout(()=>{Ut(_e=>{const Ve={..._e};return delete Ve[m],Ve})},1400)},Qt=n=>{C(n),B({name:n.name,type:n.type,serialNumber:n.serialNumber,status:n.status,totalQuantity:n.totalQuantity,availableQuantity:n.availableQuantity,brokenQuantity:n.brokenQuantity,supplier:n.source||n.supplier||"",location:n.location||"",notes:n.notes||"",source:n.source||n.supplier||"",price:n.price||"",registrationDate:n.registrationDate||n.foundationalInventory||"",exitDate:n.exitDate||"",foundationalInventory:n.foundationalInventory||"",decennialReview:n.decennialReview||""}),Ee(!0)},nr=_r(zt,He==null?void 0:He.grade);return e.jsxs("div",{className:O("space-y-6 max-w-7xl mx-auto pb-24 font-sans",!l&&"px-4 sm:px-6"),dir:g.language==="ar"?"rtl":"ltr",children:[!l&&e.jsx(rs,{children:e.jsx("title",{children:"سجل الوسائل التعليمية — نظام تسيير المخابر"})}),e.jsx("input",{type:"file",ref:R,onChange:I,className:"hidden",accept:".xls,.xlsx"}),e.jsxs("div",{className:"hidden print:block mb-8 border-b-2 border-black pb-6",children:[e.jsxs("div",{className:"flex justify-between items-start mb-4",children:[e.jsxs("div",{className:"text-right text-sm font-bold",children:[e.jsxs("p",{children:["مديرية التربية لولاية: ",E||"أم البواقي"]}),e.jsx("p",{children:Mt(T,f)||"المؤسسة التربوية"})]}),e.jsxs("div",{className:"text-center",children:[e.jsx("p",{className:"font-black text-base",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"font-bold text-sm",children:"وزارة التربية الوطنية"})]}),e.jsx("div",{className:"text-left text-sm font-bold",children:e.jsxs("p",{children:["السنة الدراسية: ",e.jsx("span",{dir:"ltr",children:$t||"2026/2027"})]})})]}),e.jsx("h2",{className:"text-center text-2xl font-black underline mt-6",children:i("equipment.title","سجل الوسائل التعليمية")})]}),!l&&e.jsxs("header",{className:"bg-surface-container-lowest rounded-2xl border border-outline/15 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5",children:[e.jsxs("div",{className:"space-y-1 min-w-0",children:[e.jsx("p",{className:"text-xs font-bold text-primary/75",children:i("equipment.badge","الجرد والمخزون · مخبر الوسائل التعليمية")}),e.jsx("h1",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:i("equipment.title","سجل الوسائل التعليمية")}),e.jsx("p",{className:"text-xs sm:text-sm font-medium text-on-surface/65 max-w-2xl",children:i("equipment.subtitle","إدارة وتتبع الوسائل التعليمية والأجهزة التقنية والزجاجيات وفق سجل الجرد العام")})]}),e.jsxs("div",{ref:Dt,className:"flex flex-wrap items-center gap-2.5 shrink-0",children:[e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-haspopup":"menu","aria-expanded":qe==="print",onClick:()=>ge(n=>n==="print"?null:"print"),className:O("inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",qe==="print"?"bg-primary/10 border-primary/40 text-primary":"bg-surface border-outline/20 text-primary hover:bg-surface-container-low"),children:[e.jsx(Lt,{size:16}),e.jsx("span",{children:"الطباعة والمعاينة"}),e.jsx(wr,{size:14,className:O("transition-transform duration-150",qe==="print"&&"rotate-180")})]}),qe==="print"&&e.jsxs("div",{role:"menu","aria-label":"خيارات الطباعة والمعاينة",className:"absolute end-0 mt-2 w-72 sm:w-80 max-h-[75vh] overflow-y-auto rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40",children:[e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),Nt(!0)},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(ur,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:"معاينة السجل الرسمي (8 أعمدة)"})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),Ge()},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Lt,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:i("equipment.btn_print_list","طباعة القائمة")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),tt()},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Yt,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:i("equipment.btn_print_cards","طباعة بطاقات / ملصقات الجرد")})]}),e.jsx("div",{className:"my-1.5 border-t border-outline/10"}),e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/55",children:"قوائم خاصة حسب الحالة"}),$s.map(n=>e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),Ge(n.status)},className:"w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-2 min-w-0",children:[e.jsx("span",{className:O("w-2 h-2 rounded-full shrink-0",n.dotClass),"aria-hidden":"true"}),e.jsx("span",{className:"truncate",children:n.menuLabel})]}),e.jsx("span",{className:"px-1.5 py-0.5 rounded-md bg-surface-container text-[11px] font-mono tabular-nums text-on-surface/75 shrink-0",children:Te[n.status]||0})]},n.status))]})]}),e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-haspopup":"menu","aria-expanded":qe==="export",onClick:()=>ge(n=>n==="export"?null:"export"),className:O("inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",qe==="export"?"bg-primary/10 border-primary/40 text-primary":"bg-surface border-outline/20 text-primary hover:bg-surface-container-low"),children:[e.jsx(pr,{size:16}),e.jsx("span",{children:"تصدير واستيراد"}),e.jsx(wr,{size:14,className:O("transition-transform duration-150",qe==="export"&&"rotate-180")})]}),qe==="export"&&e.jsxs("div",{role:"menu","aria-label":"خيارات التصدير والاستيراد",className:"absolute end-0 mt-2 w-68 rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40",children:[e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/50",children:"تصدير السجل"}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),Pe()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors text-start cursor-pointer",children:[e.jsx(pr,{size:15,className:"text-emerald-600 shrink-0"}),e.jsx("span",{children:"تصدير سجل الجرد العام (Excel)"})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),yt()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(ur,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:i("common.export_pdf","تصدير PDF")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),ot()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300 transition-colors text-start cursor-pointer",children:[e.jsx(ms,{size:15,className:"text-sky-600 shrink-0"}),e.jsx("span",{children:i("common.export_word","تصدير Word")})]}),e.jsx("div",{className:"my-1.5 border-t border-outline/10"}),e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/50",children:"الاستيراد والقوالب"}),e.jsxs("button",{type:"button",role:"menuitem",disabled:W,onClick:()=>{var n;ge(null),(n=R.current)==null||n.click()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-50 cursor-pointer",children:[e.jsx(xs,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:W?"جاري الاستيراد...":i("common.import_xls","استيراد سجل الجرد (Excel)")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{ge(null),F()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Er,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:"تحميل نموذج Excel الفارغ (8 أعمدة)"})]})]})]}),e.jsxs("div",{className:"inline-flex items-center rounded-xl border border-outline/20 bg-surface p-0.5",children:[e.jsxs("button",{type:"button",onClick:()=>Z(!0),className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer",children:[e.jsx(kr,{size:15}),e.jsx("span",{children:i("common.scan_qr","مسح QR")})]}),e.jsx("span",{className:"h-4 w-px bg-outline/15","aria-hidden":"true"}),e.jsxs("button",{type:"button",onClick:()=>Ce(!0),disabled:Ne,className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer",children:[Ne?e.jsx(Sr,{size:15,className:"animate-spin"}):e.jsx(mr,{size:15}),e.jsx("span",{children:i("equipment.btn_smart_update","تحديث ذكي للكل")})]})]}),e.jsxs("button",{type:"button",onClick:()=>Ee(!0),className:"inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer",children:[e.jsx(Kt,{size:16}),e.jsx("span",{children:i("equipment.btn_add","إضافة وسيلة")})]})]})]}),!l&&e.jsxs("section",{"aria-label":"إحصائيات سجل الوسائل التعليمية",className:"grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3",children:[e.jsxs("button",{type:"button",onClick:()=>_("all"),className:O("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",c==="all"?"border-primary/35":"border-outline/15 hover:border-primary/30"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_types","أصناف الوسائل")}),e.jsx(zr,{size:15,className:"text-primary"})]}),e.jsx("p",{className:"text-2xl font-black text-primary font-mono tabular-nums mt-2",children:Jt})]}),e.jsxs("button",{type:"button",onClick:()=>_("all"),className:"p-4 rounded-2xl border border-outline/15 hover:border-primary/30 bg-surface-container-lowest text-start transition-colors cursor-pointer",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_total_pieces","إجمالي الكميات")}),e.jsx(Ir,{size:15,className:"text-primary"})]}),e.jsx("p",{className:"text-2xl font-black text-primary font-mono tabular-nums mt-2",children:xt})]}),e.jsxs("div",{className:"p-4 rounded-2xl border border-outline/15 bg-surface-container-lowest",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:"القيمة التقديرية"}),e.jsx(bs,{size:15,className:"text-emerald-600 dark:text-emerald-400"})]}),e.jsx("p",{className:"text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2 truncate",children:Ke>0?`${Ke.toLocaleString("fr-DZ")} دج`:"قيد التسعير"})]}),e.jsxs("button",{type:"button",onClick:()=>_(c==="functional"?"all":"functional"),className:O("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",c==="functional"?"border-emerald-500/45 bg-emerald-500/[0.04]":"border-outline/15 hover:border-emerald-500/35"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_functional","سليمة / جاهزة")}),e.jsx(Cr,{size:15,className:"text-emerald-600 dark:text-emerald-400"})]}),e.jsx("p",{className:"text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2",children:Wt})]}),e.jsxs("button",{type:"button",onClick:()=>_(c==="broken"?"all":"broken"),className:O("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",c==="broken"?"border-error/45 bg-error/[0.04]":"border-outline/15 hover:border-error/35"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_broken","صيانة / مشطوبة")}),e.jsx($r,{size:15,className:"text-error"})]}),e.jsx("p",{className:"text-2xl font-black text-error font-mono tabular-nums mt-2",children:Xt})]})]}),e.jsxs("div",{className:"bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline/15",children:[e.jsxs("div",{className:"p-4 flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-surface-container-low/50 border-b border-outline/10",children:[e.jsxs("div",{className:"flex flex-1 flex-wrap items-center gap-2.5",children:[e.jsxs("div",{className:"relative min-w-[230px] flex-1 max-w-md group",children:[e.jsx(Ur,{className:"absolute start-3.5 top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors",size:16}),e.jsx("input",{type:"text","aria-label":"بحث في سجل الوسائل التعليمية",className:"w-full bg-surface border border-outline/15 rounded-xl ps-10 pe-8 py-2 text-xs font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"بحث بالتسمية، رقم التسجيل، المصدر، القيمة، الملاحظات...",value:S,onChange:n=>b(n.target.value)}),S&&e.jsx("button",{type:"button","aria-label":"مسح البحث",onClick:()=>b(""),className:"absolute end-2.5 top-1/2 -translate-y-1/2 text-on-surface/45 hover:text-primary p-1 cursor-pointer",children:e.jsx(ht,{size:14})})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(fs,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب النوع",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:j,onChange:n=>M(n.target.value),children:[e.jsx("option",{value:"all",children:"كل الأنواع"}),e.jsx("option",{value:"glassware",children:"زجاجيات مخبرية"}),e.jsx("option",{value:"tech",children:"أجهزة تقنية"}),e.jsx("option",{value:"smart",children:"محدّث ذكياً"}),e.jsx("option",{value:"other",children:"أخرى"})]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(hs,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الحالة",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:c,onChange:n=>_(n.target.value),children:[e.jsx("option",{value:"all",children:"كل الحالات"}),Tr.map(n=>e.jsx("option",{value:n.value,children:n.label},n.value))]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(gs,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب وضعية التواجد",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:ye,onChange:n=>et(n.target.value),children:[e.jsx("option",{value:"all",children:"الكل (الحالية + المشطوبة)"}),e.jsx("option",{value:"active",children:"المتواجدة حالياً فقط"}),e.jsx("option",{value:"exited",children:"المشطوبة / الخارجة"})]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-primary/20",children:[e.jsx(We,{size:14,className:"text-primary shrink-0"}),e.jsxs("select",{"aria-label":"ترتيب الجدول",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:`${D}_${Y}`,onChange:n=>{const a=n.target.value,[J,m]=a.split("_");G(J),te(m)},children:[e.jsx("option",{value:"serialNumber_asc",children:"رقم التسجيل (1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"رقم التسجيل (99 ← 1)"}),e.jsx("option",{value:"price_desc",children:"القيمة (الأعلى أولاً)"}),e.jsx("option",{value:"price_asc",children:"القيمة (الأدنى أولاً)"}),e.jsx("option",{value:"name_asc",children:"التسمية (أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"التسمية (ي ← أ)"}),e.jsx("option",{value:"registrationDate_desc",children:"تاريخ التكفل (الأحدث)"}),e.jsx("option",{value:"registrationDate_asc",children:"تاريخ التكفل (الأقدم)"}),e.jsx("option",{value:"totalQuantity_desc",children:"الكمية (الأكبر أولاً)"}),e.jsx("option",{value:"totalQuantity_asc",children:"الكمية (الأقل أولاً)"}),e.jsx("option",{value:"exitDate_desc",children:"تاريخ الخروج (الأحدث)"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2 justify-end shrink-0",children:[e.jsxs("button",{type:"button",onClick:gt,className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",title:"إضافة سطر جديد فارغ مباشرة في الجدول",children:[e.jsx(Kt,{size:14}),e.jsx("span",{children:"سطر سريع"})]}),e.jsxs("button",{type:"button","aria-pressed":he,onClick:()=>rr(!he),className:O("inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer",he?"bg-amber-500/12 border-amber-500/35 text-amber-800 dark:text-amber-300":"bg-surface border-outline/15 text-on-surface/65 hover:text-primary"),title:"تفعيل أو تعطيل التعديل المباشر داخل خلايا الجدول",children:[e.jsx(xr,{size:14}),e.jsx("span",{children:he?"تعديل مباشر: مفعل":"تعديل مباشر: معطل"})]}),e.jsxs("button",{type:"button","aria-pressed":X,onClick:()=>ar(!X),className:O("inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer",X?"bg-primary/10 border-primary/25 text-primary":"bg-surface border-outline/15 text-on-surface/65 hover:text-primary"),children:[e.jsx(ys,{size:14}),e.jsx("span",{children:X?"ملائم للشاشة":"عرض موسّع"})]})]})]}),e.jsx("div",{className:O("overflow-y-auto max-h-[700px] custom-scrollbar",X?"overflow-x-hidden w-full":"overflow-x-auto"),ref:Fe,children:e.jsxs("table",{className:O("w-full text-right border-collapse",X?"table-fixed text-xs":"min-w-[1250px] text-xs"),children:[e.jsx("thead",{className:"sticky top-0 z-20",children:e.jsxs("tr",{className:"bg-surface-container-low text-on-surface/70 text-[11px] font-black border-b border-outline/15",children:[e.jsx("th",{className:O("py-3 text-center",X?"w-9":"w-10"),children:e.jsx("button",{type:"button",role:"checkbox","aria-checked":P.length===ue.length&&ue.length>0,"aria-label":"تحديد كل الصفوف",onClick:Ct,className:O("w-4 h-4 rounded border-2 cursor-pointer flex items-center justify-center transition-colors mx-auto",P.length===ue.length&&ue.length>0?"bg-primary border-primary text-on-primary":"border-outline/35 hover:border-primary/60"),children:P.length===ue.length&&ue.length>0&&e.jsx(ze,{size:10,strokeWidth:3})})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-20":"w-24",D==="serialNumber"&&"text-primary"),onClick:()=>de("serialNumber"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"رقم التسجيل"}),D==="serialNumber"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-24":"w-28",D==="registrationDate"&&"text-primary"),onClick:()=>de("registrationDate"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"تاريخ التكفل"}),D==="registrationDate"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-2 text-start",X?"w-[21%]":"w-64",D==="name"&&"text-primary"),onClick:()=>de("name"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("span",{children:"تعيين الشيء"}),D==="name"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-14":"w-16",D==="totalQuantity"&&"text-primary"),onClick:()=>de("totalQuantity"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"الكمية"}),D==="totalQuantity"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-[10%]":"w-28",(D==="source"||D==="supplier")&&"text-primary"),onClick:()=>de("source"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"مصدره"}),D==="source"||D==="supplier"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-20":"w-24",D==="price"&&"text-primary"),onClick:()=>de("price"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"قیمته"}),D==="price"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-[10%]":"w-28",D==="location"&&"text-primary"),onClick:()=>de("location"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"التعيين"}),D==="location"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-28":"w-32",D==="status"&&"text-primary"),onClick:()=>de("status"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"الحالة"}),D==="status"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-20":"w-24",D==="exitDate"&&"text-primary"),onClick:()=>de("exitDate"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"خروجه"}),D==="exitDate"?Y==="asc"?e.jsx(st,{size:13,className:"text-primary"}):e.jsx(at,{size:13,className:"text-primary"}):e.jsx(We,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center whitespace-nowrap px-1",X?"w-[10%]":"w-32"),children:"ملاحظات"}),e.jsx("th",{className:O("py-3 text-center whitespace-nowrap px-1",X?"w-28":"w-32"),children:"إجراءات"})]})}),e.jsx("tbody",{className:"divide-y divide-outline/10 relative w-full",children:K?e.jsx("tr",{children:e.jsx("td",{colSpan:12,className:"px-6 py-16 text-center",children:e.jsxs("div",{className:"flex flex-col items-center gap-3",children:[e.jsx("div",{className:"w-8 h-8 border-2 border-primary/15 border-t-primary rounded-full animate-spin"}),e.jsx("p",{className:"text-on-surface/55 font-bold text-xs",children:i("common.loading","جاري تحميل البيانات...")})]})})}):ue.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:12,className:"px-6 py-16 text-center",children:e.jsxs("div",{className:"flex flex-col items-center gap-3",children:[e.jsx(Ir,{size:44,className:"text-on-surface/25"}),e.jsx("p",{className:"text-sm font-black text-on-surface/70",children:i("common.empty","لا توجد وسائل تعليمية مطابقة للبحث")}),e.jsxs("button",{type:"button",onClick:gt,className:"mt-1 bg-primary text-on-primary text-xs px-4 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer",children:[e.jsx(Kt,{size:14}),e.jsx("span",{children:"إضافة أول وسيلة الآن"})]})]})})}):e.jsxs(e.Fragment,{children:[se.getVirtualItems().length>0&&se.getVirtualItems()[0].start>0&&e.jsx("tr",{children:e.jsx("td",{style:{height:`${se.getVirtualItems()[0].start}px`},colSpan:12})}),se.getVirtualItems().map(n=>{const a=ue[n.index],J=P.includes(a.id),m=a.smartNameAr||a.name,_e=a.registrationDate||a.foundationalInventory||"",Ve=a.source||a.supplier||"";return e.jsxs("tr",{ref:se.measureElement,"data-index":n.index,className:O("hover:bg-primary/[0.03] transition-colors group text-xs",J&&"bg-primary/[0.05]"),children:[e.jsx("td",{className:"py-2 px-1 text-center",children:e.jsx("button",{type:"button",role:"checkbox","aria-checked":J,"aria-label":`تحديد ${m}`,onClick:p=>{p.stopPropagation(),lt(a.id)},className:O("w-4 h-4 rounded border cursor-pointer flex items-center justify-center transition-colors mx-auto",J?"bg-primary border-primary text-on-primary":"border-outline/35 group-hover:border-primary/60"),children:J&&e.jsx(ze,{size:10,strokeWidth:3})})}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"رقم التسجيل",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary/85 text-xs transition-colors",defaultValue:a.serialNumber||"",placeholder:"---",onBlur:p=>Oe(a.id,"serialNumber",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_serial_${a.serialNumber||""}`):e.jsx("span",{dir:"ltr",className:"font-mono tabular-nums font-bold text-primary/85",children:a.serialNumber||"---"}),Re[`${a.id}_serialNumber`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"تاريخ التكفل",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-primary/80 text-[11px] transition-colors",defaultValue:_e,placeholder:"DD/MM/YYYY",onBlur:p=>Oe(a.id,"registrationDate",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_reg_${_e}`):e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums font-semibold text-primary/80",children:_e||"---"}),Re[`${a.id}_registrationDate`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-2 text-start relative",children:[he?e.jsxs("div",{className:"flex items-center gap-1.5 w-full",children:[e.jsx("span",{className:"text-primary/50 shrink-0",title:a.type==="tech"?"جهاز تقني":"زجاجيات / وسيلة",children:a.type==="tech"?e.jsx(Dr,{size:14}):e.jsx(br,{size:14})}),e.jsx("input",{type:"text","aria-label":"تعيين الشيء",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1.5 py-1 font-bold text-primary text-xs transition-colors truncate focus:truncate-none",defaultValue:m,placeholder:"اسم الوسيلة...",onBlur:p=>Oe(a.id,"name",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_name_${m}`)]}):e.jsxs("div",{className:"flex items-center gap-1.5 truncate",children:[e.jsx("span",{className:"text-primary/50 shrink-0",children:a.type==="tech"?e.jsx(Dr,{size:14}):e.jsx(br,{size:14})}),e.jsx("span",{className:"font-bold text-primary truncate",title:m,children:m})]}),Re[`${a.id}_name`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"number",min:"0","aria-label":"الكمية",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary text-xs transition-colors",defaultValue:a.totalQuantity,onBlur:p=>Oe(a.id,"totalQuantity",Number(p.target.value)||0),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_qty_${a.totalQuantity}`):e.jsx("span",{className:"font-mono tabular-nums font-bold text-primary text-xs",children:a.totalQuantity}),Re[`${a.id}_totalQuantity`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text","aria-label":"مصدره",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate",defaultValue:Ve,placeholder:"المصدر...",onBlur:p=>Oe(a.id,"source",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_src_${Ve}`):e.jsx("span",{className:"font-medium text-on-surface/75 text-[11px] truncate block",title:Ve||"---",children:Ve||"---"}),Re[`${a.id}_source`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"القيمة",className:"w-full bg-emerald-500/5 hover:bg-emerald-500/10 focus:bg-surface border border-emerald-500/15 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 text-[11px] transition-colors truncate",defaultValue:a.price||"",placeholder:"القيمة...",onBlur:p=>Oe(a.id,"price",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_price_${a.price||""}`):e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 truncate block",children:a.price||"---"}),Re[`${a.id}_price`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text","aria-label":"التعيين",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate",defaultValue:a.location||"",placeholder:"الموقع...",onBlur:p=>Oe(a.id,"location",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_loc_${a.location||""}`):e.jsx("span",{className:"font-medium text-on-surface/75 text-[11px] truncate block",title:a.location||"---",children:a.location||"---"}),Re[`${a.id}_location`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[e.jsxs("select",{"aria-label":`حالة ${m}`,className:O("w-full rounded-lg px-1 py-1 text-[11px] font-bold border transition-colors cursor-pointer text-center",a.status==="maintenance"?"bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300":a.status==="needs_inspection"?"bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300":a.status==="reserved"?"bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300":a.status==="in_storage"?"bg-slate-500/10 border-slate-500/25 text-slate-700 dark:text-slate-300":a.status==="missing"?"bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-300":a.status==="written_off"?"bg-zinc-500/10 border-zinc-500/30 text-zinc-700 dark:text-zinc-300":a.status==="broken"?"bg-error/10 border-error/25 text-error":"bg-primary/5 border-primary/15 text-primary"),value:a.status||"functional",onChange:p=>Oe(a.id,"status",p.target.value),children:[e.jsx("option",{value:"functional",children:"سليم"}),e.jsx("option",{value:"maintenance",children:"صيانة"}),e.jsx("option",{value:"needs_inspection",children:"يحتاج فحص"}),e.jsx("option",{value:"reserved",children:"محجوز / قيد الاستخدام"}),e.jsx("option",{value:"in_storage",children:"في المخزن"}),e.jsx("option",{value:"broken",children:"تالف / مقترح للإسقاط"}),e.jsx("option",{value:"missing",children:"مفقود"}),e.jsx("option",{value:"written_off",children:"إسقاط"})]}),Re[`${a.id}_status`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"خروجه",className:O("w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-[11px] transition-colors truncate",a.exitDate&&a.exitDate!=="---"&&a.exitDate!=="-"?"text-error font-bold bg-error/5":"text-on-surface/60"),defaultValue:a.exitDate||"",placeholder:"---",onBlur:p=>Oe(a.id,"exitDate",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_exit_${a.exitDate||""}`):e.jsx("span",{dir:"ltr",className:O("text-[11px] font-mono tabular-nums font-semibold block truncate",a.exitDate&&a.exitDate!=="---"&&a.exitDate!=="-"?"text-error font-bold":"text-on-surface/45"),children:a.exitDate||"---"}),Re[`${a.id}_exitDate`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1.5 text-start relative",children:[he?e.jsx("input",{type:"text","aria-label":"ملاحظات",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-[11px] text-on-surface/75 transition-colors truncate focus:truncate-none",defaultValue:a.notes||"",placeholder:"ملاحظات...",onBlur:p=>Oe(a.id,"notes",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_notes_${a.notes||""}`):e.jsx("span",{className:"text-[11px] text-on-surface/60 truncate block",title:a.notes||"---",children:a.notes||"---"}),Re[`${a.id}_notes`]&&e.jsx(ze,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsx("td",{className:"py-2 px-1 text-center",children:e.jsxs("div",{className:"flex items-center justify-center gap-0.5 opacity-85 group-hover:opacity-100 transition-opacity",children:[e.jsx("button",{type:"button",onClick:()=>Qt(a),"aria-label":`تعديل ${m}`,title:"تعديل تفصيلي",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(xr,{size:13})}),e.jsx("button",{type:"button",onClick:()=>u(a),"aria-label":`نسخ ${m}`,title:"نسخ برقم تسجيل جديد",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(vs,{size:13})}),e.jsx("button",{type:"button",onClick:()=>{z(a),Q(!0)},"aria-label":`رمز QR لـ ${m}`,title:"رمز الاستجابة السريعة QR",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(kr,{size:13})}),a.type==="glassware"?e.jsx("button",{type:"button",onClick:async()=>{const p=ws(a.smartNameAr||a.name,a.name),ir=await Es({schoolName:T,directorate:E,commune:f,academicYear:$t,jobTitle:zt,userGrade:He==null?void 0:He.grade,educationLevel:(He==null?void 0:He.educationLevel)||er});tr(ks({items:[{id:a.id,nameAr:a.smartNameAr||a.name,designationFr:p.designationFr,type:p.type,unit:"قطعة",quantity:Number(a.totalQuantity)||1,status:a.status==="broken"||a.status==="written_off"?"مكسورة":a.status==="missing"?"مفقودة":a.status==="maintenance"||a.status==="needs_inspection"?"تحتاج إصلاح":"جيدة",location:a.location||p.defaultLocation,notes:a.notes||p.careAndSafety}],schoolInfo:ir,title:`بطاقة مخزون زجاجية — ${a.smartNameAr||a.name}`}))},"aria-label":`بطاقة مخزون لـ ${m}`,title:"طباعة بطاقة مخزون الزجاجية",className:"p-1.5 text-sky-600 hover:text-sky-700 hover:bg-sky-500/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(br,{size:13})}):e.jsx("button",{type:"button",onClick:()=>tt(a),"aria-label":`ملصق جرد لـ ${m}`,title:"طباعة ملصق الجرد والتعريف",className:"p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Yt,{size:13})}),e.jsx("button",{type:"button",onClick:()=>ut(a),"aria-label":`طباعة بطاقة ${m}`,title:"طباعة بطاقة تقنية فردية",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Lt,{size:13})}),e.jsx("button",{type:"button",onClick:()=>Be(a.id,m),"aria-label":`سجل صيانة ${m}`,title:"سجل الصيانة والحركات",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(fr,{size:13})}),e.jsx("button",{type:"button",onClick:()=>h(a.id,a.name),"aria-label":`حذف ${m}`,title:"حذف الصنف",className:"p-1.5 text-error/70 hover:text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Ar,{size:13})})]})})]},a.id)}),se.getVirtualItems().length>0&&se.getTotalSize()-(((Bt=(Pt=se.getVirtualItems())==null?void 0:Pt.at(-1))==null?void 0:Bt.end)||0)>0&&e.jsx("tr",{children:e.jsx("td",{style:{height:`${se.getTotalSize()-(((Ht=(Ft=se.getVirtualItems())==null?void 0:Ft.at(-1))==null?void 0:Ht.end)||0)}px`},colSpan:12})})]})})]})})]}),e.jsx(Je,{children:P.length>0&&e.jsxs(be.div,{initial:{y:80,opacity:0},animate:{y:0,opacity:1},exit:{y:80,opacity:0},className:"fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-secondary text-white px-5 py-3 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 w-[calc(100vw-2rem)] max-w-2xl border border-white/15",children:[e.jsxs("span",{className:"text-xs font-black font-mono tabular-nums",children:[P.length," صنف محدد"]}),e.jsxs("div",{className:"flex items-center gap-2 flex-wrap",children:[e.jsxs("button",{type:"button",onClick:()=>pt("functional"),className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-100 hover:bg-emerald-600 hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Cr,{size:13}),e.jsx("span",{children:"سليم"})]}),e.jsxs("button",{type:"button",onClick:()=>pt("broken"),className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx($r,{size:13}),e.jsx("span",{children:"تالف"})]}),e.jsxs("select",{"aria-label":"تغيير الحالة الجماعية",className:"px-2.5 py-1.5 rounded-lg bg-white/15 text-white border border-white/20 text-xs font-bold cursor-pointer focus:outline-none",value:"",onChange:n=>{n.target.value&&pt(n.target.value)},children:[e.jsx("option",{value:"",className:"text-zinc-900",children:"تغيير الحالة إلى..."}),Tr.map(n=>e.jsx("option",{value:n.value,className:"text-zinc-900",children:n.label},n.value))]}),e.jsxs("button",{type:"button",onClick:()=>{const n=L.filter(m=>P.includes(m.id)),a=Ae.json_to_sheet(n.map(m=>({"رقم التسجيل":m.serialNumber||"","تعيين الشيء":m.smartNameAr||m.name,النوع:m.type,الكمية:m.totalQuantity,الحالة:Ue(m.status)}))),J=Ae.book_new();Ae.book_append_sheet(J,a,"الوسائل_المحددة"),Zt(J,`وسائل_تعليمية_محددة_${Date.now()}.xlsx`)},className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Er,{size:13}),e.jsx("span",{children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:ct,className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Ar,{size:13}),e.jsx("span",{children:"حذف"})]}),e.jsx("button",{type:"button",onClick:()=>Se([]),"aria-label":"إلغاء التحديد",className:"p-1.5 hover:bg-white/15 rounded-lg transition-colors cursor-pointer",children:e.jsx(ht,{size:16})})]})]})}),e.jsx(Je,{children:ve&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"equip-modal-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:At,className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-outline/15",children:[e.jsxs("div",{className:"px-6 py-4 flex justify-between items-center bg-surface-container-low border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary rounded-xl text-on-primary",children:$?e.jsx(xr,{size:20}):e.jsx(Kt,{size:20})}),e.jsxs("div",{children:[e.jsx("h2",{id:"equip-modal-title",className:"text-lg font-black text-primary",children:$?i("equipment.modal_edit_title","تعديل بيانات الوسيلة"):i("equipment.modal_add_title","إضافة وسيلة تعليمية جديدة")}),e.jsx("p",{className:"text-on-surface/60 text-xs font-medium",children:$?"تحديث بيانات الوسيلة التعليمية أو الجهاز المخبري":"أدخل بيانات الوسيلة التعليمية الجديدة لإدراجها في سجل الجرد"})]})]}),e.jsx("button",{type:"button","aria-label":"إغلاق النافذة",onClick:At,className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(ht,{size:20})})]}),e.jsx("div",{className:"max-h-[75vh] overflow-y-auto custom-scrollbar",children:e.jsxs("form",{onSubmit:ie,className:"p-6 grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"تعيين الشيء / اسم الوسيلة"}),e.jsx("input",{required:!0,className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"مثال: مجهر ضوئي، بيشر 250مل...",value:N.name,onChange:n=>B({...N,name:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_type","النوع")}),e.jsxs("select",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:N.type,onChange:n=>B({...N,type:n.target.value}),children:[e.jsx("option",{value:"glassware",children:"زجاجيات مخبرية"}),e.jsx("option",{value:"tech",children:"أجهزة تقنية / إلكترونية"}),e.jsx("option",{value:"other",children:"أدوات ووسائل أخرى"})]})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"رقم التسجيل / رقم الجرد"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"رقم القيد في سجل الجرد العام",value:N.serialNumber,onChange:n=>B({...N,serialNumber:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"تاريخ التكفل بالتسجيل"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"DD/MM/YYYY",value:N.registrationDate||N.foundationalInventory||"",onChange:n=>B({...N,registrationDate:n.target.value,foundationalInventory:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"مصدره / الممون"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"ميزانية المؤسسة، وزارة التربية، هبة...",value:N.source||N.supplier||"",onChange:n=>B({...N,source:n.target.value,supplier:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"قیمته (دج)"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"45000.00 دج",value:N.price||"",onChange:n=>B({...N,price:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"التعيين / مكان التواجد"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"مخبر العلوم الطبيعية، مخبر الفيزياء...",value:N.location,onChange:n=>B({...N,location:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_status","الحالة التشغيلية")}),e.jsxs("select",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:N.status||"functional",onChange:n=>B({...N,status:n.target.value}),children:[e.jsx("option",{value:"functional",children:"سليم / نشط"}),e.jsx("option",{value:"maintenance",children:"قيد الصيانة"}),e.jsx("option",{value:"needs_inspection",children:"يحتاج فحص"}),e.jsx("option",{value:"reserved",children:"محجوز / قيد الاستخدام"}),e.jsx("option",{value:"in_storage",children:"في المخزن"}),e.jsx("option",{value:"broken",children:"تالف / مقترح للإسقاط"}),e.jsx("option",{value:"missing",children:"مفقود"}),e.jsx("option",{value:"written_off",children:"إسقاط"})]})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"خروجه (تاريخ أو سند الإسقاط)"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"اتركه فارغاً إذا كان الصنف نشطاً",value:N.exitDate||"",onChange:n=>B({...N,exitDate:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_quantity","إجمالي الكمية")}),e.jsx("input",{type:"number",required:!0,min:"0",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:N.totalQuantity,onChange:n=>{const a=Number(n.target.value)||0;B({...N,totalQuantity:a,availableQuantity:Math.max(0,a-(N.brokenQuantity||0))})}})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"الكمية التالفة"}),e.jsx("input",{type:"number",min:"0",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:N.brokenQuantity,onChange:n=>{const a=Number(n.target.value)||0;B({...N,brokenQuantity:a,availableQuantity:Math.max(0,(N.totalQuantity||0)-a)})}})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("inventory_cards.col_decennial","المراجعة العشرية")}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"بيانات المراجعة العشرية",value:N.decennialReview,onChange:n=>B({...N,decennialReview:n.target.value})})]}),e.jsxs("div",{className:"col-span-full space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_notes","ملاحظات")}),e.jsx("textarea",{rows:3,className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none",placeholder:"أي ملاحظات إضافية...",value:N.notes,onChange:n=>B({...N,notes:n.target.value})})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center justify-end gap-2.5 pt-2 border-t border-outline/10",children:[e.jsx("button",{type:"button",onClick:At,className:"px-5 py-2.5 rounded-xl bg-surface-container-low text-on-surface/70 text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"submit",className:"px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:$?i("common.save","حفظ التعديلات"):"تأكيد إضافة الوسيلة"})]})]})})]})]})}),e.jsx(Je,{children:Ie&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"history-modal-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>me(!1),className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-2xl rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-hidden flex flex-col border border-outline/15",children:[e.jsxs("div",{className:"flex justify-between items-center pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary/10 rounded-xl text-primary",children:e.jsx(fr,{size:20})}),e.jsxs("div",{children:[e.jsx("h2",{id:"history-modal-title",className:"text-lg font-black text-primary",children:"سجل الصيانة والحركات"}),e.jsx("p",{className:"text-on-surface/60 text-xs font-bold",children:ce})]})]}),e.jsx("button",{type:"button","aria-label":"إغلاق سجل الحركات",onClick:()=>me(!1),className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(ht,{size:20})})]}),e.jsx("div",{className:"flex-1 overflow-y-auto pt-4 space-y-3 custom-scrollbar",children:le.length===0?e.jsxs("div",{className:"flex flex-col items-center gap-3 py-16 text-on-surface/35",children:[e.jsx(fr,{size:48}),e.jsx("p",{className:"text-sm font-bold",children:"لا يوجد سجل حركات أو صيانة لهذه الوسيلة"})]}):le.map(n=>e.jsxs("div",{className:"p-4 rounded-xl bg-surface-container-low/60 border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex justify-between items-center gap-2 text-xs",children:[e.jsx("span",{className:"font-black text-primary",children:Ue(n.newStatus)}),e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums text-on-surface/55",children:Ls(n.date)})]}),e.jsx("p",{className:"text-xs text-on-surface/80 font-medium leading-relaxed",children:n.note})]},n.id))})]})]})}),e.jsx(Je,{children:ke&&ne&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"qr-modal-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>Q(!1),className:"absolute inset-0 bg-black/55 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.95,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.95,y:16},className:"relative bg-surface w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-outline/15 p-6 flex flex-col items-center gap-5",children:[e.jsxs("div",{className:"text-center space-y-1",children:[e.jsx("h2",{id:"qr-modal-title",className:"text-lg font-black text-primary",children:ne.smartNameAr||ne.name}),e.jsx("p",{dir:"ltr",className:"text-xs font-mono tabular-nums text-on-surface/60 font-bold",children:ne.serialNumber||"بدون رقم تسجيل"})]}),e.jsx("div",{className:"bg-white p-4 rounded-2xl border border-outline/15",children:e.jsx(Or,{value:JSON.stringify({id:ne.id,type:"equipment",name:ne.name}),size:184,level:"M"})}),e.jsxs("div",{className:"w-full space-y-2.5",children:[e.jsxs("button",{type:"button",onClick:()=>{tt(ne),Q(!1)},className:"w-full bg-primary text-on-primary py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors cursor-pointer",children:[e.jsx(Yt,{size:15}),e.jsx("span",{children:"معاينة وطباعة ملصق الجرد"})]}),e.jsx("button",{type:"button",onClick:()=>Q(!1),className:"w-full py-2.5 rounded-xl border border-outline/20 text-xs font-bold text-on-surface/75 hover:bg-surface-container-low transition-colors cursor-pointer",children:"إغلاق"})]})]})]})}),e.jsx(Je,{children:Qe&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"bulk-smart-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>Ce(!1),className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},exit:{opacity:0,scale:.96},className:"relative bg-surface w-full max-w-md rounded-2xl border border-outline/15 shadow-2xl p-6 text-center space-y-4",children:[e.jsx("div",{className:"w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto text-primary",children:e.jsx(mr,{size:24})}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("h2",{id:"bulk-smart-title",className:"text-lg font-black text-primary",children:"تحديث ذكي شامل للوسائل التعليمية"}),e.jsx("p",{className:"text-on-surface/70 text-xs font-medium leading-relaxed",children:"سيقوم النظام بتحسين المسميات والأوصاف العلمية لجميع الوسائل المسجلة في القائمة. هل تود المتابعة؟"})]}),e.jsxs("div",{className:"flex gap-2.5 pt-2",children:[e.jsx("button",{type:"button",onClick:()=>Ce(!1),className:"flex-1 bg-surface-container-low text-on-surface/75 py-2.5 rounded-xl text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"button",onClick:mt,className:"flex-1 bg-primary text-on-primary py-2.5 rounded-xl text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:"تأكيد التحديث"})]})]})]})}),e.jsx(Je,{children:je&&xe&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"review-smart-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},exit:{opacity:0,scale:.96},className:"relative bg-surface w-full max-w-lg rounded-2xl border border-outline/15 shadow-2xl p-6 space-y-5",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary/10 rounded-xl text-primary",children:e.jsx(mr,{size:20})}),e.jsx("h2",{id:"review-smart-title",className:"text-lg font-black text-primary",children:"اقتراح تحسين بيانات الوسيلة"})]}),e.jsxs("div",{className:"space-y-3",children:[e.jsxs("div",{className:"p-4 bg-surface-container-low rounded-xl border border-outline/10",children:[e.jsx("p",{className:"text-[11px] font-bold text-primary/65 mb-1",children:"الاسم المقترح"}),e.jsx("p",{className:"text-base font-black text-primary",children:xe.smartNameAr})]}),e.jsxs("div",{className:"p-4 bg-surface-container-low rounded-xl border border-outline/10",children:[e.jsx("p",{className:"text-[11px] font-bold text-primary/65 mb-1",children:"الوصف المقترح"}),e.jsx("p",{className:"text-xs font-medium text-on-surface/80 leading-relaxed",children:xe.smartDescriptionAr})]})]}),e.jsxs("div",{className:"flex gap-2.5",children:[e.jsx("button",{type:"button",onClick:()=>{we(!1),re(null)},className:"flex-1 bg-surface-container-low text-on-surface/75 py-2.5 rounded-xl text-xs font-bold cursor-pointer",children:"تجاهل"}),e.jsx("button",{type:"button",onClick:vt,className:"flex-1 bg-primary text-on-primary py-2.5 rounded-xl text-xs font-black hover:bg-primary/90 cursor-pointer",children:"اعتماد التحديث"})]})]})]})}),e.jsx(Je,{children:Ne&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-label":"تقدم التحديث الذكي",className:"fixed inset-0 z-[105] flex items-center justify-center p-4",children:[e.jsx("div",{className:"absolute inset-0 bg-black/45 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},className:"relative bg-surface p-8 rounded-2xl border border-outline/15 shadow-2xl text-center max-w-sm w-full space-y-4",children:[e.jsx(Sr,{className:"w-10 h-10 text-primary mx-auto animate-spin"}),e.jsxs("div",{children:[e.jsx("h2",{className:"text-lg font-black text-primary",children:"جاري التحديث الذكي"}),e.jsx("p",{className:"text-on-surface/65 text-xs font-medium mt-1",children:"يرجى عدم إغلاق الصفحة حتى اكتمال المعالجة"})]}),e.jsx("div",{className:"h-2.5 bg-surface-container-low rounded-full overflow-hidden",children:e.jsx("div",{className:"h-full bg-primary transition-all duration-300",style:{width:`${ee.total>0?ee.current/ee.total*100:0}%`}})}),e.jsxs("p",{className:"text-xs font-mono tabular-nums font-bold text-primary",children:[ee.current," / ",ee.total]})]})]})}),e.jsx(Je,{children:fe&&e.jsx(os,{onClose:()=>Z(!1),onScan:n=>{Z(!1);let a=n;try{const m=JSON.parse(n);if(m.id)a=m.id;else if(m.inv){const _e=L.find(Ve=>Ve.serialNumber===m.inv);_e&&(a=_e.id)}}catch{n.startsWith("APP_ID_")&&(a=n.split("_").slice(2,-1).join("_"))}b(a);const J=L.find(m=>m.id===a||m.id===n);J?Qt(J):A("عذراً، لم يتم العثور على الوسيلة بهذه الشيفرة.","warning")}})}),e.jsx(Je,{children:sr&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"official-registry-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>Nt(!1),className:"absolute inset-0 bg-black/55 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-6xl max-h-[92vh] rounded-2xl shadow-2xl overflow-hidden border border-outline/15 flex flex-col",children:[e.jsxs("div",{className:"px-5 py-4 bg-surface-container-low border-b border-outline/10 flex flex-wrap justify-between items-center gap-3 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary text-on-primary rounded-xl",children:e.jsx(ur,{size:18})}),e.jsxs("div",{children:[e.jsx("h2",{id:"official-registry-title",className:"text-base sm:text-lg font-black text-primary",children:"سجل الوسائل التعليمية — الجرد العام الرسمي"}),e.jsx("p",{className:"text-xs text-on-surface/60 font-medium",children:"النموذج الوزاري المعتمد وفق التشريع المدرسي الجزائري (8 أعمدة رسمية)"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{type:"button",onClick:Pe,className:"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-colors cursor-pointer",children:[e.jsx(pr,{size:14}),e.jsx("span",{children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:()=>{Nt(!1),Ge()},className:"inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold transition-colors cursor-pointer",children:[e.jsx(Lt,{size:14}),e.jsx("span",{children:"معاينة وطباعة السجل"})]}),e.jsx("button",{type:"button","aria-label":"إغلاق المعاينة الرسمية",onClick:()=>Nt(!1),className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(ht,{size:18})})]})]}),e.jsxs("div",{className:"p-5 sm:p-8 overflow-y-auto flex-1 custom-scrollbar bg-surface",children:[e.jsxs("div",{className:"border-b-2 border-primary pb-5 mb-6",children:[e.jsxs("div",{className:"flex flex-col md:flex-row justify-between items-center md:items-start gap-3 text-xs font-bold text-on-surface",children:[e.jsxs("div",{className:"text-right space-y-1",children:[e.jsx("p",{children:"وزارة التربية الوطنية"}),e.jsxs("p",{children:["مديرية التربية لولاية: ",E||"أم البواقي"]}),e.jsx("p",{children:Mt(T,f)||"المؤسسة التربوية"})]}),e.jsxs("div",{className:"text-center space-y-1",children:[e.jsx("p",{className:"font-black text-sm text-primary",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-xs text-on-surface/60",children:"نظام رقمنة سجلات المخابر المدرسية"})]}),e.jsxs("div",{className:"text-left text-xs space-y-1",children:[e.jsxs("p",{children:["التاريخ:"," ",e.jsx("span",{dir:"ltr",className:"font-mono tabular-nums",children:new Date().toLocaleDateString("ar-DZ")})]}),e.jsxs("p",{children:["عدد الأصناف:"," ",e.jsx("span",{className:"font-mono tabular-nums font-black text-primary",children:ue.length})]})]})]}),e.jsx("div",{className:"text-center mt-5",children:e.jsx("h3",{className:"text-lg sm:text-xl font-black text-primary underline underline-offset-8",children:"سجل الوسائل التعليمية — الجرد العام للمؤسسة"})})]}),e.jsx("div",{className:"overflow-x-auto rounded-xl border border-outline/25",children:e.jsxs("table",{className:"w-full text-center border-collapse text-xs",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-surface-container-low border-b border-outline/25 font-black text-primary",children:[e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-16",children:"رقم التسجيل"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"تاريخ التكفل بالتسجيل"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-3 text-start w-72",children:"تعيين الشيء"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-36",children:"مصدره"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"قیمته"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-32",children:"التعيين"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"خروجه"}),e.jsx("th",{className:"py-3 px-3 text-start",children:"ملاحظات"})]})}),e.jsx("tbody",{className:"divide-y divide-outline/15",children:ue.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:8,className:"py-12 text-center text-on-surface/50 font-bold",children:"لا توجد بيانات مسجلة حالياً"})}):ue.map((n,a)=>e.jsxs("tr",{className:"hover:bg-primary/[0.02]",children:[e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-primary",children:n.serialNumber||(a+1).toString().padStart(2,"0")}),e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums text-[11px] font-semibold",children:n.registrationDate||n.foundationalInventory||"---"}),e.jsxs("td",{className:"border-e border-outline/15 py-2.5 px-3 text-start font-bold text-on-surface",children:[n.smartNameAr||n.name," ",n.totalQuantity>1?`(الكمية: ${n.totalQuantity})`:""]}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px]",children:n.source||n.supplier||"---"}),e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-[11px]",children:n.price||"---"}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px]",children:n.location||"مخبر العلوم"}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px] font-bold text-error",children:n.exitDate||"---"}),e.jsx("td",{className:"py-2.5 px-3 text-start text-[11px] text-on-surface/70",children:n.notes||"---"})]},n.id))})]})}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs font-black pt-8 pb-2 text-on-surface",children:[e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsx("p",{className:"mb-10",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]}),e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsxs("p",{className:"mb-10",children:[nr," / الأستاذ المشرف"]}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]}),e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsx("p",{className:"mb-10",children:"مدير المؤسسة التربوية"}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]})]})]})]})]})}),dt&&e.jsx(Ps,{isOpen:dt,onClose:()=>nt(!1),equipment:ue.filter(n=>n.type!=="glassware"),selectedItem:it&&it.type!=="glassware"?it:null,selectedIds:P,schoolInfo:{schoolName:T,commune:f,directorate:E}})]})}export{fa as default};
