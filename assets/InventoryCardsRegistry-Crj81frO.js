const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-B9A80nBV.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-DnL3OOq3.js","./vendor-firebase-BDts6zym.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-Hsrbr0jh.js","./index-Sc9M9ESL.css"])))=>i.map(i=>d[i]);
import{w as ua,k as it,r as n,j as e,h as ha,u as fa}from"./vendor-react-6z4eij2j.js";import{B as Gt,r as Kt,v as qs,u as Vs,A as Hr,m as Tr,ab as ss,n as ga,c as j,R as as}from"./index-B9A80nBV.js";import{Q as us}from"./index-B5V1gsIG.js";import{_ as Ys,u as yr,w as Ws}from"./vendor-pdf-xlsx-DnL3OOq3.js";import{u as ya}from"./useSqlCollection-CwAesMW6.js";import{updateEquipment as ns,createEquipment as ja}from"./equipment-DQ7AXJzt.js";import{z as Jt,p as fr,aD as Ur,b6 as qr,a9 as gr,ba as cs,aC as ds,k as Bt,aL as wa,aM as va,X as ps,aF as Na,S as Fs,g as Zs,aH as ka,P as xs,aJ as $a,r as Sa,Q as bs,am as Ca,t as Aa,R as Ls,ax as za,ay as Ma,i as ms,aT as Es,e as Or,v as os,bT as Ta,n as Pa,bb as _a,bq as Ra,O as Ia,bP as Ds,bU as Bs,Y as is,a1 as Fa,bV as La,as as Ea}from"./vendor-icons-Hsrbr0jh.js";import"./vendor-firebase-BDts6zym.js";import"./equipmentCategory-D9HrjnK5.js";import{b as ls,c as Qs,g as Os,n as Hs}from"./equipmentSort-DOwUc1pj.js";import"./equipmentStatusPrint-Cm_ZMDPn.js";import{e as Us,i as Da,a as Ba,n as Qa,d as Oa}from"./inventoryRegistryUtils-NQhaIgo9.js";import"./vendor-charts-Cu8ARVQL.js";import"./hybridCollection-BaDCUWL8.js";import"./equipment-DFHfneUN.js";function Pr(s,b){return b==="table"?{paperLabel:"جدول A4 أفقي",dimensionsMm:"297×210 mm",orientation:"landscape",supportsCutLine:!1,supportsDuplexOrdering:!1,supportsCardOptions:!1,marginMm:{narrow:"5mm",standard:"8mm",wide:"12mm"},qrSizePx:28,baseFontPt:7.5,financeRowHeightPx:{compact:22,standard:26,expanded:32},versoRows:{compact:{priseEnCharge:7,affectation:6,reforme:6},standard:{priseEnCharge:7,affectation:6,reforme:6},spacious:{priseEnCharge:7,affectation:6,reforme:6}}}:s==="A4_DUAL"?{paperLabel:"A4 مزدوج (بطاقتان/ورقة)",dimensionsMm:"210×297 mm",orientation:"portrait",supportsCutLine:!0,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"4mm",standard:"6mm",wide:"8mm"},qrSizePx:26,baseFontPt:6.8,financeRowHeightPx:{compact:17,standard:21,expanded:25},versoRows:{compact:{priseEnCharge:5,affectation:4,reforme:4},standard:{priseEnCharge:4,affectation:3,reforme:3},spacious:{priseEnCharge:3,affectation:2,reforme:2}}}:s==="A5"?{paperLabel:"A5 قياسي (بطاقة مفردة)",dimensionsMm:"148×210 mm",orientation:"portrait",supportsCutLine:!1,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"3mm",standard:"4mm",wide:"6mm"},qrSizePx:34,baseFontPt:7,financeRowHeightPx:{compact:24,standard:31,expanded:40},versoRows:{compact:{priseEnCharge:8,affectation:7,reforme:7},standard:{priseEnCharge:7,affectation:6,reforme:6},spacious:{priseEnCharge:5,affectation:4,reforme:4}}}:{paperLabel:"A4 كامل (بطاقة موسعة)",dimensionsMm:"210×297 mm",orientation:"portrait",supportsCutLine:!1,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"4mm",standard:"6mm",wide:"10mm"},qrSizePx:44,baseFontPt:8,financeRowHeightPx:{compact:31,standard:42,expanded:54},versoRows:{compact:{priseEnCharge:12,affectation:9,reforme:9},standard:{priseEnCharge:10,affectation:8,reforme:8},spacious:{priseEnCharge:7,affectation:6,reforme:6}}}}function Js(s){const{itemCount:b,paperFormat:p,printSides:$,printScope:_,copies:M=1,isBlank:q=!1}=s,fe=Math.max(1,Math.min(99,Number(M)||1));if(_==="table"){const le=Math.max(1,Math.ceil(Math.max(1,b)/22));return{itemCount:b,totalCards:b,pagesCount:le,sheetsNeeded:le}}const pe=q?1:_==="single"?Math.min(1,Math.max(1,b)):Math.max(0,b),te=pe*fe,d=$==="both"?2:1;if(p==="A4_DUAL"){const le=Math.ceil(te/2),D=le*d;return{itemCount:pe,totalCards:te,pagesCount:D,sheetsNeeded:le}}const J=te*d;return{itemCount:pe,totalCards:te,pagesCount:J,sheetsNeeded:te}}function k(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Vr(s){return s.trim()?s.includes("مجهر")?"أجهزة بصرية / Optique":s.includes("أنبوب")||s.includes("بيشر")||s.includes("حوجلة")||s.includes("مخبار")?"زجاجيات / Verrerie":s.includes("مولد")||s.includes("ميزان")||s.includes("فولطمتر")||s.includes("أمبيرمتر")?"قياس وكهرباء / Électricité & Mesure":s.includes("مجسم")||s.includes("هيكل")||s.includes("لوحة")?"وسائل إيضاح / Matériel didactique":"وسائل تعليمية / Matériel didactique":""}function Ha(s,b,p){return b.qrPayloadMode==="full"?[`${p}:${s.serialNumber}`,`NOM:${s.name}`,`ETAB:${b.schoolName}`,`QTE:${s.totalQuantity}`,s.location?`LOC:${s.location}`:"",s.price?`PU:${s.price}`:"",s.foundationalInventory?`INV:${s.foundationalInventory}`:""].filter(Boolean).join(" | "):`${p}:${s.serialNumber}:${s.name}`}function Ua(s,b=26){try{return ua.renderToStaticMarkup(it.createElement(us,{value:s,size:b,level:"M",includeMargin:!1}))}catch{return'<div style="font-size: 6pt; font-weight: bold; border: 1px solid #000; padding: 2px;">QR</div>'}}function qa(s,b){switch(s){case"official":return"رسمي — OFFICIAL";case"draft":return"مسودة عمل — DRAFT";case"confidential":return"سري للغاية — CONFIDENTIAL";case"certified":return"نسخة للمصادقة — CERTIFIED";case"lab_copy":return"خاص بالمخبر — LAB COPY";case"custom":return(b||"").trim();default:return""}}function Va(s){switch(s){case"Amiri":return"'Amiri', 'Cairo', 'Times New Roman', serif";case"ManaraDocs":return"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif";case"system":return"system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif";case"Cairo":default:return"'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif"}}function hs(){var s;return typeof window<"u"&&((s=window.location)!=null&&s.origin)&&window.location.origin!=="null"?window.location.origin:""}function fs(s){const{items:b,paperFormat:p,printScope:$,schoolName:_,colorMode:M="color",isEconomical:q=!1,financialTableHeight:fe="compact",printFontScale:pe="normal",paperMargins:te="standard",cardBorderStyle:d="classic",standaloneToolbar:J=!1,orientation:le="auto",gutterMm:D=0,fontFamily:G="Cairo",customScalePercent:re=100,lineHeight:xe="normal",tableStriped:ge=!1,compactRows:K=!1,highContrastBorders:se=!1,printBackgrounds:O=!0}=s,T=$==="table",m=p==="A5"&&!T,c=p==="A4_DUAL"&&!T,f=M==="bw",l=M==="grayscale"||!f&&q,B=se||d==="high_contrast",Se=s.lineStyle==="solid",F=Pr(p,$),ce=Math.max(60,Math.min(140,Number(re)||100)),V=(pe==="compact"?.93:pe==="large"?1.08:1)*(ce/100),N=F.baseFontPt*V,be=F.financeRowHeightPx[fe],y=K?Math.max(14,Math.round(be*.8)):be,me=xe==="compact"?1.15:xe==="relaxed"?1.45:1.25,o=Math.max(0,Math.min(25,Number(D)||0)),Ce=Va(G),Z=hs(),ae=le==="auto"?F.orientation:le,ze=m?"A5":"A4",S=F.marginMm[te],Y=parseFloat(S)||4,we=ae==="landscape"?m?210:297:m?148:210,X=ae==="landscape"?m?148:210:m?210:297,H=Math.max(110,X-Y*2-2),L=d==="double"?"3px double #000000":d==="minimal"?"1px solid #000000":B?"2.5px solid #000000":`${m||c?"1.5px":"2px"} solid #000000`,A=B?"1.5px":"1px",ne=O?f?"#f3f4f6":"#eef1ec":"#ffffff",Be=O?f?"#ffffff":"#f4f6f2":"#ffffff",Pe=O?f?"#f3f4f6":"#2b3d22":"#ffffff",gt=!O||f?"#000000":"#ffffff";return`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>بطاقات الجرد الرسمية — ${k(_)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=Amiri:wght@400;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
  <style>
    @font-face {
      font-family: 'ManaraDocs';
      src: url('${Z}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'ManaraDocsAmatti';
      src: url('${Z}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }

    @page {
      size: ${ze} ${ae};
      margin: ${S};
    }
    ${T&&o>0?`
    /* In RTL (<html dir="rtl">), odd/front sheets (وجه الصفحة) match @page :left and even/back sheets (الصفحة الخلفية) match @page :right */
    @page :left {
      margin-right: calc(${S} + ${o}mm);
      margin-left: ${S};
    }
    @page :right {
      margin-left: calc(${S} + ${o}mm);
      margin-right: ${S};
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
      font-family: ${Ce};
      font-size: ${N.toFixed(2)}pt;
      line-height: ${me};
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
      max-width: ${T?"297mm":m?"168mm":"210mm"};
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
        width: ${we}mm;
        max-width: ${we}mm;
        min-height: ${X}mm;
        height: ${X}mm;
        max-height: ${X}mm;
        padding: ${S} ${o>0?`calc(${S} + ${o}mm)`:S} ${S} ${S};
        border: none;
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: ${S} ${S} ${S} ${o>0?`calc(${S} + ${o}mm)`:S};
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${L};
        padding: ${m?"3.5mm 4.5mm":"4.5mm 5.5mm"};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        width: ${we}mm;
        max-width: ${we}mm;
        min-height: ${X}mm;
        height: ${X}mm;
        max-height: ${X}mm;
        padding: ${S} ${o>0?`calc(${S} + ${o}mm)`:S} ${S} ${S};
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: ${S} ${S} ${S} ${o>0?`calc(${S} + ${o}mm)`:S};
      }
      body.has-standalone-toolbar .registry-sheet {
        width: ${we}mm;
        max-width: ${we}mm;
        min-height: ${X}mm;
        padding: ${S} ${o>0?`calc(${S} + ${o}mm)`:S} ${S} ${S};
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
        height: ${H}mm !important;
        min-height: ${H}mm !important;
        max-height: ${H}mm !important;
        padding: 0 ${o>0?`${o}mm`:"0"} 0 0 !important;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: 0 0 0 ${o>0?`${o}mm`:"0"} !important;
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${L};
        padding: ${m?"3.5mm 4.5mm":"4.5mm 5.5mm"};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        height: ${H}mm !important;
        min-height: ${H}mm !important;
        max-height: ${H}mm !important;
        padding: 0 ${o>0?`${o}mm`:"0"} 0 0 !important;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: 0 0 0 ${o>0?`${o}mm`:"0"} !important;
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
      padding: 0 ${o>0?`${o}mm`:"0"} 0 0;
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: ${H}mm;
      min-height: ${H}mm;
      max-height: ${H}mm;
      margin: 0 auto;
    }
    .card-page.card-page-back {
      padding: 0 0 0 ${o>0?`${o}mm`:"0"};
    }
    .card-page > .bd-card {
      border: ${L};
      padding: ${m?"3.5mm 4.5mm":"4.5mm 5.5mm"};
    }

    /* Dual Cards Wrapper (2 cards per A4 page) */
    .dual-page-wrapper,
    .dual-page-front {
      position: relative;
      width: 100%;
      height: ${H}mm;
      max-height: ${H}mm;
      padding: 0 ${o>0?`${o}mm`:"0"} 0 0;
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
      padding: 0 0 0 ${o>0?`${o}mm`:"0"};
    }

    .dual-card {
      position: relative;
      width: 100%;
      background: #ffffff;
      border: ${L};
      padding: 2.5mm 3.5mm;
      box-sizing: border-box;
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      font-size: ${(6.8*V).toFixed(2)}pt;
      line-height: ${me};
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
      font-size: ${T||!m?"32pt":"24pt"};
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
      border-bottom: 1.5px solid ${f?"#000000":"#2b3d22"};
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
      color: ${f?"#000000":"#2b3d22"};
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
      padding: 0 ${o>0?`${o}mm`:"0"} 0 0;
      box-sizing: border-box;
      font-size: ${(7.5*V).toFixed(2)}pt;
    }

    .registry-table {
      width: 100%;
      border-collapse: collapse;
      border: ${B?"2px":"1px"} solid #000000;
      text-align: center;
      font-size: ${(8.5*V).toFixed(2)}pt;
      margin-top: 6px;
    }

    .registry-table th {
      background: ${O?"#f3f4f6":"#ffffff"} !important;
      border: ${A} solid #000000;
      font-weight: 900;
      padding: ${K?"2px":"4px"} 3px;
      color: #000000;
    }

    .registry-table td {
      border: ${A} solid #000000;
      padding: ${K?"2px":"4px"} 3px;
    }

    .registry-table.compact-rows th,
    .registry-table.compact-rows td {
      padding: 1.5px 2px;
    }

    ${ge&&O?`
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
      font-size: ${(8.5*V).toFixed(2)}pt;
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
      font-family: ${Ce};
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
      border-bottom: 2px solid ${f?"#000000":"#2b3d22"};
      padding-bottom: ${c?"2px":"3px"};
      margin-bottom: ${c?"3px":"4px"};
      font-size: ${((c?5.5:6.5)*V).toFixed(2)}pt;
      font-weight: 700;
      color: ${f?"#000000":"#1f2937"};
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
      color: ${f?"#000000":"#2b3d22"};
    }
    .bd-doc-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: ${B?"2px":"1.5px"} solid #000000;
      background: ${Be};
      padding: ${c?"2px 6px":m?"3px 8px":"5px 10px"};
      margin-bottom: ${c?"2px":"4px"};
      flex-shrink: 0;
    }
    .bd-doc-title-ar {
      font-size: ${((c?8:m?9.5:11)*V).toFixed(2)}pt;
      font-weight: 900;
      color: #000000;
    }
    .bd-doc-title-fr {
      font-size: ${((c?6.5:m?7.5:8.5)*V).toFixed(2)}pt;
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
      font-size: ${((c?6.2:m?7.2:8.2)*V).toFixed(2)}pt;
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
      border-bottom: 1.2px ${Se?"solid":"dotted"} #374151;
      min-height: ${c?"12px":m?"16px":"20px"};
      padding: 0 6px;
      font-weight: 900;
      font-family: 'JetBrains Mono', monospace;
      text-align: center;
    }
    .bd-id-hdr {
      background: ${ne};
      border-bottom: ${A} solid #000000;
      padding: ${c?"2px 3px":"3px 4px"};
      font-size: ${((c?5.8:m?6.4:7.4)*V).toFixed(2)}pt;
      font-weight: 800;
      line-height: 1.2;
    }
    .bd-id-hdr .fr {
      display: block;
      font-size: ${((c?5.2:m?5.8:6.6)*V).toFixed(2)}pt;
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
      background: ${ne};
      border-bottom: ${A} solid #000000;
      padding: ${c?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((c?6:m?6.8:7.8)*V).toFixed(2)}pt;
      font-weight: 900;
    }
    .bd-block-hdr .fr-hint {
      font-size: ${((c?5.2:m?6:6.8)*V).toFixed(2)}pt;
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
      font-size: ${((c?8:m?9.5:11)*V).toFixed(2)}pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.35;
    }
    .bd-char-val {
      font-size: ${((c?6.5:m?7.4:8.4)*V).toFixed(2)}pt;
      font-weight: 600;
      line-height: 1.4;
    }
    .bd-dotted-line {
      border-bottom: 1px ${Se?"solid":"dotted"} #4b5563;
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
      border-left: ${A} solid #000000;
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
      font-size: ${((c?5.8:m?6.4:7.4)*V).toFixed(2)}pt;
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
      background: ${ne} !important;
      border: ${A} solid #000000;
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
      font-size: ${((c?5:m?5.6:6.4)*V).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-tbl td {
      border: ${A} solid #000000;
      padding: ${K?"1px 2px":c?"1.5px 2px":"2px 3px"};
      height: ${K?c?"12px":m?"16px":"20px":c?"14px":m?"19px":"24px"};
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    ${ge&&O?`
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
      background: ${Pe};
      color: ${gt};
      border: ${B?"2px":"1.5px"} solid #000000;
      border-bottom: none;
      padding: ${c?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((c?6.2:m?7:8)*V).toFixed(2)}pt;
      font-weight: 900;
      flex-shrink: 0;
    }
    .bd-verso-hdr .fr {
      font-size: ${((c?5.6:m?6.4:7.4)*V).toFixed(2)}pt;
      font-weight: 700;
      direction: ltr;
    }
  </style>
</head>
<body class="${m?"format-a5":c?"format-dual":"format-a4"}${J?" has-standalone-toolbar":""}">
  ${J?`
  <div class="standalone-print-toolbar no-print">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
      <span style="background: #3b5030; color: #fff; padding: 3px 8px; border-radius: 5px; font-size: 11px; font-weight: 800; white-space: nowrap; flex-shrink: 0;">نموذج رسمي</span>
      <span style="font-weight: 800; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${T?"سجل بطاقات الجرد العام (A4 أفقي)":"بطاقة جرد الوسائل التعليمية (عربي/فرنسي)"} · ${k(p)}</span>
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
  ${T?Ya(b,s):Wa(b,s)}
</body>
</html>`}function Gs(s){const b=qa(s.watermark,s.customWatermarkText);return b?`<div class="card-watermark"><div class="card-watermark-inner">${k(b)}</div></div>`:""}function Ks(s){var p,$,_,M,q;const b=[];return s.showEconomist!==!1&&b.push({title:((p=s.economistTitle)==null?void 0:p.trim())||"المقتصد / مسير المصالح الاقتصادية:"}),s.showLabManager!==!1&&b.push({title:`${Kt(s.labManagerTitle)}:`}),s.includeSupervisorStamp!==!1&&b.push({title:(($=s.nazirTitle)==null?void 0:$.trim())||"الناظر (الختم والإمضاء):"}),s.showTeacher===!0&&b.push({title:((_=s.teacherTitle)==null?void 0:_.trim())||"الأستاذ المؤطر:"}),s.showInspector===!0&&b.push({title:((M=s.inspectorTitle)==null?void 0:M.trim())||"مفتش المادة:"}),s.showPrincipal!==!1&&b.push({title:((q=s.principalTitle)==null?void 0:q.trim())||"مدير المؤسسة:"}),b}function Ya(s,b){var F;const{directorate:p,schoolName:$,commune:_,includeOfficialHeader:M=!0,headerStyle:q="official",country:fe="الجمهورية الجزائرية الديمقراطية الشعبية",ministry:pe="وزارة التربية الوطنية",laboratory:te="مخبر العلوم الفيزيائية و العلوم الطبيعية",showRepublicHeader:d=!0,showMinistry:J=!0,showInstitutionDetails:le=!0,showLogo:D=!1,showDate:G=!0,showPrintDateTime:re=!1,customDisclaimer:xe="",showSignatures:ge=!0,reserveStampSpace:K=!1,tableStriped:se=!1,compactRows:O=!1}=b,T=b.academicYear||(typeof window<"u"?localStorage.getItem("algeria_lab_academic_year"):null)||"2026/2027",m=re?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ"),c=hs(),f=((F=b.logoUrl)==null?void 0:F.trim())||`${c}/ministry-logo.png`,l=ge?Ks(b):[],B=Gt($,_),Se=["registry-table",se?"table-striped":"",O?"compact-rows":""].filter(Boolean).join(" ");return`
    <div class="registry-sheet">
      ${Gs(b)}
      ${M?`
      <div class="official-header" style="${q==="minimal"?"border-bottom: 1px solid #9ca3af; padding-bottom: 6px; margin-bottom: 8px;":q==="modern"?"border-bottom: 4px double #065f46; padding-bottom: 8px; margin-bottom: 10px;":"border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 10px;"}">
        <div class="header-columns" style="${q==="compact"?"display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;":""}">
          <div class="header-right">
            ${le?`
              <div>${k(p)}</div>
              <div>${k(B)}</div>
              <div style="font-size: 0.9em; color: #374151;">${k(te)}</div>
            `:""}
          </div>
          <div class="header-center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
            ${D?`<img src="${k(f)}" alt="شعار الوزارة" style="height:36px;width:auto;object-fit:contain;margin-bottom:3px;" />`:""}
            ${d?`<div class="rep-title">${k(fe)}</div>`:""}
            ${J?`<div class="min-title">${k(pe)}</div>`:""}
            <h2 style="font-size: 11.5pt; font-weight: 900; margin: 4px 0 0 0; text-decoration: underline;">سجل بطاقات الجرد العام للوسائل والتجهيزات</h2>
          </div>
          <div class="header-left">
            ${G?`<div>السنة الدراسية: ${k(T)}</div>`:""}
            <div>العدد الإجمالي: ${s.length}</div>
          </div>
        </div>
      </div>
      `:""}

      <table class="${Se}">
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
          ${s.map((ce,V)=>`
            <tr>
              <td style="font-weight: bold;">${V+1}</td>
              <td style="font-weight: 800; font-family: 'JetBrains Mono', monospace;">${k(ce.serialNumber)}</td>
              <td style="font-weight: 700; text-align: right; padding-right: 6px;">${k(ce.name)}</td>
              <td>${k(ce.foundationalInventory||"---")}</td>
              <td>${k(ce.decennialReview||"---")}</td>
              <td style="font-weight: bold;">${k(ce.totalQuantity)}</td>
              <td>${k(ce.supplier||"---")}</td>
              <td>${k(ce.status||"جيدة")}</td>
              <td style="color: #374151;">${k(ce.notes||"---")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      ${l.length>0?`
      <div class="registry-stamps">
        ${l.map(ce=>`
          <div style="min-width: 85px; display: flex; flex-direction: column; align-items: center;">
            <div style="text-decoration: underline; margin-bottom: 6px;">${k(ce.title.replace(/:$/,""))}</div>
            ${K?'<div class="stamp-reserve-oval">ختم رسمي</div>':'<div style="height: 36px;"></div>'}
          </div>
        `).join("")}
      </div>
      `:""}
      ${b.includePageFooter||xe.trim()?`
        <div class="card-print-footer" style="margin-top: 10px;">
          <span>${k(B)} · ${k(T)}</span>
          ${xe.trim()?`<span style="font-weight: 700; color: #1f2937;">${k(xe.trim())}</span>`:""}
          ${b.includePageFooter?`<span>سجل بطاقات الجرد العام · ${k(m)}</span>`:""}
        </div>
      `:""}
    </div>
  `}function Wa(s,b){const{paperFormat:p,printSides:$,copies:_=1,duplexOrder:M="interleaved",includePageFooter:q=!1,showPrintDateTime:fe=!1,customDisclaimer:pe="",academicYear:te="2026/2027"}=b,d=Math.max(1,Math.min(99,Number(_)||1)),J=[];s.forEach(T=>{for(let m=0;m<d;m++)J.push(T)});const le=fe?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ"),D=pe.trim(),G=Gt(b.schoolName,b.commune),re=(T,m,c)=>q||D?`<div class="card-print-footer"><span>${k(G)} · ${k(te)}</span>${D?`<span style="font-weight: 700; color: #1f2937;">${k(D)}</span>`:""}${q?`<span>${c} · صفحة ${T} من ${m} · ${k(le)}</span>`:""}</div>`:"",xe=(T,m=!1)=>Za(T,b,m),ge=(T,m=!1)=>Ja(T,b,m),K=b.showDualCutLine!==!1,se=Gs(b);if(p==="A4_DUAL"){const T=[];for(let l=0;l<J.length;l+=2)T.push(J.slice(l,l+2));const m=(l,B,Se)=>`
      <div class="dual-page-wrapper dual-page-front">
        <div class="dual-card">
          ${se}
          ${xe(l[0],!0)}
        </div>
        ${K?'<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>':'<div style="height: 2mm;"></div>'}
        ${l[1]?`
          <div class="dual-card">
            ${se}
            ${xe(l[1],!0)}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${re(B,Se,"الوجه الأمامي")}
      </div>
    `,c=(l,B,Se)=>`
      <div class="dual-page-wrapper dual-page-back">
        <div class="dual-card">
          ${se}
          ${ge(l[0],!0)}
        </div>
        ${K?'<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>':'<div style="height: 2mm;"></div>'}
        ${l[1]?`
          <div class="dual-card">
            ${se}
            ${ge(l[1],!0)}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${re(B,Se,"الوجه الخلفي")}
      </div>
    `,f=T.length*($==="both"?2:1);if($==="back")return T.map((l,B)=>c(l,B+1,f)).join("");if($==="front")return T.map((l,B)=>m(l,B+1,f)).join("");if(M==="front_then_back"){const l=T.map((Se,F)=>m(Se,F+1,f)).join(""),B=T.map((Se,F)=>c(Se,T.length+F+1,f)).join("");return l+B}return T.map((l,B)=>m(l,B*2+1,f)+c(l,B*2+2,f)).join("")}const O=J.length*($==="both"?2:1);if($==="both"&&M==="front_then_back"){const T=J.map((c,f)=>`
      <div class="card-page card-page-front">
        ${se}
        ${xe(c,!1)}
        ${re(f+1,O,"الوجه الأمامي")}
      </div>
    `).join(""),m=J.map((c,f)=>`
      <div class="card-page card-page-back">
        ${se}
        ${ge(c,!1)}
        ${re(J.length+f+1,O,"الوجه الخلفي")}
      </div>
    `).join("");return T+m}return J.map((T,m)=>{const c=$==="both"?m*2+1:m+1,f=$==="both"?m*2+2:m+1;return`
      ${$==="both"||$==="front"?`
        <div class="card-page card-page-front">
          ${se}
          ${xe(T,!1)}
          ${re(c,O,"الوجه الأمامي")}
        </div>
      `:""}
      ${$==="both"||$==="back"?`
        <div class="card-page card-page-back">
          ${se}
          ${ge(T,!1)}
          ${re(f,O,"الوجه الخلفي")}
        </div>
      `:""}
    `}).join("")}function Za(s,b,p=!1){var zt,Qt,lt,Mt,ie,jt,Qe,ue,_e,Me,he,Tt,ve,rt;const{directorate:$,schoolName:_,commune:M,academicYear:q="2026/2027",includeOfficialHeader:fe=!0,includeQrCode:pe=!0,includeStampBox:te=!0,paperFormat:d,headerStyle:J="official",country:le="الجمهورية الجزائرية الديمقراطية الشعبية",ministry:D="وزارة التربية الوطنية",laboratory:G="مخبر العلوم الفيزيائية و العلوم الطبيعية",showRepublicHeader:re=!1,showMinistry:xe=!1,showInstitutionDetails:ge=!0,showLogo:K=!1,showDate:se=!1,printBackgrounds:O=!0,highContrastBorders:T=!1,cardBorderStyle:m="classic"}=b,c=d==="A5",f=!((zt=s.name)!=null&&zt.trim())&&!((Qt=s.serialNumber)!=null&&Qt.trim()),l=Pr(d,"single"),B=Math.max(60,Math.min(140,Number(b.customScalePercent)||100)),Se=(b.printFontScale==="compact"?.93:b.printFontScale==="large"?1.08:1)*(B/100),F=Ne=>`${(Ne*Se).toFixed(2)}pt`,ce=pe&&!f?Ua(Ha(s,b,"DZ-EDU-DIDACTIC"),p?26:l.qrSizePx):"",V=hs(),N=((lt=b.logoUrl)==null?void 0:lt.trim())||`${V}/ministry-logo.png`,be=O?b.colorMode==="bw"?"#f3f4f6":"#eef1ec":"#ffffff",y=T||m==="high_contrast"?"1.5px":"1px",me=Gt(_,M),o=b.colorMode==="bw"?"#000000":"#2b3d22",Ce=((Mt=s.fichier)==null?void 0:Mt.trim())||(f?"":Vr(s.name)),Z=((ie=s.section)==null?void 0:ie.trim())||(f?"":"مخبر العلوم / Labo Sciences"),ae=((jt=s.serialNumber)==null?void 0:jt.trim())||"",ze=((Qe=s.name)==null?void 0:Qe.trim())||"",S=((ue=s.characteristics)==null?void 0:ue.trim())||((_e=s.notes)==null?void 0:_e.trim())||"",Y=((Me=s.entryDate)==null?void 0:Me.trim())||((he=s.foundationalInventory)==null?void 0:he.trim())||"",we=((Tt=s.accessories)==null?void 0:Tt.trim())||"",X=((ve=s.affectation)==null?void 0:ve.trim())||((rt=s.location)==null?void 0:rt.trim())||"",H=String(s.price||"").trim(),L=H?H.includes("دج")?H.replace(/دج/g,"").trim():H:"",A=!f&&L?`${k(L)} دج`:"",ne=L?Number(L.replace(/[^\d.]/g,"")):NaN,Be=!f&&!Number.isNaN(ne)&&ne>0&&s.totalQuantity>0?`${Math.round(ne*s.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"",Pe=f?5:4,gt=p?2:3,yt=p?2:c?3:4,At=p?2:3,Le=b.lineStyle==="solid"?"solid":"dotted";return`
    <div class="bd-card">
      <div class="bd-front-top">
        ${re||xe||K||se?`
          <div style="border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3px; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: ${F(p?5.2:6)}; font-weight: 700; flex-shrink: 0;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              ${K?`<img src="${k(N)}" alt="شعار" style="height: ${p?"16px":"20px"}; width: auto; object-fit: contain; flex-shrink: 0;" />`:""}
              <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${re&&le?`<span style="font-weight: 900; margin-inline-end: 6px;">${k(le)}</span>`:""}
                ${xe&&D?`<span style="color: #374151;">· ${k(D)}</span>`:""}
              </div>
            </div>
            ${se?`<span style="font-family: 'JetBrains Mono', monospace; flex-shrink: 0;">${k(q)}</span>`:""}
          </div>
        `:""}

        ${fe?`
          <div class="bd-inst-bar" style="${J==="minimal"?"border-bottom: 1px solid #9ca3af;":J==="modern"?`border-bottom: 4px double ${o};`:`border-bottom: 2px solid ${o};`}${J==="compact"?" display: flex; align-items: center; justify-content: space-between;":""}">
            <div class="bd-inst-side-right">${k(ge?me:$)}</div>
            <div class="bd-inst-center">${k(G)}</div>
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
              <span style="font-size: ${F(p?5.8:c?6.8:7.8)}; font-weight: 800; white-space: nowrap;">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
              <span style="flex: 1; border-bottom: 1.2px ${Le} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${F(p?5.8:c?6.8:7.8)}; text-align: center;">${k(s.foundationalInventory||"")}</span>
            </div>
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
              <span style="font-size: ${F(p?5.8:c?6.8:7.8)}; font-weight: 800; white-space: nowrap;">المراجعة العشرية لسنة / Réception Décennale :</span>
              <span style="flex: 1; border-bottom: 1.2px ${Le} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${F(p?5.8:c?6.8:7.8)}; text-align: center;">${k(s.decennialReview||"")}</span>
            </div>
          </div>
          ${ce?`
            <div style="padding-right: 8px; border-right: 1.5px solid #000000; display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; text-align: center;">
              ${ce}
              <div style="font-size: ${F(4.8)}; font-weight: 800; margin-top: 1px; font-family: 'JetBrains Mono', monospace;">QR</div>
            </div>
          `:""}
        </div>

        <!-- ب. شريط الترقيم والختم — Identification et Cachet -->
        <table class="bd-tbl" style="width: 100%; border-collapse: collapse; border: ${y} solid #000000; margin-bottom: ${p?"2px":"4px"}; text-align: center; table-layout: fixed;">
          <thead>
            <tr>
              <th style="border: ${y} solid #000000; background: ${be}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${F(p?5.6:c?6.2:7.2)}; font-weight: 800; width: ${te?"22%":"30%"};">الفهرس<span class="fr">Fichier</span></th>
              <th style="border: ${y} solid #000000; background: ${be}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${F(p?5.6:c?6.2:7.2)}; font-weight: 800; width: ${te?"24%":"35%"};">الفرع<span class="fr">Section</span></th>
              <th style="border: ${y} solid #000000; background: ${be}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${F(p?5.6:c?6.2:7.2)}; font-weight: 800; width: ${te?"26%":"35%"};">رقم الجرد<span class="fr">N° d'inventaire</span></th>
              ${te?`<th style="border: ${y} solid #000000; background: ${be}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${F(p?5.6:c?6.2:7.2)}; font-weight: 800; width: 28%;">ختم المؤسسة<span class="fr">Cachet de l'établissement</span></th>`:""}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: ${y} solid #000000; padding: 3px; font-weight: 900; font-size: ${F(p?6:c?7:8)}; height: ${p?"24px":c?"38px":"52px"}; vertical-align: middle;">${k(Ce)||'<span style="color:#9ca3af;">............</span>'}</td>
              <td style="border: ${y} solid #000000; padding: 3px; font-weight: 900; font-size: ${F(p?6:c?7:8)}; height: ${p?"24px":c?"38px":"52px"}; vertical-align: middle;">${k(Z)||'<span style="color:#9ca3af;">............</span>'}</td>
              <td style="border: ${y} solid #000000; padding: 3px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${F(p?7:c?8:9.5)}; height: ${p?"24px":c?"38px":"52px"}; vertical-align: middle;">${k(ae)||'<span style="color:#9ca3af;">............</span>'}</td>
              ${te?`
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
            ${ze?`<div class="bd-designation-val">${k(ze)}</div>`:Array.from({length:gt}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- د. الخصائص — CARACTÉRISTIQUES -->
        <div class="bd-block bd-block-char">
          <div class="bd-block-hdr">
            <span>الخصائص / CARACTÉRISTIQUES</span>
            <span class="fr-hint">Spécifications techniques</span>
          </div>
          <div class="bd-block-body bd-char-body">
            ${S?`<div class="bd-char-val">${k(S)}</div>`:Array.from({length:yt}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée -->
        <div class="bd-split-row">
          <div class="bd-split-cell">
            <div class="bd-id-hdr">تاريخ الدخول<span class="fr">Date d'entrée</span></div>
            <div class="bd-block-body bd-split-body" style="align-items:center;font-weight:800;font-family:'JetBrains Mono',monospace;">
              ${Y?k(Y):'<div class="bd-dotted-line"></div>'}
            </div>
          </div>
          <div class="bd-split-cell">
            <div class="bd-id-hdr">اللواحق<span class="fr">Accessoires Éventuels</span></div>
            <div class="bd-block-body bd-split-body">
              ${we?`<div class="bd-char-val">${k(we)}</div>`:Array.from({length:At}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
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
            ${f?"":`
              <tr style="font-weight:700;">
                <td>${k(Y||"—")}</td>
                <td style="font-weight:900;">${k(s.totalQuantity)}</td>
                <td><span dir="ltr">${A||"—"}</span></td>
                <td style="font-weight:900;"><span dir="ltr">${Be||"—"}</span></td>
                <td>${k(s.supplier||"—")}</td>
                <td>${k(X||"مخبر الوسائل التعليمية")}</td>
              </tr>
            `}
            ${Array.from({length:Pe}).map(()=>`
              <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `}function Ja(s,b,p=!1){var K,se;const{paperFormat:$,versoRowDensity:_="standard",includeCardSignatures:M=!1,showSignatures:q=!0,reserveStampSpace:fe=!1}=b,pe=!((K=s.name)!=null&&K.trim())&&!((se=s.serialNumber)!=null&&se.trim()),te=Pr($,"single"),d=Math.max(60,Math.min(140,Number(b.customScalePercent)||100)),J=(b.printFontScale==="compact"?.93:b.printFontScale==="large"?1.08:1)*(d/100),le=O=>`${(O*J).toFixed(2)}pt`,D=te.versoRows[_],G=D.priseEnCharge,re=D.affectation,xe=D.reforme,ge=M&&q?Ks(b):[];return`
    <div class="bd-card">
      <div class="bd-doc-title-row">
        <div class="bd-doc-title-ar">
          بطاقة جرد الوسائل التعليمية
          ${pe?"":`<span style="font-family:'JetBrains Mono',monospace;margin-inline-start:6px;">(${k(s.serialNumber)})</span>`}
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
              ${Array.from({length:G}).map(()=>`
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

        ${ge.length>0?`
          <div style="display: grid; grid-template-columns: repeat(${Math.max(1,ge.length)}, 1fr); gap: 6px; border: 1px solid #000000; padding: ${p?"2px 4px":"4px 6px"}; font-size: ${le(p?5:6)}; font-weight: 800; text-align: center; flex-shrink: 0;">
            ${ge.map(O=>`
              <div>
                <div style="text-decoration: underline;">${k(O.title.replace(/:$/,""))}</div>
                <div style="height: ${p?"16px":"22px"}; display:flex; align-items:center; justify-content:center;">
                  ${fe?'<span class="card-stamp-circle">الختم</span>':""}
                </div>
              </div>
            `).join("")}
          </div>
        `:""}
      </div>
    </div>
  `}async function Xs(s){const b=fs(s),p=s.printScope==="table"?"سجل بطاقات الجرد العام":s.items.length===1?`بطاقة جرد رقم ${s.items[0].serialNumber} - ${s.items[0].name}`:`بطاقات الجرد (${s.items.length} تجهيز)`,{PrintService:$}=await Ys(async()=>{const{PrintService:_}=await import("./index-B9A80nBV.js").then(M=>M.bj);return{PrintService:_}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await $.printHtml(b,{title:p})}async function ea(s){var M;let b=null;if(typeof window<"u")try{b=window.open("","_blank")}catch{b=null}const p=fs({...s,standaloneToolbar:s.standaloneToolbar??!0}),$=s.printScope==="table"?"سجل بطاقات الجرد العام — تبويب مستقل":s.items.length===1&&((M=s.items[0])!=null&&M.name)?`بطاقة الوسائل التعليمية — ${s.items[0].serialNumber||""} ${s.items[0].name}`.trim():`بطاقات الوسائل التعليمية (${s.items.length}) — تبويب مستقل`,{PrintService:_}=await Ys(async()=>{const{PrintService:q}=await import("./index-B9A80nBV.js").then(fe=>fe.bj);return{PrintService:q}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await _.printInNewTab(p,{title:$,existingWindow:b,autoPrint:s.autoPrint??!0})}function ta(s,b){const p=fs(s),$=new Blob([p],{type:"text/html;charset=utf-8"}),_=URL.createObjectURL($),M=document.createElement("a"),q=b||`بطاقة_جرد_الوسائل_التعليمية_${s.paperFormat}.html`;M.href=_,M.download=q,document.body.appendChild(M),M.click(),document.body.removeChild(M),setTimeout(()=>URL.revokeObjectURL(_),1500)}function Ga({isOpen:s,onClose:b,items:p,initialItem:$,initialScope:_="all",initialMode:M="filled",initialPaperFormat:q="A5",initialPrintSides:fe="both",initialColorMode:pe="color",initialIncludeHeader:te=!0,initialIncludeQr:d=!0,initialIncludeSupervisorStamp:J=!0,initialCopies:le=1,initialLineStyle:D="dotted",initialFinancialTableHeight:G="compact",initialDuplexOrder:re="interleaved",initialQrPayloadMode:xe="short",initialIncludePageFooter:ge=!1,initialPrintFontScale:K="normal",initialPaperMargins:se="standard",initialShowDualCutLine:O=!0,initialCardBorderStyle:T="classic",initialVersoRowDensity:m="standard",initialDidacticOverrides:c,schoolInfo:f}){const{settings:l,updateSettings:B,saveSettingsToCloud:Se,isSaving:F}=qs(),{jobTitle:ce}=Vs(),[V,N]=n.useState(M),be="bilingual_didactic",[y,me]=n.useState(_),[o,Ce]=n.useState(q),[Z,ae]=n.useState(fe),[ze,S]=n.useState("front"),[Y,we]=n.useState("front"),X=y==="table"?Y:ze,[H,L]=n.useState("page"),[A,ne]=n.useState({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),[Be,Pe]=n.useState(0),gt=n.useRef(null),[yt,At]=n.useState(()=>_==="table"?78:100),[Le,zt]=n.useState(!1),[Qt,lt]=n.useState(!0),[Mt,ie]=n.useState(!1),[jt,Qe]=n.useState("");n.useEffect(()=>{At(y==="table"?78:100)},[y]),n.useEffect(()=>{gt.current&&(gt.current.scrollTop=0,gt.current.scrollLeft=0)},[y,o,ze,V]);const[ue,_e]=n.useState(le),[Me,he]=n.useState(pe),[Tt,ve]=n.useState(pe==="grayscale"),[rt,Ne]=n.useState(te),[ct,ye]=n.useState(d),[dt,wt]=n.useState(!0),[pt,Ot]=n.useState(J),[je,vt]=n.useState(D),[Nt,kt]=n.useState(G),[Xt,xt]=n.useState(re),[er,bt]=n.useState(xe),[Oe,Pt]=n.useState(ge),[Ye,Ht]=n.useState(K),[Re,He]=n.useState(se),[Ut,_t]=n.useState(O),[st,mt]=n.useState(T),[at,nt]=n.useState(m),[We,W]=n.useState("auto"),[Ae,Ie]=n.useState(l.layout.gutterMm??0),[Ze,tr]=n.useState(l.layout.fontFamily||"Cairo"),[Je,rr]=n.useState(l.layout.customScalePercent??100),[Fe,Ge]=n.useState(l.layout.lineHeight||"normal"),[Ke,jr]=n.useState(l.appearance.tableStriped??!1),[ee,ut]=n.useState(l.appearance.compactRows??!1),[Ee,de]=n.useState(l.appearance.highContrastBorders??!1),[I,wr]=n.useState(l.appearance.printBackgrounds??!0),[Ue,U]=n.useState(l.appearance.watermark||"none"),[Xe,vr]=n.useState(l.appearance.customWatermarkText||""),[et,qt]=n.useState(l.institution.headerStyle||"official"),[Q,Rt]=n.useState(!1),[$t,sr]=n.useState(!1),[It,Nr]=n.useState(l.institution.showInstitutionDetails!==!1),[St,or]=n.useState(!1),[Ct,kr]=n.useState(!1),[Ft,_r]=n.useState(l.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية"),[Lt,Rr]=n.useState(l.institution.ministry||"وزارة التربية الوطنية"),[Vt,$r]=n.useState(f.directorate),[ht,ar]=n.useState(f.schoolName),[Et,ot]=n.useState(f.commune),[Dt,Sr]=n.useState(l.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"),[t,a]=n.useState(f.academicYear||l.institution.academicYear||"2026/2027"),[i,g]=n.useState(l.institution.customLogoUrl||""),[z,w]=n.useState(l.appearance.showPrintDateTime??!0),[C,qe]=n.useState(""),[oe,Te]=n.useState(l.signatures.showSignatures??!0),[Yt,Yr]=n.useState(!1),[Ir,ra]=n.useState(!0),[Fr,sa]=n.useState("المقتصد / مسير المصالح الاقتصادية"),[ir,gs]=n.useState(l.signatures.showLabManager??!0),[lr,ys]=n.useState(Kt(ce,l.signatures.labManagerTitle)),[cr,js]=n.useState(l.signatures.nazirTitle||"الناظر (الختم والإمضاء)"),[dr,ws]=n.useState(l.signatures.showTeacher??!1),[pr,vs]=n.useState(l.signatures.teacherTitle||"الأستاذ المؤطر"),[xr,Ns]=n.useState(l.signatures.showInspector??!1),[br,ks]=n.useState(l.signatures.inspectorTitle||"مفتش المادة"),[mr,$s]=n.useState(l.signatures.showPrincipal??!0),[ur,Ss]=n.useState(l.signatures.principalTitle||"مدير المؤسسة"),[nr,Wr]=n.useState(l.signatures.reserveStampSpace??!1),[Wt,Lr]=n.useState(!1),[aa,Cs]=n.useState(!1);n.useEffect(()=>{if(s)if(N(M),me(_),Ce(q),ae(fe),he(pe),ve(pe==="grayscale"),Ne(te),ye(d),wt(!0),Ot(J),_e(le),vt(D),kt(G),xt(re),bt(xe),Pt(ge||!!l.appearance.showPageNumbers),Ht(K),He(se),_t(O),mt(T),nt(m),W("auto"),Ie(l.layout.gutterMm??0),we("front"),tr(l.layout.fontFamily||"Cairo"),rr(l.layout.customScalePercent??100),Ge(l.layout.lineHeight||"normal"),jr(!1),ut(l.appearance.compactRows??!1),de(l.appearance.highContrastBorders??!1),wr(l.appearance.printBackgrounds??!0),U(l.appearance.watermark||"none"),vr(l.appearance.customWatermarkText||""),qt(l.institution.headerStyle||"official"),Rt(_==="table"?l.institution.showRepublicHeader??!0:!1),sr(_==="table"?l.institution.showMinistry??!0:!1),Nr(l.institution.showInstitutionDetails!==!1),or(_==="table"?!!l.institution.showLogo:!1),kr(_==="table"?l.institution.showDate??!0:!1),_r(l.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية"),Rr(l.institution.ministry||"وزارة التربية الوطنية"),$r(f.directorate||l.institution.directorate),ar(f.schoolName||l.institution.school),ot(f.commune||l.institution.commune||""),Sr(l.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"),a(f.academicYear||l.institution.academicYear||"2026/2027"),g(l.institution.customLogoUrl||""),w(l.appearance.showPrintDateTime??!0),qe(""),Te(l.signatures.showSignatures??!0),Yr(!1),gs(l.signatures.showLabManager??!0),ys(Kt(ce,l.signatures.labManagerTitle)),js(l.signatures.nazirTitle||"الناظر (الختم والإمضاء)"),ws(l.signatures.showTeacher??!1),vs(l.signatures.teacherTitle||"الأستاذ المؤطر"),Ns(l.signatures.showInspector??!1),ks(l.signatures.inspectorTitle||"مفتش المادة"),$s(l.signatures.showPrincipal??!0),Ss(l.signatures.principalTitle||"مدير المؤسسة"),Wr(l.signatures.reserveStampSpace??!1),ne({fichier:(c==null?void 0:c.fichier)||"",section:(c==null?void 0:c.section)||"",characteristics:(c==null?void 0:c.characteristics)||"",accessories:(c==null?void 0:c.accessories)||"",entryDate:(c==null?void 0:c.entryDate)||"",affectation:(c==null?void 0:c.affectation)||""}),$&&p.length>0){const r=p.findIndex(v=>v.id===$.id||v.serialNumber===$.serialNumber);Pe(r>=0?r:0)}else Pe(0)},[s,$,_,M,q,fe,pe,te,d,J,le,D,G,re,xe,ge,K,se,O,T,m,c,p.length]);const ft=n.useMemo(()=>p.length===0?{id:"dummy",serialNumber:"001/2026",name:"مجهر ضوئي ثنائي العينية",foundationalInventory:"تأسيسي 2024",decennialReview:"عشرية 2025",totalQuantity:4,supplier:"الديوان الوطني للمطبوعات المدرسية",price:"45000.00 دج",location:"مخبر العلوم الفيزيائية و العلوم الطبيعية - خزانة 02",status:"جيدة",notes:"معدات بصرية كاملة الملحقات"}:p[Be]||p[0],[p,Be]),ke=V==="blank",E=n.useMemo(()=>Pr(o,ke?"single":y),[o,y,ke]),Zt=n.useMemo(()=>Js({itemCount:p.length,paperFormat:o,printSides:Z,printScope:ke?"single":y,copies:ue,isBlank:ke}),[p.length,o,Z,y,ue,ke]),Er=r=>{r==="official_a5"?(N("filled"),Ce("A5"),ae("both"),he("color"),ve(!1),Ne(!0),ye(!0),kt("compact"),He("standard"),mt("classic"),nt("standard"),_e(1)):r==="eco_dual"?(N("filled"),Ce("A4_DUAL"),ae("both"),he("grayscale"),ve(!0),kt("compact"),xt("front_then_back"),_t(!0),He("narrow"),nt("compact")):r==="front_audit"?(N("filled"),Ce("A4"),ae("front"),he("color"),ve(!1),ye(!0),bt("full"),Pt(!0),He("standard"),mt("double")):r==="blank_batch"&&(N("blank"),me("single"),Ce("A5"),ae("both"),vt("dotted"),kt("compact"),_e(10))},hr=n.useCallback(()=>{const r=R=>({...R,fichier:A.fichier.trim()||R.fichier,section:A.section.trim()||R.section,characteristics:A.characteristics.trim()||R.characteristics,accessories:A.accessories.trim()||R.accessories,entryDate:A.entryDate.trim()||R.entryDate,affectation:A.affectation.trim()||R.affectation});let v=[];return ke?v=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...A}]:y==="table"||y==="all"?v=p.map(r):v=[r(ft)],{items:v,paperFormat:o,printSides:Z,printScope:ke?"single":y,cardTemplate:be,directorate:Vt||f.directorate,schoolName:ht||f.schoolName,commune:Et||f.commune,academicYear:t||f.academicYear||"2026/2027",includeOfficialHeader:rt,includeQrCode:ct,includeStampBox:dt,includeSupervisorStamp:pt,colorMode:Me,isEconomical:Me==="grayscale",copies:ue,lineStyle:je,financialTableHeight:Nt,duplexOrder:Xt,qrPayloadMode:er,includePageFooter:Oe,printFontScale:Ye,paperMargins:Re,showDualCutLine:Ut,cardBorderStyle:st,versoRowDensity:at,orientation:We,gutterMm:Ae,fontFamily:Ze,customScalePercent:Je,lineHeight:Fe,tableStriped:Ke,compactRows:ee,highContrastBorders:Ee,printBackgrounds:I,watermark:Ue,customWatermarkText:Xe,headerStyle:et,country:Ft,ministry:Lt,laboratory:Dt,logoUrl:i,showRepublicHeader:Q,showMinistry:$t,showInstitutionDetails:It,showLogo:St,showDate:Ct,showPrintDateTime:z,customDisclaimer:C,showSignatures:oe,showEconomist:Ir,economistTitle:Fr,showLabManager:ir,labManagerTitle:lr,nazirTitle:cr,showTeacher:dr,teacherTitle:pr,showInspector:xr,inspectorTitle:br,showPrincipal:mr,principalTitle:ur,reserveStampSpace:nr,includeCardSignatures:Yt}},[ke,y,p,ft,o,Z,f,Vt,ht,Et,t,rt,ct,dt,pt,Me,Tt,ue,je,Nt,Xt,er,Oe,Ye,Re,Ut,st,at,A,We,Ae,Ze,Je,Fe,Ke,ee,Ee,I,Ue,Xe,et,Ft,Lt,Dt,i,Q,$t,It,St,Ct,z,C,oe,Ir,Fr,ir,lr,cr,dr,pr,xr,br,mr,ur,nr,Yt]),na=n.useCallback(async()=>{B({institution:{...l.institution,country:Ft,ministry:Lt,directorate:Vt,school:ht,commune:Et,laboratory:Dt,academicYear:t,headerStyle:et,showRepublicHeader:Q,showMinistry:$t,showLogo:St,showDate:Ct,showInstitutionDetails:It,customLogoUrl:i},layout:{...l.layout,paperSize:o==="A5"?"a5":"a4",orientation:We==="auto"?l.layout.orientation:We,margins:Re==="narrow"?"compact":Re==="wide"?"spacious":"standard",fontSizeScale:Ye==="compact"?"small":Ye==="large"?"large":"normal",fontFamily:Ze,copies:ue,gutterMm:Ae,customScalePercent:Je,lineHeight:Fe},appearance:{...l.appearance,colorMode:Me==="bw"?"blackAndWhite":Me,tableStriped:Ke,compactRows:ee,printBackgrounds:I,highContrastBorders:Ee,watermark:Ue,customWatermarkText:Xe,borderStyle:st==="double"?"double_official":st==="minimal"?"minimal":st==="high_contrast"?"high_contrast":"standard",showPageNumbers:Oe,showPrintDateTime:z},signatures:{...l.signatures,showSignatures:oe,showLabManager:ir,labManagerTitle:lr,showPrincipal:mr,principalTitle:ur,showNazir:pt,nazirTitle:cr,showTeacher:dr,teacherTitle:pr,showInspector:xr,inspectorTitle:br,reserveStampSpace:nr,customDisclaimer:C}});const r=await Se();Qe(r?"تم حفظ الإعدادات كافتراضية":"تم الحفظ محلياً"),setTimeout(()=>Qe(""),2800)},[B,Se,l,Ft,Lt,Vt,ht,Et,Dt,t,et,Q,$t,St,Ct,It,i,o,We,Re,Ye,Ze,ue,Ae,Je,Fe,Me,Ke,ee,I,Ee,Ue,Xe,st,Oe,z,oe,ir,lr,mr,ur,pt,cr,dr,pr,xr,br,nr,C]),oa=n.useCallback(()=>{W("auto"),Ie(0),tr("Cairo"),rr(100),Ge("normal"),Ht("normal"),He("standard"),_e(1),he("color"),ve(!1),mt("classic"),jr(!1),ut(!1),de(!1),wr(!0),U("none"),vr(""),qt("official"),Ne(!0),Rt(y==="table"),sr(y==="table"),Nr(!0),or(!1),kr(y==="table"),wt(!0),ye(!0),bt("short"),Pt(!1),w(!0),qe(""),Te(!0),Yr(!1),Wr(!1),Qe("تمت استعادة الإعدادات الافتراضية"),setTimeout(()=>Qe(""),2500)},[y]),Cr=n.useCallback(async()=>{Lr(!0);try{await Xs(hr())}catch(r){console.error("Print cards error:",r)}finally{Lr(!1)}},[hr]),Zr=n.useCallback(async()=>{Lr(!0);try{await ea({...hr(),standaloneToolbar:!0,autoPrint:!0})}catch(r){console.error("Standalone tab print error:",r)}finally{Lr(!1)}},[hr]),ia=n.useCallback(()=>{ta(hr())},[hr]);n.useEffect(()=>{if(!s)return;const r=v=>{(v.ctrlKey||v.metaKey)&&v.key.toLowerCase()==="p"?(v.preventDefault(),Cr()):v.key==="Escape"?b():v.key==="ArrowRight"&&y==="single"&&!ke?Pe(R=>R>0?R-1:p.length-1):v.key==="ArrowLeft"&&y==="single"&&!ke&&Pe(R=>R<p.length-1?R+1:0)};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[s,Cr,b,y,ke,p.length]);const la=()=>{Cs(!0);try{const r=p.map((tt,Mr)=>({"الرقم الترتيبي":Mr+1,"رقم الجرد العام":tt.serialNumber,"تعيين الشيء / التجهيز":tt.name,"الجرد التأسيسي":tt.foundationalInventory||"---","المراجعة العشرية":tt.decennialReview||"---","الكمية الإجمالية":tt.totalQuantity,"المصدر والممون":tt.supplier||"---","مكان الحفظ والتواجد":tt.location||"---","الحالة الوظيفية":tt.status||"جيدة","تاريخ الخروج":tt.exitDate||"---",ملاحظات:tt.notes||"---"})),v=yr.json_to_sheet(r);v["!cols"]=[{wch:10},{wch:15},{wch:30},{wch:15},{wch:15},{wch:10},{wch:25},{wch:25},{wch:15},{wch:15},{wch:30}];const R=yr.book_new();yr.book_append_sheet(R,v,"سجل بطاقات الجرد"),Ws(R,`سجل_بطاقات_الجرد_${f.schoolName}_${new Date().toISOString().split("T")[0]}.xlsx`)}catch(r){console.error("Excel export error:",r)}finally{Cs(!1)}};if(!s)return null;const Jr=Vt||f.directorate,As=ht||f.schoolName,ca=Et||f.commune,Dr=t||f.academicYear||"2026/2027",Ar=Gt(As,ca),Br=We==="auto"?E.orientation:We,Gr=y==="table"?Br==="portrait"?{w:"210mm",h:"297mm",isLandscape:!1}:{w:"297mm",h:"210mm",isLandscape:!0}:o==="A5"?Br==="landscape"?{w:"210mm",h:"148mm",isLandscape:!0}:{w:"148mm",h:"210mm",isLandscape:!1}:Br==="landscape"?{w:"297mm",h:"210mm",isLandscape:!0}:{w:"210mm",h:"297mm",isLandscape:!1},zs=Ue==="official"?"رسمي — OFFICIAL":Ue==="draft"?"مسودة عمل — DRAFT":Ue==="confidential"?"سري للغاية — CONFIDENTIAL":Ue==="certified"?"نسخة للمصادقة — CERTIFIED":Ue==="lab_copy"?"خاص بالمخبر — LAB COPY":Ue==="custom"?Xe.trim():"",Kr=Ze==="Amiri"?"'Amiri', 'Cairo', 'Times New Roman', serif":Ze==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":Ze==="system"?"system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif":"'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif",Xr=Fe==="compact"?1.15:Fe==="relaxed"?1.45:1.25,da=Math.max(60,Math.min(140,Number(Je)||100)),pa=(Ye==="compact"?.93:Ye==="large"?1.08:1)*(da/100),h=r=>`${(r*pa).toFixed(2)}pt`,zr=oe?[...Ir?[{title:Fr.trim()||"المقتصد / مسير المصالح الاقتصادية"}]:[],...ir?[{title:Kt(lr,ce,l.signatures.labManagerTitle)}]:[],...pt?[{title:cr.trim()||"الناظر (الختم والإمضاء)"}]:[],...dr?[{title:pr.trim()||"الأستاذ المؤطر"}]:[],...xr?[{title:br.trim()||"مفتش المادة"}]:[],...mr?[{title:ur.trim()||"مدير المؤسسة"}]:[]]:[],Ms=i.trim()||"/ministry-logo.png",Ts=z?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ");return e.jsx(Hr,{children:e.jsx("div",{className:"fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/75 backdrop-blur-sm rtl font-sans no-print select-none",dir:"rtl",children:e.jsxs(Tr.div,{initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},transition:{duration:.2},className:`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/15 flex flex-col overflow-hidden transition-all duration-300 ${Le?"max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl":"max-w-7xl h-[95vh] max-h-[980px]"}`,children:[e.jsxs("div",{className:"px-4 sm:px-5 py-3 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25 shrink-0",children:e.jsx(Jt,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm sm:text-base font-black text-primary leading-tight",children:"معاينة وإعدادات طباعة بطاقات الجرد الرسمية"}),e.jsxs("p",{className:"text-[11px] text-on-surface/60 font-medium tabular-nums",children:[Ar," · ",Jr," · ",p.length," تجهيز · ",Zt.pagesCount," صفحة (",Zt.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex items-center bg-surface p-1 rounded-2xl border border-outline/10 shadow-xs",children:[e.jsxs("button",{type:"button",onClick:()=>{N("filled"),me("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!ke&&y==="single"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(fr,{size:13}),"بطاقة مفردة"]}),e.jsxs("button",{type:"button",onClick:()=>{N("filled"),me("all")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!ke&&y==="all"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Ur,{size:13}),"جميع البطاقات (",p.length,")"]}),e.jsxs("button",{type:"button",onClick:()=>{N("blank"),me("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${ke?"bg-amber-600 text-white shadow-xs":"text-on-surface/70 hover:text-amber-700"}`,children:[e.jsx(qr,{size:13}),"استمارة فارغة (للملء اليدوي)"]}),e.jsxs("button",{type:"button",onClick:()=>{N("filled"),me("table")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!ke&&y==="table"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(gr,{size:13}),"السجل كجدول"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 sm:gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>lt(r=>!r),className:`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border cursor-pointer ${Qt?"bg-primary/15 text-primary border-primary/30 shadow-xs":"bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container"}`,title:"إظهار / إخفاء لوحة خيارات وتنسيق الطباعة",children:[e.jsx(cs,{size:14}),e.jsx("span",{className:"hidden sm:inline",children:"خيارات الطباعة"})]}),e.jsxs("button",{type:"button",onClick:la,disabled:aa,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50",title:"تصدير السجل إلى ملف Excel",children:[e.jsx(gr,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:ia,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"تنزيل ملف HTML جاهز للطباعة (A4 / A5)",children:[e.jsx(fr,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير HTML"})]}),e.jsxs("button",{type:"button",onClick:Cr,disabled:Wt,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-rose-700 dark:text-rose-400 border border-rose-300/40 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"حفظ أو تحميل كملف PDF (عبر نافذة الطباعة الرسمية)",children:[e.jsx(ds,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تحميل PDF"})]}),e.jsxs("button",{type:"button",onClick:Zr,disabled:Wt,className:"px-3 py-2 rounded-xl text-xs font-black bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-600 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"فتح وطباعة بطاقة الوسائل التعليمية في تبويب متصفح مستقل",children:[e.jsx(Bt,{size:14}),e.jsx("span",{children:"تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:()=>zt(r=>!r),className:"p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10",title:Le?"إنهاء ملء الشاشة":"ملء الشاشة",children:Le?e.jsx(wa,{size:16}):e.jsx(va,{size:16})}),e.jsx("button",{type:"button",onClick:Cr,disabled:Wt,className:"px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:Wt?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(Jt,{size:16}),e.jsx("span",{children:"طباعة الآن (Ctrl+P)"})]})}),e.jsx("button",{type:"button",onClick:b,className:"p-2 text-on-surface/60 hover:text-error hover:bg-error/10 rounded-xl transition-colors cursor-pointer border border-outline/10",title:"إغلاق النافذة (Esc)",children:e.jsx(ps,{size:18})})]})]}),e.jsxs("div",{className:"flex-1 flex overflow-hidden relative",children:[e.jsx(Hr,{initial:!1,children:Qt&&e.jsxs(Tr.div,{initial:{width:0,opacity:0},animate:{width:376,opacity:1},exit:{width:0,opacity:0},transition:{duration:.2},className:"bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-hidden z-10",children:[e.jsxs("div",{className:"p-3 pb-2 border-b border-outline/10 space-y-2.5 shrink-0 bg-surface-container-low",children:[e.jsxs("div",{className:"px-2.5 py-2 rounded-xl bg-surface border border-primary/15 flex items-center justify-between gap-2 text-[10.5px]",children:[e.jsxs("div",{className:"flex items-center gap-1.5 min-w-0",children:[e.jsx("span",{className:"w-2 h-2 rounded-full bg-primary shrink-0"}),e.jsx("span",{className:"font-black text-primary truncate",children:E.paperLabel})]}),e.jsxs("span",{className:"font-mono font-bold text-on-surface/65 shrink-0 tabular-nums",children:[E.dimensionsMm," · ",Br==="landscape"?"أفقي":"عمودي"]})]}),e.jsx("div",{role:"tablist","aria-label":"أقسام خيارات الطباعة",className:"grid grid-cols-3 gap-1 bg-surface p-1 rounded-xl border border-outline/15",children:[{id:"page",label:"الصفحة",icon:Ur},{id:"appearance",label:"المظهر",icon:Na},{id:"watermark",label:"العلامة",icon:Fs},{id:"header",label:"الترويسة",icon:Zs},{id:"signatures",label:"التوقيعات",icon:ka},{id:"fields",label:"الحقول",icon:qr}].map(r=>{const v=r.icon,R=H===r.id;return e.jsxs("button",{type:"button",role:"tab","aria-selected":R,onClick:()=>L(r.id),className:`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${R?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"}`,children:[e.jsx(v,{size:12,className:"shrink-0"}),e.jsx("span",{className:"truncate",children:r.label})]},r.id)})})]}),e.jsxs("div",{className:"flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5 text-right",children:[H==="page"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3.5",children:[e.jsxs("div",{className:"p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsxs("span",{className:"font-black text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5 whitespace-nowrap",children:[e.jsx(Bt,{size:14,className:"shrink-0"}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0",children:o==="A4_DUAL"?"A4 مزدوج":o})]}),e.jsx("p",{className:"text-[10.5px] text-on-surface/70 leading-relaxed",children:"يفتح بطاقة الوسائل التعليمية (عربي/فرنسي) في تبويب متصفح مستقل بكامل العرض للطباعة المباشرة."}),e.jsxs("button",{type:"button",onClick:Zr,disabled:Wt,className:"w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Bt,{size:13}),e.jsx("span",{children:"فتح وطباعة البطاقة في تبويب مستقل"})]})]}),e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-outline/15 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Fs,{size:13}),e.jsx("span",{children:"أوضاع طباعة ذكية سريعة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 tabular-nums",children:[Zt.pagesCount," ص / ",Zt.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Er("official_a5"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A5 رسمي (الوجهان)"}),e.jsx("button",{type:"button",onClick:()=>Er("eco_dual"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>Er("front_audit"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"مراجعة أمامية + QR"}),e.jsx("button",{type:"button",onClick:()=>Er("blank_batch"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-amber-500/15 hover:text-amber-800 border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"10 استمارات فارغة"})]})]}),y==="single"&&!ke&&e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(xs,{size:14}),e.jsx("span",{children:"التجهيز المحدد للمعاينة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full",children:[Be+1," / ",p.length]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-1.5",children:[e.jsxs("button",{type:"button",onClick:()=>Pe(r=>r>0?r-1:p.length-1),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",children:[e.jsx($a,{size:14}),e.jsx("span",{children:"السابق"})]}),e.jsx("div",{className:"text-[11px] font-black text-primary truncate max-w-[140px] text-center",children:ft.name}),e.jsxs("button",{type:"button",onClick:()=>Pe(r=>r<p.length-1?r+1:0),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",children:[e.jsx("span",{children:"التالي"}),e.jsx(Sa,{size:14})]})]}),e.jsx("select",{value:Be,onChange:r=>Pe(Number(r.target.value)),className:"w-full px-2.5 py-1.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold focus:border-primary outline-none cursor-pointer",children:p.map((r,v)=>e.jsxs("option",{value:v,children:[v+1,". ",r.serialNumber," — ",r.name]},r.id||v))})]}),E.supportsCardOptions?e.jsxs("div",{className:"space-y-1.5",children:[e.jsxs("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:[e.jsx("span",{children:"مقاس الورق (Format):"}),e.jsx("span",{className:"text-[10px] text-primary font-mono font-bold",children:E.dimensionsMm})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"A5",label:"A5 قياسي",desc:"148×210 mm"},{id:"A4",label:"A4 كامل",desc:"210×297 mm"},{id:"A4_DUAL",label:"A4 مزدوج",desc:"بطاقتان/ورقة"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>Ce(r.id),className:`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${o===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:[e.jsx("div",{className:"text-xs font-black",children:r.label}),e.jsx("div",{className:"text-[9px] text-on-surface/50 font-mono mt-0.5",children:r.desc})]},r.id))})]}):e.jsxs("div",{className:"p-2.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1 text-xs",children:[e.jsx("div",{className:"font-black text-primary",children:"تنسيق جدول السجل العام"}),e.jsxs("p",{className:"text-[10.5px] text-on-surface/70 leading-relaxed",children:["وضع الجدول يطبع افتراضياً على مقاس ",e.jsx("b",{children:"A4 أفقي (297×210 mm)"})," ويمكنك تغيير الاتجاه أدناه."]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"اتجاه الورقة (Orientation):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"auto",label:"تلقائي"},{id:"portrait",label:"عمودي"},{id:"landscape",label:"أفقي"}].map(r=>e.jsx("button",{type:"button",onClick:()=>W(r.id),className:`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${We===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"هوامش الصفحة:"}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:E.marginMm[Re]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"narrow",label:"ضيق"},{id:"standard",label:"قياسي"},{id:"wide",label:"واسع"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>He(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Re===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r.label," (",E.marginMm[r.id],")"]},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"هامش التثقيب والتجليد (Binding Gutter):"}),e.jsxs("span",{className:"text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums",children:[Ae," mm"]})]}),e.jsx("div",{className:"grid grid-cols-4 gap-1",children:[0,5,10,15].map(r=>e.jsx("button",{type:"button",onClick:()=>Ie(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${Ae===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r===0?"بدون":`${r} مم`},r))}),e.jsx("input",{type:"range",min:0,max:20,step:1,value:Ae,onChange:r=>Ie(Number(r.target.value)),className:"w-full accent-primary cursor-pointer","aria-label":"هامش التثقيب والتجليد بالمليمتر"}),Ae>0&&e.jsxs("p",{className:"text-[10px] font-bold text-on-surface/65 leading-relaxed",children:["تلقائي على الوجهين: ",e.jsx("span",{className:"text-primary",children:"اليمين"})," في وجه الصفحة و",e.jsx("span",{className:"text-primary",children:"اليسار"})," في الصفحة الخلفية للورقة."]})]}),E.supportsCardOptions&&e.jsxs("div",{className:"space-y-2",children:[e.jsx("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:e.jsx("span",{children:"أوجه الطباعة (Recto / Verso):"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"both",label:"الوجهان معاً"},{id:"front",label:"أمامي فقط"},{id:"back",label:"خلفي فقط"}].map(r=>e.jsx("button",{type:"button",onClick:()=>ae(r.id),className:`py-2 px-1 rounded-xl text-center border-2 transition-all cursor-pointer text-xs font-black ${Z===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:r.label},r.id))})]}),E.supportsDuplexOrdering&&Z==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/80 block",children:["ترتيب الوجهين (",o==="A4_DUAL"?"لكل ورقة مزدوجة":"لكل بطاقة","):"]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>xt("interleaved"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Xt==="interleaved"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>xt("front_then_back"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Xt==="front_then_back"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"يطبع جميع الأوجه الأمامية أولاً ثم الخلفية لتسهيل قلب الورق يدوياً",children:"يدوي (الأمام ثم الخلف)"})]})]}),E.supportsCutLine&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors",children:[e.jsx("span",{children:"إظهار خط القص الفاصل بين البطاقتين"}),e.jsx("input",{type:"checkbox",checked:Ut,onChange:r=>_t(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),E.supportsCardOptions&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"عدد النسخ للطباعة:"}),e.jsxs("span",{className:"text-[10.5px] font-mono font-bold text-primary tabular-nums",children:[ue," نسخة"]})]}),e.jsx("div",{className:"grid grid-cols-4 gap-1",children:[1,2,3,5].map(r=>e.jsxs("button",{type:"button",onClick:()=>_e(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${ue===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r,"×"]},r))}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>_e(r=>Math.max(1,r-1)),className:"w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer",children:"-"}),e.jsx("input",{type:"number",min:"1",max:"99",value:ue,onChange:r=>_e(Math.max(1,Math.min(99,parseInt(r.target.value)||1))),className:"flex-1 py-1.5 bg-surface-container-low text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"}),e.jsx("button",{type:"button",onClick:()=>_e(r=>Math.min(99,r+1)),className:"w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer",children:"+"})]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"الخط العربي المعتمد (Font Family):"}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"Cairo",label:"Cairo (عصري إداري)"},{id:"Amiri",label:"Amiri (أميري رسمي)"},{id:"ManaraDocs",label:"ManaraDocs (ديواني/أماتي)"},{id:"system",label:"خط النظام الافتراضي"}].map(r=>e.jsx("button",{type:"button",onClick:()=>tr(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-start truncate ${Ze===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"حجم الخط الأساسي:"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[(E.baseFontPt*(Ye==="compact"?.93:Ye==="large"?1.08:1)).toFixed(1),"pt"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Ht(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Ye===r.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"نسبة ملاءمة النصوص (Scale %):"}),e.jsxs("span",{className:"text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums",children:[Je,"%"]})]}),e.jsx("div",{className:"grid grid-cols-5 gap-1",children:[75,90,100,110,125].map(r=>e.jsxs("button",{type:"button",onClick:()=>rr(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${Je===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r,"%"]},r))}),e.jsx("input",{type:"range",min:60,max:140,step:2,value:Je,onChange:r=>rr(Number(r.target.value)),className:"w-full accent-primary cursor-pointer","aria-label":"نسبة ملاءمة النصوص بالمئة"})]})]}),H==="appearance"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"نمط الألوان واستهلاك الحبر:"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>{he("color"),ve(!1)},className:`py-2 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${Me==="color"?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"ملون رسمي"}),e.jsx("button",{type:"button",onClick:()=>{he("grayscale"),ve(!0)},className:`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Me==="grayscale"?"bg-zinc-800 text-white border-zinc-900 shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"تدرج رمادي"}),e.jsx("button",{type:"button",onClick:()=>{he("bw"),ve(!0)},className:`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Me==="bw"?"bg-black text-white border-black shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"أبيض وأسود"})]})]}),E.supportsCardOptions&&e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/80 block",children:["نمط الإطار الخارجي للبطاقة (",o,"):"]}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"classic",label:"كلاسيكي قياسي"},{id:"double",label:"إطار مزدوج رسمي"},{id:"minimal",label:"خط خفيف 1px"},{id:"high_contrast",label:"تباين عالٍ 2.5px"}].map(r=>e.jsx("button",{type:"button",onClick:()=>mt(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${st===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"تباعد الأسطر (Line Height):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط (1.15)"},{id:"normal",label:"قياسي (1.25)"},{id:"relaxed",label:"مريح (1.45)"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Ge(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Fe===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary block",children:"خيارات الجداول والخلفيات:"}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"حدود بارزة عالية التباين (High Contrast)"}),e.jsx("input",{type:"checkbox",checked:Ee,onChange:r=>de(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"تظليل الصفوف المتناوبة في الجداول (Striped)"}),e.jsx("input",{type:"checkbox",checked:Ke,onChange:r=>jr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"ضغط ارتفاع صفوف الجداول (Compact Rows)"}),e.jsx("input",{type:"checkbox",checked:ee,onChange:r=>ut(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"طباعة الخلفيات والتظليل الملون (Backgrounds)"}),e.jsx("input",{type:"checkbox",checked:I,onChange:r=>wr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),E.supportsCardOptions&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"ارتفاع جدول القيد المالي (5 صفوف):"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[E.financeRowHeightPx[Nt],"px"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>kt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Nt===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r.label," (",E.financeRowHeightPx[r.id],"px)"]},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"كثافة أسطر الظهر الخلفي (Verso):"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[E.versoRows[at].priseEnCharge,"+",E.versoRows[at].affectation,"+",E.versoRows[at].reforme," سطر"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مكثف"},{id:"standard",label:"قياسي"},{id:"spacious",label:"مريح"}].map(r=>e.jsx("button",{type:"button",onClick:()=>nt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${at===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-amber-800 dark:text-amber-300 block",children:"تنسيق أسطر الكتابة والحقول الفارغة:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>vt("dotted"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${je==="dotted"?"bg-amber-600 text-white border-amber-600":"bg-surface border-outline/15"}`,children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>vt("solid"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${je==="solid"?"bg-amber-600 text-white border-amber-600":"bg-surface border-outline/15"}`,children:"أسطر متصلة (___)"})]})]})]}),H==="watermark"&&e.jsx("div",{role:"tabpanel",className:"space-y-3",children:e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"العلامة المائية للوثيقة (Watermark):"}),e.jsx("p",{className:"text-[10.5px] text-on-surface/65 leading-relaxed",children:"تُطبع بشكل مائل وخفيف في خلفية كل صفحة أو بطاقة دون التأثير على وضوح البيانات."}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"none",label:"بدون علامة"},{id:"official",label:"رسمي — OFFICIAL"},{id:"draft",label:"مسودة عمل — DRAFT"},{id:"confidential",label:"سري للغاية — CONF"},{id:"certified",label:"للمصادقة — CERTIFIED"},{id:"lab_copy",label:"خاص بالمخبر — LAB"},{id:"custom",label:"نص مخصص..."}].map(r=>e.jsx("button",{type:"button",onClick:()=>U(r.id),className:`py-2 px-2 rounded-xl text-[10.5px] font-black border transition-all cursor-pointer text-start truncate ${Ue===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/75 hover:bg-surface-container"}`,children:r.label},r.id))}),Ue==="custom"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("label",{className:"text-[11px] font-black text-on-surface/80 block",children:"نص العلامة المائية المخصصة:"}),e.jsx("input",{type:"text",placeholder:"مثال: نسخة أرشيف المخبر 2026",value:Xe,onChange:r=>vr(r.target.value),className:"w-full px-2.5 py-2 rounded-xl border border-outline/15 bg-surface-container-low text-xs font-bold outline-none focus:border-primary"})]})]})}),H==="header"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"طراز الترويسة (Header Style):"}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"official",label:"رسمي مزدوج (الجمهورية)"},{id:"compact",label:"مختصر أفقي"},{id:"modern",label:"عصري بفاصل"},{id:"minimal",label:"بسيط نظيف"}].map(r=>e.jsx("button",{type:"button",onClick:()=>qt(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${et===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary block",children:"عناصر الترويسة الظاهرة:"}),E.supportsCardOptions&&e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"شريط الترويسة العلوي للبطاقة"}),e.jsx("input",{type:"checkbox",checked:rt,onChange:r=>Ne(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"شعار الجمهورية الجزائرية"}),e.jsx("input",{type:"checkbox",checked:Q,onChange:r=>Rt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"اسم الوزارة الوصية"}),e.jsx("input",{type:"checkbox",checked:$t,onChange:r=>sr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"تفاصيل المديرية والمؤسسة والمخبر"}),e.jsx("input",{type:"checkbox",checked:It,onChange:r=>Nr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"شعار الوزارة / المؤسسة (Logo)"}),e.jsx("input",{type:"checkbox",checked:St,onChange:r=>or(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"السنة الدراسية والتاريخ في الترويسة"}),e.jsx("input",{type:"checkbox",checked:Ct,onChange:r=>kr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"تحرير نصوص الترويسة والشعار:"}),e.jsx("input",{type:"text",placeholder:"الدولة (الجمهورية...)",value:Ft,onChange:r=>_r(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الوزارة الوصية",value:Lt,onChange:r=>Rr(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"مديرية التربية",value:Vt,onChange:r=>$r(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"اسم المؤسسة",value:ht,onChange:r=>ar(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"البلدية",value:Et,onChange:r=>ot(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"اسم المخبر",value:Dt,onChange:r=>Sr(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"السنة الدراسية",value:t,onChange:r=>a(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"رابط شعار مخصص (اختياري — الافتراضي شعار الوزارة)",value:i,onChange:r=>g(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary",dir:"ltr"})]}),E.supportsCardOptions&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 pb-2 border-b border-outline/10",children:[e.jsx("span",{children:"إظهار نص ختم المؤسسة داخل العمود (Cachet)"}),e.jsx("input",{type:"checkbox",checked:dt,onChange:r=>wt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-xs font-bold text-on-surface/80",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(bs,{size:14,className:"text-primary"}),e.jsx("span",{children:"رمز QR (يسار الترويسة العلوية)"}),e.jsxs("span",{className:"text-[9.5px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded",children:[E.qrSizePx,"px"]})]}),e.jsx("input",{type:"checkbox",checked:ct,onChange:r=>ye(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),ct&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/75 block",children:"محتوى بيانات رمز QR:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>bt("short"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${er==="short"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:"مختصر (الرقم + الاسم)"}),e.jsx("button",{type:"button",onClick:()=>bt("full"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${er==="full"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:"شامل (الموقع + السعر)"})]})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:Oe,onChange:r=>Pt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"إظهار وقت الطباعة الدقيق مع التاريخ"}),e.jsx("input",{type:"checkbox",checked:z,onChange:r=>w(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("span",{className:"text-[10.5px] font-black text-on-surface/75 block",children:"ملاحظة أو تنبيه إداري أسفل الورقة:"}),e.jsx("input",{type:"text",placeholder:"مثال: وثيقة أصلية معتمدة لجرد المخبر",value:C,onChange:r=>qe(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]})]})]}),H==="signatures"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-xs font-black text-primary",children:[e.jsx("span",{children:"تفعيل شريط التأشيرات والتوقيعات"}),e.jsx("input",{type:"checkbox",checked:oe,onChange:r=>Te(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),E.supportsCardOptions&&e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"إظهار شريط التوقيعات أسفل البطاقة الفردية أيضاً"}),e.jsx("input",{type:"checkbox",checked:Yt,onChange:r=>Yr(r.target.checked),disabled:!oe,className:"rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"حجز مساحة دائرية للختم الرسمي (Stamp Space)"}),e.jsx("input",{type:"checkbox",checked:nr,onChange:r=>Wr(r.target.checked),disabled:!oe,className:"rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"})]})]}),oe&&e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"الموقعون وتخصيص صفاتهم:"}),[{checked:Ir,setChecked:ra,title:Fr,setTitle:sa,label:"المقتصد"},{checked:ir,setChecked:gs,title:lr,setTitle:ys,label:Kt(ce,l.signatures.labManagerTitle)},{checked:pt,setChecked:Ot,title:cr,setTitle:js,label:"الناظر"},{checked:dr,setChecked:ws,title:pr,setTitle:vs,label:"الأستاذ المؤطر"},{checked:xr,setChecked:Ns,title:br,setTitle:ks,label:"مفتش المادة"},{checked:mr,setChecked:$s,title:ur,setTitle:Ss,label:"مدير المؤسسة"}].map((r,v)=>e.jsxs("div",{className:`space-y-1.5 ${v>0?"pt-2 border-t border-outline/10":""}`,children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/85",children:[e.jsx("span",{children:r.label}),e.jsx("input",{type:"checkbox",checked:r.checked,onChange:R=>r.setChecked(R.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),r.checked&&e.jsx("input",{type:"text",value:r.title,onChange:R=>r.setTitle(R.target.value),className:"w-full px-2.5 py-1 rounded-lg border border-outline/15 bg-surface-container-low text-[10.5px] font-bold outline-none focus:border-primary"})]},r.label))]}),e.jsxs("div",{className:"pt-1",children:[e.jsxs("button",{type:"button",onClick:()=>ie(r=>!r),className:"w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1",children:[e.jsx(Ca,{size:13}),e.jsx("span",{children:"إرشادات طباعة الوجهين (Recto-Verso)"})]}),e.jsx("span",{children:Mt?"▲":"▼"})]}),Mt&&e.jsxs("div",{className:"mt-2 p-3 rounded-xl bg-primary/5 border border-primary/15 text-[10px] text-on-surface/80 leading-relaxed space-y-1",children:[e.jsxs("p",{children:["• ",e.jsx("b",{children:"مقاس A5:"})," هو المقاس الرسمي المعتمد لبطاقات جرد الوسائل التعليمية بالجزائر."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"الطباعة على وجهين:"})," اختر (الوجهان معاً) واضبط الطابعة على Flip on short edge."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"A4 مزدوج:"})," بطاقتان A5 في ورقة واحدة مع ترقيم موحد أسفل الورقة وخط قص اختياري."]})]})]})]}),H==="fields"&&e.jsx("div",{role:"tabpanel",className:"space-y-3",children:y==="table"?e.jsx("div",{className:"p-3 rounded-2xl bg-surface border border-outline/15 text-xs text-on-surface/70 leading-relaxed",children:"حقول التخصيص (الفهرس، الفرع، الخصائص، اللواحق) خاصة بنماذج البطاقات الفردية والمزدوجة (A5 / A4 / A4 مزدوج)."}):e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 space-y-2.5",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-xs font-black text-primary",children:"تخصيص حقول البطاقة (اختياري)"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>{const r=Vr(ft.name)||"وسائل تعليمية / Matériel didactique";ne(v=>({...v,fichier:v.fichier||r,section:v.section||"مخبر العلوم / Labo Sciences",affectation:v.affectation||ft.location||"مخبر الوسائل التعليمية"}))},className:"text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap",children:"اقتراح تلقائي"}),e.jsx("button",{type:"button",onClick:()=>ne({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),className:"text-[10px] font-bold text-on-surface/55 hover:text-error cursor-pointer whitespace-nowrap",children:"مسح"})]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier",value:A.fichier,onChange:r=>ne(v=>({...v,fichier:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section",value:A.section,onChange:r=>ne(v=>({...v,section:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"تاريخ الدخول / Date d'entrée",value:A.entryDate,onChange:r=>ne(v=>({...v,entryDate:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الخصائص / Caractéristiques",value:A.characteristics,onChange:r=>ne(v=>({...v,characteristics:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"اللواحق / Accessoires Éventuels",value:A.accessories,onChange:r=>ne(v=>({...v,accessories:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation",value:A.affectation,onChange:r=>ne(v=>({...v,affectation:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]})})]}),e.jsxs("div",{className:"p-3 border-t border-outline/10 bg-surface space-y-2 shrink-0",children:[jt&&e.jsx("div",{className:"px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-[11px] font-black text-center",children:jt}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsxs("button",{type:"button",onClick:na,disabled:F,className:"py-2 px-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Aa,{size:13}),e.jsx("span",{children:F?"جاري الحفظ...":"حفظ كافتراضي"})]}),e.jsxs("button",{type:"button",onClick:oa,className:"py-2 px-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 border border-outline/15 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap",children:[e.jsx(Ls,{size:13}),e.jsx("span",{children:"استعادة الافتراضي"})]})]})]})]})}),e.jsxs("div",{className:"flex-1 min-w-0 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col overflow-hidden relative",children:[e.jsxs("div",{className:"shrink-0 w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-surface/95 backdrop-blur-md border-b border-outline/15 shadow-xs z-20",children:[y!=="table"&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>S("front"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${ze==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الأمامي (Recto)"}),e.jsx("button",{type:"button",onClick:()=>S("back"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${ze==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الخلفي (Verso)"})]}),y==="table"&&Ae>0&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>we("front"),className:`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${Y==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"وجه الصفحة (يمين)"}),e.jsx("button",{type:"button",onClick:()=>we("back"),className:`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${Y==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الصفحة الخلفية (يسار)"})]}),e.jsx("div",{className:"text-xs font-bold text-on-surface/75 tabular-nums",children:y==="table"?`معاينة السجل كجدول · ${Zt.pagesCount} صفحة`:y==="all"?`البطاقة ${Be+1} من ${p.length} · ${Zt.sheetsNeeded} ورقة`:ke?`استمارة فارغة · ${ue} نسخة`:`بطاقة رقم: ${ft.serialNumber}`}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>At(r=>Math.max(50,r-10)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تصغير",children:e.jsx(za,{size:15})}),e.jsxs("span",{className:"text-[11px] font-mono font-bold px-1.5 text-on-surface/80 tabular-nums",children:[yt,"%"]}),e.jsx("button",{type:"button",onClick:()=>At(r=>Math.min(180,r+10)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تكبير",children:e.jsx(Ma,{size:15})}),e.jsx("button",{type:"button",onClick:()=>At(y==="table"?78:100),className:"p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer",title:"إعادة ضبط الملاءمة",children:e.jsx(Ls,{size:13})})]})]}),e.jsxs("div",{ref:gt,className:"flex-1 overflow-auto p-4 md:p-6",children:[e.jsx("style",{children:`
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
                `}),e.jsx("div",{className:"min-w-fit w-full flex justify-center pb-4",children:e.jsxs("div",{"data-testid":"inventory-preview-paper-sheet","data-gutter-side":Ae>0?X==="back"?"left":"right":"none",className:"relative overflow-hidden transition-all duration-200 shadow-2xl rounded-sm flex flex-col shrink-0",style:{zoom:yt/100,width:Gr.w,height:y==="table"?"auto":Gr.h,minHeight:Gr.h,padding:E.marginMm[Re],paddingRight:Ae>0&&X==="front"?`calc(${E.marginMm[Re]} + ${Ae}mm)`:E.marginMm[Re],paddingLeft:Ae>0&&X==="back"?`calc(${E.marginMm[Re]} + ${Ae}mm)`:E.marginMm[Re],backgroundColor:"#ffffff",color:"#000000",boxShadow:"0 20px 40px -15px rgba(0,0,0,0.3)",border:Ee?"2px solid #000000":"1px solid #d4d4d8",filter:Me==="grayscale"?"grayscale(100%)":"none",fontFamily:Kr,lineHeight:Xr,fontSize:h(y==="table"?8.5:E.baseFontPt)},children:[Ae>0&&e.jsx("div",{"data-testid":"binding-gutter-guide",className:`absolute inset-y-0 border-dashed border-rose-500/75 bg-rose-500/[0.06] pointer-events-none flex flex-col justify-around items-center z-20 ${X==="back"?"left-0 border-r-2":"right-0 border-l-2"}`,style:{width:`${Ae}mm`},children:[0,1,2].map(r=>e.jsx("div",{className:"w-2.5 h-2.5 rounded-full border border-rose-500/70 bg-white/90"},r))}),zs&&e.jsx("div",{"data-testid":"preview-watermark",className:"pointer-events-none fixed inset-0 flex items-center justify-center z-10 overflow-hidden",style:{position:"absolute"},children:e.jsx("div",{className:"font-black uppercase tracking-widest text-center select-none whitespace-nowrap",style:{transform:"rotate(-35deg)",fontSize:y==="table"||o!=="A5"?"36pt":"24pt",color:"rgba(15, 23, 42, 0.08)"},children:zs})}),y==="table"?e.jsxs("div",{className:"relative z-[1] flex-1 flex flex-col justify-between text-right text-black",dir:"rtl",style:{fontFamily:Kr,lineHeight:Xr},children:[e.jsxs("div",{children:[rt&&e.jsxs("div",{className:`${et==="minimal"?"border-b border-gray-400 pb-2 mb-3":et==="modern"?"border-b-4 border-double border-emerald-800 pb-3 mb-4":"border-b-2 border-black pb-3 mb-4"} ${et==="compact"?"flex flex-wrap items-center justify-between gap-3":"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4"}`,children:[e.jsx("div",{className:"text-right",children:It&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"font-bold text-xs",children:Jr}),e.jsx("div",{className:"font-bold text-xs",children:Ar}),e.jsx("div",{className:"font-bold text-[10px] text-gray-700",children:Dt})]})}),e.jsxs("div",{className:"text-center flex flex-col items-center",children:[St&&e.jsx("img",{src:Ms,alt:"شعار",className:"h-9 w-auto object-contain mb-1"}),Q&&e.jsx("div",{className:"font-black text-sm whitespace-nowrap",children:Ft}),$t&&e.jsx("div",{className:"font-bold text-xs",children:Lt}),e.jsx("h2",{className:"text-base font-black mt-1 underline",children:"سجل بطاقات الجرد العام للوسائل والتجهيزات"})]}),e.jsxs("div",{className:"text-left font-bold text-xs",children:[Ct&&e.jsxs("div",{children:["السنة الدراسية: ",Dr]}),e.jsxs("div",{children:["العدد الإجمالي: ",p.length]})]})]}),e.jsxs("table",{className:`w-full border-collapse ${Ee?"border-2 border-black":"border border-black"} text-center`,style:{fontSize:h(8.5)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${I?"bg-gray-100":"bg-white"} font-bold border-b ${Ee?"border-b-2 border-black":"border-black"}`,children:[e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-8`,children:"#"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-24`,children:"رقم الجرد"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} text-right`,children:"تعيين الشيء ومواصفاته"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-20`,children:"الجرد التأسيسي"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-20`,children:"المراجعة العشرية"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-12`,children:"الكمية"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-28`,children:"الممون / المصدر"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-16`,children:"الحالة"}),e.jsx("th",{className:`border border-black ${ee?"p-0.5":"p-1.5"} w-24`,children:"ملاحظات"})]})}),e.jsx("tbody",{children:p.slice(0,15).map((r,v)=>e.jsxs("tr",{className:`border-b border-black ${ee?"h-4":"h-6"} ${Ke&&I&&v%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"} font-bold`,children:v+1}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"} font-mono font-bold`,children:r.serialNumber}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"} text-right font-bold`,children:r.name}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"}`,children:r.foundationalInventory||"---"}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"}`,children:r.decennialReview||"---"}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"} font-bold`,children:r.totalQuantity}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"}`,children:r.supplier||"---"}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"}`,children:r.status||"جيدة"}),e.jsx("td",{className:`border border-black ${ee?"p-0.5":"p-1"}`,children:r.notes||"---"})]},r.id||v))})]}),p.length>15&&e.jsxs("div",{className:"text-center text-[8px] text-gray-500 mt-2 italic",children:["(يتم طباعة كافة التجهيزات الـ ",p.length," موزعة على صفحات السجل تلقائياً)"]})]}),zr.length>0&&e.jsx("div",{className:"mt-5 pt-2 flex items-start justify-around gap-3 text-center",children:zr.map((r,v)=>e.jsxs("div",{className:"min-w-[85px] flex flex-col items-center",children:[e.jsx("div",{className:"text-[8.5pt] font-black underline mb-2",children:r.title}),nr?e.jsx("div",{className:"w-16 h-11 rounded-full border border-dashed border-gray-400 flex items-center justify-center text-[6pt] text-gray-400",children:"ختم رسمي"}):e.jsx("div",{className:"h-9"})]},v))}),(Oe||C.trim())&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-3 flex flex-wrap items-center justify-between gap-2 text-[7pt] text-gray-600 tabular-nums shrink-0",children:[e.jsxs("span",{children:[Ar," · ",Dr]}),C.trim()&&e.jsx("span",{className:"font-bold text-gray-800",children:C}),Oe&&e.jsxs("span",{children:["سجل بطاقات الجرد العام · صفحة 1 من ",Zt.pagesCount," · ",Ts]})]})]}):(()=>{const r=Me==="bw",v=o==="A4_DUAL",R=I?r?"bg-[#f3f4f6]":"bg-[#eef1ec]":"bg-white",tt=I?r?"bg-white":"bg-[#f4f6f2]":"bg-white",Mr=I?r?"bg-[#f3f4f6] text-black":"bg-[#2b3d22] text-white":"bg-white text-black",xa=st==="double"?"3px double #000000":st==="high_contrast"||Ee?"2.5px solid #000000":st==="minimal"?"1px solid #000000":`${o==="A5"||v?"1.5px":"2px"} solid #000000`,u=Ee?"border-[1.5px] border-black":"border border-black",Ps=ee?Math.max(14,Math.round(E.financeRowHeightPx[Nt]*.8)):E.financeRowHeightPx[Nt],es=E.versoRows[at],ba=P=>er==="full"?[`DZ-EDU-DIDACTIC:${P.serialNumber}`,`NOM:${P.name}`,`ETAB:${As}`,`QTE:${P.totalQuantity}`,P.location?`LOC:${P.location}`:"",P.price?`PU:${P.price}`:""].filter(Boolean).join(" | "):`DZ-EDU-DIDACTIC:${P.serialNumber}:${P.name}`,ts=(P,x)=>{var Rs,Is;const Ve=ke||!((Rs=P.name)!=null&&Rs.trim())&&!((Is=P.serialNumber)!=null&&Is.trim()),ma=x?"p-2":"p-3.5 sm:p-4",Qr=x?"min-h-[26px]":o==="A4"?"min-h-[54px]":"min-h-[40px]";return e.jsx("div",{className:`${ma} relative z-[1] flex-1 min-h-0 flex flex-col text-black bg-transparent`,dir:"rtl",style:{border:xa,fontFamily:Kr,lineHeight:Xr},children:ze==="front"?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[(Q||$t||St||Ct)&&e.jsxs("div",{className:"border-b border-black pb-0.5 mb-1 flex items-center justify-between gap-2 font-bold shrink-0",style:{fontSize:h(x?5.2:6)},children:[e.jsxs("div",{className:"flex items-center gap-1.5 min-w-0",children:[St&&e.jsx("img",{src:Ms,alt:"شعار",className:"h-5 w-auto object-contain shrink-0"}),e.jsxs("div",{className:"truncate",children:[Q&&e.jsx("span",{className:"font-black me-1.5",children:Ft}),$t&&e.jsxs("span",{className:"text-gray-700",children:["· ",Lt]})]})]}),Ct&&e.jsx("span",{className:"font-mono shrink-0",children:Dr})]}),rt&&e.jsxs("div",{className:`${et==="minimal"?"border-b border-gray-400":et==="modern"?`border-b-4 border-double ${r?"border-black":"border-[#2b3d22]"}`:`border-b-2 ${r?"border-black":"border-[#2b3d22]"}`} pb-0.5 mb-1 ${et==="compact"?"flex items-center justify-between":"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center"} gap-2 font-bold shrink-0`,style:{fontSize:h(x?5.5:6.5)},children:[e.jsx("div",{className:"text-right truncate",children:It?Ar:Jr}),e.jsx("div",{className:`text-center font-black ${r?"text-black":"text-[#2b3d22]"} whitespace-nowrap`,children:Dt}),e.jsx("div",{className:"text-left truncate",children:"2.6.2"})]}),e.jsxs("div",{className:`${u} ${tt} px-2.5 ${x?"py-0.5 mb-1":"py-1 mb-1.5"} flex items-center justify-between shrink-0`,children:[e.jsx("div",{className:"font-black",style:{fontSize:h(x?8:o==="A4"?11:9.5)},children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"font-extrabold tracking-wide text-gray-800",style:{fontSize:h(x?6.5:o==="A4"?8.5:7.5)},dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:`${u} px-2.5 ${x?"py-1 mb-1":o==="A4"?"py-2 mb-1.5":"py-1.5 mb-1.5"} font-bold bg-white shrink-0 flex items-center justify-between gap-2.5`,style:{fontSize:h(x?5.8:o==="A4"?7.8:6.8)},children:[e.jsxs("div",{className:`flex-1 flex flex-col ${x?"gap-1":"gap-1.5"}`,children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:Ve?"":P.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:Ve?"":P.decennialReview||""})]})]}),ct&&!Ve&&e.jsxs("div",{className:"pr-2.5 flex flex-col items-center justify-center shrink-0 text-center",style:{borderRight:"1.5px solid #000000"},children:[e.jsx(us,{value:ba(P),size:E.qrSizePx,level:"M"}),e.jsx("span",{className:"font-mono font-extrabold mt-0.5",style:{fontSize:h(4.8)},children:"QR"})]})]}),e.jsxs("table",{className:`w-full border-collapse ${u} text-center table-fixed mb-1.5 shrink-0`,style:{fontSize:h(x?5.8:o==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight ${dt?"w-[22%]":"w-[30%]"}`,style:{fontSize:h(x?5.6:o==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"الفهرس"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Fichier"})]}),e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight ${dt?"w-[24%]":"w-[35%]"}`,style:{fontSize:h(x?5.6:o==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"الفرع"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Section"})]}),e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight ${dt?"w-[26%]":"w-[35%]"}`,style:{fontSize:h(x?5.6:o==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"رقم الجرد"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),dt&&e.jsxs("th",{className:`${R} ${u} py-1 px-1 font-extrabold leading-tight w-[28%]`,style:{fontSize:h(x?5.6:o==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"ختم المؤسسة"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Cachet de l'établissement"})]})]})}),e.jsx("tbody",{children:e.jsxs("tr",{children:[e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:`${Qr} flex items-center justify-center font-black`,style:{fontSize:h(x?6:o==="A5"?7:8)},children:Ve?e.jsx("span",{className:"text-gray-400",children:"............"}):A.fichier.trim()||P.fichier||Vr(P.name)||"وسائل تعليمية / Matériel didactique"})}),e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:`${Qr} flex items-center justify-center font-black`,style:{fontSize:h(x?6:o==="A5"?7:8)},children:Ve?e.jsx("span",{className:"text-gray-400",children:"............"}):A.section.trim()||P.section||"مخبر العلوم / Labo Sciences"})}),e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:`${Qr} flex items-center justify-center font-black font-mono tabular-nums`,style:{fontSize:h(x?7:o==="A5"?8:9.5)},children:Ve?e.jsx("span",{className:"text-gray-400",children:"............"}):P.serialNumber})}),dt&&e.jsx("td",{className:`${u} p-1 align-middle`,children:e.jsx("div",{className:Qr})})]})})]}),e.jsxs("div",{className:`${u} mb-1 bg-white flex-[0.9] min-h-0 flex flex-col`,children:[e.jsxs("div",{className:`${R} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6:o==="A5"?6.8:7.8)},children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:o==="A5"?6:6.8)},children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:`${x?"p-1.5 min-h-[26px]":o==="A4"?"p-2.5 min-h-[72px]":"p-2 min-h-[46px]"} flex-1 flex flex-col justify-center`,children:Ve?e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!x&&e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]}):e.jsx("div",{className:"font-black uppercase tracking-wide",style:{fontSize:h(x?8:o==="A5"?9.5:11)},children:P.name})})]}),e.jsxs("div",{className:`${u} mb-1 bg-white flex-[1.2] min-h-0 flex flex-col`,children:[e.jsxs("div",{className:`${R} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6:o==="A5"?6.8:7.8)},children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:o==="A5"?6:6.8)},children:"Spécifications techniques"})]}),e.jsx("div",{className:`${x?"p-1.5 min-h-[30px]":o==="A4"?"p-2.5 min-h-[92px]":"p-2 min-h-[56px]"} flex-1 flex flex-col justify-center`,children:!Ve&&(A.characteristics.trim()||P.characteristics||P.notes)?e.jsx("div",{className:"font-semibold leading-snug",style:{fontSize:h(x?6.5:o==="A5"?7.4:8.4)},children:A.characteristics.trim()||P.characteristics||P.notes}):e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!x&&e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),o==="A4"&&e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]})})]}),e.jsxs("div",{className:`grid grid-cols-12 ${u} bg-white flex-[0.9] min-h-0`,children:[e.jsxs("div",{className:"col-span-4 border-l border-black flex flex-col min-h-0",children:[e.jsxs("div",{className:`${R} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`,style:{fontSize:h(x?5.8:o==="A5"?6.4:7.4)},children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:o==="A5"?5.8:6.6)},dir:"ltr",children:"Date d'entrée"})]}),e.jsx("div",{className:`flex-1 flex items-center justify-center p-1.5 font-mono font-bold ${x?"min-h-[26px]":o==="A4"?"min-h-[68px]":"min-h-[46px]"}`,style:{fontSize:h(x?6.5:o==="A5"?7.4:8.4)},children:!Ve&&(A.entryDate.trim()||P.entryDate||P.foundationalInventory)?A.entryDate.trim()||P.entryDate||P.foundationalInventory:e.jsx("div",{className:`w-full border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})})]}),e.jsxs("div",{className:"col-span-8 flex flex-col min-h-0",children:[e.jsxs("div",{className:`${R} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`,style:{fontSize:h(x?5.8:o==="A5"?6.4:7.4)},children:[e.jsx("div",{children:"اللواحق"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5.2:o==="A5"?5.8:6.6)},dir:"ltr",children:"Accessoires Éventuels"})]}),e.jsx("div",{className:`p-1.5 flex-1 flex flex-col justify-center ${x?"min-h-[26px]":o==="A4"?"min-h-[68px]":"min-h-[46px]"}`,children:!Ve&&(A.accessories.trim()||P.accessories)?e.jsx("div",{className:"font-semibold leading-snug",style:{fontSize:h(x?6.5:o==="A5"?7.4:8.4)},children:A.accessories.trim()||P.accessories}):e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!x&&e.jsx("div",{className:`border-b ${je==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]})})]})]})]}),e.jsx("div",{className:"shrink-0",children:e.jsxs("table",{className:`w-full border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:o==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[15%]`,children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[9%]`,children:[e.jsx("div",{children:"الكمية"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[15%]`,children:[e.jsx("div",{children:"سعر الوحدة"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Prix Unitaire (P.U.)"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:[e.jsx("div",{children:"المبلغ"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[23%]`,children:[e.jsx("div",{children:"الممون"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[22%]`,children:[e.jsx("div",{children:"التخصيص"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!Ve&&e.jsxs("tr",{style:{height:`${Ps}px`},className:"border-b border-black font-bold tabular-nums leading-tight bg-white",children:[e.jsx("td",{className:`${u} px-1 py-0.5 align-middle`,children:A.entryDate.trim()||P.entryDate||P.foundationalInventory||"—"}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle font-black`,children:P.totalQuantity}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle`,dir:"ltr",children:(()=>{const De=String(P.price||"").trim(),$e=De?De.includes("دج")?De.replace(/دج/g,"").trim():De:"";return $e?`${$e} دج`:"—"})()}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle font-black`,dir:"ltr",children:(()=>{const De=String(P.price||"").trim(),$e=De?De.includes("دج")?De.replace(/دج/g,"").trim():De:"",rs=$e?Number($e.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(rs)&&rs>0&&P.totalQuantity>0?`${Math.round(rs*P.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle truncate`,children:P.supplier||"—"}),e.jsx("td",{className:`${u} px-1 py-0.5 align-middle truncate`,children:A.affectation.trim()||P.affectation||P.location||"مخبر الوسائل التعليمية"})]}),[...Array(Ve?5:4)].map((De,$e)=>e.jsxs("tr",{style:{height:`${Ps}px`},className:`border-b border-black ${Ke&&I&&(Ve?$e%2===1:$e%2===0)?"bg-[#f8faf8]":"bg-white"}`,children:[e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${u} px-1 py-0.5`,children:" "})]},$e))]})]})})]}):e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:`${u} ${tt} px-2.5 py-0.5 flex items-center justify-between shrink-0`,children:[e.jsxs("div",{className:"font-black",style:{fontSize:h(x?8:o==="A4"?11:9.5)},children:["بطاقة جرد الوسائل التعليمية",!Ve&&e.jsxs("span",{className:"font-mono ms-1.5",style:{fontSize:h(x?7:8)},children:["(",P.serialNumber,")"]})]}),e.jsx("div",{className:"font-extrabold tracking-wide text-gray-800",style:{fontSize:h(x?6.5:o==="A4"?8.5:7.5)},dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:"flex-[1.15] min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Mr} ${u} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6.2:o==="A5"?7:8)},children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{style:{fontSize:h(x?5.6:o==="A5"?6.4:7.4)},dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:o==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${R} font-extrabold border-b border-black h-5`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[22%]`,children:["التاريخ",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Date"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[50%]`,children:["اسم الموظف المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Nom de l'agent responsable"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[28%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]})]})}),e.jsx("tbody",{children:[...Array(es.priseEnCharge)].map((De,$e)=>e.jsxs("tr",{className:`border-b border-black ${Ke&&I&&$e%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u})]},$e))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Mr} ${u} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6.2:o==="A5"?7:8)},children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{style:{fontSize:h(x?5.6:o==="A5"?6.4:7.4)},dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:o==="A5"?6.4:7.4)},children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[15%]`,children:["تاريخ القرار",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[8%]`,children:["الكمية",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:`${u} p-0.5 w-[32%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[18%]`,children:["رقم الجرد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[27%]`,children:["التعيين الجديد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["المقتصد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["العون المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(es.affectation)].map((De,$e)=>e.jsxs("tr",{className:`border-b border-black ${Ke&&I&&$e%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u})]},$e))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Mr} ${u} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(x?6.2:o==="A5"?7:8)},children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{style:{fontSize:h(x?5.6:o==="A5"?6.4:7.4)},dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${u} text-center table-fixed`,style:{fontSize:h(x?5.8:o==="A5"?6.4:7.4)},children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[15%]`,children:["تاريخ القرار",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[8%]`,children:["الكمية",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:`${u} p-0.5 w-[32%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[18%]`,children:["رقم الجرد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:`${u} p-0.5 w-[27%]`,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Observation (Affectation)"})]})]}),e.jsxs("tr",{className:`${R} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["المقتصد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:`${u} p-0.5 w-[16%]`,children:["العون المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(x?5:o==="A5"?5.6:6.4)},dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(es.reforme)].map((De,$e)=>e.jsxs("tr",{className:`border-b border-black ${Ke&&I&&$e%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u}),e.jsx("td",{className:u})]},$e))})]})]})]}),Yt&&zr.length>0&&e.jsx("div",{className:"grid gap-1.5 border border-black px-1.5 py-1 shrink-0 text-center font-extrabold",style:{gridTemplateColumns:`repeat(${Math.max(1,zr.length)}, minmax(0, 1fr))`,fontSize:h(x?5:6)},children:zr.map((De,$e)=>e.jsxs("div",{children:[e.jsx("div",{className:"underline",children:De.title}),e.jsx("div",{className:`${x?"h-4":"h-[22px]"} flex items-center justify-center`,children:nr&&e.jsx("span",{className:"inline-flex items-center justify-center min-w-[36px] h-[18px] rounded-full border border-dashed border-gray-400 px-1.5 text-[4.5pt] text-gray-500",children:"الختم"})})]},$e))})]})})},_s=v?ke?ue>1?ft:null:y==="all"&&p[Be+1]||(ue>1?ft:null):null;return e.jsxs("div",{className:"relative z-[1] flex-1 min-h-0 flex flex-col justify-between",children:[v?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col justify-between gap-1",children:[ts(ft,!0),Ut?e.jsx("div",{className:"border-t border-dashed border-gray-500 text-center text-[6.8pt] font-bold text-gray-600 pt-0.5 shrink-0",children:"✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂"}):e.jsx("div",{className:"h-1.5 shrink-0"}),_s?ts(_s,!0):e.jsx("div",{className:"flex-1 min-h-0 border border-dashed border-gray-400 flex items-center justify-center text-xs font-bold text-gray-400",children:"بطاقة فارغة (نهاية القائمة)"})]}):ts(ft,!1),(Oe||C.trim())&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-1 flex flex-wrap items-center justify-between gap-2 text-gray-600 tabular-nums shrink-0",style:{fontSize:h(v?5:6)},children:[e.jsxs("span",{children:[Ar," · ",Dr]}),C.trim()&&e.jsx("span",{className:"font-bold text-gray-800",children:C}),Oe&&e.jsxs("span",{children:[ze==="front"?"الوجه الأمامي":"الوجه الخلفي"," · صفحة ",ze==="front"?1:2," من ",Zt.pagesCount," · ",Ts]})]})]})})()]})})]})]})]}),e.jsxs("div",{className:"px-5 py-3 bg-surface-container-low border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0",children:[e.jsxs("div",{className:"text-xs font-bold text-on-surface/70 flex items-center gap-2",children:[e.jsx("span",{className:"p-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",children:e.jsx(ms,{size:14})}),e.jsxs("span",{children:["النموذج جاهز للطباعة بالتنسيق المعتمد (",y==="table"?`${E.paperLabel} • ${E.dimensionsMm} • السجل كجدول`:`${E.paperLabel} • ${Z==="both"?"الوجهان معاً":Z==="front"?"وجه أمامي":"وجه خلفي"} • ${ke?`استمارة فارغة (${ue})`:y==="all"?`جميع البطاقات (${p.length})`:"بطاقة مفردة"}`,")"]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:b,className:"px-4 py-2 bg-surface text-on-surface/70 hover:text-on-surface hover:bg-surface-container rounded-xl text-xs font-bold transition-all border border-outline/10 cursor-pointer whitespace-nowrap",children:"إغلاق"}),e.jsxs("button",{type:"button",onClick:Zr,disabled:Wt,className:"px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Bt,{size:14}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:Cr,disabled:Wt,className:"px-6 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap",children:Wt?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(Jt,{size:15}),e.jsx("span",{children:y==="table"?"طباعة السجل الآن":"طباعة البطاقات الآن"})]})})]})]})]})})})}function un(){var Sr;const{t:s,i18n:b}=ha(),{schoolName:p,directorate:$,commune:_,academicYear:M,schoolLogo:q,jobTitle:fe}=Vs(),[pe,te]=n.useState(()=>(q||"").trim()||ss);n.useEffect(()=>{te((q||"").trim()||ss)},[q]);const{settings:d,openPrintSettingsModal:J,openPrintPreview:le}=qs(),{notify:D}=ga(),[G,re]=n.useState([]),[xe,ge]=n.useState(!0),[K,se]=n.useState(""),[O,T]=n.useState("all"),[m,c]=n.useState("all"),[f,l]=n.useState(null),B=n.useRef(null),[Se,F]=n.useState(!1),[ce,V]=n.useState(!1),[N,be]=n.useState({serialNumber:"",name:"",type:"other",foundationalInventory:"",decennialReview:"",totalQuantity:1,price:"",supplier:"",location:"مخبر الوسائل التعليمية",status:"functional",notes:""}),[y,me]=n.useState(null),[o,Ce]=n.useState(!1),[Z,ae]=n.useState("filled"),[ze,S]=n.useState(0),[Y,we]=n.useState("A5"),[X,H]=n.useState("both"),[L,A]=n.useState("all"),[ne,Be]=n.useState(!0),[Pe,gt]=n.useState(!0),[yt,At]=n.useState(!0),[Le,zt]=n.useState("color"),Qt="bilingual_didactic",[lt,Mt]=n.useState("dotted"),[ie,jt]=n.useState({fichier:"",section:"",affectation:""}),[Qe,ue]=n.useState(1),[_e,Me]=n.useState(!1),[he,Tt]=n.useState("all"),[ve,rt]=n.useState(""),[Ne,ct]=n.useState(new Set),[ye,dt]=n.useState("compact"),[wt,pt]=n.useState("compact"),[Ot,je]=n.useState("interleaved"),[vt,Nt]=n.useState("short"),[kt,Xt]=n.useState(!1),[xt,er]=n.useState("normal"),[bt,Oe]=n.useState("standard"),[Pt,Ye]=n.useState(!0),[Ht,Re]=n.useState("classic"),[He,Ut]=n.useState("standard"),[_t,st]=n.useState("scope_paper"),[mt,at]=n.useState(!1),[nt,We]=n.useState(!1),[W,Ae]=n.useState("serialNumber"),[Ie,Ze]=n.useState("asc"),tr=fa(),{data:Je,loading:rr}=ya("equipment");n.useEffect(()=>{const t=()=>{};return window.addEventListener("afterprint",t),()=>window.removeEventListener("afterprint",t)},[]),n.useEffect(()=>{const t=i=>{B.current&&!B.current.contains(i.target)&&l(null)},a=i=>{i.key==="Escape"&&(l(null),F(!1))};return document.addEventListener("mousedown",t),window.addEventListener("keydown",a),()=>{document.removeEventListener("mousedown",t),window.removeEventListener("keydown",a)}},[]),n.useEffect(()=>{Je&&(re(t=>t.length===Je.length&&t.length===0?t:Je.filter(i=>i.type!=="glassware").map(i=>({id:i.id,serialNumber:i.serialNumber||"",name:i.smartNameAr||i.name||"",foundationalInventory:i.registrationDate||i.foundationalInventory||"",decennialReview:i.decennialReview||"",totalQuantity:i.totalQuantity||1,supplier:i.source||i.supplier||"",price:i.price||"",location:i.location||"",exitDate:i.exitDate||"",status:i.status==="functional"?"جيدة":i.status==="maintenance"?"تحتاج صيانة":i.status==="broken"?"عاطلة":i.status||"جيدة",notes:i.notes||""}))),ge(rr))},[Je,rr]);const Fe=async(t,a,i)=>{try{let g=i,z=a;a==="status"&&(i==="جيدة"?g="functional":i==="تحتاج صيانة"||i==="في الإصلاح"?g="maintenance":(i==="عاطلة"||i==="مفقودة")&&(g="broken")),await ns(t,{[z]:g}),re(w=>w.map(C=>C.id===t?{...C,[a]:i}:C))}catch(g){console.error("Failed to update equipment card:",g)}},Ge=t=>{W===t?Ze(a=>a==="asc"?"desc":"asc"):(Ae(t),Ze(t==="totalQuantity"||t==="foundationalInventory"||t==="decennialReview"||t==="price"||t==="exitDate"?"desc":"asc"))},Ke=it.useMemo(()=>[...G].sort((t,a)=>{if(!Ie)return 0;if(W==="index"||W==="serialNumber"){const w=ls(t.serialNumber),C=ls(a.serialNumber);return w!==C?Ie==="asc"?w-C:C-w:Ie==="asc"?(t.serialNumber||"").localeCompare(a.serialNumber||"",void 0,{numeric:!0}):(a.serialNumber||"").localeCompare(t.serialNumber||"",void 0,{numeric:!0})}if(W==="totalQuantity"){const w=Number(t.totalQuantity)||0,C=Number(a.totalQuantity)||0;return Ie==="desc"?C-w:w-C}if(W==="foundationalInventory"||W==="decennialReview"||W==="exitDate"){const w=Qs(t[W]),C=Qs(a[W]);return w<0&&C<0?0:w<0?1:C<0?-1:Ie==="desc"?C-w:w-C}if(W==="price"){const w=Os(t.price),C=Os(a.price);return w<0&&C<0?0:w<0?1:C<0?-1:Ie==="desc"?C-w:w-C}if(W==="name"){const w=Hs(t.name),C=Hs(a.name),qe=w.localeCompare(C,"ar",{numeric:!0,sensitivity:"base"});return Ie==="asc"?qe:-qe}const i=String(t[W]||"").trim(),g=String(a[W]||"").trim();if(!i&&!g)return 0;if(!i)return 1;if(!g)return-1;const z=i.localeCompare(g,"ar",{numeric:!0,sensitivity:"base"});return Ie==="asc"?z:-z}),[G,Ie,W]),jr=it.useMemo(()=>Us(G,"supplier"),[G]),ee=it.useMemo(()=>Us(G,"location"),[G]),ut=it.useMemo(()=>{const t=K.trim().toLowerCase();return Ke.filter(a=>O!=="all"&&(a.supplier||"").trim()!==O||m!=="all"&&(a.location||"").trim()!==m?!1:t?a.name.toLowerCase().includes(t)||a.serialNumber.toLowerCase().includes(t)||a.supplier&&a.supplier.toLowerCase().includes(t)||a.location&&a.location.toLowerCase().includes(t)||a.notes&&a.notes.toLowerCase().includes(t):!0)},[Ke,K,O,m]),Ee=it.useCallback(t=>Da(t),[]),de=it.useMemo(()=>Ba(G),[G]),I=it.useMemo(()=>{let t=ut;return he==="functional"||he==="maintenance"||he==="broken"?t=t.filter(a=>Qa(a.status)===he):he==="incomplete"&&(t=t.filter(Ee)),t},[ut,he,Ee]),wr=!!(K.trim()||he!=="all"||O!=="all"||m!=="all"),Ue=()=>{se(""),Tt("all"),T("all"),c("all")},U=it.useMemo(()=>{if(Ne.size===0)return I;const t=I.filter(a=>Ne.has(a.id));return t.length>0?t:I},[I,Ne]),Xe=it.useMemo(()=>Js({itemCount:U.length,paperFormat:Y,printSides:X,printScope:L,copies:Qe,isBlank:Z==="blank"}),[U.length,Y,X,L,Qe,Z]),vr=t=>{ct(a=>{const i=new Set(a);return i.has(t)?i.delete(t):i.add(t),i})},et=()=>{const t=I.map(i=>i.id),a=t.length>0&&t.every(i=>Ne.has(i));ct(a?new Set:new Set(t))},qt=t=>{if(t==="clear"){ct(new Set);return}const a=I.filter(i=>t==="functional"?i.status==="جيدة"||i.status==="functional":t==="attention"?i.status!=="جيدة"&&i.status!=="functional":Ee(i));ct(new Set(a.map(i=>i.id)))},Q=it.useMemo(()=>Pr(Y,Z==="blank"?"single":L),[Y,L,Z]),Rt=t=>{t==="official_a5"?(ae("filled"),we("A5"),H("both"),zt("color"),pt("compact"),At(!0),Be(!0),Oe("standard"),Re("classic"),Ut("standard"),ue(1)):t==="eco_dual"?(ae("filled"),we("A4_DUAL"),H("both"),zt("grayscale"),pt("compact"),je("front_then_back"),Ye(!0),Oe("narrow"),Ut("compact")):t==="front_audit"?(ae("filled"),we("A4"),H("front"),zt("color"),Be(!0),Nt("full"),Xt(!0),Oe("standard"),Re("double")):t==="blank_batch"&&(ae("blank"),A("single"),we("A5"),H("both"),Mt("dotted"),pt("compact"),ue(10))},$t=async()=>{const t=M||"2026/2027",a=Ne.size>0?U:I.filter(i=>{var g;return!((g=i.decennialReview)!=null&&g.trim())});if(a.length!==0){at(!0);try{await Promise.all(a.map(g=>ns(g.id,{decennialReview:t})));const i=new Set(a.map(g=>g.id));re(g=>g.map(z=>i.has(z.id)?{...z,decennialReview:t}:z)),D(`تم إسناد المراجعة العشرية (${t}) لـ ${a.length} بطاقة جرد`,"success")}catch(i){console.error("Bulk decennial review update failed:",i),D("تعذر تحديث المراجعة العشرية جماعياً","error")}finally{at(!1)}}},sr=async t=>{if(Ne.size===0)return;const a=t==="functional"?"جيدة":t==="maintenance"?"تحتاج صيانة":"عاطلة",i=U;if(i.length!==0){at(!0);try{await Promise.all(i.map(z=>ns(z.id,{status:t})));const g=new Set(i.map(z=>z.id));re(z=>z.map(w=>g.has(w.id)?{...w,status:a}:w)),D(`تم تحديث حالة ${i.length} بطاقة إلى «${a}»`,"success")}catch(g){console.error("Bulk status update failed:",g),D("تعذر تحديث حالة البطاقات المحددة","error")}finally{at(!1)}}},It=()=>{const t=G.map(i=>ls(i.serialNumber)).filter(i=>i>0&&i<99999999),a=t.length>0?Math.max(...t)+1:G.length+1;be({serialNumber:String(a).padStart(3,"0"),name:"",type:"other",foundationalInventory:new Date().getFullYear().toString(),decennialReview:M||"2026/2027",totalQuantity:1,price:"",supplier:"",location:"مخبر الوسائل التعليمية",status:"functional",notes:""}),F(!0)},Nr=async t=>{if(t.preventDefault(),!N.name.trim()||!N.serialNumber.trim()){D("يرجى إدخال رقم الجرد العام وتعيين الشيء","warning");return}V(!0);try{const a=Math.max(0,Number(N.totalQuantity)||1),i=await ja({serialNumber:N.serialNumber.trim(),name:N.name.trim(),type:N.type,status:N.status,totalQuantity:a,availableQuantity:N.status==="functional"?a:0,brokenQuantity:N.status==="broken"?a:0,registrationDate:N.foundationalInventory.trim(),foundationalInventory:N.foundationalInventory.trim(),decennialReview:N.decennialReview.trim(),price:N.price.trim(),source:N.supplier.trim(),supplier:N.supplier.trim(),location:N.location.trim(),notes:N.notes.trim()}),g=N.status==="functional"?"جيدة":N.status==="maintenance"?"تحتاج صيانة":"عاطلة";re(z=>[{id:i.id,serialNumber:i.serialNumber||N.serialNumber.trim(),name:i.smartNameAr||i.name||N.name.trim(),foundationalInventory:i.registrationDate||i.foundationalInventory||N.foundationalInventory.trim(),decennialReview:i.decennialReview||N.decennialReview.trim(),totalQuantity:i.totalQuantity??a,supplier:i.source||i.supplier||N.supplier.trim(),price:i.price||N.price.trim(),location:i.location||N.location.trim(),exitDate:i.exitDate||"",status:g,notes:i.notes||N.notes.trim()},...z.filter(w=>w.id!==i.id)]),F(!1),D(`تمت إضافة بطاقة الجرد «${N.name.trim()}» بنجاح`,"success")}catch(a){console.error("Quick add inventory card failed:",a),D("تعذر حفظ بطاقة الجرد الجديدة","error")}finally{V(!1)}},St=t=>{const a=U.findIndex(i=>i.id===t.id);S(a>=0?a:0),rt(t.id),me(t),A("single"),ae("filled"),Ce(!0)},or=()=>{me(null),A("all"),ae("filled"),S(0),Ce(!0)},Ct=()=>{me(null),A("single"),ae("blank"),S(0),Ce(!0)},kr=()=>{me(null),A("single"),ae(I.length>0?"filled":"blank"),S(0),Ce(!0)},Ft=()=>{me(null),A("table"),ae("filled"),S(0),Ce(!0)},_r=()=>{le({title:"سجل بطاقات الجرد العام للوسائل والتجهيزات التعليمية",subtitle:`${$} • ${Gt(p,_)} • السنة الدراسية: ${M||"2026/2027"}`,type:"table",headers:["#","رقم الجرد العام","تعيين الشيء / التجهيز","الجرد التأسيسي","المراجعة العشرية","الكمية","المصدر / الممون","الموقع والمقر","الحالة الوظيفية","ملاحظات"],rows:I.map((t,a)=>[a+1,t.serialNumber,t.name,t.foundationalInventory||"—",t.decennialReview||"—",t.totalQuantity,t.supplier||"—",t.location||"مخبر الوسائل",t.status,t.notes||"—"]),suggestedOrientation:"landscape"})},Lt=()=>{try{const t=U.map((g,z)=>({الرقم:z+1,"رقم الجرد العام":g.serialNumber,"تعيين الشيء":g.name,"الجرد التأسيسي":g.foundationalInventory||"—","المراجعة العشرية":g.decennialReview||"—",الكمية:g.totalQuantity,"سعر الوحدة":g.price||"—","المصدر / الممون":g.supplier||"—","مكان الحفظ والموقع":g.location||"—","الحالة الوظيفية":g.status,ملاحظات:g.notes||"—"})),a=yr.json_to_sheet(t);a["!cols"]=[{wch:8},{wch:16},{wch:32},{wch:16},{wch:16},{wch:10},{wch:14},{wch:26},{wch:22},{wch:16},{wch:28}];const i=yr.book_new();yr.book_append_sheet(i,a,"سجل بطاقات الجرد"),Ws(i,`سجل_بطاقات_الجرد_${p||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.xlsx`),D(`تم تصدير ${U.length} بطاقة إلى Excel بنجاح`,"success")}catch(t){console.error("Excel export error:",t),D("تعذر تصدير ملف Excel","error")}},Rr=()=>{try{const t=Oa(U),a=new Blob([t],{type:"text/csv;charset=utf-8;"}),i=URL.createObjectURL(a),g=document.createElement("a");g.href=i,g.download=`سجل_بطاقات_الجرد_${p||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.csv`,document.body.appendChild(g),g.click(),document.body.removeChild(g),setTimeout(()=>URL.revokeObjectURL(i),1500),D(`تم تصدير ${U.length} بطاقة بصيغة CSV`,"success")}catch(t){console.error("CSV export error:",t),D("تعذر تصدير ملف CSV","error")}},Vt=()=>{try{const t=Z==="blank"?"single":L,a=t==="table";ta({items:U,paperFormat:Y,printSides:X,printScope:t,cardTemplate:Qt,directorate:$||d.institution.directorate,schoolName:p||d.institution.school,commune:_||d.institution.commune||"",academicYear:M||d.institution.academicYear||"2026/2027",includeOfficialHeader:yt,includeQrCode:ne,includeSupervisorStamp:Pe,colorMode:Le,isEconomical:Le==="grayscale",copies:Qe,lineStyle:lt,financialTableHeight:wt,duplexOrder:Ot,qrPayloadMode:vt,includePageFooter:kt,printFontScale:xt,paperMargins:bt,showDualCutLine:Pt,cardBorderStyle:Ht,versoRowDensity:He,orientation:d.layout.orientation,gutterMm:d.layout.gutterMm??0,fontFamily:d.layout.fontFamily||"Cairo",customScalePercent:d.layout.customScalePercent??100,lineHeight:d.layout.lineHeight||"normal",tableStriped:a?d.appearance.tableStriped??!1:!1,compactRows:d.appearance.compactRows??!1,highContrastBorders:d.appearance.highContrastBorders??!1,printBackgrounds:d.appearance.printBackgrounds??!0,watermark:d.appearance.watermark||"none",customWatermarkText:d.appearance.customWatermarkText||"",headerStyle:d.institution.headerStyle||"official",country:d.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية",ministry:d.institution.ministry||"وزارة التربية الوطنية",laboratory:d.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",logoUrl:d.institution.customLogoUrl||"",showRepublicHeader:a?d.institution.showRepublicHeader??!0:!1,showMinistry:a?d.institution.showMinistry??!0:!1,showInstitutionDetails:d.institution.showInstitutionDetails!==!1,showLogo:a?!!d.institution.showLogo:!1,showDate:a?d.institution.showDate??!0:!1,showPrintDateTime:d.appearance.showPrintDateTime??!0,customDisclaimer:"",showSignatures:d.signatures.showSignatures??!0,showEconomist:!0,economistTitle:"المقتصد / مسير المصالح الاقتصادية",showLabManager:d.signatures.showLabManager??!0,labManagerTitle:Kt(fe,d.signatures.labManagerTitle),nazirTitle:d.signatures.nazirTitle||"الناظر (الختم والإمضاء)",showTeacher:d.signatures.showTeacher??!1,teacherTitle:d.signatures.teacherTitle||"الأستاذ المؤطر",showInspector:d.signatures.showInspector??!1,inspectorTitle:d.signatures.inspectorTitle||"مفتش المادة",showPrincipal:d.signatures.showPrincipal??!0,principalTitle:d.signatures.principalTitle||"مدير المؤسسة",reserveStampSpace:d.signatures.reserveStampSpace??!1,includeCardSignatures:!1},`بطاقات_الجرد_${p||"المؤسسة"}_${Y}.html`),D("تم تنزيل ملف بطاقات الجرد الجاهز للطباعة (HTML)","success")}catch(t){console.error("HTML export error:",t),D("تعذر تنزيل بطاقات الجرد بصيغة HTML","error")}},$r=(t=L,a)=>{if(A(t),a)me(a);else if(t==="single"&&ve){const C=U.find(qe=>qe.id===ve);C&&me(C)}else t==="single"&&U[ze]?me(U[ze]):me(null);const i=C=>({...C,fichier:ie.fichier.trim()||void 0,section:ie.section.trim()||void 0,affectation:ie.affectation.trim()||void 0});let g=[];if(Z==="blank")g=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...ie.fichier.trim()?{fichier:ie.fichier.trim()}:{},...ie.section.trim()?{section:ie.section.trim()}:{},...ie.affectation.trim()?{affectation:ie.affectation.trim()}:{}}];else if(t==="table"||t==="all")g=U.map(i);else{const C=ve?U.find(oe=>oe.id===ve):null,qe=a||C||(U[ze]?U[ze]:y||U[0]);g=qe?[i(qe)]:[]}const z=Z==="blank"?"single":t,w=z==="table";return{items:g,paperFormat:Y,printSides:X,printScope:z,cardTemplate:Qt,directorate:$||d.institution.directorate,schoolName:p||d.institution.school,commune:_||d.institution.commune||"",academicYear:M||d.institution.academicYear||"2026/2027",includeOfficialHeader:yt,includeQrCode:ne,includeSupervisorStamp:Pe,colorMode:Le,isEconomical:Le==="grayscale",copies:Qe,lineStyle:lt,financialTableHeight:wt,duplexOrder:Ot,qrPayloadMode:vt,includePageFooter:kt,printFontScale:xt,paperMargins:bt,showDualCutLine:Pt,cardBorderStyle:Ht,versoRowDensity:He,orientation:d.layout.orientation,gutterMm:d.layout.gutterMm??0,fontFamily:d.layout.fontFamily||"Cairo",customScalePercent:d.layout.customScalePercent??100,lineHeight:d.layout.lineHeight||"normal",tableStriped:w?d.appearance.tableStriped??!1:!1,compactRows:d.appearance.compactRows??!1,highContrastBorders:d.appearance.highContrastBorders??!1,printBackgrounds:d.appearance.printBackgrounds??!0,watermark:d.appearance.watermark||"none",customWatermarkText:d.appearance.customWatermarkText||"",headerStyle:d.institution.headerStyle||"official",country:d.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية",ministry:d.institution.ministry||"وزارة التربية الوطنية",laboratory:d.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",logoUrl:d.institution.customLogoUrl||"",showRepublicHeader:w?d.institution.showRepublicHeader??!0:!1,showMinistry:w?d.institution.showMinistry??!0:!1,showInstitutionDetails:d.institution.showInstitutionDetails!==!1,showLogo:w?!!d.institution.showLogo:!1,showDate:w?d.institution.showDate??!0:!1,showPrintDateTime:d.appearance.showPrintDateTime??!0,customDisclaimer:"",showSignatures:d.signatures.showSignatures??!0,showEconomist:!0,economistTitle:"المقتصد / مسير المصالح الاقتصادية",showLabManager:d.signatures.showLabManager??!0,labManagerTitle:Kt(fe,d.signatures.labManagerTitle),nazirTitle:d.signatures.nazirTitle||"الناظر (الختم والإمضاء)",showTeacher:d.signatures.showTeacher??!1,teacherTitle:d.signatures.teacherTitle||"الأستاذ المؤطر",showInspector:d.signatures.showInspector??!1,inspectorTitle:d.signatures.inspectorTitle||"مفتش المادة",showPrincipal:d.signatures.showPrincipal??!0,principalTitle:d.signatures.principalTitle||"مدير المؤسسة",reserveStampSpace:d.signatures.reserveStampSpace??!1,includeCardSignatures:!1}},ht=async(t=L,a)=>{const i=$r(t,a);We(!0);try{await Xs(i)}catch(g){console.warn("Iframe print error, falling back to window.print():",g),setTimeout(()=>{window.print()},100)}finally{We(!1)}},ar=async(t=L,a)=>{const i=$r(t,a);We(!0);try{await ea({...i,standaloneToolbar:!0,autoPrint:!0})}catch(g){console.warn("Standalone tab print error:",g),D("تعذر فتح التبويب المستقل للطباعة","error")}finally{We(!1)}},Et=ut[ze]||ut[0]||y,ot=({field:t})=>W!==t?e.jsx(La,{size:14,className:"opacity-30 group-hover:opacity-100 transition-opacity"}):Ie==="asc"?e.jsx(Ea,{size:14}):e.jsx(os,{size:14});if(xe)return e.jsx("div",{className:"flex items-center justify-center min-h-[400px]",children:e.jsx("div",{className:"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"})});const Dt=L==="single"?y?[y]:Et?[Et]:[]:ut;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"hidden print:block font-sans rtl",dir:"rtl",children:[e.jsx("style",{children:`
            @media print {
              @page {
                ${Y==="A5"?"size: A5 portrait; margin: 4mm;":L==="table"?"size: A4 landscape; margin: 8mm;":"size: A4 portrait; margin: 6mm;"}
              }
              ${L==="table"&&(d.layout.gutterMm??0)>0?`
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
          `}),L==="table"?e.jsxs("div",{className:"w-full text-black",children:[e.jsx("div",{className:"border-b-2 border-black pb-3 mb-4",children:e.jsxs("div",{className:"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 text-xs font-bold leading-tight",children:[e.jsxs("div",{className:"text-right",children:[$,e.jsx("br",{}),Gt(p,_),e.jsx("br",{}),"مخبر العلوم الفيزيائية و العلوم الطبيعية"]}),e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-sm font-black whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("div",{className:"text-xs font-bold",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"text-base font-black mt-1 underline decoration-double",children:"سجل بطاقات الجرد العام للوسائل التعليمية"})]}),e.jsxs("div",{className:"text-left text-xs font-bold",children:["السنة الدراسية: ",M||"2026/2027",e.jsx("br",{}),"تاريخ الطباعة: ",new Date().toLocaleDateString("ar-DZ"),e.jsx("br",{}),"عدد التجهيزات: ",ut.length]})]})}),e.jsxs("table",{className:"w-full border-collapse border-2 border-black text-[9pt]",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-gray-100 font-bold border-b-2 border-black",children:[e.jsx("th",{className:"border border-black p-1 text-center w-8",children:"رقم"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"رقم الجرد"}),e.jsx("th",{className:"border border-black p-1 text-right",children:"تعيين الجهاز / المادة"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"الجرد التأسيسي"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"المراجعة العشرية"}),e.jsx("th",{className:"border border-black p-1 text-center w-12",children:"الكمية"}),e.jsx("th",{className:"border border-black p-1 text-center w-28",children:"الممون / المصدر"}),e.jsx("th",{className:"border border-black p-1 text-center w-20",children:"الحالة"}),e.jsx("th",{className:"border border-black p-1 text-right w-40",children:"ملاحظات"})]})}),e.jsx("tbody",{children:ut.map((t,a)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:a+1}),e.jsx("td",{className:"border border-black p-1 text-center font-black",children:t.serialNumber}),e.jsx("td",{className:"border border-black p-1 text-right font-bold",children:t.name}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.decennialReview||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-semibold",children:t.status}),e.jsx("td",{className:"border border-black p-1 text-right text-[8pt]",children:t.notes||"—"})]},t.id))})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-6 text-center text-xs font-bold mt-8 pt-4 border-t-2 border-black",children:[e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:Kt(fe,d.signatures.labManagerTitle)}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"مدير المؤسسة :"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]})]})]}):e.jsx("div",{children:Dt.map(t=>{var C,qe;const a=Z==="blank"||!((C=t.name)!=null&&C.trim())&&!((qe=t.serialNumber)!=null&&qe.trim()),i=ie.fichier.trim()||(a?"":Vr(t.name)),g=ie.section.trim()||(a?"":"مخبر العلوم / Labo Sciences"),z=ie.affectation.trim()||t.location||"",w=lt==="solid"?"border-solid":"border-dotted";return e.jsxs(it.Fragment,{children:[(X==="both"||X==="front")&&e.jsx("div",{className:`${Y==="A5"?"pcard-a5":"pcard-a4"} pcard-front-wrap`,children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[yt&&e.jsxs("div",{className:"border-b-2 border-[#2b3d22] pb-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.8pt] font-bold",children:[e.jsx("div",{className:"text-right truncate",children:Gt(p,_)}),e.jsx("div",{className:"text-center font-black text-[#2b3d22] whitespace-nowrap",children:d.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"}),e.jsx("div",{className:"text-left truncate",children:"2.6.2"})]}),e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsx("div",{className:"text-[9.5pt] font-black",children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"border border-black px-2.5 py-2 text-[7.5pt] font-bold bg-white flex items-center justify-between gap-2.5",children:[e.jsxs("div",{className:"flex-1 space-y-1.5",children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${w} border-gray-600 text-center font-mono font-black`,children:a?"":t.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${w} border-gray-600 text-center font-mono font-black`,children:a?"":t.decennialReview||""})]})]}),ne&&!a&&e.jsxs("div",{className:"pr-2 flex flex-col items-center justify-center shrink-0",style:{borderRight:"1.5px solid #000000"},children:[e.jsx(us,{value:`DZ-EDU-DIDACTIC:${t.serialNumber}:${t.name}`,size:28}),e.jsx("span",{className:"text-[4.8pt] font-mono font-extrabold",children:"QR"})]})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[22%]",children:["الفهرس",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Fichier"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[24%]",children:["الفرع",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Section"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[26%]",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[28%]",children:["ختم المؤسسة",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Cachet de l'établissement"})]})]})}),e.jsx("tbody",{children:e.jsxs("tr",{children:[e.jsx("td",{className:"border border-black p-1 text-[7pt] font-black h-[38px] align-middle",children:i||"............"}),e.jsx("td",{className:"border border-black p-1 text-[7pt] font-black h-[38px] align-middle",children:g||"............"}),e.jsx("td",{className:"border border-black p-1 text-[9pt] font-black font-mono h-[38px] align-middle",children:a?"............":t.serialNumber}),e.jsx("td",{className:"border border-black p-1 h-[38px] align-middle text-center",children:e.jsx("span",{className:"text-[6pt] text-gray-500",children:"الختم الرسمي / Cachet"})})]})})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center font-black text-[9.5pt]",children:a?e.jsx("div",{className:`w-full border-b ${w} border-gray-600 h-4`}):t.name})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"Spécifications techniques"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center text-[7.5pt] font-semibold",children:a?e.jsx("div",{className:`w-full border-b ${w} border-gray-600 h-4`}):t.notes||""})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["تاريخ الدخول",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:"border border-black p-1 w-[9%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["سعر الوحدة",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"P.U."})]}),e.jsxs("th",{className:"border border-black p-1 w-[16%]",children:["المبلغ",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:"border border-black p-1 w-[23%]",children:["الممون",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:["التخصيص",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!a&&e.jsxs("tr",{className:"border-b border-black font-bold tabular-nums h-6",children:[e.jsx("td",{className:"border border-black p-1",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 font-black",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1",dir:"ltr",children:(()=>{const oe=String(t.price||"").trim(),Te=oe?oe.includes("دج")?oe.replace(/دج/g,"").trim():oe:"";return Te?`${Te} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1 font-black",dir:"ltr",children:(()=>{const oe=String(t.price||"").trim(),Te=oe?oe.includes("دج")?oe.replace(/دج/g,"").trim():oe:"",Yt=Te?Number(Te.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(Yt)&&Yt>0&&t.totalQuantity>0?`${Math.round(Yt*t.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1",children:z||"مخبر الوسائل التعليمية"})]}),[...Array(a?5:4)].map((oe,Te)=>e.jsxs("tr",{className:"border-b border-black h-6",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Te))]})]})]})}),(X==="both"||X==="back")&&e.jsx("div",{className:`${Y==="A5"?"pcard-a5":"pcard-a4"} pcard-back-wrap`,children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsxs("div",{className:"text-[9.5pt] font-black",children:["بطاقة جرد الوسائل التعليمية ",!a&&`(${t.serialNumber})`]}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-1 w-[22%]",children:"التاريخ / Date"}),e.jsx("th",{className:"border border-black p-1 w-[50%]",children:"اسم الموظف المسؤول / Nom de l'agent responsable"}),e.jsx("th",{className:"border border-black p-1 w-[28%]",children:"الإمضاء / Signature"})]})}),e.jsx("tbody",{children:[...Array(Y==="A4"?8:6)].map((oe,Te)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Te))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["التعيين الجديد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(Y==="A4"?6:5)].map((oe,Te)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Te))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Observation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(Y==="A4"?6:5)].map((oe,Te)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Te))})]})]})]})})]},t.id)})})]}),e.jsxs("div",{className:"max-w-7xl mx-auto p-4 md:p-8 bg-surface shadow-2xl rounded-[40px] my-8 font-sans transition-all duration-500 no-print",dir:b.language==="ar"?"rtl":"ltr",children:[e.jsxs("header",{className:"border-b-4 border-double border-primary/20 pb-6 mb-8",children:[e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 text-sm font-bold text-on-surface/85",children:[e.jsxs("div",{className:"space-y-1 text-center md:text-start leading-relaxed",children:[e.jsx("p",{className:"font-black text-on-surface",children:$!=null&&$.trim().startsWith("مديرية")?$.trim():`${s("inventory_cards.directorate_label","مديرية التربية لولاية:")} ${$||""}`.trim()}),e.jsx("p",{className:"font-bold text-on-surface/80",children:Gt(p,_)}),e.jsx("p",{className:"text-xs font-bold text-secondary",children:"مخبر العلوم الفيزيائية و العلوم الطبيعية"})]}),e.jsxs("div",{className:"flex flex-col items-center justify-center text-center order-first md:order-none",children:[e.jsx("p",{className:"text-lg sm:text-xl font-black text-primary tracking-tight whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-sm sm:text-base font-bold text-on-surface/90 mt-0.5",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"mt-3 flex items-center justify-center",children:e.jsx("img",{src:pe,alt:"شعار المؤسسة",referrerPolicy:"no-referrer",onError:()=>te(ss),className:"h-16 w-16 object-contain"})})]}),e.jsxs("div",{className:"space-y-1 text-center md:text-end leading-relaxed",children:[e.jsxs("p",{className:"text-on-surface/80",children:[s("inventory_cards.academic_year","السنة الدراسية:")," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:M||"2026/2027"})]}),e.jsxs("p",{className:"text-xs text-secondary",children:["إجمالي التجهيزات المسجلة:"," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:G.length})]})]})]}),e.jsx("div",{className:"mt-6 pt-5 border-t border-primary/15 text-center",children:e.jsx("h2",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:s("inventory_cards.registry_title","سجل بطاقات الجرد - مخبر الوسائل التعليمية")})})]}),e.jsxs("div",{ref:B,className:"space-y-3 mb-6 no-print",children:[e.jsx("div",{className:"flex flex-wrap items-center justify-between gap-3",children:e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsxs("button",{type:"button",onClick:It,className:"group flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl font-black shadow-sm hover:bg-primary/90 transition-colors text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0",children:[e.jsx(Es,{size:17,className:"group-hover:rotate-90 transition-transform duration-300"}),e.jsx("span",{children:"بطاقة جرد جديدة"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-container-low border border-outline/15",children:[e.jsxs("button",{type:"button",onClick:()=>ht(L),disabled:nt,className:"flex items-center gap-1.5 px-3 py-2 bg-primary/10 hover:bg-primary hover:text-white text-primary rounded-lg font-black text-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"طباعة مباشرة بالإعدادات المحددة",children:[nt?e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin"}):e.jsx(Jt,{size:15}),e.jsx("span",{children:"طباعة"})]}),e.jsxs("button",{type:"button",onClick:()=>ar(L),disabled:nt,className:"flex items-center gap-1.5 px-3 py-2 bg-emerald-600/10 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 rounded-lg font-black text-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"فتح وطباعة بطاقة الوسائل التعليمية في تبويب متصفح مستقل",children:[e.jsx(Bt,{size:15}),e.jsx("span",{children:"تبويب مستقل"})]}),e.jsxs("button",{type:"button",onClick:or,className:"flex items-center gap-1.5 px-3 py-2 text-on-surface/85 hover:bg-surface hover:text-primary rounded-lg font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",title:"معاينة نموذج البطاقة وتنسيقها في نافذة مخصصة",children:[e.jsx(Or,{size:15}),e.jsx("span",{children:"معاينة"})]}),e.jsxs("button",{type:"button",onClick:()=>Me(t=>!t),"aria-expanded":_e,className:j("flex items-center gap-1.5 px-3 py-2 rounded-lg font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",_e?"bg-amber-600 text-white":"text-on-surface/85 hover:bg-surface hover:text-primary"),title:"فتح وإغلاق لوحة خيارات وإعدادات الطباعة الرسمية",children:[e.jsx(cs,{size:15}),e.jsx("span",{children:"خيارات الطباعة"}),e.jsxs("span",{className:j("text-[10px] font-mono opacity-75",_e?"text-white":"text-primary"),children:["(",Y,")"]})]}),e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-expanded":f==="templates",onClick:()=>l(t=>t==="templates"?null:"templates"),className:j("flex items-center gap-1.5 px-3 py-2 rounded-lg font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",f==="templates"?"bg-surface text-primary shadow-xs":"text-on-surface/85 hover:bg-surface hover:text-primary"),title:"نماذج البطاقات والسجلات الرسمية",children:[e.jsx(fr,{size:15}),e.jsx("span",{children:"النماذج"}),e.jsx(os,{size:13,className:j("transition-transform",f==="templates"&&"rotate-180")})]}),f==="templates"&&e.jsxs("div",{role:"menu",className:"absolute start-0 mt-2 w-72 bg-surface border border-outline/20 rounded-2xl shadow-xl p-1.5 z-30 space-y-1",children:[e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),kr()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-primary flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(fr,{size:15,className:"shrink-0"}),e.jsxs("div",{children:[e.jsx("div",{children:"طباعة بطاقات الجرد الرسمية"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"معاينة وإعدادات نموذج 2.6.2"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),ar(L==="table"?"single":L)},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-emerald-500/10 text-xs font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(Bt,{size:15,className:"shrink-0"}),e.jsxs("div",{children:[e.jsx("div",{children:"طباعة بطاقة الوسائل في تبويب مستقل"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"فتح وطباعة في تبويب متصفح خارجي مستقل"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),Ct()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(qr,{size:15,className:"shrink-0 text-amber-600"}),e.jsxs("div",{children:[e.jsx("div",{children:"استمارة فارغة للملء اليدوي"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"بأسطر منقطة أو متصلة للطباعة الورقية"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),_r()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(gr,{size:15,className:"shrink-0 text-secondary"}),e.jsxs("div",{children:[e.jsx("div",{children:"معاينة السجل الموحدة (A4 أفقي)"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"جدول الجرد العام الرسمي مع التوقيعات"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),tr(as.QR_PRINT_CENTER)},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors border-t border-outline/10 mt-1 pt-2",children:[e.jsx(bs,{size:15,className:"shrink-0 text-primary"}),e.jsxs("div",{children:[e.jsx("div",{children:"مركز طباعة ملصقات QR"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"توليد ملصقات الترقيم للرفوف والأجهزة"})]})]})]})]})]}),e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-expanded":f==="export",onClick:()=>l(t=>t==="export"?null:"export"),className:j("flex items-center gap-2 px-3.5 py-2.5 rounded-xl border font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",f==="export"?"bg-emerald-700 text-white border-emerald-700":"bg-surface-container-low hover:bg-surface-container text-emerald-800 dark:text-emerald-300 border-emerald-500/30"),title:"خيارات التصدير وجدول الطباعة",children:[e.jsx(ds,{size:15}),e.jsx("span",{children:"تصدير"}),e.jsx(os,{size:13,className:j("transition-transform",f==="export"&&"rotate-180")})]}),f==="export"&&e.jsxs("div",{role:"menu",className:"absolute start-0 mt-2 w-72 bg-surface border border-outline/20 rounded-2xl shadow-xl p-1.5 z-30 space-y-1",children:[e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),Lt()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(gr,{size:15,className:"shrink-0"}),e.jsxs("div",{children:[e.jsx("div",{children:"تصدير Excel (.xlsx)"}),e.jsxs("div",{className:"text-[10px] font-medium text-on-surface/55",children:["جدول منسق يشمل ",U.length," تجهيز"]})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),Rr()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(ds,{size:15,className:"shrink-0 text-primary"}),e.jsxs("div",{children:[e.jsx("div",{children:"تصدير CSV (UTF-8)"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"متوافق مع Excel وبرامج الجداول"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),Vt()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(Ta,{size:15,className:"shrink-0 text-amber-600"}),e.jsxs("div",{children:[e.jsx("div",{children:"تنزيل بطاقات الطباعة (HTML)"}),e.jsxs("div",{className:"text-[10px] font-medium text-on-surface/55",children:["ملف مستقل للطباعة أو الأرشفة (",Y,")"]})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{l(null),Ft()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors border-t border-outline/10 mt-1 pt-2",children:[e.jsx(Jt,{size:15,className:"shrink-0 text-secondary"}),e.jsxs("div",{children:[e.jsx("div",{children:"طباعة السجل كجدول (A4 أفقي)"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"معاينة جدول السجل داخل النافذة"})]})]})]})]}),e.jsxs("button",{type:"button",onClick:()=>tr(as.EQUIPMENT),className:"flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 hover:text-primary border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",title:"الانتقال إلى سجل الوسائل التعليمية الشامل لإدارة التجهيزات والصيانة",children:[e.jsx(Bt,{size:14}),e.jsx("span",{children:"سجل الوسائل التعليمية"})]})]})}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center",children:[e.jsxs("div",{className:"relative md:col-span-5 group",children:[e.jsx(Pa,{className:j("absolute top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors",b.language==="ar"?"right-3.5":"left-3.5"),size:16}),e.jsx("input",{type:"text",placeholder:s("inventory_cards.search_placeholder","بحث بالرقم، التعيين، الممون أو الموقع..."),className:j("w-full py-2.5 bg-surface-container-low border border-outline/15 focus:border-primary/40 focus:bg-surface rounded-xl font-bold text-xs transition-all outline-none",b.language==="ar"?"pr-10 pl-3":"pl-10 pr-3"),value:K,onChange:t=>se(t.target.value)})]}),e.jsxs("div",{className:"md:col-span-3 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(_a,{size:14,className:"text-primary shrink-0"}),e.jsxs("select",{"aria-label":"فرز السجل",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:`${W}_${Ie}`,onChange:t=>{const a=t.target.value,[i,g]=a.split("_");Ae(i),Ze(g)},children:[e.jsx("option",{value:"serialNumber_asc",children:"ترتيب: رقم الجرد (1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"ترتيب: رقم الجرد (99 ← 1)"}),e.jsx("option",{value:"name_asc",children:"ترتيب: التسمية (أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"ترتيب: التسمية (ي ← أ)"}),e.jsx("option",{value:"foundationalInventory_desc",children:"ترتيب: الجرد التأسيسي (الأحدث)"}),e.jsx("option",{value:"foundationalInventory_asc",children:"ترتيب: الجرد التأسيسي (الأقدم)"}),e.jsx("option",{value:"totalQuantity_desc",children:"ترتيب: الكمية (الأكبر)"}),e.jsx("option",{value:"totalQuantity_asc",children:"ترتيب: الكمية (الأصغر)"}),e.jsx("option",{value:"supplier_asc",children:"ترتيب: الممون"}),e.jsx("option",{value:"status_asc",children:"ترتيب: الحالة"})]})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(Zs,{size:14,className:"text-primary/70 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الممون",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:O,onChange:t=>T(t.target.value),children:[e.jsx("option",{value:"all",children:"كل الممونين"}),jr.map(t=>e.jsx("option",{value:t,children:t},t))]})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center gap-1.5",children:[e.jsxs("div",{className:"flex-1 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(Ra,{size:14,className:"text-primary/70 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الموقع",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:m,onChange:t=>c(t.target.value),children:[e.jsx("option",{value:"all",children:"كل المواقع"}),ee.map(t=>e.jsx("option",{value:t,children:t},t))]})]}),wr&&e.jsx("button",{type:"button",onClick:Ue,className:"px-2.5 py-2 rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 text-xs font-black cursor-pointer whitespace-nowrap shrink-0",title:"مسح جميع الفلاتر",children:"مسح"})]})]})]}),e.jsx(Hr,{children:_e&&e.jsx(Tr.div,{initial:{opacity:0,height:0,y:-10},animate:{opacity:1,height:"auto",y:0},exit:{opacity:0,height:0,y:-10},transition:{duration:.25},className:"overflow-hidden mb-8 no-print",children:e.jsxs("div",{className:"bg-gradient-to-br from-surface-container-low to-surface-container p-5 md:p-6 rounded-3xl border-2 border-amber-500/30 shadow-xl space-y-5",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25",children:e.jsx(cs,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-base font-black text-primary",children:"لوحة خيارات وإعدادات الطباعة الذكية"}),e.jsxs("p",{className:"text-xs text-on-surface/65 font-medium mt-0.5 tabular-nums",children:[Q.paperLabel," (",Q.dimensionsMm,")"," · ",Ne.size>0?`نطاق مخصص: ${U.length} تجهيز`:`${U.length} تجهيز جاهز`," · ",Xe.pagesCount," صفحة (",Xe.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>Rt("official_a5"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A5 رسمي"}),e.jsx("button",{type:"button",onClick:()=>Rt("eco_dual"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>Rt("front_audit"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"مراجعة أمامية + QR شامل"}),e.jsx("button",{type:"button",onClick:()=>Rt("blank_batch"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-amber-500/15 hover:text-amber-800 border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"10 استمارات فارغة"}),e.jsxs("button",{type:"button",onClick:J,className:"px-3 py-1.5 rounded-lg text-xs font-black bg-surface hover:bg-surface-container text-primary border border-primary/20 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"فتح إعدادات الطباعة العامة للمؤسسة والشعار",children:[e.jsx(Ia,{size:14}),e.jsx("span",{children:"إعدادات المؤسسة"})]}),e.jsx("button",{type:"button",onClick:()=>Me(!1),className:"p-2 rounded-xl text-on-surface/50 hover:text-on-surface hover:bg-surface transition-colors cursor-pointer",title:"إخفاء لوحة خيارات الطباعة",children:e.jsx(ps,{size:18})})]})]}),e.jsx("div",{role:"tablist","aria-label":"تبويبات خيارات الطباعة",className:"grid grid-cols-2 sm:grid-cols-4 gap-2 bg-surface p-1.5 rounded-2xl border border-outline/15",children:[{id:"scope_paper",label:"1. النطاق ومقاس الورق",sub:`${Q.dimensionsMm}`,icon:Ur},{id:"appearance",label:"2. المظهر والحبر والخطوط",sub:`${Le==="color"?"ملون":Le==="grayscale"?"رمادي":"أبيض/أسود"} · ${Q.financeRowHeightPx[wt]}px`,icon:Ds},{id:"auth",label:"3. التوثيق والختم والترقيم",sub:ne?`QR ${Q.qrSizePx}px`:"بدون QR",icon:Bs},{id:"fields",label:"4. تخصيص حقول البطاقة",sub:ie.fichier||ie.section||ie.affectation?"مخصص":"تلقائي",icon:qr}].map(t=>{const a=t.icon,i=_t===t.id;return e.jsx("button",{type:"button",role:"tab","aria-selected":i,onClick:()=>st(t.id),className:j("px-3 py-2.5 rounded-xl text-right transition-all flex items-center justify-between gap-2 cursor-pointer border",i?"bg-primary text-white border-primary shadow-sm":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:e.jsxs("div",{className:"flex items-center gap-2 min-w-0",children:[e.jsx(a,{size:15,className:"shrink-0"}),e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{className:"text-xs font-black truncate",children:t.label}),e.jsx("div",{className:j("text-[10px] font-mono truncate",i?"text-white/80":"text-on-surface/55"),children:t.sub})]})]})},t.id)})}),_t==="scope_paper"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Ur,{size:14}),e.jsx("span",{children:"نطاق الطباعة وتصفية التجهيزات:"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60",children:[I.length," تجهيز"]})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"all",label:`البطاقات المعروضة (${I.length})`,icon:is},{id:"single",label:"بطاقة تجهيز محددة",icon:fr},{id:"table",label:"جدول السجل العام (A4 أفقي)",icon:gr}].map(t=>e.jsxs("button",{type:"button",onClick:()=>{A(t.id),t.id==="table"&&(ae("filled"),we("A4")),t.id==="single"&&!ve&&I[0]&&rt(I[0].id)},className:j("w-full p-2.5 rounded-xl text-right text-xs font-black border transition-all flex items-center justify-between cursor-pointer",L===t.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(t.icon,{size:14}),e.jsx("span",{children:t.label})]}),L===t.id&&e.jsx(ms,{size:14})]},t.id))}),L==="single"&&Z==="filled"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("label",{className:"text-[11px] font-bold text-on-surface/70 block",children:"اختر التجهيز من القائمة:"}),e.jsx("select",{value:ve||((Sr=I[0])==null?void 0:Sr.id)||"",onChange:t=>{rt(t.target.value);const a=I.find(i=>i.id===t.target.value);a&&me(a)},className:"w-full p-2 bg-surface-container-low rounded-xl border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer",children:I.map((t,a)=>e.jsxs("option",{value:t.id,children:[t.serialNumber," — ",t.name," (",t.totalQuantity,")"]},t.id||a))})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"تصفية التجهيزات حسب الحالة:"}),e.jsx("div",{className:"grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]",children:[{id:"all",label:`الكل (${G.length})`},{id:"functional",label:`جيدة (${de.good})`},{id:"maintenance",label:`صيانة (${de.maintenance})`},{id:"broken",label:`عاطلة (${de.broken})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Tt(t.id),className:j("py-1.5 px-2 rounded-lg font-bold border transition-all text-center cursor-pointer",he===t.id?"bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/60"),children:t.label},t.id))})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[Q.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"pb-1 border-b border-outline/10 flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(fr,{size:14}),e.jsx("span",{children:"مقاس الورق والوجهين:"})]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:Q.dimensionsMm})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"A5",label:"A5 قياسي (148×210 mm)",desc:"المقاس الرسمي المعتمد للبطاقة الفردية"},{id:"A4",label:"A4 كامل (210×297 mm)",desc:"صفحة كاملة بخط وجداول موسعة"},{id:"A4_DUAL",label:"A4 مزدوج (بطاقتان/ورقة)",desc:"بطاقتان A5 في الورقة مع خط قص"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>we(t.id),className:j("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",Y===t.id?"bg-primary/10 border-primary text-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),Y===t.id&&e.jsx(ms,{size:14})]}),e.jsx("p",{className:"text-[10px] text-on-surface/50 font-medium mt-0.5",children:t.desc})]},t.id))}),e.jsxs("div",{className:"grid grid-cols-2 gap-2 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"أوجه الطباعة:"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"both",label:"الوجهان"},{id:"front",label:"الأمامي"},{id:"back",label:"الخلفي"}].map(t=>e.jsx("button",{type:"button",onClick:()=>H(t.id),className:j("py-1.5 px-1 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",X===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"عدد النسخ:"}),e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>ue(t=>Math.max(1,t-1)),className:"w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"-"}),e.jsx("span",{className:"flex-1 text-center font-mono font-black text-xs",children:Qe}),e.jsx("button",{type:"button",onClick:()=>ue(t=>Math.min(99,t+1)),className:"w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"+"})]})]})]})]}):e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(gr,{size:14}),e.jsxs("span",{children:["تخطيط جدول السجل العام (",Q.dimensionsMm,"):"]})]}),e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1.5 text-[11px]",children:[e.jsx("div",{className:"font-black text-primary",children:"مقاس A4 أفقي (Landscape)"}),e.jsx("p",{className:"text-on-surface/70 leading-relaxed",children:"يطبع الأعمدة التسعة الظاهرة في سجل الصفحة وفق الترتيب والبحث الحالي."}),e.jsxs("div",{className:"pt-1 font-bold text-on-surface/80",children:["عدد السطور الجاهزة: ",e.jsx("span",{className:"font-mono text-primary",children:I.length})," سطر"]})]})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/75",children:["هوامش الورقة (نسبة لـ ",Q.paperLabel,"):"]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:Q.marginMm[bt]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"narrow",label:"ضيق"},{id:"standard",label:"قياسي"},{id:"wide",label:"واسع"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>Oe(t.id),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",bt===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:[t.label," (",Q.marginMm[t.id],")"]},t.id))})]}),Q.supportsCutLine&&e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-primary/5 border border-primary/20 text-xs font-bold text-primary cursor-pointer",children:[e.jsx("span",{children:"إظهار خط القص الفاصل بين البطاقتين (A5)"}),e.jsx("input",{type:"checkbox",checked:Pt,onChange:t=>Ye(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]}),_t==="appearance"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Ds,{size:14}),e.jsx("span",{children:"نمط التعبئة والألوان:"})]}),Q.supportsCardOptions&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>ae("filled"),className:j("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",Z==="filled"?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"معبأة من السجل"}),e.jsx("button",{type:"button",onClick:()=>ae("blank"),className:j("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",Z==="blank"?"bg-amber-600 text-white border-amber-600":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"استمارة فارغة"})]}),Q.supportsCardOptions&&Z==="blank"&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>Mt("dotted"),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",lt==="dotted"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>Mt("solid"),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",lt==="solid"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر متصلة (___)"})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"color",label:"ملون رسمي",badge:"عالي الجودة"},{id:"grayscale",label:"تدرج رمادي (اقتصادي)",badge:"Eco"},{id:"bw",label:"أبيض وأسود للنسخ",badge:"نسخ سريع"}].map(t=>e.jsx("button",{type:"button",onClick:()=>zt(t.id),className:j("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",Le===t.id?"bg-amber-500/15 border-amber-600 text-amber-900 dark:text-amber-200 shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),e.jsx("span",{className:"text-[9px] px-1.5 py-0.5 rounded bg-surface border border-outline/10 font-bold",children:t.badge})]})},t.id))})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary block",children:["الأحجام والخطوط المتناسبة مع (",Q.paperLabel,"):"]}),Q.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("div",{className:"flex items-center justify-between text-[11px] font-bold",children:e.jsx("span",{children:"نمط الإطار الخارجي للبطاقة:"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"classic",label:"كلاسيكي"},{id:"double",label:"مزدوج رسمي"},{id:"minimal",label:"خفيف 1px"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Re(t.id),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",Ht===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"مقياس خط البطاقة:"}),e.jsxs("span",{className:"font-mono text-primary",children:[(Q.baseFontPt*(xt==="compact"?.93:xt==="large"?1.08:1)).toFixed(1),"pt"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(t=>e.jsx("button",{type:"button",onClick:()=>er(t.id),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",xt===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"ارتفاع صفوف القيد المالي (5 صفوف):"}),e.jsxs("span",{className:"font-mono text-primary",children:[Q.financeRowHeightPx[wt],"px"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>pt(t.id),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",wt===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:[t.label," (",Q.financeRowHeightPx[t.id],"px)"]},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"كثافة أسطر الظهر الخلفي (Verso):"}),e.jsxs("span",{className:"font-mono text-primary",children:[Q.versoRows[He].priseEnCharge,"+",Q.versoRows[He].affectation,"+",Q.versoRows[He].reforme," سطر"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"مكثف"},{id:"standard",label:"قياسي"},{id:"spacious",label:"مريح"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Ut(t.id),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",He===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]})]}):e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 text-xs text-on-surface/75 leading-relaxed",children:["في وضع ",e.jsx("b",{children:"جدول السجل العام"})," يتم ضبط عرض الأعمدة وارتفاع الصفوف تلقائياً على صفحة A4 أفقية مع إمكانية تغيير نمط الألوان والهوامش."]})]})]}),_t==="auth"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Bs,{size:14}),e.jsx("span",{children:"عناصر التوثيق والرمز المربع:"})]}),Q.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"الترويسة الرسمية للمؤسسة"}),e.jsx("input",{type:"checkbox",checked:yt,onChange:t=>At(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(bs,{size:14,className:"text-primary"}),e.jsxs("span",{children:["رمز QR (يسار الترويسة العلوية) · ",Q.qrSizePx,"px"]})]}),e.jsx("input",{type:"checkbox",checked:ne,onChange:t=>Be(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),ne&&e.jsxs("div",{className:"flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/75",children:"تفاصيل بيانات QR:"}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Nt("short"),className:j("px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",vt==="short"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"مختصر"}),e.jsx("button",{type:"button",onClick:()=>Nt("full"),className:j("px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",vt==="full"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"شامل"})]})]})]}):e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary transition-colors cursor-pointer",children:[e.jsx("span",{children:"تضمين خانة الناظر (الختم والإمضاء)"}),e.jsx("input",{type:"checkbox",checked:Pe,onChange:t=>gt(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"الترقيم وترتيب الوجهين:"}),Q.supportsDuplexOrdering&&X==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface-container-low space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/75 block",children:"ترتيب الوجهين (للطباعة اليدوية أو الآلية):"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>je("interleaved"),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",Ot==="interleaved"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>je("front_then_back"),className:j("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",Ot==="front_then_back"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"يدوي (أمام ← خلف)"})]})]}),e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:kt,onChange:t=>Xt(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]}),_t==="fields"&&e.jsxs("div",{role:"tabpanel",className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black text-primary",children:"تعبئة افتراضية لشريط الترقيم والتخصيص (اختياري):"}),e.jsx("button",{type:"button",onClick:()=>jt({fichier:"",section:"",affectation:""}),className:"text-xs font-bold text-on-surface/60 hover:text-error cursor-pointer",children:"إعادة ضبط الحقول"})]}),L==="table"?e.jsx("p",{className:"text-xs text-on-surface/65",children:"هذه الحقول مخصصة لنماذج بطاقات الوسائل التعليمية الفردية والمزدوجة (A5 / A4 / A4 مزدوج)."}):e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier (اختياري)",value:ie.fichier,onChange:t=>jt(a=>({...a,fichier:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section (اختياري)",value:ie.section,onChange:t=>jt(a=>({...a,section:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation (اختياري)",value:ie.affectation,onChange:t=>jt(a=>({...a,affectation:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"})]})]}),e.jsxs("div",{className:"pt-4 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>{S(0),Ce(!0)},className:"px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0",children:[e.jsx(Or,{size:14}),e.jsx("span",{children:"معاينة وتنسيق نموذج الطباعة"})]}),e.jsxs("button",{type:"button",onClick:()=>ht(L),disabled:nt,className:"px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",children:[nt?e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}):e.jsx(Jt,{size:14}),e.jsx("span",{children:"طباعة فورية بالإعدادات الحالية"})]}),e.jsxs("button",{type:"button",onClick:()=>ar(L),disabled:nt,className:"px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",children:[e.jsx(Bt,{size:14}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:()=>Rt("official_a5"),className:"px-3 py-2 rounded-xl bg-surface hover:bg-surface-container text-on-surface/75 border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"إعادة ضبط الافتراضي"})]}),e.jsxs("div",{className:"text-xs font-bold text-on-surface/60 tabular-nums",children:[Z==="blank"?"استمارة فارغة":`${U.length} تجهيز`," · ",Xe.pagesCount," صفحة (",Xe.sheetsNeeded," ورقة) · ",L==="table"?"جدول A4 أفقي":`بطاقة الوسائل (${Y})`]})]})]})})}),e.jsx("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6 no-print",children:[{id:"all",label:s("inventory_cards.stat_total","إجمالي بطاقات الجرد"),sub:e.jsxs(e.Fragment,{children:["اكتمال البيانات: ",e.jsxs("span",{dir:"ltr",className:"font-mono",children:[de.completionRate,"%"]})]}),value:de.total,tone:"text-primary",icon:is},{id:"functional",label:s("inventory_cards.stat_good","في حالة جيدة"),sub:"تجهيزات صالحة للاستعمال",value:de.good,tone:"text-emerald-600 dark:text-emerald-400",icon:xs},{id:"maintenance",label:s("inventory_cards.stat_maintenance","تحتاج صيانة"),sub:"تتطلب فحصاً أو تصليحاً",value:de.maintenance,tone:"text-amber-600 dark:text-amber-400",icon:xs},{id:"broken",label:s("inventory_cards.stat_broken","عاطلة / مفقودة"),sub:`${de.incomplete} بطاقة ناقصة البيانات`,value:de.broken,tone:"text-rose-600 dark:text-rose-400",icon:Fa}].map(t=>{const a=he===t.id;return e.jsxs("button",{type:"button",onClick:()=>Tt(t.id),className:j("text-right p-4 rounded-2xl border transition-all cursor-pointer",a?"bg-primary/[0.06] border-primary shadow-sm":"bg-surface-container-low border-outline/15 hover:border-primary/35"),children:[e.jsxs("div",{className:"flex justify-between items-center mb-1.5",children:[e.jsx("span",{className:"text-xs font-black text-on-surface/70",children:t.label}),e.jsx(t.icon,{size:17,className:j("shrink-0",t.tone)})]}),e.jsx("div",{className:j("text-2xl font-black tabular-nums",t.tone),children:t.value}),e.jsx("div",{className:"text-[11px] font-bold text-on-surface/55 mt-1 tabular-nums",children:t.sub})]},t.id)})}),e.jsxs("div",{className:"mb-4 space-y-3 no-print",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 p-3 bg-surface-container-low rounded-2xl border border-outline/10",children:[e.jsx("div",{className:"flex flex-wrap items-center gap-1 bg-surface p-1 rounded-xl border border-outline/10",children:[{id:"all",label:`الكل (${de.total})`},{id:"functional",label:`جيدة (${de.good})`},{id:"maintenance",label:`صيانة (${de.maintenance})`},{id:"broken",label:`عاطلة (${de.broken})`},{id:"incomplete",label:`بيانات ناقصة (${de.incomplete})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>Tt(t.id),className:j("px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums",he===t.id?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"),children:t.label},t.id))}),e.jsxs("div",{className:"flex flex-wrap items-center gap-3 text-xs text-on-surface/75 font-bold tabular-nums",children:[e.jsxs("span",{children:["الوحدات: ",e.jsx("strong",{className:"text-primary font-mono",children:de.totalUnits})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["القيمة: ",e.jsx("strong",{className:"text-primary font-mono",children:de.totalValue>0?`${Math.round(de.totalValue).toLocaleString("ar-DZ")} دج`:"—"})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["الطباعة: ",e.jsxs("strong",{className:"text-primary font-mono",children:[Xe.pagesCount," ص / ",Xe.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-outline/10 shrink-0",children:[e.jsx("button",{type:"button",onClick:()=>dt("compact"),className:j("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",ye==="compact"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"جدول مضغوط"}),e.jsx("button",{type:"button",onClick:()=>dt("comfortable"),className:j("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",ye==="comfortable"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"مريح"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface rounded-2xl border border-outline/10 text-xs",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"font-black text-primary tabular-nums",children:Ne.size>0?`تم تحديد ${Ne.size} تجهيز`:"تحديد ذكي للطباعة السريعة:"}),e.jsx("button",{type:"button",onClick:()=>qt("functional"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-primary/10 text-on-surface/80 hover:text-primary font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"الصالحة فقط"}),e.jsx("button",{type:"button",onClick:()=>qt("attention"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-amber-500/15 text-on-surface/80 hover:text-amber-800 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"تحتاج صيانة / عاطلة"}),e.jsxs("button",{type:"button",onClick:()=>qt("incomplete"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-rose-500/10 text-on-surface/80 hover:text-rose-700 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:["ناقصة البيانات (",de.incomplete,")"]}),Ne.size>0&&e.jsx("button",{type:"button",onClick:()=>qt("clear"),className:"px-2.5 py-1 rounded-lg text-on-surface/60 hover:text-error font-bold cursor-pointer whitespace-nowrap shrink-0",children:"إلغاء التحديد"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[de.incomplete>0&&e.jsx("button",{type:"button",onClick:$t,disabled:mt,className:"px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-primary/20 font-black transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"إسناد سنة المراجعة العشرية الحالية للتجهيزات المحددة أو التي ينقصها تاريخ المراجعة",children:mt?"جاري التحديث...":`إسناد المراجعة العشرية (${M||"2026/2027"})`}),Ne.size>0&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-0.5 rounded-lg border border-outline/15",children:[e.jsx("span",{className:"px-2 text-[11px] font-bold text-on-surface/60",children:"تعيين الحالة:"}),e.jsx("button",{type:"button",disabled:mt,onClick:()=>sr("functional"),className:"px-2 py-1 rounded-md text-[11px] font-black text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15 cursor-pointer disabled:opacity-50",children:"جيدة"}),e.jsx("button",{type:"button",disabled:mt,onClick:()=>sr("maintenance"),className:"px-2 py-1 rounded-md text-[11px] font-black text-amber-700 dark:text-amber-400 hover:bg-amber-500/15 cursor-pointer disabled:opacity-50",children:"صيانة"}),e.jsx("button",{type:"button",disabled:mt,onClick:()=>sr("broken"),className:"px-2 py-1 rounded-md text-[11px] font-black text-rose-700 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer disabled:opacity-50",children:"عاطلة"})]}),e.jsxs("button",{type:"button",onClick:or,className:"px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0",children:[e.jsx(Or,{size:13}),e.jsxs("span",{children:["معاينة المحدد (",U.length,")"]})]}),e.jsxs("button",{type:"button",onClick:()=>ht("all"),disabled:nt,className:"px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50",children:[e.jsx(Jt,{size:13}),e.jsxs("span",{children:["طباعة المحدد (",U.length,")"]})]})]})]})]})]}),e.jsx("div",{className:j("overflow-auto rounded-2xl border border-primary/15 shadow-sm bg-surface",ye==="compact"?"max-h-[440px]":"max-h-[600px]"),children:e.jsxs("table",{className:"w-full border-collapse",children:[e.jsx("thead",{className:"sticky top-0 z-10 shadow-xs",children:e.jsxs("tr",{className:"bg-primary text-white",children:[e.jsx("th",{className:j("text-center border-l border-white/10 w-[40px]",ye==="compact"?"py-2 px-1.5":"p-3"),children:e.jsx("input",{type:"checkbox",checked:I.length>0&&I.every(t=>Ne.has(t.id)),onChange:et,className:"rounded border-white/40 text-amber-500 focus:ring-0 h-3.5 w-3.5 cursor-pointer",title:"تحديد / إلغاء تحديد جميع العناصر الظاهرة"})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[44px] cursor-pointer group transition-colors",ye==="compact"?"py-2 px-1.5":"p-3",W==="index"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("index"),title:"الترتيب حسب الرقم التسلسلي",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_index","رقم"),e.jsx(ot,{field:"index"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-[115px] transition-colors",ye==="compact"?"py-2 px-2":"p-3",W==="serialNumber"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("serialNumber"),title:"انقر للترتيب حسب رقم الجرد (1 ← 99 / 99 ← 1)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_serial","رقم الجرد"),e.jsx(ot,{field:"serialNumber"})]})}),e.jsx("th",{className:j("font-black text-xs uppercase tracking-wider border-l border-white/10 w-[23%] text-center cursor-pointer group transition-colors",ye==="compact"?"py-2 px-2":"p-3",W==="name"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("name"),title:"انقر للترتيب أبجدياً حسب تعيين الشيء (أ ← ي / ي ← أ)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_name","تعيين الشيء"),e.jsx(ot,{field:"name"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",ye==="compact"?"py-2 px-2":"p-3",W==="foundationalInventory"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("foundationalInventory"),title:"انقر للترتيب حسب تاريخ الجرد التأسيسي (الأحدث أولاً / الأقدم)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_foundational","الجرد التأسيسي"),e.jsx(ot,{field:"foundationalInventory"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",ye==="compact"?"py-2 px-2":"p-3",W==="decennialReview"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("decennialReview"),title:"انقر للترتيب حسب المراجعة العشرية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_decennial","المراجعة العشرية"),e.jsx(ot,{field:"decennialReview"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-16 transition-colors",ye==="compact"?"py-2 px-1.5":"p-3",W==="totalQuantity"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("totalQuantity"),title:"انقر للترتيب حسب الكمية (من الأكبر إلى الأصغر / من الأصغر إلى الأكبر)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_quantity","الكمية"),e.jsx(ot,{field:"totalQuantity"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",ye==="compact"?"py-2 px-2":"p-3",W==="supplier"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("supplier"),title:"انقر للترتيب حسب الممون",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_supplier","الممون"),e.jsx(ot,{field:"supplier"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-24 transition-colors",ye==="compact"?"py-2 px-1.5":"p-3",W==="status"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("status"),title:"انقر للترتيب حسب الحالة الوظيفية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_status","الحالة"),e.jsx(ot,{field:"status"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[13%] cursor-pointer group transition-colors",ye==="compact"?"py-2 px-2":"p-3",W==="notes"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ge("notes"),title:"انقر للترتيب حسب الملاحظات",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_notes","ملاحظات"),e.jsx(ot,{field:"notes"})]})}),e.jsx("th",{className:j("text-center font-black text-xs uppercase tracking-wider no-print w-[112px]",ye==="compact"?"py-2 px-1.5":"p-3"),children:s("common.actions","الطباعة")})]})}),e.jsx("tbody",{children:I.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:11,className:"py-10 text-center text-sm font-bold text-on-surface/55",children:"لا توجد تجهيزات مطابقة للتصفية الحالية. جرّب مسح البحث أو اختيار «الكل»."})}):I.map((t,a)=>{const i=Ne.has(t.id),g=Ee(t),z=ye==="compact"?"py-1.5 px-1.5":"p-2.5";return e.jsxs("tr",{className:j("border-b border-primary/5 hover:bg-primary/[0.03] transition-colors group",i&&"bg-primary/[0.06]"),children:[e.jsx("td",{className:j(z,"text-center border-l border-primary/5"),children:e.jsx("input",{type:"checkbox",checked:i,onChange:()=>vr(t.id),className:"rounded border-outline/40 text-primary focus:ring-0 h-3.5 w-3.5 cursor-pointer"})}),e.jsx("td",{className:j(z,"text-center font-bold text-xs text-on-surface/45 border-l border-primary/5 font-mono tabular-nums"),children:a+1}),e.jsx("td",{className:j(z,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.serialNumber,onChange:w=>Fe(t.id,"serialNumber",w.target.value)})}),e.jsx("td",{className:j(z,"border-l border-primary/5"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.name,onChange:w=>Fe(t.id,"name",w.target.value)}),g&&e.jsx("span",{className:"text-[9px] font-black text-amber-700 shrink-0",title:"تنقصه بيانات (الجرد التأسيسي / المراجعة / الممون / الموقع)",children:"ناقص"})]})}),e.jsx("td",{className:j(z,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"الجرد التأسيسي",value:t.foundationalInventory,onChange:w=>Fe(t.id,"foundationalInventory",w.target.value)})}),e.jsx("td",{className:j(z,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"المراجعة العشرية",value:t.decennialReview,onChange:w=>Fe(t.id,"decennialReview",w.target.value)})}),e.jsx("td",{className:j(z,"border-l border-primary/5"),children:e.jsx("input",{type:"number",className:"w-12 bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.totalQuantity,onChange:w=>Fe(t.id,"totalQuantity",parseInt(w.target.value)||0)})}),e.jsx("td",{className:j(z,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs text-center transition-all",placeholder:"الممون",value:t.supplier,onChange:w=>Fe(t.id,"supplier",w.target.value)})}),e.jsx("td",{className:j(z,"border-l border-primary/5"),children:e.jsxs("select",{className:"bg-transparent border-none focus:outline-none font-bold text-xs p-0.5 rounded-lg cursor-pointer w-full text-center",value:t.status,onChange:w=>Fe(t.id,"status",w.target.value),children:[e.jsx("option",{value:"جيدة",children:s("equipment.status_functional","جيدة")}),e.jsx("option",{value:"تحتاج صيانة",children:s("equipment.status_maintenance","تحتاج صيانة")}),e.jsx("option",{value:"عاطلة",children:s("equipment.status_broken","عاطلة")}),e.jsx("option",{value:"في الإصلاح",children:s("equipment.status_repair","في الإصلاح")}),e.jsx("option",{value:"مفقودة",children:s("equipment.status_missing","مفقودة")})]})}),e.jsx("td",{className:j(z,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.notes,onChange:w=>Fe(t.id,"notes",w.target.value)})}),e.jsx("td",{className:j(z,"text-center no-print"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>St(t),title:"معاينة وتنسيق نموذج هذه البطاقة",className:"p-1 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-200 hover:border-amber-400 cursor-pointer",children:e.jsx(Or,{size:14})}),e.jsx("button",{type:"button",onClick:()=>ht("single",t),title:s("inventory_cards.print_individual","طباعة فورية لبطاقة هذا التجهيز"),className:"p-1 text-primary hover:bg-primary/10 rounded-lg transition-colors border border-primary/20 hover:border-primary/40 cursor-pointer",children:e.jsx(Jt,{size:14})}),e.jsx("button",{type:"button",onClick:()=>ar("single",t),title:`طباعة بطاقة «${t.name||t.serialNumber}» في تبويب مستقل`,"aria-label":`طباعة بطاقة «${t.name||t.serialNumber}» في تبويب مستقل`,className:"p-1 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors border border-emerald-300/60 hover:border-emerald-500 cursor-pointer",children:e.jsx(Bt,{size:14})})]})})]},t.id)})})]})}),e.jsxs("div",{className:"mt-6 flex flex-wrap justify-between items-center text-xs font-black text-on-surface/45 no-print gap-4 tabular-nums",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(is,{size:15}),s("inventory_cards.item_count","عدد التجهيزات في السجل: {{count}} من أصل {{total}}",{count:I.length,total:G.length})]}),e.jsx("div",{className:"italic text-xs text-gray-500",children:s("inventory_cards.official_notice","هذا السجل ونماذج بطاقات الجرد تعتبر وثائق رسمية لجرد الوسائل التعليمية المعتمدة")})]})]}),e.jsx(Ga,{isOpen:o,onClose:()=>Ce(!1),items:U,initialItem:ve&&U.find(t=>t.id===ve)||y,initialScope:L,initialMode:Z,initialPaperFormat:Y,initialPrintSides:X,initialColorMode:Le,initialIncludeHeader:yt,initialIncludeQr:ne,initialIncludeSupervisorStamp:Pe,initialCopies:Qe,initialLineStyle:lt,initialFinancialTableHeight:wt,initialDuplexOrder:Ot,initialQrPayloadMode:vt,initialIncludePageFooter:kt,initialPrintFontScale:xt,initialPaperMargins:bt,initialShowDualCutLine:Pt,initialCardBorderStyle:Ht,initialVersoRowDensity:He,initialDidacticOverrides:ie,schoolInfo:{directorate:$||"مديرية التربية لولاية أم البواقي",schoolName:p||"متوسطة قطاف الطاهر",commune:_||"عين كرشة",academicYear:M||"2026/2027"}}),e.jsx(Hr,{children:Se&&e.jsxs("div",{className:"fixed inset-0 z-50 flex items-center justify-center p-4 rtl",dir:"rtl",role:"dialog","aria-modal":"true","aria-labelledby":"quick-add-card-title",children:[e.jsx(Tr.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>F(!1),className:"absolute inset-0 bg-on-surface/35 backdrop-blur-sm"}),e.jsxs(Tr.form,{onSubmit:Nr,initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},className:"relative bg-surface w-full max-w-2xl rounded-3xl shadow-2xl border border-outline/15 overflow-hidden",children:[e.jsxs("div",{className:"px-6 py-4 border-b border-outline/10 flex items-center justify-between bg-surface-container-low",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center",children:e.jsx(Es,{size:18})}),e.jsxs("div",{children:[e.jsx("h3",{id:"quick-add-card-title",className:"text-base font-black text-primary",children:"إضافة بطاقة جرد جديدة"}),e.jsx("p",{className:"text-[11px] font-bold text-on-surface/60",children:"يُحفظ التجهيز مباشرة في قاعدة بيانات العتاد وسجل بطاقات الجرد"})]})]}),e.jsx("button",{type:"button",onClick:()=>F(!1),className:"p-2 rounded-xl text-on-surface/60 hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer","aria-label":"إغلاق النافذة",children:e.jsx(ps,{size:18})})]}),e.jsxs("div",{className:"p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs",children:[e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"رقم الجرد العام *"}),e.jsx("input",{type:"text",required:!0,value:N.serialNumber,onChange:t=>be(a=>({...a,serialNumber:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 045"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"تعيين الشيء / التجهيز *"}),e.jsx("input",{type:"text",required:!0,value:N.name,onChange:t=>be(a=>({...a,name:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"مثال: راسم الاهتزاز المهبطي"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الجرد التأسيسي"}),e.jsx("input",{type:"text",value:N.foundationalInventory,onChange:t=>be(a=>({...a,foundationalInventory:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 2024"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"المراجعة العشرية"}),e.jsx("input",{type:"text",value:N.decennialReview,onChange:t=>be(a=>({...a,decennialReview:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 2026/2027"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الكمية"}),e.jsx("input",{type:"number",min:1,value:N.totalQuantity,onChange:t=>be(a=>({...a,totalQuantity:Math.max(1,Number(t.target.value)||1)})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"سعر الوحدة (دج)"}),e.jsx("input",{type:"text",value:N.price,onChange:t=>be(a=>({...a,price:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 18500"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"المصدر / الممون"}),e.jsx("input",{type:"text",value:N.supplier,onChange:t=>be(a=>({...a,supplier:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"الديوان الوطني / مديرية التربية..."})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الموقع / التخصيص"}),e.jsx("input",{type:"text",value:N.location,onChange:t=>be(a=>({...a,location:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الحالة الوظيفية"}),e.jsxs("select",{value:N.status,onChange:t=>be(a=>({...a,status:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer",children:[e.jsx("option",{value:"functional",children:"جيدة"}),e.jsx("option",{value:"maintenance",children:"تحتاج صيانة"}),e.jsx("option",{value:"broken",children:"عاطلة"})]})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"تصنيف التجهيز"}),e.jsxs("select",{value:N.type,onChange:t=>be(a=>({...a,type:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer",children:[e.jsx("option",{value:"other",children:"عتاد ووسائل تعليمية"}),e.jsx("option",{value:"tech",children:"جهاز تقني / إلكتروني"})]})]}),e.jsxs("label",{className:"space-y-1.5 block sm:col-span-2",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"ملاحظات"}),e.jsx("input",{type:"text",value:N.notes,onChange:t=>be(a=>({...a,notes:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"خصائص إضافية أو ملحقات التجهيز"})]})]}),e.jsxs("div",{className:"px-6 py-4 border-t border-outline/10 bg-surface-container-low flex items-center justify-between gap-3",children:[e.jsx("button",{type:"button",onClick:()=>{F(!1),tr(as.EQUIPMENT)},className:"text-xs font-bold text-primary hover:underline cursor-pointer",children:"فتح نموذج العتاد التفصيلي"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>F(!1),className:"px-4 py-2 rounded-xl bg-surface border border-outline/15 text-xs font-black text-on-surface/75 hover:bg-surface-container cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"submit",disabled:ce,className:"px-5 py-2 rounded-xl bg-primary text-white text-xs font-black shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer",children:ce?"جاري الحفظ...":"حفظ البطاقة"})]})]})]})]})})]})}export{un as default};
