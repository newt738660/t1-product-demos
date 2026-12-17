'use strict';
const root=document.querySelector('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const dollars=x=>'$'+Number(x).toFixed(2)
const val=k=>esc(s[k]),btn=(name,act,style='main')=>'<button type="button" class="'+style+'" data-do="'+act+'">'+name+'</button>'
const back=(name,act)=>btn(name,act,'link')
const lead=(title,desc='',a='')=>'<div class="lead"><div><h1>'+title+'</h1>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+a+'</div>'
const foot=(a,b)=>'<div role="alert" id="err"></div><div class="actions">'+a+b+'</div>'
const field=(k,title,type='text',props='')=>'<label class="field">'+title+'<input data-k="'+k+'" value="'+val(k)+'" type="'+type+'" required '+props+'></label>'
const select=(k,title,items)=>'<label class="field">'+title+'<select data-k="'+k+'">'+items.map(v=>'<option '+(s[k]===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
const note=t=>'<div class="note">'+t+'</div>'
const stats=arr=>'<div class="stats">'+arr.map(([k,v])=>'<dl><dt>'+k+'</dt><dd>'+v+'</dd></dl>').join('')+'</div>'
const entry=arr=>'<div class="entry">'+arr.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'
const quote=(n,t,m)=>'<div class="quote"><span>'+n+'</span><div><h3>'+t+'</h3><p>'+m+'</p></div></div>'
const sample=(v={brand:s.brand,format:"信息流",photo:"正面",title:"轻装出发，带上山野随行杯",url:"https://example.com/cup"})=>`<div class="preview ${v.format==='横幅'?'banner':''}">
<div class="topline"><b>${esc(v.brand)}</b><span>广告 · ${esc(v.format)}</span></div>
<div class="art"><svg role="img" aria-label="随行杯示意图" viewBox="0 0 232 144" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
<path d="M30 128H202M17 128H22M212 128H217" stroke="#b2bfc0"/>
<g transform="${v.photo.includes('侧')?'translate(232) scale(-1 1)':''}"><path d="M140 8h-33a9 9 0 0 0-9 9v5h46v-9q0-5-4-5Z" fill="white"/>
<rect x="84" y="21" width="65" height="12" rx="4" fill="#dce4e4"/><path d="M87 33h59l-5 87q-.5 8-8 8H100q-7.5 0-8-8Z" fill="white"/>
<path d="M146 44h15a8 8 0 0 1 8 8v22a11 11 0 0 1-11 11h-15m3-32h13v21h-15"/>
<path d="M88 55h56l-2 43H91Z" fill="#e5eceb"/><path d="m101 84 12-18 10 13 5-6 6 11" stroke-width="2.5"/><path d="M92 114h49"/></g></svg></div>
<div class="copy"><b id="previewTitle">${esc(v.title)}</b><small id="previewURL">${esc(v.url)}</small></div></div>`
const flow=n=>'<div class="steps">'+['广告计划','广告单元','广告创意'].map((v,i)=>'<div class="step '+(n===i?'active':'')+'"><i>'+(n>i?'✓':i+1)+'</i>'+v+'</div>').join('<hr>')+'</div>'
const account=()=>val('brand')+' · P001'
// Transient drafts are independent of the submitted campaign, group and creative records.
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const catalog={feed:['信息流','700×300'],bbanner:['横幅','720×150'],micon:['图标','200×200'],video:['播放器','700×300'],text:['文字','200×200']}
const pricing={CPC:0.05}
const defaults=()=>({email:'demo@example.com',brand:'山野日用',amount:'300',order:0,paid:0,opened:false,campaigns:[],adGroups:[],creatives:[],files:[],seq:0})
let s=defaults(),page='home',draft=null,cid='',gid='',aid=''
const row=(type,id)=>s[type].find(x=>x.id===id)
const cp=()=>row('campaigns',cid),unit=()=>row('adGroups',gid),creative=()=>row('creatives',aid)
const groups=c=>s.adGroups.filter(g=>g.camp===c.id),ads=g=>s.creatives.filter(a=>a.groupId===g.id)
const money=n=>Math.round(Number(n)*100)
const fixed=c=>c.duration==='fixed'
const range=c=>c.start+(c.end?' 至 '+c.end:' 起，长期投放')
const budgetLabel=c=>fixed(c)?'总预算':'每日预算'
const budgetLine=(c,a=c)=>(a===c?budgetLabel(c):fixed(c)?'单元分配预算':'单元每日预算')+' '+dollars(a.budget)+(a.dailyCap?' · 每日上限 '+dollars(a.dailyCap):'')
const target=g=>[catalog[g.format][0],g.geo==='不限'?'地域不限':g.regions.join('、'),g.device==='不限'?'设备不限':g.device].map(esc).join(' · ')
const blankUnit=()=>({name:'',format:'feed',geo:'不限',regionText:'',device:'不限',bid:'',custom:false,limits:{},pace:'even'})
const blankAd=()=>({name:'',assetId:'front',headline:'',description:'',cta:'',landing:''})
const newCampaign=()=>({name:'',auto:true,duration:'fixed',start:today(),end:'',totalBudget:'',dailyBudget:'',dailyCap:''})
const planName=p=>p.auto?(!p.start?'':fixed(p)?(p.end?p.start+' 至 '+p.end+' · 访问推广':''):p.start+' 起 · 长期推广'):p.name.trim()
function planData(p){
 const name=planName(p),fx=fixed(p),end=fx?p.end:''
 return {name,alias:name,mode:'rtb',objective:'traffic',duration:p.duration,start:p.start,end,period:fx?p.start+' 至 '+end:'长期投放',budget:+(fx?p.totalBudget:p.dailyBudget),dailyBudget:fx?0:+p.dailyBudget,totalBudget:fx?+p.totalBudget:0,dailyCap:fx?+p.dailyCap:0}
}
const inherited=c=>({start:c.start,end:c.end,budget:String(c.budget),dailyCap:c.dailyCap?String(c.dailyCap):''})
function limits(){
 let {u,c}=draft
 if(!u.custom)return inherited(c)
 return u.limits[c.duration]??=inherited(c)
}
const regions=u=>u.geo==='不限'?[]:[...new Set(u.regionText.split(/[,，、;\n；]/).map(r=>r.trim()).filter(Boolean))]
function unitData(){
 let {u,c}=draft,l=limits()
 return {name:u.name.trim(),start:l.start,end:l.end,pace:u.pace,budget:+l.budget,dailyCap:+l.dailyCap,bidType:'CPC',bid:+u.bid,geo:u.geo,regions:regions(u),device:u.device,format:u.format,inventory:'全部兼容库存',slots:[]}
}
function issue(c,g){
 if(!g.start||g.start<c.start)return ['start','单元开始日期不能早于计划开始日期。']
 if(fixed(c)&&!g.end)return ['end','请填写单元结束日期。']
 if(g.end&&g.end<g.start)return ['end','单元结束日期不能早于开始日期。']
 if(c.end&&g.end>c.end)return ['end','单元结束日期不能晚于计划结束日期。']
 if(g.budget>c.budget)return ['budget','单元预算不能超过计划的'+budgetLabel(c)+' '+dollars(c.budget)+'。']
 if(g.dailyCap>g.budget||c.dailyCap&&g.dailyCap>c.dailyCap)return ['dailyCap','单元每日上限不能超过单元预算或计划每日上限。']
}
function startDraft(mode){
 draft={mode,p:newCampaign(),u:blankUnit(),a:blankAd(),c:cp(),g:unit()}
 if(mode==='addAd')draft.a.assetId=draft.g.format+'-front'
 if(mode==='editPlan'){
  const c=cp()
  draft.p={...c,auto:false,totalBudget:String(c.totalBudget||''),dailyBudget:String(c.dailyBudget||''),dailyCap:String(c.dailyCap||'')}
 }
 if(mode==='editUnit'){
  const g=unit()
  draft.u={...g,custom:true,regionText:g.regions.join('、'),limits:{[cp().duration]:inherited(g)},bid:String(g.bid)}
 }
 page=['new','editPlan'].includes(mode)?'plan':mode==='addAd'?'ad':'unit'
}
function submit(){
 const {mode,c,g,a}=draft,asset=assetFor(a.assetId,g.format)
 if(!asset||!compatible(asset,g.format))return fail('a.assetId','请为当前广告形式选择兼容的素材。')
 if(mode==='new'){
  Object.assign(c,{id:'C-'+(++s.seq),status:'active',spend:0,imps:0,clicks:0,conv:0,placement:g.inventory,fmt:g.format,model:g.bidType,bid:g.bid,geo:['全球'],inv:['app']})
  s.campaigns.unshift(c)
 }
 if(mode!=='addAd'){
  Object.assign(g,{id:'G-'+(++s.seq),camp:c.id,status:'active'})
  s.adGroups.push(g)
 }
 cid=c.id;gid=g.id;aid='A-'+(++s.seq)
 s.creatives.push({id:aid,name:a.name.trim(),camp:cid,group:g.name,groupId:gid,assetId:asset.id,fmt:g.format,kind:'image',size:asset.dim,headline:a.headline.trim(),description:a.description.trim(),cta:a.cta.trim(),landing:a.landing.trim(),imps:0,clicks:0,ctr:0,spend:0,status:'review',version:1,created:today()})
 draft=null;page='desk'
}
const cost=items=>items.reduce((n,v)=>n+money(v.spend),0)
const remaining=()=>money(s.paid)-cost(s.creatives)
const balance=()=>dollars(remaining()/100)
function metric(){
 const clicks=s.creatives.reduce((n,a)=>n+a.clicks,0),views=s.creatives.reduce((n,a)=>n+a.imps,0)
 return {clicks,views,cost:cost(s.creatives)/100}
}
function available(c,g){
 return Math.min(remaining(),money(c.budget)-money(c.spend),money(c.dailyCap||c.budget)-money(c.spend),
 money(g.budget)-cost(ads(g)),money(g.dailyCap||g.budget)-cost(ads(g)))
}
const price=g=>Math.min(money(g.bid),10)
function delivery(c,g,a){
 const date=today()
 if(c.status==='paused')return '计划已暂停'
 if(g.status==='paused')return '单元已暂停'
 if(a.status==='review')return '创意审核中'
 if(g.end&&g.end<date)return '投放已结束'
 if(date<g.start)return '待开始'
 if(remaining()<price(g))return '余额不足'
 if(available(c,g)<price(g))return '预算受限'
 return a.imps?'已获曝光':'可投放'
}
function simulate(a){
 const c=row('campaigns',a.camp),g=row('adGroups',a.groupId)
 if(delivery(c,g,a)!=='可投放')return
 const clicks=Math.min(120,Math.floor(available(c,g)/price(g)))
 a.imps=8000;a.clicks=clicks;a.ctr=clicks/80;a.spend=price(g)*clicks/100
 c.spend=cost(s.creatives.filter(x=>x.camp===c.id))/100;c.imps+=a.imps;c.clicks+=clicks
}
const compatible=(a,f)=>{const [w,h]=a.dim.split('×').map(Number);return f==='micon'?w===h:f==='bbanner'?w/h>=3:f==='feed'?w/h>1.5&&w/h<3:true}
const choices=f=>['front','side'].map((id,i)=>({id:f+'-'+id,name:'随行杯 · '+(i?'侧面':'正面'),dim:catalog[f][1]})).concat(s.files.filter(a=>compatible(a,f)))
const assetFor=(id,f)=>choices(f).find(a=>a.id===id)
let uploading=false
async function addFile(file){
 if(!file||uploading)return
 const d=draft,fmt=d.g.format
 if(file.size>10*1024*1024||!['image/jpeg','image/png','image/gif'].includes(file.type))return fail('file','请选择 10 MB 以内的 JPG、PNG 或 GIF 图片。')
 const src=URL.createObjectURL(file),img=new Image()
 uploading=true
 try{
  img.src=src;await img.decode()
  if(d!==draft||page!=='ad'||fmt!==draft.g.format){URL.revokeObjectURL(src);return}
  const f={id:'F-'+(++s.seq),src,name:file.name,dim:img.naturalWidth+'×'+img.naturalHeight}
  if(!compatible(f,fmt)){URL.revokeObjectURL(src);return fail('file','这张图片为 '+f.dim+'，不适合当前广告形式。建议用 '+catalog[fmt][1]+' 的素材。')}
  s.files.push(f);d.a.assetId=f.id;render(false)
 }catch(e){URL.revokeObjectURL(src);if(d===draft&&page==='ad')fail('file','无法识别图片，请换一张。')}
 finally{uploading=false}
}

const keyObj=k=>({p:draft?.p,u:draft?.u,a:draft?.a,l:draft&&page==='unit'?limits():null})[k.split('.')[0]]||s
const keyName=k=>k.split('.').pop()
const input=(k,label,type='text',props='')=>`<label class="field">${label}<input type="${type}" data-k="${k}" value="${esc(keyObj(k)[keyName(k)])}" ${props}></label>`
const amount=(k,t,extra='')=>input(k,t,'number','step="0.01" min="0.01" inputmode="decimal" '+extra)
const pick=(k,t,items)=>`<label class="field">${t}<select data-k="${k}">${Object.entries(items).map(([v,label])=>`<option value="${esc(v)}" ${keyObj(k)[keyName(k)]===v?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`
const pair=(a,b)=>'<div class="pair">'+a+b+'</div>'
const startForm=html=>'<div class="form">'+html+'</div>'
const opt=(a,act,label)=>btn(label,act,a?'chosen':'')
const parentInfo=c=>esc(c.name)+(c.name.includes(range(c))?'':' · '+range(c))+' · '+budgetLine(c)
function planView(){
 const {p,mode}=draft,fx=fixed(p),editing=mode==='editPlan'
 return (editing?'':flow(0))+lead(editing?'编辑广告计划':'安排投放时间和预算')+
 startForm(`<div class="choices"><b>投放周期</b><div class="switch">${opt(fx,'fixed','固定周期')}${opt(!fx,'ongoing','长期投放')}</div></div>`+
 pair(input('p.start','开始日期','date',editing?'':'min="'+today()+'"'),fx?input('p.end','结束日期','date','min="'+p.start+'"'):'<div class="hint">不设结束日期，可随时暂停。</div>')+
 (fx?pair(amount('p.totalBudget','总预算（美元）'),amount('p.dailyCap','每日上限（选填）','placeholder="不单独限制"')):amount('p.dailyBudget','每日预算（美元）'))+
 `<div><div class="row"><b>计划名称</b>${back(p.auto?'自定义名称':'自动生成','nameMode')}</div>${p.auto?'<input aria-label="计划名称" id="generated" readonly placeholder="选好日期后自动生成" value="'+esc(planName(p))+'">':'<input aria-label="计划名称" data-k="p.name" value="'+esc(p.name)+'" placeholder="输入计划名称">'}</div>`)+
 note(fx?'开始日和结束日都可投放。所有单元共用计划总预算，设置每日上限可限制当天花费。':'从开始日持续投放，每天按每日预算控制花费，不设总预算。')+
 foot(back(editing?'取消':'返回投放',editing?'detail':'desk'),btn(editing?'保存计划':'下一步：广告单元','toUnit'))
}
function unitView(){
 const {c,u,mode}=draft,fx=fixed(c),editing=mode==='editUnit'
 const settings=u.custom?startForm(pair(input('l.start','单元开始日期','date','min="'+c.start+'"'),input('l.end','单元结束日期'+(fx?'':'（选填）'),'date',fx?'max="'+c.end+'"':''))+
 pair(amount('l.budget',fx?'单元分配预算（美元）':'单元每日预算（美元）'),amount('l.dailyCap','单元每日上限（选填）','placeholder="受计划限制"'))+
 pick('u.pace','投放节奏',{even:'均匀投放',fast:'加速投放'})):''
 return (editing?'':flow(1))+lead(editing?'编辑广告单元':'设置投放条件',parentInfo(c))+
 startForm(`<div class="conf"><div class="row"><span>${u.custom?'单独设置排期与预算':'沿用计划排期、预算 · 均匀投放'}</span>${back(u.custom?'恢复计划设置':'单独设置','toggle')}</div>${settings}</div>`+
 pair(input('u.name','单元名称','text','placeholder="例如：华东新品推广"'),pick('u.format','广告形式',Object.fromEntries(Object.entries(catalog).map(([k,a])=>[k,a[0]]))))+
 pair(pick('u.geo','地域（选填）',{'不限':'不限','指定地区':'指定地区'}),pick('u.device','设备（选填）',{'不限':'不限',Android:'Android',iOS:'iOS',PC:'PC'}))+
 (u.geo==='不限'?'':input('u.regionText','投放地区','text','placeholder="多个地区用顿号隔开，如上海、江苏"'))+
 amount('u.bid','每次点击出价（美元）','placeholder="最低 0.05"'))+
 note('按点击计费（CPC）· 最低出价 $0.05 / 点击。系统按定向条件和素材规格自动匹配广告位。')+
 foot(back(mode==='new'?'上一步':'取消',mode==='new'?'plan':'detail'),btn(editing?'保存单元':'下一步：广告创意','toAd'))
}
function preview(a,f){
 const file=assetFor(a.assetId,f)
 const html=sample({brand:s.brand,format:catalog[f][0],title:a.headline||'广告标题',photo:file?.name||'',url:a.landing||'落地页链接'})
 const box=document.createElement('div');box.innerHTML=html
 if(file?.src){const im=document.createElement('img');im.src=file.src;im.alt=file.name;box.querySelector('.art').replaceChildren(im)}
 if(!file)box.querySelector('.art').textContent='请选择适配的素材'
 let copy=box.querySelector('.copy')
 const desc=document.createElement('p');desc.textContent=a.description;desc.id='desc';copy.querySelector('b').after(desc)
 let cta=document.createElement('strong');cta.textContent=a.cta;cta.id='cta';copy.append(cta)
 return box.innerHTML
}
function adView(){
 const {a,g,c,mode}=draft
 return flow(2)+lead('准备广告内容',esc(c.name)+' / '+esc(g.name)+' · '+target(g)+' · '+dollars(g.bid)+'/点击')+
 '<div class="duo">'+startForm(input('a.name','创意名称','text','placeholder="例如：随行杯主图 A"')+
 `<div>${pick('a.assetId','主素材',{'':'请选择素材',...Object.fromEntries(choices(g.format).map(f=>[f.id,f.name+' · '+f.dim]))})}<label class="upload">上传图片<input type="file" aria-label="上传图片" data-k="file" accept="image/png,image/jpeg,image/gif"></label><small>建议 ${catalog[g.format][1]} · JPG / PNG / GIF，最多 10 MB</small></div>`+
 input('a.headline','广告标题（选填）','text','maxlength="100"')+
 input('a.description','描述（选填）','text','maxlength="200"')+
 input('a.cta','按钮文案（选填）','text','maxlength="20" placeholder="例如：立即了解"')+
 input('a.landing','落地页链接','url','maxlength="500" placeholder="https://"'))+
 '<div id="sample">'+preview(a,g.format)+note(range(g)+'<br>'+budgetLine(c,g)+' · '+(g.pace==='even'?'均匀投放':'加速投放'))+'</div></div>'+
 foot(back(mode==='addAd'?'取消':'上一步',mode==='addAd'?'detail':'unit'),btn('提交审核','submit'))
}
function fail(key,msg){
 const node=root.querySelector('[data-k="'+key+'"]')
 const e=document.getElementById('err');e.textContent=msg
 if(node){node.setAttribute('aria-invalid','true');node.closest('label')?.after(e);node.focus();node.scrollIntoView({block:'center'})}
 else e.scrollIntoView({block:'center'})
 return false
}
function currency(x){return /^\d+(\.\d{1,2})?$/.test(String(x))&&Number.isSafeInteger(money(x))&&money(x)>0}
function checkPlan(){
 const p=draft.p,c=planData(p)
 if(draft.mode==='new'&&p.start&&p.start<today())return fail('p.start','新计划不能早于今天开始。')
 if(!p.start)return fail('p.start','请选择开始日期。')
 if(fixed(c)&&(!c.end||c.end<c.start))return fail('p.end','请填写结束日期，且不能早于开始日期。')
 const k=fixed(c)?'totalBudget':'dailyBudget'
 if(!currency(p[k]))return fail('p.'+k,budgetLabel(c)+'须大于 0，最多两位小数。')
 if(fixed(c)&&p.dailyCap!==''&&(!currency(p.dailyCap)||c.dailyCap>c.budget))return fail('p.dailyCap','每日上限须大于 0 且不超过总预算。')
 if(!c.name)return fail('p.name','请填写计划名称。')
 if(draft.mode==='editPlan'){
  const old=cp()
  if(old.duration!==c.duration&&groups(old).length)return fail('', '已有单元使用原预算类型，切换周期请另建计划。')
  for(const g of groups(old)){
   const problem=issue(c,g)
   if(problem)return fail('',g.name+'：'+problem[1]+'请先调整该单元。')
  }
  if(Math.min(c.budget,c.dailyCap||Infinity)<old.spend)return fail('','预算或上限不能低于已发生的花费。')
  Object.assign(old,c);draft=null;page='detail';return true
 }
 draft.c=c;page='unit';return true
}
function checkUnit(){
 const {u,c,mode}=draft,l=limits(),g=unitData()
 if(!currency(l.budget))return fail('l.budget','单元预算须大于 0，最多两位小数。')
 if(l.dailyCap!==''&&!currency(l.dailyCap))return fail('l.dailyCap','每日上限须大于 0，最多两位小数。')
 const reason=issue(c,g)
 if(reason)return fail('l.'+reason[0],reason[1])
 if(!g.name)return fail('u.name','请输入单元名称。')
 if(g.geo!=='不限'&&!g.regions.length)return fail('u.regionText','请填写投放地区，或选择不限。')
 if(!currency(u.bid)||g.bid<pricing.CPC)return fail('u.bid','点击出价不能低于 0.05 美元，最多两位小数。')
 if(mode==='editUnit'){
  const old=unit()
  if(old.format!==g.format&&ads(old).length)return fail('u.format','已有创意使用原广告形式，请新建单元来测试其他形式。')
  if(money(Math.min(g.budget,g.dailyCap||Infinity))<cost(ads(old)))return fail('','单元预算或每日上限不能低于已有花费。')
  Object.assign(old,g);for(const a of ads(old))a.group=g.name
  draft=null;page='detail';return true
 }
 const a=draft.a
 if(a.assetId==='front')a.assetId=g.format+'-front'
 if(!assetFor(a.assetId,g.format))a.assetId=''
 draft.g=g;page='ad';return true
}
function checkAd(){
 const a=draft.a
 if(!a.name.trim())return fail('a.name','请输入创意名称。')
 if(uploading)return fail('file','请等待素材加载完成。')
 if(!a.assetId)return fail('a.assetId','请选择与广告形式匹配的素材。')
 let u;try{u=new URL(a.landing)}catch{}
 if(!u||!/^https?:\/\//i.test(a.landing)||/\s/.test(a.landing)||a.landing.length>500)return fail('a.landing','请填写有效的 http:// 或 https:// 链接，最多 500 字。')
 submit();return !draft
}

function state(c){
 const values=groups(c).flatMap(g=>ads(g).map(a=>delivery(c,g,a)))
 return ['已获曝光','可投放','创意审核中','待开始','预算受限','余额不足','单元已暂停','计划已暂停','投放已结束'].find(x=>values.includes(x))||'暂无创意'
}
function nextAction(c,g,a){
 const st=delivery(c,g,a)
 if(st==='创意审核中')return btn('模拟审核通过','approve:'+a.id)
 if(st==='可投放')return btn('模拟投放一天','serve:'+a.id)
 if(st==='已获曝光')return back('查看报表','report')
 return ''
}
function desk(){
 const m=metric()
 const info=s.order===1?'付款结果待确认':s.order===2?'已支付，入账中':s.paid?'可用余额 '+balance():'首次投放前，请先为广告主账户充值。'
 const head=lead('广告投放',info,s.paid?btn('新建投放','new'):btn(s.order?'查看充值进度':'去充值','fund'))
 const data=stats([['累计花费',dollars(m.cost)],['曝光',m.views.toLocaleString('en-US')],['点击',m.clicks],['平均点击成本',m.clicks?dollars(m.cost/m.clicks):'—']])
 const rows=s.campaigns.map(c=>entry([['广告计划',esc(c.name)+'<small>'+c.id+(c.name.includes(range(c))?'':' · '+range(c))+'</small>'],['投放情况',state(c)],[budgetLabel(c),dollars(c.budget)],['花费',dollars(c.spend)],['',back('查看详情','detail:'+c.id)]])).join('')
 const a=creative(),g=unit(),c=cp()
 let block=''
 if(a&&g&&c){
 const status=delivery(c,g,a)
 const msg={'计划已暂停':'在计划详情中恢复后，符合条件的单元可继续投放。','单元已暂停':'恢复单元后，符合条件的创意可继续投放。','创意审核中':'审核通过且到达排期后，广告才能参与竞价。','可投放':'暂未获得曝光。符合投放条件不代表一定获得展示。','待开始':'计划或单元尚未开始。单元将于 '+g.start+' 开始投放。','预算受限':'计划或单元的可用预算不足，请检查预算和每日上限。','余额不足':'账户余额不足，请检查资金。','投放已结束':'已超过单元结束日期。','已获曝光':'投放数据已更新。'}
 block=`<div class="row note"><div><b>${esc(a.name)} · ${status}</b><br>${msg[status]}</div>${nextAction(c,g,a)}</div>`
 }
 return head+data+'<h2>广告计划</h2>'+(rows?'<div class="table">'+rows+'</div>'+block:'<div class="empty"><h2>还没有广告计划</h2><p>'+(s.paid?'从投放周期与预算开始。':'充值到账后，即可体验创建广告。')+'</p></div>')
}
function details(){
 const c=cp()
 return lead(esc(c.name),c.id+(c.name.includes(range(c))?'':' · '+range(c))+' · '+budgetLine(c),'<div class="btns">'+back('编辑计划','editPlan')+back(c.status==='paused'?'恢复计划':'暂停计划','pausePlan')+'</div>')+
 '<div class="row"><h2>广告单元（'+groups(c).length+'）</h2>'+btn('新增单元','addUnit','')+'</div>'+
 groups(c).map(g=>`<section class="groupBox">
 <div class="row"><h2>${esc(g.name)} <small>${g.id}</small></h2><div class="btns">${back('编辑单元','editUnit:'+g.id)}${back(g.status==='paused'?'恢复单元':'暂停单元','pauseUnit:'+g.id)}</div></div>
 <p>${range(g)} · ${budgetLine(c,g)} · ${g.pace==='even'?'均匀投放':'加速投放'}</p>
 <p>${target(g)} · CPC ${dollars(g.bid)}</p>
 <div class="table">${ads(g).map(a=>entry([['广告创意',esc(a.name)+'<small>'+a.id+' · '+a.size+'</small>'],['审核',a.status==='review'?'审核中':'已通过'],['投放情况',delivery(c,g,a)],['',back('预览','preview:'+a.id)],['',nextAction(c,g,a)]])).join('')}</div>
 ${back('＋ 新增创意','addAd:'+g.id)}</section>`).join('')+foot(back('返回投放','desk'),back('查看报表','report'))
}
function report(){
 const m=metric()
 return lead('投放报表','今天 · '+today()+' · 模拟数据')+stats([['花费',dollars(m.cost)],['曝光',m.views.toLocaleString('en-US')],['点击',m.clicks],['点击率',m.views?(100*m.clicks/m.views).toFixed(2)+'%':'—']])+
 (s.campaigns.length?'<h2>计划表现</h2><div class="table">'+s.campaigns.map(c=>entry([['广告计划',esc(c.name)+'<small>'+c.id+(c.name.includes(range(c))?'':' · '+range(c))+'</small>'],['花费',dollars(c.spend)],['点击',c.clicks],['平均点击成本',c.clicks?dollars(c.spend/c.clicks):'—'],[fixed(c)?'剩余总预算':'今日剩余预算',dollars(c.budget-c.spend)],['',back('查看详情','detail:'+c.id)]])).join('')+'</div>'+note('可用余额 '+balance()+'。未产生点击时，平均点击成本显示为“—”。'):'<div class="empty">暂无投放数据</div>')+foot(back('返回投放','desk'),btn('查看资金','fund',''))
}
function render(top=true){
 const wide=['desk','home','report','detail','ad','preview'].includes(page)
 root.innerHTML=header()+'<main class="'+(wide?'wide':['pending','apply'].includes(page)?'narrow':'')+'">'+content()+'</main><footer><span>试投演示 · 数据为模拟，刷新后重置</span>'+back('重新体验','reset')+'</footer>'
 if(top)window.scrollTo(0,0)
}
function change(e){
 const node=e.target,k=node.dataset.k
 if(!k||k==='file')return
 const obj=keyObj(k),name=keyName(k)
 if(!obj||obj[name]===node.value)return
 obj[name]=node.value
 const error=document.querySelector('#err');if(error)error.textContent=''
 node.removeAttribute('aria-invalid')
 if(['u.geo','a.assetId'].includes(k)){render(false);return}
 if(k==='p.start'){const end=root.querySelector('[data-k="p.end"]');if(end)end.min=node.value}
 if(k.startsWith('p.')&&draft.p.auto)document.querySelector('#generated').value=planName(draft.p)
 const key={'a.headline':'previewTitle','a.description':'desc','a.landing':'previewURL','a.cta':'cta'}[k]
 if(key)document.getElementById(key).textContent=node.value
}
root.addEventListener('input',change)
root.addEventListener('change',e=>{if(e.target.dataset.k==='file')addFile(e.target.files[0]);else change(e)})
function resetData(){
 for(const f of s.files)URL.revokeObjectURL(f.src)
 cid=gid=aid='';s=defaults();draft=null;page='home'
}
root.addEventListener('click',e=>{
 const op=e.target.closest('button')?.dataset.do;if(!op)return
 const [act,id]=op.split(':')
 switch(act){
 case 'demo':resetData();s.paid=300;s.opened=true;s.order=3;page='desk';break
 case 'reset':resetData();history.replaceState(null,'','./');break
 case 'send':if(!s.email.trim()||!root.querySelector('input[type=email]').validity.valid)return fail('email','请填写有效邮箱。')
 if(!s.brand.trim())return fail('brand','请填写广告主名称。')
 page='pending';break
 case 'open':s.opened=true;page='desk';break
 case 'pay':{
 if(!currency(s.amount)||s.amount<1||+s.amount>99999)return fail('amount','请填写 1 到 99999 之间的金额，最多两位小数。')
 const original=s;s.order=1;
 setTimeout(()=>{if(s!==original||s.order!==1)return;s.order=2;if(page==='fund'||page==='desk')render()},2000)
 setTimeout(()=>{if(s!==original||s.order!==2)return;s.order=3;s.paid=Number(s.amount);if(page==='fund'||page==='desk')render()},4300)
 break}
 case 'new':case 'editPlan':case 'editUnit':case 'addUnit':case 'addAd':if(id)gid=id;startDraft(act);break
 case 'fixed':case 'ongoing':draft.p.duration=act;return render(false)
 case 'nameMode':draft.p.auto=!draft.p.auto;render(false);root.querySelector('[data-k="p.name"]')?.focus();return
 case 'toggle':draft.u.custom=!draft.u.custom;if(!draft.u.custom){draft.u.limits={};draft.u.pace='even'}return render(false)
 case 'toUnit':if(!checkPlan())return;break
 case 'toAd':if(!checkUnit())return;break
 case 'submit':if(!checkAd())return;break
 case 'approve':case 'serve':case 'preview':{
 const a=row('creatives',id);aid=id;cid=a.camp;gid=a.groupId
 if(act==='approve')a.status='approved'
 if(act==='serve')simulate(a)
 if(act==='preview')page='preview'
 break}
 case 'pausePlan':case 'pauseUnit':{const obj=act==='pausePlan'?cp():row('adGroups',id);obj.status=obj.status==='paused'?'active':'paused';break}
 case 'detail':if(id)cid=id;draft=null;page='detail';break
 default:if(act==='desk')draft=null;page=act
 }
 render()
})

function header(){
const desk=s.opened, stage=['plan','unit','ad'].includes(page)
const nav=desk&&!stage?'<nav>'+[['desk','投放'],['report','报表'],['fund','资金']].map(([key,text])=>btn(text,key,page===key?'on':'')).join('')+'</nav>':''
return '<header><div class="top"><div class="brand"><span class="mark"><i></i><i></i><i></i></span>普罗米修斯</div>'+nav+(desk?'<span class="account">'+account()+'</span>':page==='home'?back('体验工作台','demo'):'<small>注册与开户</small>')+'</div></header>'}
function content(){
const m=metric()
switch(page){
case 'home':return `<section class="hero"><div><div class="kicker">自助广告投放</div><h1>自助投放广告，按点击付费</h1><p>选择广告形式和受众，上传素材。审核通过后，系统会匹配可投广告位并参与竞价。</p>${btn('注册并申请开户','apply')}</div>${sample()}</section>
<div class="features">${[['设定预算','按投放周期设置总预算或每日预算。'],['设置投放条件','选广告形式和受众，设置点击出价。'],['查看效果','查看曝光、点击和实际花费。']].map(([a,b],i)=>'<div><span>0'+(i+1)+'</span><h3>'+a+'</h3><p>'+b+'</p></div>').join('')}</div>`
case 'apply':return lead('注册并申请开户','开通后，用这个邮箱管理广告和资金。')+'<div class="form">'+field('email','登录邮箱','email','maxlength="60"')+field('brand','广告主名称','text','maxlength="20"')+'</div>'+note('这是试用表单，请使用示例资料，无需填写真实信息。')+foot(back('返回首页','home'),btn('提交开户申请','send'))
case 'pending':return lead('申请已提交','审核结果将在这里显示。')+'<div class="box"><div class="row"><h2>'+val('brand')+'</h2><span class="tag">开户审核中</span></div><p>'+val('email')+'</p></div>'+foot(back('返回首页','home'),btn('模拟开户通过','open'))
case 'fund':{
let title=['线上充值','付款结果待确认','已支付，入账中','已入账'][s.order]
let body=[field('amount','充值金额（美元）','number','min="1" max="99999" step=".01"')+note('这笔钱只会计入 '+val('brand')+' 的广告主账户。演示不产生真实付款。'),note('订单已生成。如果已经付款，请勿重复支付。离开本页后可从“资金”查看原订单。'),note('已收到支付确认。记账完成后，可用余额才会更新。无需上传凭证。'),note('已计入本广告主账户，可用于投放。')][s.order]
return lead('资金','当前广告主：'+account())+'<div class="balance"><span>可用余额</span><strong class="amount">'+balance()+'</strong></div><div class="status"><h2>'+title+'</h2></div><div style="margin-top:17px">'+(s.order?entry([['充值单号','PM-001'],['付款金额',dollars(s.amount)],['实际到账',s.paid?dollars(s.paid):'—']]):'')+body+'</div>'+(m.cost?entry([['广告消耗','全部计划'],['已扣金额','−'+dollars(m.cost)]]):'')+foot(back('返回投放','desk'),[btn('模拟支付','pay'),'<small>正在确认付款…</small>','<small>正在自动入账…</small>',s.campaigns.length?btn('查看报表','report'):btn('新建投放','new')][s.order])}

case 'plan':return planView()
case 'unit':return unitView()
case 'ad':return adView()
case 'desk':return desk()
case 'detail':return details()
case 'preview':return lead(esc(creative().name),esc(cp().name)+' / '+esc(unit().name))+'<div style="max-width:400px;margin:auto">'+preview(creative(),unit().format)+'</div>'+foot(back('返回计划详情','detail'),'')
case 'report':return report()
}}
// Existing shared links open the matching screen with fictional data only.
function openEntry(){
 const file=location.pathname.split('/').pop();
 const fragment=location.hash.toLowerCase();
 const tab=new URLSearchParams(location.search).get('tab');
 if(fragment==='#register'||fragment==='#apply')page='apply';
 else if(file==='recharge.html'||fragment==='#fund'||tab==='finance'){
  s.opened=true;page='fund';
 }else if(file==='dsp.html'||file==='login.html'||fragment==='#workspace'||tab==='plans'){
  s.opened=true;s.order=3;s.paid=300;page='desk';
 }
 render();
}
openEntry();
window.addEventListener('hashchange',()=>{resetData();openEntry()});
