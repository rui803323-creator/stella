const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
if(typeof document.createElement('dialog').showModal!=='function'){
 all('dialog').forEach(d=>{
  d.classList.add('legacyDialog');
  d.showModal=function(){this.setAttribute('open','');this.querySelector('.close').focus()};
  d.close=function(){this.removeAttribute('open')};
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')all('dialog[open]').forEach(d=>d.close())});
}
const header=$('header'),menu=$('.menu'),home=$('#home'),card=$('#card'),work=$('#work');
function setMenu(open){header.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>setMenu(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
function scrollState(){
 header.classList.toggle('solid',scrollY>40);
 const current=all('main>section').filter(x=>x.getBoundingClientRect().top<innerHeight*.35).pop();
 all('nav a').forEach(a=>{let on=a.hash==='#'+(current&&current.id);a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',scrollState,{passive:true});scrollState();
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit'});
function tick(){$('time').textContent=clock.format(new Date())}tick();setInterval(tick,1000);
if('IntersectionObserver' in window){
const show=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.remove('wait');show.unobserve(entry.target)}}),{rootMargin:'100px'});
all('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('wait');show.observe(el)}})
}
const scenes=[
 ['物流与供应链','同一票货有多家报价，费用口径不同。运输途中，报关、操作和财务都要查到当时的约定。','合并装箱单与需求，按币种、计费单位和附加费比价。跟踪查验、放行和到港节点，对账时标出差异行。','采购拿到同口径比价表，操作跟进异常工单，财务凭变更记录复核差额。缺少原始依据时交给经手人补证。'],
 ['营销与内容','品牌准备发布新品，需要从目标市场、用户反馈和素材里找到值得测试的卖点。','用出海匠整理选品和达人线索，用 Brigo 将产品素材整理成不同脚本和视频版本，关联素材与投放反馈。','编导核实卖点，投手确认预算，运营拿到素材和渠道复盘表。对比产出、返修和获客成本。'],
 ['生产与制造','客户临时加单，计划员要知道哪些物料有缺口、哪些产线有空档，以及会影响哪些订单。','按权限汇总 ERP 订单、WMS 库存和 MES 产能数据，列出备料缺口，比较不同排产方案及交期变化。','计划员审核排程建议。确认后通知采购、车间和销售，保留调整依据。对外交期由负责人承诺。'],
 ['销售与财务','线索分散在网站、企微和邮件里，销售从询盘跟到回款，经常需要反复查记录。','整理客户需求和报价草稿，匹配合同、订单、发票及收款记录。按节点生成待办，提醒跟进逾期事项。','销售确认成交条件，财务复核应收明细和异常记录，关键操作保留审批和处理痕迹。'],
 ['知识与组织','产品政策经常更新，新员工和客服遇到同一个问题，有时会找到不同版本的答案。','按岗位权限检索制度、产品手册和服务记录，回复时带上出处与版本。遇到冲突或没有明确依据时转给负责人。','交付带来源的知识问答、客服回复草稿和员工培训题库。由业务负责人审核新增内容，按真实问题复测。'],
 ['项目与系统集成','客户需求、渠道报备和项目进度分散在不同系统，跨部门交接时很难找到下一位责任人。','连接企微、钉钉、飞书与自有系统，按规则分派工单、跟踪交付和签收，汇总渠道数据与经营周报。','交付待办、里程碑和异常清单。按角色核对访问权限，测试接口中断后的人工接管，再交给内部团队。']
];
all('[data-job]').forEach((b,i)=>b.onclick=()=>{
 const [title,...texts]=scenes[i];$('#worktitle').textContent=title;
 $('.steps').innerHTML=texts.map((p,k)=>'<b>'+['业务起点','AI 处理','交付与复核'][k]+'</b><p>'+p+'</p>').join('');
 $('#work [data-contact]').dataset.contact=title+'咨询';work.showModal();work.scrollTop=0;
});
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}});

function contact(message){work.close();$('.guide').textContent=message;card.showModal();card.scrollTop=0}
all('[data-contact]').forEach(b=>b.onclick=()=>contact(b.dataset.contact?'添加微信时，可以备注「'+b.dataset.contact+'」。':''));
async function copy(value){
 try{await navigator.clipboard.writeText(value);return true}catch(err){
 const field=document.createElement('textarea');field.value=value;field.style='position:fixed;top:0;left:0;opacity:0;pointer-events:none';(document.querySelector('dialog[open]')||document.body).append(field);field.select();
 let ok=false;try{ok=document.execCommand('copy')}catch(err){}field.remove();return ok
 }}
all('[data-copy]').forEach(b=>b.onclick=async()=>{$('.guide').textContent=await copy(b.dataset.copy)?'已复制到剪贴板':'请长按联系方式复制'});
const canvas=$('canvas'),ctx=canvas.getContext('2d'),motion=$('.motion');
let w,h,stopped=matchMedia('(prefers-reduced-motion:reduce)').matches,visible=true,raf=0,last=0,phase=0,px=.52,py=.62,tx=.52,ty=.62,halo;
const stars=Array.from({length:48},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6]);
const dust=Array.from({length:230},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6]);
function resize(){
 const ratio=Math.min(devicePixelRatio,2);w=home.clientWidth;h=home.clientHeight;canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);
 halo=ctx.createLinearGradient(0,0,w,0);['#8c673e','#f1c58c','#a0896b','#ffdfa8','#c5a873','#be9360'].forEach((color,i)=>halo.addColorStop(i/5,color));
 draw(phase)
}
function draw(t){
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 px+=(tx-px)*.055;py+=(ty-py)*.055;const small=w<=720;
 for(const [x,y,r,p] of stars){
 if(y<.61)continue;
 const k=.5+.5*Math.sin(p+t*1.3);
 ctx.fillStyle='#f8d9ad';ctx.globalAlpha=(.19+.69*k)*r;
 const u=x*w+(px-.5)*r*24,v=y*h+(py-.5)*r*16;ctx.beginPath();ctx.arc(u,v,.38+r*.88,0,Math.PI*2);ctx.fill();
 if(r>.95&&y<.8){ctx.globalAlpha*=.68;ctx.fillRect(u-.35,v-4,.7,8);ctx.fillRect(u-3,v-.35,6,.7)}
 }
 const amp=small?20:Math.min(h*.10,100),base=h-(small?82:Math.min(h*.125,136));
 const wave=(x,s)=>base+amp*(.46*Math.sin(6.8*x+.5*Math.sin(t*.36)+s*.85-.25)+.31*Math.sin(x*10.6+s*1.9-t*.35)+s*.38-1.38*x**6+.7*(py-.55)*Math.exp(-((x-px)**2)*20));
 ctx.strokeStyle=halo;ctx.fillStyle=halo;
 for(let i=0;i<48;i++){
 const s=i/47-.55;ctx.globalAlpha=i===20?.8:.04+.1*(1-Math.abs(s*2));ctx.lineWidth=i===20?1.2:.55;
 ctx.beginPath();for(let j=0;j<=160;j++){const x=j/160;ctx.lineTo(w*x,wave(x,s))}ctx.stroke()
 }
 for(const [x,y,r,p] of dust){
 const u=(x+t*.014*(r+.35))%1;const v=wave(u,y-.5)+Math.sin(p+t*.65)*r*r*amp*.25;
 ctx.globalAlpha=(.5+.45*Math.sin(3*t+p))*r;ctx.fillRect(u*w,v,.5+r*1.15,.5+r*1.15)
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
function frame(now){if(stopped||!visible){raf=0;return}if(now-last>30){phase+=Math.min(.06,(now-last)/1000);last=now;draw(phase)}raf=requestAnimationFrame(frame)}
function run(){if(!raf&&!stopped&&visible)raf=requestAnimationFrame(frame)}
function mode(){document.body.classList.toggle('still',stopped);motion.setAttribute('aria-label',stopped?'开启动效':'暂停动效');motion.title=motion.getAttribute('aria-label');run()}
home.addEventListener('pointermove',e=>{tx=e.clientX/w;ty=e.clientY/h},{passive:true});
motion.onclick=()=>{stopped=!stopped;mode()};window.addEventListener('resize',resize);resize();mode();
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()}).observe(home);

