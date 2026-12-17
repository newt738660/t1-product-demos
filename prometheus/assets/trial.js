'use strict';
const root=document.querySelector('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const dollars=x=>'$'+Number(x).toFixed(2)
const defaults=()=>({email:'demo@example.com',brand:'山野日用',amount:'300',plan:'冬季上新',budget:'140',days:'7 天',unit:'新品试投',format:'信息流',area:'不限',device:'不限',bid:'0.12',title:'轻装出发，带上山野随行杯',url:'https://example.com/cup',photo:'随行杯 · 正面',paid:0,order:0,review:0,opened:false})
let s=defaults(),page='home';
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
const sample=()=>`<div class="preview ${s.format==='横幅'?'banner':''}">
<div class="topline"><b>${val('brand')}</b><span>广告 · ${val('format')}</span></div>
<div class="art"><svg role="img" aria-label="随行杯示意图" viewBox="0 0 232 144" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
<path d="M30 128H202M17 128H22M212 128H217" stroke="#b2bfc0"/>
<g transform="${s.photo.includes('侧')?'translate(232) scale(-1 1)':''}"><path d="M140 8h-33a9 9 0 0 0-9 9v5h46v-9q0-5-4-5Z" fill="white"/>
<rect x="84" y="21" width="65" height="12" rx="4" fill="#dce4e4"/><path d="M87 33h59l-5 87q-.5 8-8 8H100q-7.5 0-8-8Z" fill="white"/>
<path d="M146 44h15a8 8 0 0 1 8 8v22a11 11 0 0 1-11 11h-15m3-32h13v21h-15"/>
<path d="M88 55h56l-2 43H91Z" fill="#e5eceb"/><path d="m101 84 12-18 10 13 5-6 6 11" stroke-width="2.5"/><path d="M92 114h49"/></g></svg></div>
<div class="copy"><b id="previewTitle">${val('title')}</b><small id="previewURL">${val('url')}</small></div></div>`
const flow=n=>'<div class="steps">'+['广告计划','广告单元','广告创意'].map((v,i)=>'<div class="step '+(n===i?'active':'')+'"><i>'+(n>i?'✓':i+1)+'</i>'+v+'</div>').join('<hr>')+'</div>'
const account=()=>val('brand')+' · P001'
const metric=()=>{const cpc=Math.min(.1,Number(s.bid));const clicks=Math.min(120,Math.floor((Math.min(+s.budget,s.paid)+1e-7)/cpc));const cost=+(clicks*cpc).toFixed(2);return s.review===3?{cost,clicks,cpc,views:8000}:{cost:0,clicks:0,cpc:0,views:0}}
const balance=()=>dollars(s.paid-metric().cost)
const target=()=>[s.format,s.area==='不限'?'地域不限':s.area,s.device==='不限'?'设备不限':s.device].map(esc).join(' · ')
function header(){
const desk=s.opened, stage=['plan','unit','ad'].includes(page)
const nav=desk&&!stage?'<nav>'+[['desk','投放'],['report','报表'],['fund','资金']].map(([key,text])=>btn(text,key,page===key?'on':'')).join('')+'</nav>':''
return '<header><div class="top"><div class="brand"><span class="mark"><i></i><i></i><i></i></span>普罗米修斯</div>'+nav+(desk?'<span class="account">'+account()+'</span>':page==='home'?back('体验工作台','demo'):'<small>注册与开户</small>')+'</div></header>'}
function content(){
const m=metric()
switch(page){
case 'home':return `<section class="hero"><div><div class="kicker">自助广告投放</div><h1>自助投放广告，按点击付费</h1><p>选择广告形式和受众，上传素材。审核通过后，系统会匹配可投广告位并参与竞价。</p>${btn('注册并申请开户','apply')}</div>${sample()}</section>
<div class="features">${[['设定预算','选择投放周期和总预算。'],['设置投放条件','选广告形式和受众，设置点击出价。'],['查看效果','查看曝光、点击和实际花费。']].map(([a,b],i)=>'<div><span>0'+(i+1)+'</span><h3>'+a+'</h3><p>'+b+'</p></div>').join('')}</div>`
case 'apply':return lead('注册并申请开户','开通后，用这个邮箱管理广告和资金。')+'<div class="form">'+field('email','登录邮箱','email','maxlength="60"')+field('brand','广告主名称','text','maxlength="20"')+'</div>'+note('这是试用表单，请使用示例资料，无需填写真实信息。')+foot(back('返回首页','home'),btn('提交开户申请','send'))
case 'pending':return lead('申请已提交','审核结果将在这里显示。')+'<div class="box"><div class="row"><h2>'+val('brand')+'</h2><span class="tag">开户审核中</span></div><p>'+val('email')+'</p></div>'+foot(back('返回首页','home'),btn('模拟开户通过','open'))
case 'desk':{
const info=s.order===1?'付款结果待确认':s.order===2?'已支付，入账中':s.paid?'可用余额 '+balance():'首次投放前，请先为广告主账户充值。'
let a=s.review===0&&s.paid?btn('新建投放','plan'):s.review===3?btn('查看报表','report'):!s.paid?btn(s.order?'查看充值进度':'去充值','fund'):''
let rows=!s.review?'<div class="empty"><h2>还没有广告计划</h2><p>'+(s.paid?'从预算和时间开始，创建第一条广告。':'充值到账后，即可体验创建广告。')+'</p></div>':'<div class="table">'+entry([['广告计划',val('plan')],['投放情况',['','创意审核中','可投放','已获曝光'][s.review]],['总预算',dollars(s.budget)],['花费',dollars(m.cost)],['',back('查看详情','detail')]])+'</div>'
let status=s.review===1?'<div class="note"><b>为什么还没有曝光？</b><br>唯一的创意正在审核。通过后才会参与竞价，无需重复提交。</div>':s.review===2?note('<b>审核已通过，为什么曝光还是 0？</b><br>目前没有发现投放限制。符合条件不代表一定获得展示，数据更新后可在报表查看。'):''
return lead('广告投放',info,a)+stats([['累计花费',dollars(m.cost)],['曝光',m.views.toLocaleString('en-US')],['点击',m.clicks],['平均点击成本',m.clicks?dollars(m.cpc):'—']])+'<h2>广告计划</h2>'+rows+status+(s.review===1||s.review===2?'<div class="row" style="margin-top:22px">'+'<small>仅用于演示下一状态</small>'+btn(s.review===1?'模拟审核通过':'模拟投放一天',s.review===1?'approve':'serve')+'</div>':'')}
case 'fund':{
let title=['线上充值','付款结果待确认','已支付，入账中','已入账'][s.order]
let body=[field('amount','充值金额（美元）','number','min="1" max="99999" step=".01"')+note('这笔钱只会计入 '+val('brand')+' 的广告主账户。演示不产生真实付款。'),note('订单已生成。如果已经付款，请勿重复支付。离开本页后可从“资金”查看原订单。'),note('已收到支付确认。记账完成后，可用余额才会更新。无需上传凭证。'),note('已计入本广告主账户，可用于投放。')][s.order]
return lead('资金','当前广告主：'+account())+'<div class="balance"><span>可用余额</span><strong class="amount">'+balance()+'</strong></div><div class="status"><h2>'+title+'</h2></div><div style="margin-top:17px">'+(s.order?entry([['充值单号','PM-001'],['付款金额',dollars(s.amount)],['实际到账',s.paid?dollars(s.paid):'—']]):'')+body+'</div>'+(m.cost?entry([['广告消耗',val('plan')],['已扣金额','−'+dollars(m.cost)]]):'')+foot(back('返回投放','desk'),[btn('模拟支付','pay'),'<small>正在确认付款…</small>','<small>正在自动入账…</small>',s.review?btn('查看报表','report'):btn('新建投放','plan')][s.order])}
case 'plan':return flow(0)+lead('设定投放预算','本次目标：吸引用户访问商品页。')+'<div class="form">'+field('plan','计划名称','text','maxlength="30"')+'<div class="pair">'+select('days','投放周期',['7 天','14 天','30 天'])+field('budget','总预算（美元）','number','min="1" step="0.01" max="99999"')+'</div></div>'+note('创意通过审核后开始投放。整个计划的累计花费不超过总预算，余额用尽时停止投放。')+foot(back('返回投放','desk'),btn('下一步：广告单元','toUnit'))
case 'unit':return flow(1)+lead('设置投放条件',val('plan')+' · '+val('days')+' · 总预算 '+dollars(s.budget))+'<div class="form"><div class="pair">'+field('unit','单元名称','text','maxlength="30"')+select('format','广告形式',['信息流','横幅'])+'</div><div class="pair">'+select('area','地域（选填）',['不限','上海','江苏','上海、江苏'])+select('device','设备（选填）',['不限','Android','iOS'])+'</div>'+field('bid','每次点击出价（美元）','number','min=".01" step=".01" max="99999"')+'</div>'+note('<span id="match">'+target()+'</span><br>系统按投放条件和素材规格匹配广告位。')+foot(back('上一步','plan'),btn('下一步：广告创意','toAd'))
case 'ad':return flow(2)+lead('准备广告内容',val('plan')+' / '+val('unit')+' · '+target()+' · 出价 '+dollars(s.bid)+'/点击')+'<div class="duo"><div class="form">'+select('photo','示例素材',['随行杯 · 正面','随行杯 · 侧面'])+field('title','广告标题','text','maxlength="40"')+field('url','落地页链接','url','maxlength="120"')+'</div>'+sample()+'</div>'+foot(back('上一步','unit'),btn('提交审核','submit'))
case 'detail':return lead(val('plan'),'计划详情 · '+val('days')+' · 总预算 '+dollars(s.budget))+'<div class="duo"><div><h2>广告单元</h2>'+quote('01',val('unit'),target()+'<br>每次点击出价 '+dollars(s.bid))+'<h2 style="margin-top:18px">广告创意</h2>'+quote('01',val('photo'),s.review===1?'审核中，暂不能投放':'已通过审核')+'</div>'+sample()+'</div>'+foot(back('返回投放','desk'),btn('查看报表','report'))
case 'report':return lead('投放报表',s.review===3?'投放第 1 天 · 模拟数据':'本次试投 · 暂无投放数据')+(s.review===3?stats([['花费',dollars(m.cost)],['曝光','8,000'],['点击',m.clicks],['点击率',(100*m.clicks/m.views).toFixed(2)+'%']])+'<h2>计划表现</h2><div class="table">'+entry([['广告计划',val('plan')],['单元',val('unit')],['点击出价',dollars(s.bid)],['平均点击成本',dollars(m.cpc)],['',back('看创意','detail')]])+'</div>'+note('计划总预算 '+dollars(s.budget)+'，已花费 '+dollars(m.cost)+'，剩余预算 '+dollars(s.budget-m.cost)+'。广告主可用余额 '+balance()+'。'):'<div class="empty"><h2>'+['请先创建投放','创意正在审核','等待首次曝光'][s.review]+'</h2><p>有投放数据后，这里会展示花费、曝光和点击。</p></div>')+foot(back('返回投放','desk'),btn('查看资金','fund',''))
}}
function render(){
const width=['desk','home','report'].includes(page)?'wide':['pending','apply'].includes(page)?'narrow':''
root.innerHTML=header()+'<main class="'+width+'">'+content()+'</main><footer><span>试投演示 · 数据为模拟，刷新后重置</span>'+back('重新体验','reset')+'</footer>'
window.scrollTo(0,0)
}
function change(e){
const k=e.target.dataset.k;if(!k)return;s[k]=e.target.value;
const match=document.getElementById('match');if(match)match.innerHTML=target()
if(k==='photo')document.querySelector('.preview').outerHTML=sample()
if(k==='title')document.getElementById('previewTitle').textContent=s.title
if(k==='url')document.getElementById('previewURL').textContent=s.url
const er=document.getElementById('err');if(er)er.textContent=''
}
root.addEventListener('input',change);root.addEventListener('change',change)
function err(k,msg){const node=document.querySelector('[data-k="'+k+'"]');document.getElementById('err').textContent=msg;node.focus();return false}
function valid(){
for(const node of document.querySelectorAll('input')){
 const k=node.dataset.k;if(!node.value.trim())return err(k,'请填写'+node.parentElement.textContent+'。')
 if(k==='email'&&!node.validity.valid)return err(k,'请填写有效的邮箱地址。')
 if(k==='url'&&(!node.validity.valid||!/^https?:\/\//i.test(s.url)))return err(k,'请填写以 http:// 或 https:// 开头的完整链接。')
 if(!node.validity.valid)return err(k,'请填写 '+node.min+' 至 '+node.max+' 之间的金额，最多保留两位小数。')
 if(k==='bid'&&+s.bid>+s.budget)return err(k,'每次点击出价不能超过计划总预算。')
}return true}
root.addEventListener('click',e=>{
 const action=e.target.closest('button')?.dataset.do;if(!action)return
 if(['send','pay','toUnit','toAd','submit'].includes(action)&&!valid())return
 switch(action){
 case 'demo':s=defaults();s.paid=300;s.opened=true;s.order=3;page='desk';break
 case 'reset':s=defaults();page='home';history.replaceState(null,'','./');break
 case 'send':page='pending';break
 case 'open':s.opened=true;page='desk';break
 case 'pay':{
  const original=s;s.order=1;
  setTimeout(()=>{if(s!==original||s.order!==1)return;s.order=2;if(page==='fund'||page==='desk')render()},2000)
  setTimeout(()=>{if(s!==original||s.order!==2)return;s.order=3;s.paid=Number(s.amount);if(page==='fund'||page==='desk')render()},4300)
  break}
 case 'toUnit':page='unit';break
 case 'toAd':page='ad';break
 case 'submit':s.review=1;page='desk';break
 case 'approve':s.review=2;break
 case 'serve':s.review=3;break
 default:page=action
 }
 render()
})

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
window.addEventListener('hashchange',()=>{s=defaults();page='home';openEntry()});
