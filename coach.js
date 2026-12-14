'use strict'
const coach=$('#coach'), draftKey='resume-coach.draft.1'
const kinds=[
 ['工作经历','briefcase-business','全职、兼职或实习','公司或团队','负责什么工作？','例：新用户第一次登录后，常常找不到创建项目的入口','例：访谈新用户，重排首页入口并设计首次使用提示','例：上线后，客服不再需要逐个发送操作说明'],
 ['项目经历','folder-kanban','个人作品或团队项目','项目名称','担任什么角色？','例：设备界面刷新卡顿，影响操作','例：分析刷新耗时，使用 DMA 传输显示数据','例：界面刷新速度从 10 FPS 提升至 30 FPS'],
 ['校园经历','graduation-cap','课程、社团或志愿活动','活动或课程名称','你负责哪一部分？','例：社团报名信息分散，重复登记较多','例：合并报名表，设置重复检查和自动分组','例：整理出一份可直接用于签到的分组名单']
]
const steps=['选择经历','交代背景','个人行动','实际成果','核对成稿']
const fields=['name','target','title','role','date','challenge','action','result','copy']
const fresh=()=>({index:0,type:0,name:doc.basic.name,target:doc.basic.role,title:'',role:'',date:'',challenge:'',action:'',result:'',copy:''})
let g=fresh(),canSave=true
try{
 const saved=JSON.parse(localStorage.getItem(draftKey))
 if(saved&&Number.isInteger(saved.index)&&steps[saved.index]&&Number.isInteger(saved.type)&&kinds[saved.type]&&fields.every(k=>typeof saved[k]==='string'))g=saved
}catch{}
function syncCoach(){
 try{localStorage.setItem(draftKey,JSON.stringify(g))}
 catch{canSave=false}
}
function startGuide(){
 if(!g.index&&!g.title){g.name=doc.basic.name;g.target=doc.basic.role}
 document.body.classList.add('guiding')
 coach.hidden=false;drawGuide()
}
function closeGuide(){
 coach.hidden=true;document.body.classList.remove('guiding')
 selectTab('content')
}
function loadSample(){
 if(!confirm('示例将替换当前简历。可在编辑器中撤销，是否继续？'))return
 change(()=>doc=sample());closeGuide()
}
const lineEnd=s=>s.trim().replace(/[，。；,.!！]+$/,'')
function composed(){
 const problem=lineEnd(g.challenge),action=lineEnd(g.action),result=lineEnd(g.result)
 return [problem&&action?'针对「'+problem+'」这一问题，'+action+'。':(action||problem)?(action||problem)+'。':'',result?result+'。':''].filter(Boolean).join('\n')
}
function textBox(k,label,placeholder='',area=false,required=false){
 return `<label>${label}${required?'<em> *</em>':''}${area?`<textarea name="${k}" maxlength="2400" placeholder="${esc(placeholder)}">${esc(g[k])}</textarea>`:`<input name="${k}" value="${esc(g[k])}" maxlength="120" placeholder="${esc(placeholder)}">`}</label>`
}
function question(){
 const t=kinds[g.type]
 const team=/我们|团队|参与|协助|配合/.test(g.action)
 switch(g.index){
 case 0:return ['先聊聊，你想写哪段经历？','选一件你亲手做过的事。一次课程作业，也可以是很好的开始。',
 '<div class="kind-options">'+kinds.map(([title,i,hint],n)=>`<button type="button" data-kind="${n}" aria-pressed="${g.type===n}"><span>${icon(i)}</span><b>${title}</b><small>${hint}</small><i class="radio"></i></button>`).join('')+'</div><div class="pair">'+textBox('name','姓名','可稍后填写')+textBox('target','求职意向','例如，产品经理')+'</div>']
 case 1:return ['这段经历里，你想解决什么？','写下当时的麻烦或目标。背景只需要一句话。',textBox('title',t[3],'请填写真实名称',false,true)+'<div class="pair">'+textBox('role',t[4],'例如，'+(g.target||['实习生','项目成员','活动策划'][g.type]))+textBox('date','起止时间','2025.03 - 2025.06')+'</div>'+textBox('challenge','遇到的问题或目标',t[5],true)]
 case 2:return ['你亲手做了哪些事情？','在「'+g.title+'」中，哪些部分由你完成？写明你使用的方法、工具或具体决策。',textBox('action','我的行动',t[6],true,true)+'<div id="nudge"></div>']
 case 3:return ['后来，发生了什么变化？',team?'你写到了协作。请区分团队成果和你个人的贡献，避免把整个团队的成绩算给自己。':'回忆一次交付、一次反馈，或者前后的变化。没有可靠的数据也可以跳过。',textBox('result','成果或反馈（选填）',t[7],true)+'<div id="nudge"></div>']
 case 4:return ['这段话，像你做过的事吗？','请核对动词、数字和归属。下面的文字可以直接改，确认后才会加入简历。',textBox('copy','经历描述（每行一条）','用你自己的话描述',true,true)+'<p class="hint">将追加到「'+t[0]+'」。现有经历会保留，姓名和求职意向仅补充空白项。</p>']
 }
}
function updateCard(){
 const t=kinds[g.type]
 const body=g.index===4?g.copy:composed()
 const tip=['没有正式工作经验？选「校园经历」，从一次小组作业、一次活动或一次志愿服务开始。','背景可以很短。把篇幅留给你做出的选择和具体行动。','把“参与项目”换成你负责的动作，比如分析、设计、调试或协调。','没有可信数字时，可以写交付物、使用场景或别人给你的反馈。','只保留自己能在面试中解释清楚的事实。确认后仍可在编辑器里调整。'][g.index]
 $('#live').innerHTML=`<div class="previewName">${esc(doc.basic.name||g.name||'你的姓名')}</div><p>${esc(doc.basic.role||g.target||'求职意向')}</p><h4>${t[0]}</h4>
 ${g.title||g.role||body?'<strong>'+esc(g.title)+'</strong>　'+esc(g.role)+'<small>'+esc(g.date)+'</small><div class="writing">'+esc(body)+'</div>':'<div class="ghost"></div><div class="ghost"></div><div class="ghost"></div>'}`
 $('#advice').textContent=tip
 if($('#nudge'))$('#nudge').textContent=g.index===2?(/我们|团队|参与|协助|配合/.test(g.action)?'你提到了协作。试着补一句，去掉其他人的工作后，你独立负责了什么？':'试试以具体动词开头，描述你采取的方法。'):(/\d/.test(g.result)?'数字有依据吗？检查一下时间范围、单位和对比基准。':'想不起数字也没关系，写下最后交付了什么。')
}
function drawGuide(){
 const [title,subtitle,form]=question()
 const i=g.index
 coach.innerHTML=`<div class="coach-head"><strong class="logo"><img src="mark.svg" alt="">简历教练</strong><div class="space"></div>
 <button data-coach="import">${icon('upload')}导入简历</button><button class="btn" data-coach="editor">自由编辑 ${icon('arrow-up-right')}</button></div>
 <div class="coach-wrap">
 <div class="progress">${steps.map((s,j)=>`<button data-step="${j}" ${j>i?'disabled':''} class="${j<=i?'done':''}" ${i===j?'aria-current="step"':''}><span>${j<i?icon('check'):j+1}</span>${s}</button>`).join('<hr>')}</div>
 <div class="coach-cols">
 <form id="interview">
 <div class="overline">${icon('messages-square')}引导写作　/　0${i+1}</div>
 <h1>${esc(title)}</h1><p>${esc(subtitle)}</p>
 ${form}
 <div role="alert" id="warning"></div>
 <div class="row">${i?'<button type="button" data-step="'+(i-1)+'">'+icon('arrow-left')+'上一步</button>':'<button type="button" data-coach="example">'+icon('file-text')+'查看示例简历</button>'}<div class="space"></div>
 <button class="btn primary" type="submit">${i===4?'确认写入简历':i===3?'整理成稿':'下一步'}${icon('arrow-right')}</button></div>
 </form>
 <div class="side"><div class="row"><b>${icon('eye')} 本段预览</b><div class="space"></div><small>实时更新</small></div><div id="live"></div>
 <div class="advice"><b>${icon('lightbulb')} 教练提示</b><p id="advice"></p></div></div>
 </div><div class="coach-foot">${icon('lock-keyhole')}${canSave?'本地规则引导 · 草稿仅保存在当前浏览器':'当前浏览器无法保存草稿'}<div class="space"></div><button data-coach="clear">清空引导草稿</button></div></div>`
 updateCard();icons();coach.scrollTop=0
}
coach.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {kind,step,coach:cmd}=b.dataset
 if(kind!=null)g.type=+kind
 else if(step!=null)g.index=+step
 else if(cmd==='clear'){if(!confirm('清空引导中的回答？编辑器里的内容会保留。'))return;g=fresh()}
 else if(cmd==='editor')return closeGuide()
 else if(cmd==='import'){closeGuide();return showImport()}
 else if(cmd==='example')return loadSample()
 else return
 syncCoach();drawGuide()
})
coach.addEventListener('input',e=>{
 const {name,value}=e.target
 if(!fields.includes(name))return
 if(['action','challenge','result'].includes(name)&&g.copy)g.copy=''
 g[name]=value;syncCoach();updateCard();$('#warning').textContent=''
})
coach.addEventListener('submit',e=>{
 e.preventDefault()
 const required=({1:'title',2:'action',4:'copy'})[g.index]
 if(required&&!g[required].trim()){
 $('#warning').textContent='请先填写带星号的内容。'
 $('#interview').elements[required].focus();return
 }
 if(g.index<4){
 g.index++
 if(g.index===4&&!g.copy)g.copy=composed()
 syncCoach();drawGuide();return
 }
 const type=['work','project','campus'][g.type]
 let idx
 change(()=>{
 if(!doc.basic.name){doc.basic.name=g.name.trim();if(doc.title==='我的简历'&&doc.basic.name)doc.title=doc.basic.name.slice(0,50)+'的简历'}
 if(!doc.basic.role)doc.basic.role=g.target.trim()
 idx=doc.sections.findIndex(s=>!s.hidden&&s.kind===type)
 if(idx<0){const s=section(type);s.items=[];s.name=kinds[g.type][0];idx=doc.sections.push(s)-1}
 const entries=doc.sections[idx].items
 if(entries.length===1&&Object.values(entries[0]).every(v=>!v))entries.length=0
 entries.push(item(g.title.trim(),g.role.trim(),g.date.trim(),g.copy.trim()))
 })
 g=fresh();syncCoach();closeGuide();jump(idx);toast('已写入简历，可继续补充或撤销')
})
startGuide()