const gifts=all('.giftList button'),views=all('.giftViews button'),imageBox=$('#boxPhoto'),zoomGift=$('#largeGift');

const giftNames=gifts.map(b=>b.querySelector('b').textContent);
const descriptions=[$('#giftInfo').textContent,'黄芪、党参、当归、枸杞分罐收纳，配同色手提袋。适合节日走访和商务赠礼。','绛红礼盒配烫金汤盅纹样，汤料独立分装。适合家庭分享、节日探亲或员工福利。'];
const captions=[imageBox.alt,'东方四宝手提袋和四罐礼盒','家常汤礼绛红手提袋和独立分装'];
const styleLabel=$('#styleLabel');
let giftIndex=0;
function previewGift(detail=false){
 const b=gifts[giftIndex];
 const url=detail?views[1].dataset.photo:b.querySelector('img').getAttribute('src');
 imageBox.src=url;
 imageBox.alt=detail?'东方四宝开盒细节，黄芪、党参、当归、枸杞':captions[giftIndex];
 if(!stopped&&imageBox.animate)imageBox.animate([{opacity:.45},{opacity:1}],{duration:340,easing:'ease-out'});
 views.forEach((v,i)=>v.setAttribute('aria-pressed',i===Number(detail)));
}
views.forEach((b,i)=>b.onclick=()=>previewGift(i===1));
gifts.forEach((b,i)=>b.onclick=()=>{
 giftIndex=i;gifts.forEach((v,k)=>v.setAttribute('aria-pressed',i===k));
 $('.giftViews').hidden=i!==1;
 styleLabel.hidden=i===1;styleLabel.textContent=i===0?'木纹翻盖礼盒 · 三罐装':b.querySelector('small').textContent;
 previewGift();$('#giftInfo').textContent=descriptions[i];

});
$('.focusPic').onclick=()=>{const photo=zoomGift.querySelector('img');photo.src=imageBox.src;photo.alt=imageBox.alt;zoomGift.showModal()};

