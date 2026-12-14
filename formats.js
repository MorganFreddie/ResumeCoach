'use strict'
const ranges={size:[12,19,.5,'正文字号'],leading:[1.3,2.1,.02,'行距'],gap:[8,40,1,'模块间距'],pad:[28,72,1,'页边距']}
function normalize(d){
 if(!d?.basic||!Array.isArray(d.sections)||d.sections.length>80)throw Error()
 const s=blank(),clean=(v,max=120)=>typeof v==='string'?v.slice(0,max):''
 s.title=clean(d.title,60)||'我的简历'
 for(const k in labels)s.basic[k]=clean(d.basic[k])
 if(typeof d.photo==='string'&&/^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(d.photo)&&d.photo.length<1500000)s.photo=d.photo
 s.sections=d.sections.map(v=>{
 const part=section(Object.hasOwn(standard,v.kind)?v.kind:'custom')
 part.name=clean(v.name);part.hidden=!!v.hidden
 part.items=v.items.slice(0,100).map(i=>item(clean(i.title),clean(i.role),clean(i.date),clean(i.body,20000)))
 return part
 })
 const st=d.style||{}
 for(const [k,[min,max]] of Object.entries(ranges))if(Number.isFinite(st[k]))s.style[k]=Math.max(min,Math.min(max,st[k]))
 if(typeof st.accent==='string'&&/^#[a-f0-9]{6}$/i.test(st.accent))s.style.accent=st.accent
 if(['modern','classic'].includes(st.theme))s.style.theme=st.theme
 if(st.font==='serif')s.style.font='serif'
 return s
}
function plainText(d){
 return [d.basic.name,d.basic.role,Object.keys(contacts).map(k=>d.basic[k]).filter(Boolean).join('  '),...d.sections.filter(s=>!s.hidden).flatMap(s=>[s.name,...s.items.flatMap(i=>[[i.title,i.role,i.date].filter(Boolean).join('  '),i.body])])].filter(Boolean).join('\n')
}
// A real Open XML package with editable paragraphs and an embedded JPEG.
function wordFile(d){
 const {strToU8,zipSync}=fflate
 const st=d.style,b=d.basic,accent=st.accent.slice(1),size=Math.round(st.size*1.5)
 const font=st.font==='serif'?'宋体':'微软雅黑',pad=st.pad*15,width=11906-pad*2
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 const pkg='http://schemas.openxmlformats.org/package/2006/'
 const run=(v,sz=size,color='283446',bold=false)=>`<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="${font}"/>${bold?'<w:b/>':''}<w:color w:val="${color}"/><w:sz w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${esc(v).replace(/[\u0000-\u0008\u000b-\u001f]/g,'')}</w:t></w:r>`
 const p=(runs,before=0,after=0,props='',line=Math.round(st.size*15*st.leading))=>`<w:p><w:pPr>${props}<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="exact"/></w:pPr>${runs}</w:p>`
 const hero=p(run(b.name,50,'142037',true),0,50,'',710)+p(run(b.role,size+4,accent,true),0,90,'',460)+p(run(Object.keys(contacts).map(k=>b[k]).filter(Boolean).join('  |  '),size-3))
 const drawing=`<w:p><w:r><w:drawing><wp:inline><wp:extent cx="857250" cy="1143000"/><wp:docPr id="1" name="Photo"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="photo.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="857250" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
 const cell=(w,body)=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr>${body}</w:tc>`
 let body=d.photo?`<w:tbl><w:tblPr><w:tblW w:w="${width}" w:type="dxa"/></w:tblPr><w:tblGrid><w:gridCol w:w="${width-1480}"/><w:gridCol w:w="1480"/></w:tblGrid><w:tr>${cell(width-1480,hero)}${cell(1480,drawing)}</w:tr></w:tbl>`:hero
 for(const s of d.sections.filter(s=>!s.hidden)){
 body+=p(run(s.name,size+5,accent,true),st.gap*13,100,`<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="5" w:space="3" w:color="${accent}"/></w:pBdr>`,460)
 s.items.forEach((it,j)=>{
 if(it.title||it.role||it.date)body+=p(run(it.title,size+1,'152438',true)+run(it.role?(it.title?'  |  ':'')+it.role:'')+(it.date?'<w:r><w:tab/></w:r>'+run(it.date,size-2):''),j?130:0,30,`<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="${width-30}"/></w:tabs>`)
 for(const line of it.body.split('\n').filter(l=>l.trim()))body+=p(run((['work','project'].includes(s.kind)?'•  ':'')+line))
 })
 }
 body+=`<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${pad}" w:right="${pad}" w:bottom="${pad}" w:left="${pad}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`
 const relationships=(type,target)=>strToU8(xml+`<Relationships xmlns="${pkg}relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${target}"/></Relationships>`)
 const files={
 '[Content_Types].xml':strToU8(xml+`<Types xmlns="${pkg}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`),
 '_rels/.rels':relationships('officeDocument','word/document.xml'),
 'word/document.xml':strToU8(xml+`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="${rel}" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body}</w:body></w:document>`)
 }
 if(d.photo){
 files['word/_rels/document.xml.rels']=relationships('image','media/photo.jpg')
 files['word/media/photo.jpg']=Uint8Array.from(atob(d.photo.split(',')[1]),c=>c.charCodeAt(0))
 }
 return new Blob([zipSync(files)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}
function readWord(bytes){
 const files=fflate.unzipSync(bytes,{filter:f=>f.name==='word/document.xml'&&f.originalSize<8000000})
 const xml=fflate.strFromU8(files['word/document.xml'])
 if(/<!DOCTYPE/i.test(xml))throw Error()
 const tree=new DOMParser().parseFromString(xml,'application/xml')
 return [...tree.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','*')].map(e=>e.localName==='t'?e.textContent:e.localName==='tab'?'  ':e.localName==='br'?'\n':'').join('')).join('\n')
}
// Word 97+ piece table. Only unencrypted WordDocument streams are accepted.
function readLegacy(bytes){
 const c=CFB.read(bytes,{type:'array'})
 const stream=n=>new Uint8Array(CFB.find(c,n).content)
 const view=a=>new DataView(a.buffer,a.byteOffset,a.length)
 const w=stream('WordDocument'),v=view(w),flags=v.getUint16(10,true)
 if(flags&256||v.getUint16(0,true)!==0xa5ec)throw Error()
 const t=stream((flags&512?'1':'0')+'Table'),tv=view(t)
 let pos=v.getUint32(418,true)
 while(t[pos]===1)pos+=3+tv.getUint16(pos+1,true)
 if(t[pos]!==2)throw Error()
 const count=(tv.getUint32(pos+1,true)-4)/12
 if(!Number.isInteger(count)||count>50000)throw Error()
 pos+=5
 let text='',limit=v.getUint32(76,true)
 for(let i=0;i<count;i++){
 const start=tv.getUint32(pos+i*4,true),len=Math.min(limit,tv.getUint32(pos+i*4+4,true))-start
 if(len<=0)continue
 const loc=tv.getUint32(pos+4*(count+1)+i*8+2,true),compressed=!!(loc&0x40000000),offset=(loc&0x3fffffff)/(compressed?2:1)
 text+=new TextDecoder(compressed?'windows-1252':'utf-16le').decode(w.subarray(offset,offset+len*(compressed?1:2)))
 if(text.length>100000)throw Error()
 }
 return text.replace(/[\r\x07\x0b]/g,'\n').replace(/[\x00-\x08\x0c-\x1f]/g,'')
}
const script=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})
async function readPDF(bytes){
 if(!window.pdfjsLib)await script('vendor/pdf.min.js')
 if(location.protocol==='file:'&&!window.pdfjsWorker)await script('vendor/pdf.worker.min.js')
 pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js'
 const pdf=await pdfjsLib.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false}).promise
 try{
 if(pdf.numPages>30)throw Error('提示：请导入 30 页以内的 PDF。')
 let text=''
 for(let i=1;i<=pdf.numPages;i++){
 const page=await pdf.getPage(i)
 const {items}=await page.getTextContent()
 const rows=[]
 for(const t of items.filter(t=>t.str.trim()).sort((a,b)=>b.transform[5]-a.transform[5])){
 const y=t.transform[5]
 if(!rows.length||rows.at(-1).y-y>4)rows.push({y,parts:[]})
 rows.at(-1).parts.push(t)
 }
 for(const row of rows){
 text+='\n'
 let x=null
 for(const t of row.parts.sort((a,b)=>a.transform[4]-b.transform[4])){
 const u=t.transform[4]
 if(x!=null)text+=u-x>5?'  ':u-x>1.7?' ':''
 text+=t.str;x=u+t.width
 }
 }
 }
 if(!text.trim())throw Error('提示：未提取到文字。扫描件请先使用 OCR 识别。')
 return text
 }finally{await pdf.destroy()}
}

