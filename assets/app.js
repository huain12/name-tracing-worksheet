'use strict';
/* Name Tracing Worksheet Generator — pure client side */
var SMARTLINK='https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17';
function transformCase(name,mode){
  name=(name||'').trim().replace(/\s+/g,' ');
  if(mode==='upper')return name.toUpperCase();
  if(mode==='lower')return name.toLowerCase();
  if(mode==='title')return name.toLowerCase().replace(/(^|\s)\S/g,function(c){return c.toUpperCase();});
  return name;
}
function parseNames(text,mode){
  return (text||'').split(/[\n,]+/).map(function(s){return transformCase(s,mode);}).filter(Boolean).slice(0,12);
}
function buildRows(names,linesPerName,addAlpha,addNumbers,mode){
  var rows=[];
  names.forEach(function(n){for(var i=0;i<linesPerName;i++)rows.push({text:n,kind:'name'});});
  if(addAlpha){rows.push({text:transformCase('ABCDEFGHIJKLM',mode==='lower'?'lower':'upper'),kind:'alpha'});
    rows.push({text:transformCase('NOPQRSTUVWXYZ',mode==='lower'?'lower':'upper'),kind:'alpha'});}
  if(addNumbers){rows.push({text:'1234567890',kind:'number'});}
  return rows;
}
function pageDims(size){return size==='letter'?{w:1275,h:1650,label:'US Letter'}:{w:1240,h:1754,label:'A4'};}
function drawWorksheet(canvas,opts){
  var d=pageDims(opts.pageSize);canvas.width=d.w;canvas.height=d.h;
  var ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,d.w,d.h);
  ctx.fillStyle='#ff6b5e';ctx.fillRect(0,0,d.w,18);
  ctx.fillStyle='#17324f';ctx.textAlign='center';
  ctx.font='700 54px Georgia,serif';
  ctx.fillText(opts.title||'Trace Your Name',d.w/2,105);
  ctx.font='400 28px Verdana,sans-serif';ctx.fillStyle='#5b6b7a';
  ctx.fillText('Name: ______________________    Date: ______________',d.w/2,158);
  var rows=buildRows(opts.names,opts.lines,opts.alpha,opts.numbers,opts.caseMode);
  var top=225,bottom=d.h-90,avail=bottom-top;
  var rowH=Math.min(190,avail/Math.max(rows.length,1));
  var fontPx=Math.round(opts.fontSize*(d.w/900));
  rows.forEach(function(row,i){
    var y=top+rowH*i+rowH*0.72;
    /* ruled lines: top, dashed middle, baseline */
    ctx.strokeStyle='#bcd6e8';ctx.lineWidth=2;ctx.setLineDash([]);
    line(ctx,70,y-fontPx*0.95,d.w-70);line(ctx,70,y,d.w-70);
    ctx.strokeStyle='#f2b8b0';ctx.setLineDash([8,8]);line(ctx,70,y-fontPx*0.48,d.w-70);ctx.setLineDash([]);
    /* shrink to fit */
    var size=fontPx;ctx.font='700 '+size+'px "Comic Sans MS","Segoe Print",Verdana,sans-serif';
    while(ctx.measureText(row.text).width>d.w-190&&size>24){size-=4;ctx.font='700 '+size+'px "Comic Sans MS","Segoe Print",Verdana,sans-serif';}
    ctx.textAlign='left';
    if(opts.style==='solid'){ctx.fillStyle='#c9d4de';ctx.fillText(row.text,95,y-6);}
    else if(opts.style==='outline'){ctx.strokeStyle='#8aa0b4';ctx.lineWidth=2;ctx.strokeText(row.text,95,y-6);}
    else{ctx.strokeStyle='#5b7d99';ctx.lineWidth=3;ctx.setLineDash([1,9]);ctx.lineCap='round';ctx.strokeText(row.text,95,y-6);ctx.setLineDash([]);}
    /* start dot */
    ctx.fillStyle='#ff6b5e';ctx.beginPath();ctx.arc(82,y-6-size*0.35,7,0,7);ctx.fill();
  });
  ctx.textAlign='center';ctx.font='400 24px Verdana,sans-serif';ctx.fillStyle='#8a97a3';
  ctx.fillText('Great job! Keep practicing every day.',d.w/2,d.h-42);
  return rows.length;
}
function line(ctx,x1,y,x2){ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.stroke();}
function currentOpts(){
  var g=function(id){return document.getElementById(id);};
  return{names:parseNames(g('names').value,g('caseMode').value),
    style:g('style').value,caseMode:g('caseMode').value,
    fontSize:+g('fontSize').value,lines:+g('lines').value,
    alpha:g('alpha').checked,numbers:g('numbers').checked,
    pageSize:g('pageSize').value,title:g('sheetTitle').value.trim()||'Trace Your Name'};
}
var pendingDownload=null;
function gateDownload(kind){
  pendingDownload=kind;
  var m=document.getElementById('gateModal');m.hidden=false;
  var step2=document.getElementById('gateStep2');step2.disabled=true;step2.classList.add('disabled');
  document.getElementById('gateStep1').focus();
}
function doDownload(){
  var canvas=document.getElementById('sheet');
  if(pendingDownload==='png'){
    canvas.toBlob(function(b){saveBlob(b,'name-tracing-worksheet.png');},'image/png');
  }else if(pendingDownload==='pdf'){
    var opts=currentOpts(),d=pageDims(opts.pageSize);
    if(window.jspdf&&window.jspdf.jsPDF){
      var pdf=new window.jspdf.jsPDF({orientation:'portrait',unit:'px',format:[d.w,d.h],hotfix:'px_scaling'});
      pdf.addImage(canvas.toDataURL('image/jpeg',0.92),'JPEG',0,0,d.w,d.h);
      pdf.save('name-tracing-worksheet.pdf');
    }else{printSheet();}
  }
  document.getElementById('gateModal').hidden=true;pendingDownload=null;
}
function saveBlob(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},800);}
function printSheet(){
  var img=document.getElementById('sheet').toDataURL('image/png');
  var w=window.open('','_blank');if(!w)return;
  w.document.write('<title>Print Worksheet</title><style>@page{margin:0}body{margin:0}img{width:100%}</style><img src="'+img+'" onload="window.print()">');
  w.document.close();
}
function refresh(){
  var canvas=document.getElementById('sheet');if(!canvas)return;
  var opts=currentOpts();
  if(!opts.names.length)opts.names=['Emma'];
  drawWorksheet(canvas,opts);
  var n=document.getElementById('rowCount');
  if(n)n.textContent=buildRows(opts.names,opts.lines,opts.alpha,opts.numbers,opts.caseMode).length+' practice rows • '+opts.names.length+' name(s)';
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',function(){
  if(!document.getElementById('sheet'))return;
  ['names','style','caseMode','fontSize','lines','alpha','numbers','pageSize','sheetTitle'].forEach(function(id){
    var el=document.getElementById(id);el.addEventListener('input',refresh);el.addEventListener('change',refresh);});
  document.querySelectorAll('[data-preset]').forEach(function(b){b.addEventListener('click',function(){
    document.getElementById('names').value=b.getAttribute('data-preset');refresh();});});
  document.getElementById('printBtn').addEventListener('click',printSheet);
  document.getElementById('pngBtn').addEventListener('click',function(){gateDownload('png');});
  document.getElementById('pdfBtn').addEventListener('click',function(){gateDownload('pdf');});
  document.getElementById('gateStep1').addEventListener('click',function(){
    window.open(SMARTLINK,'_blank','noopener');
    var s=document.getElementById('gateStep2');s.disabled=false;s.classList.remove('disabled');});
  document.getElementById('gateStep2').addEventListener('click',doDownload);
  document.getElementById('gateClose').addEventListener('click',function(){document.getElementById('gateModal').hidden=true;});
  refresh();
});
if(typeof module!=='undefined')module.exports={transformCase:transformCase,parseNames:parseNames,buildRows:buildRows,pageDims:pageDims};