// The four series share the photography, type and controls of the gift section.
(()=>{
 const types=all('.blendTabs button'),groups=all('#blendMenu .flavors');
 const menu=$('#blendMenu'),image=$('#blendPhoto'),viewer=$('#blendView');
 const selected=types.map(()=>0);
 const imageSources=types.map(b=>b.dataset.photo||image.getAttribute('src'));
 let series=0;
 const format=n=>String(n).padStart(2,'0');
 function fade(el){
  if(!stopped&&el.animate)el.animate([{opacity:.42,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:290,easing:'ease-out'});
 }
 function choose(i,position){
  const group=groups[i],type=types[i],buttons=[...group.querySelectorAll('button')];
  const which=(position+buttons.length)%buttons.length,item=buttons[which];
  const newSeries=series!==i;
  selected[i]=which;
  series=i;
  types.forEach((btn,k)=>btn.setAttribute('aria-pressed',i===k));
  groups.forEach((g,k)=>g.hidden=i!==k);
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===item));
  $('#blendNumber').textContent=format(which+1)+' / '+format(buttons.length);
  $('#blendName').textContent=item.textContent;
  $('#blendDesc').textContent=item.dataset.note;
  $('#blendIndexText').textContent='全部'+type.textContent;
  $('#blendMenuTitle').textContent=group.dataset.series;
  if(newSeries){
   image.src=imageSources[i];image.alt='陇山源 · '+group.dataset.series+'系列包装与搭配示意';
   $('.blendVisual').setAttribute('aria-label','放大查看'+type.textContent+'系列包装');
   const specs=$('#blendSpecs');specs.textContent='';
   for(const [key,value] of JSON.parse(group.dataset.spec)){
    const wrap=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=key;dd.textContent=value;wrap.append(dt,dd);specs.append(wrap);
   }
   if($('#askBlend'))$('#askBlend span').textContent='咨询这款'+type.textContent;
   fade(image);
  }
  fade($('.blendCopy'));
 }
 types.forEach((b,i)=>b.onclick=()=>{if(series!==i)choose(i,selected[i])});
 groups.forEach((g,i)=>[...g.querySelectorAll('button')].forEach((b,j)=>{
  b.onclick=()=>{choose(i,j);menu.close()};
 }));
 $('.blendIndex').onclick=()=>{
  menu.showModal();
  const active=groups[series].querySelector('[aria-pressed=true]');
  active.focus({preventScroll:true});menu.scrollTop=0;
  if(active.getBoundingClientRect().bottom>menu.getBoundingClientRect().bottom)active.scrollIntoView({block:'nearest'});
 };
 $('#blendPrev').onclick=()=>choose(series,selected[series]-1);
 $('#blendNext').onclick=()=>choose(series,selected[series]+1);
 $('.blendVisual').onclick=()=>{
  const large=viewer.querySelector('img');
  large.src=image.src;large.alt=image.alt;viewer.showModal();
 };

})();
