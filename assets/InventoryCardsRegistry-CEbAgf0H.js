const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-CY26zFJG.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-CBRB9mNS.js","./vendor-firebase-V1xyB863.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-Bb8HOPt_.js","./index-BNhUKKMY.css"])))=>i.map(i=>d[i]);
import{w as Ht,k as $e,r as c,j as e,h as Yt,u as Ot}from"./vendor-react-6z4eij2j.js";import{l as Te,A as dt,m as bt,u as Zt,z as ot,k as Gt,R as wt,d as x}from"./index-CY26zFJG.js";import{Q as ht}from"./index-B5V1gsIG.js";import{_ as Jt,u as Oe,w as _t}from"./vendor-pdf-xlsx-CBRB9mNS.js";import{u as Kt}from"./useSqlCollection-DG2ewGoV.js";import{updateEquipment as kt}from"./equipment-cLM0_CPM.js";import{$ as Ue,n as Ke,au as It,bs as zt,a5 as Ye,a_ as xt,as as Dt,aB as Wt,aC as Xt,X as Pt,S as er,P as pt,h as tr,o as rr,aj as Rt,am as sr,an as ar,ao as nr,at as lr,j as mt,aK as or,ag as $t,e as at,a$ as ir,g as cr,y as dr,D as it,bE as br,bI as xr,Y as pr,bJ as mr,aR as hr}from"./vendor-icons-Bb8HOPt_.js";import"./vendor-firebase-V1xyB863.js";import"./index-BjCvklyA.js";import{g as Ct,a as St,b as ct,n as At}from"./equipmentSort-DF3eEqYG.js";import"./vendor-charts-Cu8ARVQL.js";import"./hybridCollection-Bnf4E8m_.js";function Et(s){const{itemCount:u,paperFormat:b,printSides:N,printScope:k,copies:S=1,isBlank:F=!1}=s,R=Math.max(1,Math.min(99,Number(S)||1));if(k==="table"){const $=Math.max(1,Math.ceil(Math.max(1,u)/22));return{itemCount:u,totalCards:u,pagesCount:$,sheetsNeeded:$}}const q=F?1:k==="single"?Math.min(1,Math.max(1,u)):Math.max(0,u),I=q*R,M=N==="both"?2:1;if(b==="A4_DUAL"){const $=Math.ceil(I/2),B=$*M;return{itemCount:q,totalCards:I,pagesCount:B,sheetsNeeded:$}}const L=I*M;return{itemCount:q,totalCards:I,pagesCount:L,sheetsNeeded:I}}function U(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ut(s){return s.trim()?s.includes("مجهر")?"أجهزة بصرية / Optique":s.includes("أنبوب")||s.includes("بيشر")||s.includes("حوجلة")||s.includes("مخبار")?"زجاجيات / Verrerie":s.includes("مولد")||s.includes("ميزان")||s.includes("فولطمتر")||s.includes("أمبيرمتر")?"قياس وكهرباء / Électricité & Mesure":s.includes("مجسم")||s.includes("هيكل")||s.includes("لوحة")?"وسائل إيضاح / Matériel didactique":"وسائل تعليمية / Matériel didactique":""}function ur(s,u,b){return u.qrPayloadMode==="full"?[`${b}:${s.serialNumber}`,`NOM:${s.name}`,`ETAB:${u.schoolName}`,`QTE:${s.totalQuantity}`,s.location?`LOC:${s.location}`:"",s.price?`PU:${s.price}`:"",s.foundationalInventory?`INV:${s.foundationalInventory}`:""].filter(Boolean).join(" | "):`${b}:${s.serialNumber}:${s.name}`}function fr(s,u=26){try{return Ht.renderToStaticMarkup($e.createElement(ht,{value:s,size:u,level:"M",includeMargin:!1}))}catch{return'<div style="font-size: 6pt; font-weight: bold; border: 1px solid #000; padding: 2px;">QR</div>'}}function Ft(s){const{items:u,paperFormat:b,printSides:N,printScope:k,directorate:S,schoolName:F,commune:R,includeOfficialHeader:q=!0,includeQrCode:I=!0,includeSupervisorStamp:M=!0,colorMode:L="color",isEconomical:$=!1,financialTableHeight:B="compact",printFontScale:K="normal"}=s,w=k==="table",l=b==="A5"&&!w,i=b==="A4_DUAL"&&!w,z=L==="grayscale"||$,d=L==="bw",f=s.lineStyle==="solid",_=(l?7:8)*(K==="compact"?.93:K==="large"?1.08:1),H=B==="expanded"?i?25:l?40:54:B==="standard"?i?21:l?31:42:i?17:l?24:31;return`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>بطاقات الجرد الرسمية — ${F}</title>
  <style>
    @page {
      size: ${l?"A5":"A4"} ${w?"landscape":"portrait"};
      margin: ${l?"4mm":w?"8mm":"6mm"};
    }

    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      overflow: visible !important;
    }

    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
      direction: rtl !important;
      font-family: 'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif;
      font-size: ${_.toFixed(2)}pt;
      line-height: 1.25;
      overflow: visible !important;
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
      ${z?"filter: grayscale(100%);":""}
    }

    ::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }

    /* Card Page Container */
    .card-page {
      width: 100%;
      background: #ffffff;
      border: ${l?"1.5px":"2px"} solid #000000;
      padding: ${l?"3.5mm 4.5mm":"5.5mm 6.5mm"};
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: ${l?"200mm":"281mm"};
      min-height: ${l?"200mm":"281mm"};
      max-height: ${l?"201mm":"282mm"};
      margin: 0 auto;
    }

    /* Dual Cards Wrapper (2 cards per A4 page) */
    .dual-page-wrapper {
      width: 100%;
      height: 280mm;
      max-height: 282mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
      margin: 0 auto;
    }

    .dual-card {
      width: 100%;
      background: #ffffff;
      border: 1.5px solid #000000;
      padding: 3mm 4mm;
      box-sizing: border-box;
      height: 135mm;
      max-height: 136mm;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      font-size: 6.8pt;
      line-height: 1.2;
    }

    .dual-cut-line {
      text-align: center;
      font-size: 7.5pt;
      color: #555555;
      border-top: 1px dashed #666666;
      margin: 2mm 0;
      padding-top: 1mm;
      font-weight: bold;
    }

    .card-page:last-child,
    .dual-page-wrapper:last-child,
    .registry-sheet:last-child {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }

    /* Registry Header & Stamp Components */
    .official-header {
      border-bottom: 1.5px solid ${d?"#000000":"#2b3d22"};
      padding-bottom: ${i?"2px":"4px"};
      margin-bottom: 0;
      flex-shrink: 0;
    }

    .header-columns {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 6px;
      font-size: ${i?"5.8pt":l?"6.4pt":"7.4pt"};
      font-weight: 700;
      line-height: 1.25;
    }

    .header-right {
      text-align: right;
      color: #1f2937;
    }

    .header-center {
      text-align: center;
    }

    .header-left {
      text-align: left;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1px;
    }

    .rep-title {
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${i?"7.4pt":l?"8.4pt":"9.6pt"};
      font-weight: 700;
      color: #000000;
    }

    .min-title {
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${i?"6.6pt":l?"7.4pt":"8.4pt"};
      font-weight: 700;
      color: ${d?"#000000":"#2b3d22"};
    }

    .year-title {
      font-size: ${i?"5.4pt":l?"6pt":"6.8pt"};
      color: #4b5563;
      font-weight: 700;
      margin-top: 1px;
    }

    .stamp-box {
      border-left: 1px solid #000000;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .stamp-box:last-child {
      border-left: none;
    }

    /* Full Registry Table Sheet (A4 Landscape) */
    .registry-sheet {
      width: 100%;
      background: #ffffff;
      padding: 0;
      box-sizing: border-box;
      font-size: 7.5pt;
    }

    .registry-table {
      width: 100%;
      border-collapse: collapse;
      border: 2px solid #000000;
      text-align: center;
      font-size: 7.5pt;
      margin-top: 6px;
    }

    .registry-table th {
      background: #f3f4f6 !important;
      border: 1px solid #000000;
      font-weight: 900;
      padding: 4px 2px;
      color: #000000;
    }

    .registry-table td {
      border: 1px solid #000000;
      padding: 3.5px 2px;
    }

    .registry-stamps {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-top: 20px;
      text-align: center;
      font-size: 8pt;
      font-weight: bold;
    }

    /* =====================================================================
       BILINGUAL DIDACTIC INVENTORY CARD (عربي / فرنسي - Arabe / Français)
       ===================================================================== */
    .bd-card {
      display: flex;
      flex-direction: column;
      gap: ${i?"3px":"5px"};
      flex: 1;
      height: 100%;
      min-height: 0;
      color: #111827;
      font-family: 'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif;
    }
    .bd-front-top {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-inst-bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 6px;
      border-bottom: 1.5px solid ${d?"#000000":"#2b3d22"};
      padding-bottom: ${i?"2px":"3px"};
      margin-bottom: ${i?"2px":"4px"};
      font-size: ${i?"5.6pt":l?"6.2pt":"7.2pt"};
      font-weight: 700;
      color: ${d?"#000000":"#1f2937"};
    }
    .bd-inst-side-right {
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bd-inst-side-left {
      text-align: left;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .bd-inst-center {
      text-align: center;
      font-weight: 900;
      white-space: nowrap;
      color: ${d?"#000000":"#2b3d22"};
    }
    .bd-doc-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: 1.5px solid #000000;
      background: ${d?"#ffffff":"#f4f6f2"};
      padding: ${i?"2px 6px":l?"3px 8px":"5px 10px"};
      margin-bottom: ${i?"2px":"4px"};
      flex-shrink: 0;
    }
    .bd-doc-title-ar {
      font-size: ${i?"8pt":l?"9.5pt":"11pt"};
      font-weight: 900;
      color: #000000;
    }
    .bd-doc-title-fr {
      font-size: ${i?"6.5pt":l?"7.5pt":"8.5pt"};
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #1f2937;
      direction: ltr;
    }
    .bd-top-lines {
      border: 1.5px solid #000000;
      padding: ${i?"4px 6px":l?"6px 8px":"9px 10px"};
      margin-bottom: ${i?"3px":"5px"};
      background: #ffffff;
      font-size: ${i?"6.2pt":l?"7.2pt":"8.2pt"};
      font-weight: 700;
      display: flex;
      flex-direction: column;
      gap: ${i?"3px":l?"6px":"8px"};
    }
    .bd-top-line {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 6px;
    }
    .bd-top-label {
      white-space: nowrap;
      font-weight: 800;
    }
    .bd-top-fill {
      flex: 1;
      border-bottom: 1.2px ${f?"solid":"dotted"} #374151;
      min-height: ${i?"12px":l?"16px":"20px"};
      padding: 0 6px;
      font-weight: 900;
      font-family: 'JetBrains Mono', monospace;
      text-align: center;
    }
    .bd-id-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1.05fr;
      border: 1.5px solid #000000;
      margin-bottom: ${i?"3px":"5px"};
      text-align: center;
    }
    .bd-id-cell {
      border-left: 1px solid #000000;
      display: flex;
      flex-direction: column;
    }
    .bd-id-cell:last-child {
      border-left: none;
    }
    .bd-id-hdr {
      background: ${d?"#f3f4f6":"#eef1ec"};
      border-bottom: 1px solid #000000;
      padding: ${i?"2px 3px":"3px 4px"};
      font-size: ${i?"5.8pt":l?"6.4pt":"7.4pt"};
      font-weight: 800;
      line-height: 1.2;
    }
    .bd-id-hdr .fr {
      display: block;
      font-size: ${i?"5.2pt":l?"5.8pt":"6.6pt"};
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-id-val {
      min-height: ${i?"26px":l?"46px":"68px"};
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3px 4px;
      font-weight: 900;
      font-size: ${i?"6.5pt":l?"7.5pt":"8.5pt"};
    }
    .bd-id-val.sn {
      font-family: 'JetBrains Mono', monospace;
      font-size: ${i?"7.5pt":l?"9pt":"10.5pt"};
      letter-spacing: 0.5px;
    }
    .bd-block {
      border: 1.5px solid #000000;
      margin-bottom: ${i?"3px":"5px"};
      background: #ffffff;
    }
    .bd-block-hdr {
      background: ${d?"#f3f4f6":"#eef1ec"};
      border-bottom: 1px solid #000000;
      padding: ${i?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${i?"6pt":l?"6.8pt":"7.8pt"};
      font-weight: 900;
    }
    .bd-block-hdr .fr-hint {
      font-size: ${i?"5.2pt":l?"6pt":"6.8pt"};
      font-weight: 700;
      color: #374151;
    }
    .bd-block-body {
      padding: ${i?"4px 6px":l?"6px 8px":"8px 10px"};
      min-height: ${i?"28px":l?"50px":"80px"};
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: ${i?"3px":l?"5px":"7px"};
    }
    .bd-block-body.bd-char-body {
      min-height: ${i?"34px":l?"62px":"102px"};
    }
    .bd-block-body.bd-split-body {
      min-height: ${i?"28px":l?"50px":"78px"};
    }
    .bd-designation-val {
      font-size: ${i?"8pt":l?"9.5pt":"11pt"};
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.35;
    }
    .bd-char-val {
      font-size: ${i?"6.5pt":l?"7.4pt":"8.4pt"};
      font-weight: 600;
      line-height: 1.4;
    }
    .bd-dotted-line {
      border-bottom: 1px ${f?"solid":"dotted"} #4b5563;
      height: ${i?"10px":l?"13px":"16px"};
      width: 100%;
    }
    .bd-block-desig {
      flex: 0.9;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-block-char {
      flex: 1.3;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-block-desig > .bd-block-body,
    .bd-block-char > .bd-block-body {
      flex: 1;
    }
    .bd-split-row {
      display: grid;
      grid-template-columns: 32% 68%;
      border: 1.5px solid #000000;
      margin-bottom: 0;
      flex: 0.95;
      min-height: 0;
    }
    .bd-split-cell {
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .bd-split-cell > .bd-block-body {
      flex: 1;
    }
    .bd-split-cell:first-child {
      border-left: 1px solid #000000;
    }
    .bd-finance-wrap {
      flex: 0 0 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
    .bd-verso-stack {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: ${i?"3px":"5px"};
    }
    .bd-tbl {
      width: 100%;
      border-collapse: collapse;
      border: 1.5px solid #000000;
      text-align: center;
      table-layout: fixed;
      font-size: ${i?"5.8pt":l?"6.4pt":"7.4pt"};
    }
    .bd-tbl-fill {
      flex: 1;
      height: 100%;
    }
    .bd-finance-wrap .bd-tbl-fill {
      flex: 0 0 auto;
      height: auto;
    }
    .bd-tbl th {
      background: ${d?"#f3f4f6":"#eef1ec"} !important;
      border: 1px solid #000000;
      padding: ${i?"2px 2px":"3px 3px"};
      font-weight: 800;
      color: #000000;
      line-height: 1.2;
      vertical-align: middle;
    }
    .bd-tbl-fill thead tr {
      height: ${i?"16px":l?"22px":"26px"};
    }
    .bd-tbl th .fr {
      display: block;
      font-size: ${i?"5pt":l?"5.6pt":"6.4pt"};
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-tbl td {
      border: 1px solid #000000;
      padding: ${i?"1.5px 2px":"2px 3px"};
      height: ${i?"14px":l?"19px":"24px"};
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    .bd-tbl-fill tbody td {
      height: auto;
      vertical-align: middle;
    }
    .bd-finance-wrap .bd-tbl-fill tbody tr {
      height: ${H}px;
    }
    .bd-finance-wrap .bd-tbl-fill tbody td {
      height: ${H}px;
      line-height: 1.2;
      padding: ${i?"1px 2px":"1.5px 3px"};
    }
    .card-print-footer {
      font-size: ${i?"5pt":"6pt"};
      color: #4b5563;
      border-top: 1px dotted #9ca3af;
      margin-top: 3px;
      padding-top: 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    }
    .bd-verso-sec {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      margin-bottom: 0;
    }
    .bd-verso-sec.bd-verso-sec-primary {
      flex: 1.15;
    }
    .bd-verso-hdr {
      background: ${d?"#f3f4f6":"#2b3d22"};
      color: ${d?"#000000":"#ffffff"};
      border: 1.5px solid #000000;
      border-bottom: none;
      padding: ${i?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${i?"6.2pt":l?"7pt":"8pt"};
      font-weight: 900;
      flex-shrink: 0;
    }
    .bd-verso-hdr .fr {
      font-size: ${i?"5.6pt":l?"6.4pt":"7.4pt"};
      font-weight: 700;
      direction: ltr;
    }
    .bd-footer-note {
      font-size: ${i?"5.4pt":"6.3pt"};
      color: #374151;
      text-align: center;
      border-top: 1px solid #000000;
      padding-top: 2px;
      margin-top: 0;
      flex-shrink: 0;
    }
  </style>
</head>
<body class="${l?"format-a5":i?"format-dual":"format-a4"}">
  ${w?gr(u,s):yr(u,s)}
</body>
</html>`}function gr(s,u){const{directorate:b,schoolName:N,commune:k}=u,S=u.academicYear||(typeof window<"u"?localStorage.getItem("algeria_lab_academic_year"):null)||"2025 / 2026",F=new Date().toLocaleDateString("ar-DZ");return`
    <div class="registry-sheet">
      <div class="official-header">
        <div class="header-columns">
          <div class="header-right">
            ${U(b)}<br>
            ${U(Te(N,k))}<br>
            مخبر الوسائل التعليمية والعلوم
          </div>
          <div class="header-center">
            <div class="rep-title">الجمهورية الجزائرية الديمقراطية الشعبية</div>
            <div class="min-title">وزارة التربية الوطنية</div>
            <div class="year-title">السنة الدراسية: ${S}</div>
          </div>
          <div class="header-left">
            سجل بطاقات الجرد العام<br>
            تاريخ الطباعة: ${F}<br>
            مجموع التجهيزات: ${s.length}
          </div>
        </div>
      </div>

      <div class="title-banner" style="margin: 8px 0 10px 0;">
        <div class="title-pill">
          <h1>ســجــل بـطــاقـــات الجـــرد الـعــام للـوســائـل والـتـجـهـيـزات الـتـعـلـيـمـيـة</h1>
        </div>
      </div>

      <table class="registry-table">
        <thead>
          <tr>
            <th style="width: 4%;">الرقم</th>
            <th style="width: 12%;">رقم التسجيل</th>
            <th style="width: 12%;">تاريخ التكفل بالتسجيل</th>
            <th style="width: 20%;">تعيين الشيء (العتاد)</th>
            <th style="width: 13%;">مصدره (الممون)</th>
            <th style="width: 10%;">قيمته (دج)</th>
            <th style="width: 12%;">التعيين / الموقع</th>
            <th style="width: 8%;">خروجه</th>
            <th style="width: 9%;">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          ${s.map((R,q)=>`
            <tr>
              <td style="font-weight: bold; text-align: center;">${q+1}</td>
              <td style="font-weight: 800; text-align: center; font-family: monospace;">${R.serialNumber}</td>
              <td style="text-align: center;">${R.foundationalInventory||"—"}</td>
              <td style="font-weight: 700; text-align: right; padding-right: 6px;">${R.name}</td>
              <td>${R.supplier||"—"}</td>
              <td style="text-align: center; font-weight: 700;">${R.price?`${R.price} دج`:"—"}</td>
              <td>${R.location||"مخبر الوسائل"}</td>
              <td style="text-align: center;">${R.exitDate||"—"}</td>
              <td style="font-size: 6.8pt; color: #374151;">${R.notes||"—"}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="registry-stamps" style="grid-template-columns: repeat(${u.includeSupervisorStamp!==!1?"4":"3"}, 1fr);">
        <div class="stamp-box">
          <div>المقتصد / مسير المصالح الاقتصادية:</div>
          <div style="height: 48px;"></div>
        </div>
        <div class="stamp-box">
          <div>مسؤول المخبر الرئيسي:</div>
          <div style="height: 48px;"></div>
        </div>
        ${u.includeSupervisorStamp!==!1?`
        <div class="stamp-box">
          <div>الناظر (التوقيع والختم):</div>
          <div style="height: 48px;"></div>
        </div>
        `:""}
        <div class="stamp-box">
          <div>رئيس المؤسسة (المدير):</div>
          <div style="height: 48px;"></div>
        </div>
      </div>
    </div>
  `}function yr(s,u){const{paperFormat:b,printSides:N,copies:k=1,duplexOrder:S="interleaved",includePageFooter:F=!1,academicYear:R="2025/2026"}=u,q=Math.max(1,Math.min(99,Number(k)||1)),I=[];s.forEach(w=>{for(let l=0;l<q;l++)I.push(w)});const M=new Date().toLocaleDateString("ar-DZ"),L=(w,l,i)=>F?`<div class="card-print-footer"><span>${U(u.schoolName)} · ${U(R)}</span><span>${i} · صفحة ${w} من ${l} · ${M}</span></div>`:"",$=(w,l=!1)=>jr(w,u,l),B=(w,l=!1)=>vr(w,u,l);if(b==="A4_DUAL"){const w=[];for(let d=0;d<I.length;d+=2)w.push(I.slice(d,d+2));const l=(d,f,T)=>`
      <div class="dual-page-wrapper">
        <div class="dual-card">
          ${$(d[0],!0)}
          ${L(f,T,"الوجه الأمامي")}
        </div>
        <div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>
        ${d[1]?`
          <div class="dual-card">
            ${$(d[1],!0)}
            ${L(f,T,"الوجه الأمامي")}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
      </div>
    `,i=(d,f,T)=>`
      <div class="dual-page-wrapper">
        <div class="dual-card">
          ${B(d[0],!0)}
          ${L(f,T,"الوجه الخلفي")}
        </div>
        <div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>
        ${d[1]?`
          <div class="dual-card">
            ${B(d[1],!0)}
            ${L(f,T,"الوجه الخلفي")}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
      </div>
    `,z=w.length*(N==="both"?2:1);if(N==="back")return w.map((d,f)=>i(d,f+1,z)).join("");if(N==="front")return w.map((d,f)=>l(d,f+1,z)).join("");if(S==="front_then_back"){const d=w.map((T,_)=>l(T,_+1,z)).join(""),f=w.map((T,_)=>i(T,w.length+_+1,z)).join("");return d+f}return w.map((d,f)=>l(d,f*2+1,z)+i(d,f*2+2,z)).join("")}const K=I.length*(N==="both"?2:1);if(N==="both"&&S==="front_then_back"){const w=I.map((i,z)=>`
      <div class="card-page">
        ${$(i,!1)}
        ${L(z+1,K,"الوجه الأمامي")}
      </div>
    `).join(""),l=I.map((i,z)=>`
      <div class="card-page">
        ${B(i,!1)}
        ${L(I.length+z+1,K,"الوجه الخلفي")}
      </div>
    `).join("");return w+l}return I.map((w,l)=>{const i=N==="both"?l*2+1:l+1,z=N==="both"?l*2+2:l+1;return`
      ${N==="both"||N==="front"?`
        <div class="card-page">
          ${$(w,!1)}
          ${L(i,K,"الوجه الأمامي")}
        </div>
      `:""}
      ${N==="both"||N==="back"?`
        <div class="card-page">
          ${B(w,!1)}
          ${L(z,K,"الوجه الخلفي")}
        </div>
      `:""}
    `}).join("")}function jr(s,u,b=!1){var J,Q,X,A,se,D,le,te,re,pe,Ze,me,ye;const{directorate:N,schoolName:k,commune:S,includeOfficialHeader:F=!0,includeQrCode:R=!0,paperFormat:q}=u,I=q==="A5",M=!((J=s.name)!=null&&J.trim())&&!((Q=s.serialNumber)!=null&&Q.trim()),L=R&&!M?fr(ur(s,u,"DZ-EDU-DIDACTIC"),b?22:I?32:42):"",$=((X=s.fichier)==null?void 0:X.trim())||(M?"":ut(s.name)),B=((A=s.section)==null?void 0:A.trim())||(M?"":"مخبر العلوم / Labo Sciences"),K=((se=s.serialNumber)==null?void 0:se.trim())||"",w=((D=s.name)==null?void 0:D.trim())||"",l=((le=s.characteristics)==null?void 0:le.trim())||((te=s.notes)==null?void 0:te.trim())||"",i=((re=s.entryDate)==null?void 0:re.trim())||((pe=s.foundationalInventory)==null?void 0:pe.trim())||"",z=((Ze=s.accessories)==null?void 0:Ze.trim())||"",d=((me=s.affectation)==null?void 0:me.trim())||((ye=s.location)==null?void 0:ye.trim())||"",f=s.price?Number(String(s.price).replace(/[^\d.]/g,"")):NaN,T=!M&&s.price?`${U(s.price)} دج`:"",_=!M&&!Number.isNaN(f)&&f>0&&s.totalQuantity>0?`${Math.round(f*s.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"",H=M?5:4,v=b?2:3,W=b?2:I?3:4,h=b?2:3;return`
    <div class="bd-card">
      <div class="bd-front-top">
        ${F?`
          <div class="bd-inst-bar">
            <div class="bd-inst-side-right">${U(N)} — ${U(Te(k,S))}</div>
            <div class="bd-inst-center">الجمهورية الجزائرية الديمقراطية الشعبية · وزارة التربية الوطنية</div>
            <div class="bd-inst-side-left">مخبر الوسائل التعليمية والعلوم</div>
          </div>
        `:""}

        <div class="bd-doc-title-row">
          <div class="bd-doc-title-ar">بطاقة جرد الوسائل التعليمية</div>
          <div class="bd-doc-title-fr">FICHE D'INVENTAIRE</div>
        </div>

        <!-- أ. الترويسة العلوية — En-tête supérieur -->
        <div class="bd-top-lines">
          <div class="bd-top-line">
            <span class="bd-top-label">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
            <span class="bd-top-fill">${U(s.foundationalInventory||"")}</span>
          </div>
          <div class="bd-top-line">
            <span class="bd-top-label">المراجعة العشرية لسنة / Réception Décennale :</span>
            <span class="bd-top-fill">${U(s.decennialReview||"")}</span>
          </div>
        </div>

        <!-- ب. شريط الترقيم والختم — Identification et Cachet -->
        <div class="bd-id-grid">
          <div class="bd-id-cell">
            <div class="bd-id-hdr">الفهرس<span class="fr">Fichier</span></div>
            <div class="bd-id-val">${U($)||'<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">الفرع<span class="fr">Section</span></div>
            <div class="bd-id-val">${U(B)||'<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">رقم الجرد<span class="fr">N° d'inventaire</span></div>
            <div class="bd-id-val sn">${U(K)||'<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">ختم المؤسسة<span class="fr">Cachet de l'établissement</span></div>
            <div class="bd-id-val">
              ${L||'<span style="font-size:6pt;color:#9ca3af;">الختم الرسمي / Cachet</span>'}
            </div>
          </div>
        </div>

        <!-- ج. التعيين — DÉSIGNATION -->
        <div class="bd-block bd-block-desig">
          <div class="bd-block-hdr">
            <span>التعيين / DÉSIGNATION</span>
            <span class="fr-hint">(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
          </div>
          <div class="bd-block-body">
            ${w?`<div class="bd-designation-val">${U(w)}</div>`:Array.from({length:v}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- د. الخصائص — CARACTÉRISTIQUES -->
        <div class="bd-block bd-block-char">
          <div class="bd-block-hdr">
            <span>الخصائص / CARACTÉRISTIQUES</span>
            <span class="fr-hint">Spécifications techniques</span>
          </div>
          <div class="bd-block-body bd-char-body">
            ${l?`<div class="bd-char-val">${U(l)}</div>`:Array.from({length:W}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée -->
        <div class="bd-split-row">
          <div class="bd-split-cell">
            <div class="bd-id-hdr">تاريخ الدخول<span class="fr">Date d'entrée</span></div>
            <div class="bd-block-body bd-split-body" style="align-items:center;font-weight:800;font-family:'JetBrains Mono',monospace;">
              ${i?U(i):'<div class="bd-dotted-line"></div>'}
            </div>
          </div>
          <div class="bd-split-cell">
            <div class="bd-id-hdr">اللواحق<span class="fr">Accessoires Éventuels</span></div>
            <div class="bd-block-body bd-split-body">
              ${z?`<div class="bd-char-val">${U(z)}</div>`:Array.from({length:h}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
            </div>
          </div>
        </div>
      </div>

      <!-- و. جدول القيد المالي والتخصيص — Suivi Financier et Affectation -->
      <div class="bd-finance-wrap">
        <table class="bd-tbl bd-tbl-fill">
          <thead>
            <tr>
              <th style="width:15%;">تاريخ الدخول<span class="fr">Date d'entrée</span></th>
              <th style="width:9%;">الكمية<span class="fr">Qté</span></th>
              <th style="width:15%;">سعر الوحدة<span class="fr">Prix Unitaire (P.U.)</span></th>
              <th style="width:16%;">المبلغ<span class="fr">Montant</span></th>
              <th style="width:23%;">الممون<span class="fr">Fournisseur</span></th>
              <th style="width:22%;">التخصيص<span class="fr">Affectation</span></th>
            </tr>
          </thead>
          <tbody>
            ${M?"":`
              <tr style="font-weight:700;">
                <td>${U(i||"—")}</td>
                <td style="font-weight:900;">${U(s.totalQuantity)}</td>
                <td>${T||"—"}</td>
                <td style="font-weight:900;">${_||"—"}</td>
                <td>${U(s.supplier||"—")}</td>
                <td>${U(d||"مخبر الوسائل التعليمية")}</td>
              </tr>
            `}
            ${Array.from({length:H}).map(()=>`
              <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `}function vr(s,u,b=!1){var I,M;const{paperFormat:N}=u,k=N==="A5",S=!((I=s.name)!=null&&I.trim())&&!((M=s.serialNumber)!=null&&M.trim()),F=b?4:k?7:10,R=b?3:k?6:8,q=b?3:k?6:8;return`
    <div class="bd-card">
      <div class="bd-doc-title-row">
        <div class="bd-doc-title-ar">
          بطاقة جرد الوسائل التعليمية
          ${S?"":`<span style="font-family:'JetBrains Mono',monospace;margin-inline-start:6px;">(${U(s.serialNumber)})</span>`}
        </div>
        <div class="bd-doc-title-fr">FICHE D'INVENTAIRE</div>
      </div>

      <div class="bd-verso-stack">
        <!-- أ. التكفل المستمر — Prise en charge continue -->
        <div class="bd-verso-sec bd-verso-sec-primary">
          <div class="bd-verso-hdr">
            <span>أ. التكفل المستمر</span>
            <span class="fr">Prise en charge continue</span>
          </div>
          <table class="bd-tbl bd-tbl-fill">
            <thead>
              <tr>
                <th style="width:22%;">التاريخ<span class="fr">Date</span></th>
                <th style="width:50%;">اسم الموظف المسؤول<span class="fr">Nom de l'agent responsable</span></th>
                <th style="width:28%;">الإمضاء<span class="fr">Signature</span></th>
              </tr>
            </thead>
            <tbody>
              ${Array.from({length:F}).map(()=>`
                <tr><td></td><td></td><td></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <!-- ب. تغيير التعيين — Changement d'affectation -->
        <div class="bd-verso-sec">
          <div class="bd-verso-hdr">
            <span>ب. تغيير التعيين</span>
            <span class="fr">Changement d'affectation</span>
          </div>
          <table class="bd-tbl bd-tbl-fill">
            <thead>
              <tr>
                <th rowspan="2" style="width:15%;">تاريخ القرار<span class="fr">Date de décision</span></th>
                <th rowspan="2" style="width:8%;">الكمية<span class="fr">Qté</span></th>
                <th colspan="2" style="width:32%;">الإمضاء<span class="fr">Signature</span></th>
                <th rowspan="2" style="width:18%;">رقم الجرد<span class="fr">N° d'inventaire</span></th>
                <th rowspan="2" style="width:27%;">التعيين الجديد<span class="fr">Nouvelle affectation</span></th>
              </tr>
              <tr>
                <th style="width:16%;">المقتصد<span class="fr">Économe</span></th>
                <th style="width:16%;">العون المسؤول<span class="fr">Agent responsable</span></th>
              </tr>
            </thead>
            <tbody>
              ${Array.from({length:R}).map(()=>`
                <tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <!-- ج. الإتلاف — Réforme / Mise au rebut -->
        <div class="bd-verso-sec">
          <div class="bd-verso-hdr">
            <span>ج. الإتلاف</span>
            <span class="fr">Réforme / Mise au rebut</span>
          </div>
          <table class="bd-tbl bd-tbl-fill">
            <thead>
              <tr>
                <th rowspan="2" style="width:15%;">تاريخ القرار<span class="fr">Date de décision</span></th>
                <th rowspan="2" style="width:8%;">الكمية<span class="fr">Qté</span></th>
                <th colspan="2" style="width:32%;">الإمضاء<span class="fr">Signature</span></th>
                <th rowspan="2" style="width:18%;">رقم الجرد<span class="fr">N° d'inventaire</span></th>
                <th rowspan="2" style="width:27%;">ملاحظة (التعيين)<span class="fr">Observation (Affectation)</span></th>
              </tr>
              <tr>
                <th style="width:16%;">المقتصد<span class="fr">Économe</span></th>
                <th style="width:16%;">العون المسؤول<span class="fr">Agent responsable</span></th>
              </tr>
            </thead>
            <tbody>
              ${Array.from({length:q}).map(()=>`
                <tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="bd-footer-note">
        بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique
      </div>
    </div>
  `}async function Mt(s){const u=Ft(s),b=s.printScope==="table"?"سجل بطاقات الجرد العام":s.items.length===1?`بطاقة جرد رقم ${s.items[0].serialNumber} - ${s.items[0].name}`:`بطاقات الجرد (${s.items.length} تجهيز)`,{PrintService:N}=await Jt(async()=>{const{PrintService:k}=await import("./index-CY26zFJG.js").then(S=>S.aj);return{PrintService:k}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await N.printHtml(u,{title:b})}function Nr(s,u){const b=Ft(s),N=new Blob([b],{type:"text/html;charset=utf-8"}),k=URL.createObjectURL(N),S=document.createElement("a"),F=`بطاقة_جرد_الوسائل_التعليمية_${s.paperFormat}.html`;S.href=k,S.download=F,document.body.appendChild(S),S.click(),document.body.removeChild(S),setTimeout(()=>URL.revokeObjectURL(k),1500)}function wr({isOpen:s,onClose:u,items:b,initialItem:N,initialScope:k="all",initialMode:S="filled",initialPaperFormat:F="A5",initialPrintSides:R="both",initialColorMode:q="color",initialIncludeHeader:I=!0,initialIncludeQr:M=!0,initialIncludeSupervisorStamp:L=!0,initialCopies:$=1,initialLineStyle:B="dotted",initialFinancialTableHeight:K="compact",initialDuplexOrder:w="interleaved",initialQrPayloadMode:l="short",initialIncludePageFooter:i=!1,initialPrintFontScale:z="normal",initialDidacticOverrides:d,schoolInfo:f}){const[T,_]=c.useState(S),H="bilingual_didactic",[v,W]=c.useState(k),[h,J]=c.useState(F),[Q,X]=c.useState(R),[A,se]=c.useState("front"),[D,le]=c.useState({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),[te,re]=c.useState(0),[pe,Ze]=c.useState(""),[me,ye]=c.useState(100),[he,qe]=c.useState(!1),[We,Ee]=c.useState(!0),[Ve,Y]=c.useState(!1),[de,oe]=c.useState($),[ie,ae]=c.useState(q),[Ge,ee]=c.useState(q==="grayscale"),[Fe,ce]=c.useState(I),[je,Z]=c.useState(M),[ve,O]=c.useState(L),[V,Ce]=c.useState(B),[ue,fe]=c.useState(K),[Se,Ne]=c.useState(w),[Ae,_e]=c.useState(l),[Ie,Be]=c.useState(i),[Xe,Je]=c.useState(z),[ze,De]=c.useState(!1),[et,P]=c.useState(!1);c.useEffect(()=>{if(s)if(_(S),W(k),J(F),X(R),ae(q),ee(q==="grayscale"),ce(I),Z(M),O(L),oe($),Ce(B),fe(K),Ne(w),_e(l),Be(i),Je(z),le({fichier:(d==null?void 0:d.fichier)||"",section:(d==null?void 0:d.section)||"",characteristics:(d==null?void 0:d.characteristics)||"",accessories:(d==null?void 0:d.accessories)||"",entryDate:(d==null?void 0:d.entryDate)||"",affectation:(d==null?void 0:d.affectation)||""}),N&&b.length>0){const r=b.findIndex(o=>o.id===N.id||o.serialNumber===N.serialNumber);re(r>=0?r:0)}else re(0)},[s,N,k,S,F,R,q,I,M,L,$,B,K,w,l,i,z,d,b.length]);const g=c.useMemo(()=>b.length===0?{id:"dummy",serialNumber:"001/2026",name:"مجهر ضوئي ثنائي العينية",foundationalInventory:"تأسيسي 2024",decennialReview:"عشرية 2025",totalQuantity:4,supplier:"الديوان الوطني للمطبوعات المدرسية",price:"45000.00 دج",location:"مخبر العلوم الفيزيائية والعلوم الطبيعية - خزانة 02",status:"جيدة",notes:"معدات بصرية كاملة الملحقات"}:b[te]||b[0],[b,te]);c.useMemo(()=>{if(!pe.trim())return b;const r=pe.toLowerCase();return b.filter(o=>o.name.toLowerCase().includes(r)||o.serialNumber.toLowerCase().includes(r)||o.supplier&&o.supplier.toLowerCase().includes(r))},[b,pe]);const y=T==="blank",ne=c.useMemo(()=>Et({itemCount:b.length,paperFormat:h,printSides:Q,printScope:v,copies:de,isBlank:y}),[b.length,h,Q,v,de,y]),Me=r=>{r==="official_a5"?(_("filled"),J("A5"),X("both"),ae("color"),ee(!1),ce(!0),Z(!0),fe("compact"),oe(1)):r==="eco_dual"?(_("filled"),J("A4_DUAL"),X("both"),ae("grayscale"),ee(!0),fe("compact"),Ne("front_then_back")):r==="front_audit"?(_("filled"),J("A4"),X("front"),ae("color"),ee(!1),Z(!0),_e("full"),Be(!0)):r==="blank_batch"&&(_("blank"),W("single"),J("A5"),X("both"),Ce("dotted"),fe("compact"),oe(10))},we=c.useCallback(()=>{const r=j=>({...j,fichier:D.fichier.trim()||j.fichier,section:D.section.trim()||j.section,characteristics:D.characteristics.trim()||j.characteristics,accessories:D.accessories.trim()||j.accessories,entryDate:D.entryDate.trim()||j.entryDate,affectation:D.affectation.trim()||j.affectation});let o=[];return y?o=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...D}]:v==="table"||v==="all"?o=b.map(r):o=[r(g)],{items:o,paperFormat:h,printSides:Q,printScope:y?"single":v,cardTemplate:H,directorate:f.directorate,schoolName:f.schoolName,commune:f.commune,academicYear:f.academicYear||"2025/2026",includeOfficialHeader:Fe,includeQrCode:je,includeSupervisorStamp:ve,colorMode:ie,isEconomical:ie==="grayscale"||Ge,copies:de,lineStyle:V,financialTableHeight:ue,duplexOrder:Se,qrPayloadMode:Ae,includePageFooter:Ie,printFontScale:Xe}},[y,v,b,g,h,Q,f,Fe,je,ve,ie,Ge,de,V,ue,Se,Ae,Ie,Xe,D]),Pe=c.useCallback(async()=>{De(!0);try{await Mt(we())}catch(r){console.error("Print cards error:",r)}finally{De(!1)}},[we]),ge=c.useCallback(()=>{Nr(we())},[we]);c.useEffect(()=>{if(!s)return;const r=o=>{(o.ctrlKey||o.metaKey)&&o.key.toLowerCase()==="p"?(o.preventDefault(),Pe()):o.key==="Escape"?u():o.key==="ArrowRight"&&v==="single"&&!y?re(j=>j>0?j-1:b.length-1):o.key==="ArrowLeft"&&v==="single"&&!y&&re(j=>j<b.length-1?j+1:0)};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[s,Pe,u,v,y,b.length]);const be=()=>{P(!0);try{const r=b.map((G,nt)=>({"الرقم الترتيبي":nt+1,"رقم الجرد العام":G.serialNumber,"تعيين الشيء / التجهيز":G.name,"الجرد التأسيسي":G.foundationalInventory||"---","المراجعة العشرية":G.decennialReview||"---","الكمية الإجمالية":G.totalQuantity,"المصدر والممون":G.supplier||"---","مكان الحفظ والتواجد":G.location||"---","الحالة الوظيفية":G.status||"جيدة","تاريخ الخروج":G.exitDate||"---",ملاحظات:G.notes||"---"})),o=Oe.json_to_sheet(r);o["!cols"]=[{wch:10},{wch:15},{wch:30},{wch:15},{wch:15},{wch:10},{wch:25},{wch:25},{wch:15},{wch:15},{wch:30}];const j=Oe.book_new();Oe.book_append_sheet(j,o,"سجل بطاقات الجرد"),_t(j,`سجل_بطاقات_الجرد_${f.schoolName}_${new Date().toISOString().split("T")[0]}.xlsx`)}catch(r){console.error("Excel export error:",r)}finally{P(!1)}};if(!s)return null;const He=Te(f.schoolName,f.commune),xe=v==="table"?{w:"297mm",h:"210mm",isLandscape:!0}:h==="A5"?{w:"148mm",h:"210mm",isLandscape:!1}:{w:"210mm",h:"297mm",isLandscape:!1};return e.jsx(dt,{children:e.jsx("div",{className:"fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/75 backdrop-blur-sm rtl font-sans no-print select-none",dir:"rtl",children:e.jsxs(bt.div,{initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},transition:{duration:.2},className:`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/15 flex flex-col overflow-hidden transition-all duration-300 ${he?"max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl":"max-w-7xl h-[95vh] max-h-[980px]"}`,children:[e.jsxs("div",{className:"px-4 sm:px-5 py-3 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25 shrink-0",children:e.jsx(Ue,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm sm:text-base font-black text-primary leading-tight",children:"معاينة وإعدادات طباعة بطاقات الجرد الرسمية"}),e.jsxs("p",{className:"text-[11px] text-on-surface/60 font-medium tabular-nums",children:[He," · ",f.directorate," · ",b.length," تجهيز · ",ne.pagesCount," صفحة (",ne.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex items-center bg-surface p-1 rounded-2xl border border-outline/10 shadow-xs",children:[e.jsxs("button",{type:"button",onClick:()=>{_("filled"),W("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!y&&v==="single"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Ke,{size:13}),"بطاقة مفردة"]}),e.jsxs("button",{type:"button",onClick:()=>{_("filled"),W("all")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!y&&v==="all"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(It,{size:13}),"جميع البطاقات (",b.length,")"]}),e.jsxs("button",{type:"button",onClick:()=>{_("blank"),W("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${y?"bg-amber-600 text-white shadow-xs":"text-on-surface/70 hover:text-amber-700"}`,children:[e.jsx(zt,{size:13}),"استمارة فارغة (للملء اليدوي)"]}),e.jsxs("button",{type:"button",onClick:()=>{_("filled"),W("table")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!y&&v==="table"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Ye,{size:13}),"السجل كجدول"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 sm:gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>Ee(r=>!r),className:`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border cursor-pointer ${We?"bg-primary/15 text-primary border-primary/30 shadow-xs":"bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container"}`,title:"إظهار / إخفاء لوحة خيارات وتنسيق الطباعة",children:[e.jsx(xt,{size:14}),e.jsx("span",{className:"hidden sm:inline",children:"خيارات الطباعة"})]}),e.jsxs("button",{type:"button",onClick:be,disabled:et,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50",title:"تصدير السجل إلى ملف Excel",children:[e.jsx(Ye,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:ge,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"تنزيل ملف HTML جاهز للطباعة (A4 / A5)",children:[e.jsx(Ke,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير HTML"})]}),e.jsxs("button",{type:"button",onClick:Pe,disabled:ze,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-rose-700 dark:text-rose-400 border border-rose-300/40 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"حفظ أو تحميل كملف PDF (عبر نافذة الطباعة الرسمية)",children:[e.jsx(Dt,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تحميل PDF"})]}),e.jsx("button",{type:"button",onClick:()=>qe(r=>!r),className:"p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10",title:he?"إنهاء ملء الشاشة":"ملء الشاشة",children:he?e.jsx(Wt,{size:16}):e.jsx(Xt,{size:16})}),e.jsx("button",{type:"button",onClick:Pe,disabled:ze,className:"px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:ze?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(Ue,{size:16}),e.jsx("span",{children:"طباعة الآن (Ctrl+P)"})]})}),e.jsx("button",{type:"button",onClick:u,className:"p-2 text-on-surface/60 hover:text-error hover:bg-error/10 rounded-xl transition-colors cursor-pointer border border-outline/10",title:"إغلاق النافذة (Esc)",children:e.jsx(Pt,{size:18})})]})]}),e.jsxs("div",{className:"flex-1 flex overflow-hidden relative",children:[e.jsx(dt,{initial:!1,children:We&&e.jsx(bt.div,{initial:{width:0,opacity:0},animate:{width:320,opacity:1},exit:{width:0,opacity:0},transition:{duration:.2},className:"bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-y-auto no-scrollbar z-10",children:e.jsxs("div",{className:"p-4 space-y-5 text-right",children:[e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-outline/15 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(er,{size:13}),e.jsx("span",{children:"أوضاع طباعة ذكية سريعة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 tabular-nums",children:[ne.pagesCount," ص / ",ne.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Me("official_a5"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A5 رسمي (الوجهان)"}),e.jsx("button",{type:"button",onClick:()=>Me("eco_dual"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>Me("front_audit"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"مراجعة أمامية + QR شامل"}),e.jsx("button",{type:"button",onClick:()=>Me("blank_batch"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-amber-500/15 hover:text-amber-800 border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"10 استمارات فارغة"})]})]}),v!=="table"&&e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary",children:"تخصيص حقول البطاقة (اختياري)"}),e.jsx("button",{type:"button",onClick:()=>{const r=ut(g.name)||"وسائل تعليمية / Matériel didactique";le(o=>({...o,fichier:o.fichier||r,section:o.section||"مخبر العلوم / Labo Sciences",affectation:o.affectation||g.location||"مخبر الوسائل التعليمية"}))},className:"text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap shrink-0",children:"اقتراح تلقائي"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier",value:D.fichier,onChange:r=>le(o=>({...o,fichier:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section",value:D.section,onChange:r=>le(o=>({...o,section:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"تاريخ الدخول / Date d'entrée",value:D.entryDate,onChange:r=>le(o=>({...o,entryDate:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الخصائص / Caractéristiques",value:D.characteristics,onChange:r=>le(o=>({...o,characteristics:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"اللواحق / Accessoires Éventuels",value:D.accessories,onChange:r=>le(o=>({...o,accessories:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation",value:D.affectation,onChange:r=>le(o=>({...o,affectation:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),v==="single"&&!y&&e.jsxs("div",{className:"p-3.5 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(pt,{size:14}),e.jsx("span",{children:"التجهيز المحدد للمعاينة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full",children:[te+1," / ",b.length]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-1.5",children:[e.jsxs("button",{type:"button",onClick:()=>re(r=>r>0?r-1:b.length-1),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",title:"التجهيز السابق",children:[e.jsx(tr,{size:14}),e.jsx("span",{children:"السابق"})]}),e.jsx("div",{className:"text-[11px] font-black text-primary truncate max-w-[150px] text-center",children:g.name}),e.jsxs("button",{type:"button",onClick:()=>re(r=>r<b.length-1?r+1:0),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",title:"التجهيز التالي",children:[e.jsx("span",{children:"التالي"}),e.jsx(rr,{size:14})]})]}),e.jsx("div",{className:"relative pt-1",children:e.jsx("select",{value:te,onChange:r=>re(Number(r.target.value)),className:"w-full px-2.5 py-1.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold focus:border-primary outline-none cursor-pointer",children:b.map((r,o)=>e.jsxs("option",{value:o,children:[o+1,". ",r.serialNumber," — ",r.name]},r.id||o))})})]}),v!=="table"&&e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:[e.jsx("span",{children:"1. مقاس الورق (Format):"}),e.jsx("span",{className:"text-[10px] text-primary font-bold",children:"A5 قياسي"})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"A5",label:"A5 قياسي",desc:"148×210 mm"},{id:"A4",label:"A4 كامل",desc:"210×297 mm"},{id:"A4_DUAL",label:"A4 مزدوج",desc:"بطاقتان/ورقة"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>J(r.id),className:`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${h===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:[e.jsx("div",{className:"text-xs font-black",children:r.label}),e.jsx("div",{className:"text-[9px] text-on-surface/50 font-mono mt-0.5",children:r.desc})]},r.id))})]}),v!=="table"&&e.jsxs("div",{className:"space-y-2",children:[e.jsx("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:e.jsx("span",{children:"2. أوجه الطباعة (Recto / Verso):"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"both",label:"الوجهان معاً"},{id:"front",label:"أمامي فقط"},{id:"back",label:"خلفي فقط"}].map(r=>e.jsx("button",{type:"button",onClick:()=>X(r.id),className:`py-2 px-1 rounded-xl text-center border-2 transition-all cursor-pointer text-xs font-black ${Q===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsxs("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:[e.jsx("span",{children:"3. عدد النسخ للطباعة:"}),e.jsxs("span",{className:"text-xs font-mono font-bold text-primary",children:[de," نسخة"]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>oe(r=>Math.max(1,r-1)),className:"w-9 h-9 rounded-xl bg-surface border border-outline/15 flex items-center justify-center font-black text-base hover:bg-surface-container cursor-pointer",children:"-"}),e.jsx("input",{type:"number",min:"1",max:"99",value:de,onChange:r=>oe(Math.max(1,parseInt(r.target.value)||1)),className:"flex-1 py-1.5 bg-surface text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"}),e.jsx("button",{type:"button",onClick:()=>oe(r=>r+1),className:"w-9 h-9 rounded-xl bg-surface border border-outline/15 flex items-center justify-center font-black text-base hover:bg-surface-container cursor-pointer",children:"+"})]})]}),e.jsxs("div",{className:"space-y-2 pt-2 border-t border-outline/10",children:[e.jsx("span",{className:"text-xs font-black text-on-surface/80 block",children:"4. خيارات المظهر والتوثيق الرسمي:"}),v!=="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline/10 cursor-pointer text-xs font-bold text-on-surface/80 hover:bg-surface-container-low transition-colors",children:[e.jsx("span",{children:"إدراج الترويسة الرسمية للجمهورية"}),e.jsx("input",{type:"checkbox",checked:Fe,onChange:r=>ce(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),v!=="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline/10 cursor-pointer text-xs font-bold text-on-surface/80 hover:bg-surface-container-low transition-colors",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(Rt,{size:14,className:"text-primary"}),e.jsx("span",{children:"رمز QR في خانة ختم المؤسسة"})]}),e.jsx("input",{type:"checkbox",checked:je,onChange:r=>Z(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),v==="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors",children:[e.jsx("span",{children:"تضمين خانة الناظر (التوقيع والختم)"}),e.jsx("input",{type:"checkbox",checked:ve,onChange:r=>O(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),v!=="table"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"ارتفاع جدول القيد المالي (5 صفوف):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(r=>e.jsx("button",{type:"button",onClick:()=>fe(r.id),className:`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${ue===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),v!=="table"&&Q==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"ترتيب الوجهين (للطابعات الآلية أو اليدوية):"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Ne("interleaved"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Se==="interleaved"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>Ne("front_then_back"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Se==="front_then_back"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"يطبع جميع الأوجه الأمامية أولاً ثم الخلفية لتسهيل قلب الورق يدوياً",children:"يدوي (الأمام ثم الخلف)"})]})]}),v!=="table"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[je&&e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"بيانات رمز QR:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>_e("short"),className:`py-1 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Ae==="short"?"bg-primary text-white border-primary":"bg-surface border-outline/15 text-on-surface/70"}`,children:"مختصر (الرقم + الاسم)"}),e.jsx("button",{type:"button",onClick:()=>_e("full"),className:`py-1 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Ae==="full"?"bg-primary text-white border-primary":"bg-surface border-outline/15 text-on-surface/70"}`,children:"بطاقة شاملة (الموقع + السعر)"})]})]}),e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"حجم خط البطاقة:"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Je(r.id),className:`py-1 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Xe===r.id?"bg-primary text-white border-primary":"bg-surface border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("label",{className:"flex items-center justify-between pt-1 border-t border-outline/10 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:Ie,onChange:r=>Be(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"نمط الألوان واستهلاك الحبر:"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>{ae("color"),ee(!1)},className:`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${ie==="color"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"ملون رسمي"}),e.jsx("button",{type:"button",onClick:()=>{ae("grayscale"),ee(!0)},className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${ie==="grayscale"?"bg-zinc-800 text-white border-zinc-900 shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"تدرج رمادي لتوفير الحبر مع نصوص سوداء واضحة",children:"تدرج رمادي"}),e.jsx("button",{type:"button",onClick:()=>{ae("bw"),ee(!0)},className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${ie==="bw"?"bg-black text-white border-black shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"أبيض وأسود للنسخ والتصوير",children:"أبيض وأسود"})]})]})]}),y&&e.jsxs("div",{className:"space-y-2 pt-2 border-t border-outline/10",children:[e.jsx("span",{className:"text-xs font-black text-amber-800 dark:text-amber-300 block",children:"تنسيق الاستمارة الفارغة:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Ce("dotted"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${V==="dotted"?"bg-amber-600 text-white":"bg-surface border-outline/15"}`,children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>Ce("solid"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${V==="solid"?"bg-amber-600 text-white":"bg-surface border-outline/15"}`,children:"أسطر متصلة (___)"})]})]}),e.jsxs("div",{className:"pt-2",children:[e.jsxs("button",{type:"button",onClick:()=>Y(r=>!r),className:"w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between",children:[e.jsxs("span",{className:"flex items-center gap-1",children:[e.jsx(sr,{size:13}),e.jsx("span",{children:"إرشادات طباعة الوجهين (Recto-Verso)"})]}),e.jsx("span",{children:Ve?"▲":"▼"})]}),Ve&&e.jsxs("div",{className:"mt-2 p-3 rounded-xl bg-primary/5 border border-primary/15 text-[10px] text-on-surface/80 leading-relaxed space-y-1",children:[e.jsxs("p",{children:["• ",e.jsx("b",{children:"مقاس A5:"})," هو المقاس الرسمي المعتمد لبطاقات جرد الوسائل التعليمية بالجزائر."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"الطباعة على وجهين:"}),' قم بتحديد (الوجهان معاً) وضبط الطابعة على "Flip on short edge" لقلب الورقة بشكل سليم.']}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"توفير الورق (A4 مزدوج):"})," يتيح طباعة بطاقتين مستقلتين في ورقة واحدة وقصها لاحقاً."]})]})]})]})})}),e.jsxs("div",{className:"flex-1 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col items-center justify-start overflow-y-auto p-4 md:p-6 relative",children:[e.jsxs("div",{className:"w-full max-w-3xl flex flex-wrap items-center justify-between gap-3 mb-4 sticky top-0 z-20 bg-surface/90 backdrop-blur-md p-2 rounded-2xl border border-outline/15 shadow-sm",children:[v!=="table"&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>se("front"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${A==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الأمامي (Recto)"}),e.jsx("button",{type:"button",onClick:()=>se("back"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${A==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الخلفي (Verso)"})]}),e.jsx("div",{className:"text-xs font-bold text-on-surface/75 tabular-nums",children:v==="table"?`معاينة السجل كجدول · ${ne.pagesCount} صفحة`:v==="all"?`البطاقة ${te+1} من ${b.length} · ${ne.sheetsNeeded} ورقة`:y?`استمارة فارغة · ${de} نسخة`:`بطاقة رقم: ${g.serialNumber}`}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>ye(r=>Math.max(50,r-15)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تصغير",children:e.jsx(ar,{size:15})}),e.jsxs("span",{className:"text-[11px] font-mono font-bold px-1.5 text-on-surface/80",children:[me,"%"]}),e.jsx("button",{type:"button",onClick:()=>ye(r=>Math.min(180,r+15)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تكبير",children:e.jsx(nr,{size:15})}),e.jsx("button",{type:"button",onClick:()=>ye(100),className:"p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer",title:"إعادة ضبط 100%",children:e.jsx(lr,{size:13})})]})]}),e.jsx("div",{className:"transition-transform duration-200 origin-top my-auto shadow-2xl rounded-sm",style:{transform:`scale(${me/100})`,width:xe.w,height:v==="table"?"auto":xe.h,minHeight:xe.h,backgroundColor:"#ffffff",color:"#000000",boxShadow:"0 20px 40px -15px rgba(0,0,0,0.3)",border:"1px solid #d4d4d8",filter:ie==="grayscale"?"grayscale(100%)":"none"},children:v==="table"?e.jsxs("div",{className:"p-6 text-right font-sans text-black",dir:"rtl",children:[e.jsxs("div",{className:"border-b-2 border-black pb-3 mb-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4",children:[e.jsxs("div",{className:"text-right",children:[e.jsx("div",{className:"font-bold text-xs",children:f.directorate}),e.jsx("div",{className:"font-bold text-xs",children:He}),e.jsx("div",{className:"font-bold text-[10px] text-gray-700",children:"مخبر الوسائل التعليمية والعلوم"})]}),e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"font-black text-sm whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("div",{className:"font-bold text-xs",children:"وزارة التربية الوطنية"}),e.jsx("h2",{className:"text-base font-black mt-2 underline",children:"سجل بطاقات الجرد العام للوسائل والتجهيزات"})]}),e.jsxs("div",{className:"text-left font-bold text-xs",children:[e.jsxs("div",{children:["السنة الدراسية: ",f.academicYear||"2025/2026"]}),e.jsxs("div",{children:["العدد الإجمالي: ",b.length]})]})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-[9px] text-center",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-gray-100 font-bold border-b border-black",children:[e.jsx("th",{className:"border border-black p-1.5 w-8",children:"#"}),e.jsx("th",{className:"border border-black p-1.5 w-24",children:"رقم الجرد"}),e.jsx("th",{className:"border border-black p-1.5 text-right",children:"تعيين الشيء ومواصفاته"}),e.jsx("th",{className:"border border-black p-1.5 w-20",children:"الجرد التأسيسي"}),e.jsx("th",{className:"border border-black p-1.5 w-20",children:"المراجعة العشرية"}),e.jsx("th",{className:"border border-black p-1.5 w-12",children:"الكمية"}),e.jsx("th",{className:"border border-black p-1.5 w-28",children:"الممون / المصدر"}),e.jsx("th",{className:"border border-black p-1.5 w-16",children:"الحالة"}),e.jsx("th",{className:"border border-black p-1.5 w-24",children:"ملاحظات"})]})}),e.jsx("tbody",{children:b.slice(0,15).map((r,o)=>e.jsxs("tr",{className:"border-b border-black h-6",children:[e.jsx("td",{className:"border border-black p-1 font-bold",children:o+1}),e.jsx("td",{className:"border border-black p-1 font-mono font-bold",children:r.serialNumber}),e.jsx("td",{className:"border border-black p-1 text-right font-bold",children:r.name}),e.jsx("td",{className:"border border-black p-1",children:r.foundationalInventory||"---"}),e.jsx("td",{className:"border border-black p-1",children:r.decennialReview||"---"}),e.jsx("td",{className:"border border-black p-1 font-bold",children:r.totalQuantity}),e.jsx("td",{className:"border border-black p-1",children:r.supplier||"---"}),e.jsx("td",{className:"border border-black p-1",children:r.status||"جيدة"}),e.jsx("td",{className:"border border-black p-1",children:r.notes||"---"})]},r.id||o))})]}),b.length>15&&e.jsxs("div",{className:"text-center text-[8px] text-gray-500 mt-2 italic",children:["(يتم طباعة كافة التجهيزات الـ ",b.length," موزعة على صفحات السجل تلقائياً)"]})]}):e.jsxs("div",{className:"p-4 sm:p-5 flex flex-col h-full font-sans text-black",dir:"rtl",style:{height:xe.h},children:[A==="front"?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1.5",children:[e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[Fe&&e.jsxs("div",{className:"border-b-2 border-[#2b3d22] pb-1 mb-1.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.6pt] font-bold shrink-0",children:[e.jsxs("div",{className:"text-right truncate",children:[f.directorate," — ",He]}),e.jsx("div",{className:"text-center font-black text-[#2b3d22] whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية · وزارة التربية الوطنية"}),e.jsx("div",{className:"text-left truncate",children:"مخبر الوسائل التعليمية والعلوم"})]}),e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 mb-1.5 flex items-center justify-between shrink-0",children:[e.jsx("div",{className:"text-[9.5pt] font-black",children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"text-[7.5pt] font-extrabold tracking-wide text-gray-800",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:`border border-black px-2.5 mb-1.5 text-[7.5pt] font-bold bg-white shrink-0 ${h==="A4"?"py-2.5 space-y-2":"py-2 space-y-1.5"}`,children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:y?"":g.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:y?"":g.decennialReview||""})]})]}),e.jsxs("div",{className:"grid grid-cols-4 border border-black text-center mb-1.5 divide-x divide-x-reverse divide-black shrink-0",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"الفهرس"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Fichier"})]}),e.jsx("div",{className:`${h==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5 text-[7.5pt] font-black`,children:y?e.jsx("span",{className:"text-gray-400",children:"............"}):D.fichier.trim()||g.fichier||"وسائل تعليمية / Matériel didactique"})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"الفرع"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Section"})]}),e.jsx("div",{className:`${h==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5 text-[7.5pt] font-black`,children:y?e.jsx("span",{className:"text-gray-400",children:"............"}):D.section.trim()||g.section||"مخبر العلوم / Labo Sciences"})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"رقم الجرد"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsx("div",{className:`${h==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5 text-[9.5pt] font-black font-mono tabular-nums`,children:y?e.jsx("span",{className:"text-gray-400",children:"............"}):g.serialNumber})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"ختم المؤسسة"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Cachet de l'établissement"})]}),e.jsx("div",{className:`${h==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5`,children:je&&!y?e.jsx(ht,{value:`DZ-EDU-DIDACTIC:${g.serialNumber}:${g.name}`,size:h==="A4"?42:34,level:"M"}):e.jsx("span",{className:"text-[6pt] text-gray-400",children:"الختم الرسمي / Cachet"})})]})]}),e.jsxs("div",{className:"border border-black mb-1.5 bg-white flex-[0.9] min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-1 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"text-[6pt] font-bold text-gray-700",children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:`p-2.5 flex-1 ${h==="A4"?"min-h-[80px]":"min-h-[54px]"} flex flex-col justify-center`,children:y?e.jsxs("div",{className:"space-y-3 pt-1",children:[e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})]}):e.jsx("div",{className:"text-[9.5pt] font-black uppercase tracking-wide",children:g.name})})]}),e.jsxs("div",{className:"border border-black mb-1.5 bg-white flex-[1.3] min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-1 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"text-[6pt] font-bold text-gray-700",children:"Spécifications techniques"})]}),e.jsx("div",{className:`p-2.5 flex-1 ${h==="A4"?"min-h-[104px]":"min-h-[68px]"} flex flex-col justify-center`,children:!y&&(D.characteristics.trim()||g.characteristics||g.notes)?e.jsx("div",{className:"text-[7.5pt] font-semibold leading-relaxed",children:D.characteristics.trim()||g.characteristics||g.notes}):e.jsxs("div",{className:"space-y-3 pt-1",children:[e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),h==="A4"&&e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})]})})]}),e.jsxs("div",{className:"grid grid-cols-12 border border-black bg-white flex-[0.95] min-h-0",children:[e.jsxs("div",{className:"col-span-4 border-l border-black flex flex-col min-h-0",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1.5 text-center text-[6.5pt] font-extrabold leading-tight shrink-0",children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Date d'entrée"})]}),e.jsx("div",{className:`flex-1 flex items-center justify-center p-2.5 font-mono font-bold text-[7.5pt] ${h==="A4"?"min-h-[78px]":"min-h-[54px]"}`,children:!y&&(D.entryDate.trim()||g.entryDate||g.foundationalInventory)?D.entryDate.trim()||g.entryDate||g.foundationalInventory:e.jsx("div",{className:`w-full border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})})]}),e.jsxs("div",{className:"col-span-8 flex flex-col min-h-0",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1.5 text-center text-[6.5pt] font-extrabold leading-tight shrink-0",children:[e.jsx("div",{children:"اللواحق"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Accessoires Éventuels"})]}),e.jsx("div",{className:`p-2.5 flex-1 ${h==="A4"?"min-h-[78px]":"min-h-[54px]"} flex flex-col justify-center`,children:!y&&(D.accessories.trim()||g.accessories)?e.jsx("div",{className:"text-[7.5pt] font-semibold leading-relaxed",children:D.accessories.trim()||g.accessories}):e.jsxs("div",{className:"space-y-3 pt-1",children:[e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})]})})]})]})]}),e.jsx("div",{className:"shrink-0",children:e.jsxs("table",{className:"w-full border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:"border border-black p-1 w-[9%]",children:[e.jsx("div",{children:"الكمية"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:[e.jsx("div",{children:"سعر الوحدة"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Prix Unitaire (P.U.)"})]}),e.jsxs("th",{className:"border border-black p-1 w-[16%]",children:[e.jsx("div",{children:"المبلغ"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:"border border-black p-1 w-[23%]",children:[e.jsx("div",{children:"الممون"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:[e.jsx("div",{children:"التخصيص"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Affectation"})]})]})}),e.jsx("tbody",{children:(()=>{const r=ue==="expanded"?h==="A4"?"h-[52px]":"h-[38px]":ue==="standard"?h==="A4"?"h-[40px]":"h-[30px]":h==="A4"?"h-[30px]":"h-[23px]";return e.jsxs(e.Fragment,{children:[!y&&e.jsxs("tr",{className:`${r} border-b border-black font-bold tabular-nums leading-tight`,children:[e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle",children:D.entryDate.trim()||g.entryDate||g.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle font-black",children:g.totalQuantity}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle",children:g.price?`${g.price} دج`:"—"}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle font-black",children:(()=>{const o=g.price?Number(String(g.price).replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(o)&&o>0&&g.totalQuantity>0?`${Math.round(o*g.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle truncate",children:g.supplier||"—"}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle truncate",children:D.affectation.trim()||g.affectation||g.location||"مخبر الوسائل التعليمية"})]}),[...Array(y?5:4)].map((o,j)=>e.jsxs("tr",{className:`${r} border-b border-black`,children:[e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "})]},j))]})})()})]})}),Ie&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 flex items-center justify-between text-[6pt] text-gray-600 tabular-nums shrink-0",children:[e.jsxs("span",{children:[f.schoolName," · ",f.academicYear||"2025/2026"]}),e.jsxs("span",{children:["الوجه الأمامي · صفحة 1 من ",ne.pagesCount]})]})]}):e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1.5",children:[e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between shrink-0",children:[e.jsxs("div",{className:"text-[9.5pt] font-black",children:["بطاقة جرد الوسائل التعليمية",!y&&e.jsxs("span",{className:"font-mono text-[8pt] ms-1.5",children:["(",g.serialNumber,")"]})]}),e.jsx("div",{className:"text-[7.5pt] font-extrabold tracking-wide text-gray-800",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1.5",children:[e.jsxs("div",{className:"flex-[1.15] min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:"w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black h-6",children:[e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:["التاريخ",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date"})]}),e.jsxs("th",{className:"border border-black p-1 w-[50%]",children:["اسم الموظف المسؤول",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Nom de l'agent responsable"})]}),e.jsxs("th",{className:"border border-black p-1 w-[28%]",children:["الإمضاء",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Signature"})]})]})}),e.jsx("tbody",{children:[...Array(h==="A4"?10:7)].map((r,o)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},o))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:"w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[15%]",children:["تاريخ القرار",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[8%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:"border border-black p-0.5 w-[32%]",children:["الإمضاء",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[18%]",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[27%]",children:["التعيين الجديد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["المقتصد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["العون المسؤول",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(h==="A4"?8:6)].map((r,o)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},o))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:"w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[15%]",children:["تاريخ القرار",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[8%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:"border border-black p-0.5 w-[32%]",children:["الإمضاء",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[18%]",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[27%]",children:["ملاحظة (التعيين)",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Observation (Affectation)"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["المقتصد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["العون المسؤول",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(h==="A4"?8:6)].map((r,o)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},o))})]})]})]}),e.jsx("div",{className:"text-[6pt] text-gray-600 border-t border-black pt-1 text-center shrink-0",children:"بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique"})]}),Ie&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-1 flex items-center justify-between text-[6pt] text-gray-600 tabular-nums shrink-0",children:[e.jsxs("span",{children:[f.schoolName," · ",f.academicYear||"2025/2026"]}),e.jsxs("span",{children:[A==="front"?"الوجه الأمامي":"الوجه الخلفي"," · صفحة ",A==="front"?1:2," من ",ne.pagesCount]})]})]})})]})]}),e.jsxs("div",{className:"px-5 py-3 bg-surface-container-low border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0",children:[e.jsxs("div",{className:"text-xs font-bold text-on-surface/70 flex items-center gap-2",children:[e.jsx("span",{className:"p-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",children:e.jsx(mt,{size:14})}),e.jsxs("span",{children:["النموذج جاهز للطباعة بالتنسيق المعتمد (",h," • ",Q==="both"?"الوجهان معاً":Q==="front"?"وجه أمامي":"وجه خلفي"," • ",v==="table"?"السجل كجدول":v==="all"?`جميع البطاقات (${b.length})`:"بطاقة مفردة",")"]})]}),e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("button",{type:"button",onClick:u,className:"px-4 py-2 bg-surface text-on-surface/70 hover:text-on-surface hover:bg-surface-container rounded-xl text-xs font-bold transition-all border border-outline/10 cursor-pointer",children:"إغلاق"}),e.jsx("button",{type:"button",onClick:Pe,disabled:ze,className:"px-7 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:ze?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(Ue,{size:15}),e.jsx("span",{children:"طباعة البطاقات الآن"})]})})]})]})]})})})}function Fr(){var jt;const{t:s,i18n:u}=Yt(),{schoolId:b,schoolName:N,directorate:k,commune:S,academicYear:F,schoolLogo:R}=Zt(),[q,I]=c.useState(()=>(R||"").trim()||ot);c.useEffect(()=>{I((R||"").trim()||ot)},[R]);const{openPrintSettingsModal:M,openPrintPreview:L}=Gt(),[$,B]=c.useState([]),[K,w]=c.useState(!0),[l,i]=c.useState(""),[z,d]=c.useState(null),[f,T]=c.useState(!1),[_,H]=c.useState("filled"),[v,W]=c.useState(0),[h,J]=c.useState("A5"),[Q,X]=c.useState("both"),[A,se]=c.useState("all"),[D,le]=c.useState("front"),[te,re]=c.useState(!0),[pe,Ze]=c.useState(!0),[me,ye]=c.useState(!0),[he,qe]=c.useState("color"),We="bilingual_didactic",[Ee,Ve]=c.useState("dotted"),[Y,de]=c.useState({fichier:"",section:"",affectation:""}),[oe,ie]=c.useState(1),[ae,Ge]=c.useState(!1),[ee,Fe]=c.useState("all"),[ce,je]=c.useState(""),[Z,ve]=c.useState(new Set),[O,V]=c.useState("compact"),[Ce,ue]=c.useState("compact"),[fe,Se]=c.useState("interleaved"),[Ne,Ae]=c.useState("short"),[_e,Ie]=c.useState(!1),[Be,Xe]=c.useState("normal"),[Je,ze]=c.useState(!1),[De,et]=c.useState(!1),[P,g]=c.useState("serialNumber"),[y,ne]=c.useState("asc"),Me=Ot(),{data:we,loading:Pe}=Kt("equipment","/api/db/equipment");c.useEffect(()=>{const t=()=>{};return window.addEventListener("afterprint",t),()=>window.removeEventListener("afterprint",t)},[]),c.useEffect(()=>{we&&(B(t=>t.length===we.length&&t.length===0?t:we.filter(n=>n.type!=="glassware").map(n=>({id:n.id,serialNumber:n.serialNumber||"",name:n.smartNameAr||n.name||"",foundationalInventory:n.registrationDate||n.foundationalInventory||"",decennialReview:n.decennialReview||"",totalQuantity:n.totalQuantity||1,supplier:n.source||n.supplier||"",price:n.price||"",location:n.location||"",exitDate:n.exitDate||"",status:n.status==="functional"?"جيدة":n.status==="maintenance"?"تحتاج صيانة":n.status==="broken"?"عاطلة":n.status||"جيدة",notes:n.notes||""}))),w(Pe))},[we,Pe]);const ge=async(t,a,n)=>{try{let p=n,C=a;a==="status"&&(n==="جيدة"?p="functional":n==="تحتاج صيانة"||n==="في الإصلاح"?p="maintenance":(n==="عاطلة"||n==="مفقودة")&&(p="broken")),await kt(t,{[C]:p}),B(m=>m.map(E=>E.id===t?{...E,[a]:n}:E))}catch(p){console.error("Failed to update equipment card:",p)}},be=t=>{P===t?ne(a=>a==="asc"?"desc":"asc"):(g(t),ne(t==="totalQuantity"||t==="foundationalInventory"||t==="decennialReview"||t==="price"||t==="exitDate"?"desc":"asc"))},He=$e.useMemo(()=>[...$].sort((t,a)=>{if(!y)return 0;if(P==="index"||P==="serialNumber"){const m=Ct(t.serialNumber),E=Ct(a.serialNumber);return m!==E?y==="asc"?m-E:E-m:y==="asc"?(t.serialNumber||"").localeCompare(a.serialNumber||"",void 0,{numeric:!0}):(a.serialNumber||"").localeCompare(t.serialNumber||"",void 0,{numeric:!0})}if(P==="totalQuantity"){const m=Number(t.totalQuantity)||0,E=Number(a.totalQuantity)||0;return y==="desc"?E-m:m-E}if(P==="foundationalInventory"||P==="decennialReview"||P==="exitDate"){const m=St(t[P]),E=St(a[P]);return m<0&&E<0?0:m<0?1:E<0?-1:y==="desc"?E-m:m-E}if(P==="price"){const m=ct(t.price),E=ct(a.price);return m<0&&E<0?0:m<0?1:E<0?-1:y==="desc"?E-m:m-E}if(P==="name"){const m=At(t.name),E=At(a.name),Qe=m.localeCompare(E,"ar",{numeric:!0,sensitivity:"base"});return y==="asc"?Qe:-Qe}const n=String(t[P]||"").trim(),p=String(a[P]||"").trim();if(!n&&!p)return 0;if(!n)return 1;if(!p)return-1;const C=n.localeCompare(p,"ar",{numeric:!0,sensitivity:"base"});return y==="asc"?C:-C}),[$,y,P]),Re=$e.useMemo(()=>He.filter(t=>t.name.toLowerCase().includes(l.toLowerCase())||t.serialNumber.toLowerCase().includes(l.toLowerCase())||t.supplier&&t.supplier.toLowerCase().includes(l.toLowerCase())||t.location&&t.location.toLowerCase().includes(l.toLowerCase())||t.notes&&t.notes.toLowerCase().includes(l.toLowerCase())),[He,l]),xe=$e.useCallback(t=>{var a,n,p,C;return!((a=t.foundationalInventory)!=null&&a.trim())||!((n=t.decennialReview)!=null&&n.trim())||!((p=t.supplier)!=null&&p.trim())||!((C=t.location)!=null&&C.trim())},[]),r=$e.useMemo(()=>({total:$.length,good:$.filter(t=>t.status==="جيدة"||t.status==="functional").length,maintenance:$.filter(t=>t.status==="تحتاج صيانة"||t.status==="maintenance"||t.status==="في الإصلاح").length,broken:$.filter(t=>t.status==="عاطلة"||t.status==="broken"||t.status==="مفقودة").length,incomplete:$.filter(xe).length,totalUnits:$.reduce((t,a)=>t+(Number(a.totalQuantity)||0),0),totalValue:$.reduce((t,a)=>{const n=ct(a.price);return n>0?t+n*(Number(a.totalQuantity)||0):t},0)}),[$,xe]),o=$e.useMemo(()=>{let t=Re;return ee==="functional"?t=t.filter(a=>a.status==="جيدة"||a.status==="functional"):ee==="maintenance"?t=t.filter(a=>a.status==="تحتاج صيانة"||a.status==="maintenance"||a.status==="في الإصلاح"):ee==="broken"?t=t.filter(a=>a.status==="عاطلة"||a.status==="broken"||a.status==="مفقودة"):ee==="incomplete"&&(t=t.filter(xe)),t},[Re,ee,xe]),j=$e.useMemo(()=>{if(Z.size===0)return o;const t=o.filter(a=>Z.has(a.id));return t.length>0?t:o},[o,Z]),G=$e.useMemo(()=>Et({itemCount:j.length,paperFormat:h,printSides:Q,printScope:A,copies:oe,isBlank:_==="blank"}),[j.length,h,Q,A,oe,_]),nt=t=>{ve(a=>{const n=new Set(a);return n.has(t)?n.delete(t):n.add(t),n})},Qt=()=>{const t=o.map(n=>n.id),a=t.length>0&&t.every(n=>Z.has(n));ve(a?new Set:new Set(t))},tt=t=>{if(t==="clear"){ve(new Set);return}const a=o.filter(n=>t==="functional"?n.status==="جيدة"||n.status==="functional":t==="attention"?n.status!=="جيدة"&&n.status!=="functional":xe(n));ve(new Set(a.map(n=>n.id)))},rt=t=>{t==="official_a5"?(H("filled"),J("A5"),X("both"),qe("color"),ue("compact"),ye(!0),re(!0),ie(1)):t==="eco_dual"?(H("filled"),J("A4_DUAL"),X("both"),qe("grayscale"),ue("compact"),Se("front_then_back")):t==="front_audit"?(H("filled"),J("A4"),X("front"),qe("color"),re(!0),Ae("full"),Ie(!0)):t==="blank_batch"&&(H("blank"),se("single"),J("A5"),X("both"),Ve("dotted"),ue("compact"),ie(10))},Lt=async()=>{const t=F||"2025/2026",a=Z.size>0?j:o.filter(n=>{var p;return!((p=n.decennialReview)!=null&&p.trim())});if(a.length!==0){ze(!0);try{await Promise.all(a.map(p=>kt(p.id,{decennialReview:t})));const n=new Set(a.map(p=>p.id));B(p=>p.map(C=>n.has(C.id)?{...C,decennialReview:t}:C))}catch(n){console.error("Bulk decennial review update failed:",n)}finally{ze(!1)}}},Tt=t=>{const a=j.findIndex(n=>n.id===t.id);W(a>=0?a:0),je(t.id),d(t),se("single"),H("filled"),T(!0)},ft=()=>{d(null),se("all"),H("filled"),W(0),T(!0)},Ut=()=>{d(null),se("single"),H("blank"),W(0),T(!0)},qt=()=>{d(null),se("single"),H(o.length>0?"filled":"blank"),W(0),T(!0)},gt=()=>{L({title:"سجل بطاقات الجرد العام للوسائل والتجهيزات التعليمية",subtitle:`${k} • ${Te(N,S)} • السنة الدراسية: ${F||"2025/2026"}`,type:"table",headers:["#","رقم الجرد العام","تعيين الشيء / التجهيز","الجرد التأسيسي","المراجعة العشرية","الكمية","المصدر / الممون","الموقع والمقر","الحالة الوظيفية","ملاحظات"],rows:o.map((t,a)=>[a+1,t.serialNumber,t.name,t.foundationalInventory||"—",t.decennialReview||"—",t.totalQuantity,t.supplier||"—",t.location||"مخبر الوسائل",t.status,t.notes||"—"]),suggestedOrientation:"landscape"})},Vt=()=>{try{const t=j.map((p,C)=>({الرقم:C+1,"رقم الجرد العام":p.serialNumber,"تعيين الشيء":p.name,"الجرد التأسيسي":p.foundationalInventory||"—","المراجعة العشرية":p.decennialReview||"—",الكمية:p.totalQuantity,"المصدر / الممون":p.supplier||"—","مكان الحفظ والموقع":p.location||"—","الحالة الوظيفية":p.status,ملاحظات:p.notes||"—"})),a=Oe.json_to_sheet(t);a["!cols"]=[{wch:8},{wch:16},{wch:32},{wch:16},{wch:16},{wch:10},{wch:26},{wch:22},{wch:16},{wch:28}];const n=Oe.book_new();Oe.book_append_sheet(n,a,"سجل بطاقات الجرد"),_t(n,`سجل_بطاقات_الجرد_${N||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.xlsx`)}catch(t){console.error("Excel export error:",t)}},st=async(t=A,a)=>{if(se(t),a)d(a);else if(t==="single"&&ce){const n=j.find(p=>p.id===ce);n&&d(n)}else t==="single"&&j[v]?d(j[v]):d(null);et(!0);try{const n=C=>({...C,fichier:Y.fichier.trim()||void 0,section:Y.section.trim()||void 0,affectation:Y.affectation.trim()||void 0});let p=[];if(_==="blank")p=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...Y.fichier.trim()?{fichier:Y.fichier.trim()}:{},...Y.section.trim()?{section:Y.section.trim()}:{},...Y.affectation.trim()?{affectation:Y.affectation.trim()}:{}}];else if(t==="table"||t==="all")p=j.map(n);else{const C=ce?j.find(E=>E.id===ce):null,m=a||C||(j[v]?j[v]:z||j[0]);p=m?[n(m)]:[]}await Mt({items:p,paperFormat:h,printSides:Q,printScope:_==="blank"?"single":t,cardTemplate:We,directorate:k,schoolName:N,commune:S,academicYear:F,includeOfficialHeader:me,includeQrCode:te,includeSupervisorStamp:pe,colorMode:he,isEconomical:he==="grayscale",copies:oe,lineStyle:Ee,financialTableHeight:Ce,duplexOrder:fe,qrPayloadMode:Ne,includePageFooter:_e,printFontScale:Be})}catch(n){console.warn("Iframe print error, falling back to window.print():",n),setTimeout(()=>{window.print()},100)}finally{et(!1)}},yt=Re[v]||Re[0]||z,ke=({field:t})=>P!==t?e.jsx(mr,{size:14,className:"opacity-30 group-hover:opacity-100 transition-opacity"}):y==="asc"?e.jsx(hr,{size:14}):e.jsx($t,{size:14});if(K)return e.jsx("div",{className:"flex items-center justify-center min-h-[400px]",children:e.jsx("div",{className:"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"})});const Bt=A==="single"?z?[z]:yt?[yt]:[]:Re;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"hidden print:block font-sans rtl",dir:"rtl",children:[e.jsx("style",{children:`
            @media print {
              @page {
                ${h==="A5"?"size: A5 portrait; margin: 4mm;":A==="table"?"size: A4 landscape; margin: 8mm;":"size: A4 portrait; margin: 6mm;"}
              }

              *, *::before, *::after {
                box-sizing: border-box !important;
                overflow: visible !important;
                scrollbar-width: none !important;
              }

              html, body {
                background: white !important;
                color: #000 !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: visible !important;
                scrollbar-width: none !important;
                -ms-overflow-style: none !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                font-family: 'Cairo', 'Amiri', system-ui, -apple-system, sans-serif !important;
              }

              ::-webkit-scrollbar {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
              }

              .no-print, .no-print * {
                display: none !important;
              }

              /* A4 Full Card Styling */
              .pcard-a4 {
                background: white;
                border: 2px solid #000;
                padding: 5.5mm 6.5mm;
                width: 100%;
                box-sizing: border-box;
                min-height: 276mm;
                max-height: 280mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                overflow: visible !important;
                margin: 0 auto;
                page-break-after: always;
                break-after: page;
                page-break-inside: avoid;
                break-inside: avoid;
              }

              /* A5 Official Standard Card */
              .pcard-a5 {
                background: white;
                border: 1.5px solid #000;
                padding: 3.5mm 4.5mm;
                width: 100%;
                box-sizing: border-box;
                min-height: 198mm;
                max-height: 200mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                overflow: visible !important;
                margin: 0 auto;
                page-break-after: always;
                break-after: page;
                page-break-inside: avoid;
                break-inside: avoid;
              }

              /* A4 Dual Cards (2 cards on A4 with cut line) */
              .pcard-dual-wrapper {
                height: 280mm;
                max-height: 282mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                page-break-after: always;
                break-after: page;
                page-break-inside: avoid;
                break-inside: avoid;
                box-sizing: border-box;
                overflow: visible !important;
              }

              .pcard-dual {
                background: white;
                border: 1.5px solid #000;
                padding: 3mm 4mm;
                width: 100%;
                box-sizing: border-box;
                height: 135mm;
                max-height: 136mm;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                overflow: visible !important;
              }

              .dual-cut-line {
                text-align: center;
                font-size: 8pt;
                color: #555;
                border-top: 1px dashed #777;
                margin: 2mm 0;
                padding-top: 1mm;
              }

              .pcard:last-child, .pcard-a4:last-child, .pcard-a5:last-child, .pcard-dual-wrapper:last-child {
                page-break-after: avoid !important;
                break-after: avoid !important;
              }

              /* Common Official Card Components */
              .official-table {
                width: 100%;
                border-collapse: collapse;
                border: 1.5px solid #000;
                table-layout: fixed;
              }

              .official-table th {
                background: #f1f3f0 !important;
                color: #000 !important;
                border: 1px solid #000;
                font-weight: 800;
                text-align: center;
                padding: 2px 4px;
              }

              .official-table td {
                border: 1px solid #000;
                padding: 2px 4px;
                text-align: center;
              }

              .underlined-field {
                border-bottom: 1px dotted #444;
                display: inline-block;
                padding: 0 4px;
                font-weight: 700;
              }
            }
          `}),A==="table"?e.jsxs("div",{className:"w-full text-black",children:[e.jsx("div",{className:"border-b-2 border-black pb-3 mb-4",children:e.jsxs("div",{className:"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 text-xs font-bold leading-tight",children:[e.jsxs("div",{className:"text-right",children:[k,e.jsx("br",{}),Te(N,S),e.jsx("br",{}),"مخبر الوسائل التعليمية والعلوم"]}),e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-sm font-black whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("div",{className:"text-xs font-bold",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"text-base font-black mt-1 underline decoration-double",children:"سجل بطاقات الجرد العام للوسائل التعليمية"})]}),e.jsxs("div",{className:"text-left text-xs font-bold",children:["السنة الدراسية: ",F||"2025/2026",e.jsx("br",{}),"تاريخ الطباعة: ",new Date().toLocaleDateString("ar-DZ"),e.jsx("br",{}),"عدد التجهيزات: ",Re.length]})]})}),e.jsxs("table",{className:"w-full border-collapse border-2 border-black text-[9pt]",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-gray-100 font-bold border-b-2 border-black",children:[e.jsx("th",{className:"border border-black p-1 text-center w-8",children:"رقم"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"رقم الجرد"}),e.jsx("th",{className:"border border-black p-1 text-right",children:"تعيين الجهاز / المادة"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"الجرد التأسيسي"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"المراجعة العشرية"}),e.jsx("th",{className:"border border-black p-1 text-center w-12",children:"الكمية"}),e.jsx("th",{className:"border border-black p-1 text-center w-28",children:"الممون / المصدر"}),e.jsx("th",{className:"border border-black p-1 text-center w-20",children:"الحالة"}),e.jsx("th",{className:"border border-black p-1 text-right w-40",children:"ملاحظات"})]})}),e.jsx("tbody",{children:Re.map((t,a)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:a+1}),e.jsx("td",{className:"border border-black p-1 text-center font-black",children:t.serialNumber}),e.jsx("td",{className:"border border-black p-1 text-right font-bold",children:t.name}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.decennialReview||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-semibold",children:t.status}),e.jsx("td",{className:"border border-black p-1 text-right text-[8pt]",children:t.notes||"—"})]},t.id))})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-6 text-center text-xs font-bold mt-8 pt-4 border-t-2 border-black",children:[e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"مسؤول المخبر الرئيسي"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"رئيس المؤسسة (المدير)"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]})]})]}):e.jsx("div",{children:Bt.map(t=>{var vt,Nt;const a=_==="blank"||!((vt=t.name)!=null&&vt.trim())&&!((Nt=t.serialNumber)!=null&&Nt.trim()),n=Y.fichier.trim()||(a?"":ut(t.name)),p=Y.section.trim()||(a?"":"مخبر العلوم / Labo Sciences"),C=Y.affectation.trim()||t.location||"",m=t.price?Number(String(t.price).replace(/[^\d.]/g,"")):NaN,E=!a&&!Number.isNaN(m)&&m>0&&t.totalQuantity>0?`${Math.round(m*t.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—",Qe=Ee==="solid"?"border-solid":"border-dotted";return e.jsxs($e.Fragment,{children:[(Q==="both"||Q==="front")&&e.jsx("div",{className:h==="A5"?"pcard-a5":"pcard-a4",children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[me&&e.jsxs("div",{className:"border-b-2 border-[#2b3d22] pb-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.8pt] font-bold",children:[e.jsxs("div",{className:"text-right truncate",children:[k," — ",Te(N,S)]}),e.jsx("div",{className:"text-center font-black text-[#2b3d22] whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية · وزارة التربية الوطنية"}),e.jsx("div",{className:"text-left truncate",children:"مخبر الوسائل التعليمية والعلوم"})]}),e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsx("div",{className:"text-[9.5pt] font-black",children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"border border-black px-2.5 py-2 text-[7.5pt] font-bold bg-white space-y-1.5",children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${Qe} border-gray-600 text-center font-mono font-black`,children:a?"":t.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${Qe} border-gray-600 text-center font-mono font-black`,children:a?"":t.decennialReview||""})]})]}),e.jsxs("div",{className:"grid grid-cols-4 border border-black text-center divide-x divide-x-reverse divide-black",children:[e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["الفهرس",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Fichier"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1 text-[7pt] font-black",children:n||"............"})]}),e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["الفرع",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Section"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1 text-[7pt] font-black",children:p||"............"})]}),e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1 text-[9pt] font-black font-mono",children:a?"............":t.serialNumber})]}),e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["ختم المؤسسة",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Cachet de l'établissement"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1",children:te&&!a?e.jsx(ht,{value:`DZ-EDU-DIDACTIC:${t.serialNumber}:${t.name}`,size:28}):e.jsx("span",{className:"text-[6pt] text-gray-500",children:"الختم الرسمي / Cachet"})})]})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center font-black text-[9.5pt]",children:a?e.jsx("div",{className:`w-full border-b ${Qe} border-gray-600 h-4`}):t.name})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"Spécifications techniques"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center text-[7.5pt] font-semibold",children:a?e.jsx("div",{className:`w-full border-b ${Qe} border-gray-600 h-4`}):t.notes||""})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["تاريخ الدخول",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:"border border-black p-1 w-[9%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["سعر الوحدة",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"P.U."})]}),e.jsxs("th",{className:"border border-black p-1 w-[16%]",children:["المبلغ",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:"border border-black p-1 w-[23%]",children:["الممون",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:["التخصيص",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!a&&e.jsxs("tr",{className:"border-b border-black font-bold tabular-nums h-6",children:[e.jsx("td",{className:"border border-black p-1",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 font-black",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1",children:t.price?`${t.price} دج`:"—"}),e.jsx("td",{className:"border border-black p-1 font-black",children:E}),e.jsx("td",{className:"border border-black p-1",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1",children:C||"مخبر الوسائل التعليمية"})]}),[...Array(a?5:4)].map((lt,Le)=>e.jsxs("tr",{className:"border-b border-black h-6",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Le))]})]})]})}),(Q==="both"||Q==="back")&&e.jsx("div",{className:h==="A5"?"pcard-a5":"pcard-a4",children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsxs("div",{className:"text-[9.5pt] font-black",children:["بطاقة جرد الوسائل التعليمية ",!a&&`(${t.serialNumber})`]}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-1 w-[22%]",children:"التاريخ / Date"}),e.jsx("th",{className:"border border-black p-1 w-[50%]",children:"اسم الموظف المسؤول / Nom de l'agent responsable"}),e.jsx("th",{className:"border border-black p-1 w-[28%]",children:"الإمضاء / Signature"})]})}),e.jsx("tbody",{children:[...Array(h==="A4"?8:6)].map((lt,Le)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Le))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["التعيين الجديد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(h==="A4"?6:5)].map((lt,Le)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Le))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Observation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(h==="A4"?6:5)].map((lt,Le)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Le))})]})]}),e.jsx("div",{className:"text-[6pt] text-gray-700 border-t border-black pt-1 text-center",children:"بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique"})]})})]},t.id)})})]}),e.jsxs("div",{className:"max-w-7xl mx-auto p-4 md:p-8 bg-surface shadow-2xl rounded-[40px] my-8 font-sans transition-all duration-500 no-print",dir:u.language==="ar"?"rtl":"ltr",children:[e.jsxs("header",{className:"border-b-4 border-double border-primary/20 pb-6 mb-8",children:[e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 text-sm font-bold text-on-surface/85",children:[e.jsxs("div",{className:"space-y-1 text-center md:text-start leading-relaxed",children:[e.jsx("p",{className:"font-black text-on-surface",children:k!=null&&k.trim().startsWith("مديرية")?k.trim():`${s("inventory_cards.directorate_label","مديرية التربية لولاية:")} ${k||""}`.trim()}),e.jsx("p",{className:"font-bold text-on-surface/80",children:Te(N,S)}),e.jsx("p",{className:"text-xs font-bold text-secondary",children:"مخبر الوسائل التعليمية والعلوم"})]}),e.jsxs("div",{className:"flex flex-col items-center justify-center text-center order-first md:order-none",children:[e.jsx("p",{className:"text-lg sm:text-xl font-black text-primary tracking-tight whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-sm sm:text-base font-bold text-on-surface/90 mt-0.5",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"mt-3 flex items-center justify-center",children:e.jsx("img",{src:q,alt:"شعار المؤسسة",referrerPolicy:"no-referrer",onError:()=>I(ot),className:"h-16 w-16 object-contain"})})]}),e.jsxs("div",{className:"space-y-1 text-center md:text-end leading-relaxed",children:[e.jsxs("p",{className:"text-on-surface/80",children:[s("inventory_cards.academic_year","السنة الدراسية:")," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:F||"2025/2026"})]}),e.jsxs("p",{className:"text-xs text-secondary",children:["إجمالي التجهيزات المسجلة:"," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:$.length})]})]})]}),e.jsx("div",{className:"mt-6 pt-5 border-t border-primary/15 text-center",children:e.jsx("h2",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:s("inventory_cards.registry_title","سجل بطاقات الجرد - مخبر الوسائل التعليمية")})})]}),e.jsxs("div",{className:"mb-6 no-print rounded-2xl border border-sky-200 dark:border-sky-800/50 bg-sky-50/70 dark:bg-sky-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3",children:[e.jsx("div",{className:"text-xs sm:text-sm font-bold text-sky-950 dark:text-sky-100",children:"تنبيه تنظيمي: الزجاجيات المخبرية لا تخضع لبطاقات الجرد الدائم (تم استبعادها تلقائياً من هذا السجل)، ولديها بطاقات مخزون خاصة مثل المواد الكيميائية."}),e.jsx("button",{type:"button",onClick:()=>Me(wt.GLASSWARE_STORE),className:"px-4 py-2 rounded-xl bg-primary text-white text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:"فتح مخزن الزجاجيات وبطاقات المخزون"})]}),e.jsxs("div",{className:"flex flex-wrap justify-between items-center gap-4 mb-6 no-print",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[e.jsxs("button",{onClick:()=>Me(wt.EQUIPMENT),className:"group flex items-center gap-2 px-5 py-3.5 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer",children:[e.jsx(or,{size:18,className:"group-hover:rotate-90 transition-transform duration-300"}),s("inventory_cards.btn_add_equipment","إضافة تجهيز")]}),e.jsxs("button",{onClick:()=>Ge(t=>!t),className:x("group flex items-center gap-2.5 px-5 py-3.5 rounded-2xl font-black shadow-lg transition-all text-sm cursor-pointer border-2",ae?"bg-amber-600 text-white border-amber-500 shadow-amber-600/30 scale-[1.02]":"bg-surface-container-high hover:bg-surface-container-highest text-primary border-primary/20 hover:border-primary/40 shadow-sm"),title:"فتح وإغلاق لوحة خيارات وإعدادات الطباعة الرسمية",children:[e.jsx(xt,{size:18,className:x("transition-transform duration-300",ae&&"rotate-90")}),e.jsx("span",{children:"خيارات الطباعة"}),e.jsxs("span",{className:x("text-[10px] px-2 py-0.5 rounded-full font-bold",ae?"bg-white/25 text-white":"bg-primary/10 text-primary"),children:[h," • ",he==="color"?"ملون":he==="grayscale"?"رمادي":"أبيض/أسود"]}),e.jsx($t,{size:14,className:x("transition-transform duration-300",ae&&"rotate-180")})]}),e.jsxs("button",{onClick:ft,className:"flex items-center gap-2 px-5 py-3.5 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-black shadow-lg shadow-amber-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer",title:"معاينة نموذج البطاقة وتنسيقها في نافذة مخصصة",children:[e.jsx(at,{size:18}),e.jsx("span",{children:"معاينة نموذج الطباعة"})]}),e.jsxs("button",{onClick:()=>st(A),disabled:De,className:"flex items-center gap-2 px-5 py-3.5 bg-secondary hover:bg-secondary-dim text-white rounded-2xl font-black shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer disabled:opacity-50",title:"طباعة بطاقات الجرد مباشرة بالإعدادات المحددة",children:[De?e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}):e.jsx(Ue,{size:18}),e.jsx("span",{children:s("inventory_cards.btn_print_cards","طباعة بطاقات الجرد")})]}),e.jsxs("button",{onClick:Ut,className:"flex items-center gap-2 px-4 py-3.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 rounded-2xl font-black shadow-sm transition-all text-xs cursor-pointer whitespace-nowrap shrink-0",title:"طباعة استمارة بطاقة جرد فارغة للملء اليدوي",children:[e.jsx(zt,{size:16}),e.jsx("span",{children:"استمارة فارغة"})]}),e.jsxs("button",{type:"button",onClick:qt,className:"flex items-center gap-2 px-4 py-3.5 bg-primary/10 hover:bg-primary/15 text-primary border border-primary/25 rounded-2xl font-black shadow-xs transition-all text-xs cursor-pointer whitespace-nowrap shrink-0",title:"فتح نموذج بطاقة جرد الوسائل التعليمية المزدوج اللغة (عربي / فرنسي - Recto/Verso)",children:[e.jsx(Ke,{size:16}),e.jsx("span",{children:"بطاقة جرد الوسائل التعليمية (عربي/فرنسي)"})]}),e.jsxs("button",{onClick:gt,className:"flex items-center gap-2 px-4 py-3.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-2xl font-black shadow transition-all text-xs cursor-pointer",title:"معاينة وطباعة السجل الإجمالي كجدول رسمي A4 أفقي",children:[e.jsx(Ye,{size:16}),e.jsx("span",{children:"السجل كجدول"})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-3 flex-1 max-w-xl justify-end",children:[e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-2xl border border-primary/20 shadow-inner",title:"فرز وتنسيق سجل بطاقات الجرد حسب رقم الجرد، التسمية، الجرد التأسيسي، أو الكمية",children:[e.jsx(ir,{size:16,className:"text-primary shrink-0"}),e.jsxs("select",{className:"bg-transparent border-none text-xs font-black text-primary focus:ring-0 cursor-pointer py-1",value:`${P}_${y}`,onChange:t=>{const a=t.target.value,[n,p]=a.split("_");g(n),ne(p)},children:[e.jsx("option",{value:"serialNumber_asc",children:"الترتيب: رقم الجرد (تصاعدي 1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"الترتيب: رقم الجرد (تنازلي 99 ← 1)"}),e.jsx("option",{value:"name_asc",children:"الترتيب: التسمية (أبجدياً أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"الترتيب: التسمية (أبجدياً ي ← أ)"}),e.jsx("option",{value:"foundationalInventory_desc",children:"الترتيب: الجرد التأسيسي (الأحدث أولاً)"}),e.jsx("option",{value:"foundationalInventory_asc",children:"الترتيب: الجرد التأسيسي (الأقدم أولاً)"}),e.jsx("option",{value:"totalQuantity_desc",children:"الترتيب: الكمية (من الأكبر إلى الأصغر)"}),e.jsx("option",{value:"totalQuantity_asc",children:"الترتيب: الكمية (من الأصغر إلى الأكبر)"}),e.jsx("option",{value:"supplier_asc",children:"الترتيب: الممون"}),e.jsx("option",{value:"status_asc",children:"الترتيب: الحالة الوظيفية"})]})]}),e.jsxs("div",{className:"relative flex-1 min-w-[220px] max-w-sm group",children:[e.jsx(cr,{className:x("absolute top-1/2 -translate-y-1/2 text-primary/40 group-focus-within:text-primary transition-colors",u.language==="ar"?"right-5":"left-5"),size:18}),e.jsx("input",{type:"text",placeholder:s("inventory_cards.search_placeholder","بحث في السجل بالرقم أو التعيين أو الممون..."),className:x("w-full py-3.5 bg-surface-container-low border-2 border-transparent focus:border-primary/20 focus:bg-surface rounded-2xl font-bold text-xs md:text-sm shadow-inner transition-all outline-none",u.language==="ar"?"pr-12 pl-4":"pl-12 pr-4"),value:l,onChange:t=>i(t.target.value)})]})]})]}),e.jsx(dt,{children:ae&&e.jsx(bt.div,{initial:{opacity:0,height:0,y:-10},animate:{opacity:1,height:"auto",y:0},exit:{opacity:0,height:0,y:-10},transition:{duration:.25},className:"overflow-hidden mb-8 no-print",children:e.jsxs("div",{className:"bg-gradient-to-br from-surface-container-low to-surface-container p-5 md:p-6 rounded-3xl border-2 border-amber-500/30 shadow-xl space-y-6",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25",children:e.jsx(xt,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-base font-black text-primary",children:"لوحة خيارات وإعدادات الطباعة الذكية"}),e.jsxs("p",{className:"text-xs text-on-surface/65 font-medium mt-0.5 tabular-nums",children:[Z.size>0?`نطاق مخصص: ${j.length} تجهيز محدد`:l.trim()?`تصفية نشطة: "${l}" · ${j.length} من ${$.length}`:`${j.length} تجهيز جاهز من أصل ${$.length}`," · ",G.pagesCount," صفحة (",G.sheetsNeeded," ورقة طباعة)"]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>rt("official_a5"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A5 رسمي"}),e.jsx("button",{type:"button",onClick:()=>rt("eco_dual"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>rt("front_audit"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"مراجعة أمامية + QR شامل"}),e.jsx("button",{type:"button",onClick:()=>rt("blank_batch"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-amber-500/15 hover:text-amber-800 border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"10 استمارات فارغة"}),e.jsxs("button",{type:"button",onClick:M,className:"px-3 py-1.5 rounded-lg text-xs font-black bg-surface hover:bg-surface-container text-primary border border-primary/20 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"فتح إعدادات الطباعة العامة للمؤسسة والشعار",children:[e.jsx(dr,{size:14}),e.jsx("span",{children:"إعدادات المؤسسة"})]}),e.jsx("button",{type:"button",onClick:()=>Ge(!1),className:"p-2 rounded-xl text-on-surface/50 hover:text-on-surface hover:bg-surface transition-colors cursor-pointer",title:"إخفاء لوحة خيارات الطباعة",children:e.jsx(Pt,{size:18})})]})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(It,{size:14}),e.jsx("span",{children:"1. نطاق الطباعة من الصفحة:"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60",children:[o.length," تجهيز"]})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"all",label:`البطاقات المعروضة (${o.length})`,icon:it},{id:"single",label:"بطاقة تجهيز محددة",icon:Ke},{id:"table",label:"جدول السجل العام (A4 أفقي)",icon:Ye}].map(t=>e.jsxs("button",{type:"button",onClick:()=>{se(t.id),t.id==="table"&&(H("filled"),J("A4")),t.id==="single"&&!ce&&o[0]&&je(o[0].id)},className:x("w-full p-2.5 rounded-xl text-right text-xs font-black border transition-all flex items-center justify-between cursor-pointer",A===t.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(t.icon,{size:14}),e.jsx("span",{children:t.label})]}),A===t.id&&e.jsx(mt,{size:14})]},t.id))}),A==="single"&&_==="filled"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("label",{className:"text-[11px] font-bold text-on-surface/70 block",children:"اختر التجهيز من القائمة:"}),e.jsx("select",{value:ce||((jt=o[0])==null?void 0:jt.id)||"",onChange:t=>{je(t.target.value);const a=o.find(n=>n.id===t.target.value);a&&d(a)},className:"w-full p-2 bg-surface-container-low rounded-xl border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer",children:o.map((t,a)=>e.jsxs("option",{value:t.id,children:[t.serialNumber," — ",t.name," (",t.totalQuantity,")"]},t.id||a))})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"تصفية التجهيزات حسب الحالة:"}),e.jsx("div",{className:"grid grid-cols-2 gap-1 text-[10px]",children:[{id:"all",label:`الكل (${$.length})`},{id:"functional",label:`جيدة (${r.good})`},{id:"maintenance",label:`صيانة (${r.maintenance})`},{id:"broken",label:`عاطلة (${r.broken})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Fe(t.id),className:x("py-1.5 px-2 rounded-lg font-bold border transition-all text-center cursor-pointer",ee===t.id?"bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/60"),children:t.label},t.id))})]})]}),e.jsx("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:A==="table"?e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Ye,{size:14}),e.jsx("span",{children:"2. تخطيط جدول السجل العام:"})]}),e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1.5 text-[11px]",children:[e.jsx("div",{className:"font-black text-primary",children:"مقاس A4 أفقي (Landscape)"}),e.jsx("p",{className:"text-on-surface/70 leading-relaxed",children:"يطبع الأعمدة التسعة الظاهرة في سجل الصفحة (رقم التسجيل، تاريخ التكفل، التعيين، الممون، القيمة، الموقع، الخروج، الملاحظات) وفق الترتيب والبحث الحالي."}),e.jsxs("div",{className:"pt-1 font-bold text-on-surface/80",children:["عدد السطور الجاهزة: ",e.jsx("span",{className:"font-mono text-primary",children:o.length})," سطر"]})]})]}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"pb-1 border-b border-outline/10",children:e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Ke,{size:14}),e.jsx("span",{children:"2. مقاس الورق (بطاقة الوسائل التعليمية):"})]})}),e.jsx("div",{className:"space-y-1.5",children:[{id:"A5",label:"A5 قياسي (148×210 mm)",desc:"المقاس الرسمي المعتمد للبطاقة الفردية"},{id:"A4",label:"A4 كامل (210×297 mm)",desc:"صفحة كاملة بخط وجداول موسعة"},{id:"A4_DUAL",label:"A4 مزدوج (بطاقتان/ورقة)",desc:"بطاقتان A5 في الورقة مع خط قص"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>J(t.id),className:x("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",h===t.id?"bg-primary/10 border-primary text-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),h===t.id&&e.jsx(mt,{size:14})]}),e.jsx("p",{className:"text-[10px] text-on-surface/50 font-medium mt-0.5",children:t.desc})]},t.id))}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"أوجه الطباعة:"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"both",label:"الوجهان"},{id:"front",label:"الأمامي"},{id:"back",label:"الخلفي"}].map(t=>e.jsx("button",{type:"button",onClick:()=>X(t.id),className:x("py-1.5 px-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer",Q===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:t.label},t.id))})]})]})}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(br,{size:14}),e.jsx("span",{children:"3. نمط التعبئة والألوان والنسخ:"})]}),A!=="table"&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>H("filled"),className:x("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",_==="filled"?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"معبأة من السجل"}),e.jsx("button",{type:"button",onClick:()=>H("blank"),className:x("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",_==="blank"?"bg-amber-600 text-white border-amber-600":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"استمارة فارغة"})]}),A!=="table"&&_==="blank"&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>Ve("dotted"),className:x("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",Ee==="dotted"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>Ve("solid"),className:x("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",Ee==="solid"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر متصلة (___)"})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"color",label:"ملون رسمي",badge:"عالي الجودة"},{id:"grayscale",label:"تدرج رمادي (اقتصادي)",badge:"Eco"},{id:"bw",label:"أبيض وأسود للنسخ",badge:"نسخ سريع"}].map(t=>e.jsx("button",{type:"button",onClick:()=>qe(t.id),className:x("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",he===t.id?"bg-amber-500/15 border-amber-600 text-amber-900 dark:text-amber-200 shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),e.jsx("span",{className:"text-[9px] px-1.5 py-0.5 rounded bg-surface border border-outline/10 font-bold",children:t.badge})]})},t.id))}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70",children:"عدد النسخ:"}),e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>ie(t=>Math.max(1,t-1)),className:"w-7 h-7 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"-"}),e.jsx("span",{className:"w-8 text-center font-mono font-black text-xs",children:oe}),e.jsx("button",{type:"button",onClick:()=>ie(t=>t+1),className:"w-7 h-7 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"+"})]})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(xr,{size:14}),e.jsx("span",{children:A==="table"?"4. توثيق السجل الإجمالي:":"4. حقول وتوثيق البطاقة المزدوجة:"})]}),e.jsxs("div",{className:"space-y-2 text-xs font-bold text-on-surface/80",children:[A!=="table"&&e.jsxs(e.Fragment,{children:[e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"الترويسة الرسمية للجمهورية"}),e.jsx("input",{type:"checkbox",checked:me,onChange:t=>ye(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(Rt,{size:13,className:"text-primary"}),e.jsx("span",{children:"رمز QR في خانة ختم المؤسسة"})]}),e.jsx("input",{type:"checkbox",checked:te,onChange:t=>re(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),A!=="table"&&e.jsxs("div",{className:"pt-1 space-y-1.5 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[10.5px] font-black text-primary",children:"ارتفاع جدول القيد المالي:"}),e.jsx("div",{className:"flex items-center gap-1",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(t=>e.jsx("button",{type:"button",onClick:()=>ue(t.id),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer transition-colors",Ce===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"),children:t.label},t.id))})]}),e.jsx("span",{className:"text-[10.5px] font-black text-primary block pt-1",children:"تعبئة افتراضية لشريط الترقيم والتخصيص:"}),e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier (اختياري)",value:Y.fichier,onChange:t=>de(a=>({...a,fichier:t.target.value})),className:"w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section (اختياري)",value:Y.section,onChange:t=>de(a=>({...a,section:t.target.value})),className:"w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation (اختياري)",value:Y.affectation,onChange:t=>de(a=>({...a,affectation:t.target.value})),className:"w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"})]}),A!=="table"&&e.jsxs("div",{className:"pt-1.5 space-y-1.5 border-t border-outline/10",children:[Q==="both"&&e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[10.5px] font-bold text-on-surface/75",children:"ترتيب الوجهين:"}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Se("interleaved"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",fe==="interleaved"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),children:"متسلسل"}),e.jsx("button",{type:"button",onClick:()=>Se("front_then_back"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",fe==="front_then_back"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),title:"الأوجه الأمامية أولاً ثم الخلفية للطباعة اليدوية على وجهين",children:"يدوي (أمام ← خلف)"})]})]}),te&&e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[10.5px] font-bold text-on-surface/75",children:"تفاصيل QR:"}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Ae("short"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",Ne==="short"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),children:"مختصر"}),e.jsx("button",{type:"button",onClick:()=>Ae("full"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",Ne==="full"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),children:"شامل"})]})]}),e.jsxs("label",{className:"flex items-center justify-between p-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer text-[11px]",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة"}),e.jsx("input",{type:"checkbox",checked:_e,onChange:t=>Ie(t.target.checked),className:"rounded text-primary focus:ring-primary h-3.5 w-3.5"})]})]}),A==="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary transition-colors cursor-pointer",children:[e.jsx("span",{children:"خانة الناظر (التوقيع والختم)"}),e.jsx("input",{type:"checkbox",checked:pe,onChange:t=>Ze(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]})]}),e.jsxs("div",{className:"pt-4 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsxs("button",{type:"button",onClick:()=>{W(0),T(!0)},className:"px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md shadow-amber-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer",children:[e.jsx(at,{size:15}),e.jsx("span",{children:"معاينة وتنسيق نموذج الطباعة"})]}),e.jsxs("button",{type:"button",onClick:()=>st(A),disabled:De,className:"px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white font-black text-xs shadow-md shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:[De?e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}):e.jsx(Ue,{size:15}),e.jsx("span",{children:"طباعة فورية بالإعدادات الحالية"})]}),e.jsxs("button",{type:"button",onClick:gt,className:"px-4 py-2.5 rounded-xl bg-surface text-on-surface border border-outline/20 font-black text-xs hover:bg-surface-container hover:text-primary transition-all flex items-center gap-1.5 cursor-pointer shadow-xs",title:"معاينة وطباعة السجل كجدول رسمي A4 أفقي",children:[e.jsx(Ye,{size:15}),e.jsx("span",{children:"معاينة السجل الموحدة"})]}),e.jsxs("button",{type:"button",onClick:Vt,className:"px-4 py-2.5 rounded-xl bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 font-black text-xs hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs",title:"تصدير بيانات السجل إلى ملف Excel",children:[e.jsx(Dt,{size:15}),e.jsx("span",{children:"تصدير Excel"})]})]}),e.jsxs("div",{className:"text-xs font-bold text-on-surface/60 tabular-nums",children:[_==="blank"?"استمارة فارغة":`${j.length} تجهيز`," · ",G.pagesCount," صفحة (",G.sheetsNeeded," ورقة) · ",A==="table"?"جدول A4 أفقي":`بطاقة الوسائل (${h})`]})]})]})})}),e.jsx("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 no-print",children:[{label:s("inventory_cards.stat_total","إجمالي بطاقات الجرد"),value:r.total,color:"border-primary",icon:it},{label:s("inventory_cards.stat_good","في حالة جيدة"),value:r.good,color:"border-success",icon:pt},{label:s("inventory_cards.stat_maintenance","تحتاج صيانة"),value:r.maintenance,color:"border-warning",icon:pt},{label:s("inventory_cards.stat_broken","عاطلة / مفقودة"),value:r.broken,color:"border-error",icon:pr}].map((t,a)=>e.jsxs("div",{className:x("p-5 bg-surface-container-low rounded-3xl border-t-4 shadow-sm hover:shadow transition-all",t.color),children:[e.jsxs("div",{className:"flex justify-between items-center mb-2",children:[e.jsx(t.icon,{size:20,className:"text-on-surface/40"}),e.jsx("div",{className:"text-2xl font-black text-on-surface",children:t.value})]}),e.jsx("div",{className:"text-xs font-black text-on-surface/60",children:t.label})]},a))}),e.jsxs("div",{className:"mb-4 space-y-3 no-print",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 p-3 bg-surface-container-low rounded-2xl border border-outline/10",children:[e.jsx("div",{className:"flex flex-wrap items-center gap-1 bg-surface p-1 rounded-xl border border-outline/10",children:[{id:"all",label:`الكل (${r.total})`},{id:"functional",label:`جيدة (${r.good})`},{id:"maintenance",label:`صيانة (${r.maintenance})`},{id:"broken",label:`عاطلة (${r.broken})`},{id:"incomplete",label:`بيانات ناقصة (${r.incomplete})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Fe(t.id),className:x("px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums",ee===t.id?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"),children:t.label},t.id))}),e.jsxs("div",{className:"flex flex-wrap items-center gap-4 text-xs text-on-surface/75 font-bold tabular-nums",children:[e.jsxs("span",{children:["الوحدات: ",e.jsx("strong",{className:"text-primary font-mono",children:r.totalUnits})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["القيمة: ",e.jsx("strong",{className:"text-primary font-mono",children:r.totalValue>0?`${Math.round(r.totalValue).toLocaleString("ar-DZ")} دج`:"—"})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["الطباعة: ",e.jsxs("strong",{className:"text-primary font-mono",children:[G.pagesCount," ص / ",G.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>V("compact"),className:x("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",O==="compact"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"جدول مضغوط"}),e.jsx("button",{type:"button",onClick:()=>V("comfortable"),className:x("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",O==="comfortable"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"مريح"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface rounded-2xl border border-outline/10 text-xs",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"font-black text-primary tabular-nums",children:Z.size>0?`تم تحديد ${Z.size} تجهيز للطباعة`:"تحديد ذكي للطباعة السريعة:"}),e.jsx("button",{type:"button",onClick:()=>tt("functional"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-primary/10 text-on-surface/80 hover:text-primary font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"الصالحة فقط"}),e.jsx("button",{type:"button",onClick:()=>tt("attention"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-amber-500/15 text-on-surface/80 hover:text-amber-800 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"تحتاج صيانة / عاطلة"}),e.jsxs("button",{type:"button",onClick:()=>tt("incomplete"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-rose-500/10 text-on-surface/80 hover:text-rose-700 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:["ناقصة البيانات (",r.incomplete,")"]}),Z.size>0&&e.jsx("button",{type:"button",onClick:()=>tt("clear"),className:"px-2.5 py-1 rounded-lg text-on-surface/60 hover:text-error font-bold cursor-pointer whitespace-nowrap shrink-0",children:"إلغاء التحديد"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[r.incomplete>0&&e.jsx("button",{type:"button",onClick:Lt,disabled:Je,className:"px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-primary/20 font-black transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"إسناد سنة المراجعة العشرية الحالية للتجهيزات المحددة أو التي ينقصها تاريخ المراجعة",children:Je?"جاري التحديث...":`إسناد المراجعة العشرية (${F||"2025/2026"})`}),Z.size>0&&e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",onClick:ft,className:"px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0",children:[e.jsx(at,{size:13}),e.jsxs("span",{children:["معاينة المحدد (",j.length,")"]})]}),e.jsxs("button",{type:"button",onClick:()=>st("all"),disabled:De,className:"px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50",children:[e.jsx(Ue,{size:13}),e.jsxs("span",{children:["طباعة المحدد (",j.length,")"]})]})]})]})]})]}),e.jsx("div",{className:x("overflow-auto rounded-2xl border border-primary/15 shadow-sm bg-surface",O==="compact"?"max-h-[440px]":"max-h-[600px]"),children:e.jsxs("table",{className:"w-full border-collapse",children:[e.jsx("thead",{className:"sticky top-0 z-10 shadow-xs",children:e.jsxs("tr",{className:"bg-primary text-white",children:[e.jsx("th",{className:x("text-center border-l border-white/10 w-[40px]",O==="compact"?"py-2 px-1.5":"p-3"),children:e.jsx("input",{type:"checkbox",checked:o.length>0&&o.every(t=>Z.has(t.id)),onChange:Qt,className:"rounded border-white/40 text-amber-500 focus:ring-0 h-3.5 w-3.5 cursor-pointer",title:"تحديد / إلغاء تحديد جميع العناصر الظاهرة"})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[44px] cursor-pointer group transition-colors",O==="compact"?"py-2 px-1.5":"p-3",P==="index"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("index"),title:"الترتيب حسب الرقم التسلسلي",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_index","رقم"),e.jsx(ke,{field:"index"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-[115px] transition-colors",O==="compact"?"py-2 px-2":"p-3",P==="serialNumber"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("serialNumber"),title:"انقر للترتيب حسب رقم الجرد (1 ← 99 / 99 ← 1)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_serial","رقم الجرد"),e.jsx(ke,{field:"serialNumber"})]})}),e.jsx("th",{className:x("font-black text-xs uppercase tracking-wider border-l border-white/10 w-[23%] text-center cursor-pointer group transition-colors",O==="compact"?"py-2 px-2":"p-3",P==="name"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("name"),title:"انقر للترتيب أبجدياً حسب تعيين الشيء (أ ← ي / ي ← أ)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_name","تعيين الشيء"),e.jsx(ke,{field:"name"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",O==="compact"?"py-2 px-2":"p-3",P==="foundationalInventory"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("foundationalInventory"),title:"انقر للترتيب حسب تاريخ الجرد التأسيسي (الأحدث أولاً / الأقدم)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_foundational","الجرد التأسيسي"),e.jsx(ke,{field:"foundationalInventory"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",O==="compact"?"py-2 px-2":"p-3",P==="decennialReview"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("decennialReview"),title:"انقر للترتيب حسب المراجعة العشرية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_decennial","المراجعة العشرية"),e.jsx(ke,{field:"decennialReview"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-16 transition-colors",O==="compact"?"py-2 px-1.5":"p-3",P==="totalQuantity"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("totalQuantity"),title:"انقر للترتيب حسب الكمية (من الأكبر إلى الأصغر / من الأصغر إلى الأكبر)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_quantity","الكمية"),e.jsx(ke,{field:"totalQuantity"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",O==="compact"?"py-2 px-2":"p-3",P==="supplier"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("supplier"),title:"انقر للترتيب حسب الممون",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_supplier","الممون"),e.jsx(ke,{field:"supplier"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-24 transition-colors",O==="compact"?"py-2 px-1.5":"p-3",P==="status"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("status"),title:"انقر للترتيب حسب الحالة الوظيفية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_status","الحالة"),e.jsx(ke,{field:"status"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[13%] cursor-pointer group transition-colors",O==="compact"?"py-2 px-2":"p-3",P==="notes"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>be("notes"),title:"انقر للترتيب حسب الملاحظات",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_notes","ملاحظات"),e.jsx(ke,{field:"notes"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider no-print w-[96px]",O==="compact"?"py-2 px-1.5":"p-3"),children:s("common.actions","الطباعة")})]})}),e.jsx("tbody",{children:o.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:11,className:"py-10 text-center text-sm font-bold text-on-surface/55",children:"لا توجد تجهيزات مطابقة للتصفية الحالية. جرّب مسح البحث أو اختيار «الكل»."})}):o.map((t,a)=>{const n=Z.has(t.id),p=xe(t),C=O==="compact"?"py-1.5 px-1.5":"p-2.5";return e.jsxs("tr",{className:x("border-b border-primary/5 hover:bg-primary/[0.03] transition-colors group",n&&"bg-primary/[0.06]"),children:[e.jsx("td",{className:x(C,"text-center border-l border-primary/5"),children:e.jsx("input",{type:"checkbox",checked:n,onChange:()=>nt(t.id),className:"rounded border-outline/40 text-primary focus:ring-0 h-3.5 w-3.5 cursor-pointer"})}),e.jsx("td",{className:x(C,"text-center font-bold text-xs text-on-surface/45 border-l border-primary/5 font-mono tabular-nums"),children:a+1}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.serialNumber,onChange:m=>ge(t.id,"serialNumber",m.target.value)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.name,onChange:m=>ge(t.id,"name",m.target.value)}),p&&e.jsx("span",{className:"text-[9px] font-black text-amber-700 shrink-0",title:"تنقصه بيانات (الجرد التأسيسي / المراجعة / الممون / الموقع)",children:"ناقص"})]})}),e.jsx("td",{className:x(C,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"الجرد التأسيسي",value:t.foundationalInventory,onChange:m=>ge(t.id,"foundationalInventory",m.target.value)})}),e.jsx("td",{className:x(C,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"المراجعة العشرية",value:t.decennialReview,onChange:m=>ge(t.id,"decennialReview",m.target.value)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"number",className:"w-12 bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.totalQuantity,onChange:m=>ge(t.id,"totalQuantity",parseInt(m.target.value)||0)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs text-center transition-all",placeholder:"الممون",value:t.supplier,onChange:m=>ge(t.id,"supplier",m.target.value)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsxs("select",{className:"bg-transparent border-none focus:outline-none font-bold text-xs p-0.5 rounded-lg cursor-pointer w-full text-center",value:t.status,onChange:m=>ge(t.id,"status",m.target.value),children:[e.jsx("option",{value:"جيدة",children:s("equipment.status_functional","جيدة")}),e.jsx("option",{value:"تحتاج صيانة",children:s("equipment.status_maintenance","تحتاج صيانة")}),e.jsx("option",{value:"عاطلة",children:s("equipment.status_broken","عاطلة")}),e.jsx("option",{value:"في الإصلاح",children:s("equipment.status_repair","في الإصلاح")}),e.jsx("option",{value:"مفقودة",children:s("equipment.status_missing","مفقودة")})]})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.notes,onChange:m=>ge(t.id,"notes",m.target.value)})}),e.jsx("td",{className:x(C,"text-center no-print"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Tt(t),title:"معاينة وتنسيق نموذج هذه البطاقة",className:"p-1 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-200 hover:border-amber-400 cursor-pointer",children:e.jsx(at,{size:14})}),e.jsx("button",{type:"button",onClick:()=>st("single",t),title:s("inventory_cards.print_individual","طباعة فورية لبطاقة هذا التجهيز"),className:"p-1 text-primary hover:bg-primary/10 rounded-lg transition-colors border border-primary/20 hover:border-primary/40 cursor-pointer",children:e.jsx(Ue,{size:14})})]})})]},t.id)})})]})}),e.jsxs("div",{className:"mt-6 flex flex-wrap justify-between items-center text-xs font-black text-on-surface/45 no-print gap-4 tabular-nums",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(it,{size:15}),s("inventory_cards.item_count","عدد التجهيزات في السجل: {{count}} من أصل {{total}}",{count:o.length,total:$.length})]}),e.jsx("div",{className:"italic text-xs text-gray-500",children:s("inventory_cards.official_notice","هذا السجل ونماذج بطاقات الجرد تعتبر وثائق رسمية لجرد الوسائل التعليمية المعتمدة")})]})]}),e.jsx(wr,{isOpen:f,onClose:()=>T(!1),items:j,initialItem:ce&&j.find(t=>t.id===ce)||z,initialScope:A,initialMode:_,initialPaperFormat:h,initialPrintSides:Q,initialColorMode:he,initialIncludeHeader:me,initialIncludeQr:te,initialIncludeSupervisorStamp:pe,initialCopies:oe,initialLineStyle:Ee,initialFinancialTableHeight:Ce,initialDuplexOrder:fe,initialQrPayloadMode:Ne,initialIncludePageFooter:_e,initialPrintFontScale:Be,initialDidacticOverrides:Y,schoolInfo:{directorate:k||"مديرية التربية لولاية أم البواقي",schoolName:N||"متوسطة قطاف الطاهر",commune:S||"عين كرشة",academicYear:F||"2025/2026"}})]})}export{Fr as default};
