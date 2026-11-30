const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./equipment-DIDiDMIK.js","./hybridCollection-CPzc7mdH.js","./index-D4v0Wn-p.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-B4yx3OnD.js","./vendor-firebase-V1xyB863.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-CxTvDrXt.js","./index-DmMrp47o.css"])))=>i.map(i=>d[i]);
import{w as Zr,k as Wr,r as d,j as e,v as Xr,u as Jr,h as es,H as ts}from"./vendor-react-6z4eij2j.js";import{Q as qr}from"./index-B5V1gsIG.js";import{p as _t,A as Ke,m as be,t as vr,D as qt,l as rs,r as Or,u as _r,k as Lr,q as A,v as ss,P as Nr,g as as,a as ns,d as O}from"./index-D4v0Wn-p.js";import{Q as is}from"./QRScanner-BvrYYDLb.js";import{aW as Yt,l as os,$ as Ot,X as mt,au as Mr,ap as ls,g as zr,an as cs,ao as ds,at as us,ag as jr,n as dr,a5 as ur,ar as ps,aI as ms,as as wr,aj as Er,_ as kr,S as pr,aJ as Kt,P as Sr,aX as xs,aY as Ir,T as Cr,aZ as bs,C as fs,a_ as gs,a$ as Ve,aT as mr,b0 as hs,j as Le,b1 as et,b2 as tt,Z as $r,B as xr,k as ys,b3 as br,Y as Dr}from"./vendor-icons-CxTvDrXt.js";import{G as vs,s as Ns,f as js,r as ws,c as Es}from"./glasswareStockCardPrintService-DgT20mK8.js";import{_ as $e,u as De,w as Zt,r as ks}from"./vendor-pdf-xlsx-B4yx3OnD.js";import{D as Ss,E as Is,I as Cs,n as $s}from"./vendor-firebase-V1xyB863.js";import{u as Ds}from"./index-DFRzkOUW.js";import{u as As}from"./useSqlCollection-DS7GwPZm.js";import{e as fr,g as gr}from"./geminiService-BBuCSICp.js";import{logActivity as jt,LogAction as wt,LogModule as Et}from"./loggingService-DGW93sdM.js";import{g as hr,e as I,f as Ur,s as Ts,a as Rs}from"./equipmentSort-DOwUc1pj.js";import"./vendor-charts-Cu8ARVQL.js";import"./chemicalStockCardPrintService-BWzEpS-i.js";import"./chemicals-cRUsv7Cl.js";import"./index-BjCvklyA.js";function qs(l){if(l.category&&l.category.trim())return l.category.trim();const i=(l.smartNameAr||l.name||"").toLowerCase();return i.includes("مجهر")||i.includes("عدسة")||i.includes("موشور")||i.includes("مرآة")||i.includes("منظار")?"عتاد بصري ومجهري":i.includes("مولد")||i.includes("فولطمتر")||i.includes("أمبيرمتر")||i.includes("راسم")||i.includes("مقاومة")||i.includes("وشيعة")||i.includes("مكثفة")?"أجهزة كهربائية وإلكترونية":i.includes("ميزان")||i.includes("ثرمومتر")||i.includes("محرار")||i.includes("دينامومتر")||i.includes("بارومتر")?"أجهزة قياس ومعايرة":i.includes("أنبوب")||i.includes("بيشر")||i.includes("حوجلة")||i.includes("مخبار")||i.includes("دورق")||i.includes("قمع")||l.type==="glassware"?"زجاجيات وأدوات مخبرية":i.includes("مجسم")||i.includes("هيكل")||i.includes("كرة أرضية")||i.includes("لوحة")?"وسائل إيضاح ومجسمات":i.includes("منبع")||i.includes("مسخن")||i.includes("طرد مركزي")||i.includes("حمام مائي")?"تجهيزات مخبرية عامة":l.type==="tech"?"أجهزة وتجهيزات تقنية":"عتاد وأدوات مخبرية"}function Os(l,i=64){try{return Zr.renderToStaticMarkup(Wr.createElement(qr,{value:l,size:i,level:"M",includeMargin:!1}))}catch{return`<div style="width:${i}px;height:${i}px;border:1px solid #000;display:flex;align-items:center;justify-content:center;font-size:8px;font-weight:bold;">QR</div>`}}function _s(l,i=140,g=24){const T=(l||"INV-001").toUpperCase().replace(/[^A-Z0-9-]/g,"")||"INV-001",E=[2,1,2,1,3,1,1,2,1,3,2,1];for(let m=0;m<T.length;m++){const f=T.charCodeAt(m);E.push(f%3+1),E.push((f>>1)%2+1),E.push((f>>2)%3+1),E.push((f>>3)%2+1)}E.push(2,1,3,1,2);const u=E.reduce((m,f)=>m+f,0),j=i/u;let L=0,y="";for(let m=0;m<E.length;m++){const f=E[m]*j;m%2===0&&(y+=`<rect x="${L.toFixed(2)}" y="0" width="${f.toFixed(2)}" height="${g}" fill="#000000" />`),L+=f}return`
    <svg width="${i}" height="${g}" viewBox="0 0 ${i} ${g}" xmlns="http://www.w3.org/2000/svg" style="display:block;margin:0 auto;">
      ${y}
    </svg>
  `}function Ls(l){const{items:i=[],schoolName:g="المؤسسة التربوية",commune:T="",directorate:E="",laboratoryName:u="مخبر العلوم الفيزيائية و العلوم الطبيعية",preset:j="standard_8",includeQrCode:L=!0,includeBarcode:y=!0,includeMinistryHeader:m=!0,includeSchoolName:f=!0,includeLocation:Ae=!0,includeDate:x=!0,includeStatusBadge:H=!0,includeWarningNotice:Te=!0,cutGuides:Ye=!0,colorMode:$="color",copiesPerItem:Re=1}=l,k=$==="bw",ye=$==="grayscale",te=[],q=Math.max(1,Math.min(20,Re||1));i.forEach(U=>{for(let ce=0;ce<q;ce++)te.push(U)});const Z=_t(g,T);let _=2,W="65mm",Q=64,G=145,Ee=20,re="11.5pt",ve="12pt",M="8pt",z="6mm";j==="compact_18"?(_=3,W="44mm",Q=46,G=110,Ee=16,re="9.5pt",ve="10pt",M="6.8pt",z="5mm"):j==="mini_24"?(_=3,W="34mm",Q=36,G=85,Ee=12,re="8pt",ve="8.5pt",M="6pt",z="4mm"):j==="single"&&(_=1,W="80mm",Q=82,G=180,Ee=26,re="14pt",ve="15pt",M="10pt",z="10mm");const ke=te.map((U,ce)=>{const Se=U.smartNameAr||U.name||"عتاد مخبري",Ne=U.serialNumber||(ce+1).toString().padStart(2,"0"),ue=qs(U),pe=U.location||"مخبر العلوم",je=U.registrationDate||U.foundationalInventory||"---",fe=U.source||U.supplier||"---",P=U.status||"functional",me=P==="functional",ge=P==="maintenance"||P==="needs_inspection",Ie={functional:"سليم وصالح للاستعمال",maintenance:"تحت الصيانة",needs_inspection:"يحتاج فحص",reserved:"محجوز / قيد الاستخدام",in_storage:"في المخزن",broken:"تالف / مقترح للإسقاط",missing:"مفقود",written_off:"إسقاط"}[P]||P,v=P==="reserved"||P==="in_storage",B=k?"#ffffff":me?"#e6f4ea":ge?"#fef7e0":v?"#e8f0fe":"#fce8e6",V=k?"#000000":me?"#137333":ge?"#b06000":v?"#1967d2":"#c5221f",b=k?"#000000":me?"#0d652d":ge?"#8a4b00":v?"#174ea6":"#a50e0e",C=JSON.stringify({Application:"الأرضية الرقمية - فضاء موظفوا المخابر",app:"الأرضية الرقمية - فضاء موظفوا المخابر",id:U.id,inv:Ne,name:Se,loc:pe,school:g}),xe=L?Os(C,Q):"",c=y?_s(`DZ-${Ne}`,G,Ee):"";return`
      <div class="sticker-cell">
        <div class="sticker-card ${j}">
          <!-- Top Security Accent Strip -->
          <div class="accent-top-bar"></div>

          <!-- Official School Lab Header -->
          ${m||f?`
            <div class="sticker-header">
              ${m?`
                <div class="header-republic">الجمهورية الجزائرية الديمقراطية الشعبية</div>
                <div class="header-ministry">وزارة التربية الوطنية ${E?`· مديرية التربية لولاية ${E}`:""}</div>
              `:""}
              ${f?`
                <div class="header-school">
                  <span>${Z}</span>
                  <span class="header-sep">|</span>
                  <span class="header-lab">${u}</span>
                </div>
              `:""}
            </div>
          `:""}

          <!-- Badge: Inventory Number Bar -->
          <div class="inventory-bar">
            <div class="inventory-title">ملصق جرد وتعريف العتاد</div>
            <div class="inventory-badge">
              <span class="inv-lbl">رقم الجرد العام:</span>
              <span class="inv-val">${Ne}</span>
            </div>
          </div>

          <!-- Middle Body: Details & QR Code -->
          <div class="sticker-body">
            <!-- Details Column -->
            <div class="details-col">
              <div class="item-name" title="${Se}">${Se}</div>
              
              <div class="meta-rows">
                <div class="meta-row">
                  <span class="meta-lbl">التصنيف:</span>
                  <span class="meta-val meta-cat">${ue}</span>
                </div>

                ${Ae?`
                  <div class="meta-row meta-loc-row">
                    <span class="meta-lbl">مكان الحفظ:</span>
                    <span class="meta-val meta-loc">${pe}</span>
                  </div>
                `:""}

                ${x&&je!=="---"?`
                  <div class="meta-row">
                    <span class="meta-lbl">تاريخ القيد:</span>
                    <span class="meta-val">${je}</span>
                  </div>
                `:""}

                ${fe!=="---"&&j!=="mini_24"?`
                  <div class="meta-row">
                    <span class="meta-lbl">المصدر:</span>
                    <span class="meta-val truncate-text">${fe}</span>
                  </div>
                `:""}
              </div>

              ${H?`
                <div class="status-badge" style="background-color: ${B}; border-color: ${V}; color: ${b};">
                  ${me?"✓ ":ge?"⚠️ ":"✕ "}${Ie}
                </div>
              `:""}
            </div>

            <!-- QR Verification Column -->
            ${L?`
              <div class="qr-col">
                <div class="qr-box">
                  ${xe}
                </div>
                <div class="qr-hint">امسح للجرد</div>
              </div>
            `:""}
          </div>

          <!-- Barcode Strip -->
          ${y?`
            <div class="barcode-zone">
              ${c}
              <div class="barcode-text">*DZ-LAB-${Ne}*</div>
            </div>
          `:""}

          <!-- Legal Asset Protection Footer -->
          ${Te?`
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
  <title>ملصقات جرد وتعريف العتاد المخبري — ${Z}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Amiri:wght@400;700&display=swap');

    @page {
      size: A4 portrait !important;
      margin: ${z};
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
      font-size: ${M};
      line-height: 1.25;
      ${ye?"filter: grayscale(100%);":""}
      ${k?"filter: grayscale(100%) contrast(150%);":""}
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
        padding: ${z};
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
      grid-template-columns: repeat(${_}, 1fr);
      gap: 3.5mm;
      width: 100%;
      box-sizing: border-box;
    }

    .sticker-cell {
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
      ${Ye?"border: 1px dashed #94a3b8; padding: 1.5mm;":""}
      border-radius: 6px;
      background: #ffffff;
    }

    /* Sticker Card Surface */
    .sticker-card {
      background: #ffffff;
      border: 1.8px solid ${k?"#000000":"#1e3a8a"};
      border-radius: 6px;
      padding: 2.5mm 3.5mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: ${W};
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
      background: ${k?"#000000":"linear-gradient(90deg, #15803d 0%, #ffffff 50%, #dc2626 100%)"};
    }

    /* Header */
    .sticker-header {
      text-align: center;
      border-bottom: 1px solid ${k?"#000000":"#e2e8f0"};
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
      color: ${k?"#000000":"#1e3a8a"};
      margin-top: 0.5mm;
    }
    .header-sep {
      color: #94a3b8;
      margin: 0 3px;
    }
    .header-lab {
      color: ${k?"#000000":"#047857"};
    }

    /* Inventory Bar */
    .inventory-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: ${k?"#f1f5f9":"#f8fafc"};
      border: 1px solid ${k?"#000000":"#cbd5e1"};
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
      background: ${k?"#000000":"#1e3a8a"};
      color: #ffffff;
      padding: 1px 6px;
      border-radius: 3px;
    }
    .inv-lbl {
      font-size: 6.5pt;
      font-weight: 700;
    }
    .inv-val {
      font-size: ${ve};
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
      font-size: ${re};
      font-weight: 900;
      color: ${k?"#000000":"#0f172a"};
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
      font-size: ${M};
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
      color: ${k?"#000000":"#2563eb"};
    }
    .meta-loc-row {
      background: ${k?"#f8fafc":"#eff6ff"};
      padding: 0.8mm 1.5mm;
      border-radius: 3px;
      border: 1px solid ${k?"#cbd5e1":"#bfdbfe"};
    }
    .meta-loc {
      color: ${k?"#000000":"#1d4ed8"};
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
      border: 1px solid ${k?"#000000":"#cbd5e1"};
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
      border-top: 1px dashed ${k?"#000000":"#e2e8f0"};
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
      border-top: 1px solid ${k?"#000000":"#e2e8f0"};
      padding-top: 0.8mm;
      margin-top: 1mm;
      font-size: 5.5pt;
      font-weight: 800;
      color: ${k?"#000000":"#b91c1c"};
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
      <span class="badge">${te.length} ملصق جاهز للطباعة</span>
    </div>
    <div style="display: flex; gap: 8px; align-items: center;">
      <span style="font-size: 11px; color: #94a3b8;">${Z}</span>
      <button onclick="window.print()">🖨️ طباعة الملصقات الآن</button>
    </div>
  </div>

  <div class="screen-container">
    <div class="stickers-grid">
      ${ke}
    </div>
  </div>
</body>
</html>`}function Ms({isOpen:l,onClose:i,equipment:g=[],selectedItem:T=null,selectedIds:E=[],schoolInfo:u}){var V;const[j,L]=d.useState("standard_8"),[y,m]=d.useState(T?"single":E&&E.length>0?"selected":"all"),[f,Ae]=d.useState((T==null?void 0:T.id)||((V=g[0])==null?void 0:V.id)||""),[x,H]=d.useState(""),[Te,Ye]=d.useState(!0),[$,Re]=d.useState(!0),[k,ye]=d.useState(!0),[te,q]=d.useState(!0),[Z,_]=d.useState(!0),[W,Q]=d.useState(!0),[G,Ee]=d.useState(!0),[re,ve]=d.useState(!0),[M,z]=d.useState(!0),[ke,U]=d.useState("color"),[ce,Se]=d.useState(1),[Ne,ue]=d.useState(100),pe=d.useMemo(()=>{if(!l)return[];let b=[];if(y==="single"){const C=g.find(xe=>xe.id===f)||T||g[0];b=C?[C]:[]}else y==="selected"&&E&&E.length>0?(b=g.filter(C=>E.includes(C.id)),b.length===0&&(b=g)):b=g;if(x.trim()){const C=x.toLowerCase().trim();b=b.filter(xe=>(xe.name||"").toLowerCase().includes(C)||(xe.smartNameAr||"").toLowerCase().includes(C)||(xe.serialNumber||"").toLowerCase().includes(C)||(xe.location||"").toLowerCase().includes(C))}return b.map(C=>({id:C.id,name:C.name,smartNameAr:C.smartNameAr,serialNumber:C.serialNumber,type:C.type,location:C.location,registrationDate:C.registrationDate,foundationalInventory:C.foundationalInventory,source:C.source||C.supplier,supplier:C.supplier||C.source,price:C.price,status:C.status,notes:C.notes}))},[l,g,y,f,T,E,x]),je=(u==null?void 0:u.schoolName)||"",fe=(u==null?void 0:u.commune)||"",P=(u==null?void 0:u.directorate)||"",me=d.useMemo(()=>l?Ls({items:pe,schoolName:je,commune:fe,directorate:P,laboratoryName:"مخبر العلوم الفيزيائية و العلوم الطبيعية",preset:j,includeQrCode:W,includeBarcode:G,includeMinistryHeader:Te,includeSchoolName:$,includeLocation:k,includeDate:te,includeStatusBadge:Z,includeWarningNotice:re,cutGuides:M,colorMode:ke,copiesPerItem:ce}):"",[l,pe,je,fe,P,j,W,G,Te,$,k,te,Z,re,M,ke,ce]);if(!l)return null;const ge=pe.length*ce,Ie=Math.ceil(ge/(j==="standard_8"?8:j==="compact_18"?18:j==="mini_24"?24:1))||1,v=async()=>{await vr.printInNewTab(me,{title:`ملصقات_جرد_العتاد_${u.schoolName}`,autoPrint:!0})},B=async()=>{await vr.printInNewTab(me,{title:`معاينة_ملصقات_العتاد_${u.schoolName}`,autoPrint:!1})};return e.jsx(Ke,{children:e.jsxs("div",{className:"fixed inset-0 z-[130] flex items-center justify-center p-2 sm:p-4 md:p-6",dir:"rtl",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:i,className:"absolute inset-0 bg-black/70 backdrop-blur-md"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:15},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:15},className:"relative bg-surface w-full max-w-[1500px] h-[94vh] rounded-3xl shadow-2xl flex flex-col border border-outline/10 overflow-hidden",children:[e.jsxs("header",{className:"px-6 py-4 bg-surface-container flex flex-wrap items-center justify-between gap-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner",children:e.jsx(Yt,{size:24})}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("h2",{className:"text-lg md:text-xl font-black text-primary",children:"طباعة ملصقات جرد وتعريف العتاد المخبري"}),e.jsx("span",{className:"text-[11px] font-black bg-primary/10 text-primary px-2.5 py-0.5 rounded-full border border-primary/20",children:"نموذج لاصق رسمي فوق الجهاز"})]}),e.jsxs("p",{className:"text-xs text-on-surface/60 font-bold",children:[_t(u.schoolName,u.commune)," · ",ge," ملصق (",Ie," صفحة A4 تقريباً)"]})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{onClick:B,className:"bg-surface text-primary border border-outline/20 hover:border-primary/40 px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-sm active:scale-95",title:"فتح في نافذة مستقلة",children:[e.jsx(os,{size:15}),e.jsx("span",{className:"hidden sm:inline",children:"نافذة جديدة"})]}),e.jsxs("button",{onClick:v,className:"bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20 active:scale-95",children:[e.jsx(Ot,{size:16}),e.jsx("span",{children:"طباعة الملصقات الآن"})]}),e.jsx("button",{onClick:i,className:"p-2.5 text-on-surface/50 hover:text-error hover:bg-surface-container-high rounded-xl transition-colors",title:"إغلاق",children:e.jsx(mt,{size:20})})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col lg:flex-row overflow-hidden bg-surface-container-low/30",children:[e.jsxs("aside",{className:"w-full lg:w-96 bg-surface border-b lg:border-b-0 lg:border-l border-outline/10 p-5 overflow-y-auto custom-scrollbar flex flex-col gap-6 text-xs",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Mr,{size:14}),e.jsx("span",{children:"حجم ونموذج الملصق (Sticker Preset)"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsxs("button",{onClick:()=>L("standard_8"),className:`p-3 rounded-2xl border text-start transition-all ${j==="standard_8"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"قياسي (8 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"92×65 مم · للأجهزة الكبيرة"})]}),e.jsxs("button",{onClick:()=>L("compact_18"),className:`p-3 rounded-2xl border text-start transition-all ${j==="compact_18"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"مدمج (18 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"63×44 مم · للأدوات والزجاجيات"})]}),e.jsxs("button",{onClick:()=>L("mini_24"),className:`p-3 rounded-2xl border text-start transition-all ${j==="mini_24"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"مصغر (24 في الصفحة)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"48×32 مم · للأنابيب الدقيقة"})]}),e.jsxs("button",{onClick:()=>L("single"),className:`p-3 rounded-2xl border text-start transition-all ${j==="single"?"bg-primary/10 border-primary text-primary shadow-sm font-black":"bg-surface-container text-on-surface/70 border-outline/10 hover:border-primary/30 font-bold"}`,children:[e.jsx("div",{className:"text-xs font-black",children:"ملصق مفرد (Single)"}),e.jsx("div",{className:"text-[10px] text-on-surface/50 mt-0.5",children:"بطاقة تعريف فردية فائقة"})]})]})]}),e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(ls,{size:14}),e.jsx("span",{children:"نطاق الأجهزة المراد طباعتها"})]}),e.jsxs("div",{className:"flex bg-surface-container p-1 rounded-2xl border border-outline/10",children:[e.jsxs("button",{onClick:()=>m("all"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${y==="all"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:["الكل (",g.length,")"]}),E&&E.length>0&&e.jsxs("button",{onClick:()=>m("selected"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${y==="selected"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:["المحددة (",E.length,")"]}),e.jsx("button",{onClick:()=>m("single"),className:`flex-1 py-2 rounded-xl text-xs font-black transition-all ${y==="single"?"bg-primary text-white shadow-sm":"text-on-surface/60 hover:text-primary"}`,children:"جهاز واحد"})]}),y==="single"&&e.jsxs("div",{className:"pt-2 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/60",children:"اختر الجهاز المطلوب:"}),e.jsx("select",{value:f,onChange:b=>Ae(b.target.value),className:"w-full bg-surface-container border border-outline/20 rounded-xl px-3 py-2 text-xs font-bold text-primary focus:ring-1 focus:ring-primary",children:g.map(b=>e.jsxs("option",{value:b.id,children:[b.serialNumber?`[${b.serialNumber}] `:"",b.smartNameAr||b.name]},b.id))})]})]}),e.jsxs("div",{className:"relative",children:[e.jsx(zr,{size:14,className:"absolute start-3 top-1/2 -translate-y-1/2 text-on-surface/40"}),e.jsx("input",{type:"text",placeholder:"تصفية بالاسم أو رقم الجرد...",value:x,onChange:b=>H(b.target.value),className:"w-full bg-surface-container border border-outline/10 rounded-xl ps-9 pe-3 py-2 text-xs font-bold focus:border-primary focus:ring-1 focus:ring-primary"}),x&&e.jsx("button",{onClick:()=>H(""),className:"absolute end-2.5 top-1/2 -translate-y-1/2 text-on-surface/40 hover:text-primary p-0.5",children:e.jsx(mt,{size:12})})]}),e.jsxs("div",{className:"space-y-2 border-t border-outline/10 pt-4",children:[e.jsx("label",{className:"text-xs font-black text-primary",children:"خيارات وعناصر الملصق"}),e.jsx("div",{className:"space-y-1.5",children:[{label:"الترويسة الرسمية (الجمهورية والوزارة)",state:Te,setter:Ye},{label:"اسم المؤسسة والبلدية والمخبر",state:$,setter:Re},{label:"مكان الحفظ بالمخبر (الخزانة / الرف)",state:k,setter:ye},{label:"تاريخ القيد والتكفل بالجرد",state:te,setter:q},{label:"شارة الحالة التشغيلية (سليم / صيانة)",state:Z,setter:_},{label:"رمز الاستجابة السريعة (QR Code المتجهي)",state:W,setter:Q},{label:"شريط الباركود التشبيهي (Barcode)",state:G,setter:Ee},{label:'عبارة التحذير: "ملك المؤسسة — لا ينزع"',state:re,setter:ve},{label:"خطوط القص والمحاذاة بالمقص (Cut Guides ✂)",state:M,setter:z}].map((b,C)=>e.jsxs("label",{className:"flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-container cursor-pointer select-none",children:[e.jsx("input",{type:"checkbox",checked:b.state,onChange:xe=>b.setter(xe.target.checked),className:"w-4 h-4 rounded text-primary focus:ring-primary border-outline/30"}),e.jsx("span",{className:"font-bold text-on-surface/80",children:b.label})]},C))})]}),e.jsxs("div",{className:"space-y-3 border-t border-outline/10 pt-4",children:[e.jsxs("div",{children:[e.jsx("label",{className:"text-xs font-black text-primary block mb-1.5",children:"نمط الألوان والطباعة"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1 bg-surface-container p-1 rounded-xl",children:[e.jsx("button",{onClick:()=>U("color"),className:`py-1.5 rounded-lg text-xs font-bold ${ke==="color"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,children:"ألوان رسمية"}),e.jsx("button",{onClick:()=>U("bw"),className:`py-1.5 rounded-lg text-xs font-bold ${ke==="bw"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,title:"عالي التباين للطابعات الحرارية والليزر",children:"أبيض وأسود"}),e.jsx("button",{onClick:()=>U("grayscale"),className:`py-1.5 rounded-lg text-xs font-bold ${ke==="grayscale"?"bg-primary text-white shadow-sm":"text-on-surface/60"}`,children:"تدرج رمادي"})]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-2 pt-1",children:[e.jsx("span",{className:"font-bold text-on-surface/70",children:"عدد النسخ لكل ملصق:"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{onClick:()=>Se(b=>Math.max(1,b-1)),className:"w-7 h-7 bg-surface-container rounded-lg border border-outline/20 font-black flex items-center justify-center hover:bg-surface-container-high",children:"-"}),e.jsx("span",{className:"font-black text-primary w-6 text-center",children:ce}),e.jsx("button",{onClick:()=>Se(b=>Math.min(20,b+1)),className:"w-7 h-7 bg-surface-container rounded-lg border border-outline/20 font-black flex items-center justify-center hover:bg-surface-container-high",children:"+"})]})]})]}),e.jsxs("div",{className:"p-3 bg-primary/5 rounded-2xl border border-primary/10 text-primary text-[11px] leading-relaxed",children:[e.jsx("strong",{className:"block mb-1",children:"💡 توجيهات الاستعمال المخبري:"}),"هذه الملصقات صممت لتلصق مباشرة فوق الجهاز أو المعدة المخبرية بعد قصها بالمقص أو عبر ورق الملصقات اللاصقة (A4 Sticker Sheets). يحتوي كل ملصق على رقم الجرد العام ورمز QR محلي فوري."]})]}),e.jsxs("main",{className:"flex-1 flex flex-col overflow-hidden relative",children:[e.jsxs("div",{className:"px-6 py-2.5 bg-surface border-b border-outline/10 flex items-center justify-between text-xs",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"font-bold text-on-surface/60",children:"معاينة مباشرة للصفحة:"}),e.jsxs("span",{className:"bg-surface-container px-2 py-0.5 rounded text-[11px] font-mono font-bold text-primary",children:["A4 Portrait · ",pe.length," صنف · ",ge," ملصق إجمالي"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface-container-low px-2 py-1 rounded-xl border border-outline/10",children:[e.jsx("button",{onClick:()=>ue(b=>Math.max(50,b-15)),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"تصغير",children:e.jsx(cs,{size:15})}),e.jsxs("span",{className:"px-2 font-mono font-bold text-primary text-xs",children:[Ne,"%"]}),e.jsx("button",{onClick:()=>ue(b=>Math.min(160,b+15)),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"تكبير",children:e.jsx(ds,{size:15})}),e.jsx("button",{onClick:()=>ue(100),className:"p-1 hover:bg-surface-container rounded text-on-surface/60 hover:text-primary transition-colors",title:"إعادة ضبط",children:e.jsx(us,{size:13})})]})]}),e.jsx("div",{className:"flex-1 overflow-auto p-4 md:p-8 flex items-start justify-center bg-slate-100 dark:bg-zinc-900 custom-scrollbar",children:e.jsx("div",{style:{transform:`scale(${Ne/100})`,transformOrigin:"top center",transition:"transform 0.15s ease-out"},className:"shadow-2xl rounded-sm bg-white overflow-hidden",children:e.jsx("iframe",{title:"معاينة ملصقات الجرد",srcDoc:me,className:"w-[210mm] min-h-[297mm] border-0 bg-white",sandbox:"allow-same-origin allow-scripts"})})})]})]})]})]})})}const Ar={functional:"سليم",maintenance:"صيانة",needs_inspection:"يحتاج فحص",reserved:"محجوز / قيد الاستخدام",in_storage:"في المخزن",broken:"تالف / مقترح للإسقاط",missing:"مفقود",written_off:"إسقاط"},Tr=[{value:"functional",label:"سليم"},{value:"maintenance",label:"صيانة"},{value:"needs_inspection",label:"يحتاج فحص"},{value:"reserved",label:"محجوز / قيد الاستخدام"},{value:"in_storage",label:"في المخزن"},{value:"broken",label:"تالف / مقترح للإسقاط"},{value:"missing",label:"مفقود"},{value:"written_off",label:"إسقاط"}];function Me(l){return l?Ar[l]||l:Ar.functional}const zs=[{patterns:[/مجهر\s*(رقمي|إلكتروني|كاميرا)/i,/microscope\s*(num[ée]rique|[ée]lectronique)/i],fr:"MICROSCOPE NUMÉRIQUE À CAMÉRA INTÉGRÉE"},{patterns:[/مجهر\s*(ضوئي|ثنائي|أحادي|بيولوجي|مخبري)?/i,/ميكروسكوب/i,/\bmicroscope\b/i],fr:"MICROSCOPE OPTIQUE BINOCULAIRE DE LABORATOIRE"},{patterns:[/مكبرة\s*(ثنائية|زوجية|العين)?/i,/عدسة\s*مكبرة/i,/\bloupe\b/i],fr:"LOUPE BINOCULAIRE STÉRÉOSCOPIQUE"},{patterns:[/شرائح\s*(مجهرية|زجاجية|جاهزة)/i,/لصاقات/i,/lames?\s*(pr[ée]par[ée]es|porte-objet)/i],fr:"COFFRET DE LAMES PRÉPARÉES POUR MICROSCOPIE"},{patterns:[/راسم\s*(الاهتزاز|الذبذبات|المهبطي)/i,/أوسيلوسكوب/i,/\boscilloscope\b/i],fr:"OSCILLOSCOPE BI-COURBE DE LABORATOIRE"},{patterns:[/مولد\s*(التوترات|الترددات|الإشارات)?\s*(المنخفضة)?/i,/\bgbf\b/i,/g[ée]n[ée]rateur\s*basses?\s*fr[ée]quences?/i],fr:"GÉNÉRATEUR DE BASSES FRÉQUENCES (GBF)"},{patterns:[/منبع\s*تغذية/i,/مولد\s*(تيار|كهربائي)?\s*(مستمر|متناوب|مقنن|متغير)?/i,/alimentation\s*(stabilis[ée]e|continue)/i],fr:"ALIMENTATION ÉLECTRIQUE STABILISÉE (CC / CA)"},{patterns:[/مولد/i,/g[ée]n[ée]rateur/i],fr:"GÉNÉRATEUR ÉLECTRIQUE DIDACTIQUE"},{patterns:[/متعدد\s*القياسات/i,/ملتيمتر/i,/\bmultim[èe]tre\b/i],fr:"MULTIMÈTRE NUMÉRIQUE DE PRÉCISION"},{patterns:[/أمبير\s*متر/i,/امبيرمتر/i,/\bamp[èe]rem[èe]tre\b/i],fr:"AMPÈREMÈTRE DE LABORATOIRE"},{patterns:[/فولط\s*متر/i,/فولتمتر/i,/\bvoltm[èe]tre\b/i],fr:"VOLTMÈTRE DE LABORATOIRE"},{patterns:[/أوم\s*متر/i,/\bohmm[èe]tre\b/i],fr:"OHMMÈTRE DE PRÉCISION"},{patterns:[/غلفانومتر/i,/جلفانومتر/i,/\bgalvanom[èe]tre\b/i],fr:"GALVANOMÈTRE SENSIBLE DE DÉMONSTRATION"},{patterns:[/واطمتر/i,/\bwattm[èe]tre\b/i],fr:"WATTMÈTRE ÉLECTRODYNAMIQUE"},{patterns:[/محول\s*(كهربائي|قابل\s*للتفكيك)?/i,/\btransformateur\b/i],fr:"TRANSFORMATEUR ÉLECTRIQUE DÉMONTABLE"},{patterns:[/معدلة/i,/ريوسطا/i,/\brh[ée]ostat\b/i],fr:"RHÉOSTAT À CURSEUR DE LABORATOIRE"},{patterns:[/علبة\s*(المقاومات|مقاومات)/i,/مقاومة\s*(عيارية|كهربائية)?/i,/bo[îi]te\s*de\s*r[ée]sistances/i],fr:"BOÎTE DE RÉSISTANCES ÉTALONS"},{patterns:[/علبة\s*(المكثفات|مكثفات)/i,/مكثف(ة)?/i,/\bcondensateur\b/i],fr:"BOÎTE DE CAPACITÉS / CONDENSATEUR DE LABORATOIRE"},{patterns:[/وشيعة/i,/وشائع/i,/\bbobine\b/i],fr:"BOBINE D’INDUCTION ÉLECTROMAGNÉTIQUE"},{patterns:[/قاطعة/i,/مبدلة/i,/\binterrupteur\b/i,/\bcommutateur\b/i],fr:"INTERRUPTEUR / COMMUTATEUR SUR SOCLE"},{patterns:[/أسلاك\s*(التوصيل|توصيل)/i,/fils?\s*de\s*connexion/i],fr:"JEU DE FILS DE CONNEXION À FICHES BANANES"},{patterns:[/حامل\s*مصباح/i,/مصباح\s*(كهربائي|توهج)?/i,/\blampe\b/i],fr:"LAMPE SUR SUPPORT AVEC DOUILLE DE SÉCURITÉ"},{patterns:[/لوحة\s*(التجارب|التركيب|إلكترونية)/i,/breadboard/i,/plaque\s*d'essais/i],fr:"PLAQUE D’ESSAIS POUR MONTAGES ÉLECTRONIQUES"},{patterns:[/مغناطيس/i,/\baimant\b/i],fr:"AIMANT DROIT ET EN FER À CHEVAL"},{patterns:[/إبرة\s*ممغنطة/i,/بوصلة/i,/aiguille\s*aimant[ée]e/i,/\bboussole\b/i],fr:"AIGUILLE AIMANTÉE SUR PIVOT / BOUSSOLE"},{patterns:[/ph[\s-]*متر/i,/قياس\s*(الـ\s*)?ph/i,/حموضة/i,/\bph[\s-]*m[èe]tre\b/i],fr:"PH-MÈTRE NUMÉRIQUE AVEC ÉLECTRODE COMBINÉE"},{patterns:[/الناقلية/i,/كونداكتيمتر/i,/\bconductim[èe]tre\b/i],fr:"CONDUCTIMÈTRE NUMÉRIQUE DE LABORATOIRE"},{patterns:[/أكسيمتر/i,/الأكسجين\s*المذاب/i,/\boxym[èe]tre\b/i],fr:"OXYMÈTRE NUMÉRIQUE PORTATIF"},{patterns:[/مقياس\s*الطيف/i,/سبكترو/i,/\bspectrophotom[èe]tre\b/i],fr:"SPECTROPHOTOMÈTRE UV-VISIBLE DE LABORATOIRE"},{patterns:[/ميزان\s*(إلكتروني|رقمي|حساس|دقيق)/i,/balance\s*([ée]lectronique|de\s*pr[ée]cision|analytique)/i],fr:"BALANCE ÉLECTRONIQUE DE PRÉCISION"},{patterns:[/ميزان\s*روبرفال/i,/ذو\s*كفتين/i,/balance\s*de\s*roberval/i],fr:"BALANCE DE ROBERVAL À DEUX PLATEAUX"},{patterns:[/ميزان/i,/\bbalance\b/i],fr:"BALANCE DE LABORATOIRE"},{patterns:[/علبة\s*(الأثقال|أثقال|عيارات)/i,/masses?\s*marqu[ée]es?/i],fr:"BOÎTE DE MASSES MARQUÉES ÉTALONS"},{patterns:[/ربيعة/i,/دينامومتر/i,/\bdynamom[èe]tre\b/i],fr:"DYNAMOMÈTRE TUBULAIRE DE PRÉCISION"},{patterns:[/قدم\s*قنوية/i,/ميكرومتر/i,/pied\s*[àa]\s*coulisse/i,/\bmicrom[èe]tre\b/i],fr:"PIED À COULISSE / MICROMÈTRE DE PRÉCISION"},{patterns:[/ميقاتية/i,/ساعة\s*(توقيت|إيقاف)/i,/كرينومتر/i,/\bchronom[èe]tre\b/i],fr:"CHRONOMÈTRE ÉLECTRONIQUE DE LABORATOIRE"},{patterns:[/محرار/i,/ميزان\s*حرارة/i,/ترمومتر/i,/\bthermom[èe]tre\b/i],fr:"THERMOMÈTRE DE LABORATOIRE DE PRÉCISION"},{patterns:[/بارومتر/i,/ضغط\s*جوي/i,/\bbarom[èe]tre\b/i],fr:"BAROMÈTRE ANÉROÏDE DE LABORATOIRE"},{patterns:[/هيغرومتر/i,/مقياس\s*الرطوبة/i,/\bhygrom[èe]tre\b/i],fr:"HYGROMÈTRE DE LABORATOIRE"},{patterns:[/لوكسمتر/i,/شدة\s*الإضاءة/i,/\bluxm[èe]tre\b/i],fr:"LUXMÈTRE NUMÉRIQUE DE LABORATOIRE"},{patterns:[/سونومتر/i,/شدة\s*الصوت/i,/\bsonom[èe]tre\b/i],fr:"SONOMÈTRE NUMÉRIQUE DE PRÉCISION"},{patterns:[/حمام\s*مائي/i,/bain[\s-]*marie/i],fr:"BAIN-MARIE THERMOSTATÉ DE LABORATOIRE"},{patterns:[/فرن\s*(تجفيف|تعقيم|مخبري)?/i,/إيتوف/i,/\b[ée]tuve\b/i,/\bautoclave\b/i],fr:"ÉTUVE DE SÉCHAGE ET DE STÉRILISATION"},{patterns:[/طرد\s*مركزي/i,/نابذة/i,/\bcentrifugeuse\b/i],fr:"CENTRIFUGEUSE ÉLECTRIQUE DE LABORATOIRE"},{patterns:[/محرك\s*مغناطيسي/i,/خلاط\s*مغناطيسي/i,/مخلاط/i,/agitateur\s*magn[ée]tique/i],fr:"AGITATEUR MAGNÉTIQUE CHAUFFANT"},{patterns:[/صفيحة\s*(تسخين|مسخنة)/i,/plaque\s*chauffante/i],fr:"PLAQUE CHAUFFANTE DE LABORATOIRE"},{patterns:[/موقد\s*(بنزن|غاز)/i,/bec\s*bunsen/i],fr:"BEC BUNSEN À GAZ DE LABORATOIRE"},{patterns:[/مسعر/i,/\bcalorim[èe]tre\b/i],fr:"CALORIMÈTRE DIDACTIQUE COMPLET"},{patterns:[/مقطر\s*(الماء|ماء)?/i,/جهاز\s*تقطير\s*الماء/i,/\bdistillateur\b/i],fr:"DISTILLATEUR D’EAU DE LABORATOIRE"},{patterns:[/مضخة\s*(تفريغ|تخلية|فراغ)/i,/pompe\s*[àa]\s*vide/i],fr:"POMPE À VIDE DE LABORATOIRE"},{patterns:[/ناقوس\s*(مفرغ|زجاجي)/i,/جرس\s*زجاجي/i,/cloche\s*[àa]\s*vide/i],fr:"CLOCHE À VIDE EN VERRE SUR PLATINE"},{patterns:[/بنك\s*بصري/i,/سكة\s*بصرية/i,/منضدة\s*بصرية/i,/banc\s*d['’]optique/i],fr:"BANC D’OPTIQUE COMPLET AVEC ACCESSOIRES"},{patterns:[/حوض\s*(الأمواج|الموجات)/i,/cuve\s*[àa]\s*ondes/i],fr:"CUVE À ONDES POUR OPTIQUE ET MÉCANIQUE"},{patterns:[/منضدة\s*(هوائية|وسادة\s*هوائية)/i,/نضد\s*هوائي/i,/banc\s*[àa]\s*coussin\s*d['’]air/i],fr:"BANC À COUSSIN D’AIR POUR MÉCANIQUE"},{patterns:[/منبع\s*(ليزر|ضوئي)/i,/\blaser\b/i],fr:"SOURCE LASER DIDACTIQUE DE LABORATOIRE"},{patterns:[/موشور/i,/\bprisme\b/i],fr:"PRISME EN VERRE OPTIQUE"},{patterns:[/عدس(ة|ات)\s*(مقربة|مفرقة|محدبة|مقعرة)?/i,/\blentille\b/i],fr:"JEU DE LENTILLES OPTIQUES SUR SUPPORT"},{patterns:[/هيكل\s*عظمي/i,/\bsquelette\b/i],fr:"MODÈLE ANATOMIQUE DE SQUELETTE HUMAIN"},{patterns:[/مجسم\s*(القلب|قلب)/i,/mod[èe]le.*c[œo]ur/i],fr:"MODÈLE ANATOMIQUE DÉMONTABLE DU CŒUR"},{patterns:[/مجسم\s*(الدماغ|المخ)/i,/mod[èe]le.*cerveau/i],fr:"MODÈLE ANATOMIQUE DÉMONTABLE DU CERVEAU"},{patterns:[/مجسم\s*(العين|عين)/i],fr:"MODÈLE ANATOMIQUE DE L’ŒIL HUMAIN"},{patterns:[/مجسم\s*(الأذن|أذن)/i],fr:"MODÈLE ANATOMIQUE DE L’OREILLE HUMAINE"},{patterns:[/مجسم\s*(الجذع|جذع|جسم)/i,/\btorse\b/i],fr:"TORSE ANATOMIQUE HUMAIN DÉMONTABLE"},{patterns:[/مجسم/i,/نموذج\s*تشريحي/i,/لوحة\s*تشريح/i],fr:"MODÈLE ANATOMIQUE DIDACTIQUE DE BIOLOGIE"},{patterns:[/نموذج\s*(جزيئي|ذري|بلوري)/i,/mod[èe]les?\s*mol[ée]culaires?/i],fr:"COFFRET DE MODÈLES MOLÉCULAIRES"},{patterns:[/عدة\s*التشريح/i,/حافظة\s*التشريح/i,/trousse\s*de\s*dissection/i],fr:"TROUSSE DE DISSECTION EN ACIER INOXYDABLE"},{patterns:[/حوض\s*التشريح/i,/صينية\s*تشريح/i,/cuvette\s*[àa]\s*dissection/i],fr:"CUVETTE À DISSECTION POUR SCIENCES NATURELLES"},{patterns:[/صخور/i,/معادن/i,/مستحاثات/i,/collection\s*de\s*(roches|min[ée]raux|fossiles)/i],fr:"COLLECTION DIDACTIQUE DE ROCHES ET MINÉRAUX"},{patterns:[/إكزاو/i,/واجهة\s*قياسات/i,/لاقط/i,/ملتقط/i,/\bexao\b/i,/\bcapteur\b/i],fr:"SYSTÈME ET CAPTEURS D’EXPÉRIMENTATION EXAO"},{patterns:[/حاسوب/i,/كمبيوتر/i,/micro[\s-]*ordinateur/i,/\bordinateur\b/i,/\bpc\b/i],fr:"MICRO-ORDINATEUR DE TRAVAIL SCIENTIFIQUE"},{patterns:[/جهاز\s*(العرض|إسقاط)/i,/داتا\s*شو/i,/vid[ée]oprojecteur/i],fr:"VIDÉOPROJECTEUR MULTIMÉDIA DE LABORATOIRE"},{patterns:[/طابعة/i,/\bimprimante\b/i],fr:"IMPRIMANTE MULTIFONCTION DE LABORATOIRE"},{patterns:[/حامل\s*(الأنابيب|أنابيب)/i,/porte[\s-]*tubes/i],fr:"PORTE-TUBES À ESSAIS DE LABORATOIRE"},{patterns:[/حامل\s*(مخبري|معدني|ثلاثي)/i,/ساق\s*و?ملقط/i,/support\s*universel/i],fr:"SUPPORT UNIVERSEL AVEC NOIX ET PINCE"},{patterns:[/خزانة\s*(الأمان|حفظ|مواد)/i,/armoire\s*de\s*s[ée]curit[ée]/i],fr:"ARMOIRE DE SÉCURITÉ POUR PRODUITS CHIMIQUES"},{patterns:[/مطفأة/i,/\bextincteur\b/i],fr:"EXTINCTEUR D’INCENDIE DE LABORATOIRE"},{patterns:[/دوش\s*(الطوارئ|أمان)/i,/غاسل\s*العيون/i,/douche\s*de\s*s[ée]curit[ée]/i],fr:"DOUCHE DE SÉCURITÉ ET RINCÉ-ŒIL D’URGENCE"},{patterns:[/نظارات\s*(واقية|حماية)/i,/lunettes\s*de\s*protection/i],fr:"LUNETTES DE PROTECTION CHIMIQUE"},{patterns:[/مئزر/i,/معطف\s*مخبري/i,/\bblouse\b/i],fr:"BLOUSE DE LABORATOIRE EN COTON"}];function Us(l){const i=l.match(/\b(\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω))\b/i);return i?i[1].replace(/\s+/g," ").toUpperCase():""}function Qs(l){const i=l.replace(/[\u0600-\u06FF]+/g," ").replace(/\b\d+(?:[.,]\d+)?\s*(?:ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm)\b/gi," ").replace(/[()[\]{}\-_—–/|\\:;,]+/g," ").replace(/\s+/g," ").trim();if(!i)return null;const g=(i.match(/[A-Za-zÀ-ÿ]/g)||[]).length,T=i.split(" ").filter(E=>/[A-Za-zÀ-ÿ]{3,}/.test(E));return g>=5&&T.length>=1&&!T.every(u=>/^(pyrex|borosilicate|class|type|modele|model|iso|din|labo|set)$/i.test(u))?i.toLocaleUpperCase("fr-FR"):null}function Qr(l){const i=String(l.designationFr||"").trim();if(i)return i.toLocaleUpperCase("fr-FR");const g=String(l.smartNameAr||l.name||"").trim(),T=`${l.name||""} ${l.smartNameAr||""} ${l.smartDescriptionAr||""} ${l.imageKeyword||""}`.trim(),E=`${g} ${T}`.toLowerCase(),u=Us(`${g} ${l.name||""}`);let j="",L=0;for(const m of vs){const f=Ns(m,E);f>L&&(L=f,j=m.designationFr)}if(L>=16&&j){const m=j.toLocaleUpperCase("fr-FR");return u&&!m.includes(u)?`${m} (${u})`:m}for(const m of zs)if(m.patterns.some(f=>f.test(E))){const f=m.fr.toLocaleUpperCase("fr-FR");return u&&!f.includes(u)?`${f} (${u})`:f}const y=Qs(g);return y?u&&!y.includes(u)?`${y} (${u})`:y:l.type==="glassware"?u?`VERRERIE ET USTENSILES DE LABORATOIRE (${u})`:"VERRERIE ET USTENSILES DE LABORATOIRE":l.type==="tech"?u?`APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE (${u})`:"APPAREIL SCIENTIFIQUE ET TECHNIQUE DE LABORATOIRE":u?`MATÉRIEL DIDACTIQUE ET ÉQUIPEMENT DE LABORATOIRE (${u})`:"MATÉRIEL DIDACTIQUE ET ÉQUIPEMENT DE LABORATOIRE"}function Ps(l){return l==="glassware"?"زجاجيات مخبرية":l==="tech"?"أجهزة تقنية":"وسائل أخرى"}function Ge(l){return Number.isFinite(l)?l.toLocaleString("en-US"):"0"}function Bs(l){return!Number.isFinite(l)||l<=0?"0.00 د.ج":`${l.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} د.ج`}function Rr(l){if(!Number.isFinite(l)||l<=0)return'<span dir="ltr">0.00</span> <span>د.ج</span>';const i=l.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});return`<span dir="ltr">${I(i)}</span> <span>د.ج</span>`}function Fs(l){const i=Ur(l);if(!i||i==="-")return"—";const g=i.match(/^(.+?)\s*(د\.ج|دج|DA|DZD)$/i);return g?`<span dir="ltr">${I(g[1].trim())}</span> <span>${I(g[2])}</span>`:`<span dir="ltr">${I(i)}</span>`}function Hs(l){return l.replace(/(\d)\s+(ml|l|cl|dl|cm|mm|mg|g|kg|v|a|ma|hz|khz|mhz|w|kw|ohm|Ω)\b/gi,"$1 $2")}function Vs({items:l,settings:i=qt,schoolInfo:g={},generatedDate:T=new Date,filterSummary:E}){const u=i.institution||qt.institution,j=i.layout||qt.layout,L=i.appearance||qt.appearance,y=i.signatures||qt.signatures,m=L.colorMode==="blackAndWhite",f=L.colorMode==="grayscale",Ae=!!L.compactRows,x=L.tableStriped!==!1,H=!!L.highContrastBorders||L.borderStyle==="high_contrast"||m,Te=L.borderStyle==="double_official",Ye=u.headerStyle==="minimal",$=(j.fontSizeScale==="small"?.88:j.fontSizeScale==="large"?1.13:1)*((j.customScalePercent||100)/100),Re=j.lineHeight==="compact"?"1.28":j.lineHeight==="relaxed"?"1.65":"1.42",k=j.margins==="compact"?8:j.margins==="spacious"?20:10,ye=Math.max(0,Math.min(25,Number(j.gutterMm)||0)),te=(j.paperSize||"a4").toUpperCase(),q=j.orientation==="portrait"?"portrait":"landscape",Z=j.fontFamily==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":`'${j.fontFamily||"Cairo"}', 'Cairo', 'Amiri', 'Segoe UI', Tahoma, sans-serif`,_=m?"#000000":f?"#18181b":"#1b2b16",W=m?"#000000":f?"#27272a":"#243a1d",Q=m?"#333333":f?"#52525b":"#4a5c41",G=m?"#ffffff":f?"#e4e4e7":"#1f3318",Ee=m||f?"#000000":"#ffffff",re=m||f?"#f4f4f5":"#eef3ea",ve=m?"#ffffff":f?"#f8f8f8":"#f7f9f5",M=H?"#000000":f?"#71717a":"#2d4125",z=H?"#000000":f?"#d4d4d8":"#cfd7ca",ke=g.directorate||u.directorate||"مديرية التربية لولاية",U=g.schoolName||u.school||"المؤسسة التعليمية",ce=g.commune??u.commune??"",Se=g.laboratory||u.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",Ne=g.academicYear||u.academicYear||rs(T,!0),ue=Or(g.jobTitle,y.labManagerTitle),pe=g.logoUrl||u.customLogoUrl||"/ministry-logo.png",je=T.toLocaleDateString("ar-DZ",{year:"numeric",month:"long",day:"numeric"}),fe=`${T.getDate().toString().padStart(2,"0")}/${(T.getMonth()+1).toString().padStart(2,"0")}/${T.getFullYear()}`;let P=0,me=0,ge=0,rt=0,Ie=0,v=0;for(const c of l){const Qe=Math.max(0,Number(c.totalQuantity)||0),Pe=Math.max(0,Number(c.brokenQuantity)||0),it=c.availableQuantity!==void 0&&c.availableQuantity!==null?Math.max(0,Number(c.availableQuantity)||0):Math.max(0,Qe-Pe);P+=Qe,me+=it,ge+=Pe,(!!(c.exitDate&&c.exitDate.trim()&&c.exitDate.trim()!=="-"&&c.exitDate.trim()!=="---")||c.status==="written_off"||c.status==="missing")&&(rt+=1);const Ze=hr(c.price);Ze>=0&&(Ie+=Ze*(Qe>0?Qe:1),v+=1)}const B=P>0?Math.round(me/P*100):100,V=[];y.showLabManager!==!1&&V.push({title:ue,subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-lab"}),y.signersCount!==1&&y.showNazir!==!1&&V.push({title:(y.nazirTitle||"الناظر").replace(/ناظر\s*الدروس/g,"الناظر"),subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-nazir"}),y.showEconomist&&V.push({title:(y.economistTitle||"المقتصد / المسير المالي").trim()||"المقتصد / المسير المالي",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-economist"}),y.showTeacher&&V.push({title:y.teacherTitle||"الأستاذ مسؤول المادة",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-teacher"}),y.showInspector&&V.push({title:y.inspectorTitle||"مفتش المادة / التسيير المالي",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-inspector"}),y.signersCount!==1&&y.showPrincipal!==!1&&V.push({title:y.principalTitle||"مدير(ة) المؤسسة",subtitle:"(الختم والإمضاء)",className:"eq-reg-sig-principal"});const b=y.showSignatures===!1?[]:V,C=l.map((c,Qe)=>{var ae;const Pe=String(c.smartNameAr||c.name||"وسيلة تعليمية").trim(),it=Qr(c),ot=Ps(c.type),Ze=String(c.registrationDate||c.foundationalInventory||"").trim(),st=String(c.decennialReview||"").trim(),xt=String(c.source||c.supplier||"").trim(),at=Math.max(0,Number(c.totalQuantity)||0),nt=Math.max(0,Number(c.brokenQuantity)||0),bt=c.availableQuantity!==void 0&&c.availableQuantity!==null?Math.max(0,Number(c.availableQuantity)||0):Math.max(0,at-nt),ft=hr(c.price),gt=Fs(c.price),le=ft>=0&&at>1?Rr(ft*at):"",lt=Me(c.status),kt=c.status==="broken"||c.status==="written_off"||c.status==="missing",ct=c.status==="maintenance"||c.status==="needs_inspection",dt=m?"eq-reg-badge eq-reg-badge-bw":kt?"eq-reg-badge eq-reg-badge-danger":ct?"eq-reg-badge eq-reg-badge-warn":"eq-reg-badge eq-reg-badge-ok",We=String(c.exitDate||"").trim(),Be=[];c.lastCalibration&&Be.push(`آخر معايرة: ${c.lastCalibration}`),c.nextCalibration&&Be.push(`قادمة: ${c.nextCalibration}`);const se=[];return c.notes&&c.notes.trim()&&c.notes.trim()!=="-"&&c.notes.trim()!=="---"&&se.push(c.notes.trim()),c.smartDescriptionAr&&c.smartDescriptionAr.trim()&&c.smartDescriptionAr.trim()!==((ae=c.notes)==null?void 0:ae.trim())&&se.push(c.smartDescriptionAr.trim()),`
        <tr>
          <td class="eq-reg-num">${(Qe+1).toString().padStart(2,"0")}</td>
          <td class="eq-reg-serial"><span dir="ltr">${I(c.serialNumber||"—")}</span></td>
          <td class="eq-reg-dates">
            <div class="eq-reg-date-main" dir="ltr">${I(Ze||"—")}</div>
            ${st?`<div class="eq-reg-sub">عشرية: ${I(st)}</div>`:""}
          </td>
          <td class="eq-reg-name-ar">
            <div class="eq-reg-ar-title">${I(Hs(Pe))}</div>
            <div class="eq-reg-sub">${I(ot)}</div>
          </td>
          <td class="eq-reg-name-fr" dir="ltr">
            <div class="eq-reg-fr-title">${I(it)}</div>
          </td>
          <td class="eq-reg-qty">
            <div class="eq-reg-qty-total">${Ge(at)}</div>
            <div class="eq-reg-qty-split">صالح: ${Ge(bt)} | تالف: ${Ge(nt)}</div>
          </td>
          <td class="eq-reg-source">${I(xt||"—")}</td>
          <td class="eq-reg-price">
            <div class="eq-reg-price-unit">${gt}</div>
            ${le?`<div class="eq-reg-sub">الإجمالي: ${le}</div>`:""}
          </td>
          <td class="eq-reg-location">${I(c.location||"—")}</td>
          <td class="eq-reg-status">
            <span class="${dt}">${I(lt)}</span>
            ${We&&We!=="-"&&We!=="---"?`<div class="eq-reg-exit" dir="ltr">خروج: ${I(We)}</div>`:""}
            ${Be.length>0?`<div class="eq-reg-sub">${I(Be.join(" · "))}</div>`:""}
          </td>
          <td class="eq-reg-notes">${I(se.join(" — ")||"—")}</td>
        </tr>
      `}).join("");return`
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8" />
  <title>سجل الوسائل التعليمية للمؤسسة — ${I(U)}</title>
  <style>
    @page {
      size: ${te} ${q};
      margin: ${k}mm;
    }
    ${ye>0?`
    @page :left {
      margin-right: ${k+ye}mm;
      margin-left: ${k}mm;
    }
    @page :right {
      margin-left: ${k+ye}mm;
      margin-right: ${k}mm;
    }
    `:""}
    .eq-reg-sheet {
      width: 100%;
      color: ${_};
      font-family: ${Z};
      font-size: ${9.2*$}pt;
      line-height: ${Re};
      direction: rtl;
      background: #ffffff;
    }
    .eq-reg-header {
      border-bottom: 2px solid ${M};
      padding-bottom: 7px;
      margin-bottom: 8px;
    }
    .eq-reg-republic {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${12.5*$}pt;
      font-weight: 800;
      color: ${_};
      margin: 0;
      letter-spacing: 0.2px;
    }
    .eq-reg-ministry {
      text-align: center;
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${10.5*$}pt;
      font-weight: 700;
      color: ${Q};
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
      border: 1px solid ${z};
      background: ${re};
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
      background: ${G};
      color: ${Ee};
      border: ${m||f?`1.5px solid ${M}`:"none"};
      ${Te?`outline: 3px double ${M}; outline-offset: 2px;`:""}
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
      opacity: ${m?"1":"0.92"};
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
      border: 1px solid ${z};
      border-top: 2.5px solid ${M};
      background: ${m?"#ffffff":re};
      padding: 4px 6px;
      text-align: center;
      border-radius: 2px;
    }
    .eq-reg-kpi-label {
      font-size: ${7.3*$}pt;
      color: ${Q};
      font-weight: 700;
      margin-bottom: 1px;
    }
    .eq-reg-kpi-val {
      font-size: ${10.5*$}pt;
      font-weight: 900;
      color: ${_};
      font-variant-numeric: tabular-nums;
    }
    .eq-reg-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: ${Ae?7.6*$:8.2*$}pt;
      border: ${Te?`3px double ${M}`:`1.5px solid ${M}`};
    }
    .eq-reg-table thead {
      display: table-header-group;
    }
    .eq-reg-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .eq-reg-table th {
      background: ${G};
      color: ${Ee};
      border: 1px solid ${H?"#000000":m||f?M:"#344c2b"};
      padding: ${Ae?"4px 3px":"6px 4px"};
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
      border: 1px solid ${z};
      padding: ${Ae?"3px 4px":"5px 5px"};
      vertical-align: middle;
      background: #ffffff;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    ${x?`
    .eq-reg-table tbody tr:nth-child(even) td {
      background: ${ve};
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
      color: ${W};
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
      color: ${_};
    }
    .eq-reg-name-fr {
      text-align: left;
      direction: ltr;
    }
    .eq-reg-fr-title {
      font-family: 'Cairo', 'Segoe UI', Arial, sans-serif;
      font-weight: 800;
      font-size: ${Ae?7.3*$:7.8*$}pt;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.3;
      color: ${_};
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
      color: ${m?"#000000":"#991b1b"};
    }
    .eq-reg-sub {
      font-size: ${6.7*$}pt;
      color: ${Q};
      margin-top: 1px;
      line-height: 1.25;
    }
    .eq-reg-notes {
      text-align: right;
      font-size: ${7.3*$}pt;
      color: ${_};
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
      border: 1px solid ${z};
      border-right: 3px solid ${M};
      background: ${m?"#ffffff":re};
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
      color: ${_};
    }
    .eq-reg-closing-date {
      font-weight: 800;
      white-space: nowrap;
      color: ${W};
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
      border: 1px solid ${z};
      border-radius: 3px;
      padding: 6px 8px;
      text-align: center;
      min-height: ${y.reserveStampSpace?"76px":"58px"};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #ffffff;
    }
    .eq-reg-sig-title {
      font-weight: 800;
      font-size: ${8.8*$}pt;
      color: ${_};
    }
    .eq-reg-sig-sub {
      font-size: ${7.2*$}pt;
      color: ${Q};
      margin-top: 1px;
    }
    .eq-reg-stamp-zone {
      margin: 6px auto 0;
      width: 48px;
      height: 48px;
      border: 1px dashed ${z};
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
    ${Ye?"":`
    <header class="eq-reg-header official-header">
      ${u.showRepublicHeader!==!1?`<h2 class="eq-reg-republic republic-title">${I(u.country)}</h2>`:""}
      ${u.showMinistry!==!1?`<h3 class="eq-reg-ministry ministry-title">${I(u.ministry)}</h3>`:""}
      <div class="eq-reg-header-grid">
        ${u.showInstitutionDetails!==!1?`
        <div class="eq-reg-header-right">
          <div>${I(ke)}</div>
          <div>${I(_t(U,ce))}</div>
          <div>المخبر / المصلحة: ${I(Se)}</div>
        </div>
        `:'<div class="eq-reg-header-right"></div>'}

        ${u.showLogo!==!1?`
        <div class="eq-reg-header-center">
          <img src="${I(pe)}" alt="شعار الوزارة" class="eq-reg-logo" />
        </div>
        `:""}

        <div class="eq-reg-header-left">
          <div class="eq-reg-header-left-row">
            <strong>الوثيقة:</strong>
            <span>سجل الجرد العام للوسائل التعليمية</span>
          </div>
          <div class="eq-reg-header-left-row">
            <strong>السنة الدراسية:</strong>
            <span dir="ltr">${I(Ne)}</span>
          </div>
          ${u.showDate!==!1?`
          <div class="eq-reg-header-left-row">
            <strong>تاريخ التحرير:</strong>
            <span dir="ltr">${I(fe)}</span>
          </div>
          `:""}
        </div>
      </div>
    </header>
    `}

    <div class="eq-reg-banner title-banner">
      <h1 class="eq-reg-banner-ar">سجل الوسائل التعليمية للمؤسسة</h1>
      <div class="eq-reg-banner-fr">REGISTRE OFFICIEL D’INVENTAIRE GÉNÉRAL DU MATÉRIEL DIDACTIQUE</div>
      ${E?`<div class="eq-reg-banner-meta">${I(E)}</div>`:""}
    </div>

    <section class="eq-reg-kpi-strip" aria-label="ملخص الجرد">
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">عدد البنود المسجلة</div>
        <div class="eq-reg-kpi-val">${Ge(l.length)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">إجمالي الوحدات</div>
        <div class="eq-reg-kpi-val">${Ge(P)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">المتوفرة والصالحة</div>
        <div class="eq-reg-kpi-val">${Ge(me)}</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">التالفة / المسقطة</div>
        <div class="eq-reg-kpi-val">${Ge(ge)} (${Ge(rt)} خروج)</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">نسبة الجاهزية</div>
        <div class="eq-reg-kpi-val">${B}%</div>
      </div>
      <div class="eq-reg-kpi">
        <div class="eq-reg-kpi-label">القيمة المقدرة (${v} بند)</div>
        <div class="eq-reg-kpi-val">${Rr(Ie)}</div>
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
        ${l.length>0?C:`
    <tr>
      <td colspan="11" class="eq-reg-empty">لا توجد وسائل تعليمية مسجلة مطابقة لمعايير العرض الحالية</td>
    </tr>
  `}
      </tbody>
    </table>

    <div class="eq-reg-closing">
      <div class="eq-reg-closing-note">
        حُصر وأُوقف هذا السجل الرسمي للوسائل التعليمية عند البند رقم (${Ge(l.length)})، بمجموع (${Ge(P)}) وحدة وبقيمة مالية إجمالية قدرها (${I(Bs(Ie))}).${y.customDisclaimer?` — ${I(y.customDisclaimer)}`:""}
      </div>
      <div class="eq-reg-closing-date">
        حرر بـ ${I(ce||U)} في: ${I(je)}
      </div>
    </div>

    ${b.length>0?`
    <section class="eq-reg-signatures signatures-section">
      ${b.map(c=>`
      <div class="eq-reg-sig-card ${c.className}">
        <div>
          <div class="eq-reg-sig-title">${I(c.title)}</div>
          <div class="eq-reg-sig-sub">${I(c.subtitle)}</div>
        </div>
        ${y.reserveStampSpace?'<div class="eq-reg-stamp-zone">الختم والإمضاء</div>':'<div style="height: 20px;"></div>'}
      </div>
      `).join("")}
    </section>
    `:""}
  </div>
</body>
</html>
  `.trim()}function Gs(l=!1){const{schoolId:i,schoolName:g,directorate:T,commune:E,academicYear:u,jobTitle:j}=_r(),{openPrintPreview:L,directPrint:y,settings:m}=Lr(),[f]=Xr(),Ae=Jr(),[x,H]=d.useState([]),[Te,Ye]=d.useState(!0),[$,Re]=d.useState(!1),[k,ye]=d.useState(null),[te,q]=d.useState(""),[Z,_]=d.useState("all"),[W,Q]=d.useState(f.get("filter")||"all"),[G,Ee]=d.useState("all"),[re,ve]=d.useState(!1),[M,z]=d.useState(null),[ke,U]=d.useState(!1),[ce,Se]=d.useState(!1),[Ne,ue]=d.useState({current:0,total:0}),[pe,je]=d.useState("serialNumber"),[fe,P]=d.useState("asc"),[me,ge]=d.useState(null),[rt,Ie]=d.useState(!1),[v,B]=d.useState(!1),[V,b]=d.useState([]),C=d.useRef(null),xe=d.useRef(null);d.useEffect(()=>{const r=f.get("id");if(r&&x.length>0&&xe.current!==r){xe.current=r;let t=r;r.startsWith("APP_ID_")&&(t=r.split("_").slice(2,-1).join("_")),q(t);const s=x.find(o=>o.id===r||o.id===t);s&&(z(s),St({name:s.name,type:s.type,serialNumber:s.serialNumber,status:s.status,totalQuantity:s.totalQuantity,availableQuantity:s.availableQuantity,brokenQuantity:s.brokenQuantity,supplier:s.supplier||"",location:s.location||"",notes:s.notes||"",foundationalInventory:s.foundationalInventory||"",decennialReview:s.decennialReview||""}),ve(!0))}},[f,x]);const c=d.useRef(null),[Qe,Pe]=d.useState(!1),[it,ot]=d.useState(!1),[Ze,st]=d.useState([]),[xt,at]=d.useState(""),[nt,bt]=d.useState(!1),[ft,gt]=d.useState(!1),[le,lt]=d.useState(null),[kt,ct]=d.useState(!1),[dt,We]=d.useState(!1),[Be,se]=d.useState(null),[ae,St]=d.useState({name:"",type:"glassware",serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""}),{data:ut,loading:Lt}=As("equipment","/api/db/equipment");d.useEffect(()=>{ut&&(H(r=>r===ut||r.length===0&&ut.length===0?r:ut),Ye(Lt))},[ut,Lt]);const Wt=async r=>{r.preventDefault();try{if(M){const{id:t}=M,{updateEquipment:s}=await $e(async()=>{const{updateEquipment:o}=await import("./equipment-DIDiDMIK.js");return{updateEquipment:o}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await s(t,ae),await jt(i,wt.UPDATE,Et.EQUIPMENT,`تعديل بيانات الجهاز: ${ae.name}`,t)}else{const{createEquipment:t}=await $e(async()=>{const{createEquipment:o}=await import("./equipment-DIDiDMIK.js");return{createEquipment:o}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),s=await t(ae);await jt(i,wt.CREATE,Et.EQUIPMENT,`إضافة جهاز جديد: ${ae.name}`,s.id)}ve(!1),z(null),St({name:"",type:"glassware",serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""})}catch(t){console.error("Failed saving equipment:",t),A(M?"تعذر تحديث بيانات العتاد.":"تعذر إضافة العتاد الجديد.","error")}},Xt=async(r,t)=>{try{const{deleteEquipment:s}=await $e(async()=>{const{deleteEquipment:o}=await import("./equipment-DIDiDMIK.js");return{deleteEquipment:o}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await s(r),await jt(i,wt.DELETE,Et.EQUIPMENT,`حذف الجهاز: ${t}`,r),A(`تم حذف "${t}" من الجرد.`,"success")}catch(s){console.error("Failed deleting equipment:",s),A("تعذر حذف الجهاز.","error")}},Mt=r=>String(r||"").trim().replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\s+/g," ").replace(/[\u06CC\u0649]/g,"ي").replace(/\u06A9/g,"ك").replace(/[\u0622\u0623\u0625\u0671]/g,"ا").replace(/\u0629/g,"ه").replace(/[\u064B-\u065F]/g,"").toLowerCase(),Fe=r=>{if(r==null)return"";if(typeof r=="number")return String(r).trim();if(r instanceof Date){const t=r.getFullYear(),s=String(r.getMonth()+1).padStart(2,"0");return`${String(r.getDate()).padStart(2,"0")}/${s}/${t}`}return String(r).trim()},It=r=>{if(r==null)return"";if(r instanceof Date){const o=r.getFullYear(),h=String(r.getMonth()+1).padStart(2,"0");return`${String(r.getDate()).padStart(2,"0")}/${h}/${o}`}if(typeof r=="number"&&r>1e3&&r<9e4){const o=new Date(Math.round((r-25569)*86400*1e3));if(!isNaN(o.getTime())){const h=o.getFullYear(),D=String(o.getMonth()+1).padStart(2,"0");return`${String(o.getDate()).padStart(2,"0")}/${D}/${h}`}}const t=String(r).trim();if(!t||t==="-"||t==="---")return"";const s=t.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);return s?`${s[3].padStart(2,"0")}/${s[2].padStart(2,"0")}/${s[1]}`:t},Jt=r=>{if(r==null)return"";if(typeof r=="number")return r>0?`${r.toFixed(2)} دج`:"0 دج";const t=String(r).trim();return!t||t==="-"||t==="---"?"":/^\d+(\.\d+)?$/.test(t)?`${parseFloat(t).toFixed(2)} دج`:t},ze=r=>{if(typeof r=="number")return Math.max(1,Math.round(r));const s=String(r||"").trim().replace(/\D/g,""),o=parseInt(s,10);return isNaN(o)||o<1?1:o},er=r=>{const t=Mt(r);return t?t.includes("شيء")||t.includes("جهاز")||t.includes("عتاد")||t.includes("صنف")||t.includes("اسم")||t.includes("designation")||t.includes("libelle")?"name":t.includes("تكفل")||t.includes("تسجيل")&&t.includes("تاريخ")||t.includes("اقتناء")||t.includes("دخول")||t.includes("حيازه")?"registrationDate":t.includes("خروج")||t.includes("اسقاط")||t.includes("شطب")||t.includes("sortie")||t.includes("reforme")?"exitDate":t.includes("قيم")||t.includes("قیم")||t.includes("سعر")||t.includes("مبلغ")||t.includes("ثمن")||t.includes("تكلف")||t.includes("prix")||t.includes("valeur")||t.includes("montant")||t.includes("price")||t.includes("cost")?"price":t.includes("كمي")||t.includes("عدد")||t.includes("quantite")||t.includes("qty")?"totalQuantity":t.includes("مصدر")||t.includes("مورد")||t.includes("ممون")||t.includes("ممول")||t.includes("توريد")||t.includes("source")||t.includes("fournisseur")||t.includes("supplier")||t.includes("provenance")?"source":t.includes("ملاحظ")||t.includes("remarque")||t.includes("observation")||t.includes("note")||t.includes("تعليق")?"notes":t.includes("حال")||t.includes("etat")||t.includes("status")?"status":t.includes("نوع")||t.includes("تصنيف")||t.includes("type")||t.includes("categorie")?"type":t.includes("مكان")||t.includes("موقع")||t.includes("قاع")||t.includes("مخبر")||t.includes("مصلح")||t.includes("حفظ")||t.includes("تعيين")||t.includes("affectation")||t.includes("emplacement")||t.includes("destination")||t.includes("location")?"location":t.includes("تسجيل")||t.includes("جرد")||t.includes("رقم")||t.includes("قيد")||t.includes("تسلسل")||t.startsWith("n")||t.includes("serial")||t.includes("code")?"serialNumber":null:null},he=async r=>{var s;const t=(s=r.target.files)==null?void 0:s[0];if(t){Pe(!0);try{const o=await t.arrayBuffer(),h=ks(o,{type:"array",cellDates:!0});if(!h.SheetNames||h.SheetNames.length===0){A("الملف لا يحتوي على أوراق عمل صالحة.","warning");return}let D=h.SheetNames[0];for(const ee of h.SheetNames){const oe=ee.toLowerCase();if(oe.includes("جرد")||oe.includes("عتاد")||oe.includes("تجهيز")||oe.includes("invent")||oe.includes("materiel")){D=ee;break}}const ne=h.Sheets[D],N=De.sheet_to_json(ne,{header:1,defval:"",blankrows:!1});if(!N||N.length===0){A("الملف فارغ أو لا يحتوي على صفوف بيانات صالحة.","warning");return}let ie=-1,S=0,de={};for(let ee=0;ee<Math.min(25,N.length);ee++){const oe=N[ee];if(!Array.isArray(oe))continue;const Xe={};let Y=0;oe.forEach((Dt,Vt)=>{const At=String(Dt||"").trim();if(!At)return;const vt=er(At);vt&&!Object.values(Xe).includes(vt)&&(Xe[Vt]=vt,Y++)}),Y>S&&(S=Y,ie=ee,de=Xe)}S<2&&(ie=0,de={0:"serialNumber",1:"registrationDate",2:"name",3:"source",4:"price",5:"location",6:"exitDate",7:"notes"});const K=N.slice(ie+1);if(K.length===0){A("لم يتم العثور على صفوف بيانات بعد رأس الجدول. يرجى التأكد من محتوى الملف.","warning");return}const Ce=[];for(let ee=0;ee<K.length;ee++){const oe=K[ee];if(!Array.isArray(oe)||oe.length===0||!oe.some(Je=>Je!=null&&String(Je).trim()!==""))continue;const Y={};for(const[Je,lr]of Object.entries(de)){const Rt=Number(Je);Rt<oe.length&&(Y[lr]=oe[Rt])}const Dt=Fe(Y.name),Vt=Fe(Y.serialNumber)||(ee+1).toString().padStart(2,"0"),At=It(Y.registrationDate),vt=Fe(Y.source),yr=Jt(Y.price),Hr=Fe(Y.location),pt=It(Y.exitDate),Vr=Fe(Y.notes),ir=ze(Y.totalQuantity),Gt=Object.values(Y).map(Je=>String(Je||"")).join(" ");if(Gt.includes("المجموع")||Gt.includes("التوقيع")||Gt.includes("حرر بـ")||Gt.startsWith("Page ")||!Dt&&!Vt&&!yr)continue;const or=pt!==""&&pt!=="---"&&pt!=="-"&&pt!=="لا شيء"&&pt!=="لا يوجد"&&pt!=="سليم",F=Fe(Y.status).toLowerCase();let He="functional";F.includes("إسقاط")&&!F.includes("مقترح")&&!F.includes("تالف")||F.includes("written_off")||F.includes("written off")||F==="اسقاط"?He="written_off":F.includes("مفقود")||F.includes("missing")?He="missing":F.includes("فحص")||F.includes("needs_inspection")||F.includes("inspection")?He="needs_inspection":F.includes("محجوز")||F.includes("قيد الاستخدام")||F.includes("reserved")?He="reserved":F.includes("مخزن")||F.includes("in_storage")||F.includes("storage")?He="in_storage":F.includes("صيانة")||F.includes("maintenance")?He="maintenance":F.includes("تالف")||F.includes("معطل")||F.includes("مقترح")||F.includes("broken")?He="broken":or&&(He="written_off");const Gr=or?0:ir,Kr=or?ir:0,Nt=Fe(Y.type).toLowerCase();let Tt="other";if(Nt.includes("زجاج")||Nt.includes("glass"))Tt="glassware";else if(Nt.includes("تقن")||Nt.includes("tech")||Nt.includes("إلكترون")||Nt.includes("علمي"))Tt="tech";else{const Je=["زجاج","بيشر","حوجلة","أنبوب","مخبار","ماصة","دورق","سحاحة","عدسة","موشور","قمع","بوتقة","غطاء","شريحة"],lr=["مجهر","حاسوب","شاشة","طابعة","مسلاط","راسم","مولد","مقياس","عداد","ميزان","مطياف","مضخة","محرك","كهربا","إلكترو","رقمي","تلسكوب"],Rt=(Dt||"").toLowerCase();Je.some(cr=>Rt.includes(cr))?Tt="glassware":lr.some(cr=>Rt.includes(cr))&&(Tt="tech")}const Yr=`صنف غير مسمى #${Ce.length+1}`;Ce.push({name:Dt||Yr,serialNumber:Vt,registrationDate:At,foundationalInventory:At,source:vt,supplier:vt,price:yr,location:Hr,exitDate:pt,notes:Vr,type:Tt,status:He,totalQuantity:ir,availableQuantity:Gr,brokenQuantity:Kr})}if(Ce.length===0){A("لم يتم العثور على أي عتاد صالح للاستيراد في هذا الملف. يرجى التحقق من أعمدة سجل الجرد العام.","warning");return}const{createEquipmentBulk:yt}=await $e(async()=>{const{createEquipmentBulk:ee}=await import("./equipment-DIDiDMIK.js");return{createEquipmentBulk:ee}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),Ht=await yt(Ce);H(ee=>{const oe=new Set(ee.map(Y=>Y.id)),Xe=(Ht||Ce).filter(Y=>!oe.has(Y.id));return[...ee,...Xe]}),await jt(i,wt.CREATE,Et.EQUIPMENT,`استيراد ${Ce.length} عتاد من سجل الجرد العام (XLS)`),A(`تم استيراد ${Ce.length} صنف بنجاح وبترتيب سليم وفق سجل الجرد العام!`,"success")}catch(o){console.error("Error importing XLS:",o),A(`حدث خطأ أثناء استيراد الملف: ${o instanceof Error?o.message:"يرجى التأكد من صيغة الملف وأعمدة سجل الجرد العام."}`,"error")}finally{Pe(!1),c.current&&(c.current.value="")}}},tr=()=>{const r=[{"رقم التسجيل":"01","تاريخ التكفل بالتسجيل":"15/09/2022","تعيين الشيء":"مجهر ضوئي ثنائي العينية تعليمي عالي الدقة",مصدره:"ميزانية المؤسسة (الباب 22)",قیمته:"45000.00 دج",التعيين:"مخبر العلوم الفيزيائية و العلوم الطبيعية",خروجه:"---",ملاحظات:"بحالة جيدة جداً، مع الملحقات وعدسات التكبير"},{"رقم التسجيل":"02","تاريخ التكفل بالتسجيل":"02/10/2023","تعيين الشيء":"حوجلة عيارية زجاجية 500 مل بايركس",مصدره:"وزارة التربية الوطنية (تجهيز أولي)",قیمته:"1200.00 دج",التعيين:"مخبر الكيمياء والفيزياء",خروجه:"---",ملاحظات:"سليمة مع السدادة البلاستيكية الأصلية"},{"رقم التسجيل":"03","تاريخ التكفل بالتسجيل":"11/01/2021","تعيين الشيء":"راسم اهتزاز مهبطي رقمي ثنائي المسار",مصدره:"إعانة ولائية للتجهيز المخبري",قیمته:"82000.00 دج",التعيين:"مخبر الفيزياء والتكنولوجيا",خروجه:"12/04/2024",ملاحظات:"تم إسقاطه بمحضر شطب رسمي رقم 02/2024 لتعطل اللوحة الإلكترونية"}],t=De.json_to_sheet(r);t["!cols"]=[{wch:14},{wch:22},{wch:42},{wch:32},{wch:18},{wch:32},{wch:16},{wch:45}];const s=De.book_new();De.book_append_sheet(s,t,"سجل الجرد العام"),Zt(s,"نموذج_سجل_الجرد_العام_الخاص_بالمؤسسة.xlsx")},qe=()=>{if(x.length===0){A("لا توجد بيانات لتصديرها.","warning");return}const r=x.map((o,h)=>({"رقم التسجيل":o.serialNumber||(h+1).toString().padStart(2,"0"),"تاريخ التكفل بالتسجيل":o.registrationDate||o.foundationalInventory||"---","تعيين الشيء":o.smartNameAr||o.name,مصدره:o.source||o.supplier||"---",قیمته:o.price||"---",التعيين:o.location||"---",خروجه:o.exitDate||(o.status==="broken"||o.status==="written_off"||o.status==="missing"?Me(o.status):"---"),ملاحظات:o.notes||"---"})),t=De.json_to_sheet(r);t["!cols"]=[{wch:14},{wch:22},{wch:42},{wch:32},{wch:18},{wch:32},{wch:16},{wch:45}];const s=De.book_new();De.book_append_sheet(s,t,"سجل الجرد العام"),Zt(s,`سجل_الجرد_العام_الخاص_بالمؤسسة_${new Date().toISOString().split("T")[0]}.xlsx`)},zt=async(r,t,s)=>{if(t!==s)try{H(h=>h.map(D=>D.id===r?{...D,status:s}:D));const{updateEquipment:o}=await $e(async()=>{const{updateEquipment:h}=await import("./equipment-DIDiDMIK.js");return{updateEquipment:h}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await o(r,{status:s})}catch(o){console.error("Failed to update status",o)}},rr=async(r,t,s)=>{H(o=>o.map(h=>{if(h.id!==r)return h;const D={...h,[t]:s};return t==="source"&&(D.supplier=s),t==="supplier"&&(D.source=s),D}));try{const{updateEquipment:o}=await $e(async()=>{const{updateEquipment:D}=await import("./equipment-DIDiDMIK.js");return{updateEquipment:D}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),h={[t]:s};t==="source"&&(h.supplier=s),t==="supplier"&&(h.source=s),await o(r,h)}catch(o){console.error(`Failed to inline update equipment ${r} field ${String(t)}:`,o)}},ht=async()=>{try{const r=x.map(K=>parseInt(K.serialNumber||"0",10)).filter(K=>!isNaN(K)&&K>0),s=(r.length>0?Math.max(...r)+1:x.length+1).toString().padStart(2,"0"),o=new Date,h=String(o.getDate()).padStart(2,"0"),D=String(o.getMonth()+1).padStart(2,"0"),ne=o.getFullYear(),N=`${h}/${D}/${ne}`,ie={name:"صنف جديد في سجل الجرد",serialNumber:s,registrationDate:N,foundationalInventory:N,totalQuantity:1,availableQuantity:1,brokenQuantity:0,source:"ميزانية المؤسسة",supplier:"ميزانية المؤسسة",price:"",location:"مخبر العلوم",status:"functional",type:"glassware",notes:""},{createEquipment:S}=await $e(async()=>{const{createEquipment:K}=await import("./equipment-DIDiDMIK.js");return{createEquipment:K}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),de=await S(ie);return de?(H(K=>[de,...K]),de):null}catch(r){return console.error("Failed to quick add row:",r),A("حدث خطأ أثناء إضافة السطر الجديد.","error"),null}},X=async r=>{try{const t=x.map(N=>parseInt(N.serialNumber||"0",10)).filter(N=>!isNaN(N)&&N>0),o=(t.length>0?Math.max(...t)+1:x.length+1).toString().padStart(2,"0"),h={name:`${r.name} (نسخة)`,serialNumber:o,registrationDate:r.registrationDate||"",foundationalInventory:r.foundationalInventory||"",totalQuantity:r.totalQuantity||1,availableQuantity:r.availableQuantity||1,brokenQuantity:r.brokenQuantity||0,source:r.source||r.supplier||"",supplier:r.source||r.supplier||"",price:r.price||"",location:r.location||"",status:r.status||"functional",type:r.type||"glassware",exitDate:"",notes:r.notes||""},{createEquipment:D}=await $e(async()=>{const{createEquipment:N}=await import("./equipment-DIDiDMIK.js");return{createEquipment:N}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url),ne=await D(h);ne&&(H(N=>[ne,...N]),A(`تم نسخ الصنف بنجاح برقم تسجيل جديد: ${o}`,"success"))}catch(t){console.error("Failed to duplicate equipment:",t),A("حدث خطأ أثناء نسخ الصنف.","error")}},sr=async(r,t)=>{at(t);try{const s=Ss(as(i,"maintenance"),Is("equipmentId","==",r),Cs(50)),h=(await $s(s)).docs.map(D=>({id:D.id,...D.data()})).sort((D,ne)=>{const N=String(D.startDate??D.date??"");return String(ne.startDate??ne.date??"").localeCompare(N)});st(h),ot(!0)}catch(s){console.error("Failed loading maintenance history:",s),A("تعذر تحميل سجل الصيانة الخاص بهذا الجهاز.","error")}},Oe=()=>{if(x.length===0){A("لا توجد بيانات لتصديرها.","warning");return}const r=x.map(o=>({"رقم الجرد":o.serialNumber||"---","تعيين الجهاز":o.name,النوع:o.type==="glassware"?"زجاجيات":o.type==="tech"?"أجهزة تقنية":"أخرى",الكمية:o.totalQuantity,الممون:o.supplier||"---",الموقع:o.location||"---",الحالة:Me(o.status),"الجرد التأسيسي":o.foundationalInventory||"---","المراجعة العشرية":o.decennialReview||"---",ملاحظات:o.notes||"---"})),t=De.json_to_sheet(r),s=De.book_new();De.book_append_sheet(s,t,"Equipment"),Zt(s,`جرد_العتاد_${new Date().toISOString().split("T")[0]}.xlsx`)},we=()=>{const r=new Date,t=`${r.getDate()}/${r.getMonth()+1}/${r.getFullYear()}`,s=[];Z!=="all"&&s.push(Z==="glassware"?"الزجاجيات":Z==="tech"?"الأجهزة التقنية":"وسائل أخرى"),W!=="all"&&s.push(`الحالة: ${Me(W)}`),G==="active"&&s.push("العتاد النشط فقط"),G==="exited"&&s.push("العتاد المخرج / المسقط");const o=s.length>0?`نطاق العرض: ${s.join(" · ")}`:void 0,h=(S=m)=>{var de,K;return Vs({items:R,settings:S,schoolInfo:{directorate:T,schoolName:g,commune:E,academicYear:u,jobTitle:j,laboratory:(de=S.institution)==null?void 0:de.laboratory,logoUrl:(K=S.institution)==null?void 0:K.customLogoUrl},generatedDate:r,filterSummary:o})},D=["#","رقم التسجيل","تاريخ التسجيل","تعيين الشيء (عربي)","تعيين الشيء (FR · LETTRES CAPITALES)","الكمية (صالح / تالف)","المصدر / المورد","سعر الوحدة","التعيين (الموقع)","الحالة","خروجه","المراجعة العشرية","ملاحظات"],ne=R.map((S,de)=>{const K=Math.max(0,Number(S.totalQuantity)||0),Ce=Math.max(0,Number(S.brokenQuantity)||0),yt=S.availableQuantity!==void 0&&S.availableQuantity!==null?Math.max(0,Number(S.availableQuantity)||0):Math.max(0,K-Ce);return[(de+1).toString().padStart(2,"0"),S.serialNumber||"-",S.registrationDate||S.foundationalInventory||"-",S.smartNameAr||S.name,Qr(S),`${K} (${yt} / ${Ce})`,S.source||S.supplier||"-",Ur(S.price),S.location||"-",Me(S.status),S.exitDate||"-",S.decennialReview||"-",S.notes||"-"]}),N=R.reduce((S,de)=>S+(Number(de.totalQuantity)||0),0),ie=R.filter(S=>S.status==="functional").length;L({title:"سجل الوسائل التعليمية للمؤسسة",subtitle:`المؤسسة: ${g} · عدد البنود: ${R.length} · التاريخ: ${t}`,type:"table",suggestedOrientation:"landscape",headers:D,rows:ne,summaryCards:[{label:"إجمالي البنود المسجلة",value:R.length},{label:"إجمالي القطع والتجهيزات",value:N},{label:"الأجهزة السليمة والجاهزة",value:ie},{label:"تحت الصيانة أو الإسقاط",value:R.length-ie}],customHtml:h(m),renderCustomHtml:S=>h(S)})},Ct=r=>{ye(r||null),Re(!0)},$t=async()=>{const r=["#","رقم التسجيل","تاريخ التكفل بالتسجيل","تعيين الشيء","الكمية","مصدره","قیمته","التعيين","الحالة","خروجه","ملاحظات"],t=R.map((s,o)=>[o+1,s.serialNumber||"---",s.registrationDate||s.foundationalInventory||"---",s.smartNameAr||s.name,s.totalQuantity,s.source||s.supplier||"---",s.price||"---",s.location||"---",Me(s.status),s.exitDate||"---",s.notes||"---"]);await Nr.generateTablePDF("تقرير سجل الوسائل التعليمية — الجرد العام",r,t,`educational_resources_registry_${new Date().toISOString().split("T")[0]}`,{subtitle:`سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${R.length}`,schoolInfo:{school:g,directorate:T,laboratory:"مخبر العلوم الفيزيائية و العلوم الطبيعية"},summaryCards:[{label:"إجمالي أصناف الجرد",value:R.length},{label:"أصناف سليمة ونشطة",value:R.filter(s=>s.status==="functional").length},{label:"أصناف خارج الخدمة / شطب",value:R.filter(s=>s.status==="broken"||s.status==="written_off"||s.status==="missing"||s.exitDate&&s.exitDate!=="---").length},{label:"تاريخ التقرير",value:new Date().toLocaleDateString("ar-DZ")}]})},_e=()=>{const r=["#","رقم التسجيل","تاريخ التكفل بالتسجيل","تعيين الشيء","الكمية","مصدره","قیمته","التعيين","الحالة","خروجه","ملاحظات"],t=R.map((s,o)=>[o+1,s.serialNumber||"---",s.registrationDate||s.foundationalInventory||"---",s.smartNameAr||s.name,s.totalQuantity,s.source||s.supplier||"---",s.price||"---",s.location||"---",Me(s.status),s.exitDate||"---",s.notes||"---"]);Nr.downloadTableWord("تقرير سجل الوسائل التعليمية — الجرد العام",r,t,`educational_resources_registry_${new Date().toISOString().split("T")[0]}.doc`,{subtitle:`سجل الوسائل التعليمية للمؤسسة - العدد الإجمالي: ${R.length}`,schoolInfo:{school:g,directorate:T,laboratory:"مخبر العلوم الفيزيائية و العلوم الطبيعية"},summaryCards:[{label:"إجمالي أصناف الجرد",value:R.length},{label:"أصناف سليمة ونشطة",value:R.filter(s=>s.status==="functional").length},{label:"أصناف خارج الخدمة / شطب",value:R.filter(s=>s.status==="broken"||s.status==="written_off"||s.status==="missing"||s.exitDate&&s.exitDate!=="---").length},{label:"تاريخ التقرير",value:new Date().toLocaleDateString("ar-DZ")}]})},Ut=async()=>{if(x.length===0){A("لا توجد بيانات لتحديثها.","warning");return}if(Se(!1),!await fr()){A("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام ميزة التحديث الذكي.","warning");return}U(!0),ue({current:0,total:x.length});try{for(let s=0;s<x.length;s+=10){const h=x.slice(s,s+10).map(N=>({id:N.id,name:N.name})),D=await gr(h);if(!D)throw new Error("فشل الحصول على بيانات الذكاء الاصطناعي.");const{updateEquipment:ne}=await $e(async()=>{const{updateEquipment:N}=await import("./equipment-DIDiDMIK.js");return{updateEquipment:N}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await Promise.all(D.map(N=>ne(N.id,{smartNameAr:N.smartNameAr,smartDescriptionAr:N.smartDescriptionAr,imageKeyword:N.imageKeyword}))),ue({current:Math.min(s+10,x.length),total:x.length}),s+10<x.length&&await new Promise(N=>setTimeout(N,5e3))}A("تم التحديث الذكي لجميع التجهيزات بنجاح!","success")}catch(t){console.error("Error in smart update:",t);const s=t.message||"";s.includes("429")||s.includes("quota")||s.includes("RESOURCE_EXHAUSTED")?A("تم تجاوز حد الاستخدام المسموح به للذكاء الاصطناعي (Quota Exceeded). يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.","error"):A("حدث خطأ أثناء التحديث الذكي. يرجى المحاولة لاحقاً.","error")}finally{U(!1),ue({current:0,total:0})}},ar=r=>{const t=`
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
            <div class="item"><span class="label">اسم الصنف:</span> <span class="value">${I(r.name)}</span></div>
            <div class="item"><span class="label">النوع:</span> <span class="value">${r.type==="glassware"?"زجاجيات":r.type==="tech"?"أجهزة تقنية":"أخرى"}</span></div>
            <div class="item"><span class="label">الرقم التسلسلي:</span> <span class="value">${I(r.serialNumber||"N/A")}</span></div>
            <div class="item"><span class="label">الحالة الحالية:</span> <span class="value">${I(Me(r.status))}</span></div>
            <div class="item"><span class="label">الكمية الإجمالية:</span> <span class="value">${I(r.totalQuantity)}</span></div>
            <div class="item"><span class="label">الكمية المتوفرة:</span> <span class="value">${I(r.availableQuantity)}</span></div>
            <div class="item"><span class="label">الكمية التالفة:</span> <span class="value">${I(r.brokenQuantity)}</span></div>
          </div>
          <div class="footer">طبع بتاريخ: ${new Date().toLocaleString("ar-DZ")}</div>
        </body>
      </html>
    `;L({title:`بطاقة تقنية - ${r.smartNameAr||r.name}`,subtitle:`رقم التسجيل: ${r.serialNumber||"—"} · المؤسسة: ${g}`,type:"cards",cards:[{title:r.smartNameAr||r.name,code:r.serialNumber,details:[{label:"النوع والتصنيف",value:r.type==="glassware"?"زجاجيات":r.type==="tech"?"أجهزة ومعدات تقنية":"أخرى"},{label:"الرقم التسلسلي",value:r.serialNumber||"—"},{label:"الحالة الحالية",value:r.status==="functional"?"سليم وجاهز":Me(r.status)},{label:"الكمية الإجمالية",value:r.totalQuantity},{label:"الكمية المتوفرة",value:r.availableQuantity},{label:"الكمية التالفة",value:r.brokenQuantity},{label:"مكان الحفظ",value:r.location||"—"},{label:"المصدر / المورد",value:r.source||r.supplier||"—"}]}],customHtml:t})},Qt=r=>{pe===r?P(t=>t==="asc"?"desc":"asc"):(je(r),P(r==="price"||r==="totalQuantity"||r==="registrationDate"||r==="exitDate"||r==="foundationalInventory"?"desc":"asc"))},Pt=r=>{b(t=>t.includes(r)?t.filter(s=>s!==r):[...t,r])},Bt=()=>{V.length===R.length?b([]):b(R.map(r=>r.id))},Ft=async()=>{if(await ss({title:"حذف جماعي للعتاد",message:`هل أنت متأكد من حذف ${V.length} صنف نهائياً من السجل؟`,confirmLabel:"حذف المحدد"}))try{const{deleteEquipmentBulk:t}=await $e(async()=>{const{deleteEquipmentBulk:s}=await import("./equipment-DIDiDMIK.js");return{deleteEquipmentBulk:s}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await t(V),await jt(i,wt.DELETE,Et.EQUIPMENT,`حذف جماعي لـ ${V.length} صنف`),b([]),A("تم حذف الأصناف المحددة بنجاح!","success")}catch(t){console.error("Failed to bulk delete equipment",t),A("حدث خطأ أثناء الحذف الجماعي.","error")}},n=async r=>{try{const{updateEquipment:t}=await $e(async()=>{const{updateEquipment:s}=await import("./equipment-DIDiDMIK.js");return{updateEquipment:s}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await Promise.all(V.map(s=>t(s,{status:r}))),await jt(i,wt.UPDATE,Et.EQUIPMENT,`تحديث حالة جماعي (${r}) لـ ${V.length} صنف`),b([]),A("تم تحديث الحالة بنجاح!","success")}catch(t){console.error("Failed to bulk update status",t),A("حدث خطأ أثناء تحديث الحالة.","error")}},a=async r=>{if(!await fr()){A("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام الميزات الذكية.","warning");return}bt(!0),se(r);try{const s=await gr([{id:r.id,name:r.name}]);s&&s.length>0?(lt(s[0]),ct(!0)):A("فشل الذكاء الاصطناعي في تحليل هذا الصنف.","error")}catch(s){console.error(s),A("حدث خطأ أثناء تحليل الصنف.","error")}finally{bt(!1)}},J=async()=>{if(!(!le||!Be))try{const{updateEquipment:r}=await $e(async()=>{const{updateEquipment:t}=await import("./equipment-DIDiDMIK.js");return{updateEquipment:t}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await r(Be.id,{smartNameAr:le.smartNameAr,smartDescriptionAr:le.smartDescriptionAr,imageKeyword:le.imageKeyword}),ct(!1),lt(null),se(null),A("تم اعتماد تحديث بيانات الجهاز.","success")}catch(r){console.error("Failed to approve equipment update",r),A("حدث خطأ أثناء تحديث بيانات الجهاز.","error")}},w=async()=>{if(We(!1),!await fr()){A("يرجى التأكد من تفعيل مفتاح Gemini API لاستخدام الميزات الذكية.","warning");return}gt(!0);const t=5;let s=0;const o=x.length;ue({current:0,total:o});try{for(let h=0;h<o;h+=t){const D=x.slice(h,h+t),ne=await gr(D.map(N=>({id:N.id,name:N.name})));if(ne){const{updateEquipment:N}=await $e(async()=>{const{updateEquipment:ie}=await import("./equipment-DIDiDMIK.js");return{updateEquipment:ie}},__vite__mapDeps([0,1,2,3,4,5,6,7,8]),import.meta.url);await Promise.all(ne.map(ie=>N(ie.id,{smartNameAr:ie.smartNameAr,smartDescriptionAr:ie.smartDescriptionAr,imageKeyword:ie.imageKeyword})))}s+=D.length,ue({current:s,total:o})}A("تم تحديث جميع العتاد ذكياً بنجاح!","success")}catch(h){console.error(h),A("حدث خطأ أثناء التحديث الجماعي.","error")}finally{gt(!1)}},R=d.useMemo(()=>{const r=x.filter(t=>{var N,ie,S,de,K,Ce,yt,Ht,ee,oe,Xe;const s=(te||"").toLowerCase().trim(),o=!s||((N=t.name)==null?void 0:N.toLowerCase().includes(s))||((ie=t.smartNameAr)==null?void 0:ie.toLowerCase().includes(s))||((S=t.serialNumber)==null?void 0:S.toLowerCase().includes(s))||((de=t.source)==null?void 0:de.toLowerCase().includes(s))||((K=t.supplier)==null?void 0:K.toLowerCase().includes(s))||((Ce=t.location)==null?void 0:Ce.toLowerCase().includes(s))||((yt=t.price)==null?void 0:yt.toLowerCase().includes(s))||((Ht=t.registrationDate)==null?void 0:Ht.toLowerCase().includes(s))||((ee=t.foundationalInventory)==null?void 0:ee.toLowerCase().includes(s))||((oe=t.exitDate)==null?void 0:oe.toLowerCase().includes(s))||((Xe=t.notes)==null?void 0:Xe.toLowerCase().includes(s))||Me(t.status).toLowerCase().includes(s),h=Z==="all"||(Z==="smart"?!!t.smartNameAr:t.type===Z),D=W==="all"||t.status===W,ne=G==="all"||(G==="active"?!t.exitDate||t.exitDate==="---"||t.exitDate==="-":G==="exited"?!!t.exitDate&&t.exitDate!=="---"&&t.exitDate!=="-":!0);return o&&h&&D&&ne});return Ts(r,pe,fe)},[x,te,Z,W,G,pe,fe]),Ue=Ds({count:R.length,getScrollElement:()=>C.current,estimateSize:()=>58,overscan:10}),p=x.reduce((r,t)=>r+(Number(t.totalQuantity)||0),0),nr=x.reduce((r,t)=>r+(Number(t.availableQuantity)||0),0),Pr=x.reduce((r,t)=>r+(Number(t.brokenQuantity)||0),0),Br=x.length,Fr=x.reduce((r,t)=>{const s=hr(t.price);return s>0?r+s:r},0);return{schoolId:i,schoolName:g,directorate:T,commune:E,searchParams:f,navigate:Ae,equipment:x,setEquipment:H,loading:Te,searchTerm:te,setSearchTerm:q,filterType:Z,setFilterType:_,filterStatus:W,setFilterStatus:Q,filterExitStatus:G,setFilterExitStatus:Ee,isAddModalOpen:re,setIsAddModalOpen:ve,editingEquipment:M,setEditingEquipment:z,isSmartUpdating:ke,isSmartUpdateConfirmOpen:ce,setIsSmartUpdateConfirmOpen:Se,bulkProgress:Ne,sortField:pe,setSortField:je,sortDirection:fe,setSortDirection:P,qrCodeItem:me,setQrCodeItem:ge,isQRModalOpen:rt,setIsQRModalOpen:Ie,isQRScannerOpen:v,setIsQRScannerOpen:B,selectedIds:V,setSelectedIds:b,fileInputRef:c,isImporting:Qe,isHistoryModalOpen:it,setIsHistoryModalOpen:ot,selectedEquipHistory:Ze,currentEquipName:xt,isAnalyzing:nt,isBulkUpdating:ft,suggestedUpdate:le,setSuggestedUpdate:lt,isReviewModalOpen:kt,setIsReviewModalOpen:ct,isBulkConfirmOpen:dt,setIsBulkConfirmOpen:We,selectedEquipment:Be,newEquipment:ae,setNewEquipment:St,handleAddEquipment:Wt,handleDeleteEquipment:Xt,handleImportXLS:he,handleDownloadGeneralInventoryTemplate:tr,handleExportGeneralInventoryXLS:qe,handleUpdateStatus:zt,handleInlineUpdate:rr,handleQuickAddRow:ht,handleDuplicateEquipment:X,fetchHistory:sr,handleExportXLS:Oe,handlePrintList:we,handlePrintInventoryCards:Ct,isStickerModalOpen:$,setIsStickerModalOpen:Re,stickerModalItem:k,setStickerModalItem:ye,handleExportPDF:$t,handleExportWord:_e,handleSmartUpdate:Ut,handlePrint:ar,handleSort:Qt,handleToggleSelect:Pt,handleSelectAll:Bt,handleBulkDelete:Ft,handleBulkStatusUpdate:n,handleRequestSmartUpdate:a,handleApproveUpdate:J,handleBulkSmartUpdate:w,filteredEquipment:R,rowVirtualizer:Ue,parentRef:C,totalPieces:p,totalAvailable:nr,totalBroken:Pr,totalTypes:Br,totalEstimatedValue:Fr}}function ua({isNested:l=!1}){var Qt,Pt,Bt,Ft;const{t:i,i18n:g}=es(),{schoolName:T,directorate:E,commune:u,equipment:j,loading:L,searchTerm:y,setSearchTerm:m,filterType:f,setFilterType:Ae,filterStatus:x,setFilterStatus:H,filterExitStatus:Te,setFilterExitStatus:Ye,isAddModalOpen:$,setIsAddModalOpen:Re,editingEquipment:k,setEditingEquipment:ye,bulkProgress:te,sortField:q,setSortField:Z,sortDirection:_,setSortDirection:W,qrCodeItem:Q,setQrCodeItem:G,isQRModalOpen:Ee,setIsQRModalOpen:re,isQRScannerOpen:ve,setIsQRScannerOpen:M,selectedIds:z,setSelectedIds:ke,fileInputRef:U,isImporting:ce,isHistoryModalOpen:Se,setIsHistoryModalOpen:Ne,selectedEquipHistory:ue,currentEquipName:pe,isBulkUpdating:je,suggestedUpdate:fe,setSuggestedUpdate:P,isReviewModalOpen:me,setIsReviewModalOpen:ge,isBulkConfirmOpen:rt,setIsBulkConfirmOpen:Ie,newEquipment:v,setNewEquipment:B,handleAddEquipment:V,handleDeleteEquipment:b,handleImportXLS:C,handleDownloadGeneralInventoryTemplate:xe,handleExportGeneralInventoryXLS:c,handleInlineUpdate:Qe,handleQuickAddRow:Pe,handleDuplicateEquipment:it,fetchHistory:ot,handlePrintList:Ze,handlePrintInventoryCards:st,isStickerModalOpen:xt,setIsStickerModalOpen:at,stickerModalItem:nt,handleExportPDF:bt,handleExportWord:ft,handlePrint:gt,handleSort:le,handleToggleSelect:lt,handleSelectAll:kt,handleBulkDelete:ct,handleBulkStatusUpdate:dt,handleApproveUpdate:We,handleBulkSmartUpdate:Be,filteredEquipment:se,rowVirtualizer:ae,parentRef:St,totalPieces:ut,totalAvailable:Lt,totalBroken:Wt,totalTypes:Xt,totalEstimatedValue:Mt}=Gs(l),{academicYear:Fe,jobTitle:It,educationLevel:Jt}=_r(),{userProfile:ze}=ns(),{openPrintPreview:er}=Lr(),[he,tr]=d.useState(!0),[qe,zt]=d.useState({}),[rr,ht]=d.useState(!1),[X,sr]=d.useState(!0),[Oe,we]=d.useState(null),Ct=d.useRef(null);d.useEffect(()=>{if(!Oe)return;const n=J=>{Ct.current&&!Ct.current.contains(J.target)&&we(null)},a=J=>{J.key==="Escape"&&we(null)};return document.addEventListener("mousedown",n),document.addEventListener("keydown",a),()=>{document.removeEventListener("mousedown",n),document.removeEventListener("keydown",a)}},[Oe]);const $t=()=>{Re(!1),ye(null),B({name:"",type:"glassware",serialNumber:"",status:"functional",totalQuantity:0,availableQuantity:0,brokenQuantity:0,supplier:"",location:"",notes:"",source:"",price:"",registrationDate:"",exitDate:"",foundationalInventory:"",decennialReview:""})},_e=(n,a,J)=>{Qe(n,a,J);const w=`${n}_${String(a)}`;zt(R=>({...R,[w]:!0})),setTimeout(()=>{zt(R=>{const Ue={...R};return delete Ue[w],Ue})},1400)},Ut=n=>{ye(n),B({name:n.name,type:n.type,serialNumber:n.serialNumber,status:n.status,totalQuantity:n.totalQuantity,availableQuantity:n.availableQuantity,brokenQuantity:n.brokenQuantity,supplier:n.source||n.supplier||"",location:n.location||"",notes:n.notes||"",source:n.source||n.supplier||"",price:n.price||"",registrationDate:n.registrationDate||n.foundationalInventory||"",exitDate:n.exitDate||"",foundationalInventory:n.foundationalInventory||"",decennialReview:n.decennialReview||""}),Re(!0)},ar=Or(It,ze==null?void 0:ze.grade);return e.jsxs("div",{className:O("space-y-6 max-w-7xl mx-auto pb-24 font-sans",!l&&"px-4 sm:px-6"),dir:g.language==="ar"?"rtl":"ltr",children:[!l&&e.jsx(ts,{children:e.jsx("title",{children:"سجل الوسائل التعليمية — نظام تسيير المخابر"})}),e.jsx("input",{type:"file",ref:U,onChange:C,className:"hidden",accept:".xls,.xlsx"}),e.jsxs("div",{className:"hidden print:block mb-8 border-b-2 border-black pb-6",children:[e.jsxs("div",{className:"flex justify-between items-start mb-4",children:[e.jsxs("div",{className:"text-right text-sm font-bold",children:[e.jsxs("p",{children:["مديرية التربية لولاية: ",E||"أم البواقي"]}),e.jsx("p",{children:_t(T,u)||"المؤسسة التربوية"})]}),e.jsxs("div",{className:"text-center",children:[e.jsx("p",{className:"font-black text-base",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"font-bold text-sm",children:"وزارة التربية الوطنية"})]}),e.jsx("div",{className:"text-left text-sm font-bold",children:e.jsxs("p",{children:["السنة الدراسية: ",e.jsx("span",{dir:"ltr",children:Fe||"2026/2027"})]})})]}),e.jsx("h2",{className:"text-center text-2xl font-black underline mt-6",children:i("equipment.title","سجل الوسائل التعليمية")})]}),!l&&e.jsxs("header",{className:"bg-surface-container-lowest rounded-2xl border border-outline/15 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5",children:[e.jsxs("div",{className:"space-y-1 min-w-0",children:[e.jsx("p",{className:"text-xs font-bold text-primary/75",children:i("equipment.badge","الجرد والمخزون · مخبر الوسائل التعليمية")}),e.jsx("h1",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:i("equipment.title","سجل الوسائل التعليمية")}),e.jsx("p",{className:"text-xs sm:text-sm font-medium text-on-surface/65 max-w-2xl",children:i("equipment.subtitle","إدارة وتتبع الوسائل التعليمية والأجهزة التقنية والزجاجيات وفق سجل الجرد العام")})]}),e.jsxs("div",{ref:Ct,className:"flex flex-wrap items-center gap-2.5 shrink-0",children:[e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-haspopup":"menu","aria-expanded":Oe==="print",onClick:()=>we(n=>n==="print"?null:"print"),className:O("inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",Oe==="print"?"bg-primary/10 border-primary/40 text-primary":"bg-surface border-outline/20 text-primary hover:bg-surface-container-low"),children:[e.jsx(Ot,{size:16}),e.jsx("span",{children:"الطباعة والمعاينة"}),e.jsx(jr,{size:14,className:O("transition-transform duration-150",Oe==="print"&&"rotate-180")})]}),Oe==="print"&&e.jsxs("div",{role:"menu","aria-label":"خيارات الطباعة والمعاينة",className:"absolute end-0 mt-2 w-64 rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40",children:[e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{we(null),ht(!0)},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(dr,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:"معاينة السجل الرسمي (8 أعمدة)"})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{we(null),Ze()},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Ot,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:i("equipment.btn_print_list","طباعة القائمة")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{we(null),st()},className:"w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(Yt,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:i("equipment.btn_print_cards","طباعة بطاقات / ملصقات الجرد")})]})]})]}),e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-haspopup":"menu","aria-expanded":Oe==="export",onClick:()=>we(n=>n==="export"?null:"export"),className:O("inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",Oe==="export"?"bg-primary/10 border-primary/40 text-primary":"bg-surface border-outline/20 text-primary hover:bg-surface-container-low"),children:[e.jsx(ur,{size:16}),e.jsx("span",{children:"تصدير واستيراد"}),e.jsx(jr,{size:14,className:O("transition-transform duration-150",Oe==="export"&&"rotate-180")})]}),Oe==="export"&&e.jsxs("div",{role:"menu","aria-label":"خيارات التصدير والاستيراد",className:"absolute end-0 mt-2 w-68 rounded-xl bg-surface border border-outline/15 shadow-xl p-1.5 z-40",children:[e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/50",children:"تصدير السجل"}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{we(null),c()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors text-start cursor-pointer",children:[e.jsx(ur,{size:15,className:"text-emerald-600 shrink-0"}),e.jsx("span",{children:"تصدير سجل الجرد العام (Excel)"})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{we(null),bt()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(dr,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:i("common.export_pdf","تصدير PDF")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{we(null),ft()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300 transition-colors text-start cursor-pointer",children:[e.jsx(ps,{size:15,className:"text-sky-600 shrink-0"}),e.jsx("span",{children:i("common.export_word","تصدير Word")})]}),e.jsx("div",{className:"my-1.5 border-t border-outline/10"}),e.jsx("p",{className:"px-3 py-1.5 text-[11px] font-bold text-on-surface/50",children:"الاستيراد والقوالب"}),e.jsxs("button",{type:"button",role:"menuitem",disabled:ce,onClick:()=>{var n;we(null),(n=U.current)==null||n.click()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start disabled:opacity-50 cursor-pointer",children:[e.jsx(ms,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:ce?"جاري الاستيراد...":i("common.import_xls","استيراد سجل الجرد (Excel)")})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{we(null),xe()},className:"w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold text-on-surface hover:bg-primary/10 hover:text-primary transition-colors text-start cursor-pointer",children:[e.jsx(wr,{size:15,className:"text-primary shrink-0"}),e.jsx("span",{children:"تحميل نموذج Excel الفارغ (8 أعمدة)"})]})]})]}),e.jsxs("div",{className:"inline-flex items-center rounded-xl border border-outline/20 bg-surface p-0.5",children:[e.jsxs("button",{type:"button",onClick:()=>M(!0),className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer",children:[e.jsx(Er,{size:15}),e.jsx("span",{children:i("common.scan_qr","مسح QR")})]}),e.jsx("span",{className:"h-4 w-px bg-outline/15","aria-hidden":"true"}),e.jsxs("button",{type:"button",onClick:()=>Ie(!0),disabled:je,className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold text-primary hover:bg-surface-container-low transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer",children:[je?e.jsx(kr,{size:15,className:"animate-spin"}):e.jsx(pr,{size:15}),e.jsx("span",{children:i("equipment.btn_smart_update","تحديث ذكي للكل")})]})]}),e.jsxs("button",{type:"button",onClick:()=>Re(!0),className:"inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer",children:[e.jsx(Kt,{size:16}),e.jsx("span",{children:i("equipment.btn_add","إضافة وسيلة")})]})]})]}),!l&&e.jsxs("section",{"aria-label":"إحصائيات سجل الوسائل التعليمية",className:"grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3",children:[e.jsxs("button",{type:"button",onClick:()=>H("all"),className:O("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",x==="all"?"border-primary/35":"border-outline/15 hover:border-primary/30"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_types","أصناف الوسائل")}),e.jsx(Mr,{size:15,className:"text-primary"})]}),e.jsx("p",{className:"text-2xl font-black text-primary font-mono tabular-nums mt-2",children:Xt})]}),e.jsxs("button",{type:"button",onClick:()=>H("all"),className:"p-4 rounded-2xl border border-outline/15 hover:border-primary/30 bg-surface-container-lowest text-start transition-colors cursor-pointer",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_total_pieces","إجمالي الكميات")}),e.jsx(Sr,{size:15,className:"text-primary"})]}),e.jsx("p",{className:"text-2xl font-black text-primary font-mono tabular-nums mt-2",children:ut})]}),e.jsxs("div",{className:"p-4 rounded-2xl border border-outline/15 bg-surface-container-lowest",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:"القيمة التقديرية"}),e.jsx(xs,{size:15,className:"text-emerald-600 dark:text-emerald-400"})]}),e.jsx("p",{className:"text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2 truncate",children:Mt>0?`${Mt.toLocaleString("fr-DZ")} دج`:"قيد التسعير"})]}),e.jsxs("button",{type:"button",onClick:()=>H(x==="functional"?"all":"functional"),className:O("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",x==="functional"?"border-emerald-500/45 bg-emerald-500/[0.04]":"border-outline/15 hover:border-emerald-500/35"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_functional","سليمة / جاهزة")}),e.jsx(Ir,{size:15,className:"text-emerald-600 dark:text-emerald-400"})]}),e.jsx("p",{className:"text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums mt-2",children:Lt})]}),e.jsxs("button",{type:"button",onClick:()=>H(x==="broken"?"all":"broken"),className:O("p-4 rounded-2xl border bg-surface-container-lowest text-start transition-colors cursor-pointer",x==="broken"?"border-error/45 bg-error/[0.04]":"border-outline/15 hover:border-error/35"),children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 text-xs font-bold text-on-surface/60",children:[e.jsx("span",{children:i("equipment.stat_broken","صيانة / مشطوبة")}),e.jsx(Cr,{size:15,className:"text-error"})]}),e.jsx("p",{className:"text-2xl font-black text-error font-mono tabular-nums mt-2",children:Wt})]})]}),e.jsxs("div",{className:"bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline/15",children:[e.jsxs("div",{className:"p-4 flex flex-col xl:flex-row justify-between items-stretch xl:items-center gap-3 bg-surface-container-low/50 border-b border-outline/10",children:[e.jsxs("div",{className:"flex flex-1 flex-wrap items-center gap-2.5",children:[e.jsxs("div",{className:"relative min-w-[230px] flex-1 max-w-md group",children:[e.jsx(zr,{className:"absolute start-3.5 top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors",size:16}),e.jsx("input",{type:"text","aria-label":"بحث في سجل الوسائل التعليمية",className:"w-full bg-surface border border-outline/15 rounded-xl ps-10 pe-8 py-2 text-xs font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"بحث بالتسمية، رقم التسجيل، المصدر، القيمة، الملاحظات...",value:y,onChange:n=>m(n.target.value)}),y&&e.jsx("button",{type:"button","aria-label":"مسح البحث",onClick:()=>m(""),className:"absolute end-2.5 top-1/2 -translate-y-1/2 text-on-surface/45 hover:text-primary p-1 cursor-pointer",children:e.jsx(mt,{size:14})})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(bs,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب النوع",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:f,onChange:n=>Ae(n.target.value),children:[e.jsx("option",{value:"all",children:"كل الأنواع"}),e.jsx("option",{value:"glassware",children:"زجاجيات مخبرية"}),e.jsx("option",{value:"tech",children:"أجهزة تقنية"}),e.jsx("option",{value:"smart",children:"محدّث ذكياً"}),e.jsx("option",{value:"other",children:"أخرى"})]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(fs,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الحالة",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:x,onChange:n=>H(n.target.value),children:[e.jsx("option",{value:"all",children:"كل الحالات"}),Tr.map(n=>e.jsx("option",{value:n.value,children:n.label},n.value))]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-outline/15",children:[e.jsx(gs,{size:14,className:"text-primary/55 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب وضعية التواجد",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:Te,onChange:n=>Ye(n.target.value),children:[e.jsx("option",{value:"all",children:"الكل (الحالية + المشطوبة)"}),e.jsx("option",{value:"active",children:"المتواجدة حالياً فقط"}),e.jsx("option",{value:"exited",children:"المشطوبة / الخارجة"})]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface px-2.5 py-1.5 rounded-xl border border-primary/20",children:[e.jsx(Ve,{size:14,className:"text-primary shrink-0"}),e.jsxs("select",{"aria-label":"ترتيب الجدول",className:"bg-transparent border-none text-xs font-bold text-primary focus:ring-0 cursor-pointer py-0.5 outline-none",value:`${q}_${_}`,onChange:n=>{const a=n.target.value,[J,w]=a.split("_");Z(J),W(w)},children:[e.jsx("option",{value:"serialNumber_asc",children:"رقم التسجيل (1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"رقم التسجيل (99 ← 1)"}),e.jsx("option",{value:"price_desc",children:"القيمة (الأعلى أولاً)"}),e.jsx("option",{value:"price_asc",children:"القيمة (الأدنى أولاً)"}),e.jsx("option",{value:"name_asc",children:"التسمية (أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"التسمية (ي ← أ)"}),e.jsx("option",{value:"registrationDate_desc",children:"تاريخ التكفل (الأحدث)"}),e.jsx("option",{value:"registrationDate_asc",children:"تاريخ التكفل (الأقدم)"}),e.jsx("option",{value:"totalQuantity_desc",children:"الكمية (الأكبر أولاً)"}),e.jsx("option",{value:"totalQuantity_asc",children:"الكمية (الأقل أولاً)"}),e.jsx("option",{value:"exitDate_desc",children:"تاريخ الخروج (الأحدث)"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2 justify-end shrink-0",children:[e.jsxs("button",{type:"button",onClick:Pe,className:"inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-on-primary text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer",title:"إضافة سطر جديد فارغ مباشرة في الجدول",children:[e.jsx(Kt,{size:14}),e.jsx("span",{children:"سطر سريع"})]}),e.jsxs("button",{type:"button","aria-pressed":he,onClick:()=>tr(!he),className:O("inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer",he?"bg-amber-500/12 border-amber-500/35 text-amber-800 dark:text-amber-300":"bg-surface border-outline/15 text-on-surface/65 hover:text-primary"),title:"تفعيل أو تعطيل التعديل المباشر داخل خلايا الجدول",children:[e.jsx(mr,{size:14}),e.jsx("span",{children:he?"تعديل مباشر: مفعل":"تعديل مباشر: معطل"})]}),e.jsxs("button",{type:"button","aria-pressed":X,onClick:()=>sr(!X),className:O("inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer",X?"bg-primary/10 border-primary/25 text-primary":"bg-surface border-outline/15 text-on-surface/65 hover:text-primary"),children:[e.jsx(hs,{size:14}),e.jsx("span",{children:X?"ملائم للشاشة":"عرض موسّع"})]})]})]}),e.jsx("div",{className:O("overflow-y-auto max-h-[700px] custom-scrollbar",X?"overflow-x-hidden w-full":"overflow-x-auto"),ref:St,children:e.jsxs("table",{className:O("w-full text-right border-collapse",X?"table-fixed text-xs":"min-w-[1250px] text-xs"),children:[e.jsx("thead",{className:"sticky top-0 z-20",children:e.jsxs("tr",{className:"bg-surface-container-low text-on-surface/70 text-[11px] font-black border-b border-outline/15",children:[e.jsx("th",{className:O("py-3 text-center",X?"w-9":"w-10"),children:e.jsx("button",{type:"button",role:"checkbox","aria-checked":z.length===se.length&&se.length>0,"aria-label":"تحديد كل الصفوف",onClick:kt,className:O("w-4 h-4 rounded border-2 cursor-pointer flex items-center justify-center transition-colors mx-auto",z.length===se.length&&se.length>0?"bg-primary border-primary text-on-primary":"border-outline/35 hover:border-primary/60"),children:z.length===se.length&&se.length>0&&e.jsx(Le,{size:10,strokeWidth:3})})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-20":"w-24",q==="serialNumber"&&"text-primary"),onClick:()=>le("serialNumber"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"رقم التسجيل"}),q==="serialNumber"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-24":"w-28",q==="registrationDate"&&"text-primary"),onClick:()=>le("registrationDate"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"تاريخ التكفل"}),q==="registrationDate"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-2 text-start",X?"w-[21%]":"w-64",q==="name"&&"text-primary"),onClick:()=>le("name"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("span",{children:"تعيين الشيء"}),q==="name"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-14":"w-16",q==="totalQuantity"&&"text-primary"),onClick:()=>le("totalQuantity"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"الكمية"}),q==="totalQuantity"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-[10%]":"w-28",(q==="source"||q==="supplier")&&"text-primary"),onClick:()=>le("source"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"مصدره"}),q==="source"||q==="supplier"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-20":"w-24",q==="price"&&"text-primary"),onClick:()=>le("price"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"قیمته"}),q==="price"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-[10%]":"w-28",q==="location"&&"text-primary"),onClick:()=>le("location"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"التعيين"}),q==="location"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-28":"w-32",q==="status"&&"text-primary"),onClick:()=>le("status"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"الحالة"}),q==="status"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center cursor-pointer hover:text-primary transition-colors whitespace-nowrap px-1",X?"w-20":"w-24",q==="exitDate"&&"text-primary"),onClick:()=>le("exitDate"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("span",{children:"خروجه"}),q==="exitDate"?_==="asc"?e.jsx(et,{size:13,className:"text-primary"}):e.jsx(tt,{size:13,className:"text-primary"}):e.jsx(Ve,{size:12,className:"opacity-30"})]})}),e.jsx("th",{className:O("py-3 text-center whitespace-nowrap px-1",X?"w-[10%]":"w-32"),children:"ملاحظات"}),e.jsx("th",{className:O("py-3 text-center whitespace-nowrap px-1",X?"w-28":"w-32"),children:"إجراءات"})]})}),e.jsx("tbody",{className:"divide-y divide-outline/10 relative w-full",children:L?e.jsx("tr",{children:e.jsx("td",{colSpan:12,className:"px-6 py-16 text-center",children:e.jsxs("div",{className:"flex flex-col items-center gap-3",children:[e.jsx("div",{className:"w-8 h-8 border-2 border-primary/15 border-t-primary rounded-full animate-spin"}),e.jsx("p",{className:"text-on-surface/55 font-bold text-xs",children:i("common.loading","جاري تحميل البيانات...")})]})})}):se.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:12,className:"px-6 py-16 text-center",children:e.jsxs("div",{className:"flex flex-col items-center gap-3",children:[e.jsx(Sr,{size:44,className:"text-on-surface/25"}),e.jsx("p",{className:"text-sm font-black text-on-surface/70",children:i("common.empty","لا توجد وسائل تعليمية مطابقة للبحث")}),e.jsxs("button",{type:"button",onClick:Pe,className:"mt-1 bg-primary text-on-primary text-xs px-4 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 cursor-pointer",children:[e.jsx(Kt,{size:14}),e.jsx("span",{children:"إضافة أول وسيلة الآن"})]})]})})}):e.jsxs(e.Fragment,{children:[ae.getVirtualItems().length>0&&ae.getVirtualItems()[0].start>0&&e.jsx("tr",{children:e.jsx("td",{style:{height:`${ae.getVirtualItems()[0].start}px`},colSpan:12})}),ae.getVirtualItems().map(n=>{const a=se[n.index],J=z.includes(a.id),w=a.smartNameAr||a.name,R=a.registrationDate||a.foundationalInventory||"",Ue=a.source||a.supplier||"";return e.jsxs("tr",{ref:ae.measureElement,"data-index":n.index,className:O("hover:bg-primary/[0.03] transition-colors group text-xs",J&&"bg-primary/[0.05]"),children:[e.jsx("td",{className:"py-2 px-1 text-center",children:e.jsx("button",{type:"button",role:"checkbox","aria-checked":J,"aria-label":`تحديد ${w}`,onClick:p=>{p.stopPropagation(),lt(a.id)},className:O("w-4 h-4 rounded border cursor-pointer flex items-center justify-center transition-colors mx-auto",J?"bg-primary border-primary text-on-primary":"border-outline/35 group-hover:border-primary/60"),children:J&&e.jsx(Le,{size:10,strokeWidth:3})})}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"رقم التسجيل",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary/85 text-xs transition-colors",defaultValue:a.serialNumber||"",placeholder:"---",onBlur:p=>_e(a.id,"serialNumber",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_serial_${a.serialNumber||""}`):e.jsx("span",{dir:"ltr",className:"font-mono tabular-nums font-bold text-primary/85",children:a.serialNumber||"---"}),qe[`${a.id}_serialNumber`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"تاريخ التكفل",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-primary/80 text-[11px] transition-colors",defaultValue:R,placeholder:"DD/MM/YYYY",onBlur:p=>_e(a.id,"registrationDate",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_reg_${R}`):e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums font-semibold text-primary/80",children:R||"---"}),qe[`${a.id}_registrationDate`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-2 text-start relative",children:[he?e.jsxs("div",{className:"flex items-center gap-1.5 w-full",children:[e.jsx("span",{className:"text-primary/50 shrink-0",title:a.type==="tech"?"جهاز تقني":"زجاجيات / وسيلة",children:a.type==="tech"?e.jsx($r,{size:14}):e.jsx(xr,{size:14})}),e.jsx("input",{type:"text","aria-label":"تعيين الشيء",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1.5 py-1 font-bold text-primary text-xs transition-colors truncate focus:truncate-none",defaultValue:w,placeholder:"اسم الوسيلة...",onBlur:p=>_e(a.id,"name",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_name_${w}`)]}):e.jsxs("div",{className:"flex items-center gap-1.5 truncate",children:[e.jsx("span",{className:"text-primary/50 shrink-0",children:a.type==="tech"?e.jsx($r,{size:14}):e.jsx(xr,{size:14})}),e.jsx("span",{className:"font-bold text-primary truncate",title:w,children:w})]}),qe[`${a.id}_name`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"number",min:"0","aria-label":"الكمية",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-primary text-xs transition-colors",defaultValue:a.totalQuantity,onBlur:p=>_e(a.id,"totalQuantity",Number(p.target.value)||0),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_qty_${a.totalQuantity}`):e.jsx("span",{className:"font-mono tabular-nums font-bold text-primary text-xs",children:a.totalQuantity}),qe[`${a.id}_totalQuantity`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text","aria-label":"مصدره",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate",defaultValue:Ue,placeholder:"المصدر...",onBlur:p=>_e(a.id,"source",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_src_${Ue}`):e.jsx("span",{className:"font-medium text-on-surface/75 text-[11px] truncate block",title:Ue||"---",children:Ue||"---"}),qe[`${a.id}_source`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"القيمة",className:"w-full bg-emerald-500/5 hover:bg-emerald-500/10 focus:bg-surface border border-emerald-500/15 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded px-1 py-1 text-center font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 text-[11px] transition-colors truncate",defaultValue:a.price||"",placeholder:"القيمة...",onBlur:p=>_e(a.id,"price",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_price_${a.price||""}`):e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300 truncate block",children:a.price||"---"}),qe[`${a.id}_price`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text","aria-label":"التعيين",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-medium text-on-surface/80 text-[11px] transition-colors truncate",defaultValue:a.location||"",placeholder:"الموقع...",onBlur:p=>_e(a.id,"location",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_loc_${a.location||""}`):e.jsx("span",{className:"font-medium text-on-surface/75 text-[11px] truncate block",title:a.location||"---",children:a.location||"---"}),qe[`${a.id}_location`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[e.jsxs("select",{"aria-label":`حالة ${w}`,className:O("w-full rounded-lg px-1 py-1 text-[11px] font-bold border transition-colors cursor-pointer text-center",a.status==="maintenance"?"bg-amber-500/10 border-amber-500/25 text-amber-800 dark:text-amber-300":a.status==="needs_inspection"?"bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300":a.status==="reserved"?"bg-sky-500/10 border-sky-500/30 text-sky-700 dark:text-sky-300":a.status==="in_storage"?"bg-slate-500/10 border-slate-500/25 text-slate-700 dark:text-slate-300":a.status==="missing"?"bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-300":a.status==="written_off"?"bg-zinc-500/10 border-zinc-500/30 text-zinc-700 dark:text-zinc-300":a.status==="broken"?"bg-error/10 border-error/25 text-error":"bg-primary/5 border-primary/15 text-primary"),value:a.status||"functional",onChange:p=>_e(a.id,"status",p.target.value),children:[e.jsx("option",{value:"functional",children:"سليم"}),e.jsx("option",{value:"maintenance",children:"صيانة"}),e.jsx("option",{value:"needs_inspection",children:"يحتاج فحص"}),e.jsx("option",{value:"reserved",children:"محجوز / قيد الاستخدام"}),e.jsx("option",{value:"in_storage",children:"في المخزن"}),e.jsx("option",{value:"broken",children:"تالف / مقترح للإسقاط"}),e.jsx("option",{value:"missing",children:"مفقود"}),e.jsx("option",{value:"written_off",children:"إسقاط"})]}),qe[`${a.id}_status`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1 text-center relative",children:[he?e.jsx("input",{type:"text",dir:"ltr","aria-label":"خروجه",className:O("w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-center font-mono tabular-nums font-semibold text-[11px] transition-colors truncate",a.exitDate&&a.exitDate!=="---"&&a.exitDate!=="-"?"text-error font-bold bg-error/5":"text-on-surface/60"),defaultValue:a.exitDate||"",placeholder:"---",onBlur:p=>_e(a.id,"exitDate",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_exit_${a.exitDate||""}`):e.jsx("span",{dir:"ltr",className:O("text-[11px] font-mono tabular-nums font-semibold block truncate",a.exitDate&&a.exitDate!=="---"&&a.exitDate!=="-"?"text-error font-bold":"text-on-surface/45"),children:a.exitDate||"---"}),qe[`${a.id}_exitDate`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsxs("td",{className:"py-2 px-1.5 text-start relative",children:[he?e.jsx("input",{type:"text","aria-label":"ملاحظات",className:"w-full bg-transparent hover:bg-surface-container-low/70 focus:bg-surface border border-transparent hover:border-outline/20 focus:border-primary focus:ring-1 focus:ring-primary rounded px-1 py-1 text-[11px] text-on-surface/75 transition-colors truncate focus:truncate-none",defaultValue:a.notes||"",placeholder:"ملاحظات...",onBlur:p=>_e(a.id,"notes",p.target.value),onKeyDown:p=>{p.key==="Enter"&&p.currentTarget.blur()}},`${a.id}_notes_${a.notes||""}`):e.jsx("span",{className:"text-[11px] text-on-surface/60 truncate block",title:a.notes||"---",children:a.notes||"---"}),qe[`${a.id}_notes`]&&e.jsx(Le,{size:11,className:"absolute top-1 end-1 text-emerald-600 pointer-events-none"})]}),e.jsx("td",{className:"py-2 px-1 text-center",children:e.jsxs("div",{className:"flex items-center justify-center gap-0.5 opacity-85 group-hover:opacity-100 transition-opacity",children:[e.jsx("button",{type:"button",onClick:()=>Ut(a),"aria-label":`تعديل ${w}`,title:"تعديل تفصيلي",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(mr,{size:13})}),e.jsx("button",{type:"button",onClick:()=>it(a),"aria-label":`نسخ ${w}`,title:"نسخ برقم تسجيل جديد",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(ys,{size:13})}),e.jsx("button",{type:"button",onClick:()=>{G(a),re(!0)},"aria-label":`رمز QR لـ ${w}`,title:"رمز الاستجابة السريعة QR",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Er,{size:13})}),a.type==="glassware"?e.jsx("button",{type:"button",onClick:async()=>{const p=js(a.smartNameAr||a.name,a.name),nr=await ws({schoolName:T,directorate:E,commune:u,academicYear:Fe,jobTitle:It,userGrade:ze==null?void 0:ze.grade,educationLevel:(ze==null?void 0:ze.educationLevel)||Jt});er(Es({items:[{id:a.id,nameAr:a.smartNameAr||a.name,designationFr:p.designationFr,type:p.type,unit:"قطعة",quantity:Number(a.totalQuantity)||1,status:a.status==="broken"||a.status==="written_off"?"مكسورة":a.status==="missing"?"مفقودة":a.status==="maintenance"||a.status==="needs_inspection"?"تحتاج إصلاح":"جيدة",location:a.location||p.defaultLocation,notes:a.notes||p.careAndSafety}],schoolInfo:nr,title:`بطاقة مخزون زجاجية — ${a.smartNameAr||a.name}`}))},"aria-label":`بطاقة مخزون لـ ${w}`,title:"طباعة بطاقة مخزون الزجاجية",className:"p-1.5 text-sky-600 hover:text-sky-700 hover:bg-sky-500/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(xr,{size:13})}):e.jsx("button",{type:"button",onClick:()=>st(a),"aria-label":`ملصق جرد لـ ${w}`,title:"طباعة ملصق الجرد والتعريف",className:"p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-500/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Yt,{size:13})}),e.jsx("button",{type:"button",onClick:()=>gt(a),"aria-label":`طباعة بطاقة ${w}`,title:"طباعة بطاقة تقنية فردية",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Ot,{size:13})}),e.jsx("button",{type:"button",onClick:()=>ot(a.id,w),"aria-label":`سجل صيانة ${w}`,title:"سجل الصيانة والحركات",className:"p-1.5 text-primary/70 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(br,{size:13})}),e.jsx("button",{type:"button",onClick:()=>b(a.id,a.name),"aria-label":`حذف ${w}`,title:"حذف الصنف",className:"p-1.5 text-error/70 hover:text-error hover:bg-error/10 rounded-lg transition-colors cursor-pointer",children:e.jsx(Dr,{size:13})})]})})]},a.id)}),ae.getVirtualItems().length>0&&ae.getTotalSize()-(((Pt=(Qt=ae.getVirtualItems())==null?void 0:Qt.at(-1))==null?void 0:Pt.end)||0)>0&&e.jsx("tr",{children:e.jsx("td",{style:{height:`${ae.getTotalSize()-(((Ft=(Bt=ae.getVirtualItems())==null?void 0:Bt.at(-1))==null?void 0:Ft.end)||0)}px`},colSpan:12})})]})})]})})]}),e.jsx(Ke,{children:z.length>0&&e.jsxs(be.div,{initial:{y:80,opacity:0},animate:{y:0,opacity:1},exit:{y:80,opacity:0},className:"fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-secondary text-white px-5 py-3 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 w-[calc(100vw-2rem)] max-w-2xl border border-white/15",children:[e.jsxs("span",{className:"text-xs font-black font-mono tabular-nums",children:[z.length," صنف محدد"]}),e.jsxs("div",{className:"flex items-center gap-2 flex-wrap",children:[e.jsxs("button",{type:"button",onClick:()=>dt("functional"),className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-100 hover:bg-emerald-600 hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Ir,{size:13}),e.jsx("span",{children:"سليم"})]}),e.jsxs("button",{type:"button",onClick:()=>dt("broken"),className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Cr,{size:13}),e.jsx("span",{children:"تالف"})]}),e.jsxs("select",{"aria-label":"تغيير الحالة الجماعية",className:"px-2.5 py-1.5 rounded-lg bg-white/15 text-white border border-white/20 text-xs font-bold cursor-pointer focus:outline-none",value:"",onChange:n=>{n.target.value&&dt(n.target.value)},children:[e.jsx("option",{value:"",className:"text-zinc-900",children:"تغيير الحالة إلى..."}),Tr.map(n=>e.jsx("option",{value:n.value,className:"text-zinc-900",children:n.label},n.value))]}),e.jsxs("button",{type:"button",onClick:()=>{const n=j.filter(w=>z.includes(w.id)),a=De.json_to_sheet(n.map(w=>({"رقم التسجيل":w.serialNumber||"","تعيين الشيء":w.smartNameAr||w.name,النوع:w.type,الكمية:w.totalQuantity,الحالة:Me(w.status)}))),J=De.book_new();De.book_append_sheet(J,a,"الوسائل_المحددة"),Zt(J,`وسائل_تعليمية_محددة_${Date.now()}.xlsx`)},className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(wr,{size:13}),e.jsx("span",{children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:ct,className:"inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-error/25 text-red-100 hover:bg-error hover:text-white transition-colors font-bold text-xs cursor-pointer",children:[e.jsx(Dr,{size:13}),e.jsx("span",{children:"حذف"})]}),e.jsx("button",{type:"button",onClick:()=>ke([]),"aria-label":"إلغاء التحديد",className:"p-1.5 hover:bg-white/15 rounded-lg transition-colors cursor-pointer",children:e.jsx(mt,{size:16})})]})]})}),e.jsx(Ke,{children:$&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"equip-modal-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:$t,className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden border border-outline/15",children:[e.jsxs("div",{className:"px-6 py-4 flex justify-between items-center bg-surface-container-low border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary rounded-xl text-on-primary",children:k?e.jsx(mr,{size:20}):e.jsx(Kt,{size:20})}),e.jsxs("div",{children:[e.jsx("h2",{id:"equip-modal-title",className:"text-lg font-black text-primary",children:k?i("equipment.modal_edit_title","تعديل بيانات الوسيلة"):i("equipment.modal_add_title","إضافة وسيلة تعليمية جديدة")}),e.jsx("p",{className:"text-on-surface/60 text-xs font-medium",children:k?"تحديث بيانات الوسيلة التعليمية أو الجهاز المخبري":"أدخل بيانات الوسيلة التعليمية الجديدة لإدراجها في سجل الجرد"})]})]}),e.jsx("button",{type:"button","aria-label":"إغلاق النافذة",onClick:$t,className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(mt,{size:20})})]}),e.jsx("div",{className:"max-h-[75vh] overflow-y-auto custom-scrollbar",children:e.jsxs("form",{onSubmit:V,className:"p-6 grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"تعيين الشيء / اسم الوسيلة"}),e.jsx("input",{required:!0,className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"مثال: مجهر ضوئي، بيشر 250مل...",value:v.name,onChange:n=>B({...v,name:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_type","النوع")}),e.jsxs("select",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:v.type,onChange:n=>B({...v,type:n.target.value}),children:[e.jsx("option",{value:"glassware",children:"زجاجيات مخبرية"}),e.jsx("option",{value:"tech",children:"أجهزة تقنية / إلكترونية"}),e.jsx("option",{value:"other",children:"أدوات ووسائل أخرى"})]})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"رقم التسجيل / رقم الجرد"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"رقم القيد في سجل الجرد العام",value:v.serialNumber,onChange:n=>B({...v,serialNumber:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"تاريخ التكفل بالتسجيل"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"DD/MM/YYYY",value:v.registrationDate||v.foundationalInventory||"",onChange:n=>B({...v,registrationDate:n.target.value,foundationalInventory:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"مصدره / الممون"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"ميزانية المؤسسة، وزارة التربية، هبة...",value:v.source||v.supplier||"",onChange:n=>B({...v,source:n.target.value,supplier:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"قیمته (دج)"}),e.jsx("input",{dir:"ltr",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-start",placeholder:"45000.00 دج",value:v.price||"",onChange:n=>B({...v,price:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"التعيين / مكان التواجد"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"مخبر العلوم الطبيعية، مخبر الفيزياء...",value:v.location,onChange:n=>B({...v,location:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_status","الحالة التشغيلية")}),e.jsxs("select",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:v.status||"functional",onChange:n=>B({...v,status:n.target.value}),children:[e.jsx("option",{value:"functional",children:"سليم / نشط"}),e.jsx("option",{value:"maintenance",children:"قيد الصيانة"}),e.jsx("option",{value:"needs_inspection",children:"يحتاج فحص"}),e.jsx("option",{value:"reserved",children:"محجوز / قيد الاستخدام"}),e.jsx("option",{value:"in_storage",children:"في المخزن"}),e.jsx("option",{value:"broken",children:"تالف / مقترح للإسقاط"}),e.jsx("option",{value:"missing",children:"مفقود"}),e.jsx("option",{value:"written_off",children:"إسقاط"})]})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"خروجه (تاريخ أو سند الإسقاط)"}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"اتركه فارغاً إذا كان الصنف نشطاً",value:v.exitDate||"",onChange:n=>B({...v,exitDate:n.target.value})})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_quantity","إجمالي الكمية")}),e.jsx("input",{type:"number",required:!0,min:"0",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:v.totalQuantity,onChange:n=>{const a=Number(n.target.value)||0;B({...v,totalQuantity:a,availableQuantity:Math.max(0,a-(v.brokenQuantity||0))})}})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:"الكمية التالفة"}),e.jsx("input",{type:"number",min:"0",className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-mono font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",value:v.brokenQuantity,onChange:n=>{const a=Number(n.target.value)||0;B({...v,brokenQuantity:a,availableQuantity:Math.max(0,(v.totalQuantity||0)-a)})}})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("inventory_cards.col_decennial","المراجعة العشرية")}),e.jsx("input",{className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all",placeholder:"بيانات المراجعة العشرية",value:v.decennialReview,onChange:n=>B({...v,decennialReview:n.target.value})})]}),e.jsxs("div",{className:"col-span-full space-y-1.5",children:[e.jsx("label",{className:"block text-xs font-bold text-on-surface/75",children:i("equipment.field_notes","ملاحظات")}),e.jsx("textarea",{rows:3,className:"w-full bg-surface-container-low border border-outline/15 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all resize-none",placeholder:"أي ملاحظات إضافية...",value:v.notes,onChange:n=>B({...v,notes:n.target.value})})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center justify-end gap-2.5 pt-2 border-t border-outline/10",children:[e.jsx("button",{type:"button",onClick:$t,className:"px-5 py-2.5 rounded-xl bg-surface-container-low text-on-surface/70 text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"submit",className:"px-6 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:k?i("common.save","حفظ التعديلات"):"تأكيد إضافة الوسيلة"})]})]})})]})]})}),e.jsx(Ke,{children:Se&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"history-modal-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>Ne(!1),className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-2xl rounded-2xl shadow-2xl p-6 max-h-[85vh] overflow-hidden flex flex-col border border-outline/15",children:[e.jsxs("div",{className:"flex justify-between items-center pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary/10 rounded-xl text-primary",children:e.jsx(br,{size:20})}),e.jsxs("div",{children:[e.jsx("h2",{id:"history-modal-title",className:"text-lg font-black text-primary",children:"سجل الصيانة والحركات"}),e.jsx("p",{className:"text-on-surface/60 text-xs font-bold",children:pe})]})]}),e.jsx("button",{type:"button","aria-label":"إغلاق سجل الحركات",onClick:()=>Ne(!1),className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(mt,{size:20})})]}),e.jsx("div",{className:"flex-1 overflow-y-auto pt-4 space-y-3 custom-scrollbar",children:ue.length===0?e.jsxs("div",{className:"flex flex-col items-center gap-3 py-16 text-on-surface/35",children:[e.jsx(br,{size:48}),e.jsx("p",{className:"text-sm font-bold",children:"لا يوجد سجل حركات أو صيانة لهذه الوسيلة"})]}):ue.map(n=>e.jsxs("div",{className:"p-4 rounded-xl bg-surface-container-low/60 border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex justify-between items-center gap-2 text-xs",children:[e.jsx("span",{className:"font-black text-primary",children:Me(n.newStatus)}),e.jsx("span",{dir:"ltr",className:"text-[11px] font-mono tabular-nums text-on-surface/55",children:Rs(n.date)})]}),e.jsx("p",{className:"text-xs text-on-surface/80 font-medium leading-relaxed",children:n.note})]},n.id))})]})]})}),e.jsx(Ke,{children:Ee&&Q&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"qr-modal-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>re(!1),className:"absolute inset-0 bg-black/55 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.95,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.95,y:16},className:"relative bg-surface w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-outline/15 p-6 flex flex-col items-center gap-5",children:[e.jsxs("div",{className:"text-center space-y-1",children:[e.jsx("h2",{id:"qr-modal-title",className:"text-lg font-black text-primary",children:Q.smartNameAr||Q.name}),e.jsx("p",{dir:"ltr",className:"text-xs font-mono tabular-nums text-on-surface/60 font-bold",children:Q.serialNumber||"بدون رقم تسجيل"})]}),e.jsx("div",{className:"bg-white p-4 rounded-2xl border border-outline/15",children:e.jsx(qr,{value:JSON.stringify({id:Q.id,type:"equipment",name:Q.name}),size:184,level:"M"})}),e.jsxs("div",{className:"w-full space-y-2.5",children:[e.jsxs("button",{type:"button",onClick:()=>{st(Q),re(!1)},className:"w-full bg-primary text-on-primary py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors cursor-pointer",children:[e.jsx(Yt,{size:15}),e.jsx("span",{children:"معاينة وطباعة ملصق الجرد"})]}),e.jsx("button",{type:"button",onClick:()=>re(!1),className:"w-full py-2.5 rounded-xl border border-outline/20 text-xs font-bold text-on-surface/75 hover:bg-surface-container-low transition-colors cursor-pointer",children:"إغلاق"})]})]})]})}),e.jsx(Ke,{children:rt&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"bulk-smart-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>Ie(!1),className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},exit:{opacity:0,scale:.96},className:"relative bg-surface w-full max-w-md rounded-2xl border border-outline/15 shadow-2xl p-6 text-center space-y-4",children:[e.jsx("div",{className:"w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto text-primary",children:e.jsx(pr,{size:24})}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("h2",{id:"bulk-smart-title",className:"text-lg font-black text-primary",children:"تحديث ذكي شامل للوسائل التعليمية"}),e.jsx("p",{className:"text-on-surface/70 text-xs font-medium leading-relaxed",children:"سيقوم النظام بتحسين المسميات والأوصاف العلمية لجميع الوسائل المسجلة في القائمة. هل تود المتابعة؟"})]}),e.jsxs("div",{className:"flex gap-2.5 pt-2",children:[e.jsx("button",{type:"button",onClick:()=>Ie(!1),className:"flex-1 bg-surface-container-low text-on-surface/75 py-2.5 rounded-xl text-xs font-bold hover:bg-surface-container transition-colors cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"button",onClick:Be,className:"flex-1 bg-primary text-on-primary py-2.5 rounded-xl text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:"تأكيد التحديث"})]})]})]})}),e.jsx(Ke,{children:me&&fe&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"review-smart-title",className:"fixed inset-0 z-[95] flex items-center justify-center p-4",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},className:"absolute inset-0 bg-black/50 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},exit:{opacity:0,scale:.96},className:"relative bg-surface w-full max-w-lg rounded-2xl border border-outline/15 shadow-2xl p-6 space-y-5",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary/10 rounded-xl text-primary",children:e.jsx(pr,{size:20})}),e.jsx("h2",{id:"review-smart-title",className:"text-lg font-black text-primary",children:"اقتراح تحسين بيانات الوسيلة"})]}),e.jsxs("div",{className:"space-y-3",children:[e.jsxs("div",{className:"p-4 bg-surface-container-low rounded-xl border border-outline/10",children:[e.jsx("p",{className:"text-[11px] font-bold text-primary/65 mb-1",children:"الاسم المقترح"}),e.jsx("p",{className:"text-base font-black text-primary",children:fe.smartNameAr})]}),e.jsxs("div",{className:"p-4 bg-surface-container-low rounded-xl border border-outline/10",children:[e.jsx("p",{className:"text-[11px] font-bold text-primary/65 mb-1",children:"الوصف المقترح"}),e.jsx("p",{className:"text-xs font-medium text-on-surface/80 leading-relaxed",children:fe.smartDescriptionAr})]})]}),e.jsxs("div",{className:"flex gap-2.5",children:[e.jsx("button",{type:"button",onClick:()=>{ge(!1),P(null)},className:"flex-1 bg-surface-container-low text-on-surface/75 py-2.5 rounded-xl text-xs font-bold cursor-pointer",children:"تجاهل"}),e.jsx("button",{type:"button",onClick:We,className:"flex-1 bg-primary text-on-primary py-2.5 rounded-xl text-xs font-black hover:bg-primary/90 cursor-pointer",children:"اعتماد التحديث"})]})]})]})}),e.jsx(Ke,{children:je&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-label":"تقدم التحديث الذكي",className:"fixed inset-0 z-[105] flex items-center justify-center p-4",children:[e.jsx("div",{className:"absolute inset-0 bg-black/45 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},className:"relative bg-surface p-8 rounded-2xl border border-outline/15 shadow-2xl text-center max-w-sm w-full space-y-4",children:[e.jsx(kr,{className:"w-10 h-10 text-primary mx-auto animate-spin"}),e.jsxs("div",{children:[e.jsx("h2",{className:"text-lg font-black text-primary",children:"جاري التحديث الذكي"}),e.jsx("p",{className:"text-on-surface/65 text-xs font-medium mt-1",children:"يرجى عدم إغلاق الصفحة حتى اكتمال المعالجة"})]}),e.jsx("div",{className:"h-2.5 bg-surface-container-low rounded-full overflow-hidden",children:e.jsx("div",{className:"h-full bg-primary transition-all duration-300",style:{width:`${te.total>0?te.current/te.total*100:0}%`}})}),e.jsxs("p",{className:"text-xs font-mono tabular-nums font-bold text-primary",children:[te.current," / ",te.total]})]})]})}),e.jsx(Ke,{children:ve&&e.jsx(is,{onClose:()=>M(!1),onScan:n=>{M(!1);let a=n;try{const w=JSON.parse(n);if(w.id)a=w.id;else if(w.inv){const R=j.find(Ue=>Ue.serialNumber===w.inv);R&&(a=R.id)}}catch{n.startsWith("APP_ID_")&&(a=n.split("_").slice(2,-1).join("_"))}m(a);const J=j.find(w=>w.id===a||w.id===n);J?Ut(J):A("عذراً، لم يتم العثور على الوسيلة بهذه الشيفرة.","warning")}})}),e.jsx(Ke,{children:rr&&e.jsxs("div",{role:"dialog","aria-modal":"true","aria-labelledby":"official-registry-title",className:"fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6",children:[e.jsx(be.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>ht(!1),className:"absolute inset-0 bg-black/55 backdrop-blur-xs"}),e.jsxs(be.div,{initial:{opacity:0,scale:.96,y:16},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:16},className:"relative bg-surface w-full max-w-6xl max-h-[92vh] rounded-2xl shadow-2xl overflow-hidden border border-outline/15 flex flex-col",children:[e.jsxs("div",{className:"px-5 py-4 bg-surface-container-low border-b border-outline/10 flex flex-wrap justify-between items-center gap-3 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"p-2.5 bg-primary text-on-primary rounded-xl",children:e.jsx(dr,{size:18})}),e.jsxs("div",{children:[e.jsx("h2",{id:"official-registry-title",className:"text-base sm:text-lg font-black text-primary",children:"سجل الوسائل التعليمية — الجرد العام الرسمي"}),e.jsx("p",{className:"text-xs text-on-surface/60 font-medium",children:"النموذج الوزاري المعتمد وفق التشريع المدرسي الجزائري (8 أعمدة رسمية)"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs("button",{type:"button",onClick:c,className:"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-colors cursor-pointer",children:[e.jsx(ur,{size:14}),e.jsx("span",{children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:()=>{ht(!1),Ze()},className:"inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary/90 text-xs font-bold transition-colors cursor-pointer",children:[e.jsx(Ot,{size:14}),e.jsx("span",{children:"معاينة وطباعة السجل"})]}),e.jsx("button",{type:"button","aria-label":"إغلاق المعاينة الرسمية",onClick:()=>ht(!1),className:"p-2 hover:bg-surface-container rounded-xl text-on-surface/60 hover:text-primary transition-colors cursor-pointer",children:e.jsx(mt,{size:18})})]})]}),e.jsxs("div",{className:"p-5 sm:p-8 overflow-y-auto flex-1 custom-scrollbar bg-surface",children:[e.jsxs("div",{className:"border-b-2 border-primary pb-5 mb-6",children:[e.jsxs("div",{className:"flex flex-col md:flex-row justify-between items-center md:items-start gap-3 text-xs font-bold text-on-surface",children:[e.jsxs("div",{className:"text-right space-y-1",children:[e.jsx("p",{children:"وزارة التربية الوطنية"}),e.jsxs("p",{children:["مديرية التربية لولاية: ",E||"أم البواقي"]}),e.jsx("p",{children:_t(T,u)||"المؤسسة التربوية"})]}),e.jsxs("div",{className:"text-center space-y-1",children:[e.jsx("p",{className:"font-black text-sm text-primary",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-xs text-on-surface/60",children:"نظام رقمنة سجلات المخابر المدرسية"})]}),e.jsxs("div",{className:"text-left text-xs space-y-1",children:[e.jsxs("p",{children:["التاريخ:"," ",e.jsx("span",{dir:"ltr",className:"font-mono tabular-nums",children:new Date().toLocaleDateString("ar-DZ")})]}),e.jsxs("p",{children:["عدد الأصناف:"," ",e.jsx("span",{className:"font-mono tabular-nums font-black text-primary",children:se.length})]})]})]}),e.jsx("div",{className:"text-center mt-5",children:e.jsx("h3",{className:"text-lg sm:text-xl font-black text-primary underline underline-offset-8",children:"سجل الوسائل التعليمية — الجرد العام للمؤسسة"})})]}),e.jsx("div",{className:"overflow-x-auto rounded-xl border border-outline/25",children:e.jsxs("table",{className:"w-full text-center border-collapse text-xs",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-surface-container-low border-b border-outline/25 font-black text-primary",children:[e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-16",children:"رقم التسجيل"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"تاريخ التكفل بالتسجيل"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-3 text-start w-72",children:"تعيين الشيء"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-36",children:"مصدره"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"قیمته"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-32",children:"التعيين"}),e.jsx("th",{className:"border-e border-outline/20 py-3 px-2 w-24",children:"خروجه"}),e.jsx("th",{className:"py-3 px-3 text-start",children:"ملاحظات"})]})}),e.jsx("tbody",{className:"divide-y divide-outline/15",children:se.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:8,className:"py-12 text-center text-on-surface/50 font-bold",children:"لا توجد بيانات مسجلة حالياً"})}):se.map((n,a)=>e.jsxs("tr",{className:"hover:bg-primary/[0.02]",children:[e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-primary",children:n.serialNumber||(a+1).toString().padStart(2,"0")}),e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums text-[11px] font-semibold",children:n.registrationDate||n.foundationalInventory||"---"}),e.jsxs("td",{className:"border-e border-outline/15 py-2.5 px-3 text-start font-bold text-on-surface",children:[n.smartNameAr||n.name," ",n.totalQuantity>1?`(الكمية: ${n.totalQuantity})`:""]}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px]",children:n.source||n.supplier||"---"}),e.jsx("td",{dir:"ltr",className:"border-e border-outline/15 py-2.5 px-2 font-mono tabular-nums font-bold text-[11px]",children:n.price||"---"}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px]",children:n.location||"مخبر العلوم"}),e.jsx("td",{className:"border-e border-outline/15 py-2.5 px-2 text-[11px] font-bold text-error",children:n.exitDate||"---"}),e.jsx("td",{className:"py-2.5 px-3 text-start text-[11px] text-on-surface/70",children:n.notes||"---"})]},n.id))})]})}),e.jsxs("div",{className:"grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs font-black pt-8 pb-2 text-on-surface",children:[e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsx("p",{className:"mb-10",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]}),e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsxs("p",{className:"mb-10",children:[ar," / الأستاذ المشرف"]}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]}),e.jsxs("div",{className:"border border-outline/25 rounded-xl p-4",children:[e.jsx("p",{className:"mb-10",children:"مدير المؤسسة التربوية"}),e.jsx("p",{className:"text-[11px] text-on-surface/50 font-medium",children:"الختم والتوقيع"})]})]})]})]})]})}),xt&&e.jsx(Ms,{isOpen:xt,onClose:()=>at(!1),equipment:se.filter(n=>n.type!=="glassware"),selectedItem:nt&&nt.type!=="glassware"?nt:null,selectedIds:z,schoolInfo:{schoolName:T,commune:u,directorate:E}})]})}export{ua as default};
