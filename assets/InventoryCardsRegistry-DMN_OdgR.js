const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./index-Do9BFb84.js","./vendor-react-6z4eij2j.js","./vendor-pdf-xlsx-CdlOGHGz.js","./vendor-firebase-Nr6yPJb-.js","./vendor-charts-Cu8ARVQL.js","./vendor-icons-CJHpSBbv.js","./index-upT1wT1o.css"])))=>i.map(i=>d[i]);
import{w as ga,k as pt,r as n,j as e,h as ya,u as ja}from"./vendor-react-6z4eij2j.js";import{p as Wt,r as Zt,k as Ys,u as Ws,A as qr,m as Pr,M as ns,j as wa,d as w,R as os}from"./index-Do9BFb84.js";import{Q as fs}from"./index-B5V1gsIG.js";import{_ as Zs,u as fr,w as Gs}from"./vendor-pdf-xlsx-CdlOGHGz.js";import{u as va}from"./useSqlCollection-C1U0O60i.js";import{updateEquipment as is,createEquipment as Na}from"./equipment-Dn32jjpr.js";import{a3 as Yt,r as mr,ay as Vr,bw as Yr,a9 as hr,b2 as ps,aw as xs,E as Rt,aF as ka,aG as $a,X as bs,aA as Sa,e as Es,y as Js,aC as Ca,s as us,o as Aa,t as za,an as ms,aq as Ma,z as Ta,ax as Ds,ar as Pa,as as _a,c as hs,aN as Bs,m as Ur,ak as ls,bM as Ia,n as Ra,b3 as Fa,be as La,Q as Ea,bI as Qs,bN as Os,J as cs,a1 as Da,bO as Ba,aV as Qa}from"./vendor-icons-CJHpSBbv.js";import"./vendor-firebase-Nr6yPJb-.js";import"./index-BjCvklyA.js";import{b as ds,c as Hs,g as Us,n as qs}from"./equipmentSort-DOwUc1pj.js";import"./equipmentStatusPrint-CxRz6rCw.js";import{e as Vs,i as Oa,a as Ha,n as Ua,d as qa}from"./inventoryRegistryUtils-CEzb9eOX.js";import"./vendor-charts-Cu8ARVQL.js";import"./hybridCollection-DNYIfgfI.js";function _r(s,u){return u==="table"?{paperLabel:"جدول A4 أفقي",dimensionsMm:"297×210 mm",orientation:"landscape",supportsCutLine:!1,supportsDuplexOrdering:!1,supportsCardOptions:!1,marginMm:{narrow:"5mm",standard:"8mm",wide:"12mm"},qrSizePx:28,baseFontPt:7.5,financeRowHeightPx:{compact:22,standard:26,expanded:32},versoRows:{compact:{priseEnCharge:7,affectation:6,reforme:6},standard:{priseEnCharge:7,affectation:6,reforme:6},spacious:{priseEnCharge:7,affectation:6,reforme:6}}}:s==="A4_DUAL"?{paperLabel:"A4 مزدوج (بطاقتان/ورقة)",dimensionsMm:"210×297 mm",orientation:"portrait",supportsCutLine:!0,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"4mm",standard:"6mm",wide:"8mm"},qrSizePx:26,baseFontPt:6.8,financeRowHeightPx:{compact:17,standard:21,expanded:25},versoRows:{compact:{priseEnCharge:5,affectation:4,reforme:4},standard:{priseEnCharge:4,affectation:3,reforme:3},spacious:{priseEnCharge:3,affectation:2,reforme:2}}}:s==="A5"?{paperLabel:"A5 قياسي (بطاقة مفردة)",dimensionsMm:"148×210 mm",orientation:"portrait",supportsCutLine:!1,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"3mm",standard:"4mm",wide:"6mm"},qrSizePx:34,baseFontPt:7,financeRowHeightPx:{compact:24,standard:31,expanded:40},versoRows:{compact:{priseEnCharge:8,affectation:7,reforme:7},standard:{priseEnCharge:7,affectation:6,reforme:6},spacious:{priseEnCharge:5,affectation:4,reforme:4}}}:{paperLabel:"A4 كامل (بطاقة موسعة)",dimensionsMm:"210×297 mm",orientation:"portrait",supportsCutLine:!1,supportsDuplexOrdering:!0,supportsCardOptions:!0,marginMm:{narrow:"4mm",standard:"6mm",wide:"10mm"},qrSizePx:44,baseFontPt:8,financeRowHeightPx:{compact:31,standard:42,expanded:54},versoRows:{compact:{priseEnCharge:12,affectation:9,reforme:9},standard:{priseEnCharge:10,affectation:8,reforme:8},spacious:{priseEnCharge:7,affectation:6,reforme:6}}}}function Ks(s){const{itemCount:u,paperFormat:p,printSides:k,printScope:S,copies:R=1,isBlank:E=!1}=s,$e=Math.max(1,Math.min(99,Number(R)||1));if(S==="table"){const xe=Math.max(1,Math.ceil(Math.max(1,u)/22));return{itemCount:u,totalCards:u,pagesCount:xe,sheetsNeeded:xe}}const pe=E?1:S==="single"?Math.min(1,Math.max(1,u)):Math.max(0,u),se=pe*$e,Me=k==="both"?2:1;if(p==="A4_DUAL"){const xe=Math.ceil(se/2),be=xe*Me;return{itemCount:pe,totalCards:se,pagesCount:be,sheetsNeeded:xe}}const l=se*Me;return{itemCount:pe,totalCards:se,pagesCount:l,sheetsNeeded:se}}function N(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Wr(s){return s.trim()?s.includes("مجهر")?"أجهزة بصرية / Optique":s.includes("أنبوب")||s.includes("بيشر")||s.includes("حوجلة")||s.includes("مخبار")?"زجاجيات / Verrerie":s.includes("مولد")||s.includes("ميزان")||s.includes("فولطمتر")||s.includes("أمبيرمتر")?"قياس وكهرباء / Électricité & Mesure":s.includes("مجسم")||s.includes("هيكل")||s.includes("لوحة")?"وسائل إيضاح / Matériel didactique":"وسائل تعليمية / Matériel didactique":""}function Va(s,u,p){return u.qrPayloadMode==="full"?[`${p}:${s.serialNumber}`,`NOM:${s.name}`,`ETAB:${u.schoolName}`,`QTE:${s.totalQuantity}`,s.location?`LOC:${s.location}`:"",s.price?`PU:${s.price}`:"",s.foundationalInventory?`INV:${s.foundationalInventory}`:""].filter(Boolean).join(" | "):`${p}:${s.serialNumber}:${s.name}`}function Ya(s,u=26){try{return ga.renderToStaticMarkup(pt.createElement(fs,{value:s,size:u,level:"M",includeMargin:!1}))}catch{return'<div style="font-size: 6pt; font-weight: bold; border: 1px solid #000; padding: 2px;">QR</div>'}}function Xs(s,u){switch(s){case"official":return"رسمي — OFFICIAL";case"draft":return"مسودة عمل — DRAFT";case"confidential":return"سري للغاية — CONFIDENTIAL";case"certified":return"نسخة للمصادقة — CERTIFIED";case"lab_copy":return"خاص بالمخبر — LAB COPY";case"custom":return(u||"").trim();default:return""}}function Wa(s){switch(s){case"Amiri":return"'Amiri', 'Cairo', 'Times New Roman', serif";case"ManaraDocs":return"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif";case"system":return"system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif";case"Cairo":default:return"'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif"}}function gs(){var s;return typeof window<"u"&&((s=window.location)!=null&&s.origin)&&window.location.origin!=="null"?window.location.origin:""}function ys(s){const{items:u,paperFormat:p,printSides:k,printScope:S,directorate:R,schoolName:E,commune:$e,includeOfficialHeader:pe=!0,includeQrCode:se=!0,includeSupervisorStamp:Me=!0,colorMode:l="color",isEconomical:xe=!1,financialTableHeight:be="compact",printFontScale:W="normal",paperMargins:Q="standard",showDualCutLine:ae=!0,cardBorderStyle:ue="classic",includePageFooter:Pe=!1,standaloneToolbar:X=!1,orientation:me="auto",gutterMm:F=0,fontFamily:O="Cairo",customScalePercent:C=100,lineHeight:j="normal",tableStriped:o=!1,compactRows:A=!1,highContrastBorders:ye=!1,printBackgrounds:Se=!0,watermark:U="none",customWatermarkText:je=""}=s,ne=S==="table",x=p==="A5"&&!ne,c=p==="A4_DUAL"&&!ne,D=l==="bw",d=l==="grayscale"||!D&&xe,we=ye||ue==="high_contrast",ve=s.lineStyle==="solid",G=_r(p,S),oe=Math.max(60,Math.min(140,Number(C)||100)),q=(W==="compact"?.93:W==="large"?1.08:1)*(oe/100),Ue=G.baseFontPt*q,V=G.financeRowHeightPx[be],_e=A?Math.max(14,Math.round(V*.8)):V,ie=j==="compact"?1.15:j==="relaxed"?1.45:1.25,$=Math.max(0,Math.min(25,Number(F)||0)),v=Wa(O),le=gs();Xs(U,je);const he=me==="auto"?G.orientation:me,qe=x?"A5":"A4",z=G.marginMm[Q],er=parseFloat(z)||4,Te=he==="landscape"?x?210:297:x?148:210,Fe=he==="landscape"?x?148:210:x?210:297,J=Math.max(110,Fe-er*2-2),Le=ue==="double"?"3px double #000000":ue==="minimal"?"1px solid #000000":we?"2.5px solid #000000":`${x||c?"1.5px":"2px"} solid #000000`,Ve=we?"1.5px":"1px",Ee=Se?D?"#f3f4f6":"#eef1ec":"#ffffff",jt=Se?D?"#ffffff":"#f4f6f2":"#ffffff",ee=Se?D?"#f3f4f6":"#2b3d22":"#ffffff",xt=!Se||D?"#000000":"#ffffff";return`<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <title>بطاقات الجرد الرسمية — ${N(E)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&family=Amiri:wght@400;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
  <style>
    @font-face {
      font-family: 'ManaraDocs';
      src: url('${le}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }
    @font-face {
      font-family: 'ManaraDocsAmatti';
      src: url('${le}/ManaraDocs_Amatti.ttf') format('truetype');
      font-weight: 400 900;
      font-style: normal;
      font-display: swap;
    }

    @page {
      size: ${qe} ${he};
      margin: ${z};
    }
    ${ne&&$>0?`
    /* In RTL (<html dir="rtl">), odd/front sheets (وجه الصفحة) match @page :left and even/back sheets (الصفحة الخلفية) match @page :right */
    @page :left {
      margin-right: calc(${z} + ${$}mm);
      margin-left: ${z};
    }
    @page :right {
      margin-left: calc(${z} + ${$}mm);
      margin-right: ${z};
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
      font-family: ${v};
      font-size: ${Ue.toFixed(2)}pt;
      line-height: ${ie};
      overflow: visible !important;
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
      ${d?"filter: grayscale(100%);":""}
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
      max-width: ${ne?"297mm":x?"168mm":"210mm"};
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
        width: ${Te}mm;
        max-width: ${Te}mm;
        min-height: ${Fe}mm;
        height: ${Fe}mm;
        max-height: ${Fe}mm;
        padding: ${z} ${$>0?`calc(${z} + ${$}mm)`:z} ${z} ${z};
        border: none;
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: ${z} ${z} ${z} ${$>0?`calc(${z} + ${$}mm)`:z};
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${Le};
        padding: ${x?"3.5mm 4.5mm":"4.5mm 5.5mm"};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        width: ${Te}mm;
        max-width: ${Te}mm;
        min-height: ${Fe}mm;
        height: ${Fe}mm;
        max-height: ${Fe}mm;
        padding: ${z} ${$>0?`calc(${z} + ${$}mm)`:z} ${z} ${z};
        box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.3);
        margin: 0 auto 20px auto;
        background: #ffffff;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: ${z} ${z} ${z} ${$>0?`calc(${z} + ${$}mm)`:z};
      }
      body.has-standalone-toolbar .registry-sheet {
        width: ${Te}mm;
        max-width: ${Te}mm;
        min-height: ${Fe}mm;
        padding: ${z} ${$>0?`calc(${z} + ${$}mm)`:z} ${z} ${z};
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
        height: ${J}mm !important;
        min-height: ${J}mm !important;
        max-height: ${J}mm !important;
        padding: 0 ${$>0?`${$}mm`:"0"} 0 0 !important;
      }
      body.has-standalone-toolbar .card-page.card-page-back {
        padding: 0 0 0 ${$>0?`${$}mm`:"0"} !important;
      }
      body.has-standalone-toolbar .card-page > .bd-card {
        border: ${Le};
        padding: ${x?"3.5mm 4.5mm":"4.5mm 5.5mm"};
      }
      body.has-standalone-toolbar .dual-page-wrapper,
      body.has-standalone-toolbar .dual-page-front {
        height: ${J}mm !important;
        min-height: ${J}mm !important;
        max-height: ${J}mm !important;
        padding: 0 ${$>0?`${$}mm`:"0"} 0 0 !important;
      }
      body.has-standalone-toolbar .dual-page-wrapper.dual-page-back {
        padding: 0 0 0 ${$>0?`${$}mm`:"0"} !important;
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
      padding: 0 ${$>0?`${$}mm`:"0"} 0 0;
      box-sizing: border-box;
      page-break-after: always;
      break-after: page;
      page-break-inside: avoid;
      break-inside: avoid;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      height: ${J}mm;
      min-height: ${J}mm;
      max-height: ${J}mm;
      margin: 0 auto;
    }
    .card-page.card-page-back {
      padding: 0 0 0 ${$>0?`${$}mm`:"0"};
    }
    .card-page > .bd-card {
      border: ${Le};
      padding: ${x?"3.5mm 4.5mm":"4.5mm 5.5mm"};
    }

    /* Dual Cards Wrapper (2 cards per A4 page) */
    .dual-page-wrapper,
    .dual-page-front {
      position: relative;
      width: 100%;
      height: ${J}mm;
      max-height: ${J}mm;
      padding: 0 ${$>0?`${$}mm`:"0"} 0 0;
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
      padding: 0 0 0 ${$>0?`${$}mm`:"0"};
    }

    .dual-card {
      position: relative;
      width: 100%;
      background: #ffffff;
      border: ${Le};
      padding: 2.5mm 3.5mm;
      box-sizing: border-box;
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      font-size: ${(6.8*q).toFixed(2)}pt;
      line-height: ${ie};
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
      font-size: ${ne||!x?"32pt":"24pt"};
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
      border-bottom: 1.5px solid ${D?"#000000":"#2b3d22"};
      padding-bottom: ${c?"2px":"4px"};
      margin-bottom: 0;
      flex-shrink: 0;
    }

    .header-columns {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      align-items: center;
      gap: 6px;
      font-size: ${c?"5.8pt":x?"6.4pt":"7.4pt"};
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
      font-size: ${c?"7.4pt":x?"8.4pt":"9.6pt"};
      font-weight: 700;
      color: #000000;
    }

    .min-title {
      font-family: 'Amiri', 'Cairo', serif;
      font-size: ${c?"6.6pt":x?"7.4pt":"8.4pt"};
      font-weight: 700;
      color: ${D?"#000000":"#2b3d22"};
    }

    .year-title {
      font-size: ${c?"5.4pt":x?"6pt":"6.8pt"};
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
      padding: 0 ${$>0?`${$}mm`:"0"} 0 0;
      box-sizing: border-box;
      font-size: ${(7.5*q).toFixed(2)}pt;
    }

    .registry-table {
      width: 100%;
      border-collapse: collapse;
      border: ${we?"2px":"1px"} solid #000000;
      text-align: center;
      font-size: ${(8.5*q).toFixed(2)}pt;
      margin-top: 6px;
    }

    .registry-table th {
      background: ${Se?"#f3f4f6":"#ffffff"} !important;
      border: ${Ve} solid #000000;
      font-weight: 900;
      padding: ${A?"2px":"4px"} 3px;
      color: #000000;
    }

    .registry-table td {
      border: ${Ve} solid #000000;
      padding: ${A?"2px":"4px"} 3px;
    }

    .registry-table.compact-rows th,
    .registry-table.compact-rows td {
      padding: 1.5px 2px;
    }

    ${o&&Se?`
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
      font-size: ${(8.5*q).toFixed(2)}pt;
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
      font-family: ${v};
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
      border-bottom: 2px solid ${D?"#000000":"#2b3d22"};
      padding-bottom: ${c?"2px":"3px"};
      margin-bottom: ${c?"3px":"4px"};
      font-size: ${((c?5.5:6.5)*q).toFixed(2)}pt;
      font-weight: 700;
      color: ${D?"#000000":"#1f2937"};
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
      color: ${D?"#000000":"#2b3d22"};
    }
    .bd-doc-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: ${we?"2px":"1.5px"} solid #000000;
      background: ${jt};
      padding: ${c?"2px 6px":x?"3px 8px":"5px 10px"};
      margin-bottom: ${c?"2px":"4px"};
      flex-shrink: 0;
    }
    .bd-doc-title-ar {
      font-size: ${((c?8:x?9.5:11)*q).toFixed(2)}pt;
      font-weight: 900;
      color: #000000;
    }
    .bd-doc-title-fr {
      font-size: ${((c?6.5:x?7.5:8.5)*q).toFixed(2)}pt;
      font-weight: 800;
      letter-spacing: 0.4px;
      color: #1f2937;
      direction: ltr;
    }
    .bd-top-lines {
      border: ${we?"2px":"1.5px"} solid #000000;
      padding: ${c?"4px 6px":x?"6px 8px":"9px 10px"};
      margin-bottom: ${c?"3px":"5px"};
      background: #ffffff;
      font-size: ${((c?6.2:x?7.2:8.2)*q).toFixed(2)}pt;
      font-weight: 700;
      display: flex;
      flex-direction: column;
      gap: ${c?"3px":x?"6px":"8px"};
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
      border-bottom: 1.2px ${ve?"solid":"dotted"} #374151;
      min-height: ${c?"12px":x?"16px":"20px"};
      padding: 0 6px;
      font-weight: 900;
      font-family: 'JetBrains Mono', monospace;
      text-align: center;
    }
    .bd-id-hdr {
      background: ${Ee};
      border-bottom: ${Ve} solid #000000;
      padding: ${c?"2px 3px":"3px 4px"};
      font-size: ${((c?5.8:x?6.4:7.4)*q).toFixed(2)}pt;
      font-weight: 800;
      line-height: 1.2;
    }
    .bd-id-hdr .fr {
      display: block;
      font-size: ${((c?5.2:x?5.8:6.6)*q).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-block {
      border: ${we?"2px":"1.5px"} solid #000000;
      margin-bottom: ${c?"3px":"5px"};
      background: #ffffff;
    }
    .bd-block-hdr {
      background: ${Ee};
      border-bottom: ${Ve} solid #000000;
      padding: ${c?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((c?6:x?6.8:7.8)*q).toFixed(2)}pt;
      font-weight: 900;
    }
    .bd-block-hdr .fr-hint {
      font-size: ${((c?5.2:x?6:6.8)*q).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
    }
    .bd-block-body {
      padding: ${c?"4px 6px":x?"6px 8px":"8px 10px"};
      min-height: ${c?"28px":x?"50px":"80px"};
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: ${c?"3px":x?"5px":"7px"};
    }
    .bd-block-body.bd-char-body {
      min-height: ${c?"34px":x?"62px":"102px"};
    }
    .bd-block-body.bd-split-body {
      min-height: ${c?"28px":x?"50px":"78px"};
    }
    .bd-designation-val {
      font-size: ${((c?8:x?9.5:11)*q).toFixed(2)}pt;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      line-height: 1.35;
    }
    .bd-char-val {
      font-size: ${((c?6.5:x?7.4:8.4)*q).toFixed(2)}pt;
      font-weight: 600;
      line-height: 1.4;
    }
    .bd-dotted-line {
      border-bottom: 1px ${ve?"solid":"dotted"} #4b5563;
      height: ${c?"10px":x?"13px":"16px"};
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
      border: ${we?"2px":"1.5px"} solid #000000;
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
      border-left: ${Ve} solid #000000;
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
      border: ${we?"2px":"1.5px"} solid #000000;
      text-align: center;
      table-layout: fixed;
      font-size: ${((c?5.8:x?6.4:7.4)*q).toFixed(2)}pt;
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
      background: ${Ee} !important;
      border: ${Ve} solid #000000;
      padding: ${A?"1px 2px":c?"2px 2px":"3px 3px"};
      font-weight: 800;
      color: #000000;
      line-height: 1.2;
      vertical-align: middle;
    }
    .bd-tbl-fill thead tr {
      height: ${c?"16px":x?"22px":"26px"};
    }
    .bd-tbl th .fr {
      display: block;
      font-size: ${((c?5:x?5.6:6.4)*q).toFixed(2)}pt;
      font-weight: 700;
      color: #374151;
      direction: ltr;
    }
    .bd-tbl td {
      border: ${Ve} solid #000000;
      padding: ${A?"1px 2px":c?"1.5px 2px":"2px 3px"};
      height: ${A?c?"12px":x?"16px":"20px":c?"14px":x?"19px":"24px"};
      font-variant-numeric: tabular-nums;
      word-break: break-word;
    }
    ${o&&Se?`
    .bd-tbl tbody tr:nth-child(even) td {
      background: #f8faf8 !important;
    }
    `:""}
    .bd-tbl-fill tbody td {
      height: auto;
      vertical-align: middle;
    }
    .bd-finance-wrap .bd-tbl-fill tbody tr {
      height: ${_e}px;
    }
    .bd-finance-wrap .bd-tbl-fill tbody td {
      height: ${_e}px;
      line-height: 1.2;
      padding: ${A?"0.5px 2px":c?"1px 2px":"1.5px 3px"};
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
      background: ${ee};
      color: ${xt};
      border: ${we?"2px":"1.5px"} solid #000000;
      border-bottom: none;
      padding: ${c?"2px 6px":"3px 8px"};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: ${((c?6.2:x?7:8)*q).toFixed(2)}pt;
      font-weight: 900;
      flex-shrink: 0;
    }
    .bd-verso-hdr .fr {
      font-size: ${((c?5.6:x?6.4:7.4)*q).toFixed(2)}pt;
      font-weight: 700;
      direction: ltr;
    }
  </style>
</head>
<body class="${x?"format-a5":c?"format-dual":"format-a4"}${X?" has-standalone-toolbar":""}">
  ${X?`
  <div class="standalone-print-toolbar no-print">
    <div style="display: flex; align-items: center; gap: 8px; min-width: 0;">
      <span style="background: #3b5030; color: #fff; padding: 3px 8px; border-radius: 5px; font-size: 11px; font-weight: 800; white-space: nowrap; flex-shrink: 0;">نموذج رسمي</span>
      <span style="font-weight: 800; font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${ne?"سجل بطاقات الجرد العام (A4 أفقي)":"بطاقة جرد الوسائل التعليمية (عربي/فرنسي)"} · ${N(p)}</span>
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
  ${ne?Za(u,s):Ga(u,s)}
</body>
</html>`}function ea(s){const u=Xs(s.watermark,s.customWatermarkText);return u?`<div class="card-watermark"><div class="card-watermark-inner">${N(u)}</div></div>`:""}function ta(s){var p,k,S,R,E;const u=[];return s.showEconomist!==!1&&u.push({title:((p=s.economistTitle)==null?void 0:p.trim())||"المقتصد / مسير المصالح الاقتصادية:"}),s.showLabManager!==!1&&u.push({title:`${Zt(s.labManagerTitle)}:`}),s.includeSupervisorStamp!==!1&&u.push({title:((k=s.nazirTitle)==null?void 0:k.trim())||"الناظر (الختم والإمضاء):"}),s.showTeacher===!0&&u.push({title:((S=s.teacherTitle)==null?void 0:S.trim())||"الأستاذ المؤطر:"}),s.showInspector===!0&&u.push({title:((R=s.inspectorTitle)==null?void 0:R.trim())||"مفتش المادة:"}),s.showPrincipal!==!1&&u.push({title:((E=s.principalTitle)==null?void 0:E.trim())||"مدير المؤسسة:"}),u}function Za(s,u){var U;const{directorate:p,schoolName:k,commune:S,includeOfficialHeader:R=!0,headerStyle:E="official",country:$e="الجمهورية الجزائرية الديمقراطية الشعبية",ministry:pe="وزارة التربية الوطنية",laboratory:se="مخبر العلوم الفيزيائية و العلوم الطبيعية",showRepublicHeader:Me=!0,showMinistry:l=!0,showInstitutionDetails:xe=!0,showLogo:be=!1,showDate:W=!0,showPrintDateTime:Q=!1,customDisclaimer:ae="",showSignatures:ue=!0,reserveStampSpace:Pe=!1,printBackgrounds:X=!0,tableStriped:me=!1,compactRows:F=!1}=u,O=u.academicYear||(typeof window<"u"?localStorage.getItem("algeria_lab_academic_year"):null)||"2026/2027",C=Q?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ"),j=gs(),o=((U=u.logoUrl)==null?void 0:U.trim())||`${j}/ministry-logo.png`,A=ue?ta(u):[],ye=Wt(k,S),Se=["registry-table",me?"table-striped":"",F?"compact-rows":""].filter(Boolean).join(" ");return`
    <div class="registry-sheet">
      ${ea(u)}
      ${R?`
      <div class="official-header" style="${E==="minimal"?"border-bottom: 1px solid #9ca3af; padding-bottom: 6px; margin-bottom: 8px;":E==="modern"?"border-bottom: 4px double #065f46; padding-bottom: 8px; margin-bottom: 10px;":"border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 10px;"}">
        <div class="header-columns" style="${E==="compact"?"display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;":""}">
          <div class="header-right">
            ${xe?`
              <div>${N(p)}</div>
              <div>${N(ye)}</div>
              <div style="font-size: 0.9em; color: #374151;">${N(se)}</div>
            `:""}
          </div>
          <div class="header-center" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
            ${be?`<img src="${N(o)}" alt="شعار الوزارة" style="height:36px;width:auto;object-fit:contain;margin-bottom:3px;" />`:""}
            ${Me?`<div class="rep-title">${N($e)}</div>`:""}
            ${l?`<div class="min-title">${N(pe)}</div>`:""}
            <h2 style="font-size: 11.5pt; font-weight: 900; margin: 4px 0 0 0; text-decoration: underline;">سجل بطاقات الجرد العام للوسائل والتجهيزات</h2>
          </div>
          <div class="header-left">
            ${W?`<div>السنة الدراسية: ${N(O)}</div>`:""}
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
          ${s.map((je,ne)=>`
            <tr>
              <td style="font-weight: bold;">${ne+1}</td>
              <td style="font-weight: 800; font-family: 'JetBrains Mono', monospace;">${N(je.serialNumber)}</td>
              <td style="font-weight: 700; text-align: right; padding-right: 6px;">${N(je.name)}</td>
              <td>${N(je.foundationalInventory||"---")}</td>
              <td>${N(je.decennialReview||"---")}</td>
              <td style="font-weight: bold;">${N(je.totalQuantity)}</td>
              <td>${N(je.supplier||"---")}</td>
              <td>${N(je.status||"جيدة")}</td>
              <td style="color: #374151;">${N(je.notes||"---")}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      ${A.length>0?`
      <div class="registry-stamps">
        ${A.map(je=>`
          <div style="min-width: 85px; display: flex; flex-direction: column; align-items: center;">
            <div style="text-decoration: underline; margin-bottom: 6px;">${N(je.title.replace(/:$/,""))}</div>
            ${Pe?'<div class="stamp-reserve-oval">ختم رسمي</div>':'<div style="height: 36px;"></div>'}
          </div>
        `).join("")}
      </div>
      `:""}
      ${u.includePageFooter||ae.trim()?`
        <div class="card-print-footer" style="margin-top: 10px;">
          <span>${N(ye)} · ${N(O)}</span>
          ${ae.trim()?`<span style="font-weight: 700; color: #1f2937;">${N(ae.trim())}</span>`:""}
          ${u.includePageFooter?`<span>سجل بطاقات الجرد العام · ${N(C)}</span>`:""}
        </div>
      `:""}
    </div>
  `}function Ga(s,u){const{paperFormat:p,printSides:k,copies:S=1,duplexOrder:R="interleaved",includePageFooter:E=!1,showPrintDateTime:$e=!1,customDisclaimer:pe="",academicYear:se="2026/2027"}=u,Me=Math.max(1,Math.min(99,Number(S)||1)),l=[];s.forEach(F=>{for(let O=0;O<Me;O++)l.push(F)});const xe=$e?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ"),be=pe.trim(),W=Wt(u.schoolName,u.commune),Q=(F,O,C)=>E||be?`<div class="card-print-footer"><span>${N(W)} · ${N(se)}</span>${be?`<span style="font-weight: 700; color: #1f2937;">${N(be)}</span>`:""}${E?`<span>${C} · صفحة ${F} من ${O} · ${N(xe)}</span>`:""}</div>`:"",ae=(F,O=!1)=>Ja(F,u,O),ue=(F,O=!1)=>Ka(F,u,O),Pe=u.showDualCutLine!==!1,X=ea(u);if(p==="A4_DUAL"){const F=[];for(let o=0;o<l.length;o+=2)F.push(l.slice(o,o+2));const O=(o,A,ye)=>`
      <div class="dual-page-wrapper dual-page-front">
        <div class="dual-card">
          ${X}
          ${ae(o[0],!0)}
        </div>
        ${Pe?'<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>':'<div style="height: 2mm;"></div>'}
        ${o[1]?`
          <div class="dual-card">
            ${X}
            ${ae(o[1],!0)}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${Q(A,ye,"الوجه الأمامي")}
      </div>
    `,C=(o,A,ye)=>`
      <div class="dual-page-wrapper dual-page-back">
        <div class="dual-card">
          ${X}
          ${ue(o[0],!0)}
        </div>
        ${Pe?'<div class="dual-cut-line">✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂</div>':'<div style="height: 2mm;"></div>'}
        ${o[1]?`
          <div class="dual-card">
            ${X}
            ${ue(o[1],!0)}
          </div>
        `:`
          <div class="dual-card" style="border: 1px dashed #999; display: flex; align-items: center; justify-content: center; color: #888;">
            بطاقة فارغة (نهاية القائمة)
          </div>
        `}
        ${Q(A,ye,"الوجه الخلفي")}
      </div>
    `,j=F.length*(k==="both"?2:1);if(k==="back")return F.map((o,A)=>C(o,A+1,j)).join("");if(k==="front")return F.map((o,A)=>O(o,A+1,j)).join("");if(R==="front_then_back"){const o=F.map((ye,Se)=>O(ye,Se+1,j)).join(""),A=F.map((ye,Se)=>C(ye,F.length+Se+1,j)).join("");return o+A}return F.map((o,A)=>O(o,A*2+1,j)+C(o,A*2+2,j)).join("")}const me=l.length*(k==="both"?2:1);if(k==="both"&&R==="front_then_back"){const F=l.map((C,j)=>`
      <div class="card-page card-page-front">
        ${X}
        ${ae(C,!1)}
        ${Q(j+1,me,"الوجه الأمامي")}
      </div>
    `).join(""),O=l.map((C,j)=>`
      <div class="card-page card-page-back">
        ${X}
        ${ue(C,!1)}
        ${Q(l.length+j+1,me,"الوجه الخلفي")}
      </div>
    `).join("");return F+O}return l.map((F,O)=>{const C=k==="both"?O*2+1:O+1,j=k==="both"?O*2+2:O+1;return`
      ${k==="both"||k==="front"?`
        <div class="card-page card-page-front">
          ${X}
          ${ae(F,!1)}
          ${Q(C,me,"الوجه الأمامي")}
        </div>
      `:""}
      ${k==="both"||k==="back"?`
        <div class="card-page card-page-back">
          ${X}
          ${ue(F,!1)}
          ${Q(j,me,"الوجه الخلفي")}
        </div>
      `:""}
    `}).join("")}function Ja(s,u,p=!1){var Le,Ve,Ee,jt,ee,xt,nt,ot,fe,Ke,re,De,rt,Ye;const{directorate:k,schoolName:S,commune:R,academicYear:E="2026/2027",includeOfficialHeader:$e=!0,includeQrCode:pe=!0,includeStampBox:se=!0,paperFormat:Me,headerStyle:l="official",country:xe="الجمهورية الجزائرية الديمقراطية الشعبية",ministry:be="وزارة التربية الوطنية",laboratory:W="مخبر العلوم الفيزيائية و العلوم الطبيعية",showRepublicHeader:Q=!1,showMinistry:ae=!1,showInstitutionDetails:ue=!0,showLogo:Pe=!1,showDate:X=!1,printBackgrounds:me=!0,highContrastBorders:F=!1,cardBorderStyle:O="classic",reserveStampSpace:C=!1}=u,j=Me==="A5",o=!((Le=s.name)!=null&&Le.trim())&&!((Ve=s.serialNumber)!=null&&Ve.trim()),A=_r(Me,"single"),ye=Math.max(60,Math.min(140,Number(u.customScalePercent)||100)),Se=(u.printFontScale==="compact"?.93:u.printFontScale==="large"?1.08:1)*(ye/100),U=Ne=>`${(Ne*Se).toFixed(2)}pt`,je=pe&&!o?Ya(Va(s,u,"DZ-EDU-DIDACTIC"),p?26:A.qrSizePx):"",ne=gs(),x=((Ee=u.logoUrl)==null?void 0:Ee.trim())||`${ne}/ministry-logo.png`,c=me?u.colorMode==="bw"?"#f3f4f6":"#eef1ec":"#ffffff",D=F||O==="high_contrast"?"1.5px":"1px",d=Wt(S,R),we=u.colorMode==="bw"?"#000000":"#2b3d22",ve=((jt=s.fichier)==null?void 0:jt.trim())||(o?"":Wr(s.name)),G=((ee=s.section)==null?void 0:ee.trim())||(o?"":"مخبر العلوم / Labo Sciences"),oe=((xt=s.serialNumber)==null?void 0:xt.trim())||"",q=((nt=s.name)==null?void 0:nt.trim())||"",Ue=((ot=s.characteristics)==null?void 0:ot.trim())||((fe=s.notes)==null?void 0:fe.trim())||"",V=((Ke=s.entryDate)==null?void 0:Ke.trim())||((re=s.foundationalInventory)==null?void 0:re.trim())||"",_e=((De=s.accessories)==null?void 0:De.trim())||"",ie=((rt=s.affectation)==null?void 0:rt.trim())||((Ye=s.location)==null?void 0:Ye.trim())||"",$=String(s.price||"").trim(),v=$?$.includes("دج")?$.replace(/دج/g,"").trim():$:"",le=!o&&v?`${N(v)} دج`:"",he=v?Number(v.replace(/[^\d.]/g,"")):NaN,qe=!o&&!Number.isNaN(he)&&he>0&&s.totalQuantity>0?`${Math.round(he*s.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"",z=o?5:4,er=p?2:3,Te=p?2:j?3:4,Fe=p?2:3,J=u.lineStyle==="solid"?"solid":"dotted";return`
    <div class="bd-card">
      <div class="bd-front-top">
        ${Q||ae||Pe||X?`
          <div style="border-bottom: 1px solid #000000; padding-bottom: 2px; margin-bottom: 3px; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: ${U(p?5.2:6)}; font-weight: 700; flex-shrink: 0;">
            <div style="display: flex; align-items: center; gap: 6px; min-width: 0;">
              ${Pe?`<img src="${N(x)}" alt="شعار" style="height: ${p?"16px":"20px"}; width: auto; object-fit: contain; flex-shrink: 0;" />`:""}
              <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${Q&&xe?`<span style="font-weight: 900; margin-inline-end: 6px;">${N(xe)}</span>`:""}
                ${ae&&be?`<span style="color: #374151;">· ${N(be)}</span>`:""}
              </div>
            </div>
            ${X?`<span style="font-family: 'JetBrains Mono', monospace; flex-shrink: 0;">${N(E)}</span>`:""}
          </div>
        `:""}

        ${$e?`
          <div class="bd-inst-bar" style="${l==="minimal"?"border-bottom: 1px solid #9ca3af;":l==="modern"?`border-bottom: 4px double ${we};`:`border-bottom: 2px solid ${we};`}${l==="compact"?" display: flex; align-items: center; justify-content: space-between;":""}">
            <div class="bd-inst-side-right">${N(ue?d:k)}</div>
            <div class="bd-inst-center">${N(W)}</div>
            <div class="bd-inst-side-left">2.6.2</div>
          </div>
        `:""}

        <div class="bd-doc-title-row">
          <div class="bd-doc-title-ar">بطاقة جرد الوسائل التعليمية</div>
          <div class="bd-doc-title-fr">FICHE D'INVENTAIRE</div>
        </div>

        <!-- أ. الترويسة العلوية — En-tête supérieur (QR Code on left side in RTL) -->
        <div style="border: ${D} solid #000000; padding: ${p?"3px 6px":j?"5px 8px":"7px 10px"}; margin-bottom: ${p?"2px":"4px"}; background: #ffffff; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
          <div style="flex: 1; display: flex; flex-direction: column; gap: ${p?"2px":j?"4px":"6px"};">
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
              <span style="font-size: ${U(p?5.8:j?6.8:7.8)}; font-weight: 800; white-space: nowrap;">الجرد التأسيسي لسنة / Inventaire Constitutif de :</span>
              <span style="flex: 1; border-bottom: 1.2px ${J} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${U(p?5.8:j?6.8:7.8)}; text-align: center;">${N(s.foundationalInventory||"")}</span>
            </div>
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 6px;">
              <span style="font-size: ${U(p?5.8:j?6.8:7.8)}; font-weight: 800; white-space: nowrap;">المراجعة العشرية لسنة / Réception Décennale :</span>
              <span style="flex: 1; border-bottom: 1.2px ${J} #374151; min-height: 16px; padding: 0 4px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${U(p?5.8:j?6.8:7.8)}; text-align: center;">${N(s.decennialReview||"")}</span>
            </div>
          </div>
          ${je?`
            <div style="padding-right: 8px; border-right: 1.5px solid #000000; display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; text-align: center;">
              ${je}
              <div style="font-size: ${U(4.8)}; font-weight: 800; margin-top: 1px; font-family: 'JetBrains Mono', monospace;">QR</div>
            </div>
          `:""}
        </div>

        <!-- ب. شريط الترقيم والختم — Identification et Cachet -->
        <table class="bd-tbl" style="width: 100%; border-collapse: collapse; border: ${D} solid #000000; margin-bottom: ${p?"2px":"4px"}; text-align: center; table-layout: fixed;">
          <thead>
            <tr>
              <th style="border: ${D} solid #000000; background: ${c}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${U(p?5.6:j?6.2:7.2)}; font-weight: 800; width: ${se?"22%":"30%"};">الفهرس<span class="fr">Fichier</span></th>
              <th style="border: ${D} solid #000000; background: ${c}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${U(p?5.6:j?6.2:7.2)}; font-weight: 800; width: ${se?"24%":"35%"};">الفرع<span class="fr">Section</span></th>
              <th style="border: ${D} solid #000000; background: ${c}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${U(p?5.6:j?6.2:7.2)}; font-weight: 800; width: ${se?"26%":"35%"};">رقم الجرد<span class="fr">N° d'inventaire</span></th>
              ${se?`<th style="border: ${D} solid #000000; background: ${c}; padding: ${p?"2px 2px":"3px 4px"}; font-size: ${U(p?5.6:j?6.2:7.2)}; font-weight: 800; width: 28%;">ختم المؤسسة<span class="fr">Cachet de l'établissement</span></th>`:""}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="border: ${D} solid #000000; padding: 3px; font-weight: 900; font-size: ${U(p?6:j?7:8)}; height: ${p?"24px":j?"38px":"52px"}; vertical-align: middle;">${N(ve)||'<span style="color:#9ca3af;">............</span>'}</td>
              <td style="border: ${D} solid #000000; padding: 3px; font-weight: 900; font-size: ${U(p?6:j?7:8)}; height: ${p?"24px":j?"38px":"52px"}; vertical-align: middle;">${N(G)||'<span style="color:#9ca3af;">............</span>'}</td>
              <td style="border: ${D} solid #000000; padding: 3px; font-weight: 900; font-family: 'JetBrains Mono', monospace; font-size: ${U(p?7:j?8:9.5)}; height: ${p?"24px":j?"38px":"52px"}; vertical-align: middle;">${N(oe)||'<span style="color:#9ca3af;">............</span>'}</td>
              ${se?`
              <td style="border: ${D} solid #000000; padding: 2px; height: ${p?"24px":j?"38px":"52px"}; vertical-align: middle;"></td>`:""}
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
            ${q?`<div class="bd-designation-val">${N(q)}</div>`:Array.from({length:er}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- د. الخصائص — CARACTÉRISTIQUES -->
        <div class="bd-block bd-block-char">
          <div class="bd-block-hdr">
            <span>الخصائص / CARACTÉRISTIQUES</span>
            <span class="fr-hint">Spécifications techniques</span>
          </div>
          <div class="bd-block-body bd-char-body">
            ${Ue?`<div class="bd-char-val">${N(Ue)}</div>`:Array.from({length:Te}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
          </div>
        </div>

        <!-- هـ. اللواحق وتاريخ الدخول — Accessoires Éventuels & Date d'entrée -->
        <div class="bd-split-row">
          <div class="bd-split-cell">
            <div class="bd-id-hdr">تاريخ الدخول<span class="fr">Date d'entrée</span></div>
            <div class="bd-block-body bd-split-body" style="align-items:center;font-weight:800;font-family:'JetBrains Mono',monospace;">
              ${V?N(V):'<div class="bd-dotted-line"></div>'}
            </div>
          </div>
          <div class="bd-split-cell">
            <div class="bd-id-hdr">اللواحق<span class="fr">Accessoires Éventuels</span></div>
            <div class="bd-block-body bd-split-body">
              ${_e?`<div class="bd-char-val">${N(_e)}</div>`:Array.from({length:Fe}).map(()=>'<div class="bd-dotted-line"></div>').join("")}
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
            ${o?"":`
              <tr style="font-weight:700;">
                <td>${N(V||"—")}</td>
                <td style="font-weight:900;">${N(s.totalQuantity)}</td>
                <td><span dir="ltr">${le||"—"}</span></td>
                <td style="font-weight:900;"><span dir="ltr">${qe||"—"}</span></td>
                <td>${N(s.supplier||"—")}</td>
                <td>${N(ie||"مخبر الوسائل التعليمية")}</td>
              </tr>
            `}
            ${Array.from({length:z}).map(()=>`
              <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `}function Ka(s,u,p=!1){var Pe,X;const{paperFormat:k,versoRowDensity:S="standard",includeCardSignatures:R=!1,showSignatures:E=!0,reserveStampSpace:$e=!1}=u,pe=!((Pe=s.name)!=null&&Pe.trim())&&!((X=s.serialNumber)!=null&&X.trim()),se=_r(k,"single"),Me=Math.max(60,Math.min(140,Number(u.customScalePercent)||100)),l=(u.printFontScale==="compact"?.93:u.printFontScale==="large"?1.08:1)*(Me/100),xe=me=>`${(me*l).toFixed(2)}pt`,be=se.versoRows[S],W=be.priseEnCharge,Q=be.affectation,ae=be.reforme,ue=R&&E?ta(u):[];return`
    <div class="bd-card">
      <div class="bd-doc-title-row">
        <div class="bd-doc-title-ar">
          بطاقة جرد الوسائل التعليمية
          ${pe?"":`<span style="font-family:'JetBrains Mono',monospace;margin-inline-start:6px;">(${N(s.serialNumber)})</span>`}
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
              ${Array.from({length:W}).map(()=>`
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
              ${Array.from({length:Q}).map(()=>`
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
              ${Array.from({length:ae}).map(()=>`
                <tr><td></td><td></td><td></td><td></td><td></td><td></td></tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        ${ue.length>0?`
          <div style="display: grid; grid-template-columns: repeat(${Math.max(1,ue.length)}, 1fr); gap: 6px; border: 1px solid #000000; padding: ${p?"2px 4px":"4px 6px"}; font-size: ${xe(p?5:6)}; font-weight: 800; text-align: center; flex-shrink: 0;">
            ${ue.map(me=>`
              <div>
                <div style="text-decoration: underline;">${N(me.title.replace(/:$/,""))}</div>
                <div style="height: ${p?"16px":"22px"}; display:flex; align-items:center; justify-content:center;">
                  ${$e?'<span class="card-stamp-circle">الختم</span>':""}
                </div>
              </div>
            `).join("")}
          </div>
        `:""}
      </div>
    </div>
  `}async function ra(s){const u=ys(s),p=s.printScope==="table"?"سجل بطاقات الجرد العام":s.items.length===1?`بطاقة جرد رقم ${s.items[0].serialNumber} - ${s.items[0].name}`:`بطاقات الجرد (${s.items.length} تجهيز)`,{PrintService:k}=await Zs(async()=>{const{PrintService:S}=await import("./index-Do9BFb84.js").then(R=>R.aK);return{PrintService:S}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await k.printHtml(u,{title:p})}async function sa(s){var R;let u=null;if(typeof window<"u")try{u=window.open("","_blank")}catch{u=null}const p=ys({...s,standaloneToolbar:s.standaloneToolbar??!0}),k=s.printScope==="table"?"سجل بطاقات الجرد العام — تبويب مستقل":s.items.length===1&&((R=s.items[0])!=null&&R.name)?`بطاقة الوسائل التعليمية — ${s.items[0].serialNumber||""} ${s.items[0].name}`.trim():`بطاقات الوسائل التعليمية (${s.items.length}) — تبويب مستقل`,{PrintService:S}=await Zs(async()=>{const{PrintService:E}=await import("./index-Do9BFb84.js").then($e=>$e.aK);return{PrintService:E}},__vite__mapDeps([0,1,2,3,4,5,6]),import.meta.url);await S.printInNewTab(p,{title:k,existingWindow:u,autoPrint:s.autoPrint??!0})}function aa(s,u){const p=ys(s),k=new Blob([p],{type:"text/html;charset=utf-8"}),S=URL.createObjectURL(k),R=document.createElement("a"),E=u||`بطاقة_جرد_الوسائل_التعليمية_${s.paperFormat}.html`;R.href=S,R.download=E,document.body.appendChild(R),R.click(),document.body.removeChild(R),setTimeout(()=>URL.revokeObjectURL(S),1500)}function Xa({isOpen:s,onClose:u,items:p,initialItem:k,initialScope:S="all",initialMode:R="filled",initialPaperFormat:E="A5",initialPrintSides:$e="both",initialColorMode:pe="color",initialIncludeHeader:se=!0,initialIncludeQr:Me=!0,initialIncludeSupervisorStamp:l=!0,initialCopies:xe=1,initialLineStyle:be="dotted",initialFinancialTableHeight:W="compact",initialDuplexOrder:Q="interleaved",initialQrPayloadMode:ae="short",initialIncludePageFooter:ue=!1,initialPrintFontScale:Pe="normal",initialPaperMargins:X="standard",initialShowDualCutLine:me=!0,initialCardBorderStyle:F="classic",initialVersoRowDensity:O="standard",initialDidacticOverrides:C,schoolInfo:j}){const{settings:o,updateSettings:A,saveSettingsToCloud:ye,isSaving:Se}=Ys(),{jobTitle:U}=Ws(),[je,ne]=n.useState(R),x="bilingual_didactic",[c,D]=n.useState(S),[d,we]=n.useState(E),[ve,G]=n.useState($e),[oe,q]=n.useState("front"),[Ue,V]=n.useState("front"),_e=c==="table"?Ue:oe,[ie,$]=n.useState("page"),[v,le]=n.useState({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),[he,qe]=n.useState(0),[z,er]=n.useState(""),Te=n.useRef(null),[Fe,J]=n.useState(()=>S==="table"?78:100),[Le,Ve]=n.useState(!1),[Ee,jt]=n.useState(!0),[ee,xt]=n.useState(!1),[nt,ot]=n.useState("");n.useEffect(()=>{J(c==="table"?78:100)},[c]),n.useEffect(()=>{Te.current&&(Te.current.scrollTop=0,Te.current.scrollLeft=0)},[c,d,oe,je]);const[fe,Ke]=n.useState(xe),[re,De]=n.useState(pe),[rt,Ye]=n.useState(pe==="grayscale"),[Ne,wt]=n.useState(se),[ke,Ft]=n.useState(Me),[We,Lt]=n.useState(!0),[it,tr]=n.useState(l),[ce,Et]=n.useState(be),[bt,Dt]=n.useState(W),[ut,rr]=n.useState(Q),[mt,vt]=n.useState(ae),[Xe,Gt]=n.useState(ue),[Ze,Jt]=n.useState(Pe),[Ce,Nt]=n.useState(X),[kt,gr]=n.useState(me),[Be,$t]=n.useState(F),[Ge,zt]=n.useState(O),[B,sr]=n.useState("auto"),[K,Mt]=n.useState(o.layout.gutterMm??0),[lt,Bt]=n.useState(o.layout.fontFamily||"Cairo"),[ht,st]=n.useState(o.layout.customScalePercent??100),[Ie,ar]=n.useState(o.layout.lineHeight||"normal"),[ct,yr]=n.useState(o.appearance.tableStriped??!1),[H,Qt]=n.useState(o.appearance.compactRows??!1),[Y,te]=n.useState(o.appearance.highContrastBorders??!1),[Qe,jr]=n.useState(o.appearance.printBackgrounds??!0),[T,St]=n.useState(o.appearance.watermark||"none"),[Ot,wr]=n.useState(o.appearance.customWatermarkText||""),[Oe,Z]=n.useState(o.institution.headerStyle||"official"),[et,vr]=n.useState(!1),[dt,Nr]=n.useState(!1),[Tt,kr]=n.useState(o.institution.showInstitutionDetails!==!1),[ft,$r]=n.useState(!1),[Ct,Sr]=n.useState(!1),[Pt,Ir]=n.useState(o.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية"),[_t,Rr]=n.useState(o.institution.ministry||"وزارة التربية الوطنية"),[It,Kt]=n.useState(j.directorate),[gt,Cr]=n.useState(j.schoolName),[He,Fr]=n.useState(j.commune),[At,t]=n.useState(o.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"),[a,i]=n.useState(j.academicYear||o.institution.academicYear||"2026/2027"),[f,P]=n.useState(o.institution.customLogoUrl||""),[g,_]=n.useState(o.appearance.showPrintDateTime??!0),[ge,Ht]=n.useState(""),[de,Re]=n.useState(o.signatures.showSignatures??!0),[Ut,Zr]=n.useState(!1),[Lr,na]=n.useState(!0),[Er,oa]=n.useState("المقتصد / مسير المصالح الاقتصادية"),[nr,js]=n.useState(o.signatures.showLabManager??!0),[or,ws]=n.useState(Zt(U,o.signatures.labManagerTitle)),[ir,vs]=n.useState(o.signatures.nazirTitle||"الناظر (الختم والإمضاء)"),[lr,Ns]=n.useState(o.signatures.showTeacher??!1),[cr,ks]=n.useState(o.signatures.teacherTitle||"الأستاذ المؤطر"),[dr,$s]=n.useState(o.signatures.showInspector??!1),[pr,Ss]=n.useState(o.signatures.inspectorTitle||"مفتش المادة"),[xr,Cs]=n.useState(o.signatures.showPrincipal??!0),[br,As]=n.useState(o.signatures.principalTitle||"مدير المؤسسة"),[Xt,Gr]=n.useState(o.signatures.reserveStampSpace??!1),[qt,Dr]=n.useState(!1),[ia,zs]=n.useState(!1);n.useEffect(()=>{if(s)if(ne(R),D(S),we(E),G($e),De(pe),Ye(pe==="grayscale"),wt(se),Ft(Me),Lt(!0),tr(l),Ke(xe),Et(be),Dt(W),rr(Q),vt(ae),Gt(ue||!!o.appearance.showPageNumbers),Jt(Pe),Nt(X),gr(me),$t(F),zt(O),sr("auto"),Mt(o.layout.gutterMm??0),V("front"),Bt(o.layout.fontFamily||"Cairo"),st(o.layout.customScalePercent??100),ar(o.layout.lineHeight||"normal"),yr(!1),Qt(o.appearance.compactRows??!1),te(o.appearance.highContrastBorders??!1),jr(o.appearance.printBackgrounds??!0),St(o.appearance.watermark||"none"),wr(o.appearance.customWatermarkText||""),Z(o.institution.headerStyle||"official"),vr(S==="table"?o.institution.showRepublicHeader??!0:!1),Nr(S==="table"?o.institution.showMinistry??!0:!1),kr(o.institution.showInstitutionDetails!==!1),$r(S==="table"?!!o.institution.showLogo:!1),Sr(S==="table"?o.institution.showDate??!0:!1),Ir(o.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية"),Rr(o.institution.ministry||"وزارة التربية الوطنية"),Kt(j.directorate||o.institution.directorate),Cr(j.schoolName||o.institution.school),Fr(j.commune||o.institution.commune||""),t(o.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"),i(j.academicYear||o.institution.academicYear||"2026/2027"),P(o.institution.customLogoUrl||""),_(o.appearance.showPrintDateTime??!0),Ht(""),Re(o.signatures.showSignatures??!0),Zr(!1),js(o.signatures.showLabManager??!0),ws(Zt(U,o.signatures.labManagerTitle)),vs(o.signatures.nazirTitle||"الناظر (الختم والإمضاء)"),Ns(o.signatures.showTeacher??!1),ks(o.signatures.teacherTitle||"الأستاذ المؤطر"),$s(o.signatures.showInspector??!1),Ss(o.signatures.inspectorTitle||"مفتش المادة"),Cs(o.signatures.showPrincipal??!0),As(o.signatures.principalTitle||"مدير المؤسسة"),Gr(o.signatures.reserveStampSpace??!1),le({fichier:(C==null?void 0:C.fichier)||"",section:(C==null?void 0:C.section)||"",characteristics:(C==null?void 0:C.characteristics)||"",accessories:(C==null?void 0:C.accessories)||"",entryDate:(C==null?void 0:C.entryDate)||"",affectation:(C==null?void 0:C.affectation)||""}),k&&p.length>0){const r=p.findIndex(y=>y.id===k.id||y.serialNumber===k.serialNumber);qe(r>=0?r:0)}else qe(0)},[s,k,S,R,E,$e,pe,se,Me,l,xe,be,W,Q,ae,ue,Pe,X,me,F,O,C,p.length]);const yt=n.useMemo(()=>p.length===0?{id:"dummy",serialNumber:"001/2026",name:"مجهر ضوئي ثنائي العينية",foundationalInventory:"تأسيسي 2024",decennialReview:"عشرية 2025",totalQuantity:4,supplier:"الديوان الوطني للمطبوعات المدرسية",price:"45000.00 دج",location:"مخبر العلوم الفيزيائية و العلوم الطبيعية - خزانة 02",status:"جيدة",notes:"معدات بصرية كاملة الملحقات"}:p[he]||p[0],[p,he]);n.useMemo(()=>{if(!z.trim())return p;const r=z.toLowerCase();return p.filter(y=>y.name.toLowerCase().includes(r)||y.serialNumber.toLowerCase().includes(r)||y.supplier&&y.supplier.toLowerCase().includes(r))},[p,z]);const Ae=je==="blank",L=n.useMemo(()=>_r(d,Ae?"single":c),[d,c,Ae]),Vt=n.useMemo(()=>Ks({itemCount:p.length,paperFormat:d,printSides:ve,printScope:Ae?"single":c,copies:fe,isBlank:Ae}),[p.length,d,ve,c,fe,Ae]),Br=r=>{r==="official_a5"?(ne("filled"),we("A5"),G("both"),De("color"),Ye(!1),wt(!0),Ft(!0),Dt("compact"),Nt("standard"),$t("classic"),zt("standard"),Ke(1)):r==="eco_dual"?(ne("filled"),we("A4_DUAL"),G("both"),De("grayscale"),Ye(!0),Dt("compact"),rr("front_then_back"),gr(!0),Nt("narrow"),zt("compact")):r==="front_audit"?(ne("filled"),we("A4"),G("front"),De("color"),Ye(!1),Ft(!0),vt("full"),Gt(!0),Nt("standard"),$t("double")):r==="blank_batch"&&(ne("blank"),D("single"),we("A5"),G("both"),Et("dotted"),Dt("compact"),Ke(10))},ur=n.useCallback(()=>{const r=I=>({...I,fichier:v.fichier.trim()||I.fichier,section:v.section.trim()||I.section,characteristics:v.characteristics.trim()||I.characteristics,accessories:v.accessories.trim()||I.accessories,entryDate:v.entryDate.trim()||I.entryDate,affectation:v.affectation.trim()||I.affectation});let y=[];return Ae?y=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...v}]:c==="table"||c==="all"?y=p.map(r):y=[r(yt)],{items:y,paperFormat:d,printSides:ve,printScope:Ae?"single":c,cardTemplate:x,directorate:It||j.directorate,schoolName:gt||j.schoolName,commune:He||j.commune,academicYear:a||j.academicYear||"2026/2027",includeOfficialHeader:Ne,includeQrCode:ke,includeStampBox:We,includeSupervisorStamp:it,colorMode:re,isEconomical:re==="grayscale",copies:fe,lineStyle:ce,financialTableHeight:bt,duplexOrder:ut,qrPayloadMode:mt,includePageFooter:Xe,printFontScale:Ze,paperMargins:Ce,showDualCutLine:kt,cardBorderStyle:Be,versoRowDensity:Ge,orientation:B,gutterMm:K,fontFamily:lt,customScalePercent:ht,lineHeight:Ie,tableStriped:ct,compactRows:H,highContrastBorders:Y,printBackgrounds:Qe,watermark:T,customWatermarkText:Ot,headerStyle:Oe,country:Pt,ministry:_t,laboratory:At,logoUrl:f,showRepublicHeader:et,showMinistry:dt,showInstitutionDetails:Tt,showLogo:ft,showDate:Ct,showPrintDateTime:g,customDisclaimer:ge,showSignatures:de,showEconomist:Lr,economistTitle:Er,showLabManager:nr,labManagerTitle:or,nazirTitle:ir,showTeacher:lr,teacherTitle:cr,showInspector:dr,inspectorTitle:pr,showPrincipal:xr,principalTitle:br,reserveStampSpace:Xt,includeCardSignatures:Ut}},[Ae,c,p,yt,d,ve,j,It,gt,He,a,Ne,ke,We,it,re,rt,fe,ce,bt,ut,mt,Xe,Ze,Ce,kt,Be,Ge,v,B,K,lt,ht,Ie,ct,H,Y,Qe,T,Ot,Oe,Pt,_t,At,f,et,dt,Tt,ft,Ct,g,ge,de,Lr,Er,nr,or,ir,lr,cr,dr,pr,xr,br,Xt,Ut]),la=n.useCallback(async()=>{A({institution:{...o.institution,country:Pt,ministry:_t,directorate:It,school:gt,commune:He,laboratory:At,academicYear:a,headerStyle:Oe,showRepublicHeader:et,showMinistry:dt,showLogo:ft,showDate:Ct,showInstitutionDetails:Tt,customLogoUrl:f},layout:{...o.layout,paperSize:d==="A5"?"a5":"a4",orientation:B==="auto"?o.layout.orientation:B,margins:Ce==="narrow"?"compact":Ce==="wide"?"spacious":"standard",fontSizeScale:Ze==="compact"?"small":Ze==="large"?"large":"normal",fontFamily:lt,copies:fe,gutterMm:K,customScalePercent:ht,lineHeight:Ie},appearance:{...o.appearance,colorMode:re==="bw"?"blackAndWhite":re,tableStriped:ct,compactRows:H,printBackgrounds:Qe,highContrastBorders:Y,watermark:T,customWatermarkText:Ot,borderStyle:Be==="double"?"double_official":Be==="minimal"?"minimal":Be==="high_contrast"?"high_contrast":"standard",showPageNumbers:Xe,showPrintDateTime:g},signatures:{...o.signatures,showSignatures:de,showLabManager:nr,labManagerTitle:or,showPrincipal:xr,principalTitle:br,showNazir:it,nazirTitle:ir,showTeacher:lr,teacherTitle:cr,showInspector:dr,inspectorTitle:pr,reserveStampSpace:Xt,customDisclaimer:ge}});const r=await ye();ot(r?"تم حفظ الإعدادات كافتراضية":"تم الحفظ محلياً"),setTimeout(()=>ot(""),2800)},[A,ye,o,Pt,_t,It,gt,He,At,a,Oe,et,dt,ft,Ct,Tt,f,d,B,Ce,Ze,lt,fe,K,ht,Ie,re,ct,H,Qe,Y,T,Ot,Be,Xe,g,de,nr,or,xr,br,it,ir,lr,cr,dr,pr,Xt,ge]),ca=n.useCallback(()=>{sr("auto"),Mt(0),Bt("Cairo"),st(100),ar("normal"),Jt("normal"),Nt("standard"),Ke(1),De("color"),Ye(!1),$t("classic"),yr(!1),Qt(!1),te(!1),jr(!0),St("none"),wr(""),Z("official"),wt(!0),vr(c==="table"),Nr(c==="table"),kr(!0),$r(!1),Sr(c==="table"),Lt(!0),Ft(!0),vt("short"),Gt(!1),_(!0),Ht(""),Re(!0),Zr(!1),Gr(!1),ot("تمت استعادة الإعدادات الافتراضية"),setTimeout(()=>ot(""),2500)},[c]),Ar=n.useCallback(async()=>{Dr(!0);try{await ra(ur())}catch(r){console.error("Print cards error:",r)}finally{Dr(!1)}},[ur]),Jr=n.useCallback(async()=>{Dr(!0);try{await sa({...ur(),standaloneToolbar:!0,autoPrint:!0})}catch(r){console.error("Standalone tab print error:",r)}finally{Dr(!1)}},[ur]),da=n.useCallback(()=>{aa(ur())},[ur]);n.useEffect(()=>{if(!s)return;const r=y=>{(y.ctrlKey||y.metaKey)&&y.key.toLowerCase()==="p"?(y.preventDefault(),Ar()):y.key==="Escape"?u():y.key==="ArrowRight"&&c==="single"&&!Ae?qe(I=>I>0?I-1:p.length-1):y.key==="ArrowLeft"&&c==="single"&&!Ae&&qe(I=>I<p.length-1?I+1:0)};return window.addEventListener("keydown",r),()=>window.removeEventListener("keydown",r)},[s,Ar,u,c,Ae,p.length]);const pa=()=>{zs(!0);try{const r=p.map((at,Tr)=>({"الرقم الترتيبي":Tr+1,"رقم الجرد العام":at.serialNumber,"تعيين الشيء / التجهيز":at.name,"الجرد التأسيسي":at.foundationalInventory||"---","المراجعة العشرية":at.decennialReview||"---","الكمية الإجمالية":at.totalQuantity,"المصدر والممون":at.supplier||"---","مكان الحفظ والتواجد":at.location||"---","الحالة الوظيفية":at.status||"جيدة","تاريخ الخروج":at.exitDate||"---",ملاحظات:at.notes||"---"})),y=fr.json_to_sheet(r);y["!cols"]=[{wch:10},{wch:15},{wch:30},{wch:15},{wch:15},{wch:10},{wch:25},{wch:25},{wch:15},{wch:15},{wch:30}];const I=fr.book_new();fr.book_append_sheet(I,y,"سجل بطاقات الجرد"),Gs(I,`سجل_بطاقات_الجرد_${j.schoolName}_${new Date().toISOString().split("T")[0]}.xlsx`)}catch(r){console.error("Excel export error:",r)}finally{zs(!1)}};if(!s)return null;const Kr=It||j.directorate,Ms=gt||j.schoolName,xa=He||j.commune,Qr=a||j.academicYear||"2026/2027",zr=Wt(Ms,xa),Or=B==="auto"?L.orientation:B,Xr=c==="table"?Or==="portrait"?{w:"210mm",h:"297mm",isLandscape:!1}:{w:"297mm",h:"210mm",isLandscape:!0}:d==="A5"?Or==="landscape"?{w:"210mm",h:"148mm",isLandscape:!0}:{w:"148mm",h:"210mm",isLandscape:!1}:Or==="landscape"?{w:"297mm",h:"210mm",isLandscape:!0}:{w:"210mm",h:"297mm",isLandscape:!1},Ts=T==="official"?"رسمي — OFFICIAL":T==="draft"?"مسودة عمل — DRAFT":T==="confidential"?"سري للغاية — CONFIDENTIAL":T==="certified"?"نسخة للمصادقة — CERTIFIED":T==="lab_copy"?"خاص بالمخبر — LAB COPY":T==="custom"?Ot.trim():"",es=lt==="Amiri"?"'Amiri', 'Cairo', 'Times New Roman', serif":lt==="ManaraDocs"?"'ManaraDocs', 'ManaraDocsAmatti', 'Cairo', 'Amiri', sans-serif":lt==="system"?"system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif":"'Cairo', 'Amiri', 'Segoe UI', Tahoma, Arial, sans-serif",ts=Ie==="compact"?1.15:Ie==="relaxed"?1.45:1.25,ba=Math.max(60,Math.min(140,Number(ht)||100)),ua=(Ze==="compact"?.93:Ze==="large"?1.08:1)*(ba/100),h=r=>`${(r*ua).toFixed(2)}pt`,Mr=de?[...Lr?[{title:Er.trim()||"المقتصد / مسير المصالح الاقتصادية"}]:[],...nr?[{title:Zt(or,U,o.signatures.labManagerTitle)}]:[],...it?[{title:ir.trim()||"الناظر (الختم والإمضاء)"}]:[],...lr?[{title:cr.trim()||"الأستاذ المؤطر"}]:[],...dr?[{title:pr.trim()||"مفتش المادة"}]:[],...xr?[{title:br.trim()||"مدير المؤسسة"}]:[]]:[],Ps=f.trim()||"/ministry-logo.png",_s=g?new Date().toLocaleString("ar-DZ",{dateStyle:"short",timeStyle:"short"}):new Date().toLocaleDateString("ar-DZ");return e.jsx(qr,{children:e.jsx("div",{className:"fixed inset-0 z-[120] flex items-center justify-center p-1 sm:p-3 md:p-4 bg-black/75 backdrop-blur-sm rtl font-sans no-print select-none",dir:"rtl",children:e.jsxs(Pr.div,{initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},transition:{duration:.2},className:`relative w-full bg-surface rounded-3xl shadow-2xl border border-outline/15 flex flex-col overflow-hidden transition-all duration-300 ${Le?"max-w-[99vw] h-[98vh] max-h-[99vh] rounded-xl":"max-w-7xl h-[95vh] max-h-[980px]"}`,children:[e.jsxs("div",{className:"px-4 sm:px-5 py-3 bg-surface-container-low border-b border-outline/10 flex flex-wrap items-center justify-between gap-2.5 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25 shrink-0",children:e.jsx(Yt,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm sm:text-base font-black text-primary leading-tight",children:"معاينة وإعدادات طباعة بطاقات الجرد الرسمية"}),e.jsxs("p",{className:"text-[11px] text-on-surface/60 font-medium tabular-nums",children:[zr," · ",Kr," · ",p.length," تجهيز · ",Vt.pagesCount," صفحة (",Vt.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex items-center bg-surface p-1 rounded-2xl border border-outline/10 shadow-xs",children:[e.jsxs("button",{type:"button",onClick:()=>{ne("filled"),D("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!Ae&&c==="single"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(mr,{size:13}),"بطاقة مفردة"]}),e.jsxs("button",{type:"button",onClick:()=>{ne("filled"),D("all")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!Ae&&c==="all"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(Vr,{size:13}),"جميع البطاقات (",p.length,")"]}),e.jsxs("button",{type:"button",onClick:()=>{ne("blank"),D("single")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${Ae?"bg-amber-600 text-white shadow-xs":"text-on-surface/70 hover:text-amber-700"}`,children:[e.jsx(Yr,{size:13}),"استمارة فارغة (للملء اليدوي)"]}),e.jsxs("button",{type:"button",onClick:()=>{ne("filled"),D("table")},className:`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${!Ae&&c==="table"?"bg-primary text-on-primary shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:[e.jsx(hr,{size:13}),"السجل كجدول"]})]}),e.jsxs("div",{className:"flex items-center gap-1.5 sm:gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>jt(r=>!r),className:`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border cursor-pointer ${Ee?"bg-primary/15 text-primary border-primary/30 shadow-xs":"bg-surface text-on-surface/70 border-outline/10 hover:text-primary hover:bg-surface-container"}`,title:"إظهار / إخفاء لوحة خيارات وتنسيق الطباعة",children:[e.jsx(ps,{size:14}),e.jsx("span",{className:"hidden sm:inline",children:"خيارات الطباعة"})]}),e.jsxs("button",{type:"button",onClick:pa,disabled:ia,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-emerald-700 dark:text-emerald-400 border border-emerald-300/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50",title:"تصدير السجل إلى ملف Excel",children:[e.jsx(hr,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير Excel"})]}),e.jsxs("button",{type:"button",onClick:da,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-primary border border-primary/25 hover:bg-primary/5 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"تنزيل ملف HTML جاهز للطباعة (A4 / A5)",children:[e.jsx(mr,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تصدير HTML"})]}),e.jsxs("button",{type:"button",onClick:Ar,disabled:qt,className:"px-3 py-2 rounded-xl text-xs font-black bg-surface text-rose-700 dark:text-rose-400 border border-rose-300/40 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"حفظ أو تحميل كملف PDF (عبر نافذة الطباعة الرسمية)",children:[e.jsx(xs,{size:14}),e.jsx("span",{className:"hidden md:inline",children:"تحميل PDF"})]}),e.jsxs("button",{type:"button",onClick:Jr,disabled:qt,className:"px-3 py-2 rounded-xl text-xs font-black bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-600 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"فتح وطباعة بطاقة الوسائل التعليمية في تبويب متصفح مستقل",children:[e.jsx(Rt,{size:14}),e.jsx("span",{children:"تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:()=>Ve(r=>!r),className:"p-2 text-on-surface/60 hover:text-primary hover:bg-surface-container rounded-xl transition-colors cursor-pointer border border-outline/10",title:Le?"إنهاء ملء الشاشة":"ملء الشاشة",children:Le?e.jsx(ka,{size:16}):e.jsx($a,{size:16})}),e.jsx("button",{type:"button",onClick:Ar,disabled:qt,className:"px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-xs font-black shadow-lg shadow-primary/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50",children:qt?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(Yt,{size:16}),e.jsx("span",{children:"طباعة الآن (Ctrl+P)"})]})}),e.jsx("button",{type:"button",onClick:u,className:"p-2 text-on-surface/60 hover:text-error hover:bg-error/10 rounded-xl transition-colors cursor-pointer border border-outline/10",title:"إغلاق النافذة (Esc)",children:e.jsx(bs,{size:18})})]})]}),e.jsxs("div",{className:"flex-1 flex overflow-hidden relative",children:[e.jsx(qr,{initial:!1,children:Ee&&e.jsxs(Pr.div,{initial:{width:0,opacity:0},animate:{width:376,opacity:1},exit:{width:0,opacity:0},transition:{duration:.2},className:"bg-surface-container-low border-e border-outline/10 flex flex-col shrink-0 overflow-hidden z-10",children:[e.jsxs("div",{className:"p-3 pb-2 border-b border-outline/10 space-y-2.5 shrink-0 bg-surface-container-low",children:[e.jsxs("div",{className:"px-2.5 py-2 rounded-xl bg-surface border border-primary/15 flex items-center justify-between gap-2 text-[10.5px]",children:[e.jsxs("div",{className:"flex items-center gap-1.5 min-w-0",children:[e.jsx("span",{className:"w-2 h-2 rounded-full bg-primary shrink-0"}),e.jsx("span",{className:"font-black text-primary truncate",children:L.paperLabel})]}),e.jsxs("span",{className:"font-mono font-bold text-on-surface/65 shrink-0 tabular-nums",children:[L.dimensionsMm," · ",Or==="landscape"?"أفقي":"عمودي"]})]}),e.jsx("div",{role:"tablist","aria-label":"أقسام خيارات الطباعة",className:"grid grid-cols-3 gap-1 bg-surface p-1 rounded-xl border border-outline/15",children:[{id:"page",label:"الصفحة",icon:Vr},{id:"appearance",label:"المظهر",icon:Sa},{id:"watermark",label:"العلامة",icon:Es},{id:"header",label:"الترويسة",icon:Js},{id:"signatures",label:"التوقيعات",icon:Ca},{id:"fields",label:"الحقول",icon:Yr}].map(r=>{const y=r.icon,I=ie===r.id;return e.jsxs("button",{type:"button",role:"tab","aria-selected":I,onClick:()=>$(r.id),className:`py-1.5 px-1.5 rounded-lg text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${I?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"}`,children:[e.jsx(y,{size:12,className:"shrink-0"}),e.jsx("span",{className:"truncate",children:r.label})]},r.id)})})]}),e.jsxs("div",{className:"flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3.5 text-right",children:[ie==="page"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3.5",children:[e.jsxs("div",{className:"p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsxs("span",{className:"font-black text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-1.5 whitespace-nowrap",children:[e.jsx(Rt,{size:14,className:"shrink-0"}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap shrink-0",children:d==="A4_DUAL"?"A4 مزدوج":d})]}),e.jsx("p",{className:"text-[10.5px] text-on-surface/70 leading-relaxed",children:"يفتح بطاقة الوسائل التعليمية (عربي/فرنسي) في تبويب متصفح مستقل بكامل العرض للطباعة المباشرة."}),e.jsxs("button",{type:"button",onClick:Jr,disabled:qt,className:"w-full py-2 px-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Rt,{size:13}),e.jsx("span",{children:"فتح وطباعة البطاقة في تبويب مستقل"})]})]}),e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-outline/15 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Es,{size:13}),e.jsx("span",{children:"أوضاع طباعة ذكية سريعة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 tabular-nums",children:[Vt.pagesCount," ص / ",Vt.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Br("official_a5"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A5 رسمي (الوجهان)"}),e.jsx("button",{type:"button",onClick:()=>Br("eco_dual"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>Br("front_audit"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-primary/10 hover:text-primary border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"مراجعة أمامية + QR"}),e.jsx("button",{type:"button",onClick:()=>Br("blank_batch"),className:"py-1.5 px-2 rounded-lg text-[10.5px] font-black bg-surface-container-low hover:bg-amber-500/15 hover:text-amber-800 border border-outline/10 transition-colors cursor-pointer text-start whitespace-nowrap truncate",children:"10 استمارات فارغة"})]})]}),c==="single"&&!Ae&&e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 shadow-xs space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("label",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(us,{size:14}),e.jsx("span",{children:"التجهيز المحدد للمعاينة"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60 bg-surface-container px-2 py-0.5 rounded-full",children:[he+1," / ",p.length]})]}),e.jsxs("div",{className:"flex items-center justify-between gap-1.5",children:[e.jsxs("button",{type:"button",onClick:()=>qe(r=>r>0?r-1:p.length-1),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",children:[e.jsx(Aa,{size:14}),e.jsx("span",{children:"السابق"})]}),e.jsx("div",{className:"text-[11px] font-black text-primary truncate max-w-[140px] text-center",children:yt.name}),e.jsxs("button",{type:"button",onClick:()=>qe(r=>r<p.length-1?r+1:0),className:"p-1.5 rounded-xl bg-surface-container hover:bg-primary hover:text-white transition-all text-xs font-bold border border-outline/10 flex items-center gap-1 cursor-pointer",children:[e.jsx("span",{children:"التالي"}),e.jsx(za,{size:14})]})]}),e.jsx("select",{value:he,onChange:r=>qe(Number(r.target.value)),className:"w-full px-2.5 py-1.5 rounded-xl border border-outline/15 bg-surface text-xs font-bold focus:border-primary outline-none cursor-pointer",children:p.map((r,y)=>e.jsxs("option",{value:y,children:[y+1,". ",r.serialNumber," — ",r.name]},r.id||y))})]}),L.supportsCardOptions?e.jsxs("div",{className:"space-y-1.5",children:[e.jsxs("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:[e.jsx("span",{children:"مقاس الورق (Format):"}),e.jsx("span",{className:"text-[10px] text-primary font-mono font-bold",children:L.dimensionsMm})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"A5",label:"A5 قياسي",desc:"148×210 mm"},{id:"A4",label:"A4 كامل",desc:"210×297 mm"},{id:"A4_DUAL",label:"A4 مزدوج",desc:"بطاقتان/ورقة"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>we(r.id),className:`p-2 rounded-xl text-center border-2 transition-all cursor-pointer ${d===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:[e.jsx("div",{className:"text-xs font-black",children:r.label}),e.jsx("div",{className:"text-[9px] text-on-surface/50 font-mono mt-0.5",children:r.desc})]},r.id))})]}):e.jsxs("div",{className:"p-2.5 rounded-xl bg-primary/5 border border-primary/20 space-y-1 text-xs",children:[e.jsx("div",{className:"font-black text-primary",children:"تنسيق جدول السجل العام"}),e.jsxs("p",{className:"text-[10.5px] text-on-surface/70 leading-relaxed",children:["وضع الجدول يطبع افتراضياً على مقاس ",e.jsx("b",{children:"A4 أفقي (297×210 mm)"})," ويمكنك تغيير الاتجاه أدناه."]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"اتجاه الورقة (Orientation):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"auto",label:"تلقائي"},{id:"portrait",label:"عمودي"},{id:"landscape",label:"أفقي"}].map(r=>e.jsx("button",{type:"button",onClick:()=>sr(r.id),className:`py-1.5 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${B===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"هوامش الصفحة:"}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:L.marginMm[Ce]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"narrow",label:"ضيق"},{id:"standard",label:"قياسي"},{id:"wide",label:"واسع"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>Nt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${Ce===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r.label," (",L.marginMm[r.id],")"]},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"هامش التثقيب والتجليد (Binding Gutter):"}),e.jsxs("span",{className:"text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums",children:[K," mm"]})]}),e.jsx("div",{className:"grid grid-cols-4 gap-1",children:[0,5,10,15].map(r=>e.jsx("button",{type:"button",onClick:()=>Mt(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${K===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r===0?"بدون":`${r} مم`},r))}),e.jsx("input",{type:"range",min:0,max:20,step:1,value:K,onChange:r=>Mt(Number(r.target.value)),className:"w-full accent-primary cursor-pointer","aria-label":"هامش التثقيب والتجليد بالمليمتر"}),K>0&&e.jsxs("p",{className:"text-[10px] font-bold text-on-surface/65 leading-relaxed",children:["تلقائي على الوجهين: ",e.jsx("span",{className:"text-primary",children:"اليمين"})," في وجه الصفحة و",e.jsx("span",{className:"text-primary",children:"اليسار"})," في الصفحة الخلفية للورقة."]})]}),L.supportsCardOptions&&e.jsxs("div",{className:"space-y-2",children:[e.jsx("label",{className:"text-xs font-black text-on-surface/80 flex items-center justify-between",children:e.jsx("span",{children:"أوجه الطباعة (Recto / Verso):"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"both",label:"الوجهان معاً"},{id:"front",label:"أمامي فقط"},{id:"back",label:"خلفي فقط"}].map(r=>e.jsx("button",{type:"button",onClick:()=>G(r.id),className:`py-2 px-1 rounded-xl text-center border-2 transition-all cursor-pointer text-xs font-black ${ve===r.id?"border-primary bg-primary/10 text-primary shadow-xs":"border-outline/15 hover:border-outline/30 bg-surface text-on-surface/70"}`,children:r.label},r.id))})]}),L.supportsDuplexOrdering&&ve==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-1.5",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/80 block",children:["ترتيب الوجهين (",d==="A4_DUAL"?"لكل ورقة مزدوجة":"لكل بطاقة","):"]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>rr("interleaved"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${ut==="interleaved"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>rr("front_then_back"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${ut==="front_then_back"?"bg-primary text-white border-primary shadow-xs":"bg-surface border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,title:"يطبع جميع الأوجه الأمامية أولاً ثم الخلفية لتسهيل قلب الورق يدوياً",children:"يدوي (الأمام ثم الخلف)"})]})]}),L.supportsCutLine&&e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface border border-primary/20 cursor-pointer text-xs font-bold text-primary hover:bg-primary/5 transition-colors",children:[e.jsx("span",{children:"إظهار خط القص الفاصل بين البطاقتين"}),e.jsx("input",{type:"checkbox",checked:kt,onChange:r=>gr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),L.supportsCardOptions&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"عدد النسخ للطباعة:"}),e.jsxs("span",{className:"text-[10.5px] font-mono font-bold text-primary tabular-nums",children:[fe," نسخة"]})]}),e.jsx("div",{className:"grid grid-cols-4 gap-1",children:[1,2,3,5].map(r=>e.jsxs("button",{type:"button",onClick:()=>Ke(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${fe===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r,"×"]},r))}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>Ke(r=>Math.max(1,r-1)),className:"w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer",children:"-"}),e.jsx("input",{type:"number",min:"1",max:"99",value:fe,onChange:r=>Ke(Math.max(1,Math.min(99,parseInt(r.target.value)||1))),className:"flex-1 py-1.5 bg-surface-container-low text-center rounded-xl border border-outline/15 font-bold font-mono text-xs outline-none focus:border-primary"}),e.jsx("button",{type:"button",onClick:()=>Ke(r=>Math.min(99,r+1)),className:"w-8 h-8 rounded-xl bg-surface-container-low border border-outline/15 flex items-center justify-center font-black text-sm hover:bg-surface-container cursor-pointer",children:"+"})]})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"الخط العربي المعتمد (Font Family):"}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"Cairo",label:"Cairo (عصري إداري)"},{id:"Amiri",label:"Amiri (أميري رسمي)"},{id:"ManaraDocs",label:"ManaraDocs (ديواني/أماتي)"},{id:"system",label:"خط النظام الافتراضي"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Bt(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-start truncate ${lt===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"حجم الخط الأساسي:"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[(L.baseFontPt*(Ze==="compact"?.93:Ze==="large"?1.08:1)).toFixed(1),"pt"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Jt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Ze===r.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"نسبة ملاءمة النصوص (Scale %):"}),e.jsxs("span",{className:"text-[10px] font-mono font-black text-primary bg-primary/10 px-1.5 py-0.5 rounded tabular-nums",children:[ht,"%"]})]}),e.jsx("div",{className:"grid grid-cols-5 gap-1",children:[75,90,100,110,125].map(r=>e.jsxs("button",{type:"button",onClick:()=>st(r),className:`py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer tabular-nums ${ht===r?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r,"%"]},r))}),e.jsx("input",{type:"range",min:60,max:140,step:2,value:ht,onChange:r=>st(Number(r.target.value)),className:"w-full accent-primary cursor-pointer","aria-label":"نسبة ملاءمة النصوص بالمئة"})]})]}),ie==="appearance"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"نمط الألوان واستهلاك الحبر:"}),e.jsxs("div",{className:"grid grid-cols-3 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>{De("color"),Ye(!1)},className:`py-2 px-1 rounded-lg text-[10.5px] font-black border transition-all cursor-pointer text-center ${re==="color"?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"ملون رسمي"}),e.jsx("button",{type:"button",onClick:()=>{De("grayscale"),Ye(!0)},className:`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${re==="grayscale"?"bg-zinc-800 text-white border-zinc-900 shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"تدرج رمادي"}),e.jsx("button",{type:"button",onClick:()=>{De("bw"),Ye(!0)},className:`py-2 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${re==="bw"?"bg-black text-white border-black shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:"أبيض وأسود"})]})]}),L.supportsCardOptions&&e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/80 block",children:["نمط الإطار الخارجي للبطاقة (",d,"):"]}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"classic",label:"كلاسيكي قياسي"},{id:"double",label:"إطار مزدوج رسمي"},{id:"minimal",label:"خط خفيف 1px"},{id:"high_contrast",label:"تباين عالٍ 2.5px"}].map(r=>e.jsx("button",{type:"button",onClick:()=>$t(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Be===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"تباعد الأسطر (Line Height):"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مضغوط (1.15)"},{id:"normal",label:"قياسي (1.25)"},{id:"relaxed",label:"مريح (1.45)"}].map(r=>e.jsx("button",{type:"button",onClick:()=>ar(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Ie===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary block",children:"خيارات الجداول والخلفيات:"}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"حدود بارزة عالية التباين (High Contrast)"}),e.jsx("input",{type:"checkbox",checked:Y,onChange:r=>te(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"تظليل الصفوف المتناوبة في الجداول (Striped)"}),e.jsx("input",{type:"checkbox",checked:ct,onChange:r=>yr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"ضغط ارتفاع صفوف الجداول (Compact Rows)"}),e.jsx("input",{type:"checkbox",checked:H,onChange:r=>Qt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"طباعة الخلفيات والتظليل الملون (Backgrounds)"}),e.jsx("input",{type:"checkbox",checked:Qe,onChange:r=>jr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),L.supportsCardOptions&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"ارتفاع جدول القيد المالي (5 صفوف):"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[L.financeRowHeightPx[bt],"px"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(r=>e.jsxs("button",{type:"button",onClick:()=>Dt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer text-center ${bt===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70 hover:bg-surface-container"}`,children:[r.label," (",L.financeRowHeightPx[r.id],"px)"]},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80",children:"كثافة أسطر الظهر الخلفي (Verso):"}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-primary",children:[L.versoRows[Ge].priseEnCharge,"+",L.versoRows[Ge].affectation,"+",L.versoRows[Ge].reforme," سطر"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"compact",label:"مكثف"},{id:"standard",label:"قياسي"},{id:"spacious",label:"مريح"}].map(r=>e.jsx("button",{type:"button",onClick:()=>zt(r.id),className:`py-1.5 px-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Ge===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-amber-800 dark:text-amber-300 block",children:"تنسيق أسطر الكتابة والحقول الفارغة:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>Et("dotted"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${ce==="dotted"?"bg-amber-600 text-white border-amber-600":"bg-surface border-outline/15"}`,children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>Et("solid"),className:`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${ce==="solid"?"bg-amber-600 text-white border-amber-600":"bg-surface border-outline/15"}`,children:"أسطر متصلة (___)"})]})]})]}),ie==="watermark"&&e.jsx("div",{role:"tabpanel",className:"space-y-3",children:e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"العلامة المائية للوثيقة (Watermark):"}),e.jsx("p",{className:"text-[10.5px] text-on-surface/65 leading-relaxed",children:"تُطبع بشكل مائل وخفيف في خلفية كل صفحة أو بطاقة دون التأثير على وضوح البيانات."}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"none",label:"بدون علامة"},{id:"official",label:"رسمي — OFFICIAL"},{id:"draft",label:"مسودة عمل — DRAFT"},{id:"confidential",label:"سري للغاية — CONF"},{id:"certified",label:"للمصادقة — CERTIFIED"},{id:"lab_copy",label:"خاص بالمخبر — LAB"},{id:"custom",label:"نص مخصص..."}].map(r=>e.jsx("button",{type:"button",onClick:()=>St(r.id),className:`py-2 px-2 rounded-xl text-[10.5px] font-black border transition-all cursor-pointer text-start truncate ${T===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/75 hover:bg-surface-container"}`,children:r.label},r.id))}),T==="custom"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("label",{className:"text-[11px] font-black text-on-surface/80 block",children:"نص العلامة المائية المخصصة:"}),e.jsx("input",{type:"text",placeholder:"مثال: نسخة أرشيف المخبر 2026",value:Ot,onChange:r=>wr(r.target.value),className:"w-full px-2.5 py-2 rounded-xl border border-outline/15 bg-surface-container-low text-xs font-bold outline-none focus:border-primary"})]})]})}),ie==="header"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"طراز الترويسة (Header Style):"}),e.jsx("div",{className:"grid grid-cols-2 gap-1.5",children:[{id:"official",label:"رسمي مزدوج (الجمهورية)"},{id:"compact",label:"مختصر أفقي"},{id:"modern",label:"عصري بفاصل"},{id:"minimal",label:"بسيط نظيف"}].map(r=>e.jsx("button",{type:"button",onClick:()=>Z(r.id),className:`py-1.5 px-2 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${Oe===r.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:r.label},r.id))})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-primary block",children:"عناصر الترويسة الظاهرة:"}),L.supportsCardOptions&&e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"شريط الترويسة العلوي للبطاقة"}),e.jsx("input",{type:"checkbox",checked:Ne,onChange:r=>wt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"شعار الجمهورية الجزائرية"}),e.jsx("input",{type:"checkbox",checked:et,onChange:r=>vr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"اسم الوزارة الوصية"}),e.jsx("input",{type:"checkbox",checked:dt,onChange:r=>Nr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"تفاصيل المديرية والمؤسسة والمخبر"}),e.jsx("input",{type:"checkbox",checked:Tt,onChange:r=>kr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"شعار الوزارة / المؤسسة (Logo)"}),e.jsx("input",{type:"checkbox",checked:ft,onChange:r=>$r(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between py-1 cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"السنة الدراسية والتاريخ في الترويسة"}),e.jsx("input",{type:"checkbox",checked:Ct,onChange:r=>Sr(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"تحرير نصوص الترويسة والشعار:"}),e.jsx("input",{type:"text",placeholder:"الدولة (الجمهورية...)",value:Pt,onChange:r=>Ir(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الوزارة الوصية",value:_t,onChange:r=>Rr(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"مديرية التربية",value:It,onChange:r=>Kt(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"اسم المؤسسة",value:gt,onChange:r=>Cr(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"البلدية",value:He,onChange:r=>Fr(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"اسم المخبر",value:At,onChange:r=>t(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"السنة الدراسية",value:a,onChange:r=>i(r.target.value),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"رابط شعار مخصص (اختياري — الافتراضي شعار الوزارة)",value:f,onChange:r=>P(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary",dir:"ltr"})]}),L.supportsCardOptions&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 pb-2 border-b border-outline/10",children:[e.jsx("span",{children:"إظهار نص ختم المؤسسة داخل العمود (Cachet)"}),e.jsx("input",{type:"checkbox",checked:We,onChange:r=>Lt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-xs font-bold text-on-surface/80",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(ms,{size:14,className:"text-primary"}),e.jsx("span",{children:"رمز QR (يسار الترويسة العلوية)"}),e.jsxs("span",{className:"text-[9.5px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded",children:[L.qrSizePx,"px"]})]}),e.jsx("input",{type:"checkbox",checked:ke,onChange:r=>Ft(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),ke&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/75 block",children:"محتوى بيانات رمز QR:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1",children:[e.jsx("button",{type:"button",onClick:()=>vt("short"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${mt==="short"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:"مختصر (الرقم + الاسم)"}),e.jsx("button",{type:"button",onClick:()=>vt("full"),className:`py-1.5 px-1.5 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${mt==="full"?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/70"}`,children:"شامل (الموقع + السعر)"})]})]})]}),e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:Xe,onChange:r=>Gt(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"إظهار وقت الطباعة الدقيق مع التاريخ"}),e.jsx("input",{type:"checkbox",checked:g,onChange:r=>_(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("span",{className:"text-[10.5px] font-black text-on-surface/75 block",children:"ملاحظة أو تنبيه إداري أسفل الورقة:"}),e.jsx("input",{type:"text",placeholder:"مثال: وثيقة أصلية معتمدة لجرد المخبر",value:ge,onChange:r=>Ht(r.target.value),className:"w-full px-2.5 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]})]})]}),ie==="signatures"&&e.jsxs("div",{role:"tabpanel",className:"space-y-3",children:[e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-xs font-black text-primary",children:[e.jsx("span",{children:"تفعيل شريط التأشيرات والتوقيعات"}),e.jsx("input",{type:"checkbox",checked:de,onChange:r=>Re(r.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),L.supportsCardOptions&&e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"إظهار شريط التوقيعات أسفل البطاقة الفردية أيضاً"}),e.jsx("input",{type:"checkbox",checked:Ut,onChange:r=>Zr(r.target.checked),disabled:!de,className:"rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"})]}),e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/80 border-t border-outline/10 pt-2",children:[e.jsx("span",{children:"حجز مساحة دائرية للختم الرسمي (Stamp Space)"}),e.jsx("input",{type:"checkbox",checked:Xt,onChange:r=>Gr(r.target.checked),disabled:!de,className:"rounded text-primary focus:ring-primary h-4 w-4 disabled:opacity-40"})]})]}),de&&e.jsxs("div",{className:"p-3 rounded-2xl bg-surface border border-outline/10 space-y-2.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/80 block",children:"الموقعون وتخصيص صفاتهم:"}),[{checked:Lr,setChecked:na,title:Er,setTitle:oa,label:"المقتصد"},{checked:nr,setChecked:js,title:or,setTitle:ws,label:Zt(U,o.signatures.labManagerTitle)},{checked:it,setChecked:tr,title:ir,setTitle:vs,label:"الناظر"},{checked:lr,setChecked:Ns,title:cr,setTitle:ks,label:"الأستاذ المؤطر"},{checked:dr,setChecked:$s,title:pr,setTitle:Ss,label:"مفتش المادة"},{checked:xr,setChecked:Cs,title:br,setTitle:As,label:"مدير المؤسسة"}].map((r,y)=>e.jsxs("div",{className:`space-y-1.5 ${y>0?"pt-2 border-t border-outline/10":""}`,children:[e.jsxs("label",{className:"flex items-center justify-between cursor-pointer text-[11px] font-bold text-on-surface/85",children:[e.jsx("span",{children:r.label}),e.jsx("input",{type:"checkbox",checked:r.checked,onChange:I=>r.setChecked(I.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),r.checked&&e.jsx("input",{type:"text",value:r.title,onChange:I=>r.setTitle(I.target.value),className:"w-full px-2.5 py-1 rounded-lg border border-outline/15 bg-surface-container-low text-[10.5px] font-bold outline-none focus:border-primary"})]},r.label))]}),e.jsxs("div",{className:"pt-1",children:[e.jsxs("button",{type:"button",onClick:()=>xt(r=>!r),className:"w-full text-right text-[11px] font-bold text-primary hover:underline flex items-center justify-between cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1",children:[e.jsx(Ma,{size:13}),e.jsx("span",{children:"إرشادات طباعة الوجهين (Recto-Verso)"})]}),e.jsx("span",{children:ee?"▲":"▼"})]}),ee&&e.jsxs("div",{className:"mt-2 p-3 rounded-xl bg-primary/5 border border-primary/15 text-[10px] text-on-surface/80 leading-relaxed space-y-1",children:[e.jsxs("p",{children:["• ",e.jsx("b",{children:"مقاس A5:"})," هو المقاس الرسمي المعتمد لبطاقات جرد الوسائل التعليمية بالجزائر."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"الطباعة على وجهين:"})," اختر (الوجهان معاً) واضبط الطابعة على Flip on short edge."]}),e.jsxs("p",{children:["• ",e.jsx("b",{children:"A4 مزدوج:"})," بطاقتان A5 في ورقة واحدة مع ترقيم موحد أسفل الورقة وخط قص اختياري."]})]})]})]}),ie==="fields"&&e.jsx("div",{role:"tabpanel",className:"space-y-3",children:c==="table"?e.jsx("div",{className:"p-3 rounded-2xl bg-surface border border-outline/15 text-xs text-on-surface/70 leading-relaxed",children:"حقول التخصيص (الفهرس، الفرع، الخصائص، اللواحق) خاصة بنماذج البطاقات الفردية والمزدوجة (A5 / A4 / A4 مزدوج)."}):e.jsxs("div",{className:"p-3 bg-surface rounded-2xl border border-primary/15 space-y-2.5",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2",children:[e.jsx("span",{className:"text-xs font-black text-primary",children:"تخصيص حقول البطاقة (اختياري)"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>{const r=Wr(yt.name)||"وسائل تعليمية / Matériel didactique";le(y=>({...y,fichier:y.fichier||r,section:y.section||"مخبر العلوم / Labo Sciences",affectation:y.affectation||yt.location||"مخبر الوسائل التعليمية"}))},className:"text-[10px] font-black text-primary hover:underline cursor-pointer whitespace-nowrap",children:"اقتراح تلقائي"}),e.jsx("button",{type:"button",onClick:()=>le({fichier:"",section:"",characteristics:"",accessories:"",entryDate:"",affectation:""}),className:"text-[10px] font-bold text-on-surface/55 hover:text-error cursor-pointer whitespace-nowrap",children:"مسح"})]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier",value:v.fichier,onChange:r=>le(y=>({...y,fichier:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section",value:v.section,onChange:r=>le(y=>({...y,section:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]}),e.jsx("input",{type:"text",placeholder:"تاريخ الدخول / Date d'entrée",value:v.entryDate,onChange:r=>le(y=>({...y,entryDate:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الخصائص / Caractéristiques",value:v.characteristics,onChange:r=>le(y=>({...y,characteristics:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"اللواحق / Accessoires Éventuels",value:v.accessories,onChange:r=>le(y=>({...y,accessories:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation",value:v.affectation,onChange:r=>le(y=>({...y,affectation:r.target.value})),className:"w-full px-2 py-1.5 rounded-lg border border-outline/15 bg-surface-container-low text-[11px] font-bold outline-none focus:border-primary"})]})})]}),e.jsxs("div",{className:"p-3 border-t border-outline/10 bg-surface space-y-2 shrink-0",children:[nt&&e.jsx("div",{className:"px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-[11px] font-black text-center",children:nt}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsxs("button",{type:"button",onClick:la,disabled:Se,className:"py-2 px-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Ta,{size:13}),e.jsx("span",{children:Se?"جاري الحفظ...":"حفظ كافتراضي"})]}),e.jsxs("button",{type:"button",onClick:ca,className:"py-2 px-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 border border-outline/15 font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap",children:[e.jsx(Ds,{size:13}),e.jsx("span",{children:"استعادة الافتراضي"})]})]})]})]})}),e.jsxs("div",{className:"flex-1 min-w-0 bg-zinc-200/70 dark:bg-zinc-950 flex flex-col overflow-hidden relative",children:[e.jsxs("div",{className:"shrink-0 w-full flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-surface/95 backdrop-blur-md border-b border-outline/15 shadow-xs z-20",children:[c!=="table"&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>q("front"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${oe==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الأمامي (Recto)"}),e.jsx("button",{type:"button",onClick:()=>q("back"),className:`px-3 py-1 rounded-lg transition-all cursor-pointer ${oe==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الوجه الخلفي (Verso)"})]}),c==="table"&&K>0&&e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10 text-xs font-bold",children:[e.jsx("button",{type:"button",onClick:()=>V("front"),className:`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${Ue==="front"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"وجه الصفحة (يمين)"}),e.jsx("button",{type:"button",onClick:()=>V("back"),className:`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${Ue==="back"?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary"}`,children:"الصفحة الخلفية (يسار)"})]}),e.jsx("div",{className:"text-xs font-bold text-on-surface/75 tabular-nums",children:c==="table"?`معاينة السجل كجدول · ${Vt.pagesCount} صفحة`:c==="all"?`البطاقة ${he+1} من ${p.length} · ${Vt.sheetsNeeded} ورقة`:Ae?`استمارة فارغة · ${fe} نسخة`:`بطاقة رقم: ${yt.serialNumber}`}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>J(r=>Math.max(50,r-10)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تصغير",children:e.jsx(Pa,{size:15})}),e.jsxs("span",{className:"text-[11px] font-mono font-bold px-1.5 text-on-surface/80 tabular-nums",children:[Fe,"%"]}),e.jsx("button",{type:"button",onClick:()=>J(r=>Math.min(180,r+10)),className:"p-1 rounded-lg hover:bg-surface text-on-surface/70 hover:text-primary transition-colors cursor-pointer",title:"تكبير",children:e.jsx(_a,{size:15})}),e.jsx("button",{type:"button",onClick:()=>J(c==="table"?78:100),className:"p-1 rounded-lg hover:bg-surface text-on-surface/50 hover:text-primary transition-colors cursor-pointer",title:"إعادة ضبط الملاءمة",children:e.jsx(Ds,{size:13})})]})]}),e.jsxs("div",{ref:Te,className:"flex-1 overflow-auto p-4 md:p-6",children:[e.jsx("style",{children:`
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
                `}),e.jsx("div",{className:"min-w-fit w-full flex justify-center pb-4",children:e.jsxs("div",{"data-testid":"inventory-preview-paper-sheet","data-gutter-side":K>0?_e==="back"?"left":"right":"none",className:"relative overflow-hidden transition-all duration-200 shadow-2xl rounded-sm flex flex-col shrink-0",style:{zoom:Fe/100,width:Xr.w,height:c==="table"?"auto":Xr.h,minHeight:Xr.h,padding:L.marginMm[Ce],paddingRight:K>0&&_e==="front"?`calc(${L.marginMm[Ce]} + ${K}mm)`:L.marginMm[Ce],paddingLeft:K>0&&_e==="back"?`calc(${L.marginMm[Ce]} + ${K}mm)`:L.marginMm[Ce],backgroundColor:"#ffffff",color:"#000000",boxShadow:"0 20px 40px -15px rgba(0,0,0,0.3)",border:Y?"2px solid #000000":"1px solid #d4d4d8",filter:re==="grayscale"?"grayscale(100%)":"none",fontFamily:es,lineHeight:ts,fontSize:h(c==="table"?8.5:L.baseFontPt)},children:[K>0&&e.jsx("div",{"data-testid":"binding-gutter-guide",className:`absolute inset-y-0 border-dashed border-rose-500/75 bg-rose-500/[0.06] pointer-events-none flex flex-col justify-around items-center z-20 ${_e==="back"?"left-0 border-r-2":"right-0 border-l-2"}`,style:{width:`${K}mm`},children:[0,1,2].map(r=>e.jsx("div",{className:"w-2.5 h-2.5 rounded-full border border-rose-500/70 bg-white/90"},r))}),Ts&&e.jsx("div",{"data-testid":"preview-watermark",className:"pointer-events-none fixed inset-0 flex items-center justify-center z-10 overflow-hidden",style:{position:"absolute"},children:e.jsx("div",{className:"font-black uppercase tracking-widest text-center select-none whitespace-nowrap",style:{transform:"rotate(-35deg)",fontSize:c==="table"||d!=="A5"?"36pt":"24pt",color:"rgba(15, 23, 42, 0.08)"},children:Ts})}),c==="table"?e.jsxs("div",{className:"relative z-[1] flex-1 flex flex-col justify-between text-right text-black",dir:"rtl",style:{fontFamily:es,lineHeight:ts},children:[e.jsxs("div",{children:[Ne&&e.jsxs("div",{className:`${Oe==="minimal"?"border-b border-gray-400 pb-2 mb-3":Oe==="modern"?"border-b-4 border-double border-emerald-800 pb-3 mb-4":"border-b-2 border-black pb-3 mb-4"} ${Oe==="compact"?"flex flex-wrap items-center justify-between gap-3":"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4"}`,children:[e.jsx("div",{className:"text-right",children:Tt&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"font-bold text-xs",children:Kr}),e.jsx("div",{className:"font-bold text-xs",children:zr}),e.jsx("div",{className:"font-bold text-[10px] text-gray-700",children:At})]})}),e.jsxs("div",{className:"text-center flex flex-col items-center",children:[ft&&e.jsx("img",{src:Ps,alt:"شعار",className:"h-9 w-auto object-contain mb-1"}),et&&e.jsx("div",{className:"font-black text-sm whitespace-nowrap",children:Pt}),dt&&e.jsx("div",{className:"font-bold text-xs",children:_t}),e.jsx("h2",{className:"text-base font-black mt-1 underline",children:"سجل بطاقات الجرد العام للوسائل والتجهيزات"})]}),e.jsxs("div",{className:"text-left font-bold text-xs",children:[Ct&&e.jsxs("div",{children:["السنة الدراسية: ",Qr]}),e.jsxs("div",{children:["العدد الإجمالي: ",p.length]})]})]}),e.jsxs("table",{className:`w-full border-collapse ${Y?"border-2 border-black":"border border-black"} text-center`,style:{fontSize:h(8.5)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${Qe?"bg-gray-100":"bg-white"} font-bold border-b ${Y?"border-b-2 border-black":"border-black"}`,children:[e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-8`,children:"#"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-24`,children:"رقم الجرد"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} text-right`,children:"تعيين الشيء ومواصفاته"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-20`,children:"الجرد التأسيسي"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-20`,children:"المراجعة العشرية"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-12`,children:"الكمية"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-28`,children:"الممون / المصدر"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-16`,children:"الحالة"}),e.jsx("th",{className:`border border-black ${H?"p-0.5":"p-1.5"} w-24`,children:"ملاحظات"})]})}),e.jsx("tbody",{children:p.slice(0,15).map((r,y)=>e.jsxs("tr",{className:`border-b border-black ${H?"h-4":"h-6"} ${ct&&Qe&&y%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"} font-bold`,children:y+1}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"} font-mono font-bold`,children:r.serialNumber}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"} text-right font-bold`,children:r.name}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"}`,children:r.foundationalInventory||"---"}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"}`,children:r.decennialReview||"---"}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"} font-bold`,children:r.totalQuantity}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"}`,children:r.supplier||"---"}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"}`,children:r.status||"جيدة"}),e.jsx("td",{className:`border border-black ${H?"p-0.5":"p-1"}`,children:r.notes||"---"})]},r.id||y))})]}),p.length>15&&e.jsxs("div",{className:"text-center text-[8px] text-gray-500 mt-2 italic",children:["(يتم طباعة كافة التجهيزات الـ ",p.length," موزعة على صفحات السجل تلقائياً)"]})]}),Mr.length>0&&e.jsx("div",{className:"mt-5 pt-2 flex items-start justify-around gap-3 text-center",children:Mr.map((r,y)=>e.jsxs("div",{className:"min-w-[85px] flex flex-col items-center",children:[e.jsx("div",{className:"text-[8.5pt] font-black underline mb-2",children:r.title}),Xt?e.jsx("div",{className:"w-16 h-11 rounded-full border border-dashed border-gray-400 flex items-center justify-center text-[6pt] text-gray-400",children:"ختم رسمي"}):e.jsx("div",{className:"h-9"})]},y))}),(Xe||ge.trim())&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-3 flex flex-wrap items-center justify-between gap-2 text-[7pt] text-gray-600 tabular-nums shrink-0",children:[e.jsxs("span",{children:[zr," · ",Qr]}),ge.trim()&&e.jsx("span",{className:"font-bold text-gray-800",children:ge}),Xe&&e.jsxs("span",{children:["سجل بطاقات الجرد العام · صفحة 1 من ",Vt.pagesCount," · ",_s]})]})]}):(()=>{const r=re==="bw",y=d==="A4_DUAL",I=Qe?r?"bg-[#f3f4f6]":"bg-[#eef1ec]":"bg-white",at=Qe?r?"bg-white":"bg-[#f4f6f2]":"bg-white",Tr=Qe?r?"bg-[#f3f4f6] text-black":"bg-[#2b3d22] text-white":"bg-white text-black",ma=Be==="double"?"3px double #000000":Be==="high_contrast"||Y?"2.5px solid #000000":Be==="minimal"?"1px solid #000000":`${d==="A5"||y?"1.5px":"2px"} solid #000000`,m=Y?"border-[1.5px] border-black":"border border-black",Is=H?Math.max(14,Math.round(L.financeRowHeightPx[bt]*.8)):L.financeRowHeightPx[bt],rs=L.versoRows[Ge],ha=M=>mt==="full"?[`DZ-EDU-DIDACTIC:${M.serialNumber}`,`NOM:${M.name}`,`ETAB:${Ms}`,`QTE:${M.totalQuantity}`,M.location?`LOC:${M.location}`:"",M.price?`PU:${M.price}`:""].filter(Boolean).join(" | "):`DZ-EDU-DIDACTIC:${M.serialNumber}:${M.name}`,ss=(M,b)=>{var Fs,Ls;const tt=Ae||!((Fs=M.name)!=null&&Fs.trim())&&!((Ls=M.serialNumber)!=null&&Ls.trim()),fa=b?"p-2":"p-3.5 sm:p-4",Hr=b?"min-h-[26px]":d==="A4"?"min-h-[54px]":"min-h-[40px]";return e.jsx("div",{className:`${fa} relative z-[1] flex-1 min-h-0 flex flex-col text-black bg-transparent`,dir:"rtl",style:{border:ma,fontFamily:es,lineHeight:ts},children:oe==="front"?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[(et||dt||ft||Ct)&&e.jsxs("div",{className:"border-b border-black pb-0.5 mb-1 flex items-center justify-between gap-2 font-bold shrink-0",style:{fontSize:h(b?5.2:6)},children:[e.jsxs("div",{className:"flex items-center gap-1.5 min-w-0",children:[ft&&e.jsx("img",{src:Ps,alt:"شعار",className:"h-5 w-auto object-contain shrink-0"}),e.jsxs("div",{className:"truncate",children:[et&&e.jsx("span",{className:"font-black me-1.5",children:Pt}),dt&&e.jsxs("span",{className:"text-gray-700",children:["· ",_t]})]})]}),Ct&&e.jsx("span",{className:"font-mono shrink-0",children:Qr})]}),Ne&&e.jsxs("div",{className:`${Oe==="minimal"?"border-b border-gray-400":Oe==="modern"?`border-b-4 border-double ${r?"border-black":"border-[#2b3d22]"}`:`border-b-2 ${r?"border-black":"border-[#2b3d22]"}`} pb-0.5 mb-1 ${Oe==="compact"?"flex items-center justify-between":"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center"} gap-2 font-bold shrink-0`,style:{fontSize:h(b?5.5:6.5)},children:[e.jsx("div",{className:"text-right truncate",children:Tt?zr:Kr}),e.jsx("div",{className:`text-center font-black ${r?"text-black":"text-[#2b3d22]"} whitespace-nowrap`,children:At}),e.jsx("div",{className:"text-left truncate",children:"2.6.2"})]}),e.jsxs("div",{className:`${m} ${at} px-2.5 ${b?"py-0.5 mb-1":"py-1 mb-1.5"} flex items-center justify-between shrink-0`,children:[e.jsx("div",{className:"font-black",style:{fontSize:h(b?8:d==="A4"?11:9.5)},children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"font-extrabold tracking-wide text-gray-800",style:{fontSize:h(b?6.5:d==="A4"?8.5:7.5)},dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:`${m} px-2.5 ${b?"py-1 mb-1":d==="A4"?"py-2 mb-1.5":"py-1.5 mb-1.5"} font-bold bg-white shrink-0 flex items-center justify-between gap-2.5`,style:{fontSize:h(b?5.8:d==="A4"?7.8:6.8)},children:[e.jsxs("div",{className:`flex-1 flex flex-col ${b?"gap-1":"gap-1.5"}`,children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:tt?"":M.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-600 text-center font-mono font-black`,children:tt?"":M.decennialReview||""})]})]}),ke&&!tt&&e.jsxs("div",{className:"pr-2.5 flex flex-col items-center justify-center shrink-0 text-center",style:{borderRight:"1.5px solid #000000"},children:[e.jsx(fs,{value:ha(M),size:L.qrSizePx,level:"M"}),e.jsx("span",{className:"font-mono font-extrabold mt-0.5",style:{fontSize:h(4.8)},children:"QR"})]})]}),e.jsxs("table",{className:`w-full border-collapse ${m} text-center table-fixed mb-1.5 shrink-0`,style:{fontSize:h(b?5.8:d==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsxs("th",{className:`${I} ${m} py-1 px-1 font-extrabold leading-tight ${We?"w-[22%]":"w-[30%]"}`,style:{fontSize:h(b?5.6:d==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"الفهرس"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Fichier"})]}),e.jsxs("th",{className:`${I} ${m} py-1 px-1 font-extrabold leading-tight ${We?"w-[24%]":"w-[35%]"}`,style:{fontSize:h(b?5.6:d==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"الفرع"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Section"})]}),e.jsxs("th",{className:`${I} ${m} py-1 px-1 font-extrabold leading-tight ${We?"w-[26%]":"w-[35%]"}`,style:{fontSize:h(b?5.6:d==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"رقم الجرد"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),We&&e.jsxs("th",{className:`${I} ${m} py-1 px-1 font-extrabold leading-tight w-[28%]`,style:{fontSize:h(b?5.6:d==="A5"?6.2:7.2)},children:[e.jsx("div",{children:"ختم المؤسسة"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Cachet de l'établissement"})]})]})}),e.jsx("tbody",{children:e.jsxs("tr",{children:[e.jsx("td",{className:`${m} p-1 align-middle`,children:e.jsx("div",{className:`${Hr} flex items-center justify-center font-black`,style:{fontSize:h(b?6:d==="A5"?7:8)},children:tt?e.jsx("span",{className:"text-gray-400",children:"............"}):v.fichier.trim()||M.fichier||Wr(M.name)||"وسائل تعليمية / Matériel didactique"})}),e.jsx("td",{className:`${m} p-1 align-middle`,children:e.jsx("div",{className:`${Hr} flex items-center justify-center font-black`,style:{fontSize:h(b?6:d==="A5"?7:8)},children:tt?e.jsx("span",{className:"text-gray-400",children:"............"}):v.section.trim()||M.section||"مخبر العلوم / Labo Sciences"})}),e.jsx("td",{className:`${m} p-1 align-middle`,children:e.jsx("div",{className:`${Hr} flex items-center justify-center font-black font-mono tabular-nums`,style:{fontSize:h(b?7:d==="A5"?8:9.5)},children:tt?e.jsx("span",{className:"text-gray-400",children:"............"}):M.serialNumber})}),We&&e.jsx("td",{className:`${m} p-1 align-middle`,children:e.jsx("div",{className:Hr})})]})})]}),e.jsxs("div",{className:`${m} mb-1 bg-white flex-[0.9] min-h-0 flex flex-col`,children:[e.jsxs("div",{className:`${I} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(b?6:d==="A5"?6.8:7.8)},children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"font-bold text-gray-700",style:{fontSize:h(b?5.2:d==="A5"?6:6.8)},children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:`${b?"p-1.5 min-h-[26px]":d==="A4"?"p-2.5 min-h-[72px]":"p-2 min-h-[46px]"} flex-1 flex flex-col justify-center`,children:tt?e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!b&&e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]}):e.jsx("div",{className:"font-black uppercase tracking-wide",style:{fontSize:h(b?8:d==="A5"?9.5:11)},children:M.name})})]}),e.jsxs("div",{className:`${m} mb-1 bg-white flex-[1.2] min-h-0 flex flex-col`,children:[e.jsxs("div",{className:`${I} border-b border-black px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(b?6:d==="A5"?6.8:7.8)},children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"font-bold text-gray-700",style:{fontSize:h(b?5.2:d==="A5"?6:6.8)},children:"Spécifications techniques"})]}),e.jsx("div",{className:`${b?"p-1.5 min-h-[30px]":d==="A4"?"p-2.5 min-h-[92px]":"p-2 min-h-[56px]"} flex-1 flex flex-col justify-center`,children:!tt&&(v.characteristics.trim()||M.characteristics||M.notes)?e.jsx("div",{className:"font-semibold leading-snug",style:{fontSize:h(b?6.5:d==="A5"?7.4:8.4)},children:v.characteristics.trim()||M.characteristics||M.notes}):e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!b&&e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),d==="A4"&&e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]})})]}),e.jsxs("div",{className:`grid grid-cols-12 ${m} bg-white flex-[0.9] min-h-0`,children:[e.jsxs("div",{className:"col-span-4 border-l border-black flex flex-col min-h-0",children:[e.jsxs("div",{className:`${I} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`,style:{fontSize:h(b?5.8:d==="A5"?6.4:7.4)},children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5.2:d==="A5"?5.8:6.6)},dir:"ltr",children:"Date d'entrée"})]}),e.jsx("div",{className:`flex-1 flex items-center justify-center p-1.5 font-mono font-bold ${b?"min-h-[26px]":d==="A4"?"min-h-[68px]":"min-h-[46px]"}`,style:{fontSize:h(b?6.5:d==="A5"?7.4:8.4)},children:!tt&&(v.entryDate.trim()||M.entryDate||M.foundationalInventory)?v.entryDate.trim()||M.entryDate||M.foundationalInventory:e.jsx("div",{className:`w-full border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-3`})})]}),e.jsxs("div",{className:"col-span-8 flex flex-col min-h-0",children:[e.jsxs("div",{className:`${I} border-b border-black py-0.5 px-1.5 text-center font-extrabold leading-tight shrink-0`,style:{fontSize:h(b?5.8:d==="A5"?6.4:7.4)},children:[e.jsx("div",{children:"اللواحق"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5.2:d==="A5"?5.8:6.6)},dir:"ltr",children:"Accessoires Éventuels"})]}),e.jsx("div",{className:`p-1.5 flex-1 flex flex-col justify-center ${b?"min-h-[26px]":d==="A4"?"min-h-[68px]":"min-h-[46px]"}`,children:!tt&&(v.accessories.trim()||M.accessories)?e.jsx("div",{className:"font-semibold leading-snug",style:{fontSize:h(b?6.5:d==="A5"?7.4:8.4)},children:v.accessories.trim()||M.accessories}):e.jsxs("div",{className:"space-y-2 pt-0.5",children:[e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`}),!b&&e.jsx("div",{className:`border-b ${ce==="solid"?"border-solid":"border-dotted"} border-gray-500 h-2.5`})]})})]})]})]}),e.jsx("div",{className:"shrink-0",children:e.jsxs("table",{className:`w-full border-collapse ${m} text-center table-fixed`,style:{fontSize:h(b?5.8:d==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${I} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${m} p-0.5 w-[15%]`,children:[e.jsx("div",{children:"تاريخ الدخول"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[9%]`,children:[e.jsx("div",{children:"الكمية"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[15%]`,children:[e.jsx("div",{children:"سعر الوحدة"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Prix Unitaire (P.U.)"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[16%]`,children:[e.jsx("div",{children:"المبلغ"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[23%]`,children:[e.jsx("div",{children:"الممون"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[22%]`,children:[e.jsx("div",{children:"التخصيص"}),e.jsx("div",{className:"font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!tt&&e.jsxs("tr",{style:{height:`${Is}px`},className:"border-b border-black font-bold tabular-nums leading-tight bg-white",children:[e.jsx("td",{className:`${m} px-1 py-0.5 align-middle`,children:v.entryDate.trim()||M.entryDate||M.foundationalInventory||"—"}),e.jsx("td",{className:`${m} px-1 py-0.5 align-middle font-black`,children:M.totalQuantity}),e.jsx("td",{className:`${m} px-1 py-0.5 align-middle`,dir:"ltr",children:(()=>{const Je=String(M.price||"").trim(),ze=Je?Je.includes("دج")?Je.replace(/دج/g,"").trim():Je:"";return ze?`${ze} دج`:"—"})()}),e.jsx("td",{className:`${m} px-1 py-0.5 align-middle font-black`,dir:"ltr",children:(()=>{const Je=String(M.price||"").trim(),ze=Je?Je.includes("دج")?Je.replace(/دج/g,"").trim():Je:"",as=ze?Number(ze.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(as)&&as>0&&M.totalQuantity>0?`${Math.round(as*M.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:`${m} px-1 py-0.5 align-middle truncate`,children:M.supplier||"—"}),e.jsx("td",{className:`${m} px-1 py-0.5 align-middle truncate`,children:v.affectation.trim()||M.affectation||M.location||"مخبر الوسائل التعليمية"})]}),[...Array(tt?5:4)].map((Je,ze)=>e.jsxs("tr",{style:{height:`${Is}px`},className:`border-b border-black ${ct&&Qe&&(tt?ze%2===1:ze%2===0)?"bg-[#f8faf8]":"bg-white"}`,children:[e.jsx("td",{className:`${m} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${m} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${m} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${m} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${m} px-1 py-0.5`,children:" "}),e.jsx("td",{className:`${m} px-1 py-0.5`,children:" "})]},ze))]})]})})]}):e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:`${m} ${at} px-2.5 py-0.5 flex items-center justify-between shrink-0`,children:[e.jsxs("div",{className:"font-black",style:{fontSize:h(b?8:d==="A4"?11:9.5)},children:["بطاقة جرد الوسائل التعليمية",!tt&&e.jsxs("span",{className:"font-mono ms-1.5",style:{fontSize:h(b?7:8)},children:["(",M.serialNumber,")"]})]}),e.jsx("div",{className:"font-extrabold tracking-wide text-gray-800",style:{fontSize:h(b?6.5:d==="A4"?8.5:7.5)},dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col gap-1",children:[e.jsxs("div",{className:"flex-[1.15] min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Tr} ${m} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(b?6.2:d==="A5"?7:8)},children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{style:{fontSize:h(b?5.6:d==="A5"?6.4:7.4)},dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${m} text-center table-fixed`,style:{fontSize:h(b?5.8:d==="A5"?6.4:7.4)},children:[e.jsx("thead",{children:e.jsxs("tr",{className:`${I} font-extrabold border-b border-black h-5`,children:[e.jsxs("th",{className:`${m} p-0.5 w-[22%]`,children:["التاريخ",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Date"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[50%]`,children:["اسم الموظف المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Nom de l'agent responsable"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[28%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]})]})}),e.jsx("tbody",{children:[...Array(rs.priseEnCharge)].map((Je,ze)=>e.jsxs("tr",{className:`border-b border-black ${ct&&Qe&&ze%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m})]},ze))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Tr} ${m} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(b?6.2:d==="A5"?7:8)},children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{style:{fontSize:h(b?5.6:d==="A5"?6.4:7.4)},dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${m} text-center table-fixed`,style:{fontSize:h(b?5.8:d==="A5"?6.4:7.4)},children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:`${I} font-extrabold border-b border-black`,children:[e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[15%]`,children:["تاريخ القرار",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[8%]`,children:["الكمية",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:`${m} p-0.5 w-[32%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[18%]`,children:["رقم الجرد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[27%]`,children:["التعيين الجديد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:`${I} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${m} p-0.5 w-[16%]`,children:["المقتصد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[16%]`,children:["العون المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(rs.affectation)].map((Je,ze)=>e.jsxs("tr",{className:`border-b border-black ${ct&&Qe&&ze%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m})]},ze))})]})]}),e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col",children:[e.jsxs("div",{className:`${Tr} ${m} border-b-0 px-2 py-0.5 flex items-center justify-between font-black shrink-0`,style:{fontSize:h(b?6.2:d==="A5"?7:8)},children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{style:{fontSize:h(b?5.6:d==="A5"?6.4:7.4)},dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:`w-full h-full flex-1 border-collapse ${m} text-center table-fixed`,style:{fontSize:h(b?5.8:d==="A5"?6.4:7.4)},children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:`${I} font-extrabold border-b border-black`,children:[e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[15%]`,children:["تاريخ القرار",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[8%]`,children:["الكمية",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Qté"})]}),e.jsxs("th",{colSpan:2,className:`${m} p-0.5 w-[32%]`,children:["الإمضاء",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Signature"})]}),e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[18%]`,children:["رقم الجرد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{rowSpan:2,className:`${m} p-0.5 w-[27%]`,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Observation (Affectation)"})]})]}),e.jsxs("tr",{className:`${I} font-extrabold border-b border-black`,children:[e.jsxs("th",{className:`${m} p-0.5 w-[16%]`,children:["المقتصد",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Économe"})]}),e.jsxs("th",{className:`${m} p-0.5 w-[16%]`,children:["العون المسؤول",e.jsx("span",{className:"block font-bold text-gray-700",style:{fontSize:h(b?5:d==="A5"?5.6:6.4)},dir:"ltr",children:"Agent responsable"})]})]})]}),e.jsx("tbody",{children:[...Array(rs.reforme)].map((Je,ze)=>e.jsxs("tr",{className:`border-b border-black ${ct&&Qe&&ze%2===1?"bg-slate-50":"bg-white"}`,children:[e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m}),e.jsx("td",{className:m})]},ze))})]})]})]}),Ut&&Mr.length>0&&e.jsx("div",{className:"grid gap-1.5 border border-black px-1.5 py-1 shrink-0 text-center font-extrabold",style:{gridTemplateColumns:`repeat(${Math.max(1,Mr.length)}, minmax(0, 1fr))`,fontSize:h(b?5:6)},children:Mr.map((Je,ze)=>e.jsxs("div",{children:[e.jsx("div",{className:"underline",children:Je.title}),e.jsx("div",{className:`${b?"h-4":"h-[22px]"} flex items-center justify-center`,children:Xt&&e.jsx("span",{className:"inline-flex items-center justify-center min-w-[36px] h-[18px] rounded-full border border-dashed border-gray-400 px-1.5 text-[4.5pt] text-gray-500",children:"الختم"})})]},ze))})]})})},Rs=y?Ae?fe>1?yt:null:c==="all"&&p[he+1]||(fe>1?yt:null):null;return e.jsxs("div",{className:"relative z-[1] flex-1 min-h-0 flex flex-col justify-between",children:[y?e.jsxs("div",{className:"flex-1 min-h-0 flex flex-col justify-between gap-1",children:[ss(yt,!0),kt?e.jsx("div",{className:"border-t border-dashed border-gray-500 text-center text-[6.8pt] font-bold text-gray-600 pt-0.5 shrink-0",children:"✂ خط القطع والفصل المعتمد للبطاقات (A5) ✂"}):e.jsx("div",{className:"h-1.5 shrink-0"}),Rs?ss(Rs,!0):e.jsx("div",{className:"flex-1 min-h-0 border border-dashed border-gray-400 flex items-center justify-center text-xs font-bold text-gray-400",children:"بطاقة فارغة (نهاية القائمة)"})]}):ss(yt,!1),(Xe||ge.trim())&&e.jsxs("div",{className:"border-t border-dotted border-gray-400 pt-1 mt-1 flex flex-wrap items-center justify-between gap-2 text-gray-600 tabular-nums shrink-0",style:{fontSize:h(y?5:6)},children:[e.jsxs("span",{children:[zr," · ",Qr]}),ge.trim()&&e.jsx("span",{className:"font-bold text-gray-800",children:ge}),Xe&&e.jsxs("span",{children:[oe==="front"?"الوجه الأمامي":"الوجه الخلفي"," · صفحة ",oe==="front"?1:2," من ",Vt.pagesCount," · ",_s]})]})]})})()]})})]})]})]}),e.jsxs("div",{className:"px-5 py-3 bg-surface-container-low border-t border-outline/10 flex flex-wrap items-center justify-between gap-3 shrink-0",children:[e.jsxs("div",{className:"text-xs font-bold text-on-surface/70 flex items-center gap-2",children:[e.jsx("span",{className:"p-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",children:e.jsx(hs,{size:14})}),e.jsxs("span",{children:["النموذج جاهز للطباعة بالتنسيق المعتمد (",c==="table"?`${L.paperLabel} • ${L.dimensionsMm} • السجل كجدول`:`${L.paperLabel} • ${ve==="both"?"الوجهان معاً":ve==="front"?"وجه أمامي":"وجه خلفي"} • ${Ae?`استمارة فارغة (${fe})`:c==="all"?`جميع البطاقات (${p.length})`:"بطاقة مفردة"}`,")"]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:u,className:"px-4 py-2 bg-surface text-on-surface/70 hover:text-on-surface hover:bg-surface-container rounded-xl text-xs font-bold transition-all border border-outline/10 cursor-pointer whitespace-nowrap",children:"إغلاق"}),e.jsxs("button",{type:"button",onClick:Jr,disabled:qt,className:"px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap",children:[e.jsx(Rt,{size:14}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:Ar,disabled:qt,className:"px-6 py-2.5 bg-primary hover:bg-primary-container text-white rounded-xl font-black text-xs shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap",children:qt?e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}),e.jsx("span",{children:"جاري الطباعة..."})]}):e.jsxs(e.Fragment,{children:[e.jsx(Yt,{size:15}),e.jsx("span",{children:c==="table"?"طباعة السجل الآن":"طباعة البطاقات الآن"})]})})]})]})]})})})}function hn(){var At;const{t:s,i18n:u}=ya(),{schoolId:p,schoolName:k,directorate:S,commune:R,academicYear:E,schoolLogo:$e,jobTitle:pe}=Ws(),[se,Me]=n.useState(()=>($e||"").trim()||ns);n.useEffect(()=>{Me(($e||"").trim()||ns)},[$e]);const{settings:l,openPrintSettingsModal:xe,openPrintPreview:be}=Ys(),{notify:W}=wa(),[Q,ae]=n.useState([]),[ue,Pe]=n.useState(!0),[X,me]=n.useState(""),[F,O]=n.useState("all"),[C,j]=n.useState("all"),[o,A]=n.useState(null),ye=n.useRef(null),[Se,U]=n.useState(!1),[je,ne]=n.useState(!1),[x,c]=n.useState({serialNumber:"",name:"",type:"other",foundationalInventory:"",decennialReview:"",totalQuantity:1,price:"",supplier:"",location:"مخبر الوسائل التعليمية",status:"functional",notes:""}),[D,d]=n.useState(null),[we,ve]=n.useState(!1),[G,oe]=n.useState("filled"),[q,Ue]=n.useState(0),[V,_e]=n.useState("A5"),[ie,$]=n.useState("both"),[v,le]=n.useState("all"),[he,qe]=n.useState(!0),[z,er]=n.useState(!0),[Te,Fe]=n.useState(!0),[J,Le]=n.useState("color"),Ve="bilingual_didactic",[Ee,jt]=n.useState("dotted"),[ee,xt]=n.useState({fichier:"",section:"",affectation:""}),[nt,ot]=n.useState(1),[fe,Ke]=n.useState(!1),[re,De]=n.useState("all"),[rt,Ye]=n.useState(""),[Ne,wt]=n.useState(new Set),[ke,Ft]=n.useState("compact"),[We,Lt]=n.useState("compact"),[it,tr]=n.useState("interleaved"),[ce,Et]=n.useState("short"),[bt,Dt]=n.useState(!1),[ut,rr]=n.useState("normal"),[mt,vt]=n.useState("standard"),[Xe,Gt]=n.useState(!0),[Ze,Jt]=n.useState("classic"),[Ce,Nt]=n.useState("standard"),[kt,gr]=n.useState("scope_paper"),[Be,$t]=n.useState(!1),[Ge,zt]=n.useState(!1),[B,sr]=n.useState("serialNumber"),[K,Mt]=n.useState("asc"),lt=ja(),{data:Bt,loading:ht}=va("equipment","/api/db/equipment");n.useEffect(()=>{const t=()=>{};return window.addEventListener("afterprint",t),()=>window.removeEventListener("afterprint",t)},[]),n.useEffect(()=>{const t=i=>{ye.current&&!ye.current.contains(i.target)&&A(null)},a=i=>{i.key==="Escape"&&(A(null),U(!1))};return document.addEventListener("mousedown",t),window.addEventListener("keydown",a),()=>{document.removeEventListener("mousedown",t),window.removeEventListener("keydown",a)}},[]),n.useEffect(()=>{Bt&&(ae(t=>t.length===Bt.length&&t.length===0?t:Bt.filter(i=>i.type!=="glassware").map(i=>({id:i.id,serialNumber:i.serialNumber||"",name:i.smartNameAr||i.name||"",foundationalInventory:i.registrationDate||i.foundationalInventory||"",decennialReview:i.decennialReview||"",totalQuantity:i.totalQuantity||1,supplier:i.source||i.supplier||"",price:i.price||"",location:i.location||"",exitDate:i.exitDate||"",status:i.status==="functional"?"جيدة":i.status==="maintenance"?"تحتاج صيانة":i.status==="broken"?"عاطلة":i.status||"جيدة",notes:i.notes||""}))),Pe(ht))},[Bt,ht]);const st=async(t,a,i)=>{try{let f=i,P=a;a==="status"&&(i==="جيدة"?f="functional":i==="تحتاج صيانة"||i==="في الإصلاح"?f="maintenance":(i==="عاطلة"||i==="مفقودة")&&(f="broken")),await is(t,{[P]:f}),ae(g=>g.map(_=>_.id===t?{..._,[a]:i}:_))}catch(f){console.error("Failed to update equipment card:",f)}},Ie=t=>{B===t?Mt(a=>a==="asc"?"desc":"asc"):(sr(t),Mt(t==="totalQuantity"||t==="foundationalInventory"||t==="decennialReview"||t==="price"||t==="exitDate"?"desc":"asc"))},ar=pt.useMemo(()=>[...Q].sort((t,a)=>{if(!K)return 0;if(B==="index"||B==="serialNumber"){const g=ds(t.serialNumber),_=ds(a.serialNumber);return g!==_?K==="asc"?g-_:_-g:K==="asc"?(t.serialNumber||"").localeCompare(a.serialNumber||"",void 0,{numeric:!0}):(a.serialNumber||"").localeCompare(t.serialNumber||"",void 0,{numeric:!0})}if(B==="totalQuantity"){const g=Number(t.totalQuantity)||0,_=Number(a.totalQuantity)||0;return K==="desc"?_-g:g-_}if(B==="foundationalInventory"||B==="decennialReview"||B==="exitDate"){const g=Hs(t[B]),_=Hs(a[B]);return g<0&&_<0?0:g<0?1:_<0?-1:K==="desc"?_-g:g-_}if(B==="price"){const g=Us(t.price),_=Us(a.price);return g<0&&_<0?0:g<0?1:_<0?-1:K==="desc"?_-g:g-_}if(B==="name"){const g=qs(t.name),_=qs(a.name),ge=g.localeCompare(_,"ar",{numeric:!0,sensitivity:"base"});return K==="asc"?ge:-ge}const i=String(t[B]||"").trim(),f=String(a[B]||"").trim();if(!i&&!f)return 0;if(!i)return 1;if(!f)return-1;const P=i.localeCompare(f,"ar",{numeric:!0,sensitivity:"base"});return K==="asc"?P:-P}),[Q,K,B]),ct=pt.useMemo(()=>Vs(Q,"supplier"),[Q]),yr=pt.useMemo(()=>Vs(Q,"location"),[Q]),H=pt.useMemo(()=>{const t=X.trim().toLowerCase();return ar.filter(a=>F!=="all"&&(a.supplier||"").trim()!==F||C!=="all"&&(a.location||"").trim()!==C?!1:t?a.name.toLowerCase().includes(t)||a.serialNumber.toLowerCase().includes(t)||a.supplier&&a.supplier.toLowerCase().includes(t)||a.location&&a.location.toLowerCase().includes(t)||a.notes&&a.notes.toLowerCase().includes(t):!0)},[ar,X,F,C]),Qt=pt.useCallback(t=>Oa(t),[]),Y=pt.useMemo(()=>Ha(Q),[Q]),te=pt.useMemo(()=>{let t=H;return re==="functional"||re==="maintenance"||re==="broken"?t=t.filter(a=>Ua(a.status)===re):re==="incomplete"&&(t=t.filter(Qt)),t},[H,re,Qt]),Qe=!!(X.trim()||re!=="all"||F!=="all"||C!=="all"),jr=()=>{me(""),De("all"),O("all"),j("all")},T=pt.useMemo(()=>{if(Ne.size===0)return te;const t=te.filter(a=>Ne.has(a.id));return t.length>0?t:te},[te,Ne]),St=pt.useMemo(()=>Ks({itemCount:T.length,paperFormat:V,printSides:ie,printScope:v,copies:nt,isBlank:G==="blank"}),[T.length,V,ie,v,nt,G]),Ot=t=>{wt(a=>{const i=new Set(a);return i.has(t)?i.delete(t):i.add(t),i})},wr=()=>{const t=te.map(i=>i.id),a=t.length>0&&t.every(i=>Ne.has(i));wt(a?new Set:new Set(t))},Oe=t=>{if(t==="clear"){wt(new Set);return}const a=te.filter(i=>t==="functional"?i.status==="جيدة"||i.status==="functional":t==="attention"?i.status!=="جيدة"&&i.status!=="functional":Qt(i));wt(new Set(a.map(i=>i.id)))},Z=pt.useMemo(()=>_r(V,G==="blank"?"single":v),[V,v,G]),et=t=>{t==="official_a5"?(oe("filled"),_e("A5"),$("both"),Le("color"),Lt("compact"),Fe(!0),qe(!0),vt("standard"),Jt("classic"),Nt("standard"),ot(1)):t==="eco_dual"?(oe("filled"),_e("A4_DUAL"),$("both"),Le("grayscale"),Lt("compact"),tr("front_then_back"),Gt(!0),vt("narrow"),Nt("compact")):t==="front_audit"?(oe("filled"),_e("A4"),$("front"),Le("color"),qe(!0),Et("full"),Dt(!0),vt("standard"),Jt("double")):t==="blank_batch"&&(oe("blank"),le("single"),_e("A5"),$("both"),jt("dotted"),Lt("compact"),ot(10))},vr=async()=>{const t=E||"2026/2027",a=Ne.size>0?T:te.filter(i=>{var f;return!((f=i.decennialReview)!=null&&f.trim())});if(a.length!==0){$t(!0);try{await Promise.all(a.map(f=>is(f.id,{decennialReview:t})));const i=new Set(a.map(f=>f.id));ae(f=>f.map(P=>i.has(P.id)?{...P,decennialReview:t}:P)),W(`تم إسناد المراجعة العشرية (${t}) لـ ${a.length} بطاقة جرد`,"success")}catch(i){console.error("Bulk decennial review update failed:",i),W("تعذر تحديث المراجعة العشرية جماعياً","error")}finally{$t(!1)}}},dt=async t=>{if(Ne.size===0)return;const a=t==="functional"?"جيدة":t==="maintenance"?"تحتاج صيانة":"عاطلة",i=T;if(i.length!==0){$t(!0);try{await Promise.all(i.map(P=>is(P.id,{status:t})));const f=new Set(i.map(P=>P.id));ae(P=>P.map(g=>f.has(g.id)?{...g,status:a}:g)),W(`تم تحديث حالة ${i.length} بطاقة إلى «${a}»`,"success")}catch(f){console.error("Bulk status update failed:",f),W("تعذر تحديث حالة البطاقات المحددة","error")}finally{$t(!1)}}},Nr=()=>{const t=Q.map(i=>ds(i.serialNumber)).filter(i=>i>0&&i<99999999),a=t.length>0?Math.max(...t)+1:Q.length+1;c({serialNumber:String(a).padStart(3,"0"),name:"",type:"other",foundationalInventory:new Date().getFullYear().toString(),decennialReview:E||"2026/2027",totalQuantity:1,price:"",supplier:"",location:"مخبر الوسائل التعليمية",status:"functional",notes:""}),U(!0)},Tt=async t=>{if(t.preventDefault(),!x.name.trim()||!x.serialNumber.trim()){W("يرجى إدخال رقم الجرد العام وتعيين الشيء","warning");return}ne(!0);try{const a=Math.max(0,Number(x.totalQuantity)||1),i=await Na({serialNumber:x.serialNumber.trim(),name:x.name.trim(),type:x.type,status:x.status,totalQuantity:a,availableQuantity:x.status==="functional"?a:0,brokenQuantity:x.status==="broken"?a:0,registrationDate:x.foundationalInventory.trim(),foundationalInventory:x.foundationalInventory.trim(),decennialReview:x.decennialReview.trim(),price:x.price.trim(),source:x.supplier.trim(),supplier:x.supplier.trim(),location:x.location.trim(),notes:x.notes.trim()}),f=x.status==="functional"?"جيدة":x.status==="maintenance"?"تحتاج صيانة":"عاطلة";ae(P=>[{id:i.id,serialNumber:i.serialNumber||x.serialNumber.trim(),name:i.smartNameAr||i.name||x.name.trim(),foundationalInventory:i.registrationDate||i.foundationalInventory||x.foundationalInventory.trim(),decennialReview:i.decennialReview||x.decennialReview.trim(),totalQuantity:i.totalQuantity??a,supplier:i.source||i.supplier||x.supplier.trim(),price:i.price||x.price.trim(),location:i.location||x.location.trim(),exitDate:i.exitDate||"",status:f,notes:i.notes||x.notes.trim()},...P.filter(g=>g.id!==i.id)]),U(!1),W(`تمت إضافة بطاقة الجرد «${x.name.trim()}» بنجاح`,"success")}catch(a){console.error("Quick add inventory card failed:",a),W("تعذر حفظ بطاقة الجرد الجديدة","error")}finally{ne(!1)}},kr=t=>{const a=T.findIndex(i=>i.id===t.id);Ue(a>=0?a:0),Ye(t.id),d(t),le("single"),oe("filled"),ve(!0)},ft=()=>{d(null),le("all"),oe("filled"),Ue(0),ve(!0)},$r=()=>{d(null),le("single"),oe("blank"),Ue(0),ve(!0)},Ct=()=>{d(null),le("single"),oe(te.length>0?"filled":"blank"),Ue(0),ve(!0)},Sr=()=>{d(null),le("table"),oe("filled"),Ue(0),ve(!0)},Pt=()=>{be({title:"سجل بطاقات الجرد العام للوسائل والتجهيزات التعليمية",subtitle:`${S} • ${Wt(k,R)} • السنة الدراسية: ${E||"2026/2027"}`,type:"table",headers:["#","رقم الجرد العام","تعيين الشيء / التجهيز","الجرد التأسيسي","المراجعة العشرية","الكمية","المصدر / الممون","الموقع والمقر","الحالة الوظيفية","ملاحظات"],rows:te.map((t,a)=>[a+1,t.serialNumber,t.name,t.foundationalInventory||"—",t.decennialReview||"—",t.totalQuantity,t.supplier||"—",t.location||"مخبر الوسائل",t.status,t.notes||"—"]),suggestedOrientation:"landscape"})},Ir=()=>{try{const t=T.map((f,P)=>({الرقم:P+1,"رقم الجرد العام":f.serialNumber,"تعيين الشيء":f.name,"الجرد التأسيسي":f.foundationalInventory||"—","المراجعة العشرية":f.decennialReview||"—",الكمية:f.totalQuantity,"سعر الوحدة":f.price||"—","المصدر / الممون":f.supplier||"—","مكان الحفظ والموقع":f.location||"—","الحالة الوظيفية":f.status,ملاحظات:f.notes||"—"})),a=fr.json_to_sheet(t);a["!cols"]=[{wch:8},{wch:16},{wch:32},{wch:16},{wch:16},{wch:10},{wch:14},{wch:26},{wch:22},{wch:16},{wch:28}];const i=fr.book_new();fr.book_append_sheet(i,a,"سجل بطاقات الجرد"),Gs(i,`سجل_بطاقات_الجرد_${k||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.xlsx`),W(`تم تصدير ${T.length} بطاقة إلى Excel بنجاح`,"success")}catch(t){console.error("Excel export error:",t),W("تعذر تصدير ملف Excel","error")}},_t=()=>{try{const t=qa(T),a=new Blob([t],{type:"text/csv;charset=utf-8;"}),i=URL.createObjectURL(a),f=document.createElement("a");f.href=i,f.download=`سجل_بطاقات_الجرد_${k||"المؤسسة"}_${new Date().toISOString().split("T")[0]}.csv`,document.body.appendChild(f),f.click(),document.body.removeChild(f),setTimeout(()=>URL.revokeObjectURL(i),1500),W(`تم تصدير ${T.length} بطاقة بصيغة CSV`,"success")}catch(t){console.error("CSV export error:",t),W("تعذر تصدير ملف CSV","error")}},Rr=()=>{try{const t=G==="blank"?"single":v,a=t==="table";aa({items:T,paperFormat:V,printSides:ie,printScope:t,cardTemplate:Ve,directorate:S||l.institution.directorate,schoolName:k||l.institution.school,commune:R||l.institution.commune,academicYear:E||l.institution.academicYear||"2026/2027",includeOfficialHeader:Te,includeQrCode:he,includeSupervisorStamp:z,colorMode:J,isEconomical:J==="grayscale",copies:nt,lineStyle:Ee,financialTableHeight:We,duplexOrder:it,qrPayloadMode:ce,includePageFooter:bt,printFontScale:ut,paperMargins:mt,showDualCutLine:Xe,cardBorderStyle:Ze,versoRowDensity:Ce,orientation:l.layout.orientation,gutterMm:l.layout.gutterMm??0,fontFamily:l.layout.fontFamily||"Cairo",customScalePercent:l.layout.customScalePercent??100,lineHeight:l.layout.lineHeight||"normal",tableStriped:a?l.appearance.tableStriped??!1:!1,compactRows:l.appearance.compactRows??!1,highContrastBorders:l.appearance.highContrastBorders??!1,printBackgrounds:l.appearance.printBackgrounds??!0,watermark:l.appearance.watermark||"none",customWatermarkText:l.appearance.customWatermarkText||"",headerStyle:l.institution.headerStyle||"official",country:l.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية",ministry:l.institution.ministry||"وزارة التربية الوطنية",laboratory:l.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",logoUrl:l.institution.customLogoUrl||"",showRepublicHeader:a?l.institution.showRepublicHeader??!0:!1,showMinistry:a?l.institution.showMinistry??!0:!1,showInstitutionDetails:l.institution.showInstitutionDetails!==!1,showLogo:a?!!l.institution.showLogo:!1,showDate:a?l.institution.showDate??!0:!1,showPrintDateTime:l.appearance.showPrintDateTime??!0,customDisclaimer:"",showSignatures:l.signatures.showSignatures??!0,showEconomist:!0,economistTitle:"المقتصد / مسير المصالح الاقتصادية",showLabManager:l.signatures.showLabManager??!0,labManagerTitle:Zt(pe,l.signatures.labManagerTitle),nazirTitle:l.signatures.nazirTitle||"الناظر (الختم والإمضاء)",showTeacher:l.signatures.showTeacher??!1,teacherTitle:l.signatures.teacherTitle||"الأستاذ المؤطر",showInspector:l.signatures.showInspector??!1,inspectorTitle:l.signatures.inspectorTitle||"مفتش المادة",showPrincipal:l.signatures.showPrincipal??!0,principalTitle:l.signatures.principalTitle||"مدير المؤسسة",reserveStampSpace:l.signatures.reserveStampSpace??!1,includeCardSignatures:!1},`بطاقات_الجرد_${k||"المؤسسة"}_${V}.html`),W("تم تنزيل ملف بطاقات الجرد الجاهز للطباعة (HTML)","success")}catch(t){console.error("HTML export error:",t),W("تعذر تنزيل بطاقات الجرد بصيغة HTML","error")}},It=(t=v,a)=>{if(le(t),a)d(a);else if(t==="single"&&rt){const _=T.find(ge=>ge.id===rt);_&&d(_)}else t==="single"&&T[q]?d(T[q]):d(null);const i=_=>({..._,fichier:ee.fichier.trim()||void 0,section:ee.section.trim()||void 0,affectation:ee.affectation.trim()||void 0});let f=[];if(G==="blank")f=[{id:"blank",serialNumber:"",name:"",foundationalInventory:"",decennialReview:"",totalQuantity:0,supplier:"",price:"",location:"",status:"",notes:"",...ee.fichier.trim()?{fichier:ee.fichier.trim()}:{},...ee.section.trim()?{section:ee.section.trim()}:{},...ee.affectation.trim()?{affectation:ee.affectation.trim()}:{}}];else if(t==="table"||t==="all")f=T.map(i);else{const _=rt?T.find(Ht=>Ht.id===rt):null,ge=a||_||(T[q]?T[q]:D||T[0]);f=ge?[i(ge)]:[]}const P=G==="blank"?"single":t,g=P==="table";return{items:f,paperFormat:V,printSides:ie,printScope:P,cardTemplate:Ve,directorate:S||l.institution.directorate,schoolName:k||l.institution.school,commune:R||l.institution.commune,academicYear:E||l.institution.academicYear||"2026/2027",includeOfficialHeader:Te,includeQrCode:he,includeSupervisorStamp:z,colorMode:J,isEconomical:J==="grayscale",copies:nt,lineStyle:Ee,financialTableHeight:We,duplexOrder:it,qrPayloadMode:ce,includePageFooter:bt,printFontScale:ut,paperMargins:mt,showDualCutLine:Xe,cardBorderStyle:Ze,versoRowDensity:Ce,orientation:l.layout.orientation,gutterMm:l.layout.gutterMm??0,fontFamily:l.layout.fontFamily||"Cairo",customScalePercent:l.layout.customScalePercent??100,lineHeight:l.layout.lineHeight||"normal",tableStriped:g?l.appearance.tableStriped??!1:!1,compactRows:l.appearance.compactRows??!1,highContrastBorders:l.appearance.highContrastBorders??!1,printBackgrounds:l.appearance.printBackgrounds??!0,watermark:l.appearance.watermark||"none",customWatermarkText:l.appearance.customWatermarkText||"",headerStyle:l.institution.headerStyle||"official",country:l.institution.country||"الجمهورية الجزائرية الديمقراطية الشعبية",ministry:l.institution.ministry||"وزارة التربية الوطنية",laboratory:l.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية",logoUrl:l.institution.customLogoUrl||"",showRepublicHeader:g?l.institution.showRepublicHeader??!0:!1,showMinistry:g?l.institution.showMinistry??!0:!1,showInstitutionDetails:l.institution.showInstitutionDetails!==!1,showLogo:g?!!l.institution.showLogo:!1,showDate:g?l.institution.showDate??!0:!1,showPrintDateTime:l.appearance.showPrintDateTime??!0,customDisclaimer:"",showSignatures:l.signatures.showSignatures??!0,showEconomist:!0,economistTitle:"المقتصد / مسير المصالح الاقتصادية",showLabManager:l.signatures.showLabManager??!0,labManagerTitle:Zt(pe,l.signatures.labManagerTitle),nazirTitle:l.signatures.nazirTitle||"الناظر (الختم والإمضاء)",showTeacher:l.signatures.showTeacher??!1,teacherTitle:l.signatures.teacherTitle||"الأستاذ المؤطر",showInspector:l.signatures.showInspector??!1,inspectorTitle:l.signatures.inspectorTitle||"مفتش المادة",showPrincipal:l.signatures.showPrincipal??!0,principalTitle:l.signatures.principalTitle||"مدير المؤسسة",reserveStampSpace:l.signatures.reserveStampSpace??!1,includeCardSignatures:!1}},Kt=async(t=v,a)=>{const i=It(t,a);zt(!0);try{await ra(i)}catch(f){console.warn("Iframe print error, falling back to window.print():",f),setTimeout(()=>{window.print()},100)}finally{zt(!1)}},gt=async(t=v,a)=>{const i=It(t,a);zt(!0);try{await sa({...i,standaloneToolbar:!0,autoPrint:!0})}catch(f){console.warn("Standalone tab print error:",f),W("تعذر فتح التبويب المستقل للطباعة","error")}finally{zt(!1)}},Cr=H[q]||H[0]||D,He=({field:t})=>B!==t?e.jsx(Ba,{size:14,className:"opacity-30 group-hover:opacity-100 transition-opacity"}):K==="asc"?e.jsx(Qa,{size:14}):e.jsx(ls,{size:14});if(ue)return e.jsx("div",{className:"flex items-center justify-center min-h-[400px]",children:e.jsx("div",{className:"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"})});const Fr=v==="single"?D?[D]:Cr?[Cr]:[]:H;return e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"hidden print:block font-sans rtl",dir:"rtl",children:[e.jsx("style",{children:`
            @media print {
              @page {
                ${V==="A5"?"size: A5 portrait; margin: 4mm;":v==="table"?"size: A4 landscape; margin: 8mm;":"size: A4 portrait; margin: 6mm;"}
              }
              ${v==="table"&&(l.layout.gutterMm??0)>0?`
              @page :left {
                margin-right: ${8+(l.layout.gutterMm??0)}mm;
                margin-left: 8mm;
              }
              @page :right {
                margin-left: ${8+(l.layout.gutterMm??0)}mm;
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
                padding-right: ${l.layout.gutterMm??0}mm;
                padding-left: 0;
              }
              .pcard-back-wrap {
                padding-left: ${l.layout.gutterMm??0}mm;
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
          `}),v==="table"?e.jsxs("div",{className:"w-full text-black",children:[e.jsx("div",{className:"border-b-2 border-black pb-3 mb-4",children:e.jsxs("div",{className:"grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 text-xs font-bold leading-tight",children:[e.jsxs("div",{className:"text-right",children:[S,e.jsx("br",{}),Wt(k,R),e.jsx("br",{}),"مخبر العلوم الفيزيائية و العلوم الطبيعية"]}),e.jsxs("div",{className:"text-center",children:[e.jsx("div",{className:"text-sm font-black whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("div",{className:"text-xs font-bold",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"text-base font-black mt-1 underline decoration-double",children:"سجل بطاقات الجرد العام للوسائل التعليمية"})]}),e.jsxs("div",{className:"text-left text-xs font-bold",children:["السنة الدراسية: ",E||"2026/2027",e.jsx("br",{}),"تاريخ الطباعة: ",new Date().toLocaleDateString("ar-DZ"),e.jsx("br",{}),"عدد التجهيزات: ",H.length]})]})}),e.jsxs("table",{className:"w-full border-collapse border-2 border-black text-[9pt]",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-gray-100 font-bold border-b-2 border-black",children:[e.jsx("th",{className:"border border-black p-1 text-center w-8",children:"رقم"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"رقم الجرد"}),e.jsx("th",{className:"border border-black p-1 text-right",children:"تعيين الجهاز / المادة"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"الجرد التأسيسي"}),e.jsx("th",{className:"border border-black p-1 text-center w-24",children:"المراجعة العشرية"}),e.jsx("th",{className:"border border-black p-1 text-center w-12",children:"الكمية"}),e.jsx("th",{className:"border border-black p-1 text-center w-28",children:"الممون / المصدر"}),e.jsx("th",{className:"border border-black p-1 text-center w-20",children:"الحالة"}),e.jsx("th",{className:"border border-black p-1 text-right w-40",children:"ملاحظات"})]})}),e.jsx("tbody",{children:H.map((t,a)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:a+1}),e.jsx("td",{className:"border border-black p-1 text-center font-black",children:t.serialNumber}),e.jsx("td",{className:"border border-black p-1 text-right font-bold",children:t.name}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.decennialReview||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-bold",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1 text-center",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1 text-center font-semibold",children:t.status}),e.jsx("td",{className:"border border-black p-1 text-right text-[8pt]",children:t.notes||"—"})]},t.id))})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-6 text-center text-xs font-bold mt-8 pt-4 border-t-2 border-black",children:[e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"المقتصد / مسير المصالح الاقتصادية"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:Zt(pe,l.signatures.labManagerTitle)}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]}),e.jsxs("div",{children:[e.jsx("p",{className:"mb-14",children:"مدير المؤسسة :"}),e.jsx("div",{className:"w-36 border-b border-black mx-auto"})]})]})]}):e.jsx("div",{children:Fr.map(t=>{var ge,Ht;const a=G==="blank"||!((ge=t.name)!=null&&ge.trim())&&!((Ht=t.serialNumber)!=null&&Ht.trim()),i=ee.fichier.trim()||(a?"":Wr(t.name)),f=ee.section.trim()||(a?"":"مخبر العلوم / Labo Sciences"),P=ee.affectation.trim()||t.location||"",g=t.price?Number(String(t.price).replace(/[^\d.]/g,"")):NaN;!a&&!Number.isNaN(g)&&g>0&&t.totalQuantity>0&&`${Math.round(g*t.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")}`;const _=Ee==="solid"?"border-solid":"border-dotted";return e.jsxs(pt.Fragment,{children:[(ie==="both"||ie==="front")&&e.jsx("div",{className:`${V==="A5"?"pcard-a5":"pcard-a4"} pcard-front-wrap`,children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[Te&&e.jsxs("div",{className:"border-b-2 border-[#2b3d22] pb-1 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-[6.8pt] font-bold",children:[e.jsx("div",{className:"text-right truncate",children:Wt(k,R)}),e.jsx("div",{className:"text-center font-black text-[#2b3d22] whitespace-nowrap",children:l.institution.laboratory||"مخبر العلوم الفيزيائية و العلوم الطبيعية"}),e.jsx("div",{className:"text-left truncate",children:"2.6.2"})]}),e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsx("div",{className:"text-[9.5pt] font-black",children:"بطاقة جرد الوسائل التعليمية"}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"border border-black px-2.5 py-2 text-[7.5pt] font-bold bg-white flex items-center justify-between gap-2.5",children:[e.jsxs("div",{className:"flex-1 space-y-1.5",children:[e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"الجرد التأسيسي لسنة / Inventaire Constitutif de :"}),e.jsx("span",{className:`flex-1 border-b ${_} border-gray-600 text-center font-mono font-black`,children:a?"":t.foundationalInventory||""})]}),e.jsxs("div",{className:"flex items-baseline gap-2",children:[e.jsx("span",{className:"whitespace-nowrap font-extrabold",children:"المراجعة العشرية لسنة / Réception Décennale :"}),e.jsx("span",{className:`flex-1 border-b ${_} border-gray-600 text-center font-mono font-black`,children:a?"":t.decennialReview||""})]})]}),he&&!a&&e.jsxs("div",{className:"pr-2 flex flex-col items-center justify-center shrink-0",style:{borderRight:"1.5px solid #000000"},children:[e.jsx(fs,{value:`DZ-EDU-DIDACTIC:${t.serialNumber}:${t.name}`,size:28}),e.jsx("span",{className:"text-[4.8pt] font-mono font-extrabold",children:"QR"})]})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[22%]",children:["الفهرس",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Fichier"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[24%]",children:["الفرع",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Section"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[26%]",children:["رقم الجرد",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"bg-[#eef1ec] border border-black py-1 px-1 text-[6.5pt] font-extrabold w-[28%]",children:["ختم المؤسسة",e.jsx("span",{className:"block text-[5.5pt] text-gray-700",dir:"ltr",children:"Cachet de l'établissement"})]})]})}),e.jsx("tbody",{children:e.jsxs("tr",{children:[e.jsx("td",{className:"border border-black p-1 text-[7pt] font-black h-[38px] align-middle",children:i||"............"}),e.jsx("td",{className:"border border-black p-1 text-[7pt] font-black h-[38px] align-middle",children:f||"............"}),e.jsx("td",{className:"border border-black p-1 text-[9pt] font-black font-mono h-[38px] align-middle",children:a?"............":t.serialNumber}),e.jsx("td",{className:"border border-black p-1 h-[38px] align-middle text-center",children:e.jsx("span",{className:"text-[6pt] text-gray-500",children:"الختم الرسمي / Cachet"})})]})})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"التعيين / DÉSIGNATION"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"(أحرف طباعية كبيرة / Lettres Capitales d'Imprimerie)"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center font-black text-[9.5pt]",children:a?e.jsx("div",{className:`w-full border-b ${_} border-gray-600 h-4`}):t.name})]}),e.jsxs("div",{className:"border border-black bg-white flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#eef1ec] border-b border-black px-2 py-0.5 flex items-center justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"الخصائص / CARACTÉRISTIQUES"}),e.jsx("span",{className:"text-[5.8pt] font-bold text-gray-700",children:"Spécifications techniques"})]}),e.jsx("div",{className:"p-2 flex-1 flex items-center text-[7.5pt] font-semibold",children:a?e.jsx("div",{className:`w-full border-b ${_} border-gray-600 h-4`}):t.notes||""})]}),e.jsxs("table",{className:"w-full border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["تاريخ الدخول",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Date d'entrée"})]}),e.jsxs("th",{className:"border border-black p-1 w-[9%]",children:["الكمية",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Qté"})]}),e.jsxs("th",{className:"border border-black p-1 w-[15%]",children:["سعر الوحدة",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"P.U."})]}),e.jsxs("th",{className:"border border-black p-1 w-[16%]",children:["المبلغ",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Montant"})]}),e.jsxs("th",{className:"border border-black p-1 w-[23%]",children:["الممون",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Fournisseur"})]}),e.jsxs("th",{className:"border border-black p-1 w-[22%]",children:["التخصيص",e.jsx("span",{className:"block text-[5.5pt]",dir:"ltr",children:"Affectation"})]})]})}),e.jsxs("tbody",{children:[!a&&e.jsxs("tr",{className:"border-b border-black font-bold tabular-nums h-6",children:[e.jsx("td",{className:"border border-black p-1",children:t.foundationalInventory||"—"}),e.jsx("td",{className:"border border-black p-1 font-black",children:t.totalQuantity}),e.jsx("td",{className:"border border-black p-1",dir:"ltr",children:(()=>{const de=String(t.price||"").trim(),Re=de?de.includes("دج")?de.replace(/دج/g,"").trim():de:"";return Re?`${Re} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1 font-black",dir:"ltr",children:(()=>{const de=String(t.price||"").trim(),Re=de?de.includes("دج")?de.replace(/دج/g,"").trim():de:"",Ut=Re?Number(Re.replace(/[^\d.]/g,"")):NaN;return!Number.isNaN(Ut)&&Ut>0&&t.totalQuantity>0?`${Math.round(Ut*t.totalQuantity).toString().replace(/\B(?=(\d{3})+(?!\d))/g," ")} دج`:"—"})()}),e.jsx("td",{className:"border border-black p-1",children:t.supplier||"—"}),e.jsx("td",{className:"border border-black p-1",children:P||"مخبر الوسائل التعليمية"})]}),[...Array(a?5:4)].map((de,Re)=>e.jsxs("tr",{className:"border-b border-black h-6",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Re))]})]})]})}),(ie==="both"||ie==="back")&&e.jsx("div",{className:`${V==="A5"?"pcard-a5":"pcard-a4"} pcard-back-wrap`,children:e.jsxs("div",{className:"flex flex-col h-full justify-between gap-1.5",children:[e.jsxs("div",{className:"border border-black bg-[#f4f6f2] px-2.5 py-1 flex items-center justify-between",children:[e.jsxs("div",{className:"text-[9.5pt] font-black",children:["بطاقة جرد الوسائل التعليمية ",!a&&`(${t.serialNumber})`]}),e.jsx("div",{className:"text-[7.5pt] font-extrabold",dir:"ltr",children:"FICHE D'INVENTAIRE"})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"أ. التكفل المستمر"}),e.jsx("span",{dir:"ltr",children:"Prise en charge continue"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.8pt] text-center table-fixed",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-1 w-[22%]",children:"التاريخ / Date"}),e.jsx("th",{className:"border border-black p-1 w-[50%]",children:"اسم الموظف المسؤول / Nom de l'agent responsable"}),e.jsx("th",{className:"border border-black p-1 w-[28%]",children:"الإمضاء / Signature"})]})}),e.jsx("tbody",{children:[...Array(V==="A4"?8:6)].map((de,Re)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Re))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ب. تغيير التعيين"}),e.jsx("span",{dir:"ltr",children:"Changement d'affectation"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["التعيين الجديد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Nouvelle affectation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(V==="A4"?6:5)].map((de,Re)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Re))})]})]}),e.jsxs("div",{className:"flex-1 flex flex-col",children:[e.jsxs("div",{className:"bg-[#2b3d22] text-white border border-black border-b-0 px-2 py-0.5 flex justify-between text-[7pt] font-black",children:[e.jsx("span",{children:"ج. الإتلاف"}),e.jsx("span",{dir:"ltr",children:"Réforme / Mise au rebut"})]}),e.jsxs("table",{className:"w-full flex-1 border-collapse border border-black text-[6.5pt] text-center table-fixed",children:[e.jsxs("thead",{children:[e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsxs("th",{className:"border border-black p-1 w-[15%]",rowSpan:2,children:["تاريخ القرار",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Date de décision"})]}),e.jsxs("th",{className:"border border-black p-1 w-[8%]",rowSpan:2,children:["الكمية",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Qté"})]}),e.jsx("th",{className:"border border-black p-0.5 w-[32%]",colSpan:2,children:"الإمضاء / Signature"}),e.jsxs("th",{className:"border border-black p-1 w-[18%]",rowSpan:2,children:["رقم الجرد",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"N° d'inventaire"})]}),e.jsxs("th",{className:"border border-black p-1 w-[27%]",rowSpan:2,children:["ملاحظة (التعيين)",e.jsx("span",{className:"block text-[5pt]",dir:"ltr",children:"Observation"})]})]}),e.jsxs("tr",{className:"bg-[#eef1ec] font-extrabold border-b border-black",children:[e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"المقتصد / Économe"}),e.jsx("th",{className:"border border-black p-0.5 w-[16%]",children:"العون / Agent"})]})]}),e.jsx("tbody",{children:[...Array(V==="A4"?6:5)].map((de,Re)=>e.jsxs("tr",{className:"border-b border-black",children:[e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"}),e.jsx("td",{className:"border border-black"})]},Re))})]})]})]})})]},t.id)})})]}),e.jsxs("div",{className:"max-w-7xl mx-auto p-4 md:p-8 bg-surface shadow-2xl rounded-[40px] my-8 font-sans transition-all duration-500 no-print",dir:u.language==="ar"?"rtl":"ltr",children:[e.jsxs("header",{className:"border-b-4 border-double border-primary/20 pb-6 mb-8",children:[e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 text-sm font-bold text-on-surface/85",children:[e.jsxs("div",{className:"space-y-1 text-center md:text-start leading-relaxed",children:[e.jsx("p",{className:"font-black text-on-surface",children:S!=null&&S.trim().startsWith("مديرية")?S.trim():`${s("inventory_cards.directorate_label","مديرية التربية لولاية:")} ${S||""}`.trim()}),e.jsx("p",{className:"font-bold text-on-surface/80",children:Wt(k,R)}),e.jsx("p",{className:"text-xs font-bold text-secondary",children:"مخبر العلوم الفيزيائية و العلوم الطبيعية"})]}),e.jsxs("div",{className:"flex flex-col items-center justify-center text-center order-first md:order-none",children:[e.jsx("p",{className:"text-lg sm:text-xl font-black text-primary tracking-tight whitespace-nowrap",children:"الجمهورية الجزائرية الديمقراطية الشعبية"}),e.jsx("p",{className:"text-sm sm:text-base font-bold text-on-surface/90 mt-0.5",children:"وزارة التربية الوطنية"}),e.jsx("div",{className:"mt-3 flex items-center justify-center",children:e.jsx("img",{src:se,alt:"شعار المؤسسة",referrerPolicy:"no-referrer",onError:()=>Me(ns),className:"h-16 w-16 object-contain"})})]}),e.jsxs("div",{className:"space-y-1 text-center md:text-end leading-relaxed",children:[e.jsxs("p",{className:"text-on-surface/80",children:[s("inventory_cards.academic_year","السنة الدراسية:")," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:E||"2026/2027"})]}),e.jsxs("p",{className:"text-xs text-secondary",children:["إجمالي التجهيزات المسجلة:"," ",e.jsx("span",{className:"font-black text-primary tabular-nums",children:Q.length})]})]})]}),e.jsx("div",{className:"mt-6 pt-5 border-t border-primary/15 text-center",children:e.jsx("h2",{className:"text-2xl sm:text-3xl font-black text-primary tracking-tight",children:s("inventory_cards.registry_title","سجل بطاقات الجرد - مخبر الوسائل التعليمية")})})]}),e.jsxs("div",{ref:ye,className:"space-y-3 mb-6 no-print",children:[e.jsx("div",{className:"flex flex-wrap items-center justify-between gap-3",children:e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsxs("button",{type:"button",onClick:Nr,className:"group flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl font-black shadow-sm hover:bg-primary/90 transition-colors text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0",children:[e.jsx(Bs,{size:17,className:"group-hover:rotate-90 transition-transform duration-300"}),e.jsx("span",{children:"بطاقة جرد جديدة"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-1 p-1 rounded-xl bg-surface-container-low border border-outline/15",children:[e.jsxs("button",{type:"button",onClick:()=>Kt(v),disabled:Ge,className:"flex items-center gap-1.5 px-3 py-2 bg-primary/10 hover:bg-primary hover:text-white text-primary rounded-lg font-black text-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"طباعة مباشرة بالإعدادات المحددة",children:[Ge?e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin"}):e.jsx(Yt,{size:15}),e.jsx("span",{children:"طباعة"})]}),e.jsxs("button",{type:"button",onClick:()=>gt(v),disabled:Ge,className:"flex items-center gap-1.5 px-3 py-2 bg-emerald-600/10 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-300 rounded-lg font-black text-xs transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"فتح وطباعة بطاقة الوسائل التعليمية في تبويب متصفح مستقل",children:[e.jsx(Rt,{size:15}),e.jsx("span",{children:"تبويب مستقل"})]}),e.jsxs("button",{type:"button",onClick:ft,className:"flex items-center gap-1.5 px-3 py-2 text-on-surface/85 hover:bg-surface hover:text-primary rounded-lg font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",title:"معاينة نموذج البطاقة وتنسيقها في نافذة مخصصة",children:[e.jsx(Ur,{size:15}),e.jsx("span",{children:"معاينة"})]}),e.jsxs("button",{type:"button",onClick:()=>Ke(t=>!t),"aria-expanded":fe,className:w("flex items-center gap-1.5 px-3 py-2 rounded-lg font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",fe?"bg-amber-600 text-white":"text-on-surface/85 hover:bg-surface hover:text-primary"),title:"فتح وإغلاق لوحة خيارات وإعدادات الطباعة الرسمية",children:[e.jsx(ps,{size:15}),e.jsx("span",{children:"خيارات الطباعة"}),e.jsxs("span",{className:w("text-[10px] font-mono opacity-75",fe?"text-white":"text-primary"),children:["(",V,")"]})]}),e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-expanded":o==="templates",onClick:()=>A(t=>t==="templates"?null:"templates"),className:w("flex items-center gap-1.5 px-3 py-2 rounded-lg font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",o==="templates"?"bg-surface text-primary shadow-xs":"text-on-surface/85 hover:bg-surface hover:text-primary"),title:"نماذج البطاقات والسجلات الرسمية",children:[e.jsx(mr,{size:15}),e.jsx("span",{children:"النماذج"}),e.jsx(ls,{size:13,className:w("transition-transform",o==="templates"&&"rotate-180")})]}),o==="templates"&&e.jsxs("div",{role:"menu",className:"absolute start-0 mt-2 w-72 bg-surface border border-outline/20 rounded-2xl shadow-xl p-1.5 z-30 space-y-1",children:[e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),Ct()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-primary flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(mr,{size:15,className:"shrink-0"}),e.jsxs("div",{children:[e.jsx("div",{children:"طباعة بطاقات الجرد الرسمية"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"معاينة وإعدادات نموذج 2.6.2"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),gt(v==="table"?"single":v)},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-emerald-500/10 text-xs font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(Rt,{size:15,className:"shrink-0"}),e.jsxs("div",{children:[e.jsx("div",{children:"طباعة بطاقة الوسائل في تبويب مستقل"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"فتح وطباعة في تبويب متصفح خارجي مستقل"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),$r()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(Yr,{size:15,className:"shrink-0 text-amber-600"}),e.jsxs("div",{children:[e.jsx("div",{children:"استمارة فارغة للملء اليدوي"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"بأسطر منقطة أو متصلة للطباعة الورقية"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),Pt()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(hr,{size:15,className:"shrink-0 text-secondary"}),e.jsxs("div",{children:[e.jsx("div",{children:"معاينة السجل الموحدة (A4 أفقي)"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"جدول الجرد العام الرسمي مع التوقيعات"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),lt(os.QR_PRINT_CENTER)},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors border-t border-outline/10 mt-1 pt-2",children:[e.jsx(ms,{size:15,className:"shrink-0 text-primary"}),e.jsxs("div",{children:[e.jsx("div",{children:"مركز طباعة ملصقات QR"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"توليد ملصقات الترقيم للرفوف والأجهزة"})]})]})]})]})]}),e.jsxs("div",{className:"relative",children:[e.jsxs("button",{type:"button","aria-expanded":o==="export",onClick:()=>A(t=>t==="export"?null:"export"),className:w("flex items-center gap-2 px-3.5 py-2.5 rounded-xl border font-black text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",o==="export"?"bg-emerald-700 text-white border-emerald-700":"bg-surface-container-low hover:bg-surface-container text-emerald-800 dark:text-emerald-300 border-emerald-500/30"),title:"خيارات التصدير وجدول الطباعة",children:[e.jsx(xs,{size:15}),e.jsx("span",{children:"تصدير"}),e.jsx(ls,{size:13,className:w("transition-transform",o==="export"&&"rotate-180")})]}),o==="export"&&e.jsxs("div",{role:"menu",className:"absolute start-0 mt-2 w-72 bg-surface border border-outline/20 rounded-2xl shadow-xl p-1.5 z-30 space-y-1",children:[e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),Ir()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(hr,{size:15,className:"shrink-0"}),e.jsxs("div",{children:[e.jsx("div",{children:"تصدير Excel (.xlsx)"}),e.jsxs("div",{className:"text-[10px] font-medium text-on-surface/55",children:["جدول منسق يشمل ",T.length," تجهيز"]})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),_t()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(xs,{size:15,className:"shrink-0 text-primary"}),e.jsxs("div",{children:[e.jsx("div",{children:"تصدير CSV (UTF-8)"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"متوافق مع Excel وبرامج الجداول"})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),Rr()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors",children:[e.jsx(Ia,{size:15,className:"shrink-0 text-amber-600"}),e.jsxs("div",{children:[e.jsx("div",{children:"تنزيل بطاقات الطباعة (HTML)"}),e.jsxs("div",{className:"text-[10px] font-medium text-on-surface/55",children:["ملف مستقل للطباعة أو الأرشفة (",V,")"]})]})]}),e.jsxs("button",{type:"button",role:"menuitem",onClick:()=>{A(null),Sr()},className:"w-full text-right px-3 py-2.5 rounded-xl hover:bg-surface-container-low text-xs font-black text-on-surface/85 flex items-center gap-2.5 cursor-pointer transition-colors border-t border-outline/10 mt-1 pt-2",children:[e.jsx(Yt,{size:15,className:"shrink-0 text-secondary"}),e.jsxs("div",{children:[e.jsx("div",{children:"طباعة السجل كجدول (A4 أفقي)"}),e.jsx("div",{className:"text-[10px] font-medium text-on-surface/55",children:"معاينة جدول السجل داخل النافذة"})]})]})]})]}),e.jsxs("button",{type:"button",onClick:()=>lt(os.EQUIPMENT),className:"flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface/75 hover:text-primary border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",title:"الانتقال إلى سجل الوسائل التعليمية الشامل لإدارة التجهيزات والصيانة",children:[e.jsx(Rt,{size:14}),e.jsx("span",{children:"سجل الوسائل التعليمية"})]})]})}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center",children:[e.jsxs("div",{className:"relative md:col-span-5 group",children:[e.jsx(Ra,{className:w("absolute top-1/2 -translate-y-1/2 text-primary/45 group-focus-within:text-primary transition-colors",u.language==="ar"?"right-3.5":"left-3.5"),size:16}),e.jsx("input",{type:"text",placeholder:s("inventory_cards.search_placeholder","بحث بالرقم، التعيين، الممون أو الموقع..."),className:w("w-full py-2.5 bg-surface-container-low border border-outline/15 focus:border-primary/40 focus:bg-surface rounded-xl font-bold text-xs transition-all outline-none",u.language==="ar"?"pr-10 pl-3":"pl-10 pr-3"),value:X,onChange:t=>me(t.target.value)})]}),e.jsxs("div",{className:"md:col-span-3 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(Fa,{size:14,className:"text-primary shrink-0"}),e.jsxs("select",{"aria-label":"فرز السجل",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:`${B}_${K}`,onChange:t=>{const a=t.target.value,[i,f]=a.split("_");sr(i),Mt(f)},children:[e.jsx("option",{value:"serialNumber_asc",children:"ترتيب: رقم الجرد (1 ← 99)"}),e.jsx("option",{value:"serialNumber_desc",children:"ترتيب: رقم الجرد (99 ← 1)"}),e.jsx("option",{value:"name_asc",children:"ترتيب: التسمية (أ ← ي)"}),e.jsx("option",{value:"name_desc",children:"ترتيب: التسمية (ي ← أ)"}),e.jsx("option",{value:"foundationalInventory_desc",children:"ترتيب: الجرد التأسيسي (الأحدث)"}),e.jsx("option",{value:"foundationalInventory_asc",children:"ترتيب: الجرد التأسيسي (الأقدم)"}),e.jsx("option",{value:"totalQuantity_desc",children:"ترتيب: الكمية (الأكبر)"}),e.jsx("option",{value:"totalQuantity_asc",children:"ترتيب: الكمية (الأصغر)"}),e.jsx("option",{value:"supplier_asc",children:"ترتيب: الممون"}),e.jsx("option",{value:"status_asc",children:"ترتيب: الحالة"})]})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(Js,{size:14,className:"text-primary/70 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الممون",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:F,onChange:t=>O(t.target.value),children:[e.jsx("option",{value:"all",children:"كل الممونين"}),ct.map(t=>e.jsx("option",{value:t,children:t},t))]})]}),e.jsxs("div",{className:"md:col-span-2 flex items-center gap-1.5",children:[e.jsxs("div",{className:"flex-1 flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-xl border border-outline/15",children:[e.jsx(La,{size:14,className:"text-primary/70 shrink-0"}),e.jsxs("select",{"aria-label":"تصفية حسب الموقع",className:"w-full bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none",value:C,onChange:t=>j(t.target.value),children:[e.jsx("option",{value:"all",children:"كل المواقع"}),yr.map(t=>e.jsx("option",{value:t,children:t},t))]})]}),Qe&&e.jsx("button",{type:"button",onClick:jr,className:"px-2.5 py-2 rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 text-xs font-black cursor-pointer whitespace-nowrap shrink-0",title:"مسح جميع الفلاتر",children:"مسح"})]})]})]}),e.jsx(qr,{children:fe&&e.jsx(Pr.div,{initial:{opacity:0,height:0,y:-10},animate:{opacity:1,height:"auto",y:0},exit:{opacity:0,height:0,y:-10},transition:{duration:.25},className:"overflow-hidden mb-8 no-print",children:e.jsxs("div",{className:"bg-gradient-to-br from-surface-container-low to-surface-container p-5 md:p-6 rounded-3xl border-2 border-amber-500/30 shadow-xl space-y-5",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline/10",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-500/25",children:e.jsx(ps,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-base font-black text-primary",children:"لوحة خيارات وإعدادات الطباعة الذكية"}),e.jsxs("p",{className:"text-xs text-on-surface/65 font-medium mt-0.5 tabular-nums",children:[Z.paperLabel," (",Z.dimensionsMm,")"," · ",Ne.size>0?`نطاق مخصص: ${T.length} تجهيز`:`${T.length} تجهيز جاهز`," · ",St.pagesCount," صفحة (",St.sheetsNeeded," ورقة)"]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>et("official_a5"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A5 رسمي"}),e.jsx("button",{type:"button",onClick:()=>et("eco_dual"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"A4 مزدوج اقتصادي"}),e.jsx("button",{type:"button",onClick:()=>et("front_audit"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-primary/10 hover:text-primary border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"مراجعة أمامية + QR شامل"}),e.jsx("button",{type:"button",onClick:()=>et("blank_batch"),className:"px-2.5 py-1.5 rounded-lg text-[11px] font-black bg-surface hover:bg-amber-500/15 hover:text-amber-800 border border-outline/15 transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"10 استمارات فارغة"}),e.jsxs("button",{type:"button",onClick:xe,className:"px-3 py-1.5 rounded-lg text-xs font-black bg-surface hover:bg-surface-container text-primary border border-primary/20 flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0",title:"فتح إعدادات الطباعة العامة للمؤسسة والشعار",children:[e.jsx(Ea,{size:14}),e.jsx("span",{children:"إعدادات المؤسسة"})]}),e.jsx("button",{type:"button",onClick:()=>Ke(!1),className:"p-2 rounded-xl text-on-surface/50 hover:text-on-surface hover:bg-surface transition-colors cursor-pointer",title:"إخفاء لوحة خيارات الطباعة",children:e.jsx(bs,{size:18})})]})]}),e.jsx("div",{role:"tablist","aria-label":"تبويبات خيارات الطباعة",className:"grid grid-cols-2 sm:grid-cols-4 gap-2 bg-surface p-1.5 rounded-2xl border border-outline/15",children:[{id:"scope_paper",label:"1. النطاق ومقاس الورق",sub:`${Z.dimensionsMm}`,icon:Vr},{id:"appearance",label:"2. المظهر والحبر والخطوط",sub:`${J==="color"?"ملون":J==="grayscale"?"رمادي":"أبيض/أسود"} · ${Z.financeRowHeightPx[We]}px`,icon:Qs},{id:"auth",label:"3. التوثيق والختم والترقيم",sub:he?`QR ${Z.qrSizePx}px`:"بدون QR",icon:Os},{id:"fields",label:"4. تخصيص حقول البطاقة",sub:ee.fichier||ee.section||ee.affectation?"مخصص":"تلقائي",icon:Yr}].map(t=>{const a=t.icon,i=kt===t.id;return e.jsx("button",{type:"button",role:"tab","aria-selected":i,onClick:()=>gr(t.id),className:w("px-3 py-2.5 rounded-xl text-right transition-all flex items-center justify-between gap-2 cursor-pointer border",i?"bg-primary text-white border-primary shadow-sm":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:e.jsxs("div",{className:"flex items-center gap-2 min-w-0",children:[e.jsx(a,{size:15,className:"shrink-0"}),e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{className:"text-xs font-black truncate",children:t.label}),e.jsx("div",{className:w("text-[10px] font-mono truncate",i?"text-white/80":"text-on-surface/55"),children:t.sub})]})]})},t.id)})}),kt==="scope_paper"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Vr,{size:14}),e.jsx("span",{children:"نطاق الطباعة وتصفية التجهيزات:"})]}),e.jsxs("span",{className:"text-[10px] font-mono font-bold text-on-surface/60",children:[te.length," تجهيز"]})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"all",label:`البطاقات المعروضة (${te.length})`,icon:cs},{id:"single",label:"بطاقة تجهيز محددة",icon:mr},{id:"table",label:"جدول السجل العام (A4 أفقي)",icon:hr}].map(t=>e.jsxs("button",{type:"button",onClick:()=>{le(t.id),t.id==="table"&&(oe("filled"),_e("A4")),t.id==="single"&&!rt&&te[0]&&Ye(te[0].id)},className:w("w-full p-2.5 rounded-xl text-right text-xs font-black border transition-all flex items-center justify-between cursor-pointer",v===t.id?"bg-primary text-white border-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container text-on-surface/80 border-transparent"),children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(t.icon,{size:14}),e.jsx("span",{children:t.label})]}),v===t.id&&e.jsx(hs,{size:14})]},t.id))}),v==="single"&&G==="filled"&&e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1",children:[e.jsx("label",{className:"text-[11px] font-bold text-on-surface/70 block",children:"اختر التجهيز من القائمة:"}),e.jsx("select",{value:rt||((At=te[0])==null?void 0:At.id)||"",onChange:t=>{Ye(t.target.value);const a=te.find(i=>i.id===t.target.value);a&&d(a)},className:"w-full p-2 bg-surface-container-low rounded-xl border border-outline/15 text-xs font-bold outline-none focus:border-primary cursor-pointer",children:te.map((t,a)=>e.jsxs("option",{value:t.id,children:[t.serialNumber," — ",t.name," (",t.totalQuantity,")"]},t.id||a))})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"تصفية التجهيزات حسب الحالة:"}),e.jsx("div",{className:"grid grid-cols-2 sm:grid-cols-4 gap-1 text-[10px]",children:[{id:"all",label:`الكل (${Q.length})`},{id:"functional",label:`جيدة (${Y.good})`},{id:"maintenance",label:`صيانة (${Y.maintenance})`},{id:"broken",label:`عاطلة (${Y.broken})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>De(t.id),className:w("py-1.5 px-2 rounded-lg font-bold border transition-all text-center cursor-pointer",re===t.id?"bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/60"),children:t.label},t.id))})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[Z.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"pb-1 border-b border-outline/10 flex items-center justify-between",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(mr,{size:14}),e.jsx("span",{children:"مقاس الورق والوجهين:"})]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:Z.dimensionsMm})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"A5",label:"A5 قياسي (148×210 mm)",desc:"المقاس الرسمي المعتمد للبطاقة الفردية"},{id:"A4",label:"A4 كامل (210×297 mm)",desc:"صفحة كاملة بخط وجداول موسعة"},{id:"A4_DUAL",label:"A4 مزدوج (بطاقتان/ورقة)",desc:"بطاقتان A5 في الورقة مع خط قص"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>_e(t.id),className:w("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",V===t.id?"bg-primary/10 border-primary text-primary shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),V===t.id&&e.jsx(hs,{size:14})]}),e.jsx("p",{className:"text-[10px] text-on-surface/50 font-medium mt-0.5",children:t.desc})]},t.id))}),e.jsxs("div",{className:"grid grid-cols-2 gap-2 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"أوجه الطباعة:"}),e.jsx("div",{className:"grid grid-cols-3 gap-1",children:[{id:"both",label:"الوجهان"},{id:"front",label:"الأمامي"},{id:"back",label:"الخلفي"}].map(t=>e.jsx("button",{type:"button",onClick:()=>$(t.id),className:w("py-1.5 px-1 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",ie===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1",children:[e.jsx("span",{className:"text-[11px] font-black text-on-surface/70 block",children:"عدد النسخ:"}),e.jsxs("div",{className:"flex items-center gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>ot(t=>Math.max(1,t-1)),className:"w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"-"}),e.jsx("span",{className:"flex-1 text-center font-mono font-black text-xs",children:nt}),e.jsx("button",{type:"button",onClick:()=>ot(t=>Math.min(99,t+1)),className:"w-8 h-8 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline/15 font-black text-xs cursor-pointer flex items-center justify-center",children:"+"})]})]})]})]}):e.jsxs(e.Fragment,{children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(hr,{size:14}),e.jsxs("span",{children:["تخطيط جدول السجل العام (",Z.dimensionsMm,"):"]})]}),e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 space-y-1.5 text-[11px]",children:[e.jsx("div",{className:"font-black text-primary",children:"مقاس A4 أفقي (Landscape)"}),e.jsx("p",{className:"text-on-surface/70 leading-relaxed",children:"يطبع الأعمدة التسعة الظاهرة في سجل الصفحة وفق الترتيب والبحث الحالي."}),e.jsxs("div",{className:"pt-1 font-bold text-on-surface/80",children:["عدد السطور الجاهزة: ",e.jsx("span",{className:"font-mono text-primary",children:te.length})," سطر"]})]})]}),e.jsxs("div",{className:"pt-2 border-t border-outline/10 space-y-1.5",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsxs("span",{className:"text-[11px] font-black text-on-surface/75",children:["هوامش الورقة (نسبة لـ ",Z.paperLabel,"):"]}),e.jsx("span",{className:"text-[10px] font-mono font-bold text-primary",children:Z.marginMm[mt]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"narrow",label:"ضيق"},{id:"standard",label:"قياسي"},{id:"wide",label:"واسع"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>vt(t.id),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",mt===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:[t.label," (",Z.marginMm[t.id],")"]},t.id))})]}),Z.supportsCutLine&&e.jsxs("label",{className:"flex items-center justify-between p-2 rounded-xl bg-primary/5 border border-primary/20 text-xs font-bold text-primary cursor-pointer",children:[e.jsx("span",{children:"إظهار خط القص الفاصل بين البطاقتين (A5)"}),e.jsx("input",{type:"checkbox",checked:Xe,onChange:t=>Gt(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]}),kt==="appearance"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Qs,{size:14}),e.jsx("span",{children:"نمط التعبئة والألوان:"})]}),Z.supportsCardOptions&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>oe("filled"),className:w("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",G==="filled"?"bg-primary text-white border-primary":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"معبأة من السجل"}),e.jsx("button",{type:"button",onClick:()=>oe("blank"),className:w("py-1.5 px-2 rounded-lg text-[11px] font-black border transition-all text-center cursor-pointer",G==="blank"?"bg-amber-600 text-white border-amber-600":"bg-surface-container-low border-transparent text-on-surface/70 hover:bg-surface-container"),children:"استمارة فارغة"})]}),Z.supportsCardOptions&&G==="blank"&&e.jsxs("div",{className:"grid grid-cols-2 gap-1.5 pb-2 border-b border-outline/10",children:[e.jsx("button",{type:"button",onClick:()=>jt("dotted"),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",Ee==="dotted"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر منقطة (...)"}),e.jsx("button",{type:"button",onClick:()=>jt("solid"),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-bold border transition-all text-center cursor-pointer",Ee==="solid"?"bg-amber-500/20 text-amber-800 border-amber-500/40":"bg-surface-container-low border-transparent text-on-surface/70"),children:"أسطر متصلة (___)"})]}),e.jsx("div",{className:"space-y-1.5",children:[{id:"color",label:"ملون رسمي",badge:"عالي الجودة"},{id:"grayscale",label:"تدرج رمادي (اقتصادي)",badge:"Eco"},{id:"bw",label:"أبيض وأسود للنسخ",badge:"نسخ سريع"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Le(t.id),className:w("w-full p-2 rounded-xl text-right border transition-all cursor-pointer",J===t.id?"bg-amber-500/15 border-amber-600 text-amber-900 dark:text-amber-200 shadow-xs":"bg-surface-container-low hover:bg-surface-container border-transparent text-on-surface/80"),children:e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black",children:t.label}),e.jsx("span",{className:"text-[9px] px-1.5 py-0.5 rounded bg-surface border border-outline/10 font-bold",children:t.badge})]})},t.id))})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("span",{className:"text-xs font-black text-primary block",children:["الأحجام والخطوط المتناسبة مع (",Z.paperLabel,"):"]}),Z.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("div",{className:"flex items-center justify-between text-[11px] font-bold",children:e.jsx("span",{children:"نمط الإطار الخارجي للبطاقة:"})}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"classic",label:"كلاسيكي"},{id:"double",label:"مزدوج رسمي"},{id:"minimal",label:"خفيف 1px"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Jt(t.id),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",Ze===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"مقياس خط البطاقة:"}),e.jsxs("span",{className:"font-mono text-primary",children:[(Z.baseFontPt*(ut==="compact"?.93:ut==="large"?1.08:1)).toFixed(1),"pt"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"مضغوط"},{id:"normal",label:"قياسي"},{id:"large",label:"واضح +"}].map(t=>e.jsx("button",{type:"button",onClick:()=>rr(t.id),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",ut===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"ارتفاع صفوف القيد المالي (5 صفوف):"}),e.jsxs("span",{className:"font-mono text-primary",children:[Z.financeRowHeightPx[We],"px"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"منخفض"},{id:"standard",label:"قياسي"},{id:"expanded",label:"موسع"}].map(t=>e.jsxs("button",{type:"button",onClick:()=>Lt(t.id),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",We===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:[t.label," (",Z.financeRowHeightPx[t.id],"px)"]},t.id))})]}),e.jsxs("div",{className:"space-y-1.5 pt-2 border-t border-outline/10",children:[e.jsxs("div",{className:"flex items-center justify-between text-[11px] font-bold",children:[e.jsx("span",{children:"كثافة أسطر الظهر الخلفي (Verso):"}),e.jsxs("span",{className:"font-mono text-primary",children:[Z.versoRows[Ce].priseEnCharge,"+",Z.versoRows[Ce].affectation,"+",Z.versoRows[Ce].reforme," سطر"]})]}),e.jsx("div",{className:"grid grid-cols-3 gap-1.5",children:[{id:"compact",label:"مكثف"},{id:"standard",label:"قياسي"},{id:"spacious",label:"مريح"}].map(t=>e.jsx("button",{type:"button",onClick:()=>Nt(t.id),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer transition-colors",Ce===t.id?"bg-primary text-white border-primary":"bg-surface-container-low border-outline/15 text-on-surface/75"),children:t.label},t.id))})]})]}):e.jsxs("div",{className:"p-3 rounded-xl bg-primary/5 border border-primary/15 text-xs text-on-surface/75 leading-relaxed",children:["في وضع ",e.jsx("b",{children:"جدول السجل العام"})," يتم ضبط عرض الأعمدة وارتفاع الصفوف تلقائياً على صفحة A4 أفقية مع إمكانية تغيير نمط الألوان والهوامش."]})]})]}),kt==="auth"&&e.jsxs("div",{role:"tabpanel",className:"grid grid-cols-1 md:grid-cols-2 gap-4",children:[e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80",children:[e.jsxs("span",{className:"text-xs font-black text-primary flex items-center gap-1.5",children:[e.jsx(Os,{size:14}),e.jsx("span",{children:"عناصر التوثيق والرمز المربع:"})]}),Z.supportsCardOptions?e.jsxs(e.Fragment,{children:[e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"الترويسة الرسمية للمؤسسة"}),e.jsx("input",{type:"checkbox",checked:Te,onChange:t=>Fe(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsxs("span",{className:"flex items-center gap-1.5",children:[e.jsx(ms,{size:14,className:"text-primary"}),e.jsxs("span",{children:["رمز QR (يسار الترويسة العلوية) · ",Z.qrSizePx,"px"]})]}),e.jsx("input",{type:"checkbox",checked:he,onChange:t=>qe(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]}),he&&e.jsxs("div",{className:"flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/75",children:"تفاصيل بيانات QR:"}),e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>Et("short"),className:w("px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",ce==="short"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"مختصر"}),e.jsx("button",{type:"button",onClick:()=>Et("full"),className:w("px-2.5 py-1 rounded-lg text-[10.5px] font-black border cursor-pointer",ce==="full"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"شامل"})]})]})]}):e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary transition-colors cursor-pointer",children:[e.jsx("span",{children:"تضمين خانة الناظر (الختم والإمضاء)"}),e.jsx("input",{type:"checkbox",checked:z,onChange:t=>er(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]}),e.jsxs("div",{className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-2.5 text-xs font-bold text-on-surface/80",children:[e.jsx("span",{className:"text-xs font-black text-primary block",children:"الترقيم وترتيب الوجهين:"}),Z.supportsDuplexOrdering&&ie==="both"&&e.jsxs("div",{className:"p-2.5 rounded-xl bg-surface-container-low space-y-1.5",children:[e.jsx("span",{className:"text-[11px] font-bold text-on-surface/75 block",children:"ترتيب الوجهين (للطباعة اليدوية أو الآلية):"}),e.jsxs("div",{className:"grid grid-cols-2 gap-1.5",children:[e.jsx("button",{type:"button",onClick:()=>tr("interleaved"),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",it==="interleaved"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"متسلسل (أمام / خلف)"}),e.jsx("button",{type:"button",onClick:()=>tr("front_then_back"),className:w("py-1.5 px-2 rounded-lg text-[10.5px] font-black border cursor-pointer",it==="front_then_back"?"bg-primary text-white border-primary":"bg-surface border-outline/15"),children:"يدوي (أمام ← خلف)"})]})]}),e.jsxs("label",{className:"flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer",children:[e.jsx("span",{children:"ترقيم الصفحات وتاريخ الطباعة أسفل الورقة"}),e.jsx("input",{type:"checkbox",checked:bt,onChange:t=>Dt(t.target.checked),className:"rounded text-primary focus:ring-primary h-4 w-4"})]})]})]}),kt==="fields"&&e.jsxs("div",{role:"tabpanel",className:"p-4 bg-surface rounded-2xl border border-outline/10 space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between",children:[e.jsx("span",{className:"text-xs font-black text-primary",children:"تعبئة افتراضية لشريط الترقيم والتخصيص (اختياري):"}),e.jsx("button",{type:"button",onClick:()=>xt({fichier:"",section:"",affectation:""}),className:"text-xs font-bold text-on-surface/60 hover:text-error cursor-pointer",children:"إعادة ضبط الحقول"})]}),v==="table"?e.jsx("p",{className:"text-xs text-on-surface/65",children:"هذه الحقول مخصصة لنماذج بطاقات الوسائل التعليمية الفردية والمزدوجة (A5 / A4 / A4 مزدوج)."}):e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-3 gap-3",children:[e.jsx("input",{type:"text",placeholder:"الفهرس / Fichier (اختياري)",value:ee.fichier,onChange:t=>xt(a=>({...a,fichier:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"الفرع / Section (اختياري)",value:ee.section,onChange:t=>xt(a=>({...a,section:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"}),e.jsx("input",{type:"text",placeholder:"التخصيص / Affectation (اختياري)",value:ee.affectation,onChange:t=>xt(a=>({...a,affectation:t.target.value})),className:"w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold outline-none focus:border-primary"})]})]}),e.jsxs("div",{className:"pt-4 border-t border-outline/10 flex flex-wrap items-center justify-between gap-3",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsxs("button",{type:"button",onClick:()=>{Ue(0),ve(!0)},className:"px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0",children:[e.jsx(Ur,{size:14}),e.jsx("span",{children:"معاينة وتنسيق نموذج الطباعة"})]}),e.jsxs("button",{type:"button",onClick:()=>Kt(v),disabled:Ge,className:"px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",children:[Ge?e.jsx("div",{className:"w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"}):e.jsx(Yt,{size:14}),e.jsx("span",{children:"طباعة فورية بالإعدادات الحالية"})]}),e.jsxs("button",{type:"button",onClick:()=>gt(v),disabled:Ge,className:"px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",children:[e.jsx(Rt,{size:14}),e.jsx("span",{children:"الطباعة في تبويب مستقل"})]}),e.jsx("button",{type:"button",onClick:()=>et("official_a5"),className:"px-3 py-2 rounded-xl bg-surface hover:bg-surface-container text-on-surface/75 border border-outline/15 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"إعادة ضبط الافتراضي"})]}),e.jsxs("div",{className:"text-xs font-bold text-on-surface/60 tabular-nums",children:[G==="blank"?"استمارة فارغة":`${T.length} تجهيز`," · ",St.pagesCount," صفحة (",St.sheetsNeeded," ورقة) · ",v==="table"?"جدول A4 أفقي":`بطاقة الوسائل (${V})`]})]})]})})}),e.jsx("div",{className:"grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6 no-print",children:[{id:"all",label:s("inventory_cards.stat_total","إجمالي بطاقات الجرد"),sub:e.jsxs(e.Fragment,{children:["اكتمال البيانات: ",e.jsxs("span",{dir:"ltr",className:"font-mono",children:[Y.completionRate,"%"]})]}),value:Y.total,tone:"text-primary",icon:cs},{id:"functional",label:s("inventory_cards.stat_good","في حالة جيدة"),sub:"تجهيزات صالحة للاستعمال",value:Y.good,tone:"text-emerald-600 dark:text-emerald-400",icon:us},{id:"maintenance",label:s("inventory_cards.stat_maintenance","تحتاج صيانة"),sub:"تتطلب فحصاً أو تصليحاً",value:Y.maintenance,tone:"text-amber-600 dark:text-amber-400",icon:us},{id:"broken",label:s("inventory_cards.stat_broken","عاطلة / مفقودة"),sub:`${Y.incomplete} بطاقة ناقصة البيانات`,value:Y.broken,tone:"text-rose-600 dark:text-rose-400",icon:Da}].map(t=>{const a=re===t.id;return e.jsxs("button",{type:"button",onClick:()=>De(t.id),className:w("text-right p-4 rounded-2xl border transition-all cursor-pointer",a?"bg-primary/[0.06] border-primary shadow-sm":"bg-surface-container-low border-outline/15 hover:border-primary/35"),children:[e.jsxs("div",{className:"flex justify-between items-center mb-1.5",children:[e.jsx("span",{className:"text-xs font-black text-on-surface/70",children:t.label}),e.jsx(t.icon,{size:17,className:w("shrink-0",t.tone)})]}),e.jsx("div",{className:w("text-2xl font-black tabular-nums",t.tone),children:t.value}),e.jsx("div",{className:"text-[11px] font-bold text-on-surface/55 mt-1 tabular-nums",children:t.sub})]},t.id)})}),e.jsxs("div",{className:"mb-4 space-y-3 no-print",children:[e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 p-3 bg-surface-container-low rounded-2xl border border-outline/10",children:[e.jsx("div",{className:"flex flex-wrap items-center gap-1 bg-surface p-1 rounded-xl border border-outline/10",children:[{id:"all",label:`الكل (${Y.total})`},{id:"functional",label:`جيدة (${Y.good})`},{id:"maintenance",label:`صيانة (${Y.maintenance})`},{id:"broken",label:`عاطلة (${Y.broken})`},{id:"incomplete",label:`بيانات ناقصة (${Y.incomplete})`}].map(t=>e.jsx("button",{type:"button",onClick:()=>De(t.id),className:w("px-3 py-1.5 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums",re===t.id?"bg-primary text-white shadow-xs":"text-on-surface/70 hover:text-primary hover:bg-surface-container-low"),children:t.label},t.id))}),e.jsxs("div",{className:"flex flex-wrap items-center gap-3 text-xs text-on-surface/75 font-bold tabular-nums",children:[e.jsxs("span",{children:["الوحدات: ",e.jsx("strong",{className:"text-primary font-mono",children:Y.totalUnits})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["القيمة: ",e.jsx("strong",{className:"text-primary font-mono",children:Y.totalValue>0?`${Math.round(Y.totalValue).toLocaleString("ar-DZ")} دج`:"—"})]}),e.jsx("span",{"aria-hidden":"true",className:"text-outline/30",children:"·"}),e.jsxs("span",{children:["الطباعة: ",e.jsxs("strong",{className:"text-primary font-mono",children:[St.pagesCount," ص / ",St.sheetsNeeded," ورقة"]})]}),e.jsxs("div",{className:"flex items-center gap-1 bg-surface p-0.5 rounded-lg border border-outline/10 shrink-0",children:[e.jsx("button",{type:"button",onClick:()=>Ft("compact"),className:w("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",ke==="compact"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"جدول مضغوط"}),e.jsx("button",{type:"button",onClick:()=>Ft("comfortable"),className:w("px-2.5 py-1 rounded-md text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap shrink-0",ke==="comfortable"?"bg-primary text-white":"text-on-surface/65 hover:text-primary"),children:"مريح"})]})]})]}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-surface rounded-2xl border border-outline/10 text-xs",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsx("span",{className:"font-black text-primary tabular-nums",children:Ne.size>0?`تم تحديد ${Ne.size} تجهيز`:"تحديد ذكي للطباعة السريعة:"}),e.jsx("button",{type:"button",onClick:()=>Oe("functional"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-primary/10 text-on-surface/80 hover:text-primary font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"الصالحة فقط"}),e.jsx("button",{type:"button",onClick:()=>Oe("attention"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-amber-500/15 text-on-surface/80 hover:text-amber-800 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:"تحتاج صيانة / عاطلة"}),e.jsxs("button",{type:"button",onClick:()=>Oe("incomplete"),className:"px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-rose-500/10 text-on-surface/80 hover:text-rose-700 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0",children:["ناقصة البيانات (",Y.incomplete,")"]}),Ne.size>0&&e.jsx("button",{type:"button",onClick:()=>Oe("clear"),className:"px-2.5 py-1 rounded-lg text-on-surface/60 hover:text-error font-bold cursor-pointer whitespace-nowrap shrink-0",children:"إلغاء التحديد"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[Y.incomplete>0&&e.jsx("button",{type:"button",onClick:vr,disabled:Be,className:"px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-primary/20 font-black transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0",title:"إسناد سنة المراجعة العشرية الحالية للتجهيزات المحددة أو التي ينقصها تاريخ المراجعة",children:Be?"جاري التحديث...":`إسناد المراجعة العشرية (${E||"2026/2027"})`}),Ne.size>0&&e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"flex items-center gap-1 bg-surface-container-low p-0.5 rounded-lg border border-outline/15",children:[e.jsx("span",{className:"px-2 text-[11px] font-bold text-on-surface/60",children:"تعيين الحالة:"}),e.jsx("button",{type:"button",disabled:Be,onClick:()=>dt("functional"),className:"px-2 py-1 rounded-md text-[11px] font-black text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15 cursor-pointer disabled:opacity-50",children:"جيدة"}),e.jsx("button",{type:"button",disabled:Be,onClick:()=>dt("maintenance"),className:"px-2 py-1 rounded-md text-[11px] font-black text-amber-700 dark:text-amber-400 hover:bg-amber-500/15 cursor-pointer disabled:opacity-50",children:"صيانة"}),e.jsx("button",{type:"button",disabled:Be,onClick:()=>dt("broken"),className:"px-2 py-1 rounded-md text-[11px] font-black text-rose-700 dark:text-rose-400 hover:bg-rose-500/15 cursor-pointer disabled:opacity-50",children:"عاطلة"})]}),e.jsxs("button",{type:"button",onClick:ft,className:"px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0",children:[e.jsx(Ur,{size:13}),e.jsxs("span",{children:["معاينة المحدد (",T.length,")"]})]}),e.jsxs("button",{type:"button",onClick:()=>Kt("all"),disabled:Ge,className:"px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-white font-black transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50",children:[e.jsx(Yt,{size:13}),e.jsxs("span",{children:["طباعة المحدد (",T.length,")"]})]})]})]})]})]}),e.jsx("div",{className:w("overflow-auto rounded-2xl border border-primary/15 shadow-sm bg-surface",ke==="compact"?"max-h-[440px]":"max-h-[600px]"),children:e.jsxs("table",{className:"w-full border-collapse",children:[e.jsx("thead",{className:"sticky top-0 z-10 shadow-xs",children:e.jsxs("tr",{className:"bg-primary text-white",children:[e.jsx("th",{className:w("text-center border-l border-white/10 w-[40px]",ke==="compact"?"py-2 px-1.5":"p-3"),children:e.jsx("input",{type:"checkbox",checked:te.length>0&&te.every(t=>Ne.has(t.id)),onChange:wr,className:"rounded border-white/40 text-amber-500 focus:ring-0 h-3.5 w-3.5 cursor-pointer",title:"تحديد / إلغاء تحديد جميع العناصر الظاهرة"})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[44px] cursor-pointer group transition-colors",ke==="compact"?"py-2 px-1.5":"p-3",B==="index"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("index"),title:"الترتيب حسب الرقم التسلسلي",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_index","رقم"),e.jsx(He,{field:"index"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-[115px] transition-colors",ke==="compact"?"py-2 px-2":"p-3",B==="serialNumber"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("serialNumber"),title:"انقر للترتيب حسب رقم الجرد (1 ← 99 / 99 ← 1)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_serial","رقم الجرد"),e.jsx(He,{field:"serialNumber"})]})}),e.jsx("th",{className:w("font-black text-xs uppercase tracking-wider border-l border-white/10 w-[23%] text-center cursor-pointer group transition-colors",ke==="compact"?"py-2 px-2":"p-3",B==="name"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("name"),title:"انقر للترتيب أبجدياً حسب تعيين الشيء (أ ← ي / ي ← أ)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_name","تعيين الشيء"),e.jsx(He,{field:"name"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",ke==="compact"?"py-2 px-2":"p-3",B==="foundationalInventory"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("foundationalInventory"),title:"انقر للترتيب حسب تاريخ الجرد التأسيسي (الأحدث أولاً / الأقدم)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_foundational","الجرد التأسيسي"),e.jsx(He,{field:"foundationalInventory"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",ke==="compact"?"py-2 px-2":"p-3",B==="decennialReview"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("decennialReview"),title:"انقر للترتيب حسب المراجعة العشرية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_decennial","المراجعة العشرية"),e.jsx(He,{field:"decennialReview"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-16 transition-colors",ke==="compact"?"py-2 px-1.5":"p-3",B==="totalQuantity"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("totalQuantity"),title:"انقر للترتيب حسب الكمية (من الأكبر إلى الأصغر / من الأصغر إلى الأكبر)",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_quantity","الكمية"),e.jsx(He,{field:"totalQuantity"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group transition-colors",ke==="compact"?"py-2 px-2":"p-3",B==="supplier"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("supplier"),title:"انقر للترتيب حسب الممون",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_supplier","الممون"),e.jsx(He,{field:"supplier"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 cursor-pointer group w-24 transition-colors",ke==="compact"?"py-2 px-1.5":"p-3",B==="status"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("status"),title:"انقر للترتيب حسب الحالة الوظيفية",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_status","الحالة"),e.jsx(He,{field:"status"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider border-l border-white/10 w-[13%] cursor-pointer group transition-colors",ke==="compact"?"py-2 px-2":"p-3",B==="notes"?"bg-white/15 text-amber-200":"hover:bg-white/10"),onClick:()=>Ie("notes"),title:"انقر للترتيب حسب الملاحظات",children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[s("inventory_cards.col_notes","ملاحظات"),e.jsx(He,{field:"notes"})]})}),e.jsx("th",{className:w("text-center font-black text-xs uppercase tracking-wider no-print w-[112px]",ke==="compact"?"py-2 px-1.5":"p-3"),children:s("common.actions","الطباعة")})]})}),e.jsx("tbody",{children:te.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:11,className:"py-10 text-center text-sm font-bold text-on-surface/55",children:"لا توجد تجهيزات مطابقة للتصفية الحالية. جرّب مسح البحث أو اختيار «الكل»."})}):te.map((t,a)=>{const i=Ne.has(t.id),f=Qt(t),P=ke==="compact"?"py-1.5 px-1.5":"p-2.5";return e.jsxs("tr",{className:w("border-b border-primary/5 hover:bg-primary/[0.03] transition-colors group",i&&"bg-primary/[0.06]"),children:[e.jsx("td",{className:w(P,"text-center border-l border-primary/5"),children:e.jsx("input",{type:"checkbox",checked:i,onChange:()=>Ot(t.id),className:"rounded border-outline/40 text-primary focus:ring-0 h-3.5 w-3.5 cursor-pointer"})}),e.jsx("td",{className:w(P,"text-center font-bold text-xs text-on-surface/45 border-l border-primary/5 font-mono tabular-nums"),children:a+1}),e.jsx("td",{className:w(P,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.serialNumber,onChange:g=>st(t.id,"serialNumber",g.target.value)})}),e.jsx("td",{className:w(P,"border-l border-primary/5"),children:e.jsxs("div",{className:"flex items-center gap-1",children:[e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.name,onChange:g=>st(t.id,"name",g.target.value)}),f&&e.jsx("span",{className:"text-[9px] font-black text-amber-700 shrink-0",title:"تنقصه بيانات (الجرد التأسيسي / المراجعة / الممون / الموقع)",children:"ناقص"})]})}),e.jsx("td",{className:w(P,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"الجرد التأسيسي",value:t.foundationalInventory,onChange:g=>st(t.id,"foundationalInventory",g.target.value)})}),e.jsx("td",{className:w(P,"text-center text-xs font-bold border-l border-primary/5 whitespace-nowrap"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none text-center font-bold font-mono tabular-nums text-xs",placeholder:"المراجعة العشرية",value:t.decennialReview,onChange:g=>st(t.id,"decennialReview",g.target.value)})}),e.jsx("td",{className:w(P,"border-l border-primary/5"),children:e.jsx("input",{type:"number",className:"w-12 bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold font-mono tabular-nums text-xs text-center transition-all",value:t.totalQuantity,onChange:g=>st(t.id,"totalQuantity",parseInt(g.target.value)||0)})}),e.jsx("td",{className:w(P,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs text-center transition-all",placeholder:"الممون",value:t.supplier,onChange:g=>st(t.id,"supplier",g.target.value)})}),e.jsx("td",{className:w(P,"border-l border-primary/5"),children:e.jsxs("select",{className:"bg-transparent border-none focus:outline-none font-bold text-xs p-0.5 rounded-lg cursor-pointer w-full text-center",value:t.status,onChange:g=>st(t.id,"status",g.target.value),children:[e.jsx("option",{value:"جيدة",children:s("equipment.status_functional","جيدة")}),e.jsx("option",{value:"تحتاج صيانة",children:s("equipment.status_maintenance","تحتاج صيانة")}),e.jsx("option",{value:"عاطلة",children:s("equipment.status_broken","عاطلة")}),e.jsx("option",{value:"في الإصلاح",children:s("equipment.status_repair","في الإصلاح")}),e.jsx("option",{value:"مفقودة",children:s("equipment.status_missing","مفقودة")})]})}),e.jsx("td",{className:w(P,"border-l border-primary/5"),children:e.jsx("input",{type:"text",className:"w-full bg-transparent border-none focus:outline-none focus:bg-surface focus:ring-1 focus:ring-primary/30 rounded px-1 font-bold text-xs transition-all",value:t.notes,onChange:g=>st(t.id,"notes",g.target.value)})}),e.jsx("td",{className:w(P,"text-center no-print"),children:e.jsxs("div",{className:"flex items-center justify-center gap-1",children:[e.jsx("button",{type:"button",onClick:()=>kr(t),title:"معاينة وتنسيق نموذج هذه البطاقة",className:"p-1 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors border border-amber-200 hover:border-amber-400 cursor-pointer",children:e.jsx(Ur,{size:14})}),e.jsx("button",{type:"button",onClick:()=>Kt("single",t),title:s("inventory_cards.print_individual","طباعة فورية لبطاقة هذا التجهيز"),className:"p-1 text-primary hover:bg-primary/10 rounded-lg transition-colors border border-primary/20 hover:border-primary/40 cursor-pointer",children:e.jsx(Yt,{size:14})}),e.jsx("button",{type:"button",onClick:()=>gt("single",t),title:`طباعة بطاقة «${t.name||t.serialNumber}» في تبويب مستقل`,"aria-label":`طباعة بطاقة «${t.name||t.serialNumber}» في تبويب مستقل`,className:"p-1 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors border border-emerald-300/60 hover:border-emerald-500 cursor-pointer",children:e.jsx(Rt,{size:14})})]})})]},t.id)})})]})}),e.jsxs("div",{className:"mt-6 flex flex-wrap justify-between items-center text-xs font-black text-on-surface/45 no-print gap-4 tabular-nums",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(cs,{size:15}),s("inventory_cards.item_count","عدد التجهيزات في السجل: {{count}} من أصل {{total}}",{count:te.length,total:Q.length})]}),e.jsx("div",{className:"italic text-xs text-gray-500",children:s("inventory_cards.official_notice","هذا السجل ونماذج بطاقات الجرد تعتبر وثائق رسمية لجرد الوسائل التعليمية المعتمدة")})]})]}),e.jsx(Xa,{isOpen:we,onClose:()=>ve(!1),items:T,initialItem:rt&&T.find(t=>t.id===rt)||D,initialScope:v,initialMode:G,initialPaperFormat:V,initialPrintSides:ie,initialColorMode:J,initialIncludeHeader:Te,initialIncludeQr:he,initialIncludeSupervisorStamp:z,initialCopies:nt,initialLineStyle:Ee,initialFinancialTableHeight:We,initialDuplexOrder:it,initialQrPayloadMode:ce,initialIncludePageFooter:bt,initialPrintFontScale:ut,initialPaperMargins:mt,initialShowDualCutLine:Xe,initialCardBorderStyle:Ze,initialVersoRowDensity:Ce,initialDidacticOverrides:ee,schoolInfo:{directorate:S||"مديرية التربية لولاية أم البواقي",schoolName:k||"متوسطة قطاف الطاهر",commune:R||"عين كرشة",academicYear:E||"2026/2027"}}),e.jsx(qr,{children:Se&&e.jsxs("div",{className:"fixed inset-0 z-50 flex items-center justify-center p-4 rtl",dir:"rtl",role:"dialog","aria-modal":"true","aria-labelledby":"quick-add-card-title",children:[e.jsx(Pr.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>U(!1),className:"absolute inset-0 bg-on-surface/35 backdrop-blur-sm"}),e.jsxs(Pr.form,{onSubmit:Tt,initial:{opacity:0,scale:.96,y:12},animate:{opacity:1,scale:1,y:0},exit:{opacity:0,scale:.96,y:12},className:"relative bg-surface w-full max-w-2xl rounded-3xl shadow-2xl border border-outline/15 overflow-hidden",children:[e.jsxs("div",{className:"px-6 py-4 border-b border-outline/10 flex items-center justify-between bg-surface-container-low",children:[e.jsxs("div",{className:"flex items-center gap-2.5",children:[e.jsx("div",{className:"w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center",children:e.jsx(Bs,{size:18})}),e.jsxs("div",{children:[e.jsx("h3",{id:"quick-add-card-title",className:"text-base font-black text-primary",children:"إضافة بطاقة جرد جديدة"}),e.jsx("p",{className:"text-[11px] font-bold text-on-surface/60",children:"يُحفظ التجهيز مباشرة في قاعدة بيانات العتاد وسجل بطاقات الجرد"})]})]}),e.jsx("button",{type:"button",onClick:()=>U(!1),className:"p-2 rounded-xl text-on-surface/60 hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer","aria-label":"إغلاق النافذة",children:e.jsx(bs,{size:18})})]}),e.jsxs("div",{className:"p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs",children:[e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"رقم الجرد العام *"}),e.jsx("input",{type:"text",required:!0,value:x.serialNumber,onChange:t=>c(a=>({...a,serialNumber:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 045"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"تعيين الشيء / التجهيز *"}),e.jsx("input",{type:"text",required:!0,value:x.name,onChange:t=>c(a=>({...a,name:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"مثال: راسم الاهتزاز المهبطي"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الجرد التأسيسي"}),e.jsx("input",{type:"text",value:x.foundationalInventory,onChange:t=>c(a=>({...a,foundationalInventory:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 2024"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"المراجعة العشرية"}),e.jsx("input",{type:"text",value:x.decennialReview,onChange:t=>c(a=>({...a,decennialReview:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 2026/2027"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الكمية"}),e.jsx("input",{type:"number",min:1,value:x.totalQuantity,onChange:t=>c(a=>({...a,totalQuantity:Math.max(1,Number(t.target.value)||1)})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"سعر الوحدة (دج)"}),e.jsx("input",{type:"text",value:x.price,onChange:t=>c(a=>({...a,price:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-mono font-bold",placeholder:"مثال: 18500"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"المصدر / الممون"}),e.jsx("input",{type:"text",value:x.supplier,onChange:t=>c(a=>({...a,supplier:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"الديوان الوطني / مديرية التربية..."})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الموقع / التخصيص"}),e.jsx("input",{type:"text",value:x.location,onChange:t=>c(a=>({...a,location:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold"})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"الحالة الوظيفية"}),e.jsxs("select",{value:x.status,onChange:t=>c(a=>({...a,status:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer",children:[e.jsx("option",{value:"functional",children:"جيدة"}),e.jsx("option",{value:"maintenance",children:"تحتاج صيانة"}),e.jsx("option",{value:"broken",children:"عاطلة"})]})]}),e.jsxs("label",{className:"space-y-1.5 block",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"تصنيف التجهيز"}),e.jsxs("select",{value:x.type,onChange:t=>c(a=>({...a,type:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold cursor-pointer",children:[e.jsx("option",{value:"other",children:"عتاد ووسائل تعليمية"}),e.jsx("option",{value:"tech",children:"جهاز تقني / إلكتروني"})]})]}),e.jsxs("label",{className:"space-y-1.5 block sm:col-span-2",children:[e.jsx("span",{className:"font-black text-on-surface/80",children:"ملاحظات"}),e.jsx("input",{type:"text",value:x.notes,onChange:t=>c(a=>({...a,notes:t.target.value})),className:"w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 focus:border-primary outline-none font-bold",placeholder:"خصائص إضافية أو ملحقات التجهيز"})]})]}),e.jsxs("div",{className:"px-6 py-4 border-t border-outline/10 bg-surface-container-low flex items-center justify-between gap-3",children:[e.jsx("button",{type:"button",onClick:()=>{U(!1),lt(os.EQUIPMENT)},className:"text-xs font-bold text-primary hover:underline cursor-pointer",children:"فتح نموذج العتاد التفصيلي"}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{type:"button",onClick:()=>U(!1),className:"px-4 py-2 rounded-xl bg-surface border border-outline/15 text-xs font-black text-on-surface/75 hover:bg-surface-container cursor-pointer",children:"إلغاء"}),e.jsx("button",{type:"submit",disabled:je,className:"px-5 py-2 rounded-xl bg-primary text-white text-xs font-black shadow-sm hover:bg-primary/90 disabled:opacity-50 cursor-pointer",children:je?"جاري الحفظ...":"حفظ البطاقة"})]})]})]})]})})]})}export{hn as default};