function parseResume(text){
 if(text.length>60000||!text.trim())throw Error()
 const d=blank(),b=d.basic,lines=text.replaceAll('\r','\n').split('\n').map(l=>l.trim()).filter(Boolean)
 const kinds={个人简介:'summary',自我评价:'summary',个人总结:'summary',工作经验:'work',实习经历:'work',项目经验:'project',教育背景:'education',技能特长:'skills',技能清单:'skills',技能证书:'cert'}
 for(const [key,[name]] of Object.entries(standard))kinds[name]=key
 let current,header=[]
 for(const l of lines){
 const heading=l.replace(/[\s:：]/g,'')
 if(Object.hasOwn(kinds,heading)){
 current=section(kinds[heading]);current.name=heading;current.items=[]
 d.sections.push(current);continue
 }
 if(!current){header.push(l);continue}
 const date=l.match(/(?:19|20)\d{2}(?:[.年/ -]\d{1,2}月?)?\s*[-－~—–至到]+\s*(?:今|至今|现在|(?:19|20)\d{2}(?:[.年/ -]\d{1,2}月?)?)/)
 if(date&&standard[current.kind][2]&&l.length<120){
 const [title,...role]=l.replace(date[0],'').trim().split(/\s*\|\s*|\s{2,}|\t/)
 current.items.push(item(title,role.join(' '),date[0]))
 }else{
 if(!current.items.length)current.items.push(item())
 const it=current.items.at(-1)
 it.body+=(it.body?'\n':'')+l.replace(/^[•●]\s*/,'')
 }
 }
 const rest=[]
 for(let l of header){
 if(/^(个人简历|简历|基本信息|个人信息|resume)$/i.test(l.replace(/\s/g,'')))continue
 const mail=l.match(/[\w.+-]+@[\w.-]+\.[a-zA-Z]+/)
 const phone=l.match(/(?:\+?86[- ]?)?1[3-9]\d[- ]?\d{4}[- ]?\d{4}/)
 const exp=l.match(/\d+\s*年(?:工作)?经验/)
 for(const [k,v] of Object.entries({email:mail,phone,exp}))if(v&&!b[k]){b[k]=v[0];l=l.replace(v[0],' | ')}
 l=l.replace(/(?:联系)?(?:电话|手机号码|手机|邮箱|电子邮箱|工作年限|工作经验)\s*[:：]/g,'').replace(/^[|\s·]+|[|\s·]+$/g,'').trim()
 if(!l)continue
 if(/^(求职意向|应聘岗位|目标岗位|职位)\s*[:：]/.test(l))b.role=l.replace(/^.*?[:：]\s*/,'')
 else if(/^(城市|所在地|所在城市|现居地|地址)\s*[:：]/.test(l))b.city=l.replace(/^.*?[:：]\s*/,'')
 else if(mail||phone||exp){if(l.length<=12&&!b.city)b.city=l;else rest.push(l)}
 else if(!b.name&&l.length<=20)b.name=l.replace(/^姓名\s*[:：]\s*/,'')
 else if(!b.role&&l.length<=30)b.role=l
 else rest.push(l)
 }
 if(rest.length){
 const other=wording('custom',rest.join('\n'));other.name='导入内容';d.sections.unshift(other)
 }
 if(d.sections.some(s=>s.items.some(i=>i.body.length>20000))||d.sections.length>80)throw Error()
 return d
}
async function importFile(f){
 const ext=f.name.split('.').pop().toLowerCase()
 if(ext==='json')return normalize(JSON.parse(await f.text()))
 const data=new Uint8Array(await f.arrayBuffer())
 let text
 if(ext==='txt')text=await f.text()
 else if(ext==='pdf')text=await readPDF(data)
 else if(['docx','doc','wps'].includes(ext)){
 if(data[0]===80&&data[1]===75)text=readWord(data)
 else if(data[0]===208&&data[1]===207)text=readLegacy(data)
 else throw Error('提示：此文件需要用 Word 或 WPS 文字另存为 .docx 再导入。')
 }else throw Error()
 const d=parseResume(text)
 d.title=f.name.replace(/\.[^.]*$/,'').slice(0,60)
 return d
}
