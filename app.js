'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=name=>'<i data-lucide="'+name+'"></i>'
function icons(){lucide.createIcons()}
const btn=(a,t,i,id='',cls='icon')=>`<button class="${cls}" data-act="${a}" data-id="${id}" title="${esc(t)}">${icon(i)}${cls==='icon'?'':esc(t)}</button>`
const defaults={theme:'clean',accent:'#2b60ce',size:16,leading:1.78,gap:25,pad:49,font:'sans'}
const standard={
 summary:['个人优势','user-round-check'],work:['工作经历','briefcase-business','公司名称','职位名称'],
 project:['项目经历','folder-kanban','项目名称','担任角色'],education:['教育经历','graduation-cap','院校名称','专业 / 学历'],
 campus:['校园经历','school','活动或课程名称','负责内容'],skills:['专业技能','code-xml'],cert:['荣誉证书','award'],custom:['自定义模块','file-text']
}
const labels={name:'姓名',role:'求职意向',phone:'手机号码',email:'电子邮箱',city:'所在城市',exp:'工作年限',web:'个人网站',extra:'其他信息'}
const contacts={phone:'phone',email:'mail',city:'map-pin',exp:'briefcase-business',web:'link',extra:'info'}
const item=(title='',role='',date='',body='')=>({title,role,date,body})
const section=(kind,...items)=>({kind,name:standard[kind][0],items:items.length?items:[item()],hidden:false})
const wording=(kind,body)=>section(kind,item('','','',body))
function blank(){
 return {title:'我的简历',basic:{name:'',role:'',phone:'',email:'',city:'',exp:'',web:'',extra:''},photo:'',style:{...defaults},sections:[]}
}
function sample(){
 const d=blank()
 d.title='林知远的简历'
 Object.assign(d.basic,{name:'林知远',role:'高级产品经理',phone:'138 0000 8888',email:'zy.lin@example.com',city:'上海',exp:'5 年经验'})
 d.photo=samplePhoto
 d.sections=[
 wording('summary','5 年互联网产品经验，专注于 B 端 SaaS 产品和数据平台建设。擅长从用户调研与业务数据中发现增长机会，独立负责过多款产品从 0 到 1 的设计与落地。'),
 section('work',item('字节跳动','高级产品经理','2023.06 - 至今','负责企业协作平台核心模块的产品规划与迭代，服务超过 3,000 家企业客户。\n通过用户访谈与漏斗分析，重构新用户引导流程，将首周激活率从 48% 提升至 72%。\n主导智能助手从 0 到 1 上线，月活跃用户突破 10 万，平均任务处理时长缩短 35%。'),
 item('美团','产品经理','2021.07 - 2023.05','负责商家端经营分析产品，整合订单、流量与营销数据，搭建统一的经营看板。\n设计商家分层运营策略，协同研发与运营团队完成 12 次版本迭代，商家留存率提升 18%。')),
 section('project',item('智能数据分析平台','产品负责人','2024.03 - 2024.12','针对业务人员取数难的问题，设计自然语言查询与可视化报表功能，覆盖 8 个业务部门。\n建立指标管理与权限体系，将常规数据需求的平均交付时间从 2 天缩短至 15 分钟。')),
 section('education',item('浙江大学','信息管理与信息系统 · 本科','2017.09 - 2021.06')),
 wording('skills','产品设计：熟练使用 Figma、Axure、XMind，擅长原型设计与需求文档撰写。\n数据分析：熟练使用 SQL、Excel、Tableau，具备 A/B 测试与用户行为分析经验。')
 ]
 return d
}
const key='resume-coach.editor.1', back=[], ahead=[]
let doc,tab='content',open='basic',extra=false,zoom=0,last='',stamp=0,timer,candidate
try{doc=normalize(JSON.parse(localStorage.getItem(key)))}catch{}
doc??=blank()
const snapshot=()=>JSON.stringify(doc)
function save(){
 $('#filename').textContent=doc.title
 document.title=doc.title+' - 简历教练'
 try{localStorage.setItem(key,snapshot());$('#saved span').textContent='已自动保存'}
 catch{$('#saved span').textContent='未保存，请备份';toast('本地存储不可用，请导出 JSON 备份')}
 $('#undo').disabled=!back.length
 $('#redo').disabled=!ahead.length
}
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',3000)}
function change(fn,path=''){
 if(!path||path!==last||Date.now()-stamp>900){back.push(snapshot());if(back.length>50)back.shift()}
 last=path;stamp=Date.now();ahead.length=0
 fn();save();renderPaper()
 if(!path)renderPanel()
}
function restore(from,to){
 if(!from.length)return
 last='';to.push(snapshot());doc=JSON.parse(from.pop());open='basic';save();renderPanel();renderPaper()
}
function field(path,label,area=false,wide=false){
 const v=path.split('.').reduce((a,k)=>a[k],doc)
 return `<label class="${wide?'wide':''}">${esc(label)}${area?`<textarea data-field="${path}" maxlength="20000">${esc(v)}</textarea>`:`<input data-field="${path}" maxlength="120" value="${esc(v)}">`}</label>`
}
function basicForm(){
 const f=k=>field('basic.'+k,labels[k])
 return `<div class="profile">${f('name')}${f('role')}<button class="photo" data-act="picture" title="设置照片">${doc.photo?'<img src="'+doc.photo+'" alt="简历照片"><span>'+icon('camera')+'</span>':icon('camera')+'添加照片'}</button></div>
 <div class="grid">${['phone','email','city','exp',...(extra||doc.basic.web||doc.basic.extra?['web','extra']:[])].map(f).join('')}</div>
 ${doc.basic.web||doc.basic.extra?'':btn('extra',extra?'收起更多信息':'添加更多信息',extra?'minus':'plus','','link more')}`
}
function movements(id,i,n,del=true){
 return btn('up','上移','arrow-up',id).replace('<button',i?'<button':'<button disabled')+btn('down','下移','arrow-down',id).replace('<button',i<n-1?'<button':'<button disabled')+(del?btn('delete','删除','trash-2',id):'')
}
function editSection(s,i){
 const [,,a,b]=standard[s.kind]
 return field('sections.'+i+'.name','模块标题')+s.items.map((it,j)=>{
 const p='sections.'+i+'.items.'+j+'.',id=i+'-'+j
 return `<div class="entry"><div class="row"><b>第 ${j+1} 条</b><div class="space"></div>${movements(id,j,s.items.length)}</div>
 <div class="grid">${a||it.title||it.role||it.date?field(p+'title',a||'名称')+field(p+'role',b||'补充信息')+field(p+'date','时间',false,true):''}
 ${field(p+'body',a?'详细描述（每行一条）':'正文',true,true)}</div></div>`
 }).join('')+btn('newitem','添加一条','plus',i,'add')
}
function card(i,s){
 const active=open===String(i),basic=i==='basic'
 return `<div class="card" id="card${i}"><div class="cardhead" data-act="open" data-id="${i}">
 <button data-act="open" data-id="${i}" aria-expanded="${active}"><span class="badge">${icon(basic?'user-round':standard[s.kind][1])}</span><b>${basic?'基本信息':esc(s.name||'未命名模块')}</b></button>
 ${basic?'':btn('hide',s.hidden?'显示模块':'隐藏模块',s.hidden?'eye-off':'eye',i)}
 ${btn('open',active?'折叠':'展开',active?'chevron-up':'chevron-down',i)}</div>
 ${active?'<div class="body">'+(basic?basicForm():editSection(s,i))+'</div>':''}</div>`
}
const templates={clean:['简约专业','清晰分区，适合日常求职'],modern:['现代商务','色块页眉，突出个人信息'],classic:['经典雅致','居中标题，简洁横线']}
const tabs={content:['内容','file-pen-line'],template:['模板','layout-grid'],style:['样式','palette'],smart:['智能优化','sparkles'],preview:['预览','eye']}
function head(title,more=''){return '<div class="row panelhead"><h2>'+title+'</h2>'+more+'</div>'}
function renderPanel(){
 $('#nav').innerHTML=Object.entries(tabs).map(([k,[name,i]])=>btn('tab',name,i,k,tab===k?'active':'')).join('')+'<div class="space"></div>'+btn('help','帮助','circle-help','','')
 let html=''
 if(tab==='content'){
 html=head('内容编辑',btn('manage','模块管理','sliders-horizontal','','sub'))+card('basic')+doc.sections.map((s,i)=>card(i,s)).join('')+btn('add','添加模块','plus','','add')+'<div class="row rule">'+btn('rename','重命名','pencil','','sub')+'<div class="space"></div>'+btn('new','新建简历','file-plus-2','','sub')+'</div>'
 if(!doc.sections.length)html+='<button class="btn more" onclick="loadSample()">查看示例简历</button>'
 }else if(tab==='template'){
 html=head('简历模板')+Object.entries(templates).map(([k,[n,t]])=>`<button class="option ${doc.style.theme===k?'chosen':''}" data-act="theme" data-id="${k}"><span class="mini ${k}"></span><div><b>${n}</b><small>${t}</small></div><div class="space"></div>${doc.style.theme===k?icon('check-circle-2'):''}</button>`).join('')
 }else if(tab==='style'){
 const st=doc.style
 html=head('样式设置',btn('default','恢复默认','rotate-ccw','','sub'))+'<h3>主题色</h3><div class="row setting">'+['#2b60ce','#183455','#12756f','#7544be','#a34537','#343434'].map(c=>`<button title="${c}" class="swatch ${st.accent===c?'chosen':''}" data-act="color" data-id="${c}" style="background:${c}"></button>`).join('')+`<input title="自选颜色" type="color" data-field="style.accent" value="${st.accent}"></div>
 <label>正文字体<select data-field="style.font"><option value="sans">现代黑体</option><option value="serif" ${st.font==='serif'?'selected':''}>经典宋体</option></select></label>`+
 Object.entries(ranges).map(([k,[min,max,step,n]])=>`<label class="setting">${n}　<output>${st[k]}</output><input type="range" min="${min}" max="${max}" step="${step}" value="${st[k]}" data-field="style.${k}"></label>`).join('')
 }else if(tab==='smart')html=review()
 $('#panel').innerHTML=html;icons()
}
function review(){
 const tips=[],b=doc.basic
 if(!b.name.trim()||!b.role.trim())tips.push(['basic','补全姓名和求职意向'])
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email))tips.push(['basic','填写有效的邮箱地址'])
 if(b.phone.replace(/\D/g,'').length<7)tips.push(['basic','检查联系电话'])
 if(doc.photo===samplePhoto||b.email.endsWith('@example.com'))tips.push(['basic','替换示例照片和联系方式'])
 if(!doc.sections.some(s=>!s.hidden&&['work','project'].includes(s.kind)))tips.push(['add','添加工作或项目经历'])
 doc.sections.forEach((s,i)=>{
 if(s.hidden)return
 const t=s.items.map(it=>it.body).join('')
 if(!s.items.some(it=>Object.values(it).join('').trim()))tips.push([i,s.name+'还没有内容'])
 else if(['work','project'].includes(s.kind)){
 if(s.items.some(it=>!it.date||!it.title))tips.push([i,'补全'+s.name+'的名称与起止时间'])
 if(s.items.some(it=>!/[0-9一二三四五六七八九十]+\s*(?:[%％万亿个天家人次小时分钟]|倍)/.test(it.body)))tips.push([i,s.name+'中可补充真实的规模、耗时或结果数据'])
 }
 if(s.kind==='summary'&&t.length>160)tips.push([i,'个人优势建议精简至 160 字以内'])
 })
 return head('智能优化')+`<div class="tip"><h3>简历检查 · ${tips.length} 条建议</h3>根据本地规则检查联系方式、内容完整度和成果描述。所有分析都在浏览器中完成。</div>`+tips.map(([id,t])=>`<button data-act="jump" data-id="${id}" class="option">${icon('lightbulb')}<span>${esc(t)}</span><div class="space"></div>${icon('chevron-right')}</button>`).join('')+
 '<h3 class="rule">岗位关键词匹配</h3><label>粘贴岗位要求，或用空格分隔关键词<textarea id="jd" placeholder="例如：用户调研 数据分析 SaaS SQL"></textarea></label>'+btn('match','分析匹配情况','sparkles','','btn primary more')+'<div id="analysis"></div>'
}
function match(){
 const words=$('#jd').value.toLowerCase()
 const seg=Intl.Segmenter?Array.from(new Intl.Segmenter('zh',{granularity:'word'}).segment(words),s=>s.segment):words.split(/[\s,，。；、]+/)
 const keys=[...new Set(seg.filter(s=>s.length>1&&/[a-z\u4e00-\u9fff]/i.test(s)&&!['相关','熟悉','优先','能够','具有','具备','以上','以及','负责','工作','能力','经验','要求','岗位','进行','掌握','良好','熟练'].includes(s)))].slice(0,60)
 const corpus=plainText(doc).toLowerCase()
 const list=flag=>esc(keys.filter(s=>corpus.includes(s)===flag).join('、')||'无')
 $('#analysis').innerHTML='<div class="tip rule">'+(keys.length?'已出现　'+list(true)+'<br>未出现　'+list(false)+'<br>请仅补充与你实际经历相符的内容。':'请先输入岗位要求。')+'</div>'
}
function renderPaper(){
 const root=$('#paper'),st=doc.style,b=doc.basic
 root.innerHTML=''
 root.style.cssText=`--accent:${st.accent};--size:${st.size}px;--leading:${st.leading};--gap:${st.gap}px;--pad:${st.pad}px`
 let page
 function next(){
 const wrap=document.createElement('div');wrap.className='sheet'
 page=document.createElement('article');page.className='page '+st.theme+' '+st.font
 wrap.append(page);root.append(wrap)
 }
 next()
 const contact=Object.entries(contacts).filter(([k])=>b[k]).map(([k,i])=>'<span>'+icon(i)+esc(b[k])+'</span>').join('')
 page.innerHTML=`<div class="hero" data-jump="basic"><div><h1>${esc(b.name)}</h1><h3>${esc(b.role)}</h3><div class="contact">${contact}</div></div>${doc.photo?'<img alt="照片" src="'+doc.photo+'">':''}</div>`
 lucide.createIcons()
 const fits=el=>el.offsetTop+el.offsetHeight<=1122-st.pad
 function put(el,keep=0){
 page.append(el)
 if(!fits(el)&&page.children.length>keep+1){
 const group=[...page.children].slice(-keep-1);next();page.append(...group)
 }
 }
 function node(i,cls,html){
 const el=document.createElement('div');el.dataset.jump=i;el.className=cls;el.innerHTML=html;return el
 }
 doc.sections.forEach((s,i)=>{
 if(s.hidden)return
 let keep=1
 put(node(i,'section',esc(s.name)))
 s.items.forEach(({title,role,date,body},j)=>{
 if(title||role||date){
 put(node(i,'job'+(j?' later':''),(title?'<b>'+esc(title)+'</b>':'')+(role?'<span>'+esc(role)+'</span>':'')+(date?'<time>'+esc(date)+'</time>':'')),keep);keep++
 }
 const bullet=['work','project'].includes(s.kind)
 for(let line of body.split('\n').filter(l=>l.trim())){
 if(bullet)line=line.replace(/^[•·●-]\s*/,'')
 let el=node(i,'line'+(bullet?' bullet':''),esc(line))
 page.append(el)
 if(!fits(el)&&el.offsetHeight>1122-2*st.pad-120){
 let rest=Array.from(line)
 while(!fits(el)){
 let lo=0,hi=rest.length
 while(lo<hi){let mid=Math.ceil((lo+hi)/2);el.textContent=rest.slice(0,mid).join('');if(fits(el))lo=mid;else hi=mid-1}
 if(!lo&&page.children.length>1){el.remove();next();page.append(el);el.textContent=rest.join('');continue}
 if(!lo)break
 el.textContent=rest.splice(0,lo).join('');next()
 el=node(i,'line',esc(rest.join('')));page.append(el)
 }
 }else if(!fits(el)){el.remove();put(el,keep)}
 keep=0
 }
 keep=0
 })
 })
 $('#pages').textContent='A4 · '+root.children.length+' 页'
 rescale()
}
const fitScale=()=>Math.min(1,($('#viewport').clientWidth-(innerWidth<=760?22:innerWidth<=1120?36:64))/794)
function rescale(){
 if(!$('#viewport').clientWidth)return
 const z=zoom||fitScale()
 $('#scale').textContent=Math.round(z*100)+'%'
 $$('.sheet').forEach(w=>{w.style.width=794*z+'px';w.style.height=1122*z+'px';w.firstChild.style.transform='scale('+z+')'})
}
function selectTab(t){
 tab=t;document.body.classList.toggle('preview',t==='preview')
 document.body.classList.remove('full')
 renderPanel();$('#panel').scrollTop=0;renderPaper()
}
function jump(id){
 if(id==='add'){addMenu();return}
 open=String(id);selectTab('content')
 const card=$('#card'+open)
 if(card)$('#panel').scrollTop+=card.getBoundingClientRect().top-$('.panelhead').getBoundingClientRect().bottom
}
function modal(title,content,ok='',label='确定'){
 const d=$('#dialog')
 d.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close','关闭','x')+'</div>'+content+(ok?'<div class="foot"><button class="btn" data-act="close">取消</button><button class="btn primary" data-act="'+ok+'">'+label+'</button></div>':'')
 icons();if(!d.open)d.showModal()
}
function option(a,i,title,n,id=''){
 return `<button class="option" data-act="${a}" data-id="${id}"><span class="badge">${icon(i)}</span><div><b>${title}</b><small>${n}</small></div></button>`
}
function manage(){
 modal('模块管理',doc.sections.map((s,i)=>'<div class="row rule"><b style="overflow-wrap:anywhere">'+esc(s.name)+'</b><div class="space"></div>'+btn('hide',s.hidden?'显示':'隐藏',s.hidden?'eye-off':'eye',i)+movements(i,i,doc.sections.length)+'</div>').join('')+btn('add','添加模块','plus','','add more'))
}
function addMenu(){
 modal('添加模块',Object.entries(standard).map(([k,[n,i]])=>btn('insert',n,i,k,'option')).join(''))
}
function showExport(){
 modal('导出简历',option('pdf','file-text','PDF 文档','打开打印窗口，选择“另存为 PDF”')+option('docx','file-type-2','Word / WPS 文档 · DOCX','可继续编辑，排版会随办公软件调整')+option('json','braces','简历备份 · JSON','保留全部模块、照片和样式，包括隐藏内容')+'<p>PDF 与 DOCX 只导出预览中可见的内容。</p>')
}
function showImport(){
 modal('导入简历','<button class="drop" data-act="pick">'+icon('cloud-upload')+'选择文件或拖放到这里<small>DOCX、DOC、WPS、PDF、TXT、JSON · 10 MB 以内</small></button><p>JSON 可完整恢复本站备份。其他文件按文字识别，导入前可以核对结果。扫描版 PDF 暂不支持。旧版 .doc 和 .wps 仅兼容部分文件，建议先在 Word 或 WPS 中另存为 .docx。</p><div id="importStatus" class="remove"></div>')
}
async function readFile(f){
 if(!f)return
 const status=$('#importStatus')
 if(!status)return
 status.textContent='正在本地读取…'
 try{
 if(f.size>10485760)throw Error('文件超过 10 MB')
 const d=await importFile(f)
 if(!status.isConnected)return
 candidate=d
 modal('核对导入内容','<p>确认后将替换当前简历，可使用撤销恢复。识别结果可能需要手动调整。</p><textarea readonly style="height:42vh">'+esc(plainText(d)||'（空白简历）')+'</textarea>','apply','确认导入')
 }catch(e){status.textContent=e.message?.startsWith('提示')?e.message:'无法读取。请检查格式、文件大小与加密状态，或另存为 DOCX、TXT 后再试。'}
}
function download(blob,ext){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=doc.title.replace(/[\\/:*?"<>|]/g,'_')+'.'+ext
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);$('#dialog').close()
}
function full(){
 document.body.classList.toggle('full')
 const on=document.body.classList.contains('full')
 $('[data-act=full]').innerHTML=icon(on?'minimize-2':'maximize-2');icons();rescale()
}
function act(a,id){
 const d=$('#dialog'),close=()=>d.close(),n=+id
 switch(a){
 case 'undo':return restore(back,ahead)
 case 'redo':return restore(ahead,back)
 case 'tab':return selectTab(id)
 case 'jump':return jump(id)
 case 'open':if(open===id){open='';renderPanel()}else jump(id);break
 case 'extra':extra=!extra;renderPanel();break
 case 'rename':modal('重命名简历','<input id="rename" maxlength="60" value="'+esc(doc.title)+'">','named','保存');$('#rename').select();break
 case 'named':if($('#rename').value.trim()){change(()=>doc.title=$('#rename').value.trim());close()}break
 case 'picture':modal('简历照片',option('upload','camera','更换照片','选择 JPG、PNG 或 WebP 图片，自动居中裁切')+(doc.photo?option('erase','trash-2','移除照片','简历将不再展示照片'):''))
 break
 case 'upload':$('#photo').click();break
 case 'erase':change(()=>doc.photo='');close();break
 case 'manage':manage();break
 case 'hide':change(()=>doc.sections[n].hidden=!doc.sections[n].hidden);if(d.open)manage();break
 case 'delete':modal('确认删除','<p>删除这'+(id.includes('-')?'条记录':'个模块')+'后可以通过撤销恢复。</p>','remove','删除');$('[data-act=remove]').dataset.id=id;break
 case 'remove':case 'up':case 'down':{
 const [i,j]=id.split('-').map(Number),list=j==null?doc.sections:doc.sections[i].items,idx=j??i,offset=a==='up'?-1:1
 change(()=>{const [entry]=list.splice(idx,1);if(a!=='remove')list.splice(idx+offset,0,entry);if(j==null)open='basic'})
 if(j==null)manage();else close()
 break}
 case 'add':addMenu();break
 case 'insert':change(()=>doc.sections.push(section(id)));close();jump(doc.sections.length-1);break
 case 'newitem':change(()=>doc.sections[n].items.push(item()));$('#card'+n+' .entry:last-of-type')?.scrollIntoView({block:'nearest'});break
 case 'theme':change(()=>doc.style.theme=id);break
 case 'color':change(()=>doc.style.accent=id);break
 case 'default':change(()=>doc.style={...defaults});break
 case 'match':match();break
 case 'new':modal('新建简历','<p>当前简历将被空白简历替换。建议先导出 JSON 备份。</p>','blank','新建');break
 case 'blank':candidate=blank();candidate.sections=[section('work'),section('education'),section('skills')]
 case 'apply':open='basic';change(()=>doc=candidate);close();selectTab('content');$('#viewport').scrollTop=0;break
 case 'close':close();break
 case 'import':showImport();break
 case 'pick':$('#file').click();break
 case 'export':showExport();break
 case 'pdf':close();if(innerWidth<=760)selectTab('preview');setTimeout(()=>window.print(),100);break
 case 'docx':download(wordFile(doc),'docx');break
 case 'json':download(new Blob([snapshot()],{type:'application/json'}),'json');break
 case 'full':full();break
 case 'fit':case 'resetZoom':case 'plus':case 'minus':
 zoom=a==='fit'?0:a==='resetZoom'?1:Math.min(1.6,Math.max(.3,Math.round((zoom||fitScale())*10+(a==='plus'?1:-1))/10));rescale();break
 case 'help':modal('使用帮助','<p>点击简历预览中的段落可定位到编辑表单。使用模块管理可调整顺序和可见性。电脑端支持 Ctrl + Z 撤销和 Ctrl + Y 重做。<br><br>自动保存仅保留在本浏览器，清除网站数据或使用隐私模式可能导致丢失。请定期导出 JSON 备份。请在投递前替换全部示例资料。<br><br>PDF 请选 A4 纸张，缩放 100%，关闭页眉和页脚。WPS 文字与 Word 均可使用 DOCX。</p>'+btn('new','新建空白简历','file-plus-2','','btn more'));break
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act],[data-jump]')
 if(el)act(el.dataset.act||'jump',el.dataset.id??el.dataset.jump??'')
})
document.addEventListener('input',e=>{
 const el=e.target,p=el.dataset.field
 if(!p)return
 const k=p.split('.'),prop=k.pop(),obj=k.reduce((a,key)=>a[key],doc)
 change(()=>{obj[prop]=el.type==='range'?+el.value:el.value},p)
 if(el.type==='range')el.previousElementSibling.textContent=el.value
 if(prop==='name'&&k[0]==='sections')el.closest('.card').querySelector('b').textContent=el.value||'未命名模块'
})
document.addEventListener('keydown',e=>{
 if(!$('#coach').hidden)return
 if($('#dialog').open){if(e.key==='Enter'&&e.target.id==='rename')act('named');return}
 if(e.key==='Escape'&&document.body.classList.contains('full'))full()
 if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)&&e.target.id!=='jd'){
 e.preventDefault();act(e.key.toLowerCase()==='y'||e.shiftKey?'redo':'undo')
 }
})
$('#file').onchange=e=>{readFile(e.target.files[0]);e.target.value=''}
$('#dialog').ondragover=e=>e.preventDefault()
$('#dialog').ondrop=e=>{e.preventDefault();readFile(e.dataTransfer.files[0])}
$('#photo').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 $('#dialog').close()
 try{
 if(f.size>10485760)throw Error()
 const img=await createImageBitmap(f),c=document.createElement('canvas'),w=Math.min(img.width,img.height*.75),h=w/.75
 c.width=450;c.height=600
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,450,600);ctx.drawImage(img,(img.width-w)/2,(img.height-h)/2,w,h,0,0,450,600);img.close()
 change(()=>doc.photo=c.toDataURL('image/jpeg',.92))
 }catch{toast('请选择 10 MB 以内的有效图片')}
}
new ResizeObserver(rescale).observe($('#viewport'))
window.addEventListener('beforeprint',renderPaper)
window.addEventListener('afterprint',renderPaper)
window.addEventListener('resize',()=>{if(innerWidth>760&&tab==='preview')selectTab('content');if(innerWidth<=760&&document.body.classList.contains('full'))full()})
save();renderPanel();renderPaper()
