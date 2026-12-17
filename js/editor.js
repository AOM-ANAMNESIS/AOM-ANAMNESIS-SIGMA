import { app } from "../../scripts/app.js";

const html = String.raw`<!doctype html><html lang="en"><meta charset="utf-8">
<style>
*{box-sizing:border-box}html{overflow:hidden;background:#0e1f1c;color:#f0faf6;font:13px system-ui;color-scheme:dark}
body{margin:0;padding:10px;display:flow-root}
header,section,aside{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
section{margin:9px 0 4px}aside{justify-content:space-between;color:#acc9bf}
button,select,input{font:inherit;color:inherit;border:1px solid #39544d;border-radius:6px;background:#1c322e;padding:5px 7px;min-width:0}
button,select{cursor:pointer}button:hover,select:hover{border-color:#69eabb}
button:disabled{opacity:.33;cursor:default}button.on{background:#78e1b6;color:#0a3025;font-weight:700}
input[type=number]{font:14px monospace;text-align:center;padding:5px 0;appearance:textfield;-moz-appearance:textfield}
input::-webkit-inner-spin-button{appearance:none}
input:disabled{color:#f9c583;opacity:1}
#steps{width:46px}#preset{min-width:96px}#msg{color:#ffc282;line-height:1.5}
svg{display:block;background:#142c27;width:100%;height:112px;border-radius:7px;margin:7px 0}
label{display:grid;grid-template-columns:42px minmax(48px,1fr) 72px 31px 30px 30px;align-items:center;gap:5px;margin:5px 0 0}
label span{color:#a5c7bc;font:13px monospace}
label button{height:29px;line-height:1;font-size:16px;padding:2px}
label button.lock{font-size:13px}
input[type=range]{width:100%;margin:0;padding:0;accent-color:#60d9ac}
small{font-size:12px;color:#aecac0}
#live{color:#69eabb}#cmp{color:#ffbf76}
</style>
<header><b>Preset</b><select id="preset" aria-label="Preset"><option value="" disabled>Custom</option><option value="A">A · 10 steps</option><option value="B">B · 10 steps</option><option value="C">C · 12 steps</option><option value="D">D · 15 OVI1</option></select>
<b>Steps</b><button id="less">−</button><input id="steps" type="number" min="4" max="50"><button id="more">+</button><button id="reset">Reset OVI1</button><button id="undo">Undo</button></header>
<section><span id="live">● Custom</span><span id="cmp">┄ Compare</span><select id="compare" aria-label="Comparison curve"><option>D</option><option>C</option><option>B</option><option>A</option><option>All</option></select><small id="total"></small></section>
<svg viewBox="0 0 500 116" preserveAspectRatio="none"><path stroke="#355248" d="M8 31H492M8 58H492M8 85H492M129 5V111M250 5V111M371 5V111"/><g id="lines"></g></svg>
<aside><small>+ Insert below · − Delete · 🔒 Lock</small><small id="info"></small></aside>
<div id="msg"></div><div id="rows"></div>
<aside style="margin-top:10px"><b>Node by AOM Anamnesis</b><small>A–D schedules · OVI1 Studio</small></aside>
<script>
// Integer ticks keep the interval and lock checks exact to four decimals.
const $=id=>document.getElementById(id)
const presets={
 A:[10000,9600,8800,7800,7000,6200,5400,4600,3200,1400,0],
 B:[10000,9850,9650,9350,8900,8200,7200,5800,3800,1800,0],
 C:[10000,9890,9750,9550,9280,8920,8450,7850,7150,6300,5200,3400,0],
 D:[10000,9890,9750,9550,9280,8920,8450,7850,7150,6750,6300,5750,5200,4300,3400,0]}
const fmt=x=>(x/10000).toFixed(4)
let a=[],source=[],locks=new Set(),historyStack=[],ready=false
const locked=v=>v===0||v===10000||locks.has(v)
const valid=v=>v.length>=5&&v.length<=51&&v[0]===10000&&v.at(-1)===0&&v.every((x,i)=>Number.isInteger(x)&&(!i||x<v[i-1]))
function save(){historyStack.push([a.slice(),source.slice(),[...locks]]);if(historyStack.length>70)historyStack.shift()}
function plot(v){return v.map((x,i)=>(8+484*i/(v.length-1))+','+(111-106*x/10000)).join(' ')}
function graph(){
 const key=$('compare').value,all=key==='All',colors={A:'#f38187',B:'#c29afa',C:'#64aff9',D:'#ffbf76'}
 let lines='',legend=''
 for(const k of Object.keys(presets))if(all||key===k){
 const color=all?colors[k]:colors.D
 lines+='<polyline stroke="'+color+'" fill="none" stroke-width="2.3" stroke-dasharray="5 4" points="'+plot(presets[k])+'"/>'
 if(all)legend+='<span style="color:'+color+'">'+k+' </span>'
 }
 $('cmp').innerHTML=legend||'┄ Compare'
 $('lines').innerHTML=lines+'<polyline stroke="#62dfb2" stroke-width="2" fill="none" points="'+plot(a)+'"/>'+a.map((x,i)=>'<circle cx="'+(8+484*i/(a.length-1))+'" cy="'+(111-106*x/10000)+'" r="2.6" fill="'+(locks.has(x)?'#ffc46c':'#62dfb2')+'"/>').join('')
}
function update(){
 $('preset').value=Object.keys(presets).find(k=>String(a)===String(presets[k]))||''
 $('undo').disabled=!historyStack.length
 $('steps').value=a.length-1
 $('more').disabled=a.length>=51
 $('less').disabled=a.length<=Math.max(5,locks.size+2)
 $('total').textContent=a.length+' values • Locked '+locks.size
 $('info').textContent=({A:'Stage A',B:'Stage B',C:'Stage C',D:'Stage D • OVI1'})[$('preset').value]||'Edited'
 graph()
 if(ready)window.sync?.(a.map(fmt).join(', '),[...locks],$('compare').value)
}
function render(){
 $('msg').textContent=''
 $('rows').replaceChildren()
 a.forEach((v,i)=>{
 const row=document.createElement('label'),end=!i||i===a.length-1
 row.innerHTML='<span></span><input type="range" min="0" max="10000" step="1"><input type="number" step="0.0001" min="0" max="1"><button class="lock" title="Keep this value when changing Steps"></button><button title="Insert after this point">+</button><button title="Delete point">−</button>'
 const [name,r,t,b,add,del]=row.children
 name.textContent=!i?'Start':end?'End':String(i).padStart(2,'0')
 r.value=v;t.value=fmt(v);r.disabled=t.disabled=locked(v)
 b.disabled=end;b.textContent=locked(v)?'🔒':'🔓';b.classList.toggle('on',locks.has(v))
 b.onclick=()=>{save();locks.has(v)?locks.delete(v):locks.add(v);source=a.slice();render()}
 add.disabled=i===a.length-1||a.length===51||v-a[i+1]<2
 del.disabled=locked(v)||a.length<=5
 add.onclick=()=>{save();a.splice(i+1,0,Math.round((a[i]+a[i+1])/2));source=a.slice();render()}
 del.onclick=()=>{save();a.splice(i,1);source=a.slice();render()}
 function change(x){
 let lo=a[i+1]+1,hi=a[i-1]-1
 if(!Number.isInteger(x)||x<lo||x>hi){$('msg').textContent='Allowed range '+fmt(lo)+' – '+fmt(hi);x=a[i]}
 else $('msg').textContent=''
 a[i]=x;source=a.slice();r.value=x;t.value=fmt(x);update()
 }
 let editing=false
 r.oninput=()=>{if(!editing)save();editing=true;change(Math.max(a[i+1]+1,Math.min(a[i-1]-1,+r.value)))}
 r.onchange=()=>{editing=false;render()}
 t.onchange=()=>{save();change(Math.round(t.valueAsNumber*10000));if(!$('msg').textContent)render()}
 t.onkeydown=e=>{if(e.key==='Enter')t.blur()}
 $('rows').append(row)
 });update()
}
// Split at locked values, then assign steps in proportion to each original span.
function resize(n){
 $('steps').value=a.length-1
 if(n===a.length-1)return
 if(!Number.isInteger(n)||n<Math.max(4,locks.size+1)||n>50){$('msg').textContent='Choose '+Math.max(4,locks.size+1)+'–50 Steps or unlock a point first';return}
 const keys=source.map((v,i)=>locked(v)?i:-1).filter(i=>i>=0)
 const seg=keys.slice(1).map((j,i)=>({l:keys[i],r:j,count:1}))
 for(let t=seg.length;t<n;t++){
 let best=null,score=-Infinity
 for(const s of seg){
 const diff=(s.r-s.l)*n/(source.length-1)-s.count
 if(s.count<source[s.l]-source[s.r]&&diff>score){best=s;score=diff}
 }
 best.count++
 }
 let out=[10000]
 for(const {l,r,count} of seg){
 for(let j=1;j<count;j++){
 let p=l+(r-l)*j/count,k=Math.floor(p),v=Math.round(source[k]+(source[k+1]-source[k])*(p-k))
 out.push(Math.max(source[r]+count-j,Math.min(out.at(-1)-1,v)))
 }
 out.push(source[r])
 }
 if(!valid(out))return
 save();a=out;$('msg').textContent='';render()
}
function preset(k){save();a=presets[k].slice();source=a.slice();locks.clear();$('msg').textContent='';render()}
$('preset').onchange=e=>preset(e.target.value)
$('reset').onclick=()=>preset('D')
$('undo').onclick=()=>{let h=historyStack.pop();if(h){a=h[0];source=h[1];locks=new Set(h[2]);$('msg').textContent='';render()}}
$('compare').onchange=update
$('steps').onchange=e=>resize(e.target.valueAsNumber)
$('steps').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
$('less').onclick=()=>resize(a.length-2)
$('more').onclick=()=>resize(a.length)
window.attachEditor=(text,pins,compare)=>{
 ready=false
 const v=text.split(',').map(s=>/^(?:0(?:\.[0-9]{1,4})?|1(?:\.0{1,4})?)$/.test(s.trim())?Math.round(Number(s)*10000):NaN)
 if(!valid(v)){$('msg').textContent='Invalid schedule. Enter 5–51 decreasing decimals from 1 to 0 or press Reset OVI1.';a=presets.D.slice();source=a.slice();locks.clear();$('rows').replaceChildren();$('lines').replaceChildren();$('preset').value='';$('total').textContent='';$('info').textContent='';ready=true;return}
 $('msg').textContent='';a=v;source=a.slice()
 locks=new Set((pins||[]).filter(x=>x&&x!==10000&&a.includes(x)))
 $('compare').value=['A','B','C','D','All'].includes(compare)?compare:'D'
 render();ready=true
}
</script></html>
`;

