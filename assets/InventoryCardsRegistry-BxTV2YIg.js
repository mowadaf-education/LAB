const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-CratSZfu.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-BhLt1WDS.js","./vendor-firebase-BDts6zym.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-CEOEkfmW.js","./index-S1cfWgnH.css"])))=>i.map(i=>d[i]);
import{w as bs,k as at,r as o,j as e,h as ms,u as us}from"./vendor-react-6z4eij2j.js";import{C as Ht,r as Ot,w as Ha,u as Oa,A as Dr,m as Cr,ac as ta,o as hs,f as fs,c as N,R as ra}from"./index-CratSZfu.js";import{Q as xa}from"./index-B5V1gsIG.js";import{_ as Ua,u as pr,w as qa}from"./vendor-pdf-xlsx-BhLt1WDS.js";import{u as gs}from"./useSqlCollection-CjdCCbnC.js";import{updateEquipment as aa,createEquipment as ys}from"./equipment-sGa2RFrd.js";import{Z as xr,p as Br,aI as Qr,bc as ia,$ as Hr,_ as la,a6 as js,k as Xt,aU as ws,aV as vs,X as ca,aK as Ns,S as _a,g as Va,aM as ks,P as da,aQ as $s,r as Ss,Q as Ya,V as Cs,t as As,R as Ia,aE as zs,aF as Ms,i as pa,a_ as Ra,n as Ts,bg as Ps,bu as _s,N as Is,bU as Fa,bY as La,a4 as sa,e as na,ac as Rs,bZ as Fs,az as Ls,v as Es}from"./vendor-icons-CEOEkfmW.js";import"./vendor-firebase-BDts6zym.js";import"./equipmentCategory-D9HrjnK5.js";import{b as oa,c as Ea,g as Da,n as Ba}from"./equipmentSort-DOwUc1pj.js";import"./equipmentStatusPrint-Cm_ZMDPn.js";import{e as Qa,i as Ds,a as Bs,n as Qs,d as Hs}from"./inventoryRegistryUtils-ClpPxYLc.js";import"./vendor-charts-Cu8ARVQL.js";import"./hybridCollection-AmM9mk7u.js";import"./equipment-DFHfneUN.js";function Ar(a,b){return b==="table"?{paperLabel:"جدول A4 أفقي",dimensionsMm:"297×210 mm",orientation:"landscape",supportsCutLine:!1,supportsDuplexOrdering:!1,supportsCardOptions:!1,marginMm:{narrow:"5mm",standard:"8mm",wide:"12mm"},qrSizePx:28,baseFontPt:7.5,financeRowHeightPx:{compact:22,standard:26,expanded:32},versoRows:{compact:{priseEnCharge:7,affectation:6,reforme:6},standard:{priseEnCharge:7,affectation:6,reforme:6},spacious:{priseEnCharge:7,affectation:6,reforme:6}}}:a==="A4_DUAL"?{paperLabel:"A4 مزدوج (بطاقتان/ورقة)",dimensionsMm:"210×297 mm",orientation:"portrait",supportsCutLine:!0,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"4mm",standard:"6mm",wide:"8mm"},qrSizePx:26,baseFontPt:6.8,financeRowHeightPx:{compact:17,standard:21,expanded:25},versoRows:{compact:{priseEnCharge:5,affectation:4,reforme:4},standard:{priseEnCharge:4,affectation:3,reforme:3},spacious:{priseEnCharge:3,affectation:2,reforme:2}}}:a==="A5"?{paperLabel:"A5 قياسي (بطاقة مفردة)",dimensionsMm:"148×210 mm",orientation:"portrait",supportsCutLine:!1,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"3mm",standard:"4mm",wide:"6mm"},qrSizePx:34,baseFontPt:7,financeRowHeightPx:{compact:24,standard:31,expanded:40},versoRows:{compact:{priseEnCharge:8,affectation:7,reforme:7},standard:{priseEnCharge:7,affectation:6,reforme:6},spacious:{priseEnCharge:5,affectation:4,reforme:4}}}:{paperLabel:"A4 كامل (بطاقة موسعة)",dimensionsMm:"210×297 mm",orientation:"portrait",supportsCutLine:!1,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"4mm",standard:"6mm",wide:"10mm"},qrSizePx:44,baseFontPt:8,financeRowHeightPx:{compact:31,standard:42,expanded:54},versoRows:{compact:{priseEnCharge:12,affectation:9,reforme:9},standard:{priseEnCharge:10,affectation:8,reforme:8},spacious:{priseEnCharge:7,affectation:6,reforme:6}}}}function Wa(a){const{itemCount:b,paperFormat:p,printSides:S,printScope:P,copies:z=1,isBlank:Y=!1}=a,me=Math.max(1,Math.min(99,Number(z)||1));if(P==="table"){const ce=Math.max(1,Math.ceil(Math.max(1,b)/22));return{itemCount:b,totalCards:b,pagesCount:ce,sheetsNeeded:ce}}const pe=Y?1:P==="single"?Math.min(1,Math.max(1,b)):Math.max(0,b),X=pe*me,d=S==="both"?2:1;if(p==="A4_DUAL"){const ce=Math.ceil(X/2),E=ce*d;return{itemCount:pe,totalCards:X,pagesCount:E,sheetsNeeded:ce}}const G=X*d;return{itemCount:pe,totalCards:X,pagesCount:G,sheetsNeeded:X}}function $(a){return String(a??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Or(a){return a.trim()?a.includes("مجهر")?"أجهزة بصرية / Optique":a.includes("أنبوب")||a.includes("بيشر")||a.includes("حوجلة")||a.includes("مخبار")?"زجاجيات / Verrerie":a.includes("مولد")||a.includes("ميزان")||a.includes("فولطمتر")||a.includes("أمبيرمتر")?"قياس وكهرباء / Électricité & Mesure":a.includes("مجسم")||a.includes("هيكل")||a.includes("لوحة")?"وسائل إيضاح / Matériel didactique":"وسائل تعليمية / Matériel didactique":""}function Os(a,b,p){return b.qrPayloadMode==="full"?[`${p}:${a.serialNumber}`,`NOM:${a.name}`,`ETAB:${b.schoolName}`,`QTE:${a.totalQuantity}`,a.location?`LOC:${a.location}`:"",a.price?`PU:${a.price}`:"",a.foundationalInventory?`INV:${a.foundationalInventory}`:""].filter(Boolean).join(" | "):`${p}:${a.serialNumber}:${a.name}`}function Us(a,b=26){try{return bs.renderToStaticMarkup(at.createElement(xa,{value:a,size:b,level:"M",includeMargin:!1}))}catch{return'<div style="font-size: 6pt; font-weight: bold; border: 1px solid #000; padding: 2px;">QR</div>'}}function qs(a,b){switch(a){case"official":return"رسمي — OFFICIAL";case"draft":return"مسودة عمل — DRAFT";case"confidential":return"سري للغاية — CONFIDENTIAL";case"certified":return"نسخة للمصادقة — CERTIFIED";case"lab_copy":return"خاص بالمخبر — LAB COPY";case"custom":return(b||"").trim();default:return""}}function Vs(a){switch(a){case"Amiri":return"'Amiri', 'Cairo', 'Times New Roman', serif";case"ManaraDocs":return"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif";case"system":return"system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif";case"Cairo":default:return"'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif"}}function ba(){var a;return typeof window<"u"&&((a=window.location)!=null&&a.origin)&&window.location.origin!=="null"?window.location.origin:""}function ma(a){const{items:b,paperFormat:p,printScope:S,schoolName:P,colorMode:z="color",isEconomical:Y=!1,financialTableHeight:me="compact",printFontScale:pe="normal",paperMargins:X="standard",cardBorderStyle:d="classic",standaloneToolbar:G=!1,orientation:ce="auto",gutterMm:E=0,fontFamily:J="Cairo",customScalePercent:re=100,lineHeight:xe="normal",tableStriped:ue=!1,compactRows:K=!1,highContrastBorders:ae=!1,printBackgrounds:V=!0}=a,M=S==="table",m=p==="A5"&&!M,c=p==="A4_DUAL"&&!M,w=z==="bw",l=z==="grayscale"||!w&&Y,B=ae||d==="high_contrast",he=a.lineStyle==="solid",f=Ar(p,S),Q=Math.max(60,Math.min(140,Number(re)||100)),H=(pe==="compact"?.93:pe==="large"?1.08:1)*(Q/100),oe=f.baseFontPt*H,st=f.financeRowHeightPx[me],y=K?Math.max(14,Math.round(st*.8)):st,ee=xe==="compact"?1.15:xe==="relaxed"?1.45:1.25,n=Math.max(0,Math.min(25,Number(E)||0)),Me=Vs(J),fe=ba(),O=ce==="auto"?f.orientation:ce,ve=m?"A5":"A4",k=f.marginMm[X],Ee=parseFloat(k)||4,F=O==="landscape"?m?210:297:m?148:210,ie=O==="landscape"?m?148:210:m?210:297,q=Math.max(110,ie-Ee*2-2),De=d==="double"?"3px double #000000":d==="minimal"?"1px solid #000000":B?"2.5px solid #000000":`${m||c?"1.5px":"2px"} solid #000000`,_=B?"1.5px":"1px",Ne=V?w?"#f3f4f6":"#eef1ec":"#ffffff",Re=V?w?"#ffffff":"#f4f6f2":"#ffffff",Oe=V?w?"#f3f4f6":"#2b3d22":"#ffffff",Te=!V||w?"#000000":"#ffffff";return`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>بطاقات الجرد الرسمية — ${$(P)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=Amiri:wght@400;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
  <style>
    @font-face {
      font-family: 'ManaraDocs';
      src: url('${fe}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'ManaraDocsAmatti';
      src: url('${fe}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }

    @page {
      size: ${ve} ${O};
      margin: ${k};
    }
    ${M&&n>0?`
    /* In RTL (<html dir="rtl">), odd/front sheets (وجه الصفحة) match @page :left and even/back sheets (الصفحة الخلفية) match @page :right */
    @page :left {
      margin-right: calc(${k} + ${n}mm);
      margin-left: ${k};
    }
    @page :right {
      margin-left: calc(${k} + ${n}mm);
      margin-right: ${k};
    }
    `:""}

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
      font-family: ${Me};
      font-size: ${oe.toFixed(2)}pt;
      line-height: ${ee};
      overflow: visible !important;
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
      ${l?"filter: grayscale(100%);":""}
    }

    ::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }

    .standalone-print-toolbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: nowrap;
      background: #1e2819;
      color: #ffffff;
      padding: 10px 18px;
      margin: 0 auto 16px auto;
      max-width: ${M?"297mm":m?"168mm":"210mm"};
      border-radius: 0 0 10px 10px;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.16);
      font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif;
    }

    @media screen {
      body.has-standalone-toolbar {
        background: #e4e4e7 !important;
        padding: 0 16px 28px 16px !important;
      }
      body.has-standalone-toolbar .card-page,
      body.has-standalone-toolbar .card-page-front {
        width: ${F}mm;
        max-width: ${F}mm;
        min-height: ${ie}mm;
        height: ${ie}mm;
        max-height: ${ie}mm;
        padding: ${k} ${n>0?`calc(${k} + ${n}mm)`:k} ${k} ${k};
        border: none;
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: ${k} ${k} ${k} ${n>0?`calc(${k} + ${n}mm)`:k};
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${De};
        padding: ${m?"3.5mm 4.5mm":"4.5mm 5.5mm"};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        width: ${F}mm;
        max-width: ${F}mm;
        min-height: ${ie}mm;
        height: ${ie}mm;
        max-height: ${ie}mm;
        padding: ${k} ${n>0?`calc(${k} + ${n}mm)`:k} ${k} ${k};
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: ${k} ${k} ${k} ${n>0?`calc(${k} + ${n}mm)`:k};
      }
      body.has-standalone-toolbar .registry-sheet {
        width: ${F}mm;
        max-width: ${F}mm;
        min-height: ${ie}mm;
        padding: ${k} ${n>0?`calc(${k} + ${n}mm)`:k} ${k} ${k};
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
    }

    @media print {
      .no-print,
      .no-print *,
      .standalone-print-toolbar {
        display: none !important;
      }
      body.has-standalone-toolbar {
        background: #ffffff !important;
        padding: 0 !important;
      }
      body.has-standalone-toolbar .card-page,
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .registry-sheet {
        width: 100% !important;
        max-width: none !important;
        box-shadow: none !important;
        margin: 0 auto !important;
      }
      body.has-standalone-toolbar .card-page,
      body.has-standalone-toolbar .card-page-front {
        height: ${q}mm !important;
        min-height: ${q}mm !important;
        max-height: ${q}mm !important;
        padding: 0 ${n>0?`${n}mm`:"0"} 0 0 !important;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: 0 0 0 ${n>0?`${n}mm`:"0"} !important;
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${De};
        padding: ${m?"3.5mm 4.5mm":"4.5mm 5.5mm"};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        height: ${q}mm !important;
        min-height: ${q}mm !important;
        max-height: ${q}mm !important;
        padding: 0 ${n>0?`${n}mm`:"0"} 0 0 !important;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: 0 0 0 ${n>0?`${n}mm`:"0"} !important;
      }
      body.has-standalone-toolbar .registry-sheet,
      .registry-sheet {
        min-height: auto !important;
        padding: 0 !important;
      }
    }

    /* Card Page Container */
    .card-page,
    .card-page-front {
      position: relative;
      width: 100%;
      background: #ffffff;
      padding: 0 ${n>0?`${n}mm`:"0"} 0 0;
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: ${q}mm;
      min-height: ${q}mm;
      max-height: ${q}mm;
      margin: 0 auto;
    }
    .card-page.card-page-back {
      padding: 0 0 0 ${n>0?`${n}mm`:"0"};
    }
    .card-page > .bd-card {
      border: ${De};
      padding: ${m?"3.5mm 4.5mm":"4.5mm 5.5mm"};
    }

    /* Dual Cards Wrapper (2 cards per A4 page) */
    .dual-page-wrapper,
    .dual-page-front {
      position: relative;
      width: 100%;
      height: ${q}mm;
      max-height: ${q}mm;
      padding: 0 ${n>0?`${n}mm`:"0"} 0 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 2px;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      box-sizing: border-box;
      margin: 0 auto;
    }
    .dual-page-wrapper.dual-page-back {
      padding: 0 0 0 ${n>0?`${n}mm`:"0"};
    }

    .dual-card {
      position: relative;
      width: 100%;
      background: #ffffff;
      border: ${De};
      padding: 2.5mm 3.5mm;
      box-sizing: border-box;
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      font-size: ${(6.8*H).toFixed(2)}pt;
      line-height: ${ee};
    }

    .card-watermark {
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
    .card-watermark-inner {
      transform: rotate(-35deg);
      color: rgba(15, 23, 42, 0.08);
      padding: 6px 22px;
      font-size: ${M||!m?"32pt":"24pt"};
      font-weight: 900;
      letter-spacing: 2px;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .dual-cut-line {
      text-align: center;
      font-size: 6.8pt;
      color: #555555;
      border-top: 1px dashed #6b7280;
      margin: 1mm 0;
      padding-top: 0.5mm;
      font-weight: bold;
      flex-shrink: 0;
    }

    .card-page:last-child,
    .dual-page-wrapper:last-child,
    .registry-sheet:last-child {
      page-break-after: avoid !important;
      break-after: avoid !important;
    }

    /* Registry Header & Stamp Components */
    .official-header {
      border-bottom: 1.5px solid ${w?"#000000":"#2b3d22"};
      padding-bottom: ${c?"2px":"4px"};
      margin-bottom: 0;
      flex-shrink: 0;
    }

    .header-columns {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 6px;
      font-size: ${c?"5.8pt":m?"6.4pt":"7.4pt"};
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
      font-size: ${c?"7.4pt":m?"8.4pt":"9.6pt"};
      font-weight: 700;
      color: #000000;
    }

    .min-title {
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${c?"6.6pt":m?"7.4pt":"8.4pt"};
      font-weight: 700;
      color: ${w?"#000000":"#2b3d22"};
    }

    .year-title {
      font-size: ${c?"5.4pt":m?"6pt":"6.8pt"};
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
      position: relative;
      width: 100%;
      background: #ffffff;
      padding: 0 ${n>0?`${n}mm`:"0"} 0 0;
      box-sizing: border-box;
      font-size: ${(7.5*H).toFixed(2)}pt;
    }

    .registry-table {
      width: 100%;
      border-collapse: collapse;
      border: ${B?"2px":"1px"} solid #000000;
      text-align: center;
      font-size: ${(8.5*H).toFixed(2)}pt;
      margin-top: 6px;
    }

    .registry-table th {
      background: ${V?"#f3f4f6":"#ffffff"} !important;
      border: ${_} solid #000000;
      font-weight: 900;
      padding: ${K?"2px":"4px"} 3px;
      color: #000000;
    }

    .registry-table td {
      border: ${_} solid #000000;
      padding: ${K?"2px":"4px"} 3px;
    }

    .registry-table.compact-rows th,
    .registry-table.compact-rows td {
      padding: 1.5px 2px;
    }

    ${ue&&V?`
    .registry-table.table-striped tbody tr:nth-child(even) td {
      background: #f8fafc !important;
    }
    `:""}

    .registry-stamps {
      display: flex;
      align-items: flex-start;
      justify-content: space-around;
      gap: 12px;
      margin-top: 18px;
      padding-top: 8px;
      text-align: center;
      font-size: ${(8.5*H).toFixed(2)}pt;
      font-weight: 900;
    }

    .stamp-reserve-oval {
      width: 64px;
      height: 42px;
      border-radius: 50%;
      border: 1px dashed #9ca3af;
      margin: 6px auto 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 6pt;
      color: #9ca3af;
      font-weight: 700;
    }

    .card-stamp-circle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 36px;
      height: 18px;
      border: 1px dashed #9ca3af;
      border-radius: 999px;
      padding: 1px 6px;
      font-size: 4.5pt;
      color: #6b7280;
    }

    /* =====================================================================
       BILINGUAL DIDACTIC INVENTORY CARD (عربي / فرنسي - Arabe / Français)
       ===================================================================== */
    .bd-card {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      gap: ${c?"3px":"5px"};
      flex: 1;
      height: 100%;
      min-height: 0;
      color: #111827;
      font-family: ${Me};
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
      border-bottom: 2px solid ${w?"#000000":"#2b3d22"};
      padding-bottom: ${c?"2px":"3px"};
      margin-bottom: ${c?"3px":"4px"};
      font-size: ${((c?5.5:6.5)*H).toFixed(2)}pt;
      font-weight: 700;
      color: ${w?"#000000":"#1f2937"};
      flex-shrink: 0;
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
      color: ${w?"#000000":"#2b3d22"};
    }
    .bd-doc-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: ${B?"2px":"1.5px"} solid #000000;
      background: ${Re};
      padding: ${c?"2px 6px":m?"3px 8px":"5px 10px"};
      margin-bottom: ${c?"2px":"4px"};
      flex-shrink: 0;
    }
    .bd-doc-title-ar {
      font-size: ${((c?8:m?9.5:11)*H).toFixed(2)}pt;
      font-weight: 900;
      color: #000000;
    }
    .bd-doc-title-fr {
      font-size: ${((c?6.5:m?7.5:8.5)*H).toFixed(2)}pt;
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #1f2937;
      direction: ltr;
    }
    .bd-top-lines {
      border: ${B?"2px":"1.5px"} solid #000000;
      padding: ${c?"4px 6px":m?"6px 8px":"9px 10px"};
      margin-bottom: ${c?"3px":"5px"};
      background: #ffffff;
      font-size: ${((c?6.2:m?7.2:8.2)*H).toFixed(2)}pt;
      font-weight: 700;
      display: flex;
      flex-direction: column;
      gap: ${c?"3px":m?"6px":"8px"};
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
      border-bottom: 1.2px ${he?"solid":"dotted"} #374151;
      min-height: ${c?"12px":m?"16px":"20px"};
      padding: 0 6px;
      font-weight: 900;
      font-family: 'JetBrains Mono', monospace;
      text-align: center;
    }
    .bd-id-hdr {
      background: ${Ne};
      border-bottom: ${_} solid #000000;
      padding: ${c?"2px 3px":"3px 4px"};
      font-size: ${((c?5.8:m?6.4:7.4)*H).toFixed(2)}pt;
      font-weight: 800;
      line-height: 1.2;
    }
    .bd-id-hdr .fr {
      display: block;
      font-size: ${((c?5.2:m?5.8:6.6)*H).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-block {
      border: ${B?"2px":"1.5px"} solid #000000;
      margin-bottom: ${c?"3px":"5px"};
      background: #ffffff;
    }
    .bd-block-hdr {
      background: ${Ne};
      border-bottom: ${_} solid #000000;
      padding: ${c?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((c?6:m?6.8:7.8)*H).toFixed(2)}pt;
      font-weight: 900;
    }
    .bd-block-hdr .fr-hint {
      font-size: ${((c?5.2:m?6:6.8)*H).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
    }
    .bd-block-body {
      padding: ${c?"4px 6px":m?"6px 8px":"8px 10px"};
      min-height: ${c?"28px":m?"50px":"80px"};
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: ${c?"3px":m?"5px":"7px"};
    }
    .bd-block-body.bd-char-body {
      min-height: ${c?"34px":m?"62px":"102px"};
    }
    .bd-block-body.bd-split-body {
      min-height: ${c?"28px":m?"50px":"78px"};
    }
    .bd-designation-val {
      font-size: ${((c?8:m?9.5:11)*H).toFixed(2)}pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.35;
    }
    .bd-char-val {
      font-size: ${((c?6.5:m?7.4:8.4)*H).toFixed(2)}pt;
      font-weight: 600;
      line-height: 1.4;
    }
    .bd-dotted-line {
      border-bottom: 1px ${he?"solid":"dotted"} #4b5563;
      height: ${c?"10px":m?"13px":"16px"};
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
      border: ${B?"2px":"1.5px"} solid #000000;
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
      border-left: ${_} solid #000000;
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
      gap: ${c?"3px":"5px"};
    }
    .bd-tbl {
      width: 100%;
      border-collapse: collapse;
      border: ${B?"2px":"1.5px"} solid #000000;
      text-align: center;
      table-layout: fixed;
      font-size: ${((c?5.8:m?6.4:7.4)*H).toFixed(2)}pt;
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
      background: ${Ne} !important;
      border: ${_} solid #000000;
      padding: ${K?"1px 2px":c?"2px 2px":"3px 3px"};
      font-weight: 800;
      color: #000000;
      line-height: 1.2;
      vertical-align: middle;
    }
    .bd-tbl-fill thead tr {
      height: ${c?"16px":m?"22px":"26px"};
    }
    .bd-tbl th .fr {
      display: block;
      font-size: ${((c?5:m?5.6:6.4)*H).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-tbl td {
      border: ${_} solid #000000;
      padding: ${K?"1px 2px":c?"1.5px 2px":"2px 3px"};
      height: ${K?c?"12px":m?"16px":"20px":c?"14px":m?"19px":"24px"};
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    ${ue&&V?`
    .bd-tbl tbody tr:nth-child(even) td {
      background: #f8faf8 !important;
    }
    `:""}
    .bd-tbl-fill tbody td {
      height: auto;
      vertical-align: middle;
    }
    .bd-finance-wrap .bd-tbl-fill tbody tr {
      height: ${y}px;
    }
    .bd-finance-wrap .bd-tbl-fill tbody td {
      height: ${y}px;
      line-height: 1.2;
      padding: ${K?"0.5px 2px":c?"1px 2px":"1.5px 3px"};
    }
    .card-print-footer {
      font-size: ${c?"5pt":"6pt"};
      color: #4b5563;
      border-top: 1px dotted #9ca3af;
      margin-top: 3px;
      padding-top: 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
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
      background: ${Oe};
      color: ${Te};
      border: ${B?"2px":"1.5px"} solid #000000;
      border-bottom: none;
      padding: ${c?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((c?6.2:m?7:8)*H).toFixed(2)}pt;
      font-weight: 900;
      flex-shrink: 0;
    }
    .bd-verso-hdr .fr {
      font-size: ${((c?5.6:m?6.4:7.4)*H).toFixed(2)}pt;
      font-weight: 700;
      direction: ltr;
    }
  </style>
</head>
<body class="${m?"format-a5":c?"format-dual":"format-a4"}${G?" has-standalone-toolbar":""}">
  ${G?`
  <div class="standalone-print-toolbar no-print">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
      <span style="background: #3b5030; color: #fff; padding: 3px 8px; border-radius: 5px; font-size: 11px; font-weight: 800; white-space: nowrap; flex-shrink: 0;">نموذج رسمي</span>
      <span style="font-weight: 800; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${M?"سجل بطاقات الجرد العام (A4 أفقي)":"بطاقة جرد الوسائل التعليمية (عربي/فرنسي)"} · ${$(p)}</span>
    </div>
    <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
      <button type="button" onclick="window.print()" style="background: #3c542e; color: #fff; border: 1px solid #5a7d47; padding: 6px 14px; border-radius: 6px; font-weight: 800; font-size: 12px; cursor: pointer; white-space: nowrap;">
        طباعة الآن (Ctrl+P)
      </button>
      <button type="button" onclick="window.close()" style="background: #334155; color: #fff; border: none; padding: 6px 12px; border-radius: 6px; font-weight: 700; font-size: 12px; cursor: pointer; white-space: nowrap;">
        إغلاق التبويب
      </button>
    </div>
  </div>
  `:""}
  ${M?Ys(b,a):Ws(b,a)}
</body>
</html>`}function Za(a){const b=qs(a.watermark,a.customWatermarkText);return b?`<div class="card-watermark"><div class="card-watermark-inner">${$(b)}</div></div>`:""}function Ga(a){var p,S,P,z,Y;const b=[];return a.showEconomist!==!1&&b.push({title:((p=a.economistTitle)==null?void 0:p.trim())||"المقتصد / مسير المصالح الاقتصادية:"}),a.showLabManager!==!1&&b.push({title:`${Ot(a.labManagerTitle)}:`}),a.includeSupervisorStamp!==!1&&b.push({title:((S=a.nazirTitle)==null?void 0:S.trim())||"الناظر (الختم والإمضاء):"}),a.showTeacher===!0&&b.push({title:((P=a.teacherTitle)==null?void 0:P.trim())||"الأستاذ المؤطر:"}),a.showInspector===!0&&b.push({title:((z=a.inspectorTitle)==null?void 0:z.trim())||"مفتش المادة:"}),a.showPrincipal!==!1&&b.push({title:((Y=a.principalTitle)==null?void 0:Y.trim())||"مدير المؤسسة:"}),b}function Ys(a,b){var f;const{directorate:p,schoolName:S,commune:P,includeOfficialHeader:z=!0,headerStyle:Y="official",country:me="الجمهورية الجزائرية الديمقراطية الشعبية",ministry:pe="وزارة التربية الوطنية",laboratory:X="مخبر العلوم الفيزيائية و العلوم الطبيعية",showRepublicHeader:d=!0,showMinistry:G=!0,showInstitutionDetails:ce=!0,showLogo:E=!1,showDate:J=!0,showPrintDateTime:re=!1,customDisclaimer:xe="",showSignatures:ue=!0,reserveStampSpace:K=!1,tableStriped:ae=!1,compactRows:V=!1}=b,M=b.academicYear||(typeof window<"u"?localStorage.getItem("algeria_lab_academic_year"):null)||"2026/2027",m=re?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ"),c=ba(),w=((f=b.logoUrl)==null?void 0:f.trim())||`${c}/ministry-logo.png`,l=ue?Ga(b):[],B=Ht(S,P),he=["registry-table",ae?"table-striped":"",V?"compact-rows":""].filter(Boolean).join(" ");return`
    <div class="registry-sheet">
      ${Za(b)}
      ${z?`
      <div class="official-header" style="${Y==="minimal"?"border-bottom: 1px solid #9ca3af; padding-bottom: 6px; margin-bottom: 8px;":Y==="modern"?"border-bottom: 4px double #065f46; padding-bottom: 8px; margin-bottom: 10px;":"border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 10px;"}">
        <div class="header-columns" style="${Y==="compact"?"display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;":""}">
          <div class="header-right">
            ${ce?`
              <div>${$(p)}</div>
              <div>${$(B)}</div>
              <div style="font-size: 0.9em; color: #374151;">${$(X)}</div>
            `:""}
          </div>
          <div class="header-center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
            ${E?`<img src="${$(w)}" alt="شعار الوزارة" style="height:36px;width:auto;object-fit:contain;margin-bottom:3px;" />`:""}
            ${d?`<div class="rep-title">${$(me)}</div>`:""}
            ${G?`<div class="min-title">${$(pe)}</div>`:""}
            <h2 style="font-size: 11.5pt; font-weight: 900; margin: 4px 0 0 0; text-decoration: underline;">سجل بطاقات الجرد العام للوسائل والتجهيزات</h2>
          </div>
          <div class="header-left">
            ${J?`<div>السنة الدراسية: ${$(M)}</div>`:""}
            <div>العدد الإجمالي: ${a.length}</div>
          </div>
        </div>
      </div>
      `:""}

      <table class="${he}">
        <thead>
          <tr>
            <th style="width: 4%;">#</th>
            <th style="width: 11%;">رقم الجرد</th>
            <th style="width: 22%; text-align: right; padding-right: 6px;">تعيين الشيء ومواصفاته</th>
            <th style="width: 11%;">الجرد التأسيسي</th>
            <th style="width: 11%;">المراجعة العشرية</th>
            <th style="width: 7%;">الكمية</th>
            <th style="width: 14%;">الممون / المصدر</th>
            <th style="width: 8%;">الحالة</th>
            <th style="width: 12%;">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          ${a.map((Q,H)=>`
            <tr>
              <td style="font-weight: bold;">${H+1}</td>
              <td style="font-weight: 800; font-family: 'JetBrains Mono', monospace;">${$(Q.serialNumber)}</td>
              <td style="font-weight: 700; text-align: right; padding-right: 6px;">${$(Q.name)}</td>
              <td>${$(Q.foundationalInventory||"---")}</td>
              <td>${$(Q.decennialReview||"---")}</td>
              <td style="font-weight: bold;">${$(Q.totalQuantity)}</td>
              <td>${$(Q.supplier||"---")}</td>
              <td>${$(Q.status||"جيدة")}</td>
              <td style="color: #374151;">${$(Q.notes||"---")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      ${l.length>0?`
      <div class="registry-stamps">
        ${l.map(Q=>`
          <div style="min-width: 85px; display: flex; flex-direction: column; align-items: center;">
            <div style="text-decoration: underline; margin-bottom: 6px;">${$(Q.title.replace(/:$/,""))}</div>
            ${K?'<div class="stamp-reserve-oval">ختم رسمي</div>':'<div style="height: 36px;"></div>'}
          </div>
        `).join("")}
      </div>
      `:""}
      ${b.includePageFooter||xe.trim()?`
        <div class="card-print-footer" style="margin-top: 10px;">
          <span>${$(B)} · ${$(M)}</span>
          ${xe.trim()?`<span style="font-weight: 700; color: #1f2937;">${$(xe.trim())}</span>`:""}
          ${b.includePageFooter?`<span>سجل بطاقات الجرد العام · ${$(m)}</span>`:""}
        </div>
      `:""}
    </div>
  `}function Ws(a,b){const{paperFormat:p,printSides:S,copies:P=1,duplexOrder:z="interleaved",includePageFooter:Y=!1,showPrintDateTime:me=!1,customDisclaimer:pe="",academicYear:X="2026/2027"}=b,d=Math.max(1,Math.min(99,Number(P)||1)),G=[];a.forEach(M=>{for(let m=0;m<d;m++)G.push(M)});const ce=me?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ"),E=pe.trim(),J=Ht(b.schoolName,b.commune),re=(M,m,c)=>Y||E?`<div class="card-print-footer"><span>${$(J)} · ${$(X)}</span>${E?`<span style="font-weight: 700; color: #1f2937;">${$(E)}</span>`:""}${Y?`<span>${c} · صفحة ${M} من ${m} · ${$(ce)}</span>`:""}</div>`:"",xe=(M,m=!1)=>Zs(M,b,m),ue=(M,m=!1)=>Gs(M,b,m),K=b.showDualCutLine!==!1,ae=Za(b);if(p==="A4_DUAL"){const M=[];for(let l=0;l<G.length;l+=2)M.push(G.slice(l,l+2));const m=(l,B,he)=>`
      <div class="dual-page-wrapper dual-page-front">
        <div class="dual-card">
          ${ae}
          ${xe(l[0],!0)}
        </div>
        ${K?'<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>':'<div style="height: 2mm;"></div>'}
        ${l[1]?`
          <div class="dual-card">
            ${ae}
            ${xe(l[1],!0)}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${re(B,he,"الوجه الأمامي")}
      </div>
    `,c=(l,B,he)=>`
      <div class="dual-page-wrapper dual-page-back">
        <div class="dual-card">
          ${ae}
          ${ue(l[0],!0)}
        </div>
        ${K?'<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>':'<div style="height: 2mm;"></div>'}
        ${l[1]?`
          <div class="dual-card">
            ${ae}
            ${ue(l[1],!0)}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${re(B,he,"الوجه الخلفي")}
      </div>
    `,w=M.length*(S==="both"?2:1);if(S==="back")return M.map((l,B)=>c(l,B+1,w)).join("");if(S==="front")return M.map((l,B)=>m(l,B+1,w)).join("");if(z==="front_then_back"){const l=M.map((he,f)=>m(he,f+1,w)).join(""),B=M.map((he,f)=>c(he,M.length+f+1,w)).join("");return l+B}return M.map((l,B)=>m(l,B*2+1,w)+c(l,B*2+2,w)).join("")}const V=G.length*(S==="both"?2:1);if(S==="both"&&z==="front_then_back"){const M=G.map((c,w)=>`
      <div class="card-page card-page-front">
        ${ae}
        ${xe(c,!1)}
        ${re(w+1,V,"الوجه الأمامي")}
      </div>
    `).join(""),m=G.map((c,w)=>`
      <div class="card-page card-page-back">
        ${ae}
        ${ue(c,!1)}
        ${re(G.length+w+1,V,"الوجه الخلفي")}
      </div>
    `).join("");return M+m}return G.map((M,m)=>{const c=S==="both"?m*2+1:m+1,w=S==="both"?m*2+2:m+1;return`
      ${S==="both"||S==="front"?`
        <div class="card-page card-page-front">
          ${ae}
          ${xe(M,!1)}
          ${re(c,V,"الوجه الأمامي")}
        </div>
      `:""}
      ${S==="both"||S==="back"?`
        <div class="card-page card-page-back">
          ${ae}
          ${ue(M,!1)}
          ${re(w,V,"الوجه الخلفي")}
        </div>
      `:""}
    `}).join("")}function Zs(a,b,p=!1){var _t,se,kt,Je,$t,lt,ct,Z,Fe,de,Be,$e,Pe,le;const{directorate:S,schoolName:P,commune:z,academicYear:Y="2026/2027",includeOfficialHeader:me=!0,includeQrCode:pe=!0,includeStampBox:X=!0,paperFormat:d,headerStyle:G="official",country:ce="الجمهورية الجزائرية الديمقراطية الشعبية",ministry:E="وزارة التربية الوطنية",laboratory:J="مخبر العلوم الفيزيائية و العلوم الطبيعية",showRepublicHeader:re=!1,showMinistry:xe=!1,showInstitutionDetails:ue=!0,showLogo:K=!1,showDate:ae=!1,printBackgrounds:V=!0,highContrastBorders:M=!1,cardBorderStyle:m="classic"}=b,c=d==="A5",w=!((_t=a.name)!=null&&_t.trim())&&!((se=a.serialNumber)!=null&&se.trim()),l=Ar(d,"single"),B=Math.max(60,Math.min(140,Number(b.customScalePercent)||100)),he=(b.printFontScale==="compact"?.93:b.printFontScale==="large"?1.08:1)*(B/100),f=St=>`${(St*he).toFixed(2)}pt`,Q=pe&&!w?Us(Os(a,b,"DZ-EDU-DIDACTIC"),p?26:l.qrSizePx):"",H=ba(),oe=((kt=b.logoUrl)==null?void 0:kt.trim())||`${H}/ministry-logo.png`,st=V?b.colorMode==="bw"?"#f3f4f6":"#eef1ec":"#ffffff",y=M||m==="high_contrast"?"1.5px":"1px",ee=Ht(P,z),n=b.colorMode==="bw"?"#000000":"#2b3d22",Me=((Je=a.fichier)==null?void 0:Je.trim())||(w?"":Or(a.name)),fe=(($t=a.section)==null?void 0:$t.trim())||(w?"":"مخبر العلوم / Labo Sciences"),O=((lt=a.serialNumber)==null?void 0:lt.trim())||"",ve=((ct=a.name)==null?void 0:ct.trim())||"",k=((Z=a.characteristics)==null?void 0:Z.trim())||((Fe=a.notes)==null?void 0:Fe.trim())||"",Ee=((de=a.entryDate)==null?void 0:de.trim())||((Be=a.foundationalInventory)==null?void 0:Be.trim())||"",F=(($e=a.accessories)==null?void 0:$e.trim())||"",ie=((Pe=a.affectation)==null?void 0:Pe.trim())||((le=a.location)==null?void 0:le.trim())||"",q=String(a.price||"").trim(),De=q?q.includes("دج")?q.replace(/دج/g,"").trim():q:"",_=!w&&De?`${$(De)} دج`:"",Ne=De?Number(De.replace(/[^\d.]/g,"")):NaN,Re=!w&&!Number.isNaN(Ne)&&Ne>0&&a.totalQuantity>0?`${Math.round(Ne*a.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"",Oe=w?5:4,Te=p?2:3,vt=p?2:c?3:4,Nt=p?2:3,We=b.lineStyle==="solid"?"solid":"dotted";return`
    <div class="bd-card">
      <div class="bd-front-top">
        ${re||xe||K||ae?`
          <div style="border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3px; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: ${f(p?5.2:6)}; font-weight: 700; flex-shrink: 0;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              ${K?`<img src="${$(oe)}" alt="شعار" style="height: ${p?"16px":"20px"}; width: auto; object-fit: contain; flex-shrink: 0;" />`:""}
              <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${re&&ce?`<span style="font-weight: 900; margin-inline-end: 6px;">${$(ce)}</span>`:""}
                ${xe&&E?`<span style="color: #374151;">· ${$(E)}</span>`:""}
              </div>
            </div>
            ${ae?`<span style="font-family: 'JetBrains Mono', monospace; flex-shrink: 0;">${$(Y)}</span>`:""}
          </div>
        `:""}

        ${me?`
          <div class="bd-inst-bar" style="${G==="minimal"?"border-bottom: 1px solid #9ca3af;":G==="modern"?`border-bottom: 4px double ${n};`:`border-bottom: 2px solid ${n};`}${G==="compact"?" display: flex; align-items: center; justify-content: space-between;":""}">
            <div class="bd-inst-side-right">${$(ue?ee:S)}</div>
            <div class="bd-inst-center">${$(J)}</div>
            <div class="bd-inst-side-left">2.6.2</div>
          </div>
        `:""}

        <div class="bd-doc-title-row">
          <div class="bd-doc-title-ar">بطاقة جرد الوسائل التعليمية</div>
          <div class="bd-doc-title-fr">FICHE D'INVENTAIRE</div>
        </div>

        <!-- أ. الترويسة العلوية — En-tête supérieur (QR Code on left side in RTL) -->
        <div style="border: ${y} solid #000000; padding: ${p?"3px 6px":c?"5px 8px":"7px 10px"}; margin-bottom: ${p?"2px":"4px"}; background: #ffffff; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <div style="flex: 1; display: flex; flex-direction: column; gap: ${p?"2px":c?"4px":"6px"};">
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
              <span style="font-size: ${f(p?5.8:c?6.8:7.8)}; font-weight: 800; white-space: nowrap;">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
              <span style="flex: 1; border-bottom: 1.2px ${We} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${f(p?5.8:c?6.8:7.8)}; text-align: center;">${$(a.foundationalInventory||"")}</span>
            </div>
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
              <span style="font-size: ${f(p?5.8:c?6.8:7.8)}; font-weight: 800; white-space: nowrap;">المراجعة العشرية لسنة / Réception Décennale :</span>
              <span style="flex: 1; border-bottom: 1.2px ${We} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${f(p?5.8:c?6.8:7.8)}; text-align: center;">${$(a.decennialReview||"")}</span>
            </div>
          </div>
          ${Q?`
            <div style="padding-right: 8px; border-right: 1.5px solid #000000; display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; text-align: center;">
              ${Q}
              <div style="font-size: ${f(4.8)}; font-weight: 800; margin-top: 1px; font-family: 'JetBrains Mono', monospace;">QR</div>
            </div>
          `:""}
        </div>

        <!-- ب. شريط الترقيم والختم — Identification et Cachet -->
        <table class="bd-tbl" style="width: 100%; border-collapse: collapse; border: ${y} solid #000000; margin-bottom: ${p?"2px":"4px"}; text-align: center; table-layout: fixed;">
          <thead>
            <tr>
              <th style="border: ${y} solid #000000; background: ${st}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${f(p?5.6:c?6.2:7.2)}; font-weight: 800; width: ${X?"22%":"30%"};">الفهرس<span class="fr">Fichier</span></th>
              <th style="border: ${y} solid #000000; background: ${st}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${f(p?5.6:c?6.2:7.2)}; font-weight: 800; width: ${X?"24%":"35%"};">الفرع<span class="fr">Section</span></th>
              <th style="border: ${y} solid #000000; background: ${st}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${f(p?5.6:c?6.2:7.2)}; font-weight: 800; width: ${X?"26%":"35%"};">رقم الجرد<span class="fr">N° d'inventaire</span></th>
              ${X?`<th style="border: ${y} solid #000000; background: ${st}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${f(p?5.6:c?6.2:7.2)}; font-weight: 800; width: 28%;">ختم المؤسسة<span class="fr">Cachet de l'établissement</span></th>`:""}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: ${y} solid #000000; padding: 3px; font-weight: 900; font-size: ${f(p?6:c?7:8)}; height: ${p?"24px":c?"38px":"52px"}; vertical-align: middle;">${$(Me)||'<span style="color:#9ca3af;">............</span>'}</td>
              <td style="border: ${y} solid #000000; padding: 3px; font-weight: 900; font-size: ${f(p?6:c?7:8)}; height: ${p?"24px":c?"38px":"52px"}; vertical-align: middle;">${$(fe)||'<span style="color:#9ca3af;">............</span>'}</td>
              <td style="border: ${y} solid #000000; padding: 3px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${f(p?7:c?8:9.5)}; height: ${p?"24px":c?"38px":"52px"}; vertical-align: middle;">${$(O)||'<span style="color:#9ca3af;">............</span>'}</td>
              ${X?`
              <td style="border: ${y} solid #000000; padding: 2px; height: ${p?"24px":c?"38px":"52px"}; vertical-align: middle;"></td>`:""}
            </tr>
          </tbody>
        </table>

        <!-- ج. التعيين — DÉSIGNATION -->
        <div class="bd-block bd-block-desig">
          <div class="bd-block-hdr">
            <span>التعيين / DÉSIGNATION</span>
            <span class="fr-hint">(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)</span>
          </div>
          <div class="bd-block-body">
            ${ve?`<div class="bd-designation-val">${$(ve)}</div>`:Array.from({length:Te}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- د. الخصائص — CARACTÉRISTIQUES -->
        <div class="bd-block bd-block-char">
          <div class="bd-block-hdr">
            <span>الخصائص / CARACTÉRISTIQUES</span>
            <span class="fr-hint">Spécifications techniques</span>
          </div>
          <div class="bd-block-body bd-char-body">
            ${k?`<div class="bd-char-val">${$(k)}</div>`:Array.from({length:vt}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée -->
        <div class="bd-split-row">
          <div class="bd-split-cell">
            <div class="bd-id-hdr">تاريخ الدخول<span class="fr">Date d'entrée</span></div>
            <div class="bd-block-body bd-split-body" style="align-items:center;font-weight:800;font-family:'JetBrains Mono',monospace;">
              ${Ee?$(Ee):'<div class="bd-dotted-line"></div>'}
            </div>
          </div>
          <div class="bd-split-cell">
            <div class="bd-id-hdr">اللواحق<span class="fr">Accessoires Éventuels</span></div>
            <div class="bd-block-body bd-split-body">
              ${F?`<div class="bd-char-val">${$(F)}</div>`:Array.from({length:Nt}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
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
            ${w?"":`
              <tr style="font-weight:700;">
                <td>${$(Ee||"—")}</td>
                <td style="font-weight:900;">${$(a.totalQuantity)}</td>
                <td><span dir="ltr">${_||"—"}</span></td>
                <td style="font-weight:900;"><span dir="ltr">${Re||"—"}</span></td>
                <td>${$(a.supplier||"—")}</td>
                <td>${$(ie||"مخبر الوسائل التعليمية")}</td>
              </tr>
            `}
            ${Array.from({length:Oe}).map(()=>`
              <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `}function Gs(a,b,p=!1){var K,ae;const{paperFormat:S,versoRowDensity:P="standard",includeCardSignatures:z=!1,showSignatures:Y=!0,reserveStampSpace:me=!1}=b,pe=!((K=a.name)!=null&&K.trim())&&!((ae=a.serialNumber)!=null&&ae.trim()),X=Ar(S,"single"),d=Math.max(60,Math.min(140,Number(b.customScalePercent)||100)),G=(b.printFontScale==="compact"?.93:b.printFontScale==="large"?1.08:1)*(d/100),ce=V=>`${(V*G).toFixed(2)}pt`,E=X.versoRows[P],J=E.priseEnCharge,re=E.affectation,xe=E.reforme,ue=z&&Y?Ga(b):[];return`
    <div class="bd-card">
      <div class="bd-doc-title-row">
        <div class="bd-doc-title-ar">
          بطاقة جرد الوسائل التعليمية
          ${pe?"":`<span style="font-family:'JetBrains Mono',monospace;margin-inline-start:6px;">(${$(a.serialNumber)})</span>`}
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
              ${Array.from({length:J}).map(()=>`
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
              ${Array.from({length:re}).map(()=>`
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
              ${Array.from({length:xe}).map(()=>`
                <tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        ${ue.length>0?`
          <div style="display: grid; grid-template-columns: repeat(${Math.max(1,ue.length)}, 1fr); gap: 6px; border: 1px solid #000000; padding: ${p?"2px 4px":"4px 6px"}; font-size: ${ce(p?5:6)}; font-weight: 800; text-align: center; flex-shrink: 0;">
            ${ue.map(V=>`
              <div>
                <div style="text-decoration: underline;">${$(V.title.replace(/:$/,""))}</div>
                <div style="height: ${p?"16px":"22px"}; display:flex; align-items:center; justify-content:center;">
                  ${me?'<span class="card-stamp-circle">الختم</span>':""}
                </div>
              </div>
            `).join("")}
          </div>
        `:""}
      </div>
    </div>
  `}async function Ja(a){const b=ma(a),p=a.printScope==="table"?"سجل بطاقات الجرد العام":a.items.length===1?`بطاقة جرد رقم ${a.items[0].serialNumber} - ${a.items[0].name}`:`بطاقات الجرد (${a.items.length} تجهيز)`,{PrintService:S}=await Ua(async()=>{const{PrintService:P}=await import("./index-CratSZfu.js").then(z=>z.bl);return{PrintService:P}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await S.printHtml(b,{title:p})}async function Ka(a){var z;let b=null;if(typeof window<"u")try{b=window.open("","_blank")}catch{b=null}const p=ma({...a,standaloneToolbar:a.standaloneToolbar??!0}),S=a.printScope==="table"?"سجل بطاقات الجرد العام — تبويب مستقل":a.items.length===1&&((z=a.items[0])!=null&&z.name)?`بطاقة الوسائل التعليمية — ${a.items[0].serialNumber||""} ${a.items[0].name}`.trim():`بطاقات الوسائل التعليمية (${a.items.length}) — تبويب مستقل`,{PrintService:P}=await Ua(async()=>{const{PrintService:Y}=await import("./index-CratSZfu.js").then(me=>me.bl);return{PrintService:Y}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await P.printInNewTab(p,{title:S,existingWindow:b,autoPrint:a.autoPrint??!0})}function Xa(a,b){const p=ma(a),S=new Blob([p],{type:"text/html;charset=utf-8"}),P=URL.createObjectURL(S),z=document.createElement("a"),Y=b||`بطاقة_جرد_الوسائل_التعليمية_${a.paperFormat}.html`;z.href=P,z.download=Y,document.body.appendChild(z),z.click(),document.body.removeChild(z),setTimeout(()=>URL.revokeObjectURL(P),1500)}function Js({isOpen:a,onClose:b,items:p,initialItem:S,initialScope:P="all",initialMode:z="filled",initialPaperFormat:Y="A5",initialPrintSides:me="both",initialColorMode:pe="color",initialIncludeHeader:X=!0,initialIncludeQr:d=!0,initialIncludeSupervisorStamp:G=!0,initialCopies:ce=1,initialLineStyle:E="dotted",initialFinancialTableHeight:J="compact",initialDuplexOrder:re="interleaved",initialQrPayloadMode:xe="short",initialIncludePageFooter:ue=!1,initialPrintFontScale:K="normal",initialPaperMargins:ae="standard",initialShowDualCutLine:V=!0,initialCardBorderStyle:M="classic",initialVersoRowDensity:m="standard",initialDidacticOverrides:c,schoolInfo:w}){const{settings:l,updateSettings:B,saveSettingsToCloud:he,isSaving:f}=Ha(),{jobTitle:Q}=Oa(),[H,oe]=o.useState(z),st="bilingual_didactic",[y,ee]=o.useState(P),[n,Me]=o.useState(Y),[fe,O]=o.useState(me),[ve,k]=o.useState("front"),[Ee,F]=o.useState("front"),ie=y==="table"?Ee:ve,[q,De]=o.useState("page"),[_,Ne]=o.useState({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),[Re,Oe]=o.useState(0),Te=o.useRef(null),[vt,Nt]=o.useState(()=>P==="table"?78:100),[We,_t]=o.useState(!1),[se,kt]=o.useState(!0),[Je,$t]=o.useState(!1),[lt,ct]=o.useState("");o.useEffect(()=>{Nt(y==="table"?78:100)},[y]),o.useEffect(()=>{Te.current&&(Te.current.scrollTop=0,Te.current.scrollLeft=0)},[y,n,ve,H]);const[Z,Fe]=o.useState(ce),[de,Be]=o.useState(pe),[$e,Pe]=o.useState(pe==="grayscale"),[le,St]=o.useState(X),[Ke,dt]=o.useState(d),[Ue,Ut]=o.useState(!0),[Xe,er]=o.useState(G),[be,qt]=o.useState(E),[Ze,Vt]=o.useState(J),[pt,Ct]=o.useState(re),[xt,It]=o.useState(xe),[qe,Rt]=o.useState(ue),[Se,Yt]=o.useState(K),[Ce,Ft]=o.useState(ae),[bt,Lt]=o.useState(V),[Qe,mt]=o.useState(M),[U,Wt]=o.useState(m),[ge,Et]=o.useState("auto"),[ye,At]=o.useState(l.layout.gutterMm??0),[nt,et]=o.useState(l.layout.fontFamily||"Cairo"),[Ae,Zt]=o.useState(l.layout.customScalePercent??100),[zt,br]=o.useState(l.layout.lineHeight||"normal"),[ze,Dt]=o.useState(l.appearance.tableStriped??!1),[C,te]=o.useState(l.appearance.compactRows??!1),[tt,mr]=o.useState(l.appearance.highContrastBorders??!1),[A,ut]=o.useState(l.appearance.printBackgrounds??!0),[Ve,ur]=o.useState(l.appearance.watermark||"none"),[ot,W]=o.useState(l.appearance.customWatermarkText||""),[_e,hr]=o.useState(l.institution.headerStyle||"official"),[rt,fr]=o.useState(!1),[ht,gr]=o.useState(!1),[ft,yr]=o.useState(l.institution.showInstitutionDetails!==!1),[gt,jr]=o.useState(!1),[yt,wr]=o.useState(!1),[Mt,zr]=o.useState(l.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية"),[jt,Gt]=o.useState(l.institution.ministry||"وزارة التربية الوطنية"),[wt,vr]=o.useState(w.directorate),[Le,Mr]=o.useState(w.schoolName),[Tt,t]=o.useState(w.commune),[s,i]=o.useState(l.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"),[g,I]=o.useState(w.academicYear||l.institution.academicYear||"2026/2027"),[j,D]=o.useState(l.institution.customLogoUrl||""),[Ie,ke]=o.useState(l.appearance.showPrintDateTime??!0),[ne,Jt]=o.useState(""),[Pt,Ur]=o.useState(l.signatures.showSignatures??!0),[Tr,qr]=o.useState(!1),[Pr,es]=o.useState(!0),[_r,ts]=o.useState("المقتصد / مسير المصالح الاقتصادية"),[tr,ua]=o.useState(l.signatures.showLabManager??!0),[rr,ha]=o.useState(Ot(Q,l.signatures.labManagerTitle)),[ar,fa]=o.useState(l.signatures.nazirTitle||"الناظر (الختم والإمضاء)"),[sr,ga]=o.useState(l.signatures.showTeacher??!1),[nr,ya]=o.useState(l.signatures.teacherTitle||"الأستاذ المؤطر"),[or,ja]=o.useState(l.signatures.showInspector??!1),[ir,wa]=o.useState(l.signatures.inspectorTitle||"مفتش المادة"),[lr,va]=o.useState(l.signatures.showPrincipal??!0),[cr,Na]=o.useState(l.signatures.principalTitle||"مدير المؤسسة"),[Kt,Vr]=o.useState(l.signatures.reserveStampSpace??!1),[Bt,Ir]=o.useState(!1),[rs,ka]=o.useState(!1);o.useEffect(()=>{if(a)if(oe(z),ee(P),Me(Y),O(me),Be(pe),Pe(pe==="grayscale"),St(X),dt(d),Ut(!0),er(G),Fe(ce),qt(E),Vt(J),Ct(re),It(xe),Rt(ue||!!l.appearance.showPageNumbers),Yt(K),Ft(ae),Lt(V),mt(M),Wt(m),Et("auto"),At(l.layout.gutterMm??0),F("front"),et(l.layout.fontFamily||"Cairo"),Zt(l.layout.customScalePercent??100),br(l.layout.lineHeight||"normal"),Dt(!1),te(l.appearance.compactRows??!1),mr(l.appearance.highContrastBorders??!1),ut(l.appearance.printBackgrounds??!0),ur(l.appearance.watermark||"none"),W(l.appearance.customWatermarkText||""),hr(l.institution.headerStyle||"official"),fr(P==="table"?l.institution.showRepublicHeader??!0:!1),gr(P==="table"?l.institution.showMinistry??!0:!1),yr(l.institution.showInstitutionDetails!==!1),jr(P==="table"?!!l.institution.showLogo:!1),wr(P==="table"?l.institution.showDate??!0:!1),zr(l.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية"),Gt(l.institution.ministry||"وزارة التربية الوطنية"),vr(w.directorate||l.institution.directorate),Mr(w.schoolName||l.institution.school),t(w.commune||l.institution.commune||""),i(l.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"),I(w.academicYear||l.institution.academicYear||"2026/2027"),D(l.institution.customLogoUrl||""),ke(l.appearance.showPrintDateTime??!0),Jt(""),Ur(l.signatures.showSignatures??!0),qr(!1),ua(l.signatures.showLabManager??!0),ha(Ot(Q,l.signatures.labManagerTitle)),fa(l.signatures.nazirTitle||"الناظر (الختم والإمضاء)"),ga(l.signatures.showTeacher??!1),ya(l.signatures.teacherTitle||"الأستاذ المؤطر"),ja(l.signatures.showInspector??!1),wa(l.signatures.inspectorTitle||"مفتش المادة"),va(l.signatures.showPrincipal??!0),Na(l.signatures.principalTitle||"مدير المؤسسة"),Vr(l.signatures.reserveStampSpace??!1),Ne({fichier:(c==null?void 0:c.fichier)||"",section:(c==null?void 0:c.section)||"",characteristics:(c==null?void 0:c.characteristics)||"",accessories:(c==null?void 0:c.accessories)||"",entryDate:(c==null?void 0:c.entryDate)||"",affectation:(c==null?void 0:c.affectation)||""}),S&&p.length>0){const r=p.findIndex(v=>v.id===S.id||v.serialNumber===S.serialNumber);Oe(r>=0?r:0)}else Oe(0)},[a,S,P,z,Y,me,pe,X,d,G,ce,E,J,re,xe,ue,K,ae,V,M,m,c,p.length]);const it=o.useMemo(()=>p.length===0?{id:"dummy",serialNumber:"001/2026",name:"مجهر ضوئي ثنائي العينية",foundationalInventory:"تأسيسي 2024",decennialReview:"عشرية 2025",totalQuantity:4,supplier:"الديوان الوطني للمطبوعات المدرسية",price:"45000.00 دج",location:"مخبر العلوم الفيزيائية و العلوم الطبيعية - خزانة 02",status:"جيدة",notes:"معدات بصرية كاملة الملحقات"}:p[Re]||p[0],[p,Re]),je=H==="blank",L=o.useMemo(()=>Ar(n,je?"single":y),[n,y,je]),Qt=o.useMemo(()=>Wa({itemCount:p.length,paperFormat:n,printSides:fe,printScope:je?"single":y,copies:Z,isBlank:je}),[p.length,n,fe,y,Z,je]),Rr=r=>{r==="official_a5"?(oe("filled"),Me("A5"),O("both"),Be("color"),Pe(!1),St(!0),dt(!0),Vt("compact"),Ft("standard"),mt("classic"),Wt("standard"),Fe(1)):r==="eco_dual"?(oe("filled"),Me("A4_DUAL"),O("both"),Be("grayscale"),Pe(!0),Vt("compact"),Ct("front_then_back"),Lt(!0),Ft("narrow"),Wt("compact")):r==="front_audit"?(oe("filled"),Me("A4"),O("front"),Be("color"),Pe(!1),dt(!0),It("full"),Rt(!0),Ft("standard"),mt("double")):r==="blank_batch"&&(oe("blank"),ee("single"),Me("A5"),O("both"),qt("dotted"),Vt("compact"),Fe(10))},dr=o.useCallback(()=>{const r=R=>({...R,fichier:_.fichier.trim()||R.fichier,section:_.section.trim()||R.section,characteristics:_.characteristics.trim()||R.characteristics,accessories:_.accessories.trim()||R.accessories,entryDate:_.entryDate.trim()||R.entryDate,affectation:_.affectation.trim()||R.affectation});let v=[];return je?v=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",..._}]:y==="table"||y==="all"?v=p.map(r):v=[r(it)],{items:v,paperFormat:n,printSides:fe,printScope:je?"single":y,cardTemplate:st,directorate:wt||w.directorate,schoolName:Le||w.schoolName,commune:Tt||w.commune,academicYear:g||w.academicYear||"2026/2027",includeOfficialHeader:le,includeQrCode:Ke,includeStampBox:Ue,includeSupervisorStamp:Xe,colorMode:de,isEconomical:de==="grayscale",copies:Z,lineStyle:be,financialTableHeight:Ze,duplexOrder:pt,qrPayloadMode:xt,includePageFooter:qe,printFontScale:Se,paperMargins:Ce,showDualCutLine:bt,cardBorderStyle:Qe,versoRowDensity:U,orientation:ge,gutterMm:ye,fontFamily:nt,customScalePercent:Ae,lineHeight:zt,tableStriped:ze,compactRows:C,highContrastBorders:tt,printBackgrounds:A,watermark:Ve,customWatermarkText:ot,headerStyle:_e,country:Mt,ministry:jt,laboratory:s,logoUrl:j,showRepublicHeader:rt,showMinistry:ht,showInstitutionDetails:ft,showLogo:gt,showDate:yt,showPrintDateTime:Ie,customDisclaimer:ne,showSignatures:Pt,showEconomist:Pr,economistTitle:_r,showLabManager:tr,labManagerTitle:rr,nazirTitle:ar,showTeacher:sr,teacherTitle:nr,showInspector:or,inspectorTitle:ir,showPrincipal:lr,principalTitle:cr,reserveStampSpace:Kt,includeCardSignatures:Tr}},[je,y,p,it,n,fe,w,wt,Le,Tt,g,le,Ke,Ue,Xe,de,$e,Z,be,Ze,pt,xt,qe,Se,Ce,bt,Qe,U,_,ge,ye,nt,Ae,zt,ze,C,tt,A,Ve,ot,_e,Mt,jt,s,j,rt,ht,ft,gt,yt,Ie,ne,Pt,Pr,_r,tr,rr,ar,sr,nr,or,ir,lr,cr,Kt,Tr]),as=o.useCallback(async()=>{B({institution:{...l.institution,country:Mt,ministry:jt,directorate:wt,school:Le,commune:Tt,laboratory:s,academicYear:g,headerStyle:_e,showRepublicHeader:rt,showMinistry:ht,showLogo:gt,showDate:yt,showInstitutionDetails:ft,customLogoUrl:j},layout:{...l.layout,paperSize:n==="A5"?"a5":"a4",orientation:ge==="auto"?l.layout.orientation:ge,margins:Ce==="narrow"?"compact":Ce==="wide"?"spacious":"standard",fontSizeScale:Se==="compact"?"small":Se==="large"?"large":"normal",fontFamily:nt,copies:Z,gutterMm:ye,customScalePercent:Ae,lineHeight:zt},appearance:{...l.appearance,colorMode:de==="bw"?"blackAndWhite":de,tableStriped:ze,compactRows:C,printBackgrounds:A,highContrastBorders:tt,watermark:Ve,customWatermarkText:ot,borderStyle:Qe==="double"?"double_official":Qe==="minimal"?"minimal":Qe==="high_contrast"?"high_contrast":"standard",showPageNumbers:qe,showPrintDateTime:Ie},signatures:{...l.signatures,showSignatures:Pt,showLabManager:tr,labManagerTitle:rr,showPrincipal:lr,principalTitle:cr,showNazir:Xe,nazirTitle:ar,showTeacher:sr,teacherTitle:nr,showInspector:or,inspectorTitle:ir,reserveStampSpace:Kt,customDisclaimer:ne}});const r=await he();ct(r?"تم حفظ الإعدادات كافتراضية":"تم الحفظ محلياً"),setTimeout(()=>ct(""),2800)},[B,he,l,Mt,jt,wt,Le,Tt,s,g,_e,rt,ht,gt,yt,ft,j,n,ge,Ce,Se,nt,Z,ye,Ae,zt,de,ze,C,A,tt,Ve,ot,Qe,qe,Ie,Pt,tr,rr,lr,cr,Xe,ar,sr,nr,or,ir,Kt,ne]),ss=o.useCallback(()=>{Et("auto"),At(0),et("Cairo"),Zt(100),br("normal"),Yt("normal"),Ft("standard"),Fe(1),Be("color"),Pe(!1),mt("classic"),Dt(!1),te(!1),mr(!1),ut(!0),ur("none"),W(""),hr("official"),St(!0),fr(y==="table"),gr(y==="table"),yr(!0),jr(!1),wr(y==="table"),Ut(!0),dt(!0),It("short"),Rt(!1),ke(!0),Jt(""),Ur(!0),qr(!1),Vr(!1),ct("تمت استعادة الإعدادات الافتراضية"),setTimeout(()=>ct(""),2500)},[y]),Nr=o.useCallback(async()=>{Ir(!0);try{await Ja(dr())}catch(r){console.error("Print cards error:",r)}finally{Ir(!1)}},[dr]),Yr=o.useCallback(async()=>{Ir(!0);try{await Ka({...dr(),standaloneToolbar:!0,autoPrint:!0})}catch(r){console.error("Standalone tab print error:",r)}finally{Ir(!1)}},[dr]),ns=o.useCallback(()=>{Xa(dr())},[dr]);o.useEffect(()=>{if(!a)return;const r=v=>{(v.ctrlKey||v.metaKey)&&v.key.toLowerCase()==="p"?(v.preventDefault(),Nr()):v.key==="Escape"?b():v.key==="ArrowRight"&&y==="single"&&!je?Oe(R=>R>0?R-1:p.length-1):v.key==="ArrowLeft"&&y==="single"&&!je&&Oe(R=>R<p.length-1?R+1:0)};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[a,Nr,b,y,je,p.length]);const os=()=>{ka(!0);try{const r=p.map((Ge,Sr)=>({"الرقم الترتيبي":Sr+1,"رقم الجرد العام":Ge.serialNumber,"تعيين الشيء / التجهيز":Ge.name,"الجرد التأسيسي":Ge.foundationalInventory||"---","المراجعة العشرية":Ge.decennialReview||"---","الكمية الإجمالية":Ge.totalQuantity,"المصدر والممون":Ge.supplier||"---","مكان الحفظ والتواجد":Ge.location||"---","الحالة الوظيفية":Ge.status||"جيدة","تاريخ الخروج":Ge.exitDate||"---",ملاحظات:Ge.notes||"---"})),v=pr.json_to_sheet(r);v["!cols"]=[{wch:10},{wch:15},{wch:30},{wch:15},{wch:15},{wch:10},{wch:25},{wch:25},{wch:15},{wch:15},{wch:30}];const R=pr.book_new();pr.book_append_sheet(R,v,"سجل بطاقات الجرد"),qa(R,`سجل_بطاقات_الجرد_${w.schoolName}_${new Date().toISOString().split("T")[0]}.xlsx`)}catch(r){console.error("Excel export error:",r)}finally{ka(!1)}};if(!a)return null;const Wr=wt||w.directorate,$a=Le||w.schoolName,is=Tt||w.commune,Fr=g||w.academicYear||"2026/2027",kr=Ht($a,is),Lr=ge==="auto"?L.orientation:ge,Zr=y==="table"?Lr==="portrait"?{w:"210mm",h:"297mm",isLandscape:!1}:{w:"297mm",h:"210mm",isLandscape:!0}:n==="A5"?Lr==="landscape"?{w:"210mm",h:"148mm",isLandscape:!0}:{w:"148mm",h:"210mm",isLandscape:!1}:Lr==="landscape"?{w:"297mm",h:"210mm",isLandscape:!0}:{w:"210mm",h:"297mm",isLandscape:!1},Sa=Ve==="official"?"رسمي — OFFICIAL":Ve==="draft"?"مسودة عمل — DRAFT":Ve==="confidential"?"سري للغاية — CONFIDENTIAL":Ve==="certified"?"نسخة للمصادقة — CERTIFIED":Ve==="lab_copy"?"خاص بالمخبر — LAB COPY":Ve==="custom"?ot.trim():"",Gr=nt==="Amiri"?"'Amiri', 'Cairo', 'Times New Roman', serif":nt==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":nt==="system"?"system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif":"'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif",Jr=zt==="compact"?1.15:zt==="relaxed"?1.45:1.25,ls=Math.max(60,Math.min(140,Number(Ae)||100)),cs=(Se==="compact"?.93:Se==="large"?1.08:1)*(ls/100),h=r=>`${(r*cs).toFixed(2)}pt`,$r=Pt?[...Pr?[{title:_r.trim()||"المقتصد / مسير المصالح الاقتصادية"}]:[],...tr?[{title:Ot(rr,Q,l.signatures.labManagerTitle)}]:[],...Xe?[{title:ar.trim()||"الناظر (الختم والإمضاء)"}]:[],...sr?[{title:nr.trim()||"الأستاذ المؤطر"}]:[],...or?[{title:ir.trim()||"مفتش المادة"}]:[],...lr?[{title:cr.trim()||"مدير المؤسسة"}]:[]]:[],Ca=j.trim()||"/ministry-logo.png",Aa=Ie?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ");return e.jsx(Dr,{children:e.jsx("div",{className:"fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/75 backdrop-blur-sm rtl font-sans no-print select-none",dir:"rtl",children:e.jsxs(Cr.div,{initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},transition:{duration:.2},className:`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/15 flex flex-col overflow-hidden transition-all duration-300 ${We?"max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl":"max-w-7xl h-[95vh] max-h-[980px]"}`,children:[e.jsxs("div",{className:"px-4 sm:px-5 py-3 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25 shrink-0",children:e.jsx(xr,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm sm:text-base font-black text-primary leading-tight",children:"معاينة وإعدادات طباعة بطاقات الجرد الرسمية"}),e.jsxs("p",{className:"text-[11px] text-on-surface/60 font-medium tabular-nums",children:[kr," · ",Wr," · ",p.length," تجهيز · ",Qt.pagesCount," صفحة (",Qt.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex items-center bg-surface p-1 rounded-2xl border border-outline/10 shadow-xs",children:[e.jsxs("button",{type:"button",onClick:()=>{oe("filled"),ee("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!je&&y==="single"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Br,{size:13}),"بطاقة مفردة"]}),e.jsxs("button",{type:"button",onClick:()=>{oe("filled"),ee("all")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!je&&y==="all"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Qr,{size:13}),"جميع البطاقات (",p.length,")"]}),e.jsxs("button",{type:"button",onClick:()=>{oe("blank"),ee("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${je?"bg-amber-600 text-white shadow-xs":"text-on-surface/70 hover:text-amber-700"}`,children:[e.jsx(ia,{size:13}),"استمارة فارغة (للملء اليدوي)"]}),e.jsxs("button",{type:"button",onClick:()=>{oe("filled"),ee("table")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!je&&y==="table"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Hr,{size:13}),"السجل كجدول"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 sm:gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>kt(r=>!r),className:`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border cursor-pointer ${se?"bg-primary/15 text-primary border-primary/30 shadow-xs":"bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container"}`,title:"إظهار / إخفاء لوحة خيارات وتنسيق الطباعة",children:[e.jsx(la,{size:14}),e.jsx("span",{className:"hidden sm:inline",children:"خيارات الطباعة"})]}),e.jsxs("button",{type:"button",onClick:os,disabled:rs,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50",title:"تصدير السجل إلى ملف Excel",children:[e.jsx(Hr,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:ns,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"تنزيل ملف HTML جاهز للطباعة (A4 / A5)",children:[e.jsx(Br,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير HTML"})]}),e.jsxs("button",{type:"button",onClick:Nr,disabled:Bt,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-rose-700 dark:text-rose-400 border border-rose-300/40 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"حفظ أو تحميل كملف PDF (عبر نافذة الطباعة الرسمية)",children:[e.jsx(js,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تحميل PDF"})]}),e.jsxs("button",{type:"button",onClick:Yr,disabled:Bt,className:"px-3 py-2 rounded-xl text-xs font-black bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-600 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"فتح وطباعة بطاقة الوسائل التعليمية في تبويب متصفح مستقل",children:[e.jsx(Xt,{size:14}),e.jsx("span",{children:"تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:()=>_t(r=>!r),className:"p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10",title:We?"إنهاء ملء الشاشة":"ملء الشاشة",children:We?e.jsx(ws,{size:16}):e.jsx(vs,{size:16})}),e.jsx("button",{type:"button",onClick:Nr,disabled:Bt,className:"px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:Bt?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(xr,{size:16}),e.jsx("span",{children:"طباعة الآن (Ctrl+P)"})]})}),e.jsx("button",{type:"button",onClick:b,className:"p-2 text-on-surface/60 hover:text-error hover:bg-error/10 rounded-xl transition-colors cursor-pointer border border-outline/10",title:"إغلاق النافذة (Esc)",children:e.jsx(ca,{size:18})})]})]}),e.jsxs("div",{className:"flex-1 flex overflow-hidden relative",children:[e.jsx(Dr,{initial:!1,children:se&&e.jsxs(Cr.div,{initial:{width:0,opacity:0},animate:{width:376,opacity:1},exit:{width:0,opacity:0},transition:{duration:.2},className:"bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-hidden z-10",children:[e.jsxs("div",{className:"p-3 pb-2 border-b border-outline/10 space-y-2.5 shrink-0 bg-surface-container-low",children:[e.jsxs("div",{className:"px-2.5 py-2 rounded-xl bg-surface border border-primary/15 flex items-center justify-between gap-2 text-[10.5px]",children:[e.jsxs("div",{className:"flex items-center gap-1.5 min-w-0",children:[e.jsx("span",{className:"w-2 h-2 rounded-full bg-primary shrink-0"}),e.jsx("span",{className:"font-black text-primary truncate",children:L.paperLabel})]}),e.jsxs("span",{className:"font-mono font-bold text-on-surface/65 shrink-0 tabular-nums",children:[L.dimensionsMm," · ",Lr==="landscape"?"أفقي":"عمودي"]})]}),e.jsx("div",{role:"tablist","aria-label":"أقسام خيارات الطباعة",className:"grid grid-cols-3 gap-1 bg-surface p-1 rounded-xl border border-outline/15",children:[{id:"page",label:"الصفحة",icon:Qr},{id:"appearance",label:"المظهر",icon:Ns},{id:"watermark",label:"العلامة",icon:_a},{id:"header",label:"الترويسة",icon:Va},{id:"signatures",label:"التوقيعات",icon:ks},{id:"fields",label:"الحقول",icon:ia}].map(r=>{const v=r.icon,R=q===r.id;return e.jsxs("button",{type:"button",role:"tab","aria-selected":R,onClick:()=>De(r.id),className:`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${R?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"}`,children:[e.jsx(v,{size:12,className:"shrink-0"}),e.jsx("span",{className:"truncate",children:r.label})]},r.id)})})]}),e.jsxs("div",{className:"flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5 text-right",children:[q==="page"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3.5",children:[e.jsxs("div",{className:"p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsxs("span",{className:"font-black text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5 whitespace-nowrap",children:[e.jsx(Xt,{size:14,className:"shrink-0"}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0",children:n==="A4_DUAL"?"A4 مزدوج":n})]}),e.jsx("p",{className:"text-[10.5px] text-on-surface/70 leading-relaxed",children:"يفتح بطاقة الوسائل التعليمية (عربي/فرنسي) في تبويب متصفح مستقل بكامل العرض للطباعة المباشرة."}),e.jsxs("button",{type:"button",onClick:Yr,disabled:Bt,className:"w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Xt,{size:13}),e.jsx("span",{children:"فتح وطباعة البطاقة في تبويب مستقل"})]})]}),e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-outline/15 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(_a,{size:13}),e.jsx("span",{children:"أوضاع طباعة ذكية سريعة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 tabular-nums",children:[Qt.pagesCount," ص / ",Qt.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Rr("official_a5"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A5 رسمي (الوجهان)"}),e.jsx("button",{type:"button",onClick:()=>Rr("eco_dual"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>Rr("front_audit"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"مراجعة أمامية + QR"}),e.jsx("button",{type:"button",onClick:()=>Rr("blank_batch"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-amber-500/15 hover:text-amber-800 border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"10 استمارات فارغة"})]})]}),y==="single"&&!je&&e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(da,{size:14}),e.jsx("span",{children:"التجهيز المحدد للمعاينة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full",children:[Re+1," / ",p.length]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-1.5",children:[e.jsxs("button",{type:"button",onClick:()=>Oe(r=>r>0?r-1:p.length-1),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",children:[e.jsx($s,{size:14}),e.jsx("span",{children:"السابق"})]}),e.jsx("div",{className:"text-[11px] font-black text-primary truncate max-w-[140px] text-center",children:it.name}),e.jsxs("button",{type:"button",onClick:()=>Oe(r=>r<p.length-1?r+1:0),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",children:[e.jsx("span",{children:"التالي"}),e.jsx(Ss,{size:14})]})]}),e.jsx("select",{value:Re,onChange:r=>Oe(Number(r.target.value)),className:"w-full px-2.5 py-1.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold focus:border-primary outline-none cursor-pointer",children:p.map((r,v)=>e.jsxs("option",{value:v,children:[v+1,". ",r.serialNumber," — ",r.name]},r.id||v))})]}),L.supportsCardOptions?e.jsxs("div",{className:"space-y-1.5",children:[e.jsxs("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:[e.jsx("span",{children:"مقاس الورق (Format):"}),e.jsx("span",{className:"text-[10px] text-primary font-mono font-bold",children:L.dimensionsMm})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"A5",label:"A5 قياسي",desc:"148×210 mm"},{id:"A4",label:"A4 كامل",desc:"210×297 mm"},{id:"A4_DUAL",label:"A4 مزدوج",desc:"بطاقتان/ورقة"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>Me(r.id),className:`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${n===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:[e.jsx("div",{className:"text-xs font-black",children:r.label}),e.jsx("div",{className:"text-[9px] text-on-surface/50 font-mono mt-0.5",children:r.desc})]},r.id))})]}):e.jsxs("div",{className:"p-2.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1 text-xs",children:[e.jsx("div",{className:"font-black text-primary",children:"تنسيق جدول السجل العام"}),e.jsxs("p",{className:"text-[10.5px] text-on-surface/70 leading-relaxed",children:["وضع الجدول يطبع افتراضياً على مقاس ",e.jsx("b",{children:"A4 أفقي (297×210 mm)"})," ويمكنك تغيير الاتجاه أدناه."]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"اتجاه الورقة (Orientation):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"auto",label:"تلقائي"},{id:"portrait",label:"عمودي"},{id:"landscape",label:"أفقي"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Et(r.id),className:`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${ge===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"هوامش الصفحة:"}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:L.marginMm[Ce]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"narrow",label:"ضيق"},{id:"standard",label:"قياسي"},{id:"wide",label:"واسع"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>Ft(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Ce===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r.label," (",L.marginMm[r.id],")"]},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"هامش التثقيب والتجليد (Binding Gutter):"}),e.jsxs("span",{className:"text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums",children:[ye," mm"]})]}),e.jsx("div",{className:"grid grid-cols-4 gap-1",children:[0,5,10,15].map(r=>e.jsx("button",{type:"button",onClick:()=>At(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${ye===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r===0?"بدون":`${r} مم`},r))}),e.jsx("input",{type:"range",min:0,max:20,step:1,value:ye,onChange:r=>At(Number(r.target.value)),className:"w-full accent-primary cursor-pointer","aria-label":"هامش التثقيب والتجليد بالمليمتر"}),ye>0&&e.jsxs("p",{className:"text-[10px] font-bold text-on-surface/65 leading-relaxed",children:["تلقائي على الوجهين: ",e.jsx("span",{className:"text-primary",children:"اليمين"})," في وجه الصفحة و",e.jsx("span",{className:"text-primary",children:"اليسار"})," في الصفحة الخلفية للورقة."]})]}),L.supportsCardOptions&&e.jsxs("div",{className:"space-y-2",children:[e.jsx("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:e.jsx("span",{children:"أوجه الطباعة (Recto / Verso):"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"both",label:"الوجهان معاً"},{id:"front",label:"أمامي فقط"},{id:"back",label:"خلفي فقط"}].map(r=>e.jsx("button",{type:"button",onClick:()=>O(r.id),className:`py-2 px-1 rounded-xl text-center border-2 transition-all cursor-pointer text-xs font-black ${fe===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:r.label},r.id))})]}),L.supportsDuplexOrdering&&fe==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/80 block",children:["ترتيب الوجهين (",n==="A4_DUAL"?"لكل ورقة مزدوجة":"لكل بطاقة","):"]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Ct("interleaved"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${pt==="interleaved"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>Ct("front_then_back"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${pt==="front_then_back"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"يطبع جميع الأوجه الأمامية أولاً ثم الخلفية لتسهيل قلب الورق يدوياً",children:"يدوي (الأمام ثم الخلف)"})]})]}),L.supportsCutLine&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors",children:[e.jsx("span",{children:"إظهار خط القص الفاصل بين البطاقتين"}),e.jsx("input",{type:"checkbox",checked:bt,onChange:r=>Lt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),L.supportsCardOptions&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"عدد النسخ للطباعة:"}),e.jsxs("span",{className:"text-[10.5px] font-mono font-bold text-primary tabular-nums",children:[Z," نسخة"]})]}),e.jsx("div",{className:"grid grid-cols-4 gap-1",children:[1,2,3,5].map(r=>e.jsxs("button",{type:"button",onClick:()=>Fe(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${Z===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r,"×"]},r))}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>Fe(r=>Math.max(1,r-1)),className:"w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer",children:"-"}),e.jsx("input",{type:"number",min:"1",max:"99",value:Z,onChange:r=>Fe(Math.max(1,Math.min(99,parseInt(r.target.value)||1))),className:"flex-1 py-1.5 bg-surface-container-low text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"}),e.jsx("button",{type:"button",onClick:()=>Fe(r=>Math.min(99,r+1)),className:"w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer",children:"+"})]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"الخط العربي المعتمد (Font Family):"}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"Cairo",label:"Cairo (عصري إداري)"},{id:"Amiri",label:"Amiri (أميري رسمي)"},{id:"ManaraDocs",label:"ManaraDocs (ديواني/أماتي)"},{id:"system",label:"خط النظام الافتراضي"}].map(r=>e.jsx("button",{type:"button",onClick:()=>et(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-start truncate ${nt===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"حجم الخط الأساسي:"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[(L.baseFontPt*(Se==="compact"?.93:Se==="large"?1.08:1)).toFixed(1),"pt"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Yt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Se===r.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"نسبة ملاءمة النصوص (Scale %):"}),e.jsxs("span",{className:"text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums",children:[Ae,"%"]})]}),e.jsx("div",{className:"grid grid-cols-5 gap-1",children:[75,90,100,110,125].map(r=>e.jsxs("button",{type:"button",onClick:()=>Zt(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${Ae===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r,"%"]},r))}),e.jsx("input",{type:"range",min:60,max:140,step:2,value:Ae,onChange:r=>Zt(Number(r.target.value)),className:"w-full accent-primary cursor-pointer","aria-label":"نسبة ملاءمة النصوص بالمئة"})]})]}),q==="appearance"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"نمط الألوان واستهلاك الحبر:"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>{Be("color"),Pe(!1)},className:`py-2 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${de==="color"?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"ملون رسمي"}),e.jsx("button",{type:"button",onClick:()=>{Be("grayscale"),Pe(!0)},className:`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${de==="grayscale"?"bg-zinc-800 text-white border-zinc-900 shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"تدرج رمادي"}),e.jsx("button",{type:"button",onClick:()=>{Be("bw"),Pe(!0)},className:`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${de==="bw"?"bg-black text-white border-black shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"أبيض وأسود"})]})]}),L.supportsCardOptions&&e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/80 block",children:["نمط الإطار الخارجي للبطاقة (",n,"):"]}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"classic",label:"كلاسيكي قياسي"},{id:"double",label:"إطار مزدوج رسمي"},{id:"minimal",label:"خط خفيف 1px"},{id:"high_contrast",label:"تباين عالٍ 2.5px"}].map(r=>e.jsx("button",{type:"button",onClick:()=>mt(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Qe===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"تباعد الأسطر (Line Height):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط (1.15)"},{id:"normal",label:"قياسي (1.25)"},{id:"relaxed",label:"مريح (1.45)"}].map(r=>e.jsx("button",{type:"button",onClick:()=>br(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${zt===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary block",children:"خيارات الجداول والخلفيات:"}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"حدود بارزة عالية التباين (High Contrast)"}),e.jsx("input",{type:"checkbox",checked:tt,onChange:r=>mr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"تظليل الصفوف المتناوبة في الجداول (Striped)"}),e.jsx("input",{type:"checkbox",checked:ze,onChange:r=>Dt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"ضغط ارتفاع صفوف الجداول (Compact Rows)"}),e.jsx("input",{type:"checkbox",checked:C,onChange:r=>te(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"طباعة الخلفيات والتظليل الملون (Backgrounds)"}),e.jsx("input",{type:"checkbox",checked:A,onChange:r=>ut(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),L.supportsCardOptions&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"ارتفاع جدول القيد المالي (5 صفوف):"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[L.financeRowHeightPx[Ze],"px"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>Vt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Ze===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r.label," (",L.financeRowHeightPx[r.id],"px)"]},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"كثافة أسطر الظهر الخلفي (Verso):"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[L.versoRows[U].priseEnCharge,"+",L.versoRows[U].affectation,"+",L.versoRows[U].reforme," سطر"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مكثف"},{id:"standard",label:"قياسي"},{id:"spacious",label:"مريح"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Wt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${U===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-amber-800 dark:text-amber-300 block",children:"تنسيق أسطر الكتابة والحقول الفارغة:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>qt("dotted"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${be==="dotted"?"bg-amber-600 text-white border-amber-600":"bg-surface border-outline/15"}`,children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>qt("solid"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${be==="solid"?"bg-amber-600 text-white border-amber-600":"bg-surface border-outline/15"}`,children:"أسطر متصلة (___)"})]})]})]}),q==="watermark"&&e.jsx("div",{role:"tabpanel",className:"space-y-3",children:e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"العلامة المائية للوثيقة (Watermark):"}),e.jsx("p",{className:"text-[10.5px] text-on-surface/65 leading-relaxed",children:"تُطبع بشكل مائل وخفيف في خلفية كل صفحة أو بطاقة دون التأثير على وضوح البيانات."}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"none",label:"بدون علامة"},{id:"official",label:"رسمي — OFFICIAL"},{id:"draft",label:"مسودة عمل — DRAFT"},{id:"confidential",label:"سري للغاية — CONF"},{id:"certified",label:"للمصادقة — CERTIFIED"},{id:"lab_copy",label:"خاص بالمخبر — LAB"},{id:"custom",label:"نص مخصص..."}].map(r=>e.jsx("button",{type:"button",onClick:()=>ur(r.id),className:`py-2 px-2 rounded-xl text-[10.5px] font-black border transition-all cursor-pointer text-start truncate ${Ve===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/75 hover:bg-surface-container"}`,children:r.label},r.id))}),Ve==="custom"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("label",{className:"text-[11px] font-black text-on-surface/80 block",children:"نص العلامة المائية المخصصة:"}),e.jsx("input",{type:"text",placeholder:"مثال: نسخة أرشيف المخبر 2026",value:ot,onChange:r=>W(r.target.value),className:"w-full px-2.5 py-2 rounded-xl border border-outline/15 bg-surface-container-low text-xs font-bold outline-none focus:border-primary"})]})]})}),q==="header"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"طراز الترويسة (Header Style):"}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"official",label:"رسمي مزدوج (الجمهورية)"},{id:"compact",label:"مختصر أفقي"},{id:"modern",label:"عصري بفاصل"},{id:"minimal",label:"بسيط نظيف"}].map(r=>e.jsx("button",{type:"button",onClick:()=>hr(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${_e===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary block",children:"عناصر الترويسة الظاهرة:"}),L.supportsCardOptions&&e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"شريط الترويسة العلوي للبطاقة"}),e.jsx("input",{type:"checkbox",checked:le,onChange:r=>St(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"شعار الجمهورية الجزائرية"}),e.jsx("input",{type:"checkbox",checked:rt,onChange:r=>fr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"اسم الوزارة الوصية"}),e.jsx("input",{type:"checkbox",checked:ht,onChange:r=>gr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"تفاصيل المديرية والمؤسسة والمخبر"}),e.jsx("input",{type:"checkbox",checked:ft,onChange:r=>yr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"شعار الوزارة / المؤسسة (Logo)"}),e.jsx("input",{type:"checkbox",checked:gt,onChange:r=>jr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"السنة الدراسية والتاريخ في الترويسة"}),e.jsx("input",{type:"checkbox",checked:yt,onChange:r=>wr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"تحرير نصوص الترويسة والشعار:"}),e.jsx("input",{type:"text",placeholder:"الدولة (الجمهورية...)",value:Mt,onChange:r=>zr(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الوزارة الوصية",value:jt,onChange:r=>Gt(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"مديرية التربية",value:wt,onChange:r=>vr(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"اسم المؤسسة",value:Le,onChange:r=>Mr(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"البلدية",value:Tt,onChange:r=>t(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"اسم المخبر",value:s,onChange:r=>i(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"السنة الدراسية",value:g,onChange:r=>I(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"رابط شعار مخصص (اختياري — الافتراضي شعار الوزارة)",value:j,onChange:r=>D(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary",dir:"ltr"})]}),L.supportsCardOptions&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 pb-2 border-b border-outline/10",children:[e.jsx("span",{children:"إظهار نص ختم المؤسسة داخل العمود (Cachet)"}),e.jsx("input",{type:"checkbox",checked:Ue,onChange:r=>Ut(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-xs font-bold text-on-surface/80",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(Ya,{size:14,className:"text-primary"}),e.jsx("span",{children:"رمز QR (يسار الترويسة العلوية)"}),e.jsxs("span",{className:"text-[9.5px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded",children:[L.qrSizePx,"px"]})]}),e.jsx("input",{type:"checkbox",checked:Ke,onChange:r=>dt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),Ke&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/75 block",children:"محتوى بيانات رمز QR:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>It("short"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${xt==="short"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:"مختصر (الرقم + الاسم)"}),e.jsx("button",{type:"button",onClick:()=>It("full"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${xt==="full"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:"شامل (الموقع + السعر)"})]})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:qe,onChange:r=>Rt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"إظهار وقت الطباعة الدقيق مع التاريخ"}),e.jsx("input",{type:"checkbox",checked:Ie,onChange:r=>ke(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("span",{className:"text-[10.5px] font-black text-on-surface/75 block",children:"ملاحظة أو تنبيه إداري أسفل الورقة:"}),e.jsx("input",{type:"text",placeholder:"مثال: وثيقة أصلية معتمدة لجرد المخبر",value:ne,onChange:r=>Jt(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]})]})]}),q==="signatures"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-xs font-black text-primary",children:[e.jsx("span",{children:"تفعيل شريط التأشيرات والتوقيعات"}),e.jsx("input",{type:"checkbox",checked:Pt,onChange:r=>Ur(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),L.supportsCardOptions&&e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"إظهار شريط التوقيعات أسفل البطاقة الفردية أيضاً"}),e.jsx("input",{type:"checkbox",checked:Tr,onChange:r=>qr(r.target.checked),disabled:!Pt,className:"rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"حجز مساحة دائرية للختم الرسمي (Stamp Space)"}),e.jsx("input",{type:"checkbox",checked:Kt,onChange:r=>Vr(r.target.checked),disabled:!Pt,className:"rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"})]})]}),Pt&&e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"الموقعون وتخصيص صفاتهم:"}),[{checked:Pr,setChecked:es,title:_r,setTitle:ts,label:"المقتصد"},{checked:tr,setChecked:ua,title:rr,setTitle:ha,label:Ot(Q,l.signatures.labManagerTitle)},{checked:Xe,setChecked:er,title:ar,setTitle:fa,label:"الناظر"},{checked:sr,setChecked:ga,title:nr,setTitle:ya,label:"الأستاذ المؤطر"},{checked:or,setChecked:ja,title:ir,setTitle:wa,label:"مفتش المادة"},{checked:lr,setChecked:va,title:cr,setTitle:Na,label:"مدير المؤسسة"}].map((r,v)=>e.jsxs("div",{className:`space-y-1.5 ${v>0?"pt-2 border-t border-outline/10":""}`,children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/85",children:[e.jsx("span",{children:r.label}),e.jsx("input",{type:"checkbox",checked:r.checked,onChange:R=>r.setChecked(R.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),r.checked&&e.jsx("input",{type:"text",value:r.title,onChange:R=>r.setTitle(R.target.value),className:"w-full px-2.5 py-1 rounded-lg border border-outline/15 bg-surface-container-low text-[10.5px] font-bold outline-none focus:border-primary"})]},r.label))]}),e.jsxs("div",{className:"pt-1",children:[e.jsxs("button",{type:"button",onClick:()=>$t(r=>!r),className:"w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1",children:[e.jsx(Cs,{size:13}),e.jsx("span",{children:"إرشادات طباعة الوجهين (Recto-Verso)"})]}),e.jsx("span",{children:Je?"▲":"▼"})]}),Je&&e.jsxs("div",{className:"mt-2 p-3 rounded-xl bg-primary/5 border border-primary/15 text-[10px] text-on-surface/80 leading-relaxed space-y-1",children:[e.jsxs("p",{children:["• ",e.jsx("b",{children:"مقاس A5:"})," هو المقاس الرسمي المعتمد لبطاقات جرد الوسائل التعليمية بالجزائر."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"الطباعة على وجهين:"})," اختر (الوجهان معاً) واضبط الطابعة على Flip on short edge."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"A4 مزدوج:"})," بطاقتان A5 في ورقة واحدة مع ترقيم موحد أسفل الورقة وخط قص اختياري."]})]})]})]}),q==="fields"&&e.jsx("div",{role:"tabpanel",className:"space-y-3",children:y==="table"?e.jsx("div",{className:"p-3 rounded-2xl bg-surface border border-outline/15 text-xs text-on-surface/70 leading-relaxed",children:"حقول التخصيص (الفهرس، الفرع، الخصائص، اللواحق) خاصة بنماذج البطاقات الفردية والمزدوجة (A5 / A4 / A4 مزدوج)."}):e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 space-y-2.5",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-xs font-black text-primary",children:"تخصيص حقول البطاقة (اختياري)"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>{const r=Or(it.name)||"وسائل تعليمية / Matériel didactique";Ne(v=>({...v,fichier:v.fichier||r,section:v.section||"مخبر العلوم / Labo Sciences",affectation:v.affectation||it.location||"مخبر الوسائل التعليمية"}))},className:"text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap",children:"اقتراح تلقائي"}),e.jsx("button",{type:"button",onClick:()=>Ne({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),className:"text-[10px] font-bold text-on-surface/55 hover:text-error cursor-pointer whitespace-nowrap",children:"مسح"})]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier",value:_.fichier,onChange:r=>Ne(v=>({...v,fichier:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section",value:_.section,onChange:r=>Ne(v=>({...v,section:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"تاريخ الدخول / Date d'entrée",value:_.entryDate,onChange:r=>Ne(v=>({...v,entryDate:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الخصائص / Caractéristiques",value:_.characteristics,onChange:r=>Ne(v=>({...v,characteristics:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"اللواحق / Accessoires Éventuels",value:_.accessories,onChange:r=>Ne(v=>({...v,accessories:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation",value:_.affectation,onChange:r=>Ne(v=>({...v,affectation:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]})})]}),e.jsxs("div",{className:"p-3 border-t border-outline/10 bg-surface space-y-2 shrink-0",children:[lt&&e.jsx("div",{className:"px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-[11px] font-black text-center",children:lt}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsxs("button",{type:"button",onClick:as,disabled:f,className:"py-2 px-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(As,{size:13}),e.jsx("span",{children:f?"جاري الحفظ...":"حفظ كافتراضي"})]}),e.jsxs("button",{type:"button",onClick:ss,className:"py-2 px-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 border border-outline/15 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap",children:[e.jsx(Ia,{size:13}),e.jsx("span",{children:"استعادة الافتراضي"})]})]})]})]})}),e.jsxs("div",{className:"flex-1 min-w-0 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col overflow-hidden relative",children:[e.jsxs("div",{className:"shrink-0 w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-surface/95 backdrop-blur-md border-b border-outline/15 shadow-xs z-20",children:[y!=="table"&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>k("front"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${ve==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الأمامي (Recto)"}),e.jsx("button",{type:"button",onClick:()=>k("back"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${ve==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الخلفي (Verso)"})]}),y==="table"&&ye>0&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>F("front"),className:`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${Ee==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"وجه الصفحة (يمين)"}),e.jsx("button",{type:"button",onClick:()=>F("back"),className:`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${Ee==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الصفحة الخلفية (يسار)"})]}),e.jsx("div",{className:"text-xs font-bold text-on-surface/75 tabular-nums",children:y==="table"?`معاينة السجل كجدول · ${Qt.pagesCount} صفحة`:y==="all"?`البطاقة ${Re+1} من ${p.length} · ${Qt.sheetsNeeded} ورقة`:je?`استمارة فارغة · ${Z} نسخة`:`بطاقة رقم: ${it.serialNumber}`}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>Nt(r=>Math.max(50,r-10)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تصغير",children:e.jsx(zs,{size:15})}),e.jsxs("span",{className:"text-[11px] font-mono font-bold px-1.5 text-on-surface/80 tabular-nums",children:[vt,"%"]}),e.jsx("button",{type:"button",onClick:()=>Nt(r=>Math.min(180,r+10)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تكبير",children:e.jsx(Ms,{size:15})}),e.jsx("button",{type:"button",onClick:()=>Nt(y==="table"?78:100),className:"p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer",title:"إعادة ضبط الملاءمة",children:e.jsx(Ia,{size:13})})]})]}),e.jsxs("div",{ref:Te,className:"flex-1 overflow-auto p-4 md:p-6",children:[e.jsx("style",{children:`
                  @font-face {
                    font-family: 'ManaraDocs';
                    src: url('/ManaraDocs_Amatti.ttf') format('truetype');
                    font-weight: 400 900;
                    font-style: normal;
                    font-display: swap;
                  }
                  @font-face {
                    font-family: 'ManaraDocsAmatti';
                    src: url('/ManaraDocs_Amatti.ttf') format('truetype');
                    font-weight: 400 900;
                    font-style: normal;
                    font-display: swap;
                  }
                `}),e.jsx("div",{className:"min-w-fit w-full flex justify-center pb-4",children:e.jsxs("div",{"data-testid":"inventory-preview-paper-sheet","data-gutter-side":ye>0?ie==="back"?"left":"right":"none",className:"relative overflow-hidden transition-all duration-200 shadow-2xl rounded-sm flex flex-col shrink-0",style:{zoom:vt/100,width:Zr.w,height:y==="table"?"auto":Zr.h,minHeight:Zr.h,padding:L.marginMm[Ce],paddingRight:ye>0&&ie==="front"?`calc(${L.marginMm[Ce]} + ${ye}mm)`:L.marginMm[Ce],paddingLeft:ye>0&&ie==="back"?`calc(${L.marginMm[Ce]} + ${ye}mm)`:L.marginMm[Ce],backgroundColor:"#ffffff",color:"#000000",boxShadow:"0 20px 40px -15px rgba(0,0,0,0.3)",border:tt?"2px solid #000000":"1px solid #d4d4d8",filter:de==="grayscale"?"grayscale(100%)":"none",fontFamily:Gr,lineHeight:Jr,fontSize:h(y==="table"?8.5:L.baseFontPt)},children:[ye>0&&e.jsx("div",{"data-testid":"binding-gutter-guide",className:`absolute inset-y-0 border-dashed border-rose-500/75 bg-rose-500/[0.06] pointer-events-none flex flex-col justify-around items-center z-20 ${ie==="back"?"left-0 border-r-2":"right-0 border-l-2"}`,style:{width:`${ye}mm`},children:[0,1,2].map(r=>e.jsx("div",{className:"w-2.5 h-2.5 rounded-full border border-rose-500/70 bg-white/90"},r))}),Sa&&e.jsx("div",{"data-testid":"preview-watermark",className:"pointer-events-none fixed inset-0 flex items-center justify-center z-10 overflow-hidden",style:{position:"absolute"},children:e.jsx("div",{className:"font-black uppercase tracking-widest text-center select-none whitespace-nowrap",style:{transform:"rotate(-35deg)",fontSize:y==="table"||n!=="A5"?"36pt":"24pt",color:"rgba(15, 23, 42, 0.08)"},children:Sa})}),y==="table"?e.jsxs("div",{className:"relative z-[1] flex-1 flex flex-col justify-between text-right text-black",dir:"rtl",style:{fontFamily:Gr,lineHeight:Jr},children:[e.jsxs("div",{children:[le&&e.jsxs("div",{className:`${_e==="minimal"?"border-b border-gray-400 pb-2 mb-3":_e==="modern"?"border-b-4 border-double border-emerald-800 pb-3 mb-4":"border-b-2 border-black pb-3 mb-4"} ${_e==="compact"?"flex flex-wrap items-center justify-between gap-3":"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4"}`,children:[e.jsx("div",{className:"text-right",children:ft&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"font-bold text-xs",children:Wr}),e.jsx("div",{className:"font-bold text-xs",children:kr}),e.jsx("div",{className:"font-bold text-[10px] text-gray-700",children:s})]})}),e.jsxs("div",{className:"text-center flex flex-col items-center",children:[gt&&e.jsx("img",{src:Ca,alt:"شعار",className:"h-9 w-auto object-contain mb-1"}),rt&&e.jsx("div",{className:"font-black text-sm whitespace-nowrap",children:Mt}),ht&&e.jsx("div",{className:"font-bold text-xs",children:jt}),e.jsx("h2",{className:"text-base font-black mt-1 underline",children:"سجل بطاقات الجرد العام للوسائل والتجهيزات"})]}),e.jsxs("div",{className:"text-left font-bold text-xs",children:[yt&&e.jsxs("div",{children:["السنة الدراسية: ",Fr]}),e.jsxs("div",{children:["العدد الإجمالي: ",p.length]})]})]}),e.jsxs("table",{className:`w-full border-collapse ${tt?"border-2 border-black":"border border-black"} text-center`,style:{fontSize:h(8.5)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${A?"bg-gray-100":"bg-white"} font-bold border-b ${tt?"border-b-2 border-black":"border-black"}`,children:[e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-8`,children:"#"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-24`,children:"رقم الجرد"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} text-right`,children:"تعيين الشيء ومواصفاته"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-20`,children:"الجرد التأسيسي"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-20`,children:"المراجعة العشرية"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-12`,children:"الكمية"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-28`,children:"الممون / المصدر"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-16`,children:"الحالة"}),e.jsx("th",{className:`border border-black ${C?"p-0.5":"p-1.5"} w-24`,children:"ملاحظات"})]})}),e.jsx("tbody",{children:p.slice(0,15).map((r,v)=>e.jsxs("tr",{className:`border-b border-black ${C?"h-4":"h-6"} ${ze&&A&&v%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"} font-bold`,children:v+1}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"} font-mono font-bold`,children:r.serialNumber}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"} text-right font-bold`,children:r.name}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"}`,children:r.foundationalInventory||"---"}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"}`,children:r.decennialReview||"---"}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"} font-bold`,children:r.totalQuantity}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"}`,children:r.supplier||"---"}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"}`,children:r.status||"جيدة"}),e.jsx("td",{className:`border border-black ${C?"p-0.5":"p-1"}`,children:r.notes||"---"})]},r.id||v))})]}),p.length>15&&e.jsxs("div",{className:"text-center text-[8px] text-gray-500 mt-2 italic",children:["(يتم طباعة كافة التجهيزات الـ ",p.length," موزعة على صفحات السجل تلقائياً)"]})]}),$r.length>0&&e.jsx("div",{className:"mt-5 pt-2 flex items-start justify-around gap-3 text-center",children:$r.map((r,v)=>e.jsxs("div",{className:"min-w-[85px] flex flex-col items-center",children:[e.jsx("div",{className:"text-[8.5pt] font-black underline mb-2",children:r.title}),Kt?e.jsx("div",{className:"w-16 h-11 rounded-full border border-dashed border-gray-400 flex items-center justify-center text-[6pt] text-gray-400",children:"ختم رسمي"}):e.jsx("div",{className:"h-9"})]},v))}),(qe||ne.trim())&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-3 flex flex-wrap items-center justify-between gap-2 text-[7pt] text-gray-600 tabular-nums shrink-0",children:[e.jsxs("span",{children:[kr," · ",Fr]}),ne.trim()&&e.jsx("span",{className:"font-bold text-gray-800",children:ne}),qe&&e.jsxs("span",{children:["سجل بطاقات الجرد العام · صفحة 1 من ",Qt.pagesCount," · ",Aa]})]})]}):(()=>{const r=de==="bw",v=n==="A4_DUAL",R=A?r?"bg-[#f3f4f6]":"bg-[#eef1ec]":"bg-white",Ge=A?r?"bg-white":"bg-[#f4f6f2]":"bg-white",Sr=A?r?"bg-[#f3f4f6] text-black":"bg-[#2b3d22] text-white":"bg-white text-black",ds=Qe==="double"?"3px double #000000":Qe==="high_contrast"||tt?"2.5px solid #000000":Qe==="minimal"?"1px solid #000000":`${n==="A5"||v?"1.5px":"2px"} solid #000000`,u=tt?"border-[1.5px] border-black":"border border-black",za=C?Math.max(14,Math.round(L.financeRowHeightPx[Ze]*.8)):L.financeRowHeightPx[Ze],Kr=L.versoRows[U],ps=T=>xt==="full"?[`DZ-EDU-DIDACTIC:${T.serialNumber}`,`NOM:${T.name}`,`ETAB:${$a}`,`QTE:${T.totalQuantity}`,T.location?`LOC:${T.location}`:"",T.price?`PU:${T.price}`:""].filter(Boolean).join(" | "):`DZ-EDU-DIDACTIC:${T.serialNumber}:${T.name}`,Xr=(T,x)=>{var Ta,Pa;const Ye=je||!((Ta=T.name)!=null&&Ta.trim())&&!((Pa=T.serialNumber)!=null&&Pa.trim()),xs=x?"p-2":"p-3.5 sm:p-4",Er=x?"min-h-[26px]":n==="A4"?"min-h-[54px]":"min-h-[40px]";return e.jsx("div",{className:`${xs} relative z-[1] flex-1 min-h-0 flex flex-col text-black bg-transparent`,dir:"rtl",style:{border:ds,fontFamily:Gr,lineHeight:Jr},children:ve==="front"?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[(rt||ht||gt||yt)&&e.jsxs("div",{className:"border-b border-black pb-0.5 mb-1 flex items-center justify-between gap-2 font-bold shrink-0",style:{fontSize:h(x?5.2:6)},children:[e.jsxs("div",{className:"flex items-center gap-1.5 min-w-0",children:[gt&&e.jsx("img",{src:Ca,alt:"شعار",className:"h-5 w-auto object-contain shrink-0"}),e.jsxs("div",{className:"truncate",children:[rt&&e.jsx("span",{className:"font-black me-1.5",children:Mt}),ht&&e.jsxs("span",{className:"text-gray-700",children:["· ",jt]})]})]}),yt&&e.jsx("span",{className:"font-mono shrink-0",children:Fr})]}),le&&e.jsxs("div",{className:`${_e==="minimal"?"border-b border-gray-400":_e==="modern"?`border-b-4 border-double ${r?"border-black":"border-[#2b3d22]"}`:`border-b-2 ${r?"border-black":"border-[#2b3d22]"}`} pb-0.5 mb-1 ${_e==="compact"?"flex items-center justify-between":"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center"} gap-2 font-bold shrink-0`,style:{fontSize:h(x?5.5:6.5)},children:[e.jsx("div",{className:"text-right truncate",children:ft?kr:Wr}),e.jsx("div",{className:`text-center font-black ${r?"text-black":"text-[#2b3d22]"} whitespace-nowrap`,children:s}),e.jsx("div",{className:"text-left truncate",children:"2.6.2"})]}),e.jsxs("div",{className:`${u} ${Ge} px-2.5 ${x?"py-0.5 mb-1":"py-1 mb-1.5"} flex items-center justify-between shrink-0`,children:[e.jsx("div",{className:"font-black",style:{fontSize:h(x?8:n==="A4"?11:9.5)},children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"font-extrabold tracking-wide text-gray-800",style:{fontSize:h(x?6.5:n==="A4"?8.5:7.5)},dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:`${u} px-2.5 ${x?"py-1 mb-1":n==="A4"?"py-2 mb-1.5":"py-1.5 mb-1.5"} font-bold bg-white shrink-0 flex items-center justify-between gap-2.5`,style:{fontSize:h(x?5.8:n==="A4"?7.8:6.8)},children:[e.jsxs("div",{className:`flex-1 flex flex-col ${x?"gap-1":"gap-1.5"}`,children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:Ye?"":T.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:Ye?"":T.decennialReview||""})]})]}),Ke&&!Ye&&e.jsxs("div",{className:"pr-2.5 flex flex-col items-center justify-center shrink-0 text-center",style:{borderRight:"1.5px solid #000000"},children:[e.jsx(xa,{value:ps(T),size:L.qrSizePx,level:"M"}),e.jsx("span",{className:"font-mono font-extrabold mt-0.5",style:{fontSize:h(4.8)},children:"QR"})]})]}),e.jsxs("table",{className:`w-full border-collapse ${u} text-center table-fixed mb-1.5 shrink-0`,style:{fontSize:h(x?5.8:n==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight ${Ue?"w-[22%]":"w-[30%]"}`,style:{fontSize:h(x?5.6:n==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"الفهرس"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Fichier"})]}),e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight ${Ue?"w-[24%]":"w-[35%]"}`,style:{fontSize:h(x?5.6:n==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"الفرع"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Section"})]}),e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight ${Ue?"w-[26%]":"w-[35%]"}`,style:{fontSize:h(x?5.6:n==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"رقم الجرد"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),Ue&&e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight w-[28%]`,style:{fontSize:h(x?5.6:n==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"ختم المؤسسة"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Cachet de l'établissement"})]})]})}),e.jsx("tbody",{children:e.jsxs("tr",{children:[e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:`${Er} flex items-center justify-center font-black`,style:{fontSize:h(x?6:n==="A5"?7:8)},children:Ye?e.jsx("span",{className:"text-gray-400",children:"............"}):_.fichier.trim()||T.fichier||Or(T.name)||"وسائل تعليمية / Matériel didactique"})}),e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:`${Er} flex items-center justify-center font-black`,style:{fontSize:h(x?6:n==="A5"?7:8)},children:Ye?e.jsx("span",{className:"text-gray-400",children:"............"}):_.section.trim()||T.section||"مخبر العلوم / Labo Sciences"})}),e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:`${Er} flex items-center justify-center font-black font-mono tabular-nums`,style:{fontSize:h(x?7:n==="A5"?8:9.5)},children:Ye?e.jsx("span",{className:"text-gray-400",children:"............"}):T.serialNumber})}),Ue&&e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:Er})})]})})]}),e.jsxs("div",{className:`${u} mb-1 bg-white flex-[0.9] min-h-0 flex flex-col`,children:[e.jsxs("div",{className:`${R} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6:n==="A5"?6.8:7.8)},children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:n==="A5"?6:6.8)},children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:`${x?"p-1.5 min-h-[26px]":n==="A4"?"p-2.5 min-h-[72px]":"p-2 min-h-[46px]"} flex-1 flex flex-col justify-center`,children:Ye?e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!x&&e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]}):e.jsx("div",{className:"font-black uppercase tracking-wide",style:{fontSize:h(x?8:n==="A5"?9.5:11)},children:T.name})})]}),e.jsxs("div",{className:`${u} mb-1 bg-white flex-[1.2] min-h-0 flex flex-col`,children:[e.jsxs("div",{className:`${R} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6:n==="A5"?6.8:7.8)},children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:n==="A5"?6:6.8)},children:"Spécifications techniques"})]}),e.jsx("div",{className:`${x?"p-1.5 min-h-[30px]":n==="A4"?"p-2.5 min-h-[92px]":"p-2 min-h-[56px]"} flex-1 flex flex-col justify-center`,children:!Ye&&(_.characteristics.trim()||T.characteristics||T.notes)?e.jsx("div",{className:"font-semibold leading-snug",style:{fontSize:h(x?6.5:n==="A5"?7.4:8.4)},children:_.characteristics.trim()||T.characteristics||T.notes}):e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!x&&e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),n==="A4"&&e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]})})]}),e.jsxs("div",{className:`grid grid-cols-12 ${u} bg-white flex-[0.9] min-h-0`,children:[e.jsxs("div",{className:"col-span-4 border-l border-black flex flex-col min-h-0",children:[e.jsxs("div",{className:`${R} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`,style:{fontSize:h(x?5.8:n==="A5"?6.4:7.4)},children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:n==="A5"?5.8:6.6)},dir:"ltr",children:"Date d'entrée"})]}),e.jsx("div",{className:`flex-1 flex items-center justify-center p-1.5 font-mono font-bold ${x?"min-h-[26px]":n==="A4"?"min-h-[68px]":"min-h-[46px]"}`,style:{fontSize:h(x?6.5:n==="A5"?7.4:8.4)},children:!Ye&&(_.entryDate.trim()||T.entryDate||T.foundationalInventory)?_.entryDate.trim()||T.entryDate||T.foundationalInventory:e.jsx("div",{className:`w-full border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})})]}),e.jsxs("div",{className:"col-span-8 flex flex-col min-h-0",children:[e.jsxs("div",{className:`${R} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`,style:{fontSize:h(x?5.8:n==="A5"?6.4:7.4)},children:[e.jsx("div",{children:"اللواحق"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:n==="A5"?5.8:6.6)},dir:"ltr",children:"Accessoires Éventuels"})]}),e.jsx("div",{className:`p-1.5 flex-1 flex flex-col justify-center ${x?"min-h-[26px]":n==="A4"?"min-h-[68px]":"min-h-[46px]"}`,children:!Ye&&(_.accessories.trim()||T.accessories)?e.jsx("div",{className:"font-semibold leading-snug",style:{fontSize:h(x?6.5:n==="A5"?7.4:8.4)},children:_.accessories.trim()||T.accessories}):e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!x&&e.jsx("div",{className:`border-b ${be==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]})})]})]})]}),e.jsx("div",{className:"shrink-0",children:e.jsxs("table",{className:`w-full border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:n==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[15%]`,children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[9%]`,children:[e.jsx("div",{children:"الكمية"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[15%]`,children:[e.jsx("div",{children:"سعر الوحدة"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Prix Unitaire (P.U.)"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:[e.jsx("div",{children:"المبلغ"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[23%]`,children:[e.jsx("div",{children:"الممون"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[22%]`,children:[e.jsx("div",{children:"التخصيص"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!Ye&&e.jsxs("tr",{style:{height:`${za}px`},className:"border-b border-black font-bold tabular-nums leading-tight bg-white",children:[e.jsx("td",{className:`${u} px-1 py-0.5 align-middle`,children:_.entryDate.trim()||T.entryDate||T.foundationalInventory||"—"}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle font-black`,children:T.totalQuantity}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle`,dir:"ltr",children:(()=>{const He=String(T.price||"").trim(),we=He?He.includes("دج")?He.replace(/دج/g,"").trim():He:"";return we?`${we} دج`:"—"})()}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle font-black`,dir:"ltr",children:(()=>{const He=String(T.price||"").trim(),we=He?He.includes("دج")?He.replace(/دج/g,"").trim():He:"",ea=we?Number(we.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(ea)&&ea>0&&T.totalQuantity>0?`${Math.round(ea*T.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle truncate`,children:T.supplier||"—"}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle truncate`,children:_.affectation.trim()||T.affectation||T.location||"مخبر الوسائل التعليمية"})]}),[...Array(Ye?5:4)].map((He,we)=>e.jsxs("tr",{style:{height:`${za}px`},className:`border-b border-black ${ze&&A&&(Ye?we%2===1:we%2===0)?"bg-[#f8faf8]":"bg-white"}`,children:[e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "})]},we))]})]})})]}):e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:`${u} ${Ge} px-2.5 py-0.5 flex items-center justify-between shrink-0`,children:[e.jsxs("div",{className:"font-black",style:{fontSize:h(x?8:n==="A4"?11:9.5)},children:["بطاقة جرد الوسائل التعليمية",!Ye&&e.jsxs("span",{className:"font-mono ms-1.5",style:{fontSize:h(x?7:8)},children:["(",T.serialNumber,")"]})]}),e.jsx("div",{className:"font-extrabold tracking-wide text-gray-800",style:{fontSize:h(x?6.5:n==="A4"?8.5:7.5)},dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:"flex-[1.15] min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Sr} ${u} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6.2:n==="A5"?7:8)},children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{style:{fontSize:h(x?5.6:n==="A5"?6.4:7.4)},dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:n==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${R} font-extrabold border-b border-black h-5`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[22%]`,children:["التاريخ",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Date"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[50%]`,children:["اسم الموظف المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Nom de l'agent responsable"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[28%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]})]})}),e.jsx("tbody",{children:[...Array(Kr.priseEnCharge)].map((He,we)=>e.jsxs("tr",{className:`border-b border-black ${ze&&A&&we%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u})]},we))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Sr} ${u} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6.2:n==="A5"?7:8)},children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{style:{fontSize:h(x?5.6:n==="A5"?6.4:7.4)},dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:n==="A5"?6.4:7.4)},children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[15%]`,children:["تاريخ القرار",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[8%]`,children:["الكمية",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:`${u} p-0.5 w-[32%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[18%]`,children:["رقم الجرد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[27%]`,children:["التعيين الجديد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["المقتصد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["العون المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(Kr.affectation)].map((He,we)=>e.jsxs("tr",{className:`border-b border-black ${ze&&A&&we%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u})]},we))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Sr} ${u} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6.2:n==="A5"?7:8)},children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{style:{fontSize:h(x?5.6:n==="A5"?6.4:7.4)},dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:n==="A5"?6.4:7.4)},children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[15%]`,children:["تاريخ القرار",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[8%]`,children:["الكمية",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:`${u} p-0.5 w-[32%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[18%]`,children:["رقم الجرد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[27%]`,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Observation (Affectation)"})]})]}),e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["المقتصد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["العون المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:n==="A5"?5.6:6.4)},dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(Kr.reforme)].map((He,we)=>e.jsxs("tr",{className:`border-b border-black ${ze&&A&&we%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u})]},we))})]})]})]}),Tr&&$r.length>0&&e.jsx("div",{className:"grid gap-1.5 border border-black px-1.5 py-1 shrink-0 text-center font-extrabold",style:{gridTemplateColumns:`repeat(${Math.max(1,$r.length)}, minmax(0, 1fr))`,fontSize:h(x?5:6)},children:$r.map((He,we)=>e.jsxs("div",{children:[e.jsx("div",{className:"underline",children:He.title}),e.jsx("div",{className:`${x?"h-4":"h-[22px]"} flex items-center justify-center`,children:Kt&&e.jsx("span",{className:"inline-flex items-center justify-center min-w-[36px] h-[18px] rounded-full border border-dashed border-gray-400 px-1.5 text-[4.5pt] text-gray-500",children:"الختم"})})]},we))})]})})},Ma=v?je?Z>1?it:null:y==="all"&&p[Re+1]||(Z>1?it:null):null;return e.jsxs("div",{className:"relative z-[1] flex-1 min-h-0 flex flex-col justify-between",children:[v?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col justify-between gap-1",children:[Xr(it,!0),bt?e.jsx("div",{className:"border-t border-dashed border-gray-500 text-center text-[6.8pt] font-bold text-gray-600 pt-0.5 shrink-0",children:"✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂"}):e.jsx("div",{className:"h-1.5 shrink-0"}),Ma?Xr(Ma,!0):e.jsx("div",{className:"flex-1 min-h-0 border border-dashed border-gray-400 flex items-center justify-center text-xs font-bold text-gray-400",children:"بطاقة فارغة (نهاية القائمة)"})]}):Xr(it,!1),(qe||ne.trim())&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-1 flex flex-wrap items-center justify-between gap-2 text-gray-600 tabular-nums shrink-0",style:{fontSize:h(v?5:6)},children:[e.jsxs("span",{children:[kr," · ",Fr]}),ne.trim()&&e.jsx("span",{className:"font-bold text-gray-800",children:ne}),qe&&e.jsxs("span",{children:[ve==="front"?"الوجه الأمامي":"الوجه الخلفي"," · صفحة ",ve==="front"?1:2," من ",Qt.pagesCount," · ",Aa]})]})]})})()]})})]})]})]}),e.jsxs("div",{className:"px-5 py-3 bg-surface-container-low border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0",children:[e.jsxs("div",{className:"text-xs font-bold text-on-surface/70 flex items-center gap-2",children:[e.jsx("span",{className:"p-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",children:e.jsx(pa,{size:14})}),e.jsxs("span",{children:["النموذج جاهز للطباعة بالتنسيق المعتمد (",y==="table"?`${L.paperLabel} • ${L.dimensionsMm} • السجل كجدول`:`${L.paperLabel} • ${fe==="both"?"الوجهان معاً":fe==="front"?"وجه أمامي":"وجه خلفي"} • ${je?`استمارة فارغة (${Z})`:y==="all"?`جميع البطاقات (${p.length})`:"بطاقة مفردة"}`,")"]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:b,className:"px-4 py-2 bg-surface text-on-surface/70 hover:text-on-surface hover:bg-surface-container rounded-xl text-xs font-bold transition-all border border-outline/10 cursor-pointer whitespace-nowrap",children:"إغلاق"}),e.jsxs("button",{type:"button",onClick:Yr,disabled:Bt,className:"px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Xt,{size:14}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:Nr,disabled:Bt,className:"px-6 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap",children:Bt?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(xr,{size:15}),e.jsx("span",{children:y==="table"?"طباعة السجل الآن":"طباعة البطاقات الآن"})]})})]})]})]})})})}function un(){var Tt;const{t:a,i18n:b}=ms(),{schoolName:p,directorate:S,commune:P,academicYear:z,schoolLogo:Y,jobTitle:me}=Oa(),[pe,X]=o.useState(()=>(Y||"").trim()||ta);o.useEffect(()=>{X((Y||"").trim()||ta)},[Y]);const{settings:d,openPrintSettingsModal:G,openPrintPreview:ce}=Ha(),{notify:E}=hs(),[J,re]=o.useState([]),[xe,ue]=o.useState(!0),[K,ae]=o.useState(""),[V,M]=o.useState("all"),[m,c]=o.useState("all"),[w,l]=o.useState(!1),[B,he]=o.useState(!1),[f,Q]=o.useState({serialNumber:"",name:"",type:"other",foundationalInventory:"",decennialReview:"",totalQuantity:1,price:"",supplier:"",location:"مخبر الوسائل التعليمية",status:"functional",notes:""}),[H,oe]=o.useState(null),[st,y]=o.useState(!1),[ee,n]=o.useState("filled"),[Me,fe]=o.useState(0),[O,ve]=o.useState("A5"),[k,Ee]=o.useState("both"),[F,ie]=o.useState("all"),[q,De]=o.useState(!0),[_,Ne]=o.useState(!0),[Re,Oe]=o.useState(!0),[Te,vt]=o.useState("color"),Nt="bilingual_didactic",[We,_t]=o.useState("dotted"),[se,kt]=o.useState({fichier:"",section:"",affectation:""}),[Je,$t]=o.useState(1),[lt,ct]=o.useState(!1),[Z,Fe]=o.useState("all"),[de,Be]=o.useState(""),[$e,Pe]=o.useState(new Set),[le,St]=o.useState("compact"),[Ke,dt]=o.useState("compact"),[Ue,Ut]=o.useState("interleaved"),[Xe,er]=o.useState("short"),[be,qt]=o.useState(!1),[Ze,Vt]=o.useState("normal"),[pt,Ct]=o.useState("standard"),[xt,It]=o.useState(!0),[qe,Rt]=o.useState("classic"),[Se,Yt]=o.useState("standard"),[Ce,Ft]=o.useState("scope_paper"),[bt,Lt]=o.useState(!1),[Qe,mt]=o.useState(!1),[U,Wt]=o.useState("serialNumber"),[ge,Et]=o.useState("asc"),ye=us(),{data:At,loading:nt}=gs("equipment");o.useEffect(()=>{const t=()=>{};return window.addEventListener("afterprint",t),()=>window.removeEventListener("afterprint",t)},[]),o.useEffect(()=>{const t=s=>{s.key==="Escape"&&l(!1)};return window.addEventListener("keydown",t),()=>{window.removeEventListener("keydown",t)}},[]),o.useEffect(()=>{At&&(re(t=>t.length===At.length&&t.length===0?t:At.filter(i=>i.type!=="glassware").map(i=>({id:i.id,serialNumber:i.serialNumber||"",name:i.smartNameAr||i.name||"",foundationalInventory:i.registrationDate||i.foundationalInventory||"",decennialReview:i.decennialReview||"",totalQuantity:i.totalQuantity||1,supplier:i.source||i.supplier||"",price:i.price||"",location:i.location||"",exitDate:i.exitDate||"",status:i.status==="functional"?"جيدة":i.status==="maintenance"?"تحتاج صيانة":i.status==="broken"?"عاطلة":i.status||"جيدة",notes:i.notes||""}))),ue(nt))},[At,nt]);const et=async(t,s,i)=>{try{let g=i,I=s;s==="status"&&(i==="جيدة"?g="functional":i==="تحتاج صيانة"||i==="في الإصلاح"?g="maintenance":(i==="عاطلة"||i==="مفقودة")&&(g="broken")),await aa(t,{[I]:g}),re(j=>j.map(D=>D.id===t?{...D,[s]:i}:D))}catch(g){console.error("Failed to update equipment card:",g)}},Ae=t=>{U===t?Et(s=>s==="asc"?"desc":"asc"):(Wt(t),Et(t==="totalQuantity"||t==="foundationalInventory"||t==="decennialReview"||t==="price"||t==="exitDate"?"desc":"asc"))},Zt=at.useMemo(()=>[...J].sort((t,s)=>{if(!ge)return 0;if(U==="index"||U==="serialNumber"){const j=oa(t.serialNumber),D=oa(s.serialNumber);return j!==D?ge==="asc"?j-D:D-j:ge==="asc"?(t.serialNumber||"").localeCompare(s.serialNumber||"",void 0,{numeric:!0}):(s.serialNumber||"").localeCompare(t.serialNumber||"",void 0,{numeric:!0})}if(U==="totalQuantity"){const j=Number(t.totalQuantity)||0,D=Number(s.totalQuantity)||0;return ge==="desc"?D-j:j-D}if(U==="foundationalInventory"||U==="decennialReview"||U==="exitDate"){const j=Ea(t[U]),D=Ea(s[U]);return j<0&&D<0?0:j<0?1:D<0?-1:ge==="desc"?D-j:j-D}if(U==="price"){const j=Da(t.price),D=Da(s.price);return j<0&&D<0?0:j<0?1:D<0?-1:ge==="desc"?D-j:j-D}if(U==="name"){const j=Ba(t.name),D=Ba(s.name),Ie=j.localeCompare(D,"ar",{numeric:!0,sensitivity:"base"});return ge==="asc"?Ie:-Ie}const i=String(t[U]||"").trim(),g=String(s[U]||"").trim();if(!i&&!g)return 0;if(!i)return 1;if(!g)return-1;const I=i.localeCompare(g,"ar",{numeric:!0,sensitivity:"base"});return ge==="asc"?I:-I}),[J,ge,U]),zt=at.useMemo(()=>Qa(J,"supplier"),[J]),br=at.useMemo(()=>Qa(J,"location"),[J]),ze=at.useMemo(()=>{const t=K.trim().toLowerCase();return Zt.filter(s=>V!=="all"&&(s.supplier||"").trim()!==V||m!=="all"&&(s.location||"").trim()!==m?!1:t?s.name.toLowerCase().includes(t)||s.serialNumber.toLowerCase().includes(t)||s.supplier&&s.supplier.toLowerCase().includes(t)||s.location&&s.location.toLowerCase().includes(t)||s.notes&&s.notes.toLowerCase().includes(t):!0)},[Zt,K,V,m]),Dt=at.useCallback(t=>Ds(t),[]),C=at.useMemo(()=>Bs(J),[J]),te=at.useMemo(()=>{let t=ze;return Z==="functional"||Z==="maintenance"||Z==="broken"?t=t.filter(s=>Qs(s.status)===Z):Z==="incomplete"&&(t=t.filter(Dt)),t},[ze,Z,Dt]),tt=!!(K.trim()||Z!=="all"||V!=="all"||m!=="all"),mr=()=>{ae(""),Fe("all"),M("all"),c("all")},A=at.useMemo(()=>{if($e.size===0)return te;const t=te.filter(s=>$e.has(s.id));return t.length>0?t:te},[te,$e]),ut=at.useMemo(()=>Wa({itemCount:A.length,paperFormat:O,printSides:k,printScope:F,copies:Je,isBlank:ee==="blank"}),[A.length,O,k,F,Je,ee]),Ve=t=>{Pe(s=>{const i=new Set(s);return i.has(t)?i.delete(t):i.add(t),i})},ur=()=>{const t=te.map(i=>i.id),s=t.length>0&&t.every(i=>$e.has(i));Pe(s?new Set:new Set(t))},ot=t=>{if(t==="clear"){Pe(new Set);return}const s=te.filter(i=>t==="functional"?i.status==="جيدة"||i.status==="functional":t==="attention"?i.status!=="جيدة"&&i.status!=="functional":Dt(i));Pe(new Set(s.map(i=>i.id)))},W=at.useMemo(()=>Ar(O,ee==="blank"?"single":F),[O,F,ee]),_e=t=>{t==="official_a5"?(n("filled"),ve("A5"),Ee("both"),vt("color"),dt("compact"),Oe(!0),De(!0),Ct("standard"),Rt("classic"),Yt("standard"),$t(1)):t==="eco_dual"?(n("filled"),ve("A4_DUAL"),Ee("both"),vt("grayscale"),dt("compact"),Ut("front_then_back"),It(!0),Ct("narrow"),Yt("compact")):t==="front_audit"?(n("filled"),ve("A4"),Ee("front"),vt("color"),De(!0),er("full"),qt(!0),Ct("standard"),Rt("double")):t==="blank_batch"&&(n("blank"),ie("single"),ve("A5"),Ee("both"),_t("dotted"),dt("compact"),$t(10))},hr=async()=>{const t=z||"2026/2027",s=$e.size>0?A:te.filter(i=>{var g;return!((g=i.decennialReview)!=null&&g.trim())});if(s.length!==0){Lt(!0);try{await Promise.all(s.map(g=>aa(g.id,{decennialReview:t})));const i=new Set(s.map(g=>g.id));re(g=>g.map(I=>i.has(I.id)?{...I,decennialReview:t}:I)),E(`تم إسناد المراجعة العشرية (${t}) لـ ${s.length} بطاقة جرد`,"success")}catch(i){console.error("Bulk decennial review update failed:",i),E("تعذر تحديث المراجعة العشرية جماعياً","error")}finally{Lt(!1)}}},rt=async t=>{if($e.size===0)return;const s=t==="functional"?"جيدة":t==="maintenance"?"تحتاج صيانة":"عاطلة",i=A;if(i.length!==0){Lt(!0);try{await Promise.all(i.map(I=>aa(I.id,{status:t})));const g=new Set(i.map(I=>I.id));re(I=>I.map(j=>g.has(j.id)?{...j,status:s}:j)),E(`تم تحديث حالة ${i.length} بطاقة إلى «${s}»`,"success")}catch(g){console.error("Bulk status update failed:",g),E("تعذر تحديث حالة البطاقات المحددة","error")}finally{Lt(!1)}}},fr=()=>{const t=J.map(i=>oa(i.serialNumber)).filter(i=>i>0&&i<99999999),s=t.length>0?Math.max(...t)+1:J.length+1;Q({serialNumber:String(s).padStart(3,"0"),name:"",type:"other",foundationalInventory:new Date().getFullYear().toString(),decennialReview:z||"2026/2027",totalQuantity:1,price:"",supplier:"",location:"مخبر الوسائل التعليمية",status:"functional",notes:""}),l(!0)},ht=async t=>{if(t.preventDefault(),!f.name.trim()||!f.serialNumber.trim()){E("يرجى إدخال رقم الجرد العام وتعيين الشيء","warning");return}he(!0);try{const s=Math.max(0,Number(f.totalQuantity)||1),i=await ys({serialNumber:f.serialNumber.trim(),name:f.name.trim(),type:f.type,status:f.status,totalQuantity:s,availableQuantity:f.status==="functional"?s:0,brokenQuantity:f.status==="broken"?s:0,registrationDate:f.foundationalInventory.trim(),foundationalInventory:f.foundationalInventory.trim(),decennialReview:f.decennialReview.trim(),price:f.price.trim(),source:f.supplier.trim(),supplier:f.supplier.trim(),location:f.location.trim(),notes:f.notes.trim()}),g=f.status==="functional"?"جيدة":f.status==="maintenance"?"تحتاج صيانة":"عاطلة";re(I=>[{id:i.id,serialNumber:i.serialNumber||f.serialNumber.trim(),name:i.smartNameAr||i.name||f.name.trim(),foundationalInventory:i.registrationDate||i.foundationalInventory||f.foundationalInventory.trim(),decennialReview:i.decennialReview||f.decennialReview.trim(),totalQuantity:i.totalQuantity??s,supplier:i.source||i.supplier||f.supplier.trim(),price:i.price||f.price.trim(),location:i.location||f.location.trim(),exitDate:i.exitDate||"",status:g,notes:i.notes||f.notes.trim()},...I.filter(j=>j.id!==i.id)]),l(!1),E(`تمت إضافة بطاقة الجرد «${f.name.trim()}» بنجاح`,"success")}catch(s){console.error("Quick add inventory card failed:",s),E("تعذر حفظ بطاقة الجرد الجديدة","error")}finally{he(!1)}},gr=t=>{const s=A.findIndex(i=>i.id===t.id);fe(s>=0?s:0),Be(t.id),oe(t),ie("single"),n("filled"),y(!0)},ft=()=>{oe(null),ie("all"),n("filled"),fe(0),y(!0)},yr=()=>{oe(null),ie("single"),n("blank"),fe(0),y(!0)},gt=()=>{oe(null),ie("single"),n(te.length>0?"filled":"blank"),fe(0),y(!0)},jr=()=>{oe(null),ie("table"),n("filled"),fe(0),y(!0)},yt=()=>{ce({title:"سجل بطاقات الجرد العام للوسائل والتجهيزات التعليمية",subtitle:`${S} • ${Ht(p,P)} • السنة الدراسية: ${z||"2026/2027"}`,type:"table",headers:["#","رقم الجرد العام","تعيين الشيء / التجهيز","الجرد التأسيسي","المراجعة العشرية","الكمية","المصدر / الممون","الموقع والمقر","الحالة الوظيفية","ملاحظات"],rows:te.map((t,s)=>[s+1,t.serialNumber,t.name,t.foundationalInventory||"—",t.decennialReview||"—",t.totalQuantity,t.supplier||"—",t.location||"مخبر الوسائل",t.status,t.notes||"—"]),suggestedOrientation:"landscape"})},wr=()=>{try{const t=A.map((g,I)=>({الرقم:I+1,"رقم الجرد العام":g.serialNumber,"تعيين الشيء":g.name,"الجرد التأسيسي":g.foundationalInventory||"—","المراجعة العشرية":g.decennialReview||"—",الكمية:g.totalQuantity,"سعر الوحدة":g.price||"—","المصدر / الممون":g.supplier||"—","مكان الحفظ والموقع":g.location||"—","الحالة الوظيفية":g.status,ملاحظات:g.notes||"—"})),s=pr.json_to_sheet(t);s["!cols"]=[{wch:8},{wch:16},{wch:32},{wch:16},{wch:16},{wch:10},{wch:14},{wch:26},{wch:22},{wch:16},{wch:28}];const i=pr.book_new();pr.book_append_sheet(i,s,"سجل بطاقات الجرد"),qa(i,`سجل_بطاقات_الجرد_${p||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.xlsx`),E(`تم تصدير ${A.length} بطاقة إلى Excel بنجاح`,"success")}catch(t){console.error("Excel export error:",t),E("تعذر تصدير ملف Excel","error")}},Mt=()=>{try{const t=Hs(A),s=new Blob([t],{type:"text/csv;charset=utf-8;"}),i=URL.createObjectURL(s),g=document.createElement("a");g.href=i,g.download=`سجل_بطاقات_الجرد_${p||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.csv`,document.body.appendChild(g),g.click(),document.body.removeChild(g),setTimeout(()=>URL.revokeObjectURL(i),1500),E(`تم تصدير ${A.length} بطاقة بصيغة CSV`,"success")}catch(t){console.error("CSV export error:",t),E("تعذر تصدير ملف CSV","error")}},zr=()=>{try{const t=ee==="blank"?"single":F,s=t==="table";Xa({items:A,paperFormat:O,printSides:k,printScope:t,cardTemplate:Nt,directorate:S||d.institution.directorate,schoolName:p||d.institution.school,commune:P||d.institution.commune||"",academicYear:z||d.institution.academicYear||"2026/2027",includeOfficialHeader:Re,includeQrCode:q,includeSupervisorStamp:_,colorMode:Te,isEconomical:Te==="grayscale",copies:Je,lineStyle:We,financialTableHeight:Ke,duplexOrder:Ue,qrPayloadMode:Xe,includePageFooter:be,printFontScale:Ze,paperMargins:pt,showDualCutLine:xt,cardBorderStyle:qe,versoRowDensity:Se,orientation:d.layout.orientation,gutterMm:d.layout.gutterMm??0,fontFamily:d.layout.fontFamily||"Cairo",customScalePercent:d.layout.customScalePercent??100,lineHeight:d.layout.lineHeight||"normal",tableStriped:s?d.appearance.tableStriped??!1:!1,compactRows:d.appearance.compactRows??!1,highContrastBorders:d.appearance.highContrastBorders??!1,printBackgrounds:d.appearance.printBackgrounds??!0,watermark:d.appearance.watermark||"none",customWatermarkText:d.appearance.customWatermarkText||"",headerStyle:d.institution.headerStyle||"official",country:d.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية",ministry:d.institution.ministry||"وزارة التربية الوطنية",laboratory:d.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",logoUrl:d.institution.customLogoUrl||"",showRepublicHeader:s?d.institution.showRepublicHeader??!0:!1,showMinistry:s?d.institution.showMinistry??!0:!1,showInstitutionDetails:d.institution.showInstitutionDetails!==!1,showLogo:s?!!d.institution.showLogo:!1,showDate:s?d.institution.showDate??!0:!1,showPrintDateTime:d.appearance.showPrintDateTime??!0,customDisclaimer:"",showSignatures:d.signatures.showSignatures??!0,showEconomist:!0,economistTitle:"المقتصد / مسير المصالح الاقتصادية",showLabManager:d.signatures.showLabManager??!0,labManagerTitle:Ot(me,d.signatures.labManagerTitle),nazirTitle:d.signatures.nazirTitle||"الناظر (الختم والإمضاء)",showTeacher:d.signatures.showTeacher??!1,teacherTitle:d.signatures.teacherTitle||"الأستاذ المؤطر",showInspector:d.signatures.showInspector??!1,inspectorTitle:d.signatures.inspectorTitle||"مفتش المادة",showPrincipal:d.signatures.showPrincipal??!0,principalTitle:d.signatures.principalTitle||"مدير المؤسسة",reserveStampSpace:d.signatures.reserveStampSpace??!1,includeCardSignatures:!1},`بطاقات_الجرد_${p||"المؤسسة"}_${O}.html`),E("تم تنزيل ملف بطاقات الجرد الجاهز للطباعة (HTML)","success")}catch(t){console.error("HTML export error:",t),E("تعذر تنزيل بطاقات الجرد بصيغة HTML","error")}},jt=(t=F,s)=>{if(ie(t),s)oe(s);else if(t==="single"&&de){const D=A.find(Ie=>Ie.id===de);D&&oe(D)}else t==="single"&&A[Me]?oe(A[Me]):oe(null);const i=D=>({...D,fichier:se.fichier.trim()||void 0,section:se.section.trim()||void 0,affectation:se.affectation.trim()||void 0});let g=[];if(ee==="blank")g=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...se.fichier.trim()?{fichier:se.fichier.trim()}:{},...se.section.trim()?{section:se.section.trim()}:{},...se.affectation.trim()?{affectation:se.affectation.trim()}:{}}];else if(t==="table"||t==="all")g=A.map(i);else{const D=de?A.find(ke=>ke.id===de):null,Ie=s||D||(A[Me]?A[Me]:H||A[0]);g=Ie?[i(Ie)]:[]}const I=ee==="blank"?"single":t,j=I==="table";return{items:g,paperFormat:O,printSides:k,printScope:I,cardTemplate:Nt,directorate:S||d.institution.directorate,schoolName:p||d.institution.school,commune:P||d.institution.commune||"",academicYear:z||d.institution.academicYear||"2026/2027",includeOfficialHeader:Re,includeQrCode:q,includeSupervisorStamp:_,colorMode:Te,isEconomical:Te==="grayscale",copies:Je,lineStyle:We,financialTableHeight:Ke,duplexOrder:Ue,qrPayloadMode:Xe,includePageFooter:be,printFontScale:Ze,paperMargins:pt,showDualCutLine:xt,cardBorderStyle:qe,versoRowDensity:Se,orientation:d.layout.orientation,gutterMm:d.layout.gutterMm??0,fontFamily:d.layout.fontFamily||"Cairo",customScalePercent:d.layout.customScalePercent??100,lineHeight:d.layout.lineHeight||"normal",tableStriped:j?d.appearance.tableStriped??!1:!1,compactRows:d.appearance.compactRows??!1,highContrastBorders:d.appearance.highContrastBorders??!1,printBackgrounds:d.appearance.printBackgrounds??!0,watermark:d.appearance.watermark||"none",customWatermarkText:d.appearance.customWatermarkText||"",headerStyle:d.institution.headerStyle||"official",country:d.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية",ministry:d.institution.ministry||"وزارة التربية الوطنية",laboratory:d.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",logoUrl:d.institution.customLogoUrl||"",showRepublicHeader:j?d.institution.showRepublicHeader??!0:!1,showMinistry:j?d.institution.showMinistry??!0:!1,showInstitutionDetails:d.institution.showInstitutionDetails!==!1,showLogo:j?!!d.institution.showLogo:!1,showDate:j?d.institution.showDate??!0:!1,showPrintDateTime:d.appearance.showPrintDateTime??!0,customDisclaimer:"",showSignatures:d.signatures.showSignatures??!0,showEconomist:!0,economistTitle:"المقتصد / مسير المصالح الاقتصادية",showLabManager:d.signatures.showLabManager??!0,labManagerTitle:Ot(me,d.signatures.labManagerTitle),nazirTitle:d.signatures.nazirTitle||"الناظر (الختم والإمضاء)",showTeacher:d.signatures.showTeacher??!1,teacherTitle:d.signatures.teacherTitle||"الأستاذ المؤطر",showInspector:d.signatures.showInspector??!1,inspectorTitle:d.signatures.inspectorTitle||"مفتش المادة",showPrincipal:d.signatures.showPrincipal??!0,principalTitle:d.signatures.principalTitle||"مدير المؤسسة",reserveStampSpace:d.signatures.reserveStampSpace??!1,includeCardSignatures:!1}},Gt=async(t=F,s)=>{const i=jt(t,s);mt(!0);try{await Ja(i)}catch(g){console.warn("Iframe print error, falling back to window.print():",g),setTimeout(()=>{window.print()},100)}finally{mt(!1)}},wt=async(t=F,s)=>{const i=jt(t,s);mt(!0);try{await Ka({...i,standaloneToolbar:!0,autoPrint:!0})}catch(g){console.warn("Standalone tab print error:",g),E("تعذر فتح التبويب المستقل للطباعة","error")}finally{mt(!1)}},vr=ze[Me]||ze[0]||H;fs({pageId:"inventory-cards",title:"سجل بطاقات الجرد",subtitle:`${A.length} بطاقة جاهزة • ${O}`,onPrintPreview:ft,printPreviewLabel:"معاينة البطاقات (النافذة المخصصة)",onDirectPrint:()=>Gt(F),directPrintLabel:"طباعة مباشرة بالإعدادات المحددة",extraPrintItems:[{id:"cards-new-tab",label:"فتح في تبويب مستقل للطباعة",icon:"print",tone:"emerald",onClick:()=>wt(F)},{id:"cards-official-262",label:"بطاقة الجرد الرسمية (نموذج 2.6.2)",icon:"cards",tone:"primary",onClick:gt},{id:"cards-blank-form",label:"استمارة بطاقة جرد فارغة للملء اليدوي",icon:"template",tone:"amber",onClick:yr},{id:"cards-unified-table",label:"معاينة السجل العام (A4 أفقي)",icon:"preview",onClick:yt},{id:"cards-table-modal",label:"معاينة جدول السجل داخل نافذة البطاقات",icon:"list",onClick:jr},{id:"cards-qr-center",label:"مركز طباعة ملصقات QR",icon:"sparkle",onClick:()=>ye(ra.QR_PRINT_CENTER)}],onExportExcel:wr,exportExcelLabel:`تصدير Excel (${A.length} بطاقة)`,extraExportItems:[{id:"cards-csv",label:"تصدير CSV (UTF-8)",icon:"download",onClick:Mt},{id:"cards-html",label:`تنزيل بطاقات الطباعة HTML (${O})`,icon:"word",tone:"amber",onClick:zr}]});const Le=({field:t})=>U!==t?e.jsx(Fs,{size:14,className:"opacity-30 group-hover:opacity-100 transition-opacity"}):ge==="asc"?e.jsx(Ls,{size:14}):e.jsx(Es,{size:14});if(xe)return e.jsx("div",{className:"flex items-center justify-center min-h-[400px]",children:e.jsx("div",{className:"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"})});const Mr=F==="single"?H?[H]:vr?[vr]:[]:ze;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"hidden print:block font-sans rtl",dir:"rtl",children:[e.jsx("style",{children:`
            @media print {
              @page {
                ${O==="A5"?"size: A5 portrait; margin: 4mm;":F==="table"?"size: A4 landscape; margin: 8mm;":"size: A4 portrait; margin: 6mm;"}
              }
              ${F==="table"&&(d.layout.gutterMm??0)>0?`
              @page :left {
                margin-right: ${8+(d.layout.gutterMm??0)}mm;
                margin-left: 8mm;
              }
              @page :right {
                margin-left: ${8+(d.layout.gutterMm??0)}mm;
                margin-right: 8mm;
              }
              `:""}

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

              .pcard-front-wrap {
                padding-right: ${d.layout.gutterMm??0}mm;
                padding-left: 0;
              }
              .pcard-back-wrap {
                padding-left: ${d.layout.gutterMm??0}mm;
                padding-right: 0;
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
          `}),F==="table"?e.jsxs("div",{className:"w-full text-black",children:[e.jsx("div",{className:"border-b-2 border-black pb-3 mb-4",children:e.jsxs("div",{className:"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 text-xs font-bold leading-tight",children:[e.jsxs("div",{className:"text-right",children:[S,e.jsx("br",{}),Ht(p,P),e.jsx("br",{}),"مخبر العلوم الفيزيائية و العلوم الطبيعية"]}),e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-sm font-black whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("div",{className:"text-xs font-bold",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"text-base font-black mt-1 underline decoration-double",children:"سجل بطاقات الجرد العام للوسائل التعليمية"})]}),e.jsxs("div",{className:"text-left text-xs font-bold",children:["السنة الدراسية: ",z||"2026/2027",e.jsx("br",{}),"تاريخ الطباعة: ",new Date().toLocaleDateString("ar-DZ"),e.jsx("br",{}),"عدد التجهيزات: ",ze.length]})]})}),e.jsxs("table",{className:"w-full border-collapse border-2 border-black text-[9pt]",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-gray-100 font-bold border-b-2 border-black",children:[e.jsx("th",{className:"border border-black p-1 text-center w-8",children:"رقم"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"رقم الجرد"}),e.jsx("th",{className:"border border-black p-1 text-right",children:"تعيين الجهاز / المادة"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"الجرد التأسيسي"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"المراجعة العشرية"}),e.jsx("th",{className:"border border-black p-1 text-center w-12",children:"الكمية"}),e.jsx("th",{className:"border border-black p-1 text-center w-28",children:"الممون / المصدر"}),e.jsx("th",{className:"border border-black p-1 text-center w-20",children:"الحالة"}),e.jsx("th",{className:"border border-black p-1 text-right w-40",children:"ملاحظات"})]})}),e.jsx("tbody",{children:ze.map((t,s)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:s+1}),e.jsx("td",{className:"border border-black p-1 text-center font-black",children:t.serialNumber}),e.jsx("td",{className:"border border-black p-1 text-right font-bold",children:t.name}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.decennialReview||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-semibold",children:t.status}),e.jsx("td",{className:"border border-black p-1 text-right text-[8pt]",children:t.notes||"—"})]},t.id))})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-6 text-center text-xs font-bold mt-8 pt-4 border-t-2 border-black",children:[e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:Ot(me,d.signatures.labManagerTitle)}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"مدير المؤسسة :"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]})]})]}):e.jsx("div",{children:Mr.map(t=>{var D,Ie;const s=ee==="blank"||!((D=t.name)!=null&&D.trim())&&!((Ie=t.serialNumber)!=null&&Ie.trim()),i=se.fichier.trim()||(s?"":Or(t.name)),g=se.section.trim()||(s?"":"مخبر العلوم / Labo Sciences"),I=se.affectation.trim()||t.location||"",j=We==="solid"?"border-solid":"border-dotted";return e.jsxs(at.Fragment,{children:[(k==="both"||k==="front")&&e.jsx("div",{className:`${O==="A5"?"pcard-a5":"pcard-a4"} pcard-front-wrap`,children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[Re&&e.jsxs("div",{className:"border-b-2 border-[#2b3d22] pb-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.8pt] font-bold",children:[e.jsx("div",{className:"text-right truncate",children:Ht(p,P)}),e.jsx("div",{className:"text-center font-black text-[#2b3d22] whitespace-nowrap",children:d.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"}),e.jsx("div",{className:"text-left truncate",children:"2.6.2"})]}),e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsx("div",{className:"text-[9.5pt] font-black",children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"border border-black px-2.5 py-2 text-[7.5pt] font-bold bg-white flex items-center justify-between gap-2.5",children:[e.jsxs("div",{className:"flex-1 space-y-1.5",children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${j} border-gray-600 text-center font-mono font-black`,children:s?"":t.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${j} border-gray-600 text-center font-mono font-black`,children:s?"":t.decennialReview||""})]})]}),q&&!s&&e.jsxs("div",{className:"pr-2 flex flex-col items-center justify-center shrink-0",style:{borderRight:"1.5px solid #000000"},children:[e.jsx(xa,{value:`DZ-EDU-DIDACTIC:${t.serialNumber}:${t.name}`,size:28}),e.jsx("span",{className:"text-[4.8pt] font-mono font-extrabold",children:"QR"})]})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[22%]",children:["الفهرس",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Fichier"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[24%]",children:["الفرع",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Section"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[26%]",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[28%]",children:["ختم المؤسسة",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Cachet de l'établissement"})]})]})}),e.jsx("tbody",{children:e.jsxs("tr",{children:[e.jsx("td",{className:"border border-black p-1 text-[7pt] font-black h-[38px] align-middle",children:i||"............"}),e.jsx("td",{className:"border border-black p-1 text-[7pt] font-black h-[38px] align-middle",children:g||"............"}),e.jsx("td",{className:"border border-black p-1 text-[9pt] font-black font-mono h-[38px] align-middle",children:s?"............":t.serialNumber}),e.jsx("td",{className:"border border-black p-1 h-[38px] align-middle text-center",children:e.jsx("span",{className:"text-[6pt] text-gray-500",children:"الختم الرسمي / Cachet"})})]})})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center font-black text-[9.5pt]",children:s?e.jsx("div",{className:`w-full border-b ${j} border-gray-600 h-4`}):t.name})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"Spécifications techniques"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center text-[7.5pt] font-semibold",children:s?e.jsx("div",{className:`w-full border-b ${j} border-gray-600 h-4`}):t.notes||""})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["تاريخ الدخول",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:"border border-black p-1 w-[9%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["سعر الوحدة",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"P.U."})]}),e.jsxs("th",{className:"border border-black p-1 w-[16%]",children:["المبلغ",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:"border border-black p-1 w-[23%]",children:["الممون",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:["التخصيص",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!s&&e.jsxs("tr",{className:"border-b border-black font-bold tabular-nums h-6",children:[e.jsx("td",{className:"border border-black p-1",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 font-black",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1",dir:"ltr",children:(()=>{const ke=String(t.price||"").trim(),ne=ke?ke.includes("دج")?ke.replace(/دج/g,"").trim():ke:"";return ne?`${ne} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1 font-black",dir:"ltr",children:(()=>{const ke=String(t.price||"").trim(),ne=ke?ke.includes("دج")?ke.replace(/دج/g,"").trim():ke:"",Jt=ne?Number(ne.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(Jt)&&Jt>0&&t.totalQuantity>0?`${Math.round(Jt*t.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1",children:I||"مخبر الوسائل التعليمية"})]}),[...Array(s?5:4)].map((ke,ne)=>e.jsxs("tr",{className:"border-b border-black h-6",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ne))]})]})]})}),(k==="both"||k==="back")&&e.jsx("div",{className:`${O==="A5"?"pcard-a5":"pcard-a4"} pcard-back-wrap`,children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsxs("div",{className:"text-[9.5pt] font-black",children:["بطاقة جرد الوسائل التعليمية ",!s&&`(${t.serialNumber})`]}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-1 w-[22%]",children:"التاريخ / Date"}),e.jsx("th",{className:"border border-black p-1 w-[50%]",children:"اسم الموظف المسؤول / Nom de l'agent responsable"}),e.jsx("th",{className:"border border-black p-1 w-[28%]",children:"الإمضاء / Signature"})]})}),e.jsx("tbody",{children:[...Array(O==="A4"?8:6)].map((ke,ne)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ne))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["التعيين الجديد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(O==="A4"?6:5)].map((ke,ne)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ne))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Observation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(O==="A4"?6:5)].map((ke,ne)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},ne))})]})]})]})})]},t.id)})})]}),e.jsxs("div",{className:"max-w-7xl mx-auto p-4 md:p-8 bg-surface shadow-2xl rounded-[40px] my-8 font-sans transition-all duration-500 no-print",dir:b.language==="ar"?"rtl":"ltr",children:[e.jsxs("header",{className:"border-b-4 border-double border-primary/20 pb-6 mb-8",children:[e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 text-sm font-bold text-on-surface/85",children:[e.jsxs("div",{className:"space-y-1 text-center md:text-start leading-relaxed",children:[e.jsx("p",{className:"font-black text-on-surface",children:S!=null&&S.trim().startsWith("مديرية")?S.trim():`${a("inventory_cards.directorate_label","مديرية التربية لولاية:")} ${S||""}`.trim()}),e.jsx("p",{className:"font-bold text-on-surface/80",children:Ht(p,P)}),e.jsx("p",{className:"text-xs font-bold text-secondary",children:"مخبر العلوم الفيزيائية و العلوم الطبيعية"})]}),e.jsxs("div",{className:"flex flex-col items-center justify-center text-center order-first md:order-none",children:[e.jsx("p",{className:"text-lg sm:text-xl font-black text-primary tracking-tight whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-sm sm:text-base font-bold text-on-surface/90 mt-0.5",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"mt-3 flex items-center justify-center",children:e.jsx("img",{src:pe,alt:"شعار المؤسسة",referrerPolicy:"no-referrer",onError:()=>X(ta),className:"h-16 w-16 object-contain"})})]}),e.jsxs("div",{className:"space-y-1 text-center md:text-end leading-relaxed",children:[e.jsxs("p",{className:"text-on-surface/80",children:[a("inventory_cards.academic_year","السنة الدراسية:")," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:z||"2026/2027"})]}),e.jsxs("p",{className:"text-xs text-secondary",children:["إجمالي التجهيزات المسجلة:"," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:J.length})]})]})]}),e.jsx("div",{className:"mt-6 pt-5 border-t border-primary/15 text-center",children:e.jsx("h2",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:a("inventory_cards.registry_title","سجل بطاقات الجرد - مخبر الوسائل التعليمية")})})]}),e.jsxs("div",{className:"space-y-3 mb-6 no-print",children:[e.jsx("div",{className:"flex flex-wrap items-center justify-between gap-3",children:e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsxs("button",{type:"button",onClick:fr,className:"group flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl font-black shadow-sm hover:bg-primary/90 transition-colors text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0",children:[e.jsx(Ra,{size:17,className:"group-hover:rotate-90 transition-transform duration-300"}),e.jsx("span",{children:"بطاقة جرد جديدة"})]}),e.jsxs("button",{type:"button",onClick:()=>ct(t=>!t),"aria-expanded":lt,className:N("flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",lt?"bg-amber-600 text-white border-amber-600":"bg-surface-container-low text-on-surface/85 border-outline/15 hover:bg-surface hover:text-primary"),title:"فتح وإغلاق لوحة خيارات وإعدادات البطاقات (الصيغة والوجهين)",children:[e.jsx(la,{size:15}),e.jsx("span",{children:"خيارات البطاقة والورق"}),e.jsxs("span",{className:N("text-[10px] font-mono opacity-75",lt?"text-white":"text-primary"),children:["(",O,")"]})]}),e.jsxs("button",{type:"button",onClick:()=>ye(ra.EQUIPMENT),className:"flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 hover:text-primary border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",title:"الانتقال إلى سجل الوسائل التعليمية الشامل لإدارة التجهيزات والصيانة",children:[e.jsx(Xt,{size:14}),e.jsx("span",{children:"سجل الوسائل التعليمية"})]})]})}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center",children:[e.jsxs("div",{className:"relative md:col-span-5 group",children:[e.jsx(Ts,{className:N("absolute top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors",b.language==="ar"?"right-3.5":"left-3.5"),size:16}),e.jsx("input",{type:"text",placeholder:a("inventory_cards.search_placeholder","بحث بالرقم، التعيين، الممون أو الموقع..."),className:N("w-full py-2.5 bg-surface-container-low border border-outline/15 focus:border-primary/40 focus:bg-surface rounded-xl font-bold text-xs transition-all outline-none",b.language==="ar"?"pr-10 pl-3":"pl-10 pr-3"),value:K,onChange:t=>ae(t.target.value)})]}),e.jsxs("div",{className:"md:col-span-3 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(Ps,{size:14,className:"text-primary shrink-0"}),e.jsxs("select",{"aria-label":"فرز السجل",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:`${U}_${ge}`,onChange:t=>{const s=t.target.value,[i,g]=s.split("_");Wt(i),Et(g)},children:[e.jsx("option",{value:"serialNumber_asc",children:"ترتيب: رقم الجرد (1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"ترتيب: رقم الجرد (99 ← 1)"}),e.jsx("option",{value:"name_asc",children:"ترتيب: التسمية (أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"ترتيب: التسمية (ي ← أ)"}),e.jsx("option",{value:"foundationalInventory_desc",children:"ترتيب: الجرد التأسيسي (الأحدث)"}),e.jsx("option",{value:"foundationalInventory_asc",children:"ترتيب: الجرد التأسيسي (الأقدم)"}),e.jsx("option",{value:"totalQuantity_desc",children:"ترتيب: الكمية (الأكبر)"}),e.jsx("option",{value:"totalQuantity_asc",children:"ترتيب: الكمية (الأصغر)"}),e.jsx("option",{value:"supplier_asc",children:"ترتيب: الممون"}),e.jsx("option",{value:"status_asc",children:"ترتيب: الحالة"})]})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(Va,{size:14,className:"text-primary/70 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الممون",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:V,onChange:t=>M(t.target.value),children:[e.jsx("option",{value:"all",children:"كل الممونين"}),zt.map(t=>e.jsx("option",{value:t,children:t},t))]})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center gap-1.5",children:[e.jsxs("div",{className:"flex-1 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(_s,{size:14,className:"text-primary/70 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الموقع",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:m,onChange:t=>c(t.target.value),children:[e.jsx("option",{value:"all",children:"كل المواقع"}),br.map(t=>e.jsx("option",{value:t,children:t},t))]})]}),tt&&e.jsx("button",{type:"button",onClick:mr,className:"px-2.5 py-2 rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 text-xs font-black cursor-pointer whitespace-nowrap shrink-0",title:"مسح جميع الفلاتر",children:"مسح"})]})]})]}),e.jsx(Dr,{children:lt&&e.jsx(Cr.div,{initial:{opacity:0,height:0,y:-10},animate:{opacity:1,height:"auto",y:0},exit:{opacity:0,height:0,y:-10},transition:{duration:.25},className:"overflow-hidden mb-8 no-print",children:e.jsxs("div",{className:"bg-gradient-to-br from-surface-container-low to-surface-container p-5 md:p-6 rounded-3xl border-2 border-amber-500/30 shadow-xl space-y-5",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25",children:e.jsx(la,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-base font-black text-primary",children:"لوحة خيارات وإعدادات الطباعة الذكية"}),e.jsxs("p",{className:"text-xs text-on-surface/65 font-medium mt-0.5 tabular-nums",children:[W.paperLabel," (",W.dimensionsMm,")"," · ",$e.size>0?`نطاق مخصص: ${A.length} تجهيز`:`${A.length} تجهيز جاهز`," · ",ut.pagesCount," صفحة (",ut.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>_e("official_a5"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A5 رسمي"}),e.jsx("button",{type:"button",onClick:()=>_e("eco_dual"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>_e("front_audit"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"مراجعة أمامية + QR شامل"}),e.jsx("button",{type:"button",onClick:()=>_e("blank_batch"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-amber-500/15 hover:text-amber-800 border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"10 استمارات فارغة"}),e.jsxs("button",{type:"button",onClick:G,className:"px-3 py-1.5 rounded-lg text-xs font-black bg-surface hover:bg-surface-container text-primary border border-primary/20 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"فتح إعدادات الطباعة العامة للمؤسسة والشعار",children:[e.jsx(Is,{size:14}),e.jsx("span",{children:"إعدادات المؤسسة"})]}),e.jsx("button",{type:"button",onClick:()=>ct(!1),className:"p-2 rounded-xl text-on-surface/50 hover:text-on-surface hover:bg-surface transition-colors cursor-pointer",title:"إخفاء لوحة خيارات الطباعة",children:e.jsx(ca,{size:18})})]})]}),e.jsx("div",{role:"tablist","aria-label":"تبويبات خيارات الطباعة",className:"grid grid-cols-2 sm:grid-cols-4 gap-2 bg-surface p-1.5 rounded-2xl border border-outline/15",children:[{id:"scope_paper",label:"1. النطاق ومقاس الورق",sub:`${W.dimensionsMm}`,icon:Qr},{id:"appearance",label:"2. المظهر والحبر والخطوط",sub:`${Te==="color"?"ملون":Te==="grayscale"?"رمادي":"أبيض/أسود"} · ${W.financeRowHeightPx[Ke]}px`,icon:Fa},{id:"auth",label:"3. التوثيق والختم والترقيم",sub:q?`QR ${W.qrSizePx}px`:"بدون QR",icon:La},{id:"fields",label:"4. تخصيص حقول البطاقة",sub:se.fichier||se.section||se.affectation?"مخصص":"تلقائي",icon:ia}].map(t=>{const s=t.icon,i=Ce===t.id;return e.jsx("button",{type:"button",role:"tab","aria-selected":i,onClick:()=>Ft(t.id),className:N("px-3 py-2.5 rounded-xl text-right transition-all flex items-center justify-between gap-2 cursor-pointer border",i?"bg-primary text-white border-primary shadow-sm":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:e.jsxs("div",{className:"flex items-center gap-2 min-w-0",children:[e.jsx(s,{size:15,className:"shrink-0"}),e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{className:"text-xs font-black truncate",children:t.label}),e.jsx("div",{className:N("text-[10px] font-mono truncate",i?"text-white/80":"text-on-surface/55"),children:t.sub})]})]})},t.id)})}),Ce==="scope_paper"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Qr,{size:14}),e.jsx("span",{children:"نطاق الطباعة وتصفية التجهيزات:"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60",children:[te.length," تجهيز"]})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"all",label:`البطاقات المعروضة (${te.length})`,icon:sa},{id:"single",label:"بطاقة تجهيز محددة",icon:Br},{id:"table",label:"جدول السجل العام (A4 أفقي)",icon:Hr}].map(t=>e.jsxs("button",{type:"button",onClick:()=>{ie(t.id),t.id==="table"&&(n("filled"),ve("A4")),t.id==="single"&&!de&&te[0]&&Be(te[0].id)},className:N("w-full p-2.5 rounded-xl text-right text-xs font-black border transition-all flex items-center justify-between cursor-pointer",F===t.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(t.icon,{size:14}),e.jsx("span",{children:t.label})]}),F===t.id&&e.jsx(pa,{size:14})]},t.id))}),F==="single"&&ee==="filled"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("label",{className:"text-[11px] font-bold text-on-surface/70 block",children:"اختر التجهيز من القائمة:"}),e.jsx("select",{value:de||((Tt=te[0])==null?void 0:Tt.id)||"",onChange:t=>{Be(t.target.value);const s=te.find(i=>i.id===t.target.value);s&&oe(s)},className:"w-full p-2 bg-surface-container-low rounded-xl border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer",children:te.map((t,s)=>e.jsxs("option",{value:t.id,children:[t.serialNumber," — ",t.name," (",t.totalQuantity,")"]},t.id||s))})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"تصفية التجهيزات حسب الحالة:"}),e.jsx("div",{className:"grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]",children:[{id:"all",label:`الكل (${J.length})`},{id:"functional",label:`جيدة (${C.good})`},{id:"maintenance",label:`صيانة (${C.maintenance})`},{id:"broken",label:`عاطلة (${C.broken})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Fe(t.id),className:N("py-1.5 px-2 rounded-lg font-bold border transition-all text-center cursor-pointer",Z===t.id?"bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/60"),children:t.label},t.id))})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[W.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"pb-1 border-b border-outline/10 flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Br,{size:14}),e.jsx("span",{children:"مقاس الورق والوجهين:"})]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:W.dimensionsMm})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"A5",label:"A5 قياسي (148×210 mm)",desc:"المقاس الرسمي المعتمد للبطاقة الفردية"},{id:"A4",label:"A4 كامل (210×297 mm)",desc:"صفحة كاملة بخط وجداول موسعة"},{id:"A4_DUAL",label:"A4 مزدوج (بطاقتان/ورقة)",desc:"بطاقتان A5 في الورقة مع خط قص"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>ve(t.id),className:N("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",O===t.id?"bg-primary/10 border-primary text-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),O===t.id&&e.jsx(pa,{size:14})]}),e.jsx("p",{className:"text-[10px] text-on-surface/50 font-medium mt-0.5",children:t.desc})]},t.id))}),e.jsxs("div",{className:"grid grid-cols-2 gap-2 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"أوجه الطباعة:"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"both",label:"الوجهان"},{id:"front",label:"الأمامي"},{id:"back",label:"الخلفي"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Ee(t.id),className:N("py-1.5 px-1 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",k===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"عدد النسخ:"}),e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>$t(t=>Math.max(1,t-1)),className:"w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"-"}),e.jsx("span",{className:"flex-1 text-center font-mono font-black text-xs",children:Je}),e.jsx("button",{type:"button",onClick:()=>$t(t=>Math.min(99,t+1)),className:"w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"+"})]})]})]})]}):e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Hr,{size:14}),e.jsxs("span",{children:["تخطيط جدول السجل العام (",W.dimensionsMm,"):"]})]}),e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1.5 text-[11px]",children:[e.jsx("div",{className:"font-black text-primary",children:"مقاس A4 أفقي (Landscape)"}),e.jsx("p",{className:"text-on-surface/70 leading-relaxed",children:"يطبع الأعمدة التسعة الظاهرة في سجل الصفحة وفق الترتيب والبحث الحالي."}),e.jsxs("div",{className:"pt-1 font-bold text-on-surface/80",children:["عدد السطور الجاهزة: ",e.jsx("span",{className:"font-mono text-primary",children:te.length})," سطر"]})]})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/75",children:["هوامش الورقة (نسبة لـ ",W.paperLabel,"):"]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:W.marginMm[pt]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"narrow",label:"ضيق"},{id:"standard",label:"قياسي"},{id:"wide",label:"واسع"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>Ct(t.id),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",pt===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:[t.label," (",W.marginMm[t.id],")"]},t.id))})]}),W.supportsCutLine&&e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-primary/5 border border-primary/20 text-xs font-bold text-primary cursor-pointer",children:[e.jsx("span",{children:"إظهار خط القص الفاصل بين البطاقتين (A5)"}),e.jsx("input",{type:"checkbox",checked:xt,onChange:t=>It(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]}),Ce==="appearance"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Fa,{size:14}),e.jsx("span",{children:"نمط التعبئة والألوان:"})]}),W.supportsCardOptions&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>n("filled"),className:N("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",ee==="filled"?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"معبأة من السجل"}),e.jsx("button",{type:"button",onClick:()=>n("blank"),className:N("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",ee==="blank"?"bg-amber-600 text-white border-amber-600":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"استمارة فارغة"})]}),W.supportsCardOptions&&ee==="blank"&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>_t("dotted"),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",We==="dotted"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>_t("solid"),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",We==="solid"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر متصلة (___)"})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"color",label:"ملون رسمي",badge:"عالي الجودة"},{id:"grayscale",label:"تدرج رمادي (اقتصادي)",badge:"Eco"},{id:"bw",label:"أبيض وأسود للنسخ",badge:"نسخ سريع"}].map(t=>e.jsx("button",{type:"button",onClick:()=>vt(t.id),className:N("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",Te===t.id?"bg-amber-500/15 border-amber-600 text-amber-900 dark:text-amber-200 shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),e.jsx("span",{className:"text-[9px] px-1.5 py-0.5 rounded bg-surface border border-outline/10 font-bold",children:t.badge})]})},t.id))})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary block",children:["الأحجام والخطوط المتناسبة مع (",W.paperLabel,"):"]}),W.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("div",{className:"flex items-center justify-between text-[11px] font-bold",children:e.jsx("span",{children:"نمط الإطار الخارجي للبطاقة:"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"classic",label:"كلاسيكي"},{id:"double",label:"مزدوج رسمي"},{id:"minimal",label:"خفيف 1px"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Rt(t.id),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",qe===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"مقياس خط البطاقة:"}),e.jsxs("span",{className:"font-mono text-primary",children:[(W.baseFontPt*(Ze==="compact"?.93:Ze==="large"?1.08:1)).toFixed(1),"pt"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Vt(t.id),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",Ze===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"ارتفاع صفوف القيد المالي (5 صفوف):"}),e.jsxs("span",{className:"font-mono text-primary",children:[W.financeRowHeightPx[Ke],"px"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>dt(t.id),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",Ke===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:[t.label," (",W.financeRowHeightPx[t.id],"px)"]},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"كثافة أسطر الظهر الخلفي (Verso):"}),e.jsxs("span",{className:"font-mono text-primary",children:[W.versoRows[Se].priseEnCharge,"+",W.versoRows[Se].affectation,"+",W.versoRows[Se].reforme," سطر"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"مكثف"},{id:"standard",label:"قياسي"},{id:"spacious",label:"مريح"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Yt(t.id),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",Se===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]})]}):e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 text-xs text-on-surface/75 leading-relaxed",children:["في وضع ",e.jsx("b",{children:"جدول السجل العام"})," يتم ضبط عرض الأعمدة وارتفاع الصفوف تلقائياً على صفحة A4 أفقية مع إمكانية تغيير نمط الألوان والهوامش."]})]})]}),Ce==="auth"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(La,{size:14}),e.jsx("span",{children:"عناصر التوثيق والرمز المربع:"})]}),W.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"الترويسة الرسمية للمؤسسة"}),e.jsx("input",{type:"checkbox",checked:Re,onChange:t=>Oe(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(Ya,{size:14,className:"text-primary"}),e.jsxs("span",{children:["رمز QR (يسار الترويسة العلوية) · ",W.qrSizePx,"px"]})]}),e.jsx("input",{type:"checkbox",checked:q,onChange:t=>De(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),q&&e.jsxs("div",{className:"flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/75",children:"تفاصيل بيانات QR:"}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>er("short"),className:N("px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",Xe==="short"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"مختصر"}),e.jsx("button",{type:"button",onClick:()=>er("full"),className:N("px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",Xe==="full"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"شامل"})]})]})]}):e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary transition-colors cursor-pointer",children:[e.jsx("span",{children:"تضمين خانة الناظر (الختم والإمضاء)"}),e.jsx("input",{type:"checkbox",checked:_,onChange:t=>Ne(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"الترقيم وترتيب الوجهين:"}),W.supportsDuplexOrdering&&k==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface-container-low space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/75 block",children:"ترتيب الوجهين (للطباعة اليدوية أو الآلية):"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Ut("interleaved"),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",Ue==="interleaved"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>Ut("front_then_back"),className:N("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",Ue==="front_then_back"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"يدوي (أمام ← خلف)"})]})]}),e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:be,onChange:t=>qt(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]}),Ce==="fields"&&e.jsxs("div",{role:"tabpanel",className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black text-primary",children:"تعبئة افتراضية لشريط الترقيم والتخصيص (اختياري):"}),e.jsx("button",{type:"button",onClick:()=>kt({fichier:"",section:"",affectation:""}),className:"text-xs font-bold text-on-surface/60 hover:text-error cursor-pointer",children:"إعادة ضبط الحقول"})]}),F==="table"?e.jsx("p",{className:"text-xs text-on-surface/65",children:"هذه الحقول مخصصة لنماذج بطاقات الوسائل التعليمية الفردية والمزدوجة (A5 / A4 / A4 مزدوج)."}):e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier (اختياري)",value:se.fichier,onChange:t=>kt(s=>({...s,fichier:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section (اختياري)",value:se.section,onChange:t=>kt(s=>({...s,section:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation (اختياري)",value:se.affectation,onChange:t=>kt(s=>({...s,affectation:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"})]})]}),e.jsxs("div",{className:"pt-4 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>{fe(0),y(!0)},className:"px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0",children:[e.jsx(na,{size:14}),e.jsx("span",{children:"معاينة وتنسيق نموذج الطباعة"})]}),e.jsxs("button",{type:"button",onClick:()=>Gt(F),disabled:Qe,className:"px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",children:[Qe?e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}):e.jsx(xr,{size:14}),e.jsx("span",{children:"طباعة فورية بالإعدادات الحالية"})]}),e.jsxs("button",{type:"button",onClick:()=>wt(F),disabled:Qe,className:"px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",children:[e.jsx(Xt,{size:14}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:()=>_e("official_a5"),className:"px-3 py-2 rounded-xl bg-surface hover:bg-surface-container text-on-surface/75 border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"إعادة ضبط الافتراضي"})]}),e.jsxs("div",{className:"text-xs font-bold text-on-surface/60 tabular-nums",children:[ee==="blank"?"استمارة فارغة":`${A.length} تجهيز`," · ",ut.pagesCount," صفحة (",ut.sheetsNeeded," ورقة) · ",F==="table"?"جدول A4 أفقي":`بطاقة الوسائل (${O})`]})]})]})})}),e.jsx("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6 no-print",children:[{id:"all",label:a("inventory_cards.stat_total","إجمالي بطاقات الجرد"),sub:e.jsxs(e.Fragment,{children:["اكتمال البيانات: ",e.jsxs("span",{dir:"ltr",className:"font-mono",children:[C.completionRate,"%"]})]}),value:C.total,tone:"text-primary",icon:sa},{id:"functional",label:a("inventory_cards.stat_good","في حالة جيدة"),sub:"تجهيزات صالحة للاستعمال",value:C.good,tone:"text-emerald-600 dark:text-emerald-400",icon:da},{id:"maintenance",label:a("inventory_cards.stat_maintenance","تحتاج صيانة"),sub:"تتطلب فحصاً أو تصليحاً",value:C.maintenance,tone:"text-amber-600 dark:text-amber-400",icon:da},{id:"broken",label:a("inventory_cards.stat_broken","عاطلة / مفقودة"),sub:`${C.incomplete} بطاقة ناقصة البيانات`,value:C.broken,tone:"text-rose-600 dark:text-rose-400",icon:Rs}].map(t=>{const s=Z===t.id;return e.jsxs("button",{type:"button",onClick:()=>Fe(t.id),className:N("text-right p-4 rounded-2xl border transition-all cursor-pointer",s?"bg-primary/[0.06] border-primary shadow-sm":"bg-surface-container-low border-outline/15 hover:border-primary/35"),children:[e.jsxs("div",{className:"flex justify-between items-center mb-1.5",children:[e.jsx("span",{className:"text-xs font-black text-on-surface/70",children:t.label}),e.jsx(t.icon,{size:17,className:N("shrink-0",t.tone)})]}),e.jsx("div",{className:N("text-2xl font-black tabular-nums",t.tone),children:t.value}),e.jsx("div",{className:"text-[11px] font-bold text-on-surface/55 mt-1 tabular-nums",children:t.sub})]},t.id)})}),e.jsxs("div",{className:"mb-4 space-y-3 no-print",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 p-3 bg-surface-container-low rounded-2xl border border-outline/10",children:[e.jsx("div",{className:"flex flex-wrap items-center gap-1 bg-surface p-1 rounded-xl border border-outline/10",children:[{id:"all",label:`الكل (${C.total})`},{id:"functional",label:`جيدة (${C.good})`},{id:"maintenance",label:`صيانة (${C.maintenance})`},{id:"broken",label:`عاطلة (${C.broken})`},{id:"incomplete",label:`بيانات ناقصة (${C.incomplete})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Fe(t.id),className:N("px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums",Z===t.id?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"),children:t.label},t.id))}),e.jsxs("div",{className:"flex flex-wrap items-center gap-3 text-xs text-on-surface/75 font-bold tabular-nums",children:[e.jsxs("span",{children:["الوحدات: ",e.jsx("strong",{className:"text-primary font-mono",children:C.totalUnits})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["القيمة: ",e.jsx("strong",{className:"text-primary font-mono",children:C.totalValue>0?`${Math.round(C.totalValue).toLocaleString("ar-DZ")} دج`:"—"})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["الطباعة: ",e.jsxs("strong",{className:"text-primary font-mono",children:[ut.pagesCount," ص / ",ut.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-outline/10 shrink-0",children:[e.jsx("button",{type:"button",onClick:()=>St("compact"),className:N("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",le==="compact"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"جدول مضغوط"}),e.jsx("button",{type:"button",onClick:()=>St("comfortable"),className:N("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",le==="comfortable"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"مريح"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface rounded-2xl border border-outline/10 text-xs",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"font-black text-primary tabular-nums",children:$e.size>0?`تم تحديد ${$e.size} تجهيز`:"تحديد ذكي للطباعة السريعة:"}),e.jsx("button",{type:"button",onClick:()=>ot("functional"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-primary/10 text-on-surface/80 hover:text-primary font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"الصالحة فقط"}),e.jsx("button",{type:"button",onClick:()=>ot("attention"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-amber-500/15 text-on-surface/80 hover:text-amber-800 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"تحتاج صيانة / عاطلة"}),e.jsxs("button",{type:"button",onClick:()=>ot("incomplete"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-rose-500/10 text-on-surface/80 hover:text-rose-700 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:["ناقصة البيانات (",C.incomplete,")"]}),$e.size>0&&e.jsx("button",{type:"button",onClick:()=>ot("clear"),className:"px-2.5 py-1 rounded-lg text-on-surface/60 hover:text-error font-bold cursor-pointer whitespace-nowrap shrink-0",children:"إلغاء التحديد"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[C.incomplete>0&&e.jsx("button",{type:"button",onClick:hr,disabled:bt,className:"px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-primary/20 font-black transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"إسناد سنة المراجعة العشرية الحالية للتجهيزات المحددة أو التي ينقصها تاريخ المراجعة",children:bt?"جاري التحديث...":`إسناد المراجعة العشرية (${z||"2026/2027"})`}),$e.size>0&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-0.5 rounded-lg border border-outline/15",children:[e.jsx("span",{className:"px-2 text-[11px] font-bold text-on-surface/60",children:"تعيين الحالة:"}),e.jsx("button",{type:"button",disabled:bt,onClick:()=>rt("functional"),className:"px-2 py-1 rounded-md text-[11px] font-black text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15 cursor-pointer disabled:opacity-50",children:"جيدة"}),e.jsx("button",{type:"button",disabled:bt,onClick:()=>rt("maintenance"),className:"px-2 py-1 rounded-md text-[11px] font-black text-amber-700 dark:text-amber-400 hover:bg-amber-500/15 cursor-pointer disabled:opacity-50",children:"صيانة"}),e.jsx("button",{type:"button",disabled:bt,onClick:()=>rt("broken"),className:"px-2 py-1 rounded-md text-[11px] font-black text-rose-700 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer disabled:opacity-50",children:"عاطلة"})]}),e.jsxs("button",{type:"button",onClick:ft,className:"px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0",children:[e.jsx(na,{size:13}),e.jsxs("span",{children:["معاينة المحدد (",A.length,")"]})]}),e.jsxs("button",{type:"button",onClick:()=>Gt("all"),disabled:Qe,className:"px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50",children:[e.jsx(xr,{size:13}),e.jsxs("span",{children:["طباعة المحدد (",A.length,")"]})]})]})]})]})]}),e.jsx("div",{className:N("overflow-auto rounded-2xl border border-primary/15 shadow-sm bg-surface",le==="compact"?"max-h-[440px]":"max-h-[600px]"),children:e.jsxs("table",{className:"w-full border-collapse",children:[e.jsx("thead",{className:"sticky top-0 z-10 shadow-xs",children:e.jsxs("tr",{className:"bg-primary text-white",children:[e.jsx("th",{className:N("text-center border-l border-white/10 w-[40px]",le==="compact"?"py-2 px-1.5":"p-3"),children:e.jsx("input",{type:"checkbox",checked:te.length>0&&te.every(t=>$e.has(t.id)),onChange:ur,className:"rounded border-white/40 text-amber-500 focus:ring-0 h-3.5 w-3.5 cursor-pointer",title:"تحديد / إلغاء تحديد جميع العناصر الظاهرة"})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[44px] cursor-pointer group transition-colors",le==="compact"?"py-2 px-1.5":"p-3",U==="index"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("index"),title:"الترتيب حسب الرقم التسلسلي",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_index","رقم"),e.jsx(Le,{field:"index"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-[115px] transition-colors",le==="compact"?"py-2 px-2":"p-3",U==="serialNumber"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("serialNumber"),title:"انقر للترتيب حسب رقم الجرد (1 ← 99 / 99 ← 1)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_serial","رقم الجرد"),e.jsx(Le,{field:"serialNumber"})]})}),e.jsx("th",{className:N("font-black text-xs uppercase tracking-wider border-l border-white/10 w-[23%] text-center cursor-pointer group transition-colors",le==="compact"?"py-2 px-2":"p-3",U==="name"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("name"),title:"انقر للترتيب أبجدياً حسب تعيين الشيء (أ ← ي / ي ← أ)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_name","تعيين الشيء"),e.jsx(Le,{field:"name"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",le==="compact"?"py-2 px-2":"p-3",U==="foundationalInventory"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("foundationalInventory"),title:"انقر للترتيب حسب تاريخ الجرد التأسيسي (الأحدث أولاً / الأقدم)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_foundational","الجرد التأسيسي"),e.jsx(Le,{field:"foundationalInventory"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",le==="compact"?"py-2 px-2":"p-3",U==="decennialReview"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("decennialReview"),title:"انقر للترتيب حسب المراجعة العشرية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_decennial","المراجعة العشرية"),e.jsx(Le,{field:"decennialReview"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-16 transition-colors",le==="compact"?"py-2 px-1.5":"p-3",U==="totalQuantity"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("totalQuantity"),title:"انقر للترتيب حسب الكمية (من الأكبر إلى الأصغر / من الأصغر إلى الأكبر)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_quantity","الكمية"),e.jsx(Le,{field:"totalQuantity"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",le==="compact"?"py-2 px-2":"p-3",U==="supplier"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("supplier"),title:"انقر للترتيب حسب الممون",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_supplier","الممون"),e.jsx(Le,{field:"supplier"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-24 transition-colors",le==="compact"?"py-2 px-1.5":"p-3",U==="status"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("status"),title:"انقر للترتيب حسب الحالة الوظيفية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_status","الحالة"),e.jsx(Le,{field:"status"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[13%] cursor-pointer group transition-colors",le==="compact"?"py-2 px-2":"p-3",U==="notes"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ae("notes"),title:"انقر للترتيب حسب الملاحظات",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[a("inventory_cards.col_notes","ملاحظات"),e.jsx(Le,{field:"notes"})]})}),e.jsx("th",{className:N("text-center font-black text-xs uppercase tracking-wider no-print w-[112px]",le==="compact"?"py-2 px-1.5":"p-3"),children:a("common.actions","الطباعة")})]})}),e.jsx("tbody",{children:te.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:11,className:"py-10 text-center text-sm font-bold text-on-surface/55",children:"لا توجد تجهيزات مطابقة للتصفية الحالية. جرّب مسح البحث أو اختيار «الكل»."})}):te.map((t,s)=>{const i=$e.has(t.id),g=Dt(t),I=le==="compact"?"py-1.5 px-1.5":"p-2.5";return e.jsxs("tr",{className:N("border-b border-primary/5 hover:bg-primary/[0.03] transition-colors group",i&&"bg-primary/[0.06]"),children:[e.jsx("td",{className:N(I,"text-center border-l border-primary/5"),children:e.jsx("input",{type:"checkbox",checked:i,onChange:()=>Ve(t.id),className:"rounded border-outline/40 text-primary focus:ring-0 h-3.5 w-3.5 cursor-pointer"})}),e.jsx("td",{className:N(I,"text-center font-bold text-xs text-on-surface/45 border-l border-primary/5 font-mono tabular-nums"),children:s+1}),e.jsx("td",{className:N(I,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.serialNumber,onChange:j=>et(t.id,"serialNumber",j.target.value)})}),e.jsx("td",{className:N(I,"border-l border-primary/5"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.name,onChange:j=>et(t.id,"name",j.target.value)}),g&&e.jsx("span",{className:"text-[9px] font-black text-amber-700 shrink-0",title:"تنقصه بيانات (الجرد التأسيسي / المراجعة / الممون / الموقع)",children:"ناقص"})]})}),e.jsx("td",{className:N(I,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"الجرد التأسيسي",value:t.foundationalInventory,onChange:j=>et(t.id,"foundationalInventory",j.target.value)})}),e.jsx("td",{className:N(I,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"المراجعة العشرية",value:t.decennialReview,onChange:j=>et(t.id,"decennialReview",j.target.value)})}),e.jsx("td",{className:N(I,"border-l border-primary/5"),children:e.jsx("input",{type:"number",className:"w-12 bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.totalQuantity,onChange:j=>et(t.id,"totalQuantity",parseInt(j.target.value)||0)})}),e.jsx("td",{className:N(I,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs text-center transition-all",placeholder:"الممون",value:t.supplier,onChange:j=>et(t.id,"supplier",j.target.value)})}),e.jsx("td",{className:N(I,"border-l border-primary/5"),children:e.jsxs("select",{className:"bg-transparent border-none focus:outline-none font-bold text-xs p-0.5 rounded-lg cursor-pointer w-full text-center",value:t.status,onChange:j=>et(t.id,"status",j.target.value),children:[e.jsx("option",{value:"جيدة",children:a("equipment.status_functional","جيدة")}),e.jsx("option",{value:"تحتاج صيانة",children:a("equipment.status_maintenance","تحتاج صيانة")}),e.jsx("option",{value:"عاطلة",children:a("equipment.status_broken","عاطلة")}),e.jsx("option",{value:"في الإصلاح",children:a("equipment.status_repair","في الإصلاح")}),e.jsx("option",{value:"مفقودة",children:a("equipment.status_missing","مفقودة")})]})}),e.jsx("td",{className:N(I,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.notes,onChange:j=>et(t.id,"notes",j.target.value)})}),e.jsx("td",{className:N(I,"text-center no-print"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>gr(t),title:"معاينة وتنسيق نموذج هذه البطاقة",className:"p-1 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-200 hover:border-amber-400 cursor-pointer",children:e.jsx(na,{size:14})}),e.jsx("button",{type:"button",onClick:()=>Gt("single",t),title:a("inventory_cards.print_individual","طباعة فورية لبطاقة هذا التجهيز"),className:"p-1 text-primary hover:bg-primary/10 rounded-lg transition-colors border border-primary/20 hover:border-primary/40 cursor-pointer",children:e.jsx(xr,{size:14})}),e.jsx("button",{type:"button",onClick:()=>wt("single",t),title:`طباعة بطاقة «${t.name||t.serialNumber}» في تبويب مستقل`,"aria-label":`طباعة بطاقة «${t.name||t.serialNumber}» في تبويب مستقل`,className:"p-1 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors border border-emerald-300/60 hover:border-emerald-500 cursor-pointer",children:e.jsx(Xt,{size:14})})]})})]},t.id)})})]})}),e.jsxs("div",{className:"mt-6 flex flex-wrap justify-between items-center text-xs font-black text-on-surface/45 no-print gap-4 tabular-nums",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(sa,{size:15}),a("inventory_cards.item_count","عدد التجهيزات في السجل: {{count}} من أصل {{total}}",{count:te.length,total:J.length})]}),e.jsx("div",{className:"italic text-xs text-gray-500",children:a("inventory_cards.official_notice","هذا السجل ونماذج بطاقات الجرد تعتبر وثائق رسمية لجرد الوسائل التعليمية المعتمدة")})]})]}),e.jsx(Js,{isOpen:st,onClose:()=>y(!1),items:A,initialItem:de&&A.find(t=>t.id===de)||H,initialScope:F,initialMode:ee,initialPaperFormat:O,initialPrintSides:k,initialColorMode:Te,initialIncludeHeader:Re,initialIncludeQr:q,initialIncludeSupervisorStamp:_,initialCopies:Je,initialLineStyle:We,initialFinancialTableHeight:Ke,initialDuplexOrder:Ue,initialQrPayloadMode:Xe,initialIncludePageFooter:be,initialPrintFontScale:Ze,initialPaperMargins:pt,initialShowDualCutLine:xt,initialCardBorderStyle:qe,initialVersoRowDensity:Se,initialDidacticOverrides:se,schoolInfo:{directorate:S||"مديرية التربية لولاية أم البواقي",schoolName:p||"متوسطة قطاف الطاهر",commune:P||"عين كرشة",academicYear:z||"2026/2027"}}),e.jsx(Dr,{children:w&&e.jsxs("div",{className:"fixed inset-0 z-50 flex items-center justify-center p-4 rtl",dir:"rtl",role:"dialog","aria-modal":"true","aria-labelledby":"quick-add-card-title",children:[e.jsx(Cr.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>l(!1),className:"absolute inset-0 bg-on-surface/35 backdrop-blur-sm"}),e.jsxs(Cr.form,{onSubmit:ht,initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},className:"relative bg-surface w-full max-w-2xl rounded-3xl shadow-2xl border border-outline/15 overflow-hidden",children:[e.jsxs("div",{className:"px-6 py-4 border-b border-outline/10 flex items-center justify-between bg-surface-container-low",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center",children:e.jsx(Ra,{size:18})}),e.jsxs("div",{children:[e.jsx("h3",{id:"quick-add-card-title",className:"text-base font-black text-primary",children:"إضافة بطاقة جرد جديدة"}),e.jsx("p",{className:"text-[11px] font-bold text-on-surface/60",children:"يُحفظ التجهيز مباشرة في قاعدة بيانات العتاد وسجل بطاقات الجرد"})]})]}),e.jsx("button",{type:"button",onClick:()=>l(!1),className:"p-2 rounded-xl text-on-surface/60 hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer","aria-label":"إغلاق النافذة",children:e.jsx(ca,{size:18})})]}),e.jsxs("div",{className:"p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs",children:[e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"رقم الجرد العام *"}),e.jsx("input",{type:"text",required:!0,value:f.serialNumber,onChange:t=>Q(s=>({...s,serialNumber:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 045"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"تعيين الشيء / التجهيز *"}),e.jsx("input",{type:"text",required:!0,value:f.name,onChange:t=>Q(s=>({...s,name:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"مثال: راسم الاهتزاز المهبطي"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الجرد التأسيسي"}),e.jsx("input",{type:"text",value:f.foundationalInventory,onChange:t=>Q(s=>({...s,foundationalInventory:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 2024"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"المراجعة العشرية"}),e.jsx("input",{type:"text",value:f.decennialReview,onChange:t=>Q(s=>({...s,decennialReview:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 2026/2027"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الكمية"}),e.jsx("input",{type:"number",min:1,value:f.totalQuantity,onChange:t=>Q(s=>({...s,totalQuantity:Math.max(1,Number(t.target.value)||1)})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"سعر الوحدة (دج)"}),e.jsx("input",{type:"text",value:f.price,onChange:t=>Q(s=>({...s,price:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 18500"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"المصدر / الممون"}),e.jsx("input",{type:"text",value:f.supplier,onChange:t=>Q(s=>({...s,supplier:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"الديوان الوطني / مديرية التربية..."})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الموقع / التخصيص"}),e.jsx("input",{type:"text",value:f.location,onChange:t=>Q(s=>({...s,location:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الحالة الوظيفية"}),e.jsxs("select",{value:f.status,onChange:t=>Q(s=>({...s,status:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer",children:[e.jsx("option",{value:"functional",children:"جيدة"}),e.jsx("option",{value:"maintenance",children:"تحتاج صيانة"}),e.jsx("option",{value:"broken",children:"عاطلة"})]})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"تصنيف التجهيز"}),e.jsxs("select",{value:f.type,onChange:t=>Q(s=>({...s,type:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer",children:[e.jsx("option",{value:"other",children:"عتاد ووسائل تعليمية"}),e.jsx("option",{value:"tech",children:"جهاز تقني / إلكتروني"})]})]}),e.jsxs("label",{className:"space-y-1.5 block sm:col-span-2",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"ملاحظات"}),e.jsx("input",{type:"text",value:f.notes,onChange:t=>Q(s=>({...s,notes:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"خصائص إضافية أو ملحقات التجهيز"})]})]}),e.jsxs("div",{className:"px-6 py-4 border-t border-outline/10 bg-surface-container-low flex items-center justify-between gap-3",children:[e.jsx("button",{type:"button",onClick:()=>{l(!1),ye(ra.EQUIPMENT)},className:"text-xs font-bold text-primary hover:underline cursor-pointer",children:"فتح نموذج العتاد التفصيلي"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>l(!1),className:"px-4 py-2 rounded-xl bg-surface border border-outline/15 text-xs font-black text-on-surface/75 hover:bg-surface-container cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"submit",disabled:B,className:"px-5 py-2 rounded-xl bg-primary text-white text-xs font-black shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer",children:B?"جاري الحفظ...":"حفظ البطاقة"})]})]})]})]})})]})}export{un as default};
