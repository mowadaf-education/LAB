const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-Pq1dGWQv.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-BoKqdsj4.js","./vendor-firebase-V1xyB863.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-Bb8HOPt_.js","./index-Bse_EZCB.css"])))=>i.map(i=>d[i]);
import{w as Ht,k as Ae,r as c,j as e,h as Yt,u as Ot}from"./vendor-react-6z4eij2j.js";import{l as Ue,A as bt,m as xt,u as Zt,z as it,k as Gt,R as wt,d as x}from"./index-Pq1dGWQv.js";import{Q as ut}from"./index-B5V1gsIG.js";import{_ as Jt,u as Oe,w as _t}from"./vendor-pdf-xlsx-BoKqdsj4.js";import{u as Kt}from"./useSqlCollection-DCE9szHz.js";import{updateEquipment as kt}from"./equipment-BX3VK867.js";import{$ as qe,n as We,au as It,bs as zt,a5 as Ye,a_ as pt,as as Dt,aB as Wt,aC as Xt,X as Pt,S as er,P as mt,h as tr,o as rr,aj as Rt,am as sr,an as ar,ao as nr,at as lr,j as ht,aK as or,ag as $t,e as nt,a$ as ir,g as cr,y as dr,D as ct,bE as br,bI as xr,Y as pr,bJ as mr,aR as hr}from"./vendor-icons-Bb8HOPt_.js";import"./vendor-firebase-V1xyB863.js";import"./index-BjCvklyA.js";import{g as Ct,a as St,b as dt,n as At}from"./equipmentSort-DF3eEqYG.js";import"./vendor-charts-Cu8ARVQL.js";import"./hybridCollection-CGPUBWFo.js";function Et(s){const{itemCount:f,paperFormat:b,printSides:N,printScope:$,copies:S=1,isBlank:F=!1}=s,E=Math.max(1,Math.min(99,Number(S)||1));if($==="table"){const k=Math.max(1,Math.ceil(Math.max(1,f)/22));return{itemCount:f,totalCards:f,pagesCount:k,sheetsNeeded:k}}const q=F?1:$==="single"?Math.min(1,Math.max(1,f)):Math.max(0,f),z=q*E,Q=N==="both"?2:1;if(b==="A4_DUAL"){const k=Math.ceil(z/2),Y=k*Q;return{itemCount:q,totalCards:z,pagesCount:Y,sheetsNeeded:k}}const L=z*Q;return{itemCount:q,totalCards:z,pagesCount:L,sheetsNeeded:z}}function H(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function ft(s){return s.trim()?s.includes("مجهر")?"أجهزة بصرية / Optique":s.includes("أنبوب")||s.includes("بيشر")||s.includes("حوجلة")||s.includes("مخبار")?"زجاجيات / Verrerie":s.includes("مولد")||s.includes("ميزان")||s.includes("فولطمتر")||s.includes("أمبيرمتر")?"قياس وكهرباء / Électricité & Mesure":s.includes("مجسم")||s.includes("هيكل")||s.includes("لوحة")?"وسائل إيضاح / Matériel didactique":"وسائل تعليمية / Matériel didactique":""}function ur(s,f,b){return f.qrPayloadMode==="full"?[`${b}:${s.serialNumber}`,`NOM:${s.name}`,`ETAB:${f.schoolName}`,`QTE:${s.totalQuantity}`,s.location?`LOC:${s.location}`:"",s.price?`PU:${s.price}`:"",s.foundationalInventory?`INV:${s.foundationalInventory}`:""].filter(Boolean).join(" | "):`${b}:${s.serialNumber}:${s.name}`}function fr(s,f=26){try{return Ht.renderToStaticMarkup(Ae.createElement(ut,{value:s,size:f,level:"M",includeMargin:!1}))}catch{return'<div style="font-size: 6pt; font-weight: bold; border: 1px solid #000; padding: 2px;">QR</div>'}}function Ft(s){const{items:f,paperFormat:b,printSides:N,printScope:$,directorate:S,schoolName:F,commune:E,includeOfficialHeader:q=!0,includeQrCode:z=!0,includeSupervisorStamp:Q=!0,colorMode:L="color",isEconomical:k=!1,financialTableHeight:Y="compact",printFontScale:J="normal"}=s,w=$==="table",o=b==="A5"&&!w,i=b==="A4_DUAL"&&!w,D=L==="grayscale"||k,d=L==="bw",g=s.lineStyle==="solid",_=(o?7:8)*(J==="compact"?.93:J==="large"?1.08:1),B=Y==="expanded"?i?25:o?40:54:Y==="standard"?i?21:o?31:42:i?17:o?24:31;return`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>بطاقات الجرد الرسمية — ${F}</title>
  <style>
    @page {
      size: ${o?"A5":"A4"} ${w?"landscape":"portrait"};
      margin: ${o?"4mm":w?"8mm":"6mm"};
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
      ${D?"filter: grayscale(100%);":""}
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
      border: ${o?"1.5px":"2px"} solid #000000;
      padding: ${o?"3.5mm 4.5mm":"5.5mm 6.5mm"};
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: ${o?"200mm":"281mm"};
      min-height: ${o?"200mm":"281mm"};
      max-height: ${o?"201mm":"282mm"};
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
      font-size: ${i?"5.8pt":o?"6.4pt":"7.4pt"};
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
      font-size: ${i?"7.4pt":o?"8.4pt":"9.6pt"};
      font-weight: 700;
      color: #000000;
    }

    .min-title {
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${i?"6.6pt":o?"7.4pt":"8.4pt"};
      font-weight: 700;
      color: ${d?"#000000":"#2b3d22"};
    }

    .year-title {
      font-size: ${i?"5.4pt":o?"6pt":"6.8pt"};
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
      font-size: ${i?"5.6pt":o?"6.2pt":"7.2pt"};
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
      padding: ${i?"2px 6px":o?"3px 8px":"5px 10px"};
      margin-bottom: ${i?"2px":"4px"};
      flex-shrink: 0;
    }
    .bd-doc-title-ar {
      font-size: ${i?"8pt":o?"9.5pt":"11pt"};
      font-weight: 900;
      color: #000000;
    }
    .bd-doc-title-fr {
      font-size: ${i?"6.5pt":o?"7.5pt":"8.5pt"};
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #1f2937;
      direction: ltr;
    }
    .bd-top-lines {
      border: 1.5px solid #000000;
      padding: ${i?"4px 6px":o?"6px 8px":"9px 10px"};
      margin-bottom: ${i?"3px":"5px"};
      background: #ffffff;
      font-size: ${i?"6.2pt":o?"7.2pt":"8.2pt"};
      font-weight: 700;
      display: flex;
      flex-direction: column;
      gap: ${i?"3px":o?"6px":"8px"};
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
      border-bottom: 1.2px ${g?"solid":"dotted"} #374151;
      min-height: ${i?"12px":o?"16px":"20px"};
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
      font-size: ${i?"5.8pt":o?"6.4pt":"7.4pt"};
      font-weight: 800;
      line-height: 1.2;
    }
    .bd-id-hdr .fr {
      display: block;
      font-size: ${i?"5.2pt":o?"5.8pt":"6.6pt"};
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-id-val {
      min-height: ${i?"26px":o?"46px":"68px"};
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3px 4px;
      font-weight: 900;
      font-size: ${i?"6.5pt":o?"7.5pt":"8.5pt"};
    }
    .bd-id-val.sn {
      font-family: 'JetBrains Mono', monospace;
      font-size: ${i?"7.5pt":o?"9pt":"10.5pt"};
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
      font-size: ${i?"6pt":o?"6.8pt":"7.8pt"};
      font-weight: 900;
    }
    .bd-block-hdr .fr-hint {
      font-size: ${i?"5.2pt":o?"6pt":"6.8pt"};
      font-weight: 700;
      color: #374151;
    }
    .bd-block-body {
      padding: ${i?"4px 6px":o?"6px 8px":"8px 10px"};
      min-height: ${i?"28px":o?"50px":"80px"};
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: ${i?"3px":o?"5px":"7px"};
    }
    .bd-block-body.bd-char-body {
      min-height: ${i?"34px":o?"62px":"102px"};
    }
    .bd-block-body.bd-split-body {
      min-height: ${i?"28px":o?"50px":"78px"};
    }
    .bd-designation-val {
      font-size: ${i?"8pt":o?"9.5pt":"11pt"};
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.35;
    }
    .bd-char-val {
      font-size: ${i?"6.5pt":o?"7.4pt":"8.4pt"};
      font-weight: 600;
      line-height: 1.4;
    }
    .bd-dotted-line {
      border-bottom: 1px ${g?"solid":"dotted"} #4b5563;
      height: ${i?"10px":o?"13px":"16px"};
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
      font-size: ${i?"5.8pt":o?"6.4pt":"7.4pt"};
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
      height: ${i?"16px":o?"22px":"26px"};
    }
    .bd-tbl th .fr {
      display: block;
      font-size: ${i?"5pt":o?"5.6pt":"6.4pt"};
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-tbl td {
      border: 1px solid #000000;
      padding: ${i?"1.5px 2px":"2px 3px"};
      height: ${i?"14px":o?"19px":"24px"};
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    .bd-tbl-fill tbody td {
      height: auto;
      vertical-align: middle;
    }
    .bd-finance-wrap .bd-tbl-fill tbody tr {
      height: ${B}px;
    }
    .bd-finance-wrap .bd-tbl-fill tbody td {
      height: ${B}px;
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
      font-size: ${i?"6.2pt":o?"7pt":"8pt"};
      font-weight: 900;
      flex-shrink: 0;
    }
    .bd-verso-hdr .fr {
      font-size: ${i?"5.6pt":o?"6.4pt":"7.4pt"};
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
<body class="${o?"format-a5":i?"format-dual":"format-a4"}">
  ${w?gr(f,s):yr(f,s)}
</body>
</html>`}function gr(s,f){const{directorate:b,schoolName:N,commune:$}=f,S=f.academicYear||(typeof window<"u"?localStorage.getItem("algeria_lab_academic_year"):null)||"2025 / 2026",F=new Date().toLocaleDateString("ar-DZ");return`
    <div class="registry-sheet">
      <div class="official-header">
        <div class="header-columns">
          <div class="header-right">
            ${H(b)}<br>
            ${H(Ue(N,$))}<br>
            مخبر العلوم الفيزيائية والعلوم الطبيعية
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
          ${s.map((E,q)=>`
            <tr>
              <td style="font-weight: bold; text-align: center;">${q+1}</td>
              <td style="font-weight: 800; text-align: center; font-family: monospace;">${E.serialNumber}</td>
              <td style="text-align: center;">${E.foundationalInventory||"—"}</td>
              <td style="font-weight: 700; text-align: right; padding-right: 6px;">${E.name}</td>
              <td>${E.supplier||"—"}</td>
              <td style="text-align: center; font-weight: 700;">${E.price?`${E.price} دج`:"—"}</td>
              <td>${E.location||"مخبر الوسائل"}</td>
              <td style="text-align: center;">${E.exitDate||"—"}</td>
              <td style="font-size: 6.8pt; color: #374151;">${E.notes||"—"}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="registry-stamps" style="grid-template-columns: repeat(${f.includeSupervisorStamp!==!1?"4":"3"}, 1fr);">
        <div class="stamp-box">
          <div>المقتصد / مسير المصالح الاقتصادية:</div>
          <div style="height: 48px;"></div>
        </div>
        <div class="stamp-box">
          <div>مسؤول المخبر الرئيسي:</div>
          <div style="height: 48px;"></div>
        </div>
        ${f.includeSupervisorStamp!==!1?`
        <div class="stamp-box">
          <div>الناظر (التوقيع والختم):</div>
          <div style="height: 48px;"></div>
        </div>
        `:""}
        <div class="stamp-box">
          <div>مدير المؤسسة :</div>
          <div style="height: 48px;"></div>
        </div>
      </div>
    </div>
  `}function yr(s,f){const{paperFormat:b,printSides:N,copies:$=1,duplexOrder:S="interleaved",includePageFooter:F=!1,academicYear:E="2026/2027"}=f,q=Math.max(1,Math.min(99,Number($)||1)),z=[];s.forEach(w=>{for(let o=0;o<q;o++)z.push(w)});const Q=new Date().toLocaleDateString("ar-DZ"),L=(w,o,i)=>F?`<div class="card-print-footer"><span>${H(f.schoolName)} · ${H(E)}</span><span>${i} · صفحة ${w} من ${o} · ${Q}</span></div>`:"",k=(w,o=!1)=>jr(w,f,o),Y=(w,o=!1)=>vr(w,f,o);if(b==="A4_DUAL"){const w=[];for(let d=0;d<z.length;d+=2)w.push(z.slice(d,d+2));const o=(d,g,M)=>`
      <div class="dual-page-wrapper">
        <div class="dual-card">
          ${k(d[0],!0)}
          ${L(g,M,"الوجه الأمامي")}
        </div>
        <div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>
        ${d[1]?`
          <div class="dual-card">
            ${k(d[1],!0)}
            ${L(g,M,"الوجه الأمامي")}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
      </div>
    `,i=(d,g,M)=>`
      <div class="dual-page-wrapper">
        <div class="dual-card">
          ${Y(d[0],!0)}
          ${L(g,M,"الوجه الخلفي")}
        </div>
        <div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>
        ${d[1]?`
          <div class="dual-card">
            ${Y(d[1],!0)}
            ${L(g,M,"الوجه الخلفي")}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
      </div>
    `,D=w.length*(N==="both"?2:1);if(N==="back")return w.map((d,g)=>i(d,g+1,D)).join("");if(N==="front")return w.map((d,g)=>o(d,g+1,D)).join("");if(S==="front_then_back"){const d=w.map((M,_)=>o(M,_+1,D)).join(""),g=w.map((M,_)=>i(M,w.length+_+1,D)).join("");return d+g}return w.map((d,g)=>o(d,g*2+1,D)+i(d,g*2+2,D)).join("")}const J=z.length*(N==="both"?2:1);if(N==="both"&&S==="front_then_back"){const w=z.map((i,D)=>`
      <div class="card-page">
        ${k(i,!1)}
        ${L(D+1,J,"الوجه الأمامي")}
      </div>
    `).join(""),o=z.map((i,D)=>`
      <div class="card-page">
        ${Y(i,!1)}
        ${L(z.length+D+1,J,"الوجه الخلفي")}
      </div>
    `).join("");return w+o}return z.map((w,o)=>{const i=N==="both"?o*2+1:o+1,D=N==="both"?o*2+2:o+1;return`
      ${N==="both"||N==="front"?`
        <div class="card-page">
          ${k(w,!1)}
          ${L(i,J,"الوجه الأمامي")}
        </div>
      `:""}
      ${N==="both"||N==="back"?`
        <div class="card-page">
          ${Y(w,!1)}
          ${L(D,J,"الوجه الخلفي")}
        </div>
      `:""}
    `}).join("")}function jr(s,f,b=!1){var X,A,se,P,ce,te,re,ue,Ze,fe,ve,ae,Ne;const{directorate:N,schoolName:$,commune:S,includeOfficialHeader:F=!0,includeQrCode:E=!0,paperFormat:q}=f,z=q==="A5",Q=!((X=s.name)!=null&&X.trim())&&!((A=s.serialNumber)!=null&&A.trim()),L=E&&!Q?fr(ur(s,f,"DZ-EDU-DIDACTIC"),b?22:z?32:42):"",k=((se=s.fichier)==null?void 0:se.trim())||(Q?"":ft(s.name)),Y=((P=s.section)==null?void 0:P.trim())||(Q?"":"مخبر العلوم / Labo Sciences"),J=((ce=s.serialNumber)==null?void 0:ce.trim())||"",w=((te=s.name)==null?void 0:te.trim())||"",o=((re=s.characteristics)==null?void 0:re.trim())||((ue=s.notes)==null?void 0:ue.trim())||"",i=((Ze=s.entryDate)==null?void 0:Ze.trim())||((fe=s.foundationalInventory)==null?void 0:fe.trim())||"",D=((ve=s.accessories)==null?void 0:ve.trim())||"",d=((ae=s.affectation)==null?void 0:ae.trim())||((Ne=s.location)==null?void 0:Ne.trim())||"",g=String(s.price||"").trim(),M=g?g.includes("دج")?g.replace(/دج/g,"").trim():g:"",_=!Q&&M?`${H(M)} دج`:"",B=M?Number(M.replace(/[^\d.]/g,"")):NaN,j=!Q&&!Number.isNaN(B)&&B>0&&s.totalQuantity>0?`${Math.round(B*s.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"",K=Q?5:4,u=b?2:3,W=b?2:z?3:4,T=b?2:3;return`
    <div class="bd-card">
      <div class="bd-front-top">
        ${F?`
          <div class="bd-inst-bar">
            <div class="bd-inst-side-right">${H(Ue($,S))}</div>
            <div class="bd-inst-side-left">مخبر العلوم الفيزيائية والعلوم الطبيعية</div>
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
            <span class="bd-top-fill">${H(s.foundationalInventory||"")}</span>
          </div>
          <div class="bd-top-line">
            <span class="bd-top-label">المراجعة العشرية لسنة / Réception Décennale :</span>
            <span class="bd-top-fill">${H(s.decennialReview||"")}</span>
          </div>
        </div>

        <!-- ب. شريط الترقيم والختم — Identification et Cachet -->
        <div class="bd-id-grid">
          <div class="bd-id-cell">
            <div class="bd-id-hdr">الفهرس<span class="fr">Fichier</span></div>
            <div class="bd-id-val">${H(k)||'<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">الفرع<span class="fr">Section</span></div>
            <div class="bd-id-val">${H(Y)||'<span style="color:#9ca3af;">............</span>'}</div>
          </div>
          <div class="bd-id-cell">
            <div class="bd-id-hdr">رقم الجرد<span class="fr">N° d'inventaire</span></div>
            <div class="bd-id-val sn">${H(J)||'<span style="color:#9ca3af;">............</span>'}</div>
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
            ${w?`<div class="bd-designation-val">${H(w)}</div>`:Array.from({length:u}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- د. الخصائص — CARACTÉRISTIQUES -->
        <div class="bd-block bd-block-char">
          <div class="bd-block-hdr">
            <span>الخصائص / CARACTÉRISTIQUES</span>
            <span class="fr-hint">Spécifications techniques</span>
          </div>
          <div class="bd-block-body bd-char-body">
            ${o?`<div class="bd-char-val">${H(o)}</div>`:Array.from({length:W}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée -->
        <div class="bd-split-row">
          <div class="bd-split-cell">
            <div class="bd-id-hdr">تاريخ الدخول<span class="fr">Date d'entrée</span></div>
            <div class="bd-block-body bd-split-body" style="align-items:center;font-weight:800;font-family:'JetBrains Mono',monospace;">
              ${i?H(i):'<div class="bd-dotted-line"></div>'}
            </div>
          </div>
          <div class="bd-split-cell">
            <div class="bd-id-hdr">اللواحق<span class="fr">Accessoires Éventuels</span></div>
            <div class="bd-block-body bd-split-body">
              ${D?`<div class="bd-char-val">${H(D)}</div>`:Array.from({length:T}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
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
            ${Q?"":`
              <tr style="font-weight:700;">
                <td>${H(i||"—")}</td>
                <td style="font-weight:900;">${H(s.totalQuantity)}</td>
                <td><span dir="ltr">${_||"—"}</span></td>
                <td style="font-weight:900;"><span dir="ltr">${j||"—"}</span></td>
                <td>${H(s.supplier||"—")}</td>
                <td>${H(d||"مخبر الوسائل التعليمية")}</td>
              </tr>
            `}
            ${Array.from({length:K}).map(()=>`
              <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `}function vr(s,f,b=!1){var z,Q;const{paperFormat:N}=f,$=N==="A5",S=!((z=s.name)!=null&&z.trim())&&!((Q=s.serialNumber)!=null&&Q.trim()),F=b?4:$?7:10,E=b?3:$?6:8,q=b?3:$?6:8;return`
    <div class="bd-card">
      <div class="bd-doc-title-row">
        <div class="bd-doc-title-ar">
          بطاقة جرد الوسائل التعليمية
          ${S?"":`<span style="font-family:'JetBrains Mono',monospace;margin-inline-start:6px;">(${H(s.serialNumber)})</span>`}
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
              ${Array.from({length:E}).map(()=>`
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
  `}async function Mt(s){const f=Ft(s),b=s.printScope==="table"?"سجل بطاقات الجرد العام":s.items.length===1?`بطاقة جرد رقم ${s.items[0].serialNumber} - ${s.items[0].name}`:`بطاقات الجرد (${s.items.length} تجهيز)`,{PrintService:N}=await Jt(async()=>{const{PrintService:$}=await import("./index-Pq1dGWQv.js").then(S=>S.aj);return{PrintService:$}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await N.printHtml(f,{title:b})}function Nr(s,f){const b=Ft(s),N=new Blob([b],{type:"text/html;charset=utf-8"}),$=URL.createObjectURL(N),S=document.createElement("a"),F=`بطاقة_جرد_الوسائل_التعليمية_${s.paperFormat}.html`;S.href=$,S.download=F,document.body.appendChild(S),S.click(),document.body.removeChild(S),setTimeout(()=>URL.revokeObjectURL($),1500)}function wr({isOpen:s,onClose:f,items:b,initialItem:N,initialScope:$="all",initialMode:S="filled",initialPaperFormat:F="A5",initialPrintSides:E="both",initialColorMode:q="color",initialIncludeHeader:z=!0,initialIncludeQr:Q=!0,initialIncludeSupervisorStamp:L=!0,initialCopies:k=1,initialLineStyle:Y="dotted",initialFinancialTableHeight:J="compact",initialDuplexOrder:w="interleaved",initialQrPayloadMode:o="short",initialIncludePageFooter:i=!1,initialPrintFontScale:D="normal",initialDidacticOverrides:d,schoolInfo:g}){const[M,_]=c.useState(S),B="bilingual_didactic",[j,K]=c.useState($),[u,W]=c.useState(F),[T,X]=c.useState(E),[A,se]=c.useState("front"),[P,ce]=c.useState({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),[te,re]=c.useState(0),[ue,Ze]=c.useState(""),[fe,ve]=c.useState(100),[ae,Ne]=c.useState(!1),[Xe,Qe]=c.useState(!0),[Be,O]=c.useState(!1),[pe,de]=c.useState(k),[be,ne]=c.useState(q),[Ge,ee]=c.useState(q==="grayscale"),[Le,xe]=c.useState(z),[we,G]=c.useState(Q),[ke,Z]=c.useState(L),[V,_e]=c.useState(Y),[ge,ye]=c.useState(J),[Ie,$e]=c.useState(w),[ze,De]=c.useState(o),[Pe,Ve]=c.useState(i),[et,Je]=c.useState(D),[Re,Ee]=c.useState(!1),[tt,R]=c.useState(!1);c.useEffect(()=>{if(s)if(_(S),K($),W(F),X(E),ne(q),ee(q==="grayscale"),xe(z),G(Q),Z(L),de(k),_e(Y),ye(J),$e(w),De(o),Ve(i),Je(D),ce({fichier:(d==null?void 0:d.fichier)||"",section:(d==null?void 0:d.section)||"",characteristics:(d==null?void 0:d.characteristics)||"",accessories:(d==null?void 0:d.accessories)||"",entryDate:(d==null?void 0:d.entryDate)||"",affectation:(d==null?void 0:d.affectation)||""}),N&&b.length>0){const r=b.findIndex(n=>n.id===N.id||n.serialNumber===N.serialNumber);re(r>=0?r:0)}else re(0)},[s,N,$,S,F,E,q,z,Q,L,k,Y,J,w,o,i,D,d,b.length]);const v=c.useMemo(()=>b.length===0?{id:"dummy",serialNumber:"001/2026",name:"مجهر ضوئي ثنائي العينية",foundationalInventory:"تأسيسي 2024",decennialReview:"عشرية 2025",totalQuantity:4,supplier:"الديوان الوطني للمطبوعات المدرسية",price:"45000.00 دج",location:"مخبر العلوم الفيزيائية والعلوم الطبيعية - خزانة 02",status:"جيدة",notes:"معدات بصرية كاملة الملحقات"}:b[te]||b[0],[b,te]);c.useMemo(()=>{if(!ue.trim())return b;const r=ue.toLowerCase();return b.filter(n=>n.name.toLowerCase().includes(r)||n.serialNumber.toLowerCase().includes(r)||n.supplier&&n.supplier.toLowerCase().includes(r))},[b,ue]);const y=M==="blank",le=c.useMemo(()=>Et({itemCount:b.length,paperFormat:u,printSides:T,printScope:j,copies:pe,isBlank:y}),[b.length,u,T,j,pe,y]),Te=r=>{r==="official_a5"?(_("filled"),W("A5"),X("both"),ne("color"),ee(!1),xe(!0),G(!0),ye("compact"),de(1)):r==="eco_dual"?(_("filled"),W("A4_DUAL"),X("both"),ne("grayscale"),ee(!0),ye("compact"),$e("front_then_back")):r==="front_audit"?(_("filled"),W("A4"),X("front"),ne("color"),ee(!1),G(!0),De("full"),Ve(!0)):r==="blank_batch"&&(_("blank"),K("single"),W("A5"),X("both"),_e("dotted"),ye("compact"),de(10))},Ce=c.useCallback(()=>{const r=p=>({...p,fichier:P.fichier.trim()||p.fichier,section:P.section.trim()||p.section,characteristics:P.characteristics.trim()||p.characteristics,accessories:P.accessories.trim()||p.accessories,entryDate:P.entryDate.trim()||p.entryDate,affectation:P.affectation.trim()||p.affectation});let n=[];return y?n=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...P}]:j==="table"||j==="all"?n=b.map(r):n=[r(v)],{items:n,paperFormat:u,printSides:T,printScope:y?"single":j,cardTemplate:B,directorate:g.directorate,schoolName:g.schoolName,commune:g.commune,academicYear:g.academicYear||"2026/2027",includeOfficialHeader:Le,includeQrCode:we,includeSupervisorStamp:ke,colorMode:be,isEconomical:be==="grayscale"||Ge,copies:pe,lineStyle:V,financialTableHeight:ge,duplexOrder:Ie,qrPayloadMode:ze,includePageFooter:Pe,printFontScale:et}},[y,j,b,v,u,T,g,Le,we,ke,be,Ge,pe,V,ge,Ie,ze,Pe,et,P]),Fe=c.useCallback(async()=>{Ee(!0);try{await Mt(Ce())}catch(r){console.error("Print cards error:",r)}finally{Ee(!1)}},[Ce]),je=c.useCallback(()=>{Nr(Ce())},[Ce]);c.useEffect(()=>{if(!s)return;const r=n=>{(n.ctrlKey||n.metaKey)&&n.key.toLowerCase()==="p"?(n.preventDefault(),Fe()):n.key==="Escape"?f():n.key==="ArrowRight"&&j==="single"&&!y?re(p=>p>0?p-1:b.length-1):n.key==="ArrowLeft"&&j==="single"&&!y&&re(p=>p<b.length-1?p+1:0)};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[s,Fe,f,j,y,b.length]);const me=()=>{R(!0);try{const r=b.map((U,lt)=>({"الرقم الترتيبي":lt+1,"رقم الجرد العام":U.serialNumber,"تعيين الشيء / التجهيز":U.name,"الجرد التأسيسي":U.foundationalInventory||"---","المراجعة العشرية":U.decennialReview||"---","الكمية الإجمالية":U.totalQuantity,"المصدر والممون":U.supplier||"---","مكان الحفظ والتواجد":U.location||"---","الحالة الوظيفية":U.status||"جيدة","تاريخ الخروج":U.exitDate||"---",ملاحظات:U.notes||"---"})),n=Oe.json_to_sheet(r);n["!cols"]=[{wch:10},{wch:15},{wch:30},{wch:15},{wch:15},{wch:10},{wch:25},{wch:25},{wch:15},{wch:15},{wch:30}];const p=Oe.book_new();Oe.book_append_sheet(p,n,"سجل بطاقات الجرد"),_t(p,`سجل_بطاقات_الجرد_${g.schoolName}_${new Date().toISOString().split("T")[0]}.xlsx`)}catch(r){console.error("Excel export error:",r)}finally{R(!1)}};if(!s)return null;const He=Ue(g.schoolName,g.commune),he=j==="table"?{w:"297mm",h:"210mm",isLandscape:!0}:u==="A5"?{w:"148mm",h:"210mm",isLandscape:!1}:{w:"210mm",h:"297mm",isLandscape:!1};return e.jsx(bt,{children:e.jsx("div",{className:"fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/75 backdrop-blur-sm rtl font-sans no-print select-none",dir:"rtl",children:e.jsxs(xt.div,{initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},transition:{duration:.2},className:`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/15 flex flex-col overflow-hidden transition-all duration-300 ${ae?"max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl":"max-w-7xl h-[95vh] max-h-[980px]"}`,children:[e.jsxs("div",{className:"px-4 sm:px-5 py-3 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25 shrink-0",children:e.jsx(qe,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm sm:text-base font-black text-primary leading-tight",children:"معاينة وإعدادات طباعة بطاقات الجرد الرسمية"}),e.jsxs("p",{className:"text-[11px] text-on-surface/60 font-medium tabular-nums",children:[He," · ",g.directorate," · ",b.length," تجهيز · ",le.pagesCount," صفحة (",le.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex items-center bg-surface p-1 rounded-2xl border border-outline/10 shadow-xs",children:[e.jsxs("button",{type:"button",onClick:()=>{_("filled"),K("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!y&&j==="single"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(We,{size:13}),"بطاقة مفردة"]}),e.jsxs("button",{type:"button",onClick:()=>{_("filled"),K("all")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!y&&j==="all"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(It,{size:13}),"جميع البطاقات (",b.length,")"]}),e.jsxs("button",{type:"button",onClick:()=>{_("blank"),K("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${y?"bg-amber-600 text-white shadow-xs":"text-on-surface/70 hover:text-amber-700"}`,children:[e.jsx(zt,{size:13}),"استمارة فارغة (للملء اليدوي)"]}),e.jsxs("button",{type:"button",onClick:()=>{_("filled"),K("table")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!y&&j==="table"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Ye,{size:13}),"السجل كجدول"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 sm:gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>Qe(r=>!r),className:`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border cursor-pointer ${Xe?"bg-primary/15 text-primary border-primary/30 shadow-xs":"bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container"}`,title:"إظهار / إخفاء لوحة خيارات وتنسيق الطباعة",children:[e.jsx(pt,{size:14}),e.jsx("span",{className:"hidden sm:inline",children:"خيارات الطباعة"})]}),e.jsxs("button",{type:"button",onClick:me,disabled:tt,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50",title:"تصدير السجل إلى ملف Excel",children:[e.jsx(Ye,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:je,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"تنزيل ملف HTML جاهز للطباعة (A4 / A5)",children:[e.jsx(We,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير HTML"})]}),e.jsxs("button",{type:"button",onClick:Fe,disabled:Re,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-rose-700 dark:text-rose-400 border border-rose-300/40 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"حفظ أو تحميل كملف PDF (عبر نافذة الطباعة الرسمية)",children:[e.jsx(Dt,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تحميل PDF"})]}),e.jsx("button",{type:"button",onClick:()=>Ne(r=>!r),className:"p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10",title:ae?"إنهاء ملء الشاشة":"ملء الشاشة",children:ae?e.jsx(Wt,{size:16}):e.jsx(Xt,{size:16})}),e.jsx("button",{type:"button",onClick:Fe,disabled:Re,className:"px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:Re?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(qe,{size:16}),e.jsx("span",{children:"طباعة الآن (Ctrl+P)"})]})}),e.jsx("button",{type:"button",onClick:f,className:"p-2 text-on-surface/60 hover:text-error hover:bg-error/10 rounded-xl transition-colors cursor-pointer border border-outline/10",title:"إغلاق النافذة (Esc)",children:e.jsx(Pt,{size:18})})]})]}),e.jsxs("div",{className:"flex-1 flex overflow-hidden relative",children:[e.jsx(bt,{initial:!1,children:Xe&&e.jsx(xt.div,{initial:{width:0,opacity:0},animate:{width:320,opacity:1},exit:{width:0,opacity:0},transition:{duration:.2},className:"bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-y-auto no-scrollbar z-10",children:e.jsxs("div",{className:"p-4 space-y-5 text-right",children:[e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-outline/15 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(er,{size:13}),e.jsx("span",{children:"أوضاع طباعة ذكية سريعة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 tabular-nums",children:[le.pagesCount," ص / ",le.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Te("official_a5"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A5 رسمي (الوجهان)"}),e.jsx("button",{type:"button",onClick:()=>Te("eco_dual"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>Te("front_audit"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"مراجعة أمامية + QR شامل"}),e.jsx("button",{type:"button",onClick:()=>Te("blank_batch"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-amber-500/15 hover:text-amber-800 border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"10 استمارات فارغة"})]})]}),j!=="table"&&e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary",children:"تخصيص حقول البطاقة (اختياري)"}),e.jsx("button",{type:"button",onClick:()=>{const r=ft(v.name)||"وسائل تعليمية / Matériel didactique";ce(n=>({...n,fichier:n.fichier||r,section:n.section||"مخبر العلوم / Labo Sciences",affectation:n.affectation||v.location||"مخبر الوسائل التعليمية"}))},className:"text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap shrink-0",children:"اقتراح تلقائي"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier",value:P.fichier,onChange:r=>ce(n=>({...n,fichier:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section",value:P.section,onChange:r=>ce(n=>({...n,section:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"تاريخ الدخول / Date d'entrée",value:P.entryDate,onChange:r=>ce(n=>({...n,entryDate:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الخصائص / Caractéristiques",value:P.characteristics,onChange:r=>ce(n=>({...n,characteristics:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"اللواحق / Accessoires Éventuels",value:P.accessories,onChange:r=>ce(n=>({...n,accessories:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation",value:P.affectation,onChange:r=>ce(n=>({...n,affectation:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),j==="single"&&!y&&e.jsxs("div",{className:"p-3.5 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(mt,{size:14}),e.jsx("span",{children:"التجهيز المحدد للمعاينة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full",children:[te+1," / ",b.length]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-1.5",children:[e.jsxs("button",{type:"button",onClick:()=>re(r=>r>0?r-1:b.length-1),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",title:"التجهيز السابق",children:[e.jsx(tr,{size:14}),e.jsx("span",{children:"السابق"})]}),e.jsx("div",{className:"text-[11px] font-black text-primary truncate max-w-[150px] text-center",children:v.name}),e.jsxs("button",{type:"button",onClick:()=>re(r=>r<b.length-1?r+1:0),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",title:"التجهيز التالي",children:[e.jsx("span",{children:"التالي"}),e.jsx(rr,{size:14})]})]}),e.jsx("div",{className:"relative pt-1",children:e.jsx("select",{value:te,onChange:r=>re(Number(r.target.value)),className:"w-full px-2.5 py-1.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold focus:border-primary outline-none cursor-pointer",children:b.map((r,n)=>e.jsxs("option",{value:n,children:[n+1,". ",r.serialNumber," — ",r.name]},r.id||n))})})]}),j!=="table"&&e.jsxs("div",{className:"space-y-2",children:[e.jsxs("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:[e.jsx("span",{children:"1. مقاس الورق (Format):"}),e.jsx("span",{className:"text-[10px] text-primary font-bold",children:"A5 قياسي"})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"A5",label:"A5 قياسي",desc:"148×210 mm"},{id:"A4",label:"A4 كامل",desc:"210×297 mm"},{id:"A4_DUAL",label:"A4 مزدوج",desc:"بطاقتان/ورقة"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>W(r.id),className:`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${u===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:[e.jsx("div",{className:"text-xs font-black",children:r.label}),e.jsx("div",{className:"text-[9px] text-on-surface/50 font-mono mt-0.5",children:r.desc})]},r.id))})]}),j!=="table"&&e.jsxs("div",{className:"space-y-2",children:[e.jsx("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:e.jsx("span",{children:"2. أوجه الطباعة (Recto / Verso):"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"both",label:"الوجهان معاً"},{id:"front",label:"أمامي فقط"},{id:"back",label:"خلفي فقط"}].map(r=>e.jsx("button",{type:"button",onClick:()=>X(r.id),className:`py-2 px-1 rounded-xl text-center border-2 transition-all cursor-pointer text-xs font-black ${T===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"space-y-1.5",children:[e.jsxs("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:[e.jsx("span",{children:"3. عدد النسخ للطباعة:"}),e.jsxs("span",{className:"text-xs font-mono font-bold text-primary",children:[pe," نسخة"]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>de(r=>Math.max(1,r-1)),className:"w-9 h-9 rounded-xl bg-surface border border-outline/15 flex items-center justify-center font-black text-base hover:bg-surface-container cursor-pointer",children:"-"}),e.jsx("input",{type:"number",min:"1",max:"99",value:pe,onChange:r=>de(Math.max(1,parseInt(r.target.value)||1)),className:"flex-1 py-1.5 bg-surface text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"}),e.jsx("button",{type:"button",onClick:()=>de(r=>r+1),className:"w-9 h-9 rounded-xl bg-surface border border-outline/15 flex items-center justify-center font-black text-base hover:bg-surface-container cursor-pointer",children:"+"})]})]}),e.jsxs("div",{className:"space-y-2 pt-2 border-t border-outline/10",children:[e.jsx("span",{className:"text-xs font-black text-on-surface/80 block",children:"4. خيارات المظهر والتوثيق الرسمي:"}),j!=="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline/10 cursor-pointer text-xs font-bold text-on-surface/80 hover:bg-surface-container-low transition-colors",children:[e.jsx("span",{children:"إدراج الترويسة الرسمية للجمهورية"}),e.jsx("input",{type:"checkbox",checked:Le,onChange:r=>xe(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),j!=="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-outline/10 cursor-pointer text-xs font-bold text-on-surface/80 hover:bg-surface-container-low transition-colors",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(Rt,{size:14,className:"text-primary"}),e.jsx("span",{children:"رمز QR في خانة ختم المؤسسة"})]}),e.jsx("input",{type:"checkbox",checked:we,onChange:r=>G(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),j==="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors",children:[e.jsx("span",{children:"تضمين خانة الناظر (التوقيع والختم)"}),e.jsx("input",{type:"checkbox",checked:ke,onChange:r=>Z(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),j!=="table"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"ارتفاع جدول القيد المالي (5 صفوف):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(r=>e.jsx("button",{type:"button",onClick:()=>ye(r.id),className:`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${ge===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),j!=="table"&&T==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"ترتيب الوجهين (للطابعات الآلية أو اليدوية):"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>$e("interleaved"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Ie==="interleaved"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>$e("front_then_back"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Ie==="front_then_back"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"يطبع جميع الأوجه الأمامية أولاً ثم الخلفية لتسهيل قلب الورق يدوياً",children:"يدوي (الأمام ثم الخلف)"})]})]}),j!=="table"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[we&&e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"بيانات رمز QR:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>De("short"),className:`py-1 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${ze==="short"?"bg-primary text-white border-primary":"bg-surface border-outline/15 text-on-surface/70"}`,children:"مختصر (الرقم + الاسم)"}),e.jsx("button",{type:"button",onClick:()=>De("full"),className:`py-1 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${ze==="full"?"bg-primary text-white border-primary":"bg-surface border-outline/15 text-on-surface/70"}`,children:"بطاقة شاملة (الموقع + السعر)"})]})]}),e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"حجم خط البطاقة:"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Je(r.id),className:`py-1 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${et===r.id?"bg-primary text-white border-primary":"bg-surface border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("label",{className:"flex items-center justify-between pt-1 border-t border-outline/10 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:Pe,onChange:r=>Ve(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"نمط الألوان واستهلاك الحبر:"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>{ne("color"),ee(!1)},className:`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${be==="color"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"ملون رسمي"}),e.jsx("button",{type:"button",onClick:()=>{ne("grayscale"),ee(!0)},className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${be==="grayscale"?"bg-zinc-800 text-white border-zinc-900 shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"تدرج رمادي لتوفير الحبر مع نصوص سوداء واضحة",children:"تدرج رمادي"}),e.jsx("button",{type:"button",onClick:()=>{ne("bw"),ee(!0)},className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${be==="bw"?"bg-black text-white border-black shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"أبيض وأسود للنسخ والتصوير",children:"أبيض وأسود"})]})]})]}),y&&e.jsxs("div",{className:"space-y-2 pt-2 border-t border-outline/10",children:[e.jsx("span",{className:"text-xs font-black text-amber-800 dark:text-amber-300 block",children:"تنسيق الاستمارة الفارغة:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>_e("dotted"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${V==="dotted"?"bg-amber-600 text-white":"bg-surface border-outline/15"}`,children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>_e("solid"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${V==="solid"?"bg-amber-600 text-white":"bg-surface border-outline/15"}`,children:"أسطر متصلة (___)"})]})]}),e.jsxs("div",{className:"pt-2",children:[e.jsxs("button",{type:"button",onClick:()=>O(r=>!r),className:"w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between",children:[e.jsxs("span",{className:"flex items-center gap-1",children:[e.jsx(sr,{size:13}),e.jsx("span",{children:"إرشادات طباعة الوجهين (Recto-Verso)"})]}),e.jsx("span",{children:Be?"▲":"▼"})]}),Be&&e.jsxs("div",{className:"mt-2 p-3 rounded-xl bg-primary/5 border border-primary/15 text-[10px] text-on-surface/80 leading-relaxed space-y-1",children:[e.jsxs("p",{children:["• ",e.jsx("b",{children:"مقاس A5:"})," هو المقاس الرسمي المعتمد لبطاقات جرد الوسائل التعليمية بالجزائر."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"الطباعة على وجهين:"}),' قم بتحديد (الوجهان معاً) وضبط الطابعة على "Flip on short edge" لقلب الورقة بشكل سليم.']}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"توفير الورق (A4 مزدوج):"})," يتيح طباعة بطاقتين مستقلتين في ورقة واحدة وقصها لاحقاً."]})]})]})]})})}),e.jsxs("div",{className:"flex-1 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col items-center justify-start overflow-y-auto p-4 md:p-6 relative",children:[e.jsxs("div",{className:"w-full max-w-3xl flex flex-wrap items-center justify-between gap-3 mb-4 sticky top-0 z-20 bg-surface/90 backdrop-blur-md p-2 rounded-2xl border border-outline/15 shadow-sm",children:[j!=="table"&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>se("front"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${A==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الأمامي (Recto)"}),e.jsx("button",{type:"button",onClick:()=>se("back"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${A==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الخلفي (Verso)"})]}),e.jsx("div",{className:"text-xs font-bold text-on-surface/75 tabular-nums",children:j==="table"?`معاينة السجل كجدول · ${le.pagesCount} صفحة`:j==="all"?`البطاقة ${te+1} من ${b.length} · ${le.sheetsNeeded} ورقة`:y?`استمارة فارغة · ${pe} نسخة`:`بطاقة رقم: ${v.serialNumber}`}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>ve(r=>Math.max(50,r-15)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تصغير",children:e.jsx(ar,{size:15})}),e.jsxs("span",{className:"text-[11px] font-mono font-bold px-1.5 text-on-surface/80",children:[fe,"%"]}),e.jsx("button",{type:"button",onClick:()=>ve(r=>Math.min(180,r+15)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تكبير",children:e.jsx(nr,{size:15})}),e.jsx("button",{type:"button",onClick:()=>ve(100),className:"p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer",title:"إعادة ضبط 100%",children:e.jsx(lr,{size:13})})]})]}),e.jsx("div",{className:"transition-transform duration-200 origin-top my-auto shadow-2xl rounded-sm",style:{transform:`scale(${fe/100})`,width:he.w,height:j==="table"?"auto":he.h,minHeight:he.h,backgroundColor:"#ffffff",color:"#000000",boxShadow:"0 20px 40px -15px rgba(0,0,0,0.3)",border:"1px solid #d4d4d8",filter:be==="grayscale"?"grayscale(100%)":"none"},children:j==="table"?e.jsxs("div",{className:"p-6 text-right font-sans text-black",dir:"rtl",children:[e.jsxs("div",{className:"border-b-2 border-black pb-3 mb-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4",children:[e.jsxs("div",{className:"text-right",children:[e.jsx("div",{className:"font-bold text-xs",children:g.directorate}),e.jsx("div",{className:"font-bold text-xs",children:He}),e.jsx("div",{className:"font-bold text-[10px] text-gray-700",children:"مخبر العلوم الفيزيائية والعلوم الطبيعية"})]}),e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"font-black text-sm whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("div",{className:"font-bold text-xs",children:"وزارة التربية الوطنية"}),e.jsx("h2",{className:"text-base font-black mt-2 underline",children:"سجل بطاقات الجرد العام للوسائل والتجهيزات"})]}),e.jsxs("div",{className:"text-left font-bold text-xs",children:[e.jsxs("div",{children:["السنة الدراسية: ",g.academicYear||"2026/2027"]}),e.jsxs("div",{children:["العدد الإجمالي: ",b.length]})]})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-[9px] text-center",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-gray-100 font-bold border-b border-black",children:[e.jsx("th",{className:"border border-black p-1.5 w-8",children:"#"}),e.jsx("th",{className:"border border-black p-1.5 w-24",children:"رقم الجرد"}),e.jsx("th",{className:"border border-black p-1.5 text-right",children:"تعيين الشيء ومواصفاته"}),e.jsx("th",{className:"border border-black p-1.5 w-20",children:"الجرد التأسيسي"}),e.jsx("th",{className:"border border-black p-1.5 w-20",children:"المراجعة العشرية"}),e.jsx("th",{className:"border border-black p-1.5 w-12",children:"الكمية"}),e.jsx("th",{className:"border border-black p-1.5 w-28",children:"الممون / المصدر"}),e.jsx("th",{className:"border border-black p-1.5 w-16",children:"الحالة"}),e.jsx("th",{className:"border border-black p-1.5 w-24",children:"ملاحظات"})]})}),e.jsx("tbody",{children:b.slice(0,15).map((r,n)=>e.jsxs("tr",{className:"border-b border-black h-6",children:[e.jsx("td",{className:"border border-black p-1 font-bold",children:n+1}),e.jsx("td",{className:"border border-black p-1 font-mono font-bold",children:r.serialNumber}),e.jsx("td",{className:"border border-black p-1 text-right font-bold",children:r.name}),e.jsx("td",{className:"border border-black p-1",children:r.foundationalInventory||"---"}),e.jsx("td",{className:"border border-black p-1",children:r.decennialReview||"---"}),e.jsx("td",{className:"border border-black p-1 font-bold",children:r.totalQuantity}),e.jsx("td",{className:"border border-black p-1",children:r.supplier||"---"}),e.jsx("td",{className:"border border-black p-1",children:r.status||"جيدة"}),e.jsx("td",{className:"border border-black p-1",children:r.notes||"---"})]},r.id||n))})]}),b.length>15&&e.jsxs("div",{className:"text-center text-[8px] text-gray-500 mt-2 italic",children:["(يتم طباعة كافة التجهيزات الـ ",b.length," موزعة على صفحات السجل تلقائياً)"]})]}):e.jsxs("div",{className:"p-4 sm:p-5 flex flex-col h-full font-sans text-black",dir:"rtl",style:{height:he.h},children:[A==="front"?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1.5",children:[e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[Le&&e.jsxs("div",{className:"border-b-2 border-[#2b3d22] pb-1 mb-1.5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.6pt] font-bold shrink-0",children:[e.jsx("div",{className:"text-right truncate",children:He}),e.jsx("div",{className:"text-center font-black text-[#2b3d22] whitespace-nowrap",children:"مخبر العلوم الفيزيائية والعلوم الطبيعية"}),e.jsx("div",{className:"text-left truncate",children:" 2.6.2 "})]}),e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 mb-1.5 flex items-center justify-between shrink-0",children:[e.jsx("div",{className:"text-[9.5pt] font-black",children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"text-[7.5pt] font-extrabold tracking-wide text-gray-800",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:`border border-black px-2.5 mb-1.5 text-[7.5pt] font-bold bg-white shrink-0 ${u==="A4"?"py-2.5 space-y-2":"py-2 space-y-1.5"}`,children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:y?"":v.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:y?"":v.decennialReview||""})]})]}),e.jsxs("div",{className:"grid grid-cols-4 border border-black text-center mb-1.5 divide-x divide-x-reverse divide-black shrink-0",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"الفهرس"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Fichier"})]}),e.jsx("div",{className:`${u==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5 text-[7.5pt] font-black`,children:y?e.jsx("span",{className:"text-gray-400",children:"............"}):P.fichier.trim()||v.fichier||"وسائل تعليمية / Matériel didactique"})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"الفرع"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Section"})]}),e.jsx("div",{className:`${u==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5 text-[7.5pt] font-black`,children:y?e.jsx("span",{className:"text-gray-400",children:"............"}):P.section.trim()||v.section||"مخبر العلوم / Labo Sciences"})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"رقم الجرد"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsx("div",{className:`${u==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5 text-[9.5pt] font-black font-mono tabular-nums`,children:y?e.jsx("span",{className:"text-gray-400",children:"............"}):v.serialNumber})]}),e.jsxs("div",{children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold leading-tight",children:[e.jsx("div",{children:"ختم المؤسسة"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Cachet de l'établissement"})]}),e.jsx("div",{className:`${u==="A4"?"min-h-[68px]":"min-h-[48px]"} flex items-center justify-center p-1.5`,children:we&&!y?e.jsx(ut,{value:`DZ-EDU-DIDACTIC:${v.serialNumber}:${v.name}`,size:u==="A4"?42:34,level:"M"}):e.jsx("span",{className:"text-[6pt] text-gray-400",children:"الختم الرسمي / Cachet"})})]})]}),e.jsxs("div",{className:"border border-black mb-1.5 bg-white flex-[0.9] min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-1 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"text-[6pt] font-bold text-gray-700",children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:`p-2.5 flex-1 ${u==="A4"?"min-h-[80px]":"min-h-[54px]"} flex flex-col justify-center`,children:y?e.jsxs("div",{className:"space-y-3 pt-1",children:[e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})]}):e.jsx("div",{className:"text-[9.5pt] font-black uppercase tracking-wide",children:v.name})})]}),e.jsxs("div",{className:"border border-black mb-1.5 bg-white flex-[1.3] min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-1 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"text-[6pt] font-bold text-gray-700",children:"Spécifications techniques"})]}),e.jsx("div",{className:`p-2.5 flex-1 ${u==="A4"?"min-h-[104px]":"min-h-[68px]"} flex flex-col justify-center`,children:!y&&(P.characteristics.trim()||v.characteristics||v.notes)?e.jsx("div",{className:"text-[7.5pt] font-semibold leading-relaxed",children:P.characteristics.trim()||v.characteristics||v.notes}):e.jsxs("div",{className:"space-y-3 pt-1",children:[e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),u==="A4"&&e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})]})})]}),e.jsxs("div",{className:"grid grid-cols-12 border border-black bg-white flex-[0.95] min-h-0",children:[e.jsxs("div",{className:"col-span-4 border-l border-black flex flex-col min-h-0",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1.5 text-center text-[6.5pt] font-extrabold leading-tight shrink-0",children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Date d'entrée"})]}),e.jsx("div",{className:`flex-1 flex items-center justify-center p-2.5 font-mono font-bold text-[7.5pt] ${u==="A4"?"min-h-[78px]":"min-h-[54px]"}`,children:!y&&(P.entryDate.trim()||v.entryDate||v.foundationalInventory)?P.entryDate.trim()||v.entryDate||v.foundationalInventory:e.jsx("div",{className:`w-full border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})})]}),e.jsxs("div",{className:"col-span-8 flex flex-col min-h-0",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1.5 text-center text-[6.5pt] font-extrabold leading-tight shrink-0",children:[e.jsx("div",{children:"اللواحق"}),e.jsx("div",{className:"text-[5.8pt] font-bold text-gray-700",dir:"ltr",children:"Accessoires Éventuels"})]}),e.jsx("div",{className:`p-2.5 flex-1 ${u==="A4"?"min-h-[78px]":"min-h-[54px]"} flex flex-col justify-center`,children:!y&&(P.accessories.trim()||v.accessories)?e.jsx("div",{className:"text-[7.5pt] font-semibold leading-relaxed",children:P.accessories.trim()||v.accessories}):e.jsxs("div",{className:"space-y-3 pt-1",children:[e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`}),e.jsx("div",{className:`border-b ${V==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})]})})]})]})]}),e.jsx("div",{className:"shrink-0",children:e.jsxs("table",{className:"w-full border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:"border border-black p-1 w-[9%]",children:[e.jsx("div",{children:"الكمية"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:[e.jsx("div",{children:"سعر الوحدة"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Prix Unitaire (P.U.)"})]}),e.jsxs("th",{className:"border border-black p-1 w-[16%]",children:[e.jsx("div",{children:"المبلغ"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:"border border-black p-1 w-[23%]",children:[e.jsx("div",{children:"الممون"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:[e.jsx("div",{children:"التخصيص"}),e.jsx("div",{className:"text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Affectation"})]})]})}),e.jsx("tbody",{children:(()=>{const r=ge==="expanded"?u==="A4"?"h-[52px]":"h-[38px]":ge==="standard"?u==="A4"?"h-[40px]":"h-[30px]":u==="A4"?"h-[30px]":"h-[23px]";return e.jsxs(e.Fragment,{children:[!y&&e.jsxs("tr",{className:`${r} border-b border-black font-bold tabular-nums leading-tight`,children:[e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle",children:P.entryDate.trim()||v.entryDate||v.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle font-black",children:v.totalQuantity}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle",dir:"ltr",children:(()=>{const n=String(v.price||"").trim(),p=n?n.includes("دج")?n.replace(/دج/g,"").trim():n:"";return p?`${p} دج`:"—"})()}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle font-black",dir:"ltr",children:(()=>{const n=String(v.price||"").trim(),p=n?n.includes("دج")?n.replace(/دج/g,"").trim():n:"",U=p?Number(p.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(U)&&U>0&&v.totalQuantity>0?`${Math.round(U*v.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle truncate",children:v.supplier||"—"}),e.jsx("td",{className:"border border-black px-1 py-0.5 align-middle truncate",children:P.affectation.trim()||v.affectation||v.location||"مخبر الوسائل التعليمية"})]}),[...Array(y?5:4)].map((n,p)=>e.jsxs("tr",{className:`${r} border-b border-black`,children:[e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "}),e.jsx("td",{className:"border border-black px-1 py-0.5",children:" "})]},p))]})})()})]})}),Pe&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 flex items-center justify-between text-[6pt] text-gray-600 tabular-nums shrink-0",children:[e.jsxs("span",{children:[g.schoolName," · ",g.academicYear||"2026/2027"]}),e.jsxs("span",{children:["الوجه الأمامي · صفحة 1 من ",le.pagesCount]})]})]}):e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1.5",children:[e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between shrink-0",children:[e.jsxs("div",{className:"text-[9.5pt] font-black",children:["بطاقة جرد الوسائل التعليمية",!y&&e.jsxs("span",{className:"font-mono text-[8pt] ms-1.5",children:["(",v.serialNumber,")"]})]}),e.jsx("div",{className:"text-[7.5pt] font-extrabold tracking-wide text-gray-800",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1.5",children:[e.jsxs("div",{className:"flex-[1.15] min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:"w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black h-6",children:[e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:["التاريخ",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date"})]}),e.jsxs("th",{className:"border border-black p-1 w-[50%]",children:["اسم الموظف المسؤول",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Nom de l'agent responsable"})]}),e.jsxs("th",{className:"border border-black p-1 w-[28%]",children:["الإمضاء",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Signature"})]})]})}),e.jsx("tbody",{children:[...Array(u==="A4"?10:7)].map((r,n)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},n))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:"w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[15%]",children:["تاريخ القرار",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[8%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:"border border-black p-0.5 w-[32%]",children:["الإمضاء",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[18%]",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[27%]",children:["التعيين الجديد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["المقتصد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["العون المسؤول",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(u==="A4"?8:6)].map((r,n)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},n))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex items-center justify-between text-[7pt] font-black shrink-0",children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:"w-full h-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[15%]",children:["تاريخ القرار",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[8%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:"border border-black p-0.5 w-[32%]",children:["الإمضاء",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[18%]",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:"border border-black p-1 w-[27%]",children:["ملاحظة (التعيين)",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Observation (Affectation)"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["المقتصد",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:"border border-black p-0.5 w-[16%]",children:["العون المسؤول",e.jsx("span",{className:"block text-[5.5pt] font-bold text-gray-700",dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(u==="A4"?8:6)].map((r,n)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},n))})]})]})]}),e.jsx("div",{className:"text-[6pt] text-gray-600 border-t border-black pt-1 text-center shrink-0",children:"بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique"})]}),Pe&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-1 flex items-center justify-between text-[6pt] text-gray-600 tabular-nums shrink-0",children:[e.jsxs("span",{children:[g.schoolName," · ",g.academicYear||"2026/2027"]}),e.jsxs("span",{children:[A==="front"?"الوجه الأمامي":"الوجه الخلفي"," · صفحة ",A==="front"?1:2," من ",le.pagesCount]})]})]})})]})]}),e.jsxs("div",{className:"px-5 py-3 bg-surface-container-low border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0",children:[e.jsxs("div",{className:"text-xs font-bold text-on-surface/70 flex items-center gap-2",children:[e.jsx("span",{className:"p-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",children:e.jsx(ht,{size:14})}),e.jsxs("span",{children:["النموذج جاهز للطباعة بالتنسيق المعتمد (",u," • ",T==="both"?"الوجهان معاً":T==="front"?"وجه أمامي":"وجه خلفي"," • ",j==="table"?"السجل كجدول":j==="all"?`جميع البطاقات (${b.length})`:"بطاقة مفردة",")"]})]}),e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("button",{type:"button",onClick:f,className:"px-4 py-2 bg-surface text-on-surface/70 hover:text-on-surface hover:bg-surface-container rounded-xl text-xs font-bold transition-all border border-outline/10 cursor-pointer",children:"إغلاق"}),e.jsx("button",{type:"button",onClick:Fe,disabled:Re,className:"px-7 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:Re?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(qe,{size:15}),e.jsx("span",{children:"طباعة البطاقات الآن"})]})})]})]})]})})})}function Fr(){var vt;const{t:s,i18n:f}=Yt(),{schoolId:b,schoolName:N,directorate:$,commune:S,academicYear:F,schoolLogo:E}=Zt(),[q,z]=c.useState(()=>(E||"").trim()||it);c.useEffect(()=>{z((E||"").trim()||it)},[E]);const{openPrintSettingsModal:Q,openPrintPreview:L}=Gt(),[k,Y]=c.useState([]),[J,w]=c.useState(!0),[o,i]=c.useState(""),[D,d]=c.useState(null),[g,M]=c.useState(!1),[_,B]=c.useState("filled"),[j,K]=c.useState(0),[u,W]=c.useState("A5"),[T,X]=c.useState("both"),[A,se]=c.useState("all"),[P,ce]=c.useState("front"),[te,re]=c.useState(!0),[ue,Ze]=c.useState(!0),[fe,ve]=c.useState(!0),[ae,Ne]=c.useState("color"),Xe="bilingual_didactic",[Qe,Be]=c.useState("dotted"),[O,pe]=c.useState({fichier:"",section:"",affectation:""}),[de,be]=c.useState(1),[ne,Ge]=c.useState(!1),[ee,Le]=c.useState("all"),[xe,we]=c.useState(""),[G,ke]=c.useState(new Set),[Z,V]=c.useState("compact"),[_e,ge]=c.useState("compact"),[ye,Ie]=c.useState("interleaved"),[$e,ze]=c.useState("short"),[De,Pe]=c.useState(!1),[Ve,et]=c.useState("normal"),[Je,Re]=c.useState(!1),[Ee,tt]=c.useState(!1),[R,v]=c.useState("serialNumber"),[y,le]=c.useState("asc"),Te=Ot(),{data:Ce,loading:Fe}=Kt("equipment","/api/db/equipment");c.useEffect(()=>{const t=()=>{};return window.addEventListener("afterprint",t),()=>window.removeEventListener("afterprint",t)},[]),c.useEffect(()=>{Ce&&(Y(t=>t.length===Ce.length&&t.length===0?t:Ce.filter(l=>l.type!=="glassware").map(l=>({id:l.id,serialNumber:l.serialNumber||"",name:l.smartNameAr||l.name||"",foundationalInventory:l.registrationDate||l.foundationalInventory||"",decennialReview:l.decennialReview||"",totalQuantity:l.totalQuantity||1,supplier:l.source||l.supplier||"",price:l.price||"",location:l.location||"",exitDate:l.exitDate||"",status:l.status==="functional"?"جيدة":l.status==="maintenance"?"تحتاج صيانة":l.status==="broken"?"عاطلة":l.status||"جيدة",notes:l.notes||""}))),w(Fe))},[Ce,Fe]);const je=async(t,a,l)=>{try{let m=l,C=a;a==="status"&&(l==="جيدة"?m="functional":l==="تحتاج صيانة"||l==="في الإصلاح"?m="maintenance":(l==="عاطلة"||l==="مفقودة")&&(m="broken")),await kt(t,{[C]:m}),Y(h=>h.map(I=>I.id===t?{...I,[a]:l}:I))}catch(m){console.error("Failed to update equipment card:",m)}},me=t=>{R===t?le(a=>a==="asc"?"desc":"asc"):(v(t),le(t==="totalQuantity"||t==="foundationalInventory"||t==="decennialReview"||t==="price"||t==="exitDate"?"desc":"asc"))},He=Ae.useMemo(()=>[...k].sort((t,a)=>{if(!y)return 0;if(R==="index"||R==="serialNumber"){const h=Ct(t.serialNumber),I=Ct(a.serialNumber);return h!==I?y==="asc"?h-I:I-h:y==="asc"?(t.serialNumber||"").localeCompare(a.serialNumber||"",void 0,{numeric:!0}):(a.serialNumber||"").localeCompare(t.serialNumber||"",void 0,{numeric:!0})}if(R==="totalQuantity"){const h=Number(t.totalQuantity)||0,I=Number(a.totalQuantity)||0;return y==="desc"?I-h:h-I}if(R==="foundationalInventory"||R==="decennialReview"||R==="exitDate"){const h=St(t[R]),I=St(a[R]);return h<0&&I<0?0:h<0?1:I<0?-1:y==="desc"?I-h:h-I}if(R==="price"){const h=dt(t.price),I=dt(a.price);return h<0&&I<0?0:h<0?1:I<0?-1:y==="desc"?I-h:h-I}if(R==="name"){const h=At(t.name),I=At(a.name),Ke=h.localeCompare(I,"ar",{numeric:!0,sensitivity:"base"});return y==="asc"?Ke:-Ke}const l=String(t[R]||"").trim(),m=String(a[R]||"").trim();if(!l&&!m)return 0;if(!l)return 1;if(!m)return-1;const C=l.localeCompare(m,"ar",{numeric:!0,sensitivity:"base"});return y==="asc"?C:-C}),[k,y,R]),Me=Ae.useMemo(()=>He.filter(t=>t.name.toLowerCase().includes(o.toLowerCase())||t.serialNumber.toLowerCase().includes(o.toLowerCase())||t.supplier&&t.supplier.toLowerCase().includes(o.toLowerCase())||t.location&&t.location.toLowerCase().includes(o.toLowerCase())||t.notes&&t.notes.toLowerCase().includes(o.toLowerCase())),[He,o]),he=Ae.useCallback(t=>{var a,l,m,C;return!((a=t.foundationalInventory)!=null&&a.trim())||!((l=t.decennialReview)!=null&&l.trim())||!((m=t.supplier)!=null&&m.trim())||!((C=t.location)!=null&&C.trim())},[]),r=Ae.useMemo(()=>({total:k.length,good:k.filter(t=>t.status==="جيدة"||t.status==="functional").length,maintenance:k.filter(t=>t.status==="تحتاج صيانة"||t.status==="maintenance"||t.status==="في الإصلاح").length,broken:k.filter(t=>t.status==="عاطلة"||t.status==="broken"||t.status==="مفقودة").length,incomplete:k.filter(he).length,totalUnits:k.reduce((t,a)=>t+(Number(a.totalQuantity)||0),0),totalValue:k.reduce((t,a)=>{const l=dt(a.price);return l>0?t+l*(Number(a.totalQuantity)||0):t},0)}),[k,he]),n=Ae.useMemo(()=>{let t=Me;return ee==="functional"?t=t.filter(a=>a.status==="جيدة"||a.status==="functional"):ee==="maintenance"?t=t.filter(a=>a.status==="تحتاج صيانة"||a.status==="maintenance"||a.status==="في الإصلاح"):ee==="broken"?t=t.filter(a=>a.status==="عاطلة"||a.status==="broken"||a.status==="مفقودة"):ee==="incomplete"&&(t=t.filter(he)),t},[Me,ee,he]),p=Ae.useMemo(()=>{if(G.size===0)return n;const t=n.filter(a=>G.has(a.id));return t.length>0?t:n},[n,G]),U=Ae.useMemo(()=>Et({itemCount:p.length,paperFormat:u,printSides:T,printScope:A,copies:de,isBlank:_==="blank"}),[p.length,u,T,A,de,_]),lt=t=>{ke(a=>{const l=new Set(a);return l.has(t)?l.delete(t):l.add(t),l})},Qt=()=>{const t=n.map(l=>l.id),a=t.length>0&&t.every(l=>G.has(l));ke(a?new Set:new Set(t))},rt=t=>{if(t==="clear"){ke(new Set);return}const a=n.filter(l=>t==="functional"?l.status==="جيدة"||l.status==="functional":t==="attention"?l.status!=="جيدة"&&l.status!=="functional":he(l));ke(new Set(a.map(l=>l.id)))},st=t=>{t==="official_a5"?(B("filled"),W("A5"),X("both"),Ne("color"),ge("compact"),ve(!0),re(!0),be(1)):t==="eco_dual"?(B("filled"),W("A4_DUAL"),X("both"),Ne("grayscale"),ge("compact"),Ie("front_then_back")):t==="front_audit"?(B("filled"),W("A4"),X("front"),Ne("color"),re(!0),ze("full"),Pe(!0)):t==="blank_batch"&&(B("blank"),se("single"),W("A5"),X("both"),Be("dotted"),ge("compact"),be(10))},Lt=async()=>{const t=F||"2026/2027",a=G.size>0?p:n.filter(l=>{var m;return!((m=l.decennialReview)!=null&&m.trim())});if(a.length!==0){Re(!0);try{await Promise.all(a.map(m=>kt(m.id,{decennialReview:t})));const l=new Set(a.map(m=>m.id));Y(m=>m.map(C=>l.has(C.id)?{...C,decennialReview:t}:C))}catch(l){console.error("Bulk decennial review update failed:",l)}finally{Re(!1)}}},Tt=t=>{const a=p.findIndex(l=>l.id===t.id);K(a>=0?a:0),we(t.id),d(t),se("single"),B("filled"),M(!0)},gt=()=>{d(null),se("all"),B("filled"),K(0),M(!0)},Ut=()=>{d(null),se("single"),B("blank"),K(0),M(!0)},qt=()=>{d(null),se("single"),B(n.length>0?"filled":"blank"),K(0),M(!0)},yt=()=>{L({title:"سجل بطاقات الجرد العام للوسائل والتجهيزات التعليمية",subtitle:`${$} • ${Ue(N,S)} • السنة الدراسية: ${F||"2026/2027"}`,type:"table",headers:["#","رقم الجرد العام","تعيين الشيء / التجهيز","الجرد التأسيسي","المراجعة العشرية","الكمية","المصدر / الممون","الموقع والمقر","الحالة الوظيفية","ملاحظات"],rows:n.map((t,a)=>[a+1,t.serialNumber,t.name,t.foundationalInventory||"—",t.decennialReview||"—",t.totalQuantity,t.supplier||"—",t.location||"مخبر الوسائل",t.status,t.notes||"—"]),suggestedOrientation:"landscape"})},Bt=()=>{try{const t=p.map((m,C)=>({الرقم:C+1,"رقم الجرد العام":m.serialNumber,"تعيين الشيء":m.name,"الجرد التأسيسي":m.foundationalInventory||"—","المراجعة العشرية":m.decennialReview||"—",الكمية:m.totalQuantity,"المصدر / الممون":m.supplier||"—","مكان الحفظ والموقع":m.location||"—","الحالة الوظيفية":m.status,ملاحظات:m.notes||"—"})),a=Oe.json_to_sheet(t);a["!cols"]=[{wch:8},{wch:16},{wch:32},{wch:16},{wch:16},{wch:10},{wch:26},{wch:22},{wch:16},{wch:28}];const l=Oe.book_new();Oe.book_append_sheet(l,a,"سجل بطاقات الجرد"),_t(l,`سجل_بطاقات_الجرد_${N||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.xlsx`)}catch(t){console.error("Excel export error:",t)}},at=async(t=A,a)=>{if(se(t),a)d(a);else if(t==="single"&&xe){const l=p.find(m=>m.id===xe);l&&d(l)}else t==="single"&&p[j]?d(p[j]):d(null);tt(!0);try{const l=C=>({...C,fichier:O.fichier.trim()||void 0,section:O.section.trim()||void 0,affectation:O.affectation.trim()||void 0});let m=[];if(_==="blank")m=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...O.fichier.trim()?{fichier:O.fichier.trim()}:{},...O.section.trim()?{section:O.section.trim()}:{},...O.affectation.trim()?{affectation:O.affectation.trim()}:{}}];else if(t==="table"||t==="all")m=p.map(l);else{const C=xe?p.find(I=>I.id===xe):null,h=a||C||(p[j]?p[j]:D||p[0]);m=h?[l(h)]:[]}await Mt({items:m,paperFormat:u,printSides:T,printScope:_==="blank"?"single":t,cardTemplate:Xe,directorate:$,schoolName:N,commune:S,academicYear:F,includeOfficialHeader:fe,includeQrCode:te,includeSupervisorStamp:ue,colorMode:ae,isEconomical:ae==="grayscale",copies:de,lineStyle:Qe,financialTableHeight:_e,duplexOrder:ye,qrPayloadMode:$e,includePageFooter:De,printFontScale:Ve})}catch(l){console.warn("Iframe print error, falling back to window.print():",l),setTimeout(()=>{window.print()},100)}finally{tt(!1)}},jt=Me[j]||Me[0]||D,Se=({field:t})=>R!==t?e.jsx(mr,{size:14,className:"opacity-30 group-hover:opacity-100 transition-opacity"}):y==="asc"?e.jsx(hr,{size:14}):e.jsx($t,{size:14});if(J)return e.jsx("div",{className:"flex items-center justify-center min-h-[400px]",children:e.jsx("div",{className:"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"})});const Vt=A==="single"?D?[D]:jt?[jt]:[]:Me;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"hidden print:block font-sans rtl",dir:"rtl",children:[e.jsx("style",{children:`
            @media print {
              @page {
                ${u==="A5"?"size: A5 portrait; margin: 4mm;":A==="table"?"size: A4 landscape; margin: 8mm;":"size: A4 portrait; margin: 6mm;"}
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
          `}),A==="table"?e.jsxs("div",{className:"w-full text-black",children:[e.jsx("div",{className:"border-b-2 border-black pb-3 mb-4",children:e.jsxs("div",{className:"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 text-xs font-bold leading-tight",children:[e.jsxs("div",{className:"text-right",children:[$,e.jsx("br",{}),Ue(N,S),e.jsx("br",{}),"مخبر العلوم الفيزيائية والعلوم الطبيعية"]}),e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-sm font-black whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("div",{className:"text-xs font-bold",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"text-base font-black mt-1 underline decoration-double",children:"سجل بطاقات الجرد العام للوسائل التعليمية"})]}),e.jsxs("div",{className:"text-left text-xs font-bold",children:["السنة الدراسية: ",F||"2026/2027",e.jsx("br",{}),"تاريخ الطباعة: ",new Date().toLocaleDateString("ar-DZ"),e.jsx("br",{}),"عدد التجهيزات: ",Me.length]})]})}),e.jsxs("table",{className:"w-full border-collapse border-2 border-black text-[9pt]",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-gray-100 font-bold border-b-2 border-black",children:[e.jsx("th",{className:"border border-black p-1 text-center w-8",children:"رقم"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"رقم الجرد"}),e.jsx("th",{className:"border border-black p-1 text-right",children:"تعيين الجهاز / المادة"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"الجرد التأسيسي"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"المراجعة العشرية"}),e.jsx("th",{className:"border border-black p-1 text-center w-12",children:"الكمية"}),e.jsx("th",{className:"border border-black p-1 text-center w-28",children:"الممون / المصدر"}),e.jsx("th",{className:"border border-black p-1 text-center w-20",children:"الحالة"}),e.jsx("th",{className:"border border-black p-1 text-right w-40",children:"ملاحظات"})]})}),e.jsx("tbody",{children:Me.map((t,a)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:a+1}),e.jsx("td",{className:"border border-black p-1 text-center font-black",children:t.serialNumber}),e.jsx("td",{className:"border border-black p-1 text-right font-bold",children:t.name}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.decennialReview||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-semibold",children:t.status}),e.jsx("td",{className:"border border-black p-1 text-right text-[8pt]",children:t.notes||"—"})]},t.id))})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-6 text-center text-xs font-bold mt-8 pt-4 border-t-2 border-black",children:[e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"مسؤول المخبر الرئيسي"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"مدير المؤسسة :"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]})]})]}):e.jsx("div",{children:Vt.map(t=>{var Ke,Nt;const a=_==="blank"||!((Ke=t.name)!=null&&Ke.trim())&&!((Nt=t.serialNumber)!=null&&Nt.trim()),l=O.fichier.trim()||(a?"":ft(t.name)),m=O.section.trim()||(a?"":"مخبر العلوم / Labo Sciences"),C=O.affectation.trim()||t.location||"",h=t.price?Number(String(t.price).replace(/[^\d.]/g,"")):NaN;!a&&!Number.isNaN(h)&&h>0&&t.totalQuantity>0&&`${Math.round(h*t.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}`;const I=Qe==="solid"?"border-solid":"border-dotted";return e.jsxs(Ae.Fragment,{children:[(T==="both"||T==="front")&&e.jsx("div",{className:u==="A5"?"pcard-a5":"pcard-a4",children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[fe&&e.jsxs("div",{className:"border-b-2 border-[#2b3d22] pb-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.8pt] font-bold",children:[e.jsx("div",{className:"text-right truncate",children:Ue(N,S)}),e.jsx("div",{className:"text-left truncate",children:"مخبر العلوم الفيزيائية والعلوم الطبيعية"})]}),e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsx("div",{className:"text-[9.5pt] font-black",children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"border border-black px-2.5 py-2 text-[7.5pt] font-bold bg-white space-y-1.5",children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${I} border-gray-600 text-center font-mono font-black`,children:a?"":t.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${I} border-gray-600 text-center font-mono font-black`,children:a?"":t.decennialReview||""})]})]}),e.jsxs("div",{className:"grid grid-cols-4 border border-black text-center divide-x divide-x-reverse divide-black",children:[e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["الفهرس",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Fichier"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1 text-[7pt] font-black",children:l||"............"})]}),e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["الفرع",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Section"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1 text-[7pt] font-black",children:m||"............"})]}),e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1 text-[9pt] font-black font-mono",children:a?"............":t.serialNumber})]}),e.jsxs("div",{className:"flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black py-1 px-1 text-[6.5pt] font-extrabold",children:["ختم المؤسسة",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Cachet de l'établissement"})]}),e.jsx("div",{className:"min-h-[38px] flex items-center justify-center p-1",children:te&&!a?e.jsx(ut,{value:`DZ-EDU-DIDACTIC:${t.serialNumber}:${t.name}`,size:28}):e.jsx("span",{className:"text-[6pt] text-gray-500",children:"الختم الرسمي / Cachet"})})]})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center font-black text-[9.5pt]",children:a?e.jsx("div",{className:`w-full border-b ${I} border-gray-600 h-4`}):t.name})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"Spécifications techniques"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center text-[7.5pt] font-semibold",children:a?e.jsx("div",{className:`w-full border-b ${I} border-gray-600 h-4`}):t.notes||""})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["تاريخ الدخول",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:"border border-black p-1 w-[9%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["سعر الوحدة",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"P.U."})]}),e.jsxs("th",{className:"border border-black p-1 w-[16%]",children:["المبلغ",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:"border border-black p-1 w-[23%]",children:["الممون",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:["التخصيص",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!a&&e.jsxs("tr",{className:"border-b border-black font-bold tabular-nums h-6",children:[e.jsx("td",{className:"border border-black p-1",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 font-black",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1",dir:"ltr",children:(()=>{const oe=String(t.price||"").trim(),ie=oe?oe.includes("دج")?oe.replace(/دج/g,"").trim():oe:"";return ie?`${ie} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1 font-black",dir:"ltr",children:(()=>{const oe=String(t.price||"").trim(),ie=oe?oe.includes("دج")?oe.replace(/دج/g,"").trim():oe:"",ot=ie?Number(ie.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(ot)&&ot>0&&t.totalQuantity>0?`${Math.round(ot*t.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1",children:C||"مخبر الوسائل التعليمية"})]}),[...Array(a?5:4)].map((oe,ie)=>e.jsxs("tr",{className:"border-b border-black h-6",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ie))]})]})]})}),(T==="both"||T==="back")&&e.jsx("div",{className:u==="A5"?"pcard-a5":"pcard-a4",children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsxs("div",{className:"text-[9.5pt] font-black",children:["بطاقة جرد الوسائل التعليمية ",!a&&`(${t.serialNumber})`]}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-1 w-[22%]",children:"التاريخ / Date"}),e.jsx("th",{className:"border border-black p-1 w-[50%]",children:"اسم الموظف المسؤول / Nom de l'agent responsable"}),e.jsx("th",{className:"border border-black p-1 w-[28%]",children:"الإمضاء / Signature"})]})}),e.jsx("tbody",{children:[...Array(u==="A4"?8:6)].map((oe,ie)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ie))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["التعيين الجديد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(u==="A4"?6:5)].map((oe,ie)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ie))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Observation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(u==="A4"?6:5)].map((oe,ie)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ie))})]})]}),e.jsx("div",{className:"text-[6pt] text-gray-700 border-t border-black pt-1 text-center",children:"بطاقة جرد فردية مزدوجة اللغة (عربي / فرنسي) — Fiche d'inventaire bilingue du matériel didactique"})]})})]},t.id)})})]}),e.jsxs("div",{className:"max-w-7xl mx-auto p-4 md:p-8 bg-surface shadow-2xl rounded-[40px] my-8 font-sans transition-all duration-500 no-print",dir:f.language==="ar"?"rtl":"ltr",children:[e.jsxs("header",{className:"border-b-4 border-double border-primary/20 pb-6 mb-8",children:[e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 text-sm font-bold text-on-surface/85",children:[e.jsxs("div",{className:"space-y-1 text-center md:text-start leading-relaxed",children:[e.jsx("p",{className:"font-black text-on-surface",children:$!=null&&$.trim().startsWith("مديرية")?$.trim():`${s("inventory_cards.directorate_label","مديرية التربية لولاية:")} ${$||""}`.trim()}),e.jsx("p",{className:"font-bold text-on-surface/80",children:Ue(N,S)}),e.jsx("p",{className:"text-xs font-bold text-secondary",children:"مخبر العلوم الفيزيائية والعلوم الطبيعية"})]}),e.jsxs("div",{className:"flex flex-col items-center justify-center text-center order-first md:order-none",children:[e.jsx("p",{className:"text-lg sm:text-xl font-black text-primary tracking-tight whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-sm sm:text-base font-bold text-on-surface/90 mt-0.5",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"mt-3 flex items-center justify-center",children:e.jsx("img",{src:q,alt:"شعار المؤسسة",referrerPolicy:"no-referrer",onError:()=>z(it),className:"h-16 w-16 object-contain"})})]}),e.jsxs("div",{className:"space-y-1 text-center md:text-end leading-relaxed",children:[e.jsxs("p",{className:"text-on-surface/80",children:[s("inventory_cards.academic_year","السنة الدراسية:")," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:F||"2026/2027"})]}),e.jsxs("p",{className:"text-xs text-secondary",children:["إجمالي التجهيزات المسجلة:"," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:k.length})]})]})]}),e.jsx("div",{className:"mt-6 pt-5 border-t border-primary/15 text-center",children:e.jsx("h2",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:s("inventory_cards.registry_title","سجل بطاقات الجرد - مخبر الوسائل التعليمية")})})]}),e.jsxs("div",{className:"mb-6 no-print rounded-2xl border border-sky-200 dark:border-sky-800/50 bg-sky-50/70 dark:bg-sky-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3",children:[e.jsx("div",{className:"text-xs sm:text-sm font-bold text-sky-950 dark:text-sky-100",children:"تنبيه تنظيمي: الزجاجيات المخبرية لا تخضع لبطاقات الجرد الدائم (تم استبعادها تلقائياً من هذا السجل)، ولديها بطاقات مخزون خاصة مثل المواد الكيميائية."}),e.jsx("button",{type:"button",onClick:()=>Te(wt.GLASSWARE_STORE),className:"px-4 py-2 rounded-xl bg-primary text-white text-xs font-black hover:bg-primary/90 transition-colors cursor-pointer",children:"فتح مخزن الزجاجيات وبطاقات المخزون"})]}),e.jsxs("div",{className:"flex flex-wrap justify-between items-center gap-4 mb-6 no-print",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-3",children:[e.jsxs("button",{onClick:()=>Te(wt.EQUIPMENT),className:"group flex items-center gap-2 px-5 py-3.5 bg-primary text-white rounded-2xl font-black shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer",children:[e.jsx(or,{size:18,className:"group-hover:rotate-90 transition-transform duration-300"}),s("inventory_cards.btn_add_equipment","إضافة تجهيز")]}),e.jsxs("button",{onClick:()=>Ge(t=>!t),className:x("group flex items-center gap-2.5 px-5 py-3.5 rounded-2xl font-black shadow-lg transition-all text-sm cursor-pointer border-2",ne?"bg-amber-600 text-white border-amber-500 shadow-amber-600/30 scale-[1.02]":"bg-surface-container-high hover:bg-surface-container-highest text-primary border-primary/20 hover:border-primary/40 shadow-sm"),title:"فتح وإغلاق لوحة خيارات وإعدادات الطباعة الرسمية",children:[e.jsx(pt,{size:18,className:x("transition-transform duration-300",ne&&"rotate-90")}),e.jsx("span",{children:"خيارات الطباعة"}),e.jsxs("span",{className:x("text-[10px] px-2 py-0.5 rounded-full font-bold",ne?"bg-white/25 text-white":"bg-primary/10 text-primary"),children:[u," • ",ae==="color"?"ملون":ae==="grayscale"?"رمادي":"أبيض/أسود"]}),e.jsx($t,{size:14,className:x("transition-transform duration-300",ne&&"rotate-180")})]}),e.jsxs("button",{onClick:gt,className:"flex items-center gap-2 px-5 py-3.5 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-black shadow-lg shadow-amber-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer",title:"معاينة نموذج البطاقة وتنسيقها في نافذة مخصصة",children:[e.jsx(nt,{size:18}),e.jsx("span",{children:"معاينة نموذج الطباعة"})]}),e.jsxs("button",{onClick:()=>at(A),disabled:Ee,className:"flex items-center gap-2 px-5 py-3.5 bg-secondary hover:bg-secondary-dim text-white rounded-2xl font-black shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer disabled:opacity-50",title:"طباعة بطاقات الجرد مباشرة بالإعدادات المحددة",children:[Ee?e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}):e.jsx(qe,{size:18}),e.jsx("span",{children:s("inventory_cards.btn_print_cards","طباعة بطاقات الجرد")})]}),e.jsxs("button",{onClick:Ut,className:"flex items-center gap-2 px-4 py-3.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 rounded-2xl font-black shadow-sm transition-all text-xs cursor-pointer whitespace-nowrap shrink-0",title:"طباعة استمارة بطاقة جرد فارغة للملء اليدوي",children:[e.jsx(zt,{size:16}),e.jsx("span",{children:"استمارة فارغة"})]}),e.jsxs("button",{type:"button",onClick:qt,className:"flex items-center gap-2 px-4 py-3.5 bg-primary/10 hover:bg-primary/15 text-primary border border-primary/25 rounded-2xl font-black shadow-xs transition-all text-xs cursor-pointer whitespace-nowrap shrink-0",title:"فتح نموذج بطاقة جرد الوسائل التعليمية المزدوج اللغة (عربي / فرنسي - Recto/Verso)",children:[e.jsx(We,{size:16}),e.jsx("span",{children:"بطاقة جرد الوسائل التعليمية (عربي/فرنسي)"})]}),e.jsxs("button",{onClick:yt,className:"flex items-center gap-2 px-4 py-3.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-2xl font-black shadow transition-all text-xs cursor-pointer",title:"معاينة وطباعة السجل الإجمالي كجدول رسمي A4 أفقي",children:[e.jsx(Ye,{size:16}),e.jsx("span",{children:"السجل كجدول"})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-3 flex-1 max-w-xl justify-end",children:[e.jsxs("div",{className:"flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-2xl border border-primary/20 shadow-inner",title:"فرز وتنسيق سجل بطاقات الجرد حسب رقم الجرد، التسمية، الجرد التأسيسي، أو الكمية",children:[e.jsx(ir,{size:16,className:"text-primary shrink-0"}),e.jsxs("select",{className:"bg-transparent border-none text-xs font-black text-primary focus:ring-0 cursor-pointer py-1",value:`${R}_${y}`,onChange:t=>{const a=t.target.value,[l,m]=a.split("_");v(l),le(m)},children:[e.jsx("option",{value:"serialNumber_asc",children:"الترتيب: رقم الجرد (تصاعدي 1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"الترتيب: رقم الجرد (تنازلي 99 ← 1)"}),e.jsx("option",{value:"name_asc",children:"الترتيب: التسمية (أبجدياً أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"الترتيب: التسمية (أبجدياً ي ← أ)"}),e.jsx("option",{value:"foundationalInventory_desc",children:"الترتيب: الجرد التأسيسي (الأحدث أولاً)"}),e.jsx("option",{value:"foundationalInventory_asc",children:"الترتيب: الجرد التأسيسي (الأقدم أولاً)"}),e.jsx("option",{value:"totalQuantity_desc",children:"الترتيب: الكمية (من الأكبر إلى الأصغر)"}),e.jsx("option",{value:"totalQuantity_asc",children:"الترتيب: الكمية (من الأصغر إلى الأكبر)"}),e.jsx("option",{value:"supplier_asc",children:"الترتيب: الممون"}),e.jsx("option",{value:"status_asc",children:"الترتيب: الحالة الوظيفية"})]})]}),e.jsxs("div",{className:"relative flex-1 min-w-[220px] max-w-sm group",children:[e.jsx(cr,{className:x("absolute top-1/2 -translate-y-1/2 text-primary/40 group-focus-within:text-primary transition-colors",f.language==="ar"?"right-5":"left-5"),size:18}),e.jsx("input",{type:"text",placeholder:s("inventory_cards.search_placeholder","بحث في السجل بالرقم أو التعيين أو الممون..."),className:x("w-full py-3.5 bg-surface-container-low border-2 border-transparent focus:border-primary/20 focus:bg-surface rounded-2xl font-bold text-xs md:text-sm shadow-inner transition-all outline-none",f.language==="ar"?"pr-12 pl-4":"pl-12 pr-4"),value:o,onChange:t=>i(t.target.value)})]})]})]}),e.jsx(bt,{children:ne&&e.jsx(xt.div,{initial:{opacity:0,height:0,y:-10},animate:{opacity:1,height:"auto",y:0},exit:{opacity:0,height:0,y:-10},transition:{duration:.25},className:"overflow-hidden mb-8 no-print",children:e.jsxs("div",{className:"bg-gradient-to-br from-surface-container-low to-surface-container p-5 md:p-6 rounded-3xl border-2 border-amber-500/30 shadow-xl space-y-6",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25",children:e.jsx(pt,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-base font-black text-primary",children:"لوحة خيارات وإعدادات الطباعة الذكية"}),e.jsxs("p",{className:"text-xs text-on-surface/65 font-medium mt-0.5 tabular-nums",children:[G.size>0?`نطاق مخصص: ${p.length} تجهيز محدد`:o.trim()?`تصفية نشطة: "${o}" · ${p.length} من ${k.length}`:`${p.length} تجهيز جاهز من أصل ${k.length}`," · ",U.pagesCount," صفحة (",U.sheetsNeeded," ورقة طباعة)"]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>st("official_a5"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A5 رسمي"}),e.jsx("button",{type:"button",onClick:()=>st("eco_dual"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>st("front_audit"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"مراجعة أمامية + QR شامل"}),e.jsx("button",{type:"button",onClick:()=>st("blank_batch"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-amber-500/15 hover:text-amber-800 border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"10 استمارات فارغة"}),e.jsxs("button",{type:"button",onClick:Q,className:"px-3 py-1.5 rounded-lg text-xs font-black bg-surface hover:bg-surface-container text-primary border border-primary/20 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"فتح إعدادات الطباعة العامة للمؤسسة والشعار",children:[e.jsx(dr,{size:14}),e.jsx("span",{children:"إعدادات المؤسسة"})]}),e.jsx("button",{type:"button",onClick:()=>Ge(!1),className:"p-2 rounded-xl text-on-surface/50 hover:text-on-surface hover:bg-surface transition-colors cursor-pointer",title:"إخفاء لوحة خيارات الطباعة",children:e.jsx(Pt,{size:18})})]})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(It,{size:14}),e.jsx("span",{children:"1. نطاق الطباعة من الصفحة:"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60",children:[n.length," تجهيز"]})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"all",label:`البطاقات المعروضة (${n.length})`,icon:ct},{id:"single",label:"بطاقة تجهيز محددة",icon:We},{id:"table",label:"جدول السجل العام (A4 أفقي)",icon:Ye}].map(t=>e.jsxs("button",{type:"button",onClick:()=>{se(t.id),t.id==="table"&&(B("filled"),W("A4")),t.id==="single"&&!xe&&n[0]&&we(n[0].id)},className:x("w-full p-2.5 rounded-xl text-right text-xs font-black border transition-all flex items-center justify-between cursor-pointer",A===t.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(t.icon,{size:14}),e.jsx("span",{children:t.label})]}),A===t.id&&e.jsx(ht,{size:14})]},t.id))}),A==="single"&&_==="filled"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("label",{className:"text-[11px] font-bold text-on-surface/70 block",children:"اختر التجهيز من القائمة:"}),e.jsx("select",{value:xe||((vt=n[0])==null?void 0:vt.id)||"",onChange:t=>{we(t.target.value);const a=n.find(l=>l.id===t.target.value);a&&d(a)},className:"w-full p-2 bg-surface-container-low rounded-xl border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer",children:n.map((t,a)=>e.jsxs("option",{value:t.id,children:[t.serialNumber," — ",t.name," (",t.totalQuantity,")"]},t.id||a))})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"تصفية التجهيزات حسب الحالة:"}),e.jsx("div",{className:"grid grid-cols-2 gap-1 text-[10px]",children:[{id:"all",label:`الكل (${k.length})`},{id:"functional",label:`جيدة (${r.good})`},{id:"maintenance",label:`صيانة (${r.maintenance})`},{id:"broken",label:`عاطلة (${r.broken})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Le(t.id),className:x("py-1.5 px-2 rounded-lg font-bold border transition-all text-center cursor-pointer",ee===t.id?"bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/60"),children:t.label},t.id))})]})]}),e.jsx("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:A==="table"?e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Ye,{size:14}),e.jsx("span",{children:"2. تخطيط جدول السجل العام:"})]}),e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1.5 text-[11px]",children:[e.jsx("div",{className:"font-black text-primary",children:"مقاس A4 أفقي (Landscape)"}),e.jsx("p",{className:"text-on-surface/70 leading-relaxed",children:"يطبع الأعمدة التسعة الظاهرة في سجل الصفحة (رقم التسجيل، تاريخ التكفل، التعيين، الممون، القيمة، الموقع، الخروج، الملاحظات) وفق الترتيب والبحث الحالي."}),e.jsxs("div",{className:"pt-1 font-bold text-on-surface/80",children:["عدد السطور الجاهزة: ",e.jsx("span",{className:"font-mono text-primary",children:n.length})," سطر"]})]})]}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"pb-1 border-b border-outline/10",children:e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(We,{size:14}),e.jsx("span",{children:"2. مقاس الورق (بطاقة الوسائل التعليمية):"})]})}),e.jsx("div",{className:"space-y-1.5",children:[{id:"A5",label:"A5 قياسي (148×210 mm)",desc:"المقاس الرسمي المعتمد للبطاقة الفردية"},{id:"A4",label:"A4 كامل (210×297 mm)",desc:"صفحة كاملة بخط وجداول موسعة"},{id:"A4_DUAL",label:"A4 مزدوج (بطاقتان/ورقة)",desc:"بطاقتان A5 في الورقة مع خط قص"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>W(t.id),className:x("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",u===t.id?"bg-primary/10 border-primary text-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),u===t.id&&e.jsx(ht,{size:14})]}),e.jsx("p",{className:"text-[10px] text-on-surface/50 font-medium mt-0.5",children:t.desc})]},t.id))}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"أوجه الطباعة:"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"both",label:"الوجهان"},{id:"front",label:"الأمامي"},{id:"back",label:"الخلفي"}].map(t=>e.jsx("button",{type:"button",onClick:()=>X(t.id),className:x("py-1.5 px-2 rounded-lg text-xs font-bold border transition-all text-center cursor-pointer",T===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:t.label},t.id))})]})]})}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(br,{size:14}),e.jsx("span",{children:"3. نمط التعبئة والألوان والنسخ:"})]}),A!=="table"&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>B("filled"),className:x("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",_==="filled"?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"معبأة من السجل"}),e.jsx("button",{type:"button",onClick:()=>B("blank"),className:x("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",_==="blank"?"bg-amber-600 text-white border-amber-600":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"استمارة فارغة"})]}),A!=="table"&&_==="blank"&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>Be("dotted"),className:x("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",Qe==="dotted"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>Be("solid"),className:x("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",Qe==="solid"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر متصلة (___)"})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"color",label:"ملون رسمي",badge:"عالي الجودة"},{id:"grayscale",label:"تدرج رمادي (اقتصادي)",badge:"Eco"},{id:"bw",label:"أبيض وأسود للنسخ",badge:"نسخ سريع"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Ne(t.id),className:x("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",ae===t.id?"bg-amber-500/15 border-amber-600 text-amber-900 dark:text-amber-200 shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),e.jsx("span",{className:"text-[9px] px-1.5 py-0.5 rounded bg-surface border border-outline/10 font-bold",children:t.badge})]})},t.id))}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70",children:"عدد النسخ:"}),e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>be(t=>Math.max(1,t-1)),className:"w-7 h-7 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"-"}),e.jsx("span",{className:"w-8 text-center font-mono font-black text-xs",children:de}),e.jsx("button",{type:"button",onClick:()=>be(t=>t+1),className:"w-7 h-7 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"+"})]})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(xr,{size:14}),e.jsx("span",{children:A==="table"?"4. توثيق السجل الإجمالي:":"4. حقول وتوثيق البطاقة المزدوجة:"})]}),e.jsxs("div",{className:"space-y-2 text-xs font-bold text-on-surface/80",children:[A!=="table"&&e.jsxs(e.Fragment,{children:[e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"الترويسة الرسمية للجمهورية"}),e.jsx("input",{type:"checkbox",checked:fe,onChange:t=>ve(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(Rt,{size:13,className:"text-primary"}),e.jsx("span",{children:"رمز QR في خانة ختم المؤسسة"})]}),e.jsx("input",{type:"checkbox",checked:te,onChange:t=>re(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),A!=="table"&&e.jsxs("div",{className:"pt-1 space-y-1.5 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[10.5px] font-black text-primary",children:"ارتفاع جدول القيد المالي:"}),e.jsx("div",{className:"flex items-center gap-1",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(t=>e.jsx("button",{type:"button",onClick:()=>ge(t.id),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer transition-colors",_e===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"),children:t.label},t.id))})]}),e.jsx("span",{className:"text-[10.5px] font-black text-primary block pt-1",children:"تعبئة افتراضية لشريط الترقيم والتخصيص:"}),e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier (اختياري)",value:O.fichier,onChange:t=>pe(a=>({...a,fichier:t.target.value})),className:"w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section (اختياري)",value:O.section,onChange:t=>pe(a=>({...a,section:t.target.value})),className:"w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation (اختياري)",value:O.affectation,onChange:t=>pe(a=>({...a,affectation:t.target.value})),className:"w-full px-2.5 py-1.5 rounded-lg bg-surface-container-low border border-outline/15 text-[11px] font-bold outline-none focus:border-primary"})]}),A!=="table"&&e.jsxs("div",{className:"pt-1.5 space-y-1.5 border-t border-outline/10",children:[T==="both"&&e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[10.5px] font-bold text-on-surface/75",children:"ترتيب الوجهين:"}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Ie("interleaved"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",ye==="interleaved"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),children:"متسلسل"}),e.jsx("button",{type:"button",onClick:()=>Ie("front_then_back"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",ye==="front_then_back"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),title:"الأوجه الأمامية أولاً ثم الخلفية للطباعة اليدوية على وجهين",children:"يدوي (أمام ← خلف)"})]})]}),te&&e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-[10.5px] font-bold text-on-surface/75",children:"تفاصيل QR:"}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>ze("short"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",$e==="short"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),children:"مختصر"}),e.jsx("button",{type:"button",onClick:()=>ze("full"),className:x("px-2 py-0.5 rounded text-[10px] font-black border cursor-pointer",$e==="full"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15"),children:"شامل"})]})]}),e.jsxs("label",{className:"flex items-center justify-between p-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer text-[11px]",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة"}),e.jsx("input",{type:"checkbox",checked:De,onChange:t=>Pe(t.target.checked),className:"rounded text-primary focus:ring-primary h-3.5 w-3.5"})]})]}),A==="table"&&e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary transition-colors cursor-pointer",children:[e.jsx("span",{children:"خانة الناظر (التوقيع والختم)"}),e.jsx("input",{type:"checkbox",checked:ue,onChange:t=>Ze(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]})]}),e.jsxs("div",{className:"pt-4 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsxs("button",{type:"button",onClick:()=>{K(0),M(!0)},className:"px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-md shadow-amber-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer",children:[e.jsx(nt,{size:15}),e.jsx("span",{children:"معاينة وتنسيق نموذج الطباعة"})]}),e.jsxs("button",{type:"button",onClick:()=>at(A),disabled:Ee,className:"px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white font-black text-xs shadow-md shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:[Ee?e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}):e.jsx(qe,{size:15}),e.jsx("span",{children:"طباعة فورية بالإعدادات الحالية"})]}),e.jsxs("button",{type:"button",onClick:yt,className:"px-4 py-2.5 rounded-xl bg-surface text-on-surface border border-outline/20 font-black text-xs hover:bg-surface-container hover:text-primary transition-all flex items-center gap-1.5 cursor-pointer shadow-xs",title:"معاينة وطباعة السجل كجدول رسمي A4 أفقي",children:[e.jsx(Ye,{size:15}),e.jsx("span",{children:"معاينة السجل الموحدة"})]}),e.jsxs("button",{type:"button",onClick:Bt,className:"px-4 py-2.5 rounded-xl bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 font-black text-xs hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs",title:"تصدير بيانات السجل إلى ملف Excel",children:[e.jsx(Dt,{size:15}),e.jsx("span",{children:"تصدير Excel"})]})]}),e.jsxs("div",{className:"text-xs font-bold text-on-surface/60 tabular-nums",children:[_==="blank"?"استمارة فارغة":`${p.length} تجهيز`," · ",U.pagesCount," صفحة (",U.sheetsNeeded," ورقة) · ",A==="table"?"جدول A4 أفقي":`بطاقة الوسائل (${u})`]})]})]})})}),e.jsx("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 no-print",children:[{label:s("inventory_cards.stat_total","إجمالي بطاقات الجرد"),value:r.total,color:"border-primary",icon:ct},{label:s("inventory_cards.stat_good","في حالة جيدة"),value:r.good,color:"border-success",icon:mt},{label:s("inventory_cards.stat_maintenance","تحتاج صيانة"),value:r.maintenance,color:"border-warning",icon:mt},{label:s("inventory_cards.stat_broken","عاطلة / مفقودة"),value:r.broken,color:"border-error",icon:pr}].map((t,a)=>e.jsxs("div",{className:x("p-5 bg-surface-container-low rounded-3xl border-t-4 shadow-sm hover:shadow transition-all",t.color),children:[e.jsxs("div",{className:"flex justify-between items-center mb-2",children:[e.jsx(t.icon,{size:20,className:"text-on-surface/40"}),e.jsx("div",{className:"text-2xl font-black text-on-surface",children:t.value})]}),e.jsx("div",{className:"text-xs font-black text-on-surface/60",children:t.label})]},a))}),e.jsxs("div",{className:"mb-4 space-y-3 no-print",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 p-3 bg-surface-container-low rounded-2xl border border-outline/10",children:[e.jsx("div",{className:"flex flex-wrap items-center gap-1 bg-surface p-1 rounded-xl border border-outline/10",children:[{id:"all",label:`الكل (${r.total})`},{id:"functional",label:`جيدة (${r.good})`},{id:"maintenance",label:`صيانة (${r.maintenance})`},{id:"broken",label:`عاطلة (${r.broken})`},{id:"incomplete",label:`بيانات ناقصة (${r.incomplete})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Le(t.id),className:x("px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums",ee===t.id?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"),children:t.label},t.id))}),e.jsxs("div",{className:"flex flex-wrap items-center gap-4 text-xs text-on-surface/75 font-bold tabular-nums",children:[e.jsxs("span",{children:["الوحدات: ",e.jsx("strong",{className:"text-primary font-mono",children:r.totalUnits})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["القيمة: ",e.jsx("strong",{className:"text-primary font-mono",children:r.totalValue>0?`${Math.round(r.totalValue).toLocaleString("ar-DZ")} دج`:"—"})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["الطباعة: ",e.jsxs("strong",{className:"text-primary font-mono",children:[U.pagesCount," ص / ",U.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>V("compact"),className:x("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",Z==="compact"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"جدول مضغوط"}),e.jsx("button",{type:"button",onClick:()=>V("comfortable"),className:x("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",Z==="comfortable"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"مريح"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface rounded-2xl border border-outline/10 text-xs",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"font-black text-primary tabular-nums",children:G.size>0?`تم تحديد ${G.size} تجهيز للطباعة`:"تحديد ذكي للطباعة السريعة:"}),e.jsx("button",{type:"button",onClick:()=>rt("functional"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-primary/10 text-on-surface/80 hover:text-primary font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"الصالحة فقط"}),e.jsx("button",{type:"button",onClick:()=>rt("attention"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-amber-500/15 text-on-surface/80 hover:text-amber-800 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"تحتاج صيانة / عاطلة"}),e.jsxs("button",{type:"button",onClick:()=>rt("incomplete"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-rose-500/10 text-on-surface/80 hover:text-rose-700 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:["ناقصة البيانات (",r.incomplete,")"]}),G.size>0&&e.jsx("button",{type:"button",onClick:()=>rt("clear"),className:"px-2.5 py-1 rounded-lg text-on-surface/60 hover:text-error font-bold cursor-pointer whitespace-nowrap shrink-0",children:"إلغاء التحديد"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[r.incomplete>0&&e.jsx("button",{type:"button",onClick:Lt,disabled:Je,className:"px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-primary/20 font-black transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"إسناد سنة المراجعة العشرية الحالية للتجهيزات المحددة أو التي ينقصها تاريخ المراجعة",children:Je?"جاري التحديث...":`إسناد المراجعة العشرية (${F||"2026/2027"})`}),G.size>0&&e.jsxs(e.Fragment,{children:[e.jsxs("button",{type:"button",onClick:gt,className:"px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0",children:[e.jsx(nt,{size:13}),e.jsxs("span",{children:["معاينة المحدد (",p.length,")"]})]}),e.jsxs("button",{type:"button",onClick:()=>at("all"),disabled:Ee,className:"px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50",children:[e.jsx(qe,{size:13}),e.jsxs("span",{children:["طباعة المحدد (",p.length,")"]})]})]})]})]})]}),e.jsx("div",{className:x("overflow-auto rounded-2xl border border-primary/15 shadow-sm bg-surface",Z==="compact"?"max-h-[440px]":"max-h-[600px]"),children:e.jsxs("table",{className:"w-full border-collapse",children:[e.jsx("thead",{className:"sticky top-0 z-10 shadow-xs",children:e.jsxs("tr",{className:"bg-primary text-white",children:[e.jsx("th",{className:x("text-center border-l border-white/10 w-[40px]",Z==="compact"?"py-2 px-1.5":"p-3"),children:e.jsx("input",{type:"checkbox",checked:n.length>0&&n.every(t=>G.has(t.id)),onChange:Qt,className:"rounded border-white/40 text-amber-500 focus:ring-0 h-3.5 w-3.5 cursor-pointer",title:"تحديد / إلغاء تحديد جميع العناصر الظاهرة"})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[44px] cursor-pointer group transition-colors",Z==="compact"?"py-2 px-1.5":"p-3",R==="index"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("index"),title:"الترتيب حسب الرقم التسلسلي",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_index","رقم"),e.jsx(Se,{field:"index"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-[115px] transition-colors",Z==="compact"?"py-2 px-2":"p-3",R==="serialNumber"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("serialNumber"),title:"انقر للترتيب حسب رقم الجرد (1 ← 99 / 99 ← 1)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_serial","رقم الجرد"),e.jsx(Se,{field:"serialNumber"})]})}),e.jsx("th",{className:x("font-black text-xs uppercase tracking-wider border-l border-white/10 w-[23%] text-center cursor-pointer group transition-colors",Z==="compact"?"py-2 px-2":"p-3",R==="name"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("name"),title:"انقر للترتيب أبجدياً حسب تعيين الشيء (أ ← ي / ي ← أ)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_name","تعيين الشيء"),e.jsx(Se,{field:"name"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",Z==="compact"?"py-2 px-2":"p-3",R==="foundationalInventory"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("foundationalInventory"),title:"انقر للترتيب حسب تاريخ الجرد التأسيسي (الأحدث أولاً / الأقدم)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_foundational","الجرد التأسيسي"),e.jsx(Se,{field:"foundationalInventory"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",Z==="compact"?"py-2 px-2":"p-3",R==="decennialReview"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("decennialReview"),title:"انقر للترتيب حسب المراجعة العشرية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_decennial","المراجعة العشرية"),e.jsx(Se,{field:"decennialReview"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-16 transition-colors",Z==="compact"?"py-2 px-1.5":"p-3",R==="totalQuantity"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("totalQuantity"),title:"انقر للترتيب حسب الكمية (من الأكبر إلى الأصغر / من الأصغر إلى الأكبر)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_quantity","الكمية"),e.jsx(Se,{field:"totalQuantity"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",Z==="compact"?"py-2 px-2":"p-3",R==="supplier"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("supplier"),title:"انقر للترتيب حسب الممون",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_supplier","الممون"),e.jsx(Se,{field:"supplier"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-24 transition-colors",Z==="compact"?"py-2 px-1.5":"p-3",R==="status"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("status"),title:"انقر للترتيب حسب الحالة الوظيفية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_status","الحالة"),e.jsx(Se,{field:"status"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[13%] cursor-pointer group transition-colors",Z==="compact"?"py-2 px-2":"p-3",R==="notes"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>me("notes"),title:"انقر للترتيب حسب الملاحظات",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_notes","ملاحظات"),e.jsx(Se,{field:"notes"})]})}),e.jsx("th",{className:x("text-center font-black text-xs uppercase tracking-wider no-print w-[96px]",Z==="compact"?"py-2 px-1.5":"p-3"),children:s("common.actions","الطباعة")})]})}),e.jsx("tbody",{children:n.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:11,className:"py-10 text-center text-sm font-bold text-on-surface/55",children:"لا توجد تجهيزات مطابقة للتصفية الحالية. جرّب مسح البحث أو اختيار «الكل»."})}):n.map((t,a)=>{const l=G.has(t.id),m=he(t),C=Z==="compact"?"py-1.5 px-1.5":"p-2.5";return e.jsxs("tr",{className:x("border-b border-primary/5 hover:bg-primary/[0.03] transition-colors group",l&&"bg-primary/[0.06]"),children:[e.jsx("td",{className:x(C,"text-center border-l border-primary/5"),children:e.jsx("input",{type:"checkbox",checked:l,onChange:()=>lt(t.id),className:"rounded border-outline/40 text-primary focus:ring-0 h-3.5 w-3.5 cursor-pointer"})}),e.jsx("td",{className:x(C,"text-center font-bold text-xs text-on-surface/45 border-l border-primary/5 font-mono tabular-nums"),children:a+1}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.serialNumber,onChange:h=>je(t.id,"serialNumber",h.target.value)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.name,onChange:h=>je(t.id,"name",h.target.value)}),m&&e.jsx("span",{className:"text-[9px] font-black text-amber-700 shrink-0",title:"تنقصه بيانات (الجرد التأسيسي / المراجعة / الممون / الموقع)",children:"ناقص"})]})}),e.jsx("td",{className:x(C,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"الجرد التأسيسي",value:t.foundationalInventory,onChange:h=>je(t.id,"foundationalInventory",h.target.value)})}),e.jsx("td",{className:x(C,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"المراجعة العشرية",value:t.decennialReview,onChange:h=>je(t.id,"decennialReview",h.target.value)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"number",className:"w-12 bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.totalQuantity,onChange:h=>je(t.id,"totalQuantity",parseInt(h.target.value)||0)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs text-center transition-all",placeholder:"الممون",value:t.supplier,onChange:h=>je(t.id,"supplier",h.target.value)})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsxs("select",{className:"bg-transparent border-none focus:outline-none font-bold text-xs p-0.5 rounded-lg cursor-pointer w-full text-center",value:t.status,onChange:h=>je(t.id,"status",h.target.value),children:[e.jsx("option",{value:"جيدة",children:s("equipment.status_functional","جيدة")}),e.jsx("option",{value:"تحتاج صيانة",children:s("equipment.status_maintenance","تحتاج صيانة")}),e.jsx("option",{value:"عاطلة",children:s("equipment.status_broken","عاطلة")}),e.jsx("option",{value:"في الإصلاح",children:s("equipment.status_repair","في الإصلاح")}),e.jsx("option",{value:"مفقودة",children:s("equipment.status_missing","مفقودة")})]})}),e.jsx("td",{className:x(C,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.notes,onChange:h=>je(t.id,"notes",h.target.value)})}),e.jsx("td",{className:x(C,"text-center no-print"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Tt(t),title:"معاينة وتنسيق نموذج هذه البطاقة",className:"p-1 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-200 hover:border-amber-400 cursor-pointer",children:e.jsx(nt,{size:14})}),e.jsx("button",{type:"button",onClick:()=>at("single",t),title:s("inventory_cards.print_individual","طباعة فورية لبطاقة هذا التجهيز"),className:"p-1 text-primary hover:bg-primary/10 rounded-lg transition-colors border border-primary/20 hover:border-primary/40 cursor-pointer",children:e.jsx(qe,{size:14})})]})})]},t.id)})})]})}),e.jsxs("div",{className:"mt-6 flex flex-wrap justify-between items-center text-xs font-black text-on-surface/45 no-print gap-4 tabular-nums",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(ct,{size:15}),s("inventory_cards.item_count","عدد التجهيزات في السجل: {{count}} من أصل {{total}}",{count:n.length,total:k.length})]}),e.jsx("div",{className:"italic text-xs text-gray-500",children:s("inventory_cards.official_notice","هذا السجل ونماذج بطاقات الجرد تعتبر وثائق رسمية لجرد الوسائل التعليمية المعتمدة")})]})]}),e.jsx(wr,{isOpen:g,onClose:()=>M(!1),items:p,initialItem:xe&&p.find(t=>t.id===xe)||D,initialScope:A,initialMode:_,initialPaperFormat:u,initialPrintSides:T,initialColorMode:ae,initialIncludeHeader:fe,initialIncludeQr:te,initialIncludeSupervisorStamp:ue,initialCopies:de,initialLineStyle:Qe,initialFinancialTableHeight:_e,initialDuplexOrder:ye,initialQrPayloadMode:$e,initialIncludePageFooter:De,initialPrintFontScale:Ve,initialDidacticOverrides:O,schoolInfo:{directorate:$||"مديرية التربية لولاية أم البواقي",schoolName:N||"متوسطة قطاف الطاهر",commune:S||"عين كرشة",academicYear:F||"2026/2027"}})]})}export{Fr as default};