function mount(node) {
    if (node.comfyClass !== "AOMAnamnesisSigma" || node.aomFrame) return;
    const widget = node.widgets?.find(w => w.name === "sigmas");
    if (!widget) return;

    const frame = document.createElement("iframe");
    node.aomFrame = frame;
    frame.title = "AOM ANAMNESIS SIGMA";
    frame.style.cssText = "width:100%;height:100%;border:none;border-radius:8px";
    let height = 820;
    let observer;
    let pending = 0;

    function resize() {
        if (pending) return;
        pending = requestAnimationFrame(() => {
            pending = 0;
            const body = frame.contentDocument?.body;
            if (!body || !frame.clientWidth || node.flags?.collapsed) return;
            const measured = Math.ceil(body.offsetHeight) + 22;
            if (measured < 120) return;
            height = measured;
            const width = Math.max(390, node.size[0]);
            if (Math.abs(node.size[1] - (height + 95)) > 1 || width !== node.size[0]) {
                node.setSize([width, height + 95]);
                node.setDirtyCanvas(true, true);
            }
        });
    }

    function readWidget() {
        frame.contentWindow?.attachEditor?.(
            String(widget.value), node.properties.h3Pins, node.properties.h3Compare
        );
    }

    frame.onload = () => {
        const win = frame.contentWindow;
        win.sync = (text, pins, compare) => {
            node.properties.h3Pins = pins;
            node.properties.h3Compare = compare;
            if (widget.value !== text) widget.value = text;
            node.graph?.change();
            node.setDirtyCanvas(true, true);
        };
        readWidget();
        observer?.disconnect();
        observer = new ResizeObserver(resize);
        observer.observe(win.document.body);
        observer.observe(frame);
        resize();
    };
    const callback = widget.callback;
    widget.callback = function (...args) {
        const result = callback?.apply(this, args);
        readWidget();
        return result;
    };
    const configure = node.onConfigure;
    node.onConfigure = function (...args) {
        const result = configure?.apply(this, args);
        readWidget();
        return result;
    };
    const removed = node.onRemoved;
    node.onRemoved = function (...args) {
        observer?.disconnect();
        cancelAnimationFrame(pending);
        return removed?.apply(this, args);
    };

    frame.srcdoc = html;
    const editor = node.addDOMWidget("AOMCurve", "AOMCurve", frame, {
        serialize: false, hideOnZoom: false,
        getMinHeight: () => height, getHeight: () => height,
    });
    editor.computeSize = width => [width, height];
    node.setSize([Math.max(540, node.size[0]), height + 95]);
}

app.registerExtension({
    name: "AOM.AnamnesisSigma",
    nodeCreated: mount,
    loadedGraphNode: mount,
});
