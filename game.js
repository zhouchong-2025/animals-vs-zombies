'use strict'
const $=s=>document.getElementById(s),game=$('game'),main=$('main'),over=$('overlay'),back=$('back')
const imgs=["assets/0.webp","assets/1.webp","assets/2.webp","assets/3.webp","assets/4.webp","assets/5.webp","assets/6.webp","assets/7.webp","assets/8.webp","assets/9.webp","assets/10.webp","assets/11.webp","assets/12.webp","assets/13.webp","assets/14.webp","assets/15.webp","assets/16.webp","assets/17.webp","assets/18.webp","assets/19.webp","assets/20.webp","assets/21.webp","assets/22.webp","assets/23.webp","assets/24.webp","assets/25.webp","assets/26.webp"].map((v,i)=>{let a=new Image();a.src=v;if(i<3||i===10)game.style.setProperty(i===10?'--worlds':['--bg','--maps','--sheet'][i],'url("'+a.src+'")');return a})
// Keep the horizontal board's coordinate system, but reflow menus and controls in portrait.
let isTall=false
function size(){
 const host=$('viewport'),w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 const previous=isTall
 isTall=h>w
 const width=isTall?860:1280
 const height=isTall?Math.min(1770,Math.max(1200,Math.round(h*width/w))):720
 const scale=Math.min(w/width,h/height)
 game.classList.toggle('upright',isTall)
 game.classList.toggle('short-portrait',isTall&&height<1360)
 game.style.setProperty('--portrait-height',height+'px')
 game.classList.toggle('compact-screen',scale<.72)
 game.style.width=width+'px'
 game.style.height=height+'px'
 game.style.transform='translate(-50%,-50%) scale('+scale+')'
 if($('yardTiles')&&(previous!==isTall||isTall))displayYard()
 if($('scene')&&b){fitFight();paint()}
}
size()
window.addEventListener('resize',size)
if(window.ResizeObserver)new ResizeObserver(size).observe($('viewport'))

const previousKey='animalHomeFresh_v1',key='animalHomeC_Fresh_20261215',d={garden:Array(72).fill(-1),stock:Array(64).fill(0),rooms:{},storedRooms:[],rescued:[],fruits:0,track:0,human:-1,spent:0,bgm:true,sold:0,extra:[],stage:1,xp:0,score:0,ready:false,bag:[1,1,1,1,1,1],lv:1,coins:20,stars:0,records:{},face:0,diff:1,map:10,mute:false,saved:0,orders:0,team:[0,1],foes:[0,1,2,3],gift:0}
try{Object.assign(d,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
let mode='home',b=null,timer,ac,failSave=false,modalReturn=null
function save(){try{localStorage.setItem(key,JSON.stringify(d));failSave=false}catch{failSave=true}}
function tip(s){$('tip').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('tip').textContent='',2200)}
function sound(f=560,len=.1,vol=.035,wave='sine'){if(d.mute)return;try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume();let o=ac.createOscillator(),g=ac.createGain();o.type=wave;o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+len);o.start();o.stop(ac.currentTime+len)}catch{}}
function chord(...tones){tones.forEach((f,i)=>setTimeout(()=>sound(f,.32,.06),i*100))}
document.addEventListener('click',e=>{if(e.target.closest('button'))sound(650,.07,.025)},true)
function atlas(i){
 if(i<-8)return [17,-i-9];if(i<0)return [2,7-i]
 let k=A[i]?.[7]?.art??i
 if(k>=152)return [26,k-152];if(k>=136)return [24,k-136];if(k>=120)return [18,k-120];return k<8?[2,k]:[3+Math.floor((k-8)/16),(k-8)%16]
}
function spr(i,n=72){
 let [sheet,k]=atlas(i)
 return '<i class="sprite" style="width:'+n+'px;height:'+n+'px;background-image:url('+imgs[sheet].src+');background-position:'+((k%4)*100/3)+'% '+(Math.floor(k/4)*100/3)+'%"></i>'
}
const A=[['白兔','连发曲奇',50,1,105,1.12,24],['橘猫','烤面包',45,1,100,6,0],['水豚','厚盾拦路',55,2,530,2,0],['浣熊','果酱减速',55,1,110,2,17],['企鹅','冰冻单体',75,3,100,3.2,30],['松鼠','坚果弹射',75,1,115,1.5,30],['狐狸','泡泡击退',95,6,125,2.8,38],['熊猫','翻滚冲撞',110,8,290,4,57]]
const newNames=('小象 猫头鹰 绵羊 仓鼠 刺猬 蜜蜂 海獭 梅花鹿 变色龙 河狸 萤火虫 穿山甲 北极狐 蜜袋鼯 章鱼 羊驼 '+
'小狮子 蓝鲸 长颈鹿 蝙蝠 孔雀 袋鼠 考拉 斑马 海豹 乌龟 小黄鸭 小老虎 小熊猫 金刚鹦鹉 雪豹 猴子 '+
'柴犬 青蛙 小驴 小鸡 小鳄鱼 小牛 山羊 灰狼 蝴蝶 小猪 海豚 犀牛 火烈鸟 小马 龙虾 金鱼 '+
'大嘴鸟 骆驼 驼鹿 柯基 西瓜虫 袋熊 猞猁 金毛 水母 燕子 蜻蜓 海马 海狮 跳鼠 鲨鱼 松鸡 '+
'寄居蟹 金丝雀 矮脚猫 树懒 红鹮 河马 长颈羚 棕熊 琵鹭 狐獴 花栗鼠 蝾螈 刺豚 绿头鸭 蜗牛 胡蜂 '+
'鸭嘴兽 丹顶鹤 牦牛 金钱豹 瓢虫 黑天鹅 小丑鱼 土拨鼠 黑山羊 翠鸟 骆马 森林猫 海鸥 奶牛 雪貂 白鸽 '+
'北极熊 犰狳 美西螈 螃蟹 蓝山雀 树蛙 斑点狗 河豚 象海豹 白天鹅 野猪 燕尾蝶 小黑猫 虎鲸 金刚鹦哥 白狮').split(' ')
const effects=['水花','星光','绒球','瓜子','尖刺','蜂蜜','贝壳','花瓣','彩虹','木果','微光','砂石','冰花','流星','墨点','棉花']
const moves=['溅射','穿透','护盾','连击','震退','加速','收获','治愈','减速','破甲','弹跳','蓄力','凝霜','支援','扩散','鼓舞']
const fxText=['波及邻路靠近目标的僵尸','穿过前排，伤到后方两只','为同路最前方伙伴补护盾','追加一次快速打击','把敌人往回推','加快同路伙伴的技能恢复','每两次攻击命中时增加面包','恢复受伤最多伙伴的体力','让目标移动变慢','击穿防具，再追加伤害','弹向另一条路的最近目标','每第三次命中造成重击','短暂冻住敌人','攻击相邻道路最靠前的敌人','在命中位置造成范围伤害','缩短铃铛冷却时间']
const icons2=['💧','⭐','🧶','🌰','✨','🍯','🐚','🌸','🌈','🍏','🌟','🟠','❄️','💫','🟣','☁️']
function addPet(name,art,level,e,m){
 let cost=50+((e+2*m)%6)*5, delay=1.15+((e*3+m)%8)*.14
 let damage=Math.round(delay*(20+Math.min(24,Math.sqrt(level)*2.2)+(e%4)))
 A.push([name,effects[e]+moves[m],cost,level,125+8*e,delay,damage,{art,e,m}])
}
function tier(i){return i<12?2+Math.floor((i-8)/2):i<16?4+Math.floor((i-12)/2):i-10}
newNames.forEach((n,j)=>addPet(n,j+8,tier(j+8),j%16,(j+Math.floor(j/16)*3)%16))
'独角兽 小飞龙 麒麟 凤凰 螳螂虾 萨摩耶 耳廓狐 眼镜猴 海星 小海獭 花猫 麋鹿 小恐龙 三角龙 翼龙 猛犸象'.split(' ').forEach((name,i)=>addPet(name,120+i,[8,10,18,21,15,22,31,40,50,60,70,81,92,100,110,120][i],i,(i+5)%16))
A[5][3]=4;A[8][3]=1
;['王冠霸王龙 冰晶角龙 烈焰剑龙 星野腕龙 紫翼龙 疾风迅猛龙 蜜桃栉龙 琥珀甲龙 雪地猛犸 剑齿虎 彩羽始祖鸟 红帆棘龙 牛角龙 沧海蛇颈龙 紫晶肿头龙 太阳翼龙','蔷薇独角兽 花精灵兔 星光鹿 云朵猫 蝶翼狐 草莓熊猫 薄荷海马 琉璃孔雀 玫瑰天鹅 紫翼猫 向日葵熊 冰晶鲸 月牙犬 人鱼兔 宝石羊驼 晨曦凤凰'].forEach((row,n)=>row.split(' ').forEach((name,i)=>addPet(name,136+n*16+i,[15,25,34,45,54,65,76,87,98,109,121,132,144,158,177,198][i]+(n?-3:0),(i*7+n)%16,(i+10+n*2)%16)))
const baseCount=A.length,starters=[0,1,3,8]
const skillNotes=['持续向同一路的敌人投掷曲奇','定时烤出 28 个面包','用厚吐司挡住敌人，拥有很高的体力','泼洒果酱，让敌人减速','让目标暂时冻结','弹射坚果，攻击另一只同路的敌人','让敌人后退一大步','翻滚并击退近处同路的僵尸']
const know=k=>d.ready?d.owned.includes(k):starters.includes(k)
function drawNew(level,count){
 let got=[]
 for(let j=0;j<count;j++){
 let ownedSet=new Set(d.owned),list=A.map((a,i)=>i).filter(i=>A[i][3]<=level&&!ownedSet.has(i))
 if(!list.length){let art=8+Math.floor(Math.random()*160),i=A.length
 let ext={art,lv:level,e:(i*5+1)%16,m:(i*7+3)%16,name:['星','月','虹','雪'][i%4]+A[art][0]+Math.floor((i-120)/112+1)}
 d.extra.push(ext);installPet(ext);list=[i]}
 const highest=Math.max(...list.map(i=>A[i][3]))
 let near=list.filter(i=>A[i][3]>=highest-3)
 let fresh=near.filter(i=>i>=136&&A[i][3]===level)
 let k=rand(near.concat(fresh,fresh))
 d.owned.push(k);got.push(k)
 if(d.team.length<slots(level))d.team.push(k)
 }
 return got
}
function bonusHit(z,s){
 let {e,m}=A[s.k][7],n=s.n,q=1+e/50,others=b.monsters.filter(v=>v!==z&&v.hp>0)
 let line=others.filter(v=>v.r===z.r&&v.x>z.x).sort((x,y)=>x.x-y.x)
 let near=others.filter(v=>Math.abs(v.r-z.r)===1).sort((x,y)=>x.x-y.x)
 let friends=b.pets.filter(v=>v.r===z.r).sort((x,y)=>y.x-x.x)
 let lash=(v,g)=>{if(v&&v.hp>0)hit(v,n*g*q)}
 switch(m){
 case 0:near.filter(v=>Math.abs(v.x-z.x)<195).forEach(v=>lash(v,.6));break
 case 1:line.slice(0,2).forEach(v=>lash(v,.55));break
 case 2:if(friends[0])friends[0].hp=Math.min(friends[0].max+35,friends[0].hp+12*q);break
 case 3:lash(z,.5);break
 case 4:z.x=Math.min(1240,z.x+41*q);break
 case 5:friends.forEach(v=>v.cd-=.14*q);break
 case 6:if(s.turn%2===0){b.bread+=8;floatText(z.x,cy(z.r)-20,'🥖 +8')}break
 case 7:{let f=b.pets.slice().sort((a,c)=>(a.hp/a.max-c.hp/c.max))[0];if(f&&f.hp<f.max)f.hp=Math.min(f.max,f.hp+17*q);break}
 case 8:if(z.k!==6)z.slow=2.8*q;break
 case 9:z.shield=0;lash(z,z.k===5?1.2:.33);break
 case 10:lash(near[0]||line[0],.85);break
 case 11:if(s.turn%3===0)lash(z,1.8);break
 case 12:if(z.k!==6)z.ice=.51*q;break
 case 13:for(let j of [-1,1])lash(near.find(v=>v.r===z.r+j),.5);break
 case 14:others.filter(v=>Math.abs(v.x-z.x)<150&&v.r===z.r).forEach(v=>lash(v,.75));break
 case 15:b.bell=Math.max(0,b.bell-.55*q)
 }
}
function installPet(t){addPet(t.name,t.art,t.lv,t.e,t.m)}
function validPack(a){return Array.isArray(a)&&a.length<=4000&&a.every(t=>t&&typeof t.name==='string'&&/^[\u3400-\u9fff0-9]{1,9}$/.test(t.name)&&[t.e,t.m,t.art,t.lv].every(Number.isSafeInteger)&&t.e>=0&&t.e<16&&t.m>=0&&t.m<16&&t.art>=0&&t.art<168&&t.lv>=2&&t.lv<1e9)}
function restoreRoster(v){
 A.length=baseCount
 if(!validPack(v.extra))v.extra=[]
 v.extra.forEach(installPet)
 if(!v.ready){v.owned=[];return}
 if(!Array.isArray(v.owned))v.owned=A.slice(0,8).map((_,i)=>i).filter(i=>A[i][3]<=v.lv)
 v.owned=Array.from(new Set([...v.owned,...v.team])).filter(i=>Number.isInteger(i)&&A[i]&&A[i][3]<=v.lv)
 if(!v.owned.includes(v.face))v.face=v.owned[0]
 if(v===d){let missing=Math.min(baseCount,v.lv<=5?2*v.lv:v.lv+5)-v.owned.length;if(missing>0)drawNew(v.lv,missing)}
}

const Z=[['梦游', '慢慢靠近',1,88,26,1],['疾跑','小个子快跑',1,68,50,.78],['抱枕','厚厚护垫',1,205,21,1.14],['花伞','挡两次攻击',1,115,28,1],['巫师','加速同伴',3,138,25,1.06],['铁锅','坚硬减伤',5,235,19,1.19],['雨衣','免疫冰冻',1,125,35,.98],['国王','大步冲锋',10,470,17,1.38]]
const need=l=>Math.min(8,l<4?l+2:6+Math.floor((l-4)/3)),slots=l=>Math.min(4,l+1),points=[100,130,180,160,220,260,140,500]
const newEnemies='溜冰 矿工 绅士 芭蕾 船长 夜行 摇滚 木乃伊 太空 骑士 小丑 绿雨披 跳跳 雪人 法老 巨人'.split(' ')
const enemyTraits=['滑行冲刺','安全帽挡一次','失血后加速','旋转跳步','两层护甲','靠近时恢复体力','带队加速','绷带减伤','低重力滑翔','重甲防护','突然冲刺','免疫减速','跳跃前进','不怕冰冻','三层护甲','重击前排']
newEnemies.forEach((name,i)=>{Z.push([name,enemyTraits[i],[2,4,6,8,12,16,22,28,35,43,52,62,74,87,100,115][i],[87,125,146,98,185,135,165,240,135,270,172,170,174,216,257,425][i],[40,28,27,37,24,33,27,21,33,20,32,33,30,26,26,18][i],.88+(i%4)*.08+(i===15?.22:0)]);points.push(170+i*22)})
const defaults=l=>[0,1,2,3].slice(0,slots(l))
if(!Array.isArray(d.foes)||d.foes.length!==4||new Set(d.foes).size!==4||d.foes.some(i=>!Z[i]||Z[i][2]>d.lv))d.foes=[0,1,2,3]
if(!Array.isArray(d.team)||d.team.length!==slots(d.lv)||new Set(d.team).size!==slots(d.lv)||d.team.some(k=>!A[k]||A[k][3]>d.lv))d.team=defaults(d.lv)
function applyLegacy(){[5,120,121,122,123].forEach((i,n)=>A[i][3]=[4,8,10,18,21][n]);for(let i of (d.legacyPets||[]))if([5,120,121,122,123].includes(i))A[i][3]=1}
applyLegacy();restoreRoster(d);if(A[d.face]?.[3]>d.lv)d.face=0
const maps=[['月光面包房',0,1,'温馨'],['薄雾墓园',2,1,'微恐'],['樱花庭院',1,2,'温馨'],['雾夜车站',4,3,'微恐'],['贝壳海滩',3,4,'晴天'],['萤火森林',0,5,'梦幻',48],['暮色庭院',1,6,'黄昏',-43],['幽蓝车站',4,7,'微恐',56],['紫霞海湾',3,8,'梦幻',-68],['幽灵古堡',2,9,'微恐',-50]]
maps.push(...[['风车农场',5,1,'田园'],['极光雪原',6,1,'梦幻'],['蘑菇秘境',7,2,'梦幻'],['旧游乐园',8,2,'微恐'],['珊瑚海底',9,3,'海洋'],['彩虹天宫',10,4,'梦幻'],['红枫山谷',11,5,'秋日'],['南瓜城堡',12,6,'微恐'],['金字塔遗迹',13,7,'沙漠'],['星夜冰湖',6,10,'夜游',70],['精灵山谷',7,11,'童话',110],['晚霞云海',10,12,'梦幻',-65],['蓝月古堡',12,13,'微恐',63],['琥珀绿洲',13,14,'日落',-25]])
const mapOrder=[10,11,1,0,12,2,13,3,14,4,15,5,16,6,17,7,18,8,9,19,20,21,22,23]
const sceneNames='青竹小院 水乡古桥 雪落长城 元宵灯市 麦田列车 热气球谷 向日葵园 彩虹瀑布 幽灵船 骷髅地宫 雷雨庄园 血月荒原 玫瑰王宫 月球基地 紫晶星河 糖果王国'.split(' ')
const unlockMap=[1,6,14,18,24,30,36,42,48,55,63,72,80,90,100,110]
sceneNames.forEach((n,i)=>{maps.push([n,14+i,unlockMap[i],['清晨','江南','雪景','灯会','秋日','晴空','花田','雨林','微恐','中恐','中恐','极恐','花园','星际','梦幻','甜点'][i]]);mapOrder.push(24+i)})
maps[7][3]='中恐';maps[9][3]='中恐';maps[13][3]='极恐'
'火山龙巢 藤蔓瀑布 琥珀化石谷 巨木足迹 天空虹桥 红帆灯塔 齿轮古城 紫花温泉 花仙池 琉璃海底 星鲸长夜 雪峰朝霞 迷雾马戏团 幽光沼泽 暗夜尖塔 云上金殿'.split(' ').forEach((n,i)=>{mapOrder.push(maps.length);maps.push([n,30+i,[9,16,27,38,49,61,75,88,102,116,128,140,155,170,185,200][i],['远古','雨林','峡谷','森林','梦幻','晴天','机械','花海','梦幻','珊瑚','星空','雪景','微恐','中恐','极恐','天宫'][i]])})
mapOrder.sort((a,b)=>maps[a][2]-maps[b][2])
function scenery(i){if(i===10)return 'background-image:url('+imgs[14].src+');background-size:100% 100%;background-position:center;';let [,n,,,h]=maps[i];if(n>=30)return 'background-image:url('+imgs[25].src+');background-size:400% 400%;background-position:'+((n-30)%4*100/3)+'% '+(Math.floor((n-30)/4)*100/3)+'%';if(n>=14)return 'background-image:url('+imgs[16].src+');background-size:400% 400%;background-position:'+((n-14)%4*100/3)+'% '+(Math.floor((n-14)/4)*100/3)+'%';if(n>=5)return 'background-image:var(--worlds);background-size:300% 300%;background-position:'+((n-5)%3*50)+'% '+(Math.floor((n-5)/3)*50)+'%;filter:hue-rotate('+(h||0)+'deg) brightness('+(h?.84:1)+')'
return 'background-image:var(--'+(n?'maps':'bg')+');background-size:'+(n?'200% 200%':'100% 100%')+';background-position:'+(n%2?0:100)+'% '+(n>2?100:0)+'%;filter:hue-rotate('+(h||0)+'deg)'+(i>=5?' brightness(.83)':'')}
const diffs=['简单','普通','困难'],btn=(t,f,c='cream')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>',pos=(x,y,s,c='')=>'<div class="abs '+c+'" style="left:'+x+'px;top:'+y+'px">'+s+'</div>'
function pop(content,w=680,fn=closePop){modalReturn=fn;over.innerHTML='<div class="shade"><div class="panel col" style="width:'+w+'px">'+(fn?btn('×','dismiss()','round wood close'):'')+content+'</div></div>'}
function dismiss(){if(modalReturn)modalReturn()}
function closePop(){game.classList.remove('picking');over.innerHTML='';modalReturn=null}
function icons(){return btn('我的奖品','bagView()','cream compact')+btn('存档','archives()','cream')+btn(d.mute?'♩̸':'♫','music()','cream round')+btn('?','help()','cream round')+btn('⛶','fullscreen()','cream round')}
function music(){if(mode==='fight')b.paused=true;audioPanel()}
function oldMusic(){d.mute=!d.mute;save();if(!d.mute)sound();if(mode==='home')home();else if(mode==='fight')hud()}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>tip('请使用浏览器全屏'));else tip('请使用浏览器全屏')}
function home(){
game.dataset.screen='home';mode='home';b=null;closePop();$('tip').textContent='';back.style.cssText=scenery(d.map)
let map=maps[d.map],locked=map[2]>d.lv
const actor=(id,x,y,n)=>pos(x,y,spr(id,n),'actor')
main.innerHTML='<div class="hud"><div class="row"><button class="avatar" onclick="people()">'+head(69)+'</button><div class="col" style="align-items:start;gap:6px"><div class="cream" style="padding:5px 15px">Lv.'+d.lv+'　🪙 '+d.coins+'　⭐ '+d.stars+'</div><span class="notice small">积分 '+d.score+'</span><span class="notice small">'+(failSave?'仅本次保存':'换头像　·　升级 '+d.xp+' / '+need(d.lv)+'')+'</span></div></div><div class="row">'+icons()+'</div></div>'+
'<div class="abs col" style="top:18px;width:100%;pointer-events:none;gap:7px"><div class="plaque"><h1>动物大战僵尸</h1></div><span class="notice">第 '+d.stage+' 关　·　'+map[0]+'　/　'+map[3]+'</span></div>'+
'<button class="abs" style="left:113px;top:229px;width:480px;height:216px" onclick="team()">'+(d.ready?d.team:starters).map((k,i)=>actor(k,(4-(d.ready?d.team.length:4))*58+i*117,19+(i%2)*15,126)).join('')+'<span class="notice abs" style="left:109px;top:163px">动物小队　·　'+(d.ready?'已选 '+d.team.length+' 只':'点此选择')+'</span></button>'+'<button class="abs" style="left:591px;top:229px;width:500px;height:216px" onclick="team()">'+d.foes.map((k,i)=>actor(-1-k,i*119,153-122*Z[k][5],122*Z[k][5])).join('')+'<span class="notice abs" style="left:118px;top:163px">来袭僵尸　·　'+(d.ready?'已选 4 种':'点此选择')+'</span></button>'+
pos(1090,134,btn('📖 伙伴图鉴','faces()','cream')+btn('🏡 建造家园','yard()','gold')+btn('🎠 小游戏','arcade()','mint')+btn('✨ 换头像','people()','cream'),'col')+
'<div class="abs col" style="width:100%;bottom:188px;gap:13px"><div class="row">'+btn('组队选怪','team()')+btn(locked?'🔒 '+map[2]+' 级开放':(d.ready?'继续闯关  ▶':'选择阵容  ▶'),locked?'tip(\'先选一张已开放的地图\')':'team(true,true)','gold big')+btn(diffs[d.diff]+' ▾','difficulty()')+'</div></div>'+
'<div class="wood row rail">'+btn('‹','slide(-1)','cream round')+'<div id="maps" class="scroll">'+mapOrder.map(i=>{let [s,n,l,m]=maps[i];return '<button class="mapcard '+(d.map===i?'selected':'')+'" onclick="changeMap('+i+')"><span class="fill" style="'+scenery(i)+'"></span><em>'+(l>d.lv?'🔒 Lv.'+l:d.map===i?'✓ 已选':m)+'</em><b>'+s+'</b></button>'}).join('')+'</div>'+btn('›','slide(1)','cream round')+'</div>'
let box=$('maps');box.style.scrollPaddingLeft="6px";box.scrollLeft=Math.max(0,mapOrder.indexOf(d.map)-(isTall?1:2))*219
let px=0,ps=0,drag=false
box.onpointerdown=e=>{drag=false;if(e.pointerType!=='mouse')return;px=e.clientX;ps=box.scrollLeft;box.style.scrollSnapType='none'}
box.onpointermove=e=>{if(e.pointerType!=='mouse'||!e.buttons)return;if(Math.abs(px-e.clientX)>5){drag=true;box.setPointerCapture(e.pointerId);box.scrollLeft=ps+(px-e.clientX)*game.offsetWidth/game.getBoundingClientRect().width}}
box.onpointercancel=box.onpointerup=()=>box.style.scrollSnapType='';box.addEventListener('click',e=>{if(drag){drag=false;e.stopPropagation()}},true)
for(let i=0;i<18;i++)main.insertAdjacentHTML('beforeend','<i style="pointer-events:none;position:absolute;left:'+Math.random()*100+'%;top:'+Math.random()*67+'%;width:5px;height:5px;border-radius:50%;background:#fffba5;box-shadow:0 0 9px 3px #ffde67;animation:shine '+(1.7+Math.random()*3)+'s infinite alternate"></i>')
}
function slide(f){$('maps').scrollBy({left:f*(isTall?438:657),behavior:'smooth'})}
function changeMap(i){if(maps[i][2]>d.lv){tip('再升 '+(maps[i][2]-d.lv)+' 级开放「'+maps[i][0]+'」');return}d.map=i;save();home()}
function faces(page=0,all=false){
 let ids=all?A.map((a,i)=>i).sort((a,b)=>A[a][3]-A[b][3]):(d.ready?d.owned.slice().reverse():starters)
 const pages=Math.ceil(ids.length/12);page=Math.max(0,Math.min(page,pages-1))
 let list=ids.slice(page*12,page*12+12)
 pop('<h2>伙伴图鉴　'+(d.owned.length)+' / '+A.length+'</h2><div class="small">点伙伴看技能和更换头像。升级时将随机获得同等级范围内的新伙伴。</div><div class="pick">'+list.map(i=>btn(spr(i,72)+'<div>'+A[i][0]+'<br><span class="tiny">'+(know(i)?A[i][1]:'🔒 '+A[i][3]+' 级起')+'</span></div>','detail('+i+','+page+','+all+')','option '+(i===d.face?'on':''))).join('')+'</div><div class="row">'+btn('‹','faces('+((page-1+pages)%pages)+','+all+')','cream round')+'<span class="small">'+(page+1)+' / '+pages+'</span>'+btn('›','faces('+((page+1)%pages)+','+all+')','cream round')+btn(all?'我的伙伴':'全部图鉴','faces(0,'+(!all)+')','gold')+btn('导入伙伴','importPets()')+'</div>',970,home)
}
function detail(i,page,all){
 let a=A[i],stats=petStats(i)
 pop(spr(i,155)+'<h2>'+a[0]+' · '+a[1]+'</h2><p class="small">'+(skillNotes[i]||fxText[a[7].m])+'</p><div class="cream small">🥖 '+a[2]+'　'+(know(i)?'领取等级 ':'候选等级 ')+stats.lv+'　体力 '+stats.hp+'<br>'+(a[6]?'基础秒伤 '+stats.dps+'　间隔 '+a[5].toFixed(2)+' 秒':'辅助伙伴')+'</div><div class="row">'+btn('返回图鉴','dismiss()')+(know(i)?btn('设为头像','d.human=-1;d.face='+i+';save();home()','gold'):'<span class="small">'+a[3]+' 级起有机会获得</span>')+'</div>',600,()=>faces(page,all))
}
function importPets(){
 let f=document.createElement('input');f.type='file';f.accept='.json'
 f.onchange=async()=>{try{
 let file=f.files[0];if(!file||file.size>200000)throw 0
 let list=JSON.parse(await file.text()).partners
 if(!validPack(list)||!list.length||d.extra.length+list.length>4000)throw 0
 const names=new Set(A.map(a=>a[0]))
 let added=list.filter(a=>{if(names.has(a.name))return false;names.add(a.name);return true})
 if(!added.length)return tip('这些伙伴已经在图鉴里了')
 if(!confirm('将 '+added.length+' 个伙伴加入升级候选池？现有伙伴会保留。'))return
 for(let {art,e,m,lv,name} of added){let t={art,e,m,lv,name};d.extra.push(t);installPet(t)}
 save();faces();tip('新伙伴已加入升级候选池')
 }catch{tip('请选择有效的伙伴扩展包')}}
 f.click()
}
function difficulty(){pop('<h2>选择挑战难度</h2><p class="small">三种难度都能升级。关卡越高，僵尸的配合越复杂。</p>'+diffs.map((v,i)=>btn(v+'　'+['面包更充足 · 慢速','均衡节奏 · 推荐','更快更强 · 额外金币'][i],'d.diff='+i+';save();home()',d.diff===i?'gold':'cream')).join(''),510)}
function help(){pop('<h2>店长手册</h2><div style="line-height:1.95;text-align:left;font-size:20px">① 选动物后点击场地任意空位。首关僵尸默认与第一只攻击伙伴同行。想指定来袭位置，可点「放置僵尸」再点空位，点旗标取消。<br>② 面包会自动增加。点击场上的伙伴可让它休息，返还一半面包。危急时点铃铛，震退所有僵尸。<br>③ 首关打败两只即可过关。之后要守完所有波次并达到目标分数。漏掉 3 只就要重试。关卡越高，敌人种类和路线越多。<br>④ 初始选两只动物、四种僵尸。战斗中点背包能使用奖品。经营小店能赚金币，救助动物能为下一场准备补给。</div><p class="small">按空格暂停，数字键选动物。进度保存在当前浏览器中。</p>'+btn('知道了','dismiss()','gold'),730,mode==='fight'?resume:closePop)}
let chosen,pool,beginAfter,teamPage=0,zPage=0
function team(reset=true,begin=false){
game.classList.add('picking')
if(reset){zPage=0;chosen=d.ready?d.team.slice():[];pool=d.ready?d.foes.slice():[];beginAfter=begin||!d.ready;teamPage=0}
const ids=d.ready?[...d.team,...d.owned.slice().reverse().filter(i=>!d.team.includes(i))]:starters
const pages=Math.max(1,Math.ceil(ids.length/8)),zIds=[...d.foes,...Z.map((_,i)=>i).filter(i=>!d.foes.includes(i)).sort((a,b)=>Z[a][2]-Z[b][2])]
const picks=(arr,list,n)=>'<div class="row lineup" style="width:100%;gap:9px">'+(n?zIds.slice(zPage*8,zPage*8+8):ids.slice(teamPage*8,teamPage*8+8)).map(i=>{
let a=arr[i],l=a[n?2:3],locked=n?l>d.lv:!know(i)
return '<button class="option col '+(list.includes(i)?'on':'')+'" style="width:119px;height:155px;gap:0;text-align:center;flex-shrink:0" onclick="togglePick('+n+','+i+')" '+(locked?'disabled':'')+' title="'+(n?a[1]:skillNotes[i]||fxText[a[7].m])+'">'+spr(n?-1-i:i,88)+'<b>'+a[0]+'</b><span class="tiny">'+(locked?'🔒 '+l+' 级':(n?points[i]+' 分':a[1]))+'</span></button>'}).join('')+'</div>'
let nav=pages===1?'':btn('‹','teamPage=(teamPage+'+(pages-1)+')%'+pages+';team(false)','cream round')+'<span class="small">'+(teamPage+1)+' / '+pages+'</span>'+btn('›','teamPage=(teamPage+1)%'+pages+';team(false)','cream round')
pop('<h2>'+(beginAfter?(d.ready?'第 '+d.stage+' 关 · 选择阵容':'动物大战僵尸 · 家园 C 版'):'组队选怪')+'</h2><div class="row"><h3>动物伙伴　'+chosen.length+' / '+slots(d.lv)+'</h3>'+nav+'</div>'+picks(A,chosen,0)+'<div class="row">'+btn('‹','zPage=(zPage+2)%3;team(false)','cream compact')+'<h3>来袭僵尸　'+pool.length+' / 4</h3><span class="tiny">第 '+(zPage+1)+' 页</span>'+btn('›','zPage=(zPage+1)%3;team(false)','cream compact')+'</div>'+picks(Z,pool,1)+'<div class="small">'+(d.ready?'本局伙伴：'+(chosen.map(k=>A[k][0]).join('、')||'待选择')+'　·　点选中的卡片可取消。':'初次领取两位伙伴，之后升级随机送。第一关打败两只僵尸就能过关。')+'</div><div class="row">'+btn('重新选择','chosen=[];pool=[];team(false)')+btn('选地图 / 家园','home()')+btn(beginAfter?'确认出战 ▶':'保存阵容','confirmTeam()','gold')+'</div>',1130,home)
}
function togglePick(n,i){
 let a=n?pool:chosen
 if(n?Z[i][2]>d.lv:!know(i))return tip('尚未获得')
 if(a.includes(i))a.splice(a.indexOf(i),1)
 else if(a.length>=(n?4:slots(d.lv)))return tip('已选满，先点带对勾的角色取消选择')
 else a.push(i)
 team(false)
}
function confirmTeam(){
 if(chosen.length!==slots(d.lv)||pool.length!==4)return tip('请选择 '+slots(d.lv)+' 只动物和 4 种僵尸')
 if(!chosen.some(i=>A[i][6]))return tip('请至少带一只攻击伙伴')
 if(!d.ready){d.owned=chosen.slice();if(!chosen.includes(d.face))d.face=chosen[0]}
 d.ready=true;d.team=chosen.slice();d.foes=pool.slice();save();if(beginAfter)start();else home()
}
function archives(){
save()
pop('<h2>我的存档</h2>'+head(104)+'<h3>第 '+d.stage+' 关　·　'+maps[d.map][0]+'　·　Lv.'+d.lv+' ('+d.xp+'/'+need(d.lv)+')</h3><div class="small">⭐ '+d.stars+'　　🪙 '+d.coins+'　　订单 '+d.orders+'　　救助 '+d.saved+'</div><div class="cream small">'+(failSave?'浏览器暂时不能保存，请导出备份。':'进度已自动保存。下次用同一浏览器打开原文件即可继续。')+'<br>保存到当前关卡，战斗中退出会从本关开头重来。<br>移动游戏文件、换浏览器或清理数据前，请先导出备份。</div><div class="row">'+btn('导出备份','backup()','gold')+btn('恢复备份','loadBackup()')+'</div>',680,home)
}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:key,save:d})],{type:'application/json'}));a.download='动物大战僵尸家园C版-第'+d.stage+'关.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function loadBackup(){
let f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{
try{let file=f.files[0];if(!file||file.size>550000)throw 0
let raw=JSON.parse(await file.text()),v=raw.save
v.sold??=0;v.extra??=[]
if(!validPack(v.extra))throw 0
const table=A.slice(0,baseCount).concat(v.extra.map(t=>[t.name,'',0,t.lv,0,0,1]))
let valid=(i,max)=>Number.isSafeInteger(i)&&i>=0&&i<max
if(raw.game===previousKey){
 if(!Array.isArray(v.garden)||v.garden.length!==32||!Array.isArray(v.stock)||v.stock.length!==16)throw 0
 v.rooms={};v.storedRooms=[];v.rescued=[];v.track=0;v.fruits=0
 let old=v.garden;v.garden=Array(72).fill(-1);old.forEach((k,i)=>{let pos=14+Math.floor(i/8)*12+i%8;v.garden[pos]=k;if(house(k))v.rooms[pos]={...freshRoom(),phase:3}})
 v.stock.push(...Array(48).fill(0));for(let k=0;k<3;k++){if(!valid(v.stock[k],500))throw 0;for(let j=0;j<v.stock[k];j++)v.storedRooms.push({k,h:{...freshRoom(),phase:3}})}
 let index=k=>k>=136?k+32:k
 v.owned=v.owned.map(index);v.team=v.team.map(index);v.face=index(v.face)
 }
 if(!Array.isArray(v.garden)||v.garden.length!==72||!v.garden.every(k=>valid(k+1,33)&&Number.isInteger(k))||!Array.isArray(v.stock)||v.stock.length!==64||!v.stock.every(k=>valid(k,1e7))||!valid(v.spent,1e14)||!valid(v.human+1,33)||typeof v.human!=='number')throw 0
let okRoom=h=>h&&valid(h.phase-1,3)&&[0,80,225].includes(h.tint)&&Array.isArray(h.floor)&&h.floor.length===40&&h.floor.every(k=>k===-1||valid(k-32,32))&&Array.isArray(h.guests)&&h.guests.length<=4&&h.guests.every(k=>valid(k,16))
 if(!valid(v.track,7)||!valid(v.fruits,1e10)||!Array.isArray(v.rescued)||!v.rescued.every(k=>valid(k,16))||!v.rooms||!v.garden.every((k,i)=>house(k)?okRoom(v.rooms[i]):!v.rooms[i])||!Array.isArray(v.storedRooms)||!v.storedRooms.every(t=>house(t.k)&&okRoom(t.h))||!v.stock.every((n,k)=>!house(k)||v.storedRooms.filter(a=>a.k===k).length===n))throw 0
 if(!Array.isArray(v.owned))throw 0
 if(raw.game===previousKey||v.legacyPets){v.legacyPets=v.owned.filter(i=>[5,120,121,122,123].includes(i)&&table[i][3]>v.lv);for(let i of v.legacyPets)table[i]=[...table[i].slice(0,3),1,...table[i].slice(4)]}
 if(!valid(v.sold,1e14)||![key,previousKey,'animalHomeB_Fresh_20261215'].includes(raw.game)||!valid(v.stage,1e10)||!v.stage||!valid(v.xp,need(v.lv))||!valid(v.score,1e14)||!Array.isArray(v.bag)||v.bag.length!==6||!v.bag.every(n=>valid(n,1e9))||!valid(v.lv,1e9)||!v.lv||!valid(v.map,maps.length)||maps[v.map][2]>v.lv||!valid(v.diff,3)||!valid(v.face,table.length)||table[v.face][3]>v.lv||!['coins','stars','saved','orders','gift'].every(k=>valid(v[k],1e12))||v.gift>100||!Array.isArray(v.team)||!Array.isArray(v.foes)||v.team.length!==slots(v.lv)||v.foes.length!==4||new Set(v.foes).size!==4||new Set(v.team).size!==v.team.length||!v.team.every(i=>valid(i,table.length)&&table[i][3]<=v.lv)||!v.team.some(i=>table[i][6])||!v.foes.every(i=>valid(i,Z.length)&&Z[i][2]<=v.lv))throw 0
if(!confirm('用备份中的第 '+v.stage+' 关替换现在的第 '+d.stage+' 关进度吗？'))return
d.ready=!!v.ready;for(let k of ['track','fruits','rescued','rooms','storedRooms','legacyPets','garden','stock','human','spent','bgm','sold','extra','owned','stage','xp','score','bag','lv','map','diff','face','coins','stars','orders','saved','gift','team','foes'])d[k]=v[k]
applyLegacy();restoreRoster(d);save();home();tip('已恢复到第 '+d.stage+' 关')
}catch{tip('无法读取，请选本游戏导出的备份文件')}}
f.click()
}
const X=55,W=130,cols=9,cy=r=>156+r*b.gap,cx=c=>X+(c+.5)*W
function fitFight(){
 const cv=$('scene');if(!cv)return
 let scale=Math.min(2.5,Math.max(1,cv.getBoundingClientRect().width*devicePixelRatio/1280))
 cv.width=Math.round(1280*scale);cv.height=Math.round(720*scale)
 ctx.setTransform(cv.width/1280,0,0,cv.height/720,0,0);ctx.imageSmoothingQuality='high'
}

let ctx,prior=0,seq=0
function rand(a){return a[Math.floor(Math.random()*a.length)]}
function start(){
d.team=d.team.filter(i=>A[i]&&know(i)).slice(0,4)
if(d.team.length!==slots(d.lv))return team(true,true)
d.foes=d.foes.filter(i=>Z[i]&&Z[i][2]<=d.lv)
if(d.foes.length!==4)d.foes=[0,1,2,3];if(!maps[d.map]||maps[d.map][2]>d.lv)d.map=0
game.dataset.screen='fight';mode='fight';closePop();$('tip').textContent='';back.style.cssText=scenery(d.map)
let lv=d.stage,rows=lv===1?1:lv<=4?2:lv<=11?3:4,foes=d.foes.length?d.foes:Z.map((z,i)=>z[2]<=lv?i:-1).filter(i=>i>=0)
let waves=lv===1?4:Math.min(12,4+Math.floor(lv/4)),events=[],t=1.1
let order=foes.slice(),first=order.indexOf(0)
if(first>0)[order[0],order[first]]=[order[first],order[0]]
for(let i=0;i<waves;i++){
let count=lv===1?1:lv<=3?(i===waves-1?2:1):lv<8?(i%2?2:1):lv<15?(i%3===2?3:2):Math.min(5,2+Math.floor(lv/32)+(i%2))
let r=lv===1?0:(i+Math.floor(lv/2))%rows
for(let j=0;j<count;j++){
let k=i<4&&!j?order[i]:rand(foes)
events.push({k,r:Math.floor((4-rows)/2)+(r+j)%rows,t,w:i+1,slot:Math.floor(j/rows)})
}
t+=lv===1?2.2:Math.max(4.5,8-lv*.09)
}
let goal=lv===1?200:Math.ceil(events.reduce((v,e)=>v+points[e.k],0)*[.5,.62,.76][d.diff]/10)*10
b={shield:0,boost:0,lv,goal,score:0,kills:0,rows:4,planning:false,waves,events,total:events.length,done:0,wave:1,elapsed:0,gap:106,bread:([230,175,160][d.diff])+d.gift+(rows-1)*35+Math.min(280,Math.floor(lv/3)*10),hp:3,sel:d.team.includes(0)?0:d.team.includes(5)?5:d.team.find(i=>A[i][6]>0),pets:[],monsters:[],shots:[],fx:[],paused:false,speed:1,bell:0,nextBread:3,started:lv>1,lastDraw:'',mouse:null,bonus:11,drop:null,used:false}
d.gift=0;save()
main.innerHTML='<canvas id="scene" width="1280" height="720"></canvas><div id="top" class="hud"></div><div id="hand" class="wood abs row hand"></div><div class="notice hint" id="instruction"></div>'
let cv=$('scene');ctx=cv.getContext('2d');fitFight()
cv.onpointermove=e=>{if(b&&e.pointerType!=='touch')b.mouse=coord(e)};cv.onpointerleave=()=>{if(b)b.mouse=null};cv.onclick=e=>place(coord(e))
hud();cards();paint();prior=performance.now();let token=++seq;requestAnimationFrame(now=>frame(now,token))
}
function coord(e){let q=$('scene').getBoundingClientRect();return {x:(e.clientX-q.left)*1280/q.width,y:(e.clientY-q.top)*720/q.height}}
function hud(){
$('top').innerHTML='<div class="row"><div class="cream" id="bread"></div><div class="notice" id="life"></div></div><div class="wood col" style="gap:5px;padding:9px 25px;width:390px"><div class="small" id="wave"></div><div class="bar" style="width:100%"><div id="prog"></div></div></div><div class="row">'+btn('🎒 使用道具','bagView()','gold compact')+btn(d.mute?'♩̸':'♫','music()','cream round')+btn(b.speed+'×','b.speed=3-b.speed;hud()','cream round')+btn('Ⅱ','pause()','cream round')+'</div>';updateHud()
}
function updateHud(){
$('bread').textContent='🥖 '+b.bread;$('life').textContent='❤️'.repeat(b.hp)+'🖤'.repeat(3-b.hp);$('wave').textContent='第 '+b.lv+' 关　'+b.score+' / '+b.goal+' 分　'+(b.lv===1?'击败 '+b.kills+'/2':b.wave+'/'+b.waves+' 波');$('prog').style.width=(Math.min(100,100*b.score/b.goal))+'%'
let stamp=[b.bread,Math.ceil(b.bell),b.sel,b.started,b.pets.length,b.planning,b.events.length].join()
if(b.lastDraw!==stamp){cards();b.lastDraw=stamp}
}
function cards(){
$('hand').innerHTML=d.team.map((k,i)=>{let a=A[k];return '<button class="card '+(!b.planning&&b.sel===k?'sel ':'')+(b.bread<a[2]?'low':'')+'" title="'+a[0]+' · '+a[1]+'" onclick="selectPet('+k+')">'+spr(k,62)+'<br>'+a[0]+'<div class="cost">🥖 '+a[2]+'</div></button>'}).join('')+'<button class="card" onclick="bell()" style="font-size:18px;background:#ffdd76"><span style="font-size:40px">🔔</span><br><br>'+(b.bell>0?Math.ceil(b.bell)+' 秒':'震退全场')+'</button>'
let next=b.events.find(e=>e.c==null)
$('hand').insertAdjacentHTML('beforeend','<button class="card plan '+(b.planning?'sel':'')+'" onclick="aimFoe()" '+(!next?'disabled':'')+' title="可选，指定下一只僵尸的出现位置">'+(next?spr(-1-next.k,62):'<span style="font-size:43px">✓</span>')+'<br>'+(b.planning?'取消指定':next?'放置僵尸':'已安排')+'<div class="cost">'+(next?Z[next.k][0]:'')+'</div></button>')
$('instruction').textContent=b.planning&&next?'已暂停 · 点任意空位，指定'+Z[next.k][0]+'僵尸的出场位置':!b.started?(A[b.sel][6]?'任意空位都能放'+A[b.sel][0]+'，僵尸会从同一行出现':'任意空位都能放伙伴，再放一只攻击伙伴开始防守'):A[b.sel][0]+' · '+A[b.sel][1]+'　|　点空位部署，点伙伴可撤回'
}
function aimFoe(){
 if(b.paused)return
 b.planning=!b.planning&&b.events.some(e=>e.c==null);b.mouse=null;cards()
}
function selectPet(k){if(b.paused||!d.team.includes(k)||!know(k))return;b.planning=false;b.sel=k;cards();if(b.bread<A[k][2])tip('还差 '+(A[k][2]-b.bread)+' 个面包，稍等就好')}
function cell(p){
 const c=Math.min(cols-1,Math.max(0,Math.floor((p.x-X)/W))),r=Math.min(3,Math.max(0,Math.round((p.y-cy(0))/b.gap)))
 return {c,r,ok:p.x>=0&&p.x<=1280&&p.y>=88&&p.y<535}
}
function place(p){
if(mode!=='fight'||b.paused)return
if(!b.planning&&b.drop&&Math.hypot(p.x-b.drop.x,p.y-b.drop.y)<54){b.drop=null;b.bread+=50;floatText(p.x,p.y,'🥖 +50');chord(580,840);updateHud();return}
let {c,r,ok}=cell(p);if(!ok)return
let pin=b.events.find(e=>e.c===c&&e.r===r)
if(pin){pin.r=pin.auto;delete pin.c;delete pin.auto;b.planning=false;cards();return tip('已恢复自动出场')}
if(b.planning){
 let e=b.events.find(v=>v.c==null)
 if(!e){b.planning=false;cards();return}
 if(b.pets.some(v=>v.r===r&&v.c===c)||b.monsters.some(z=>z.r===r&&Math.abs(z.x-cx(c))<50))return tip('这个位置已有角色，请点其他空位')
 e.auto=e.r;e.c=c;e.r=r;b.planning=false;b.mouse=null;cards();sound(550,.13);return tip('已指定出场位置，点旗标可取消')
}
let pet=b.pets.find(a=>a.r===r&&a.c===c)
if(pet){b.paused=true;pop(spr(pet.k,125)+'<h2>'+A[pet.k][0]+' · '+A[pet.k][1]+'</h2><p>体力 '+Math.ceil(pet.hp)+' / '+pet.max+'</p><div class="row">'+btn('留在这里','resume()')+btn('撤回 +'+Math.floor(A[pet.k][2]/2)+' 🥖','retire('+b.pets.indexOf(pet)+')','gold')+'</div>',490,resume);return}
let k=b.sel,a=A[k];if(!d.team.includes(k)||!know(k))return;if(!b.started&&!a[6]&&b.bread-a[2]<Math.min(...d.team.filter(i=>A[i][6]).map(i=>A[i][2])))return tip('先给攻击伙伴留些面包')
if(b.bread<a[2])return tip('面包不足，等一会儿再放吧')
if(b.monsters.some(z=>z.r===r&&Math.abs(z.x-cx(c))<45))return tip('这里有僵尸，换个格子吧')
b.bread-=a[2];let hp=petStats(k).hp;b.pets.push({r,c,x:cx(c),k,hp,max:hp,cd:k===1?3:.12,anim:0});if(a[6]&&!b.started){for(let e of b.events){if(e.c==null)e.r=r;else e.auto=r}b.started=true}
sound(480,.18);floatText(cx(c),cy(r)-30,a[1]);updateHud()
}
function received(i){let index=d.owned.indexOf(i);return index<0?A[i][3]:index<10?1+Math.floor(index/2):index-4}
function petStats(i){
 let a=A[i],lv=received(i),hp=a[4],power=a[6]
 if(lv>1){
 let scale=Math.log2(lv)
 hp=a[6]?Math.round(145+53*scale):Math.round(hp*(1+.12*scale))
 if(a[6])power=Math.ceil((23+4.6*scale)*a[5])
 }
 return {lv,hp:Math.round(hp*strength()),power,dps:(power*strength()/a[5]).toFixed(1)}
}
function strength(){return 1+Math.log2(1+d.lv/5)*.17}
function retire(i){b.bread+=Math.floor(A[b.pets[i].k][2]/2);b.pets.splice(i,1);resume();updateHud()}
function bell(){if(b.paused||b.bell>0)return;if(!b.monsters.length)return tip('等僵尸靠近时再摇铃吧');for(let z of b.monsters){z.x=Math.min(1255,z.x+134);z.ice=1.1;hit(z,36)}b.bell=23;b.used=true;chord(784,988,1175);updateHud()}
function pause(){if(!b||b.paused)return;b.paused=true;pop('<h2>休息一下</h2><p class="small">'+maps[d.map][0]+'　·　第 '+d.stage+' 关</p>'+btn('继续守护','resume()','gold big')+'<div class="row">'+btn('玩法','help()')+btn('重新开始','start()')+btn('回到主界面','home()')+'</div>',525,resume)}
function resume(){closePop();b.paused=false;prior=performance.now()}
function floatText(x,y,s,color='#fff6b0'){b.fx.push({x,y,s,color,t:1.05})}
function hit(z,n,k){
if(z.hp<=0)return
if(z.shield>0){z.shield--;floatText(z.x,cy(z.r)-42,'挡住了');return}
let amt=n*strength()*(z.k===5?.73:z.k===15?.78:z.k===17?.61:1);z.hp-=amt;z.flash=.11
if(k===3&&z.k!==6&&z.k!==19)z.slow=3.5
if(k===4&&z.k!==6&&z.k!==21)z.ice=1.18
if(k===6||k===7)z.x=Math.min(1245,z.x+(k===6?75:40))
if(z.hp<=0){b.score+=points[z.k];b.kills++;floatText(z.x,cy(z.r)-20,'+'+points[z.k]+' 分');b.bread+=8;sound(830,.12,.02)}
}
function tick(dt){
if(!b.started||b.planning)return
b.elapsed+=dt;b.shield=Math.max(0,b.shield-dt);b.boost=Math.max(0,b.boost-dt);b.bell=Math.max(0,b.bell-dt)
if(b.elapsed>=b.nextBread){b.bread+=15;b.nextBread+=Math.max(1.5,(d.diff===0?2.4:3)-Math.log2(d.lv)*.22)}
if(b.elapsed>=b.bonus){b.drop={x:980,y:117,life:6};b.bonus+=22}
if(b.drop){b.drop.life-=dt;b.drop.x-=dt*90;if(b.drop.life<0)b.drop=null}
while(b.events.length&&b.events[0].t<=b.elapsed&&(b.lv!==1||b.monsters.length===0)){
let e=b.events.shift(),a=Z[e.k],hp=Math.round(a[3]*(b.lv===1?.46:b.lv<=3?.64:.90)*[.78,1,1.2][d.diff]*(1+Math.log2(1+(b.lv-1)/7)*.19));b.wave=e.w
b.monsters.push({r:e.r,x:e.c==null?1240-e.slot*100:cx(e.c),k:e.k,hp,max:hp,spd:a[4]*(b.lv===1?.61:b.lv<=3?.78:1)*[.78,1,1.19][d.diff]*Math.min(1.48,1+b.lv*.008),shield:({3:2,9:1,12:2,22:3})[e.k]||0,flash:0,slow:0,ice:0,cd:b.lv===1&&e.c==null&&b.pets.some(p=>p.c===8&&p.r===e.r)?2.8:.6,age:0})
}
for(let p of b.pets){
p.cd-=dt*(b.boost>0?2:1);p.anim-=dt;if(p.cd>0||p.k===2)continue
let a=A[p.k]
if(p.k===1){p.cd=a[5];b.bread+=28;p.anim=.35;floatText(p.x,cy(p.r)-40,'🥖 +28');sound(790,.12,.02);continue}
let line=b.monsters.filter(z=>z.hp>0&&z.r===p.r&&z.x>=p.x-18).sort((x,y)=>x.x-y.x)
if(!line.length||(p.k===7&&line[0].x>p.x+310))continue
p.turn=(p.turn||0)+1;p.cd=a[5];p.anim=.3
if(p.k===7){for(let z of line)if(z.x<p.x+310)hit(z,petStats(7).power,7);floatText(p.x+54,cy(p.r)-33,'翻滚！')}
else{b.shots.push({x:p.x+32,r:p.r,k:p.k,turn:p.turn,n:petStats(p.k).power,target:line[0]});sound(410+p.k%10*36,.055,.012,'triangle')}
}
for(let s of b.shots){
s.x+=dt*520;let z=s.target
if(z.hp<=0||!b.monsters.includes(z)){s.gone=true;continue}
if(s.x>=z.x-27){hit(z,s.n,s.k);if(s.k>=8)bonusHit(z,s);s.gone=true
if(s.k===5){let a=b.monsters.filter(v=>v!==z&&v.r===s.r&&v.hp>0).sort((u,v)=>Math.abs(u.x-z.x)-Math.abs(v.x-z.x))[0];if(a){hit(a,s.n*.75,5);floatText(a.x,cy(a.r)-10,'弹射')}}}
}
b.shots=b.shots.filter(s=>!s.gone)
for(let z of b.monsters){
if(z.hp<=0)continue
z.flash-=dt;z.ice-=dt;z.slow-=dt;z.age+=dt;if(z.ice>0)continue
let prey=b.pets.filter(p=>p.hp>0&&p.r===z.r&&z.x>=p.x-15&&z.x-p.x<75).sort((u,v)=>v.x-u.x)[0]
z.bite=!!prey
if(prey){z.cd-=dt;if(z.cd<=0){z.cd=.84;if(b.shield>0){floatText(prey.x,cy(prey.r),'护盾');continue}let harm=z.k===7||z.k===23?48:22;prey.hp-=harm;if(z.k===13)z.hp=Math.min(z.max,z.hp+12);floatText(prey.x,cy(prey.r)-12,'−'+harm,'#ffb0a0');sound(160,.09,.035)}}
else{let magic=b.monsters.some(v=>v.r===z.r&&(v.k===4||v.k===14)&&v!==z&&v.hp>0);z.x-=dt*z.spd*(z.k===8&&z.age%4<1?1.7:z.k===10&&z.hp<z.max?1.4:z.k===11||z.k===20?(z.age%2<.5?2.3:.64):z.k===18&&z.age%5<1?2.3:1)*(z.slow>0?.45:1)*(magic?1.28:1)*(z.k===7&&z.age%6<1.3?2.6:1)}
if(!prey){let front=b.monsters.filter(v=>v!==z&&v.hp>0&&v.r===z.r&&v.x<z.x&&v.x>z.x-77).sort((a,b)=>b.x-a.x)[0];if(front)z.x=front.x+77}
if(z.x<X-22){z.hp=0;b.hp--;sound(110,.4,.08);floatText(220,cy(z.r),'漏掉一只！','#ffa891');if(b.hp<=0){end(false);return}}
}
b.pets=b.pets.filter(p=>p.hp>0)
let old=b.monsters.length
b.monsters=b.monsters.filter(z=>z.hp>0)
if(b.lv===1&&b.events.length&&(b.monsters.length||old))b.events[0].t=b.elapsed+1.4
b.done=b.total-b.events.length-b.monsters.length
if((b.lv===1&&b.kills>=2)||(!b.events.length&&!b.monsters.length)){end(b.score>=b.goal);return}
}
function frame(now,token){if(mode!=='fight'||token!==seq)return
let dt=Math.min(.12,(now-prior)/1000)*b.speed;prior=now
if(!b.paused){
while(dt>0&&mode==='fight'){let f=Math.min(.025,dt);tick(f);if(!b)return;for(let a of b.fx){a.y-=f*42;a.t-=f}b.fx=b.fx.filter(a=>a.t>0);dt-=f}
if(mode==='fight'){updateHud();paint()}
}if(mode==='fight')requestAnimationFrame(n=>frame(n,token))}
function rect(x,y,w,h,r,fill,stroke,l=2){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}}
function label(txt,x,y,n=22,color='#fff4c9'){ctx.font='900 '+n+'px "PingFang SC",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#542c21';ctx.lineWidth=4;ctx.strokeText(txt,x,y);ctx.fillStyle=color;ctx.fillText(txt,x,y)}
function actor(id,x,y,n,rot=0,flash=false){
let [sheet,cellId]=atlas(id);id=cellId;let a=imgs[sheet],u=a.naturalWidth/4;if(!u||!a.complete)return
ctx.fillStyle='#462c204f';ctx.beginPath();ctx.ellipse(x,y-2,n*.35,n*.068,0,0,Math.PI*2);ctx.fill()
ctx.save();ctx.translate(x,y);if(isTall)ctx.scale(1,860*720/(1280*650));ctx.rotate(rot);if(flash)ctx.filter='brightness(1.65)';ctx.drawImage(a,(id%4)*u+1,Math.floor(id/4)*u+1,u-2,u-2,-n/2,-n,n,n);ctx.restore()
}
function bar(p,y,col){let w=58;rect(p.x-w/2,y,w,7,3,'#4d2a23');rect(p.x-w/2+1,y+1,(w-2)*Math.max(0,p.hp/p.max),5,2,col)}
function paint(){
let t=performance.now()/1000;ctx.clearRect(0,0,1280,720)
haze(t);if(b.boost||b.shield)label((b.boost?'全队加速 '+Math.ceil(b.boost)+' 秒　':'')+(b.shield?'护盾 '+Math.ceil(b.shield)+' 秒':''),640,96,18);let target=b.mouse?cell(b.mouse):null
for(let r=0;r<b.rows;r++){
let y=cy(r),next=b.events.find(e=>e.c==null)
for(let c=0;c<cols;c++){
 let x=cx(c),hi=target?.ok&&target.r===r&&target.c===c
 let pin=b.events.find(e=>e.r===r&&e.c===c)
 if(pin){ctx.globalAlpha=.63;actor(-1-pin.k,x,y+37,74);ctx.globalAlpha=1;label('⚑ '+pin.w,x,y-36,18,'#ffde75');continue}
 if(b.pets.some(v=>v.r===r&&v.c===c)||b.monsters.some(z=>z.r===r&&Math.abs(z.x-x)<45))continue
 ctx.save();ctx.beginPath();ctx.ellipse(x,y+37,hi?45:13,hi?12:5,0,0,Math.PI*2)
 ctx.fillStyle=hi?(b.planning?'#79ecbaad':'#ffda64cd'):'#fff9df66';ctx.fill()
 ctx.strokeStyle=hi?'#ffffdf':'#71441155';ctx.lineWidth=hi?3:1.5;ctx.stroke()
 if(hi){ctx.globalAlpha=.7;actor(b.planning&&next?-1-next.k:b.sel,x,y+39,95)}
 ctx.restore()
}
let e=b.lv===1?(b.events[0]?.r===r&&b.events[0].c==null?b.events[0]:null):b.events.find(v=>v.r===r&&v.c==null)
if(b.started&&e&&e.t-b.elapsed<4&&!(b.lv===1&&b.monsters.length)&&!b.monsters.some(z=>z.r===r&&z.x>1100)){label('◀',1245+Math.sin(7*t)*5,y,30,'#ffbc49');label('来袭',1245,y+29,16)}
}
let base=Math.min(119,b.gap-6)
for(let p of b.pets){let y=cy(p.r),m=Math.max(0,p.anim)*3;actor(p.k,p.x+m*(p.k===7?80:10),y+base*.43-Math.sin(t*3+p.c)*2,base,m*.14+Math.sin(t*3+p.c)*.02);if(p.hp<p.max)bar(p,y-base*.52,'#94e262')}
for(let z of b.monsters){let n=base*Z[z.k][5],y=cy(z.r),a=z.ice>0?0:Math.sin(t*(z.bite?13:7)+z.x*.018)
actor(-1-z.k,z.x,y+base*.43-Math.abs(a)*5-(z.k===16?15+Math.sin(t*4)*8:z.k===20?Math.abs(a)*16:0),n,a*.075,z.flash>0);bar(z,y+base*.43-n*.95,'#ff8062')
if(z.ice>0||z.slow>0||z.shield>0)label(z.ice>0?'❄️':z.slow>0?'🍓':'☂️',z.x+34,y-32,24)}
for(let s of b.shots)label((s.k>=8?icons2[A[s.k][7].e]:['🍪','','','🍓','❄️','🌰','🫧'][s.k]),s.x,cy(s.r)-6+Math.sin(s.x*.021)*5,27)
if(b.drop)label('🎈🥖',b.drop.x,115+Math.sin(t*4)*6,33)
for(let a of b.fx){ctx.globalAlpha=Math.min(1,a.t*3);label(a.s,a.x,a.y);ctx.globalAlpha=1}
}
const prizes=[['🥖 热面包','立刻增加 100 面包'],['❄️ 冰晶','冻结场上僵尸 6 秒'],['❤️ 爱心','恢复一颗爱心'],['🛡️ 星光护盾','伙伴 10 秒内免受伤害'],['⚡ 活力果汁','全队行动加速 10 秒'],['🌿 治愈草','恢复所有伙伴的体力']]
const price=[60,100,150,120,120,110]
function bagView(){
 if(mode==='fight')b.paused=true
 pop('<h2>🎒 '+(mode==='fight'?'使用道具':'我的奖品')+'</h2><div class="small">可用积分 '+d.score+'　·　已用于家园 '+d.spent+'　·　卖出收入 '+d.sold+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;width:100%">'+prizes.map((a,i)=>'<div class="cream col" style="gap:8px"><h3>'+a[0]+' × '+d.bag[i]+'</h3><span class="small">'+a[1]+'</span>'+(mode==='fight'?btn('使用','usePrize('+i+')','gold compact'):btn('卖出 · '+price[i]+' 分 / 件','sell('+i+')','gold compact'))+'</div>').join('')+'</div><div class="small">'+(mode==='fight'?'战斗已暂停，用完道具后自动继续。':'卖出换积分，去建造家园买零件。')+'</div>'+btn(mode==='fight'?'回到战斗':'回到主界面','dismiss()'),840,mode==='fight'?resume:home)
}
function sell(i,n=1){
 if(!d.bag[i])return tip('没有库存了')
 n=Math.min(d.bag[i],Math.max(1,n))
 pop('<h2>卖出'+prizes[i][0]+'</h2><p class="small">库存 '+d.bag[i]+' 件　·　每件 '+price[i]+' 分</p><div class="row">'+btn('−','sell('+i+','+(n-1)+')','round cream')+'<h2 style="min-width:90px">'+n+'</h2>'+btn('+','sell('+i+','+(n+1)+')','round cream')+btn('全部','sell('+i+','+d.bag[i]+')')+'</div><div class="cream">得到 '+(price[i]*n)+' 分　·　剩余 '+(d.bag[i]-n)+' 件</div><div class="row">'+btn('取消','bagView()')+btn('确认卖出','trade('+i+','+n+')','gold')+'</div>',540,bagView)
}
function trade(i,n){
 if(mode!=='home'||n<1||n>d.bag[i])return
 d.bag[i]-=n;d.sold+=price[i]*n;d.score+=price[i]*n
 save();bagView();chord(622,880);tip('可用积分 +'+price[i]*n)
}
function usePrize(i){
if(!d.bag[i])return tip('奖品用完啦，过关可以获得')
if(i===0)b.bread+=100
if(i===1){if(!b.monsters.length)return tip('等僵尸出现再用');b.monsters.forEach(z=>z.ice=6)}
if(i===2){if(b.hp>=3)return tip('爱心已经满了');b.hp++}
if(i>=3&&!b.pets.length)return tip('先部署伙伴吧')
if(i===3){if(b.shield>0)return tip('护盾还在生效');b.shield=10}
if(i===4){if(b.boost>0)return tip('加速还在生效');b.boost=10}
if(i===5){if(!b.pets.some(p=>p.hp<p.max))return tip('伙伴体力都满了');b.pets.forEach(p=>p.hp=Math.max(p.hp,p.max))}
d.bag[i]--;save();resume();updateHud();chord(659,880);tip(prizes[i][1])
}
function end(win){
mode='result';let bonus=8+5*d.diff+Math.floor(b.score/100)
if(!win){chord(390,310,220);pop(spr(0,115)+'<h2>'+(b.hp===0?'小屋失守了':'还差 '+(b.goal-b.score)+' 分')+'</h2><p>本关 '+b.score+' / '+b.goal+' 分　·　击败 '+b.kills+' 只</p><p class="small">在左边放攻击伙伴，危急时使用铃铛和背包里的奖品。</p><div class="row">'+btn('回到主界面','home()')+btn('重新挑战','start()','gold')+'</div>',570,null);return}
let reward=(b.lv-1)%6,qty=b.hp===3?2:1
d.coins+=bonus;d.score+=b.score;d.stars+=b.hp;d.bag[reward]+=qty;d.stage++;d.xp++
let news=[]
if(d.xp>=need(d.lv)){
d.lv++;d.xp=0
news.push('升级啦！店长 Lv.'+d.lv)
let joined=drawNew(d.lv,d.lv<=5?2:1);news.push('<div class="row">'+joined.map(k=>'<span>'+spr(k,63)+A[k][0]+' · '+A[k][1]+'</span>').join('')+'</div>')
maps.forEach(m=>{if(m[2]===d.lv)news.push('新地图 · '+m[0])});Z.forEach(z=>{if(z[2]===d.lv)news.push('新对手 · '+z[0])})
}
save();chord(523,659,784,1046)
pop('<h2>第 '+b.lv+' 关 · 守护成功！</h2><h2 style="color:#b56116">'+b.score+' 分　<span class="small">目标 '+b.goal+' 分</span></h2><div>击败 '+b.kills+' 只　·　🪙 +'+bonus+'　·　⭐ +'+b.hp+'</div><div class="cream">'+prizes[reward][0]+' × '+qty+' 已放入背包<p class="small">'+prizes[reward][1]+'　·　满爱心奖励双份</p></div><div class="small">'+news.join('<br>')+'</div><div class="small">Lv.'+d.lv+'　升级进度 '+d.xp+' / '+need(d.lv)+'　·　还需 '+(need(d.lv)-d.xp)+' 关</div><div class="row">'+btn('选地图和伙伴','home()')+btn('下一关 ▶','team(true,true)','gold')+'</div>',655,null)
}
const object=(i,n=68,sheet=13)=>'<i class="sprite" style="width:'+n+'px;height:'+n+'px;background-image:url('+imgs[sheet].src+');background-position:'+((i%4)*100/3)+'% '+(Math.floor(i/4)*100/3)+'%;'+((sheet===11||sheet===19)?'border-radius:50%;':'')+'"></i>'
const portrait=(i,n)=>object(i%16,n,i<16?11:19),head=n=>d.human<0?spr(d.face,n):portrait(d.human,n)
const art=id=>'background-image:url('+imgs[id===4?14:12].src+');background-size:'+(id===4?'100% 100%':'200% 200%')+';background-position:'+(id%2?100:0)+'% '+(id>=2?100:0)+'%'
function people(){
 let html=Array.from({length:32},(_,i)=>btn(portrait(i,91),'d.human='+i+';save();home()','portrait '+(d.human===i?'on':''))).join('')
 pop('<h2>选择我的头像</h2><div class="small">32 款人物头像　·　点一下就能换上</div><div style="display:grid;grid-template-columns:repeat(8,99px);gap:13px">'+html+'</div><div class="row">'+btn('选择动物头像','faces()','gold')+btn('返回','home()')+'</div>',995,home)
}
function side(name,title,id,right='',exit='arcade()'){
 game.dataset.screen=name;mode=name;closePop();$('tip').textContent='';back.style.cssText=art(id)
 main.innerHTML='<div class="sideHeader">'+btn('‹ '+(exit==='home()'?'回主界面':'小游戏'),exit,'cream')+'<div class="plaque">'+title+'</div><div class="row">'+right+'</div></div><div id="stagebox"></div>'
}
let tabC=0,C
const gameC=[
 ['经营小店','配料烘焙，完成订单',0,()=>shop(),()=>object(7,128)],
 ['森林救援','拿到钥匙，过桥救伙伴',1,()=>rescue(),()=>spr(0,142)],
 ['星空翻翻乐','记住位置，翻出配对',2,()=>memory(),()=>object(12,128)],
 ['丰收果园','连片采摘，有限步数',3,()=>orchard(),()=>object(13,130)],
 ['山泉花园','旋转水渠，灌溉花田',4,()=>springGame(),()=>object(8,135,15)],
 ['钓鱼挑战','追踪游鱼，适时提竿',-5,fishC,'🎣'],
 ['矿洞寻宝','根据距离挖出宝石',-43,mineC,'💎'],
 ['动物跑酷','切换跑道，躲开障碍',4,runC,()=>spr(5,145)],
 ['萤火虫追踪','追逐金光，避开红虫',2,glowC,'✨'],
 ['山谷投篮','调角度和力度，投进篮筐',-48,hoopC,'🏀'],
 ['甜品合成','合并甜品，凑齐礼盒',0,cakeC,'🍰'],
 ['花田拼图','交换碎片，还原风景',-31,puzzleC,'🧩'],
 ['森林节拍','跟随音符，踩准节拍',-23,beatC,'🎵'],
 ['星星弹球','移动挡板，击碎彩砖',-39,brickC,'🌠'],
 ['解开风筝线','移动线轴，解开交叉',-20,knotC,'🪁'],
 ['牧场数独','推理每一格的动物',4,sudokuC,()=>spr(3,142)],
 ['彩珠密码','从提示中推断色序',-38,codeC,'🔐'],
 ['松果四子棋','与小松鼠对弈',3,fourC,'🔴'],
 ['天平侦探','称两次，找出重果子',1,scaleC,'⚖️'],
 ['幸运营地','权衡风险，抢先攒分',-7,diceC,'🎲']
]
const bgC=i=>i>=0?art(i):scenery(-1-i)
function arcade(page=tabC){
 tabC=page;C=null
 side('arcade','森林游乐场',4,'<div class="cream">可用积分 '+d.score+'</div>','home()')
 let tabs=['经典乐园','户外冒险','巧手工坊','益智对决']
 $('stagebox').innerHTML='<div class="abs col" style="width:100%;top:106px;gap:25px"><div class="row cTabs">'+tabs.map((n,i)=>btn(n+' · 5','arcade('+i+')',page===i?'gold':'cream')).join('')+'</div><div class="row gamesList" style="gap:19px">'+gameC.slice(page*5,page*5+5).map(([n,desc,artId,fn,img],i)=>btn('<div class="fill" style="'+bgC(artId)+'"></div><div class="artC">'+(typeof img==='function'?img():img)+'</div><span>'+n+'<small>'+desc+'</small></span>','launchC('+(page*5+i)+')','thumb')).join('')+'</div><div class="row">'+btn('‹','arcade('+(page+3)%4+')','cream round')+btn('建造家园','yard()','gold')+btn('金币换补给','supplies()','cream')+btn('›','arcade('+(page+1)%4+')','cream round')+'</div><div class="notice">共 20 款小游戏　·　第 '+(page+1)+' / 4 页　·　赢取积分和道具</div></div>'
}
function launchC(i){tabC=Math.floor(i/5);gameC[i][3]()}
const goldC=(s,cmd)=>btn(s,cmd,'gold big'),rowC=h=>'<div class="row">'+h+'</div>',gridC=(n,w,h,content,gap=8)=>'<div class="cGrid" style="grid-template-columns:repeat('+n+','+w+'px);grid-auto-rows:'+h+'px;gap:'+gap+'px">'+content+'</div>',cellC=(s,f,on=false,extra='')=>'<button class="cCell '+(on?'on':'')+'" onclick="'+f+'" '+extra+'>'+s+'</button>',bannerC=t=>'<div class="cBanner"><span class="notice">'+t+'</span></div>',actionC=t=>'<div class="cAction">'+t+'</div>',seriesC=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),fieldC=h=>$('fieldC').innerHTML=h,statC=h=>$('statC').innerHTML=h,ctrlC=h=>$('ctrlC').innerHTML=h
function beginC(i,help,style,model={}){
 let g=gameC[i]
 side('miniC',g[0],g[2]<0?4:g[2],btn('重新开始','launchC('+i+')','cream compact'))
 back.style.cssText=bgC(g[2])
 C={i,...model};main.querySelector('#stagebox').innerHTML='<div class="cGame"><div id="fieldC" style="'+style+'"></div><div class="shopCard col" id="infoC"><h3>'+g[1]+'</h3><p>'+help+'</p><div class="badge" id="statC"></div><div class="col" id="ctrlC"></div><div class="small">过关奖励　积分 +180 起<br>'+prizes[i%6][0]+' × 1</div></div></div>';return C
}
function doneC(win,words,bonus=0){
 if(mode!=='miniC')return
 let i=C.i
 if(win)resultMini(gameC[i][0]+' · 成功！',words,180+bonus,i%6,'launchC('+i+')')
 else {mode='miniEnd';pop('<h2>再试一次吧</h2><p class="small">'+words+'</p>'+rowC(btn('小游戏','arcade()')+btn('重新挑战','launchC('+i+')','gold')),560,arcade)}
}
function loopC(fn){
 const s=C;let last=performance.now()
 function frame(now){if(mode!=='miniC'||C!==s)return;let dt=Math.max(0,Math.min(.045,(now-last)/1000));last=now;if(!document.hidden&&!over.innerHTML)fn(dt);if(mode==='miniC'&&C===s)requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
}
function pointC(e){let r=$('fieldC').getBoundingClientRect();return {x:(e.clientX-r.left)*800/r.width-6,y:(e.clientY-r.top)*550/r.height-6}}
const markC=(x,y,t,sz=46)=>'<div class="cMark" style="left:'+x+'px;top:'+y+'px;font-size:'+sz+'px">'+t+'</div>'
function fishC(){
 let s=beginC(5,'鱼游进金色光圈时点「提竿」。每次提竿后鱼会加快，光圈也会移动。六次机会钓到三条就过关。','background:linear-gradient(#89e7ed,#249ccb 45%,#173777)',{time:0,x:70,zone:395,n:0,got:0,wait:0})
 fieldC('<div style="position:absolute;inset:0;background:repeating-radial-gradient(ellipse at top,#fff1 0 3px,transparent 5px 54px)"></div>'+bannerC('等鱼游进金圈再提竿')+markC(90,103,spr(1,135))+markC(668,481,'🪸',116)+markC(110,478,'🌿',90)+'<div id="zoneC" style="position:absolute;top:104px;height:255px;border-left:3px solid white"><div style="position:absolute;bottom:-26px;left:-73px;width:144px;height:144px;border-radius:50%;border:6px solid #ffe778;background:#ffffad26;box-shadow:0 0 19px #ffef9e"></div><div style="position:absolute;bottom:15px;left:-22px;font-size:38px">🪝</div></div><div id="fishC" class="cMark" style="font-size:76px"></div><div id="msgC" class="cAction notice" style="margin:auto;width:max-content">准备好鱼竿啦</div>')
 ctrlC(goldC('提竿','catchC()'));fishStat()
 loopC(dt=>{s.time+=dt;s.wait-=dt;s.x=395-327*Math.cos(s.time*(1.15+s.n*.15));let el=$('fishC');el.style.left=s.x+'px';el.style.top=315+Math.sin(s.time*6)*12+'px';el.style.transform='translate(-50%,-50%) scaleX('+(Math.sin(s.time*(1.15+s.n*.15))>0?-1:1)+')';el.textContent=['🐠','🐟','🐡'][s.n%3];$('zoneC').style.left=s.zone+'px'})
}
function fishStat(){statC('钓到 '+C.got+' / 3 条　剩 '+(6-C.n)+' 竿')}
function catchC(){let s=C;if(s.wait>0)return;let ok=Math.abs(s.x-s.zone)<=72;s.wait=.4;s.n++;if(ok){s.got++;chord(520,760)}else sound(190);$('msgC').textContent=ok?'钓到啦！':'差一点，瞄准金圈中心';fishStat();s.zone=rand([190,320,475,600].filter(x=>Math.abs(x-s.zone)>100));s.time=0;if(s.got>=3||s.n===6)doneC(s.got>=3,'用了 '+s.n+' 竿，钓到 '+s.got+' 条鱼。',(6-s.n)*35)}
function mineC(){
 beginC(6,'点土块挖宝。数字是到最近一颗未挖宝石的格数，只算上下左右。找到一颗后，所有数字会更新。','background:linear-gradient(#352641,#794735)',{gems:new Set(mix(Array.from({length:36},(_,i)=>i)).slice(0,4)),open:new Map(),left:17})
 mineDraw()
}
function distC(i,j){return Math.abs(i%6-j%6)+Math.abs(Math.floor(i/6)-Math.floor(j/6))}
function mineDraw(){let s=C;statC('宝石 '+(4-s.gems.size)+' / 4　剩 '+s.left+' 镐');fieldC(gridC(6,99,76,seriesC(36,i=>{
 let v=s.open.has(i)?s.open.get(i)?'💎':Math.min(...Array.from(s.gems,j=>distC(i,j))):'⛰️'
 return cellC(v,'digC('+i+')',v===1,s.open.has(i)?'disabled':'style="background:linear-gradient(#bf834b,#864a32)"')})))}
function digC(i){let s=C;if(s.open.has(i))return;let hit=s.gems.delete(i);s.open.set(i,hit);s.left--;sound(hit?890:260);if(!s.gems.size||!s.left)return doneC(!s.gems.size,'找到了 '+(4-s.gems.size)+' 颗宝石。',s.left*10);mineDraw()}
function runC(){
 let s=beginC(7,'点跑道，或用上下键换道。避开树桩和石头，尽量吃草莓。坚持 22 秒且吃到 5 颗即可过关。','background:linear-gradient(#749e46,#bedd79)',{lane:1,hp:3,fruit:0,time:0,next:0,list:[],playing:false})
 fieldC(seriesC(3,i=>'<div style="position:absolute;left:0;right:0;height:137px;top:'+(55+i*148)+'px;border-block:3px dashed #fff4bb99;background:#ffdf8f99"></div>')+'<div id="runStuff"></div>')
 $('fieldC').onpointerdown=e=>s.lane=Math.min(2,Math.max(0,Math.floor((pointC(e).y-50)/148)))
 ctrlC(goldC('出发','C.playing=true;ctrlC(rowC(btn("↑","moveRun(-1)")+btn("↓","moveRun(1)")))'.replaceAll('"',"'")))
 runDraw()
 loopC(dt=>{if(!s.playing)return;s.time+=dt;s.next-=dt
 if(s.next<=0){let lanes=mix([0,1,2]);s.list.push({x:835,l:lanes[0],berry:true},{x:835,l:lanes[1]});if(s.time>9)s.list.push({x:835,l:lanes[2]});s.next=1.43-s.time*.024}
 for(let a of s.list){a.x-=dt*(240+s.time*7);if(!a.hit&&Math.abs(a.x-121)<40&&s.lane===a.l){if(a.berry){s.fruit++;sound(780)}else{s.hp--;sound(160)}a.hit=true}}
 s.list=s.list.filter(a=>!a.hit&&a.x>-40);runDraw()
 if(s.hp<=0||s.time>=22)doneC(s.hp>0&&s.fruit>=5,'跑了 '+Math.min(22,Math.floor(s.time))+' 秒，收集 '+s.fruit+' 颗草莓。',s.fruit*8)
 })
}
function moveRun(v){C.lane=Math.max(0,Math.min(2,C.lane+v))}
function runDraw(){let s=C;statC('❤️ × '+s.hp+'　🍓 '+s.fruit+' / 5　'+Math.ceil(22-s.time)+' 秒');$('runStuff').innerHTML=markC(121,122+s.lane*148+Math.sin(s.time*16)*5,spr(5,111))+s.list.map(a=>markC(a.x,122+a.l*148,a.berry?'🍓':a.l===1?'🪨':'🪵',61)).join('')}
function glowC(){
 let s=beginC(8,'点移动的金色萤火虫，别点红色的。每点错一只扣 2 分。18 秒内拿到 16 分。','background:linear-gradient(#191941bb,#153437bb);'+art(2),{t:0,points:0,bugs:[],go:false})
 fieldC('<div class="fill" style="background:#09133562"></div><div id="fireflies"></div>'+bannerC('金色 +1　红色 −2'));ctrlC(goldC('入夜追光','startGlow()'));statC('目标 16 分　18 秒')
 loopC(dt=>{if(!s.go)return;s.t+=dt;statC('得分 '+s.points+'　剩 '+Math.ceil(18-s.t)+' 秒');s.bugs.forEach((a,i)=>{let el=$('bug'+i);el.style.left=(a.x+52*Math.cos(s.t*a.v+a.p))+'px';el.style.top=(a.y+42*Math.sin(s.t*a.v*1.4+a.p))+'px'});if(s.t>=18||s.points>=16)doneC(s.points>=16,'追光得分 '+s.points+'。',Math.floor((18-s.t)*9))})
}
function newBug(i){return {x:75+(i%4)*168+Math.random()*70,y:142+Math.floor(i/4)*218+Math.random()*75,v:1.6+Math.random()*1.8,p:Math.random()*6,bad:false}}
function startGlow(){let s=C;s.go=true;ctrlC('追着金光点！');s.bugs=Array.from({length:8},(_,i)=>newBug(i));mix(s.bugs).slice(0,3).forEach(b=>b.bad=true);redrawBugs()}
function redrawBugs(){$('fireflies').innerHTML=C.bugs.map((a,i)=>'<button id="bug'+i+'" class="cGlow" style="left:'+a.x+'px;top:'+a.y+'px" onclick="tapBug('+i+')">'+(a.bad?'🔴':'🌟')+'</button>').join('')}
function tapBug(i){let s=C,hit=s.bugs[i];s.points+=hit.bad?-2:1;sound(hit.bad?160:680);let other=rand(s.bugs.filter(b=>b.bad!==hit.bad));other.bad=hit.bad;s.bugs[i]=newBug(i);s.bugs[i].bad=!hit.bad;redrawBugs()}
function hoopC(){
 let s=beginC(9,'调节抛球角度和力度，观察虚线预测的落点。篮球从上往下穿过篮筐才算进球。六投三中即可过关。','background:linear-gradient(#7cc8f6,#ffe0ae 82%,#ba7541 82%)',{x:569,y:250,t:0,n:0,in:0,flight:false})
 ctrlC('<label>角度 <b id="aVal"></b>°<br><input id="angleC" type="range" min="28" max="78" value="52" style="width:275px"></label><label>力度 <b id="pVal"></b><br><input id="powerC" type="range" min="47" max="98" value="72" style="width:275px"></label>'+goldC('投球','shootC()'))
 hoopDraw()
 for(let el of [$('angleC'),$('powerC')])el.oninput=()=>{if(!s.flight)hoopDraw()}
 loopC(dt=>{if(!s.flight)return;let old=ballPos(s.t);s.t+=dt*1.5;let a=ballPos(s.t);hoopDraw();let good=old.y<s.y&&a.y>=s.y&&Math.abs(a.x-s.x)<47
 if(good||a.y>480||a.x>820){s.flight=false;s.n++;if(good){s.in++;chord(620,820)}else sound(180);tip(good?'空心入筐！':'试试调整角度或力度');s.t=0
 if(s.in>=3||s.n===6)return doneC(s.in>=3,s.n+' 次投篮，命中 '+s.in+' 球。',(6-s.n)*40)
 if(good){s.x=rand([465,570,658]);s.y=rand([210,265,315])}hoopDraw()}})
}
function ballPos(t){let s=C;return {x:102+s.vx*t,y:394-s.vy*t+345*t*t}}
function shootC(){if(!C.flight){C.flight=true;C.t=0;sound(410)}}
function hoopDraw(){let s=C;if(!s.flight){let a=+$('angleC').value,p=+$('powerC').value;$('aVal').textContent=a;$('pVal').textContent=p;s.vx=p*10*Math.cos(a*Math.PI/180);s.vy=p*10*Math.sin(a*Math.PI/180)}
 let dot=ballPos(s.t);statC('命中 '+s.in+' / 3　剩 '+(6-s.n)+' 球')
 fieldC('<svg width="788" height="538"><path d="M'+(s.x+65)+' 445V'+(s.y-93)+'" stroke="#734532" stroke-width="13"/><path d="M'+(s.x-49)+' '+s.y+'l19 63h60l19 -63Z" fill="#ffffff66" stroke="white" stroke-width="5" stroke-dasharray="8 4"/><path d="M'+(s.x-55)+' '+s.y+'h120" stroke="#d34a20" stroke-width="10"/>'+seriesC(27,i=>{let p=ballPos(i*.063);return p.y>440?'':'<circle cx="'+p.x+'" cy="'+p.y+'" r="4" fill="white"/>'})+'</svg>'+markC(85,450,spr(0,123))+markC(dot.x,dot.y,'🏀',45))}
const sweetsC=['🍓','🍪','🧁','🍰','🎂']
function cakeC(){
 beginC(10,'点两个相同的甜品，合成下一级。按下方顺序升级，最后同时留下三款指定甜品各一个。','background:linear-gradient(#ffdbc5,#e69794)',{a:mix([0,0,0,0,0,0,0,0,1,1,1,1,1,1,2,2]),sel:-1,h:[]})
 ctrlC('<div style="font-size:23px">🍓 › 🍪 › 🧁 › 🍰 › 🎂</div>'+btn('撤销上一步','undoCake()'));drawCake()
}
function drawCake(){let s=C;statC('礼盒目标　🧁 + 🍰 + 🎂')
 fieldC(gridC(4,143,112,s.a.map((v,i)=>v<0?'<div style="border:2px dashed #fff7;border-radius:20px"></div>':cellC('<div style="font-size:62px">'+sweetsC[v]+'</div><small>第 '+(v+1)+' 级</small>','mergeCake('+i+')',s.sel===i)).join(''),12))}
function mergeCake(i){let s=C,j=s.sel;if(j===i)s.sel=-1;else if(j<0||s.a[i]!==s.a[j]){if(j>=0)tip('选两个相同的甜品');s.sel=i}else{s.h.push(s.a.slice());s.a[j]=-1;s.a[i]++;s.sel=-1;chord(456,610+s.a[i]*60)}drawCake()
 if([2,3,4].every(k=>s.a.includes(k))&&s.a.filter(k=>k>=0).length===3)doneC(true,'三款甜品都装进礼盒了！',60)}
function undoCake(){if(C.h.length){C.a=C.h.pop();C.sel=-1;drawCake()}}
function puzzleC(){
 let s=beginC(11,'先看右边的原图，再点两块碎片让它们交换位置。小绿点表示位置正确，最多交换 10 次。','background:#6f462e',{a:mix([0,1,2,3,4,5,6,7,8]),left:10})
 if(s.a.every((k,i)=>i===k))s.a.reverse()
 ctrlC('<div style="width:292px;height:156px;border-radius:13px;'+art(4)+'"></div>');puzzleDraw()
}
function puzzleDraw(){let s=C;let count=s.a.filter((k,i)=>k===i).length
 statC('归位 '+count+' / 9　可换 '+s.left+' 次')
 fieldC(gridC(3,256,171,s.a.map((k,i)=>'<button aria-label="风景碎片 '+(i+1)+'" style="position:relative;background-image:url('+imgs[14].src+');background-size:300% 300%;background-position:'+k%3*50+'% '+Math.floor(k/3)*50+'%;border-radius:9px;'+(s.sel===i?'box-shadow:inset 0 0 0 7px #ffdc45;':'')+'" onclick="swapTile('+i+')">'+(k===i?'<i style="position:absolute;top:9px;right:9px;width:14px;height:14px;border:2px solid white;background:#4ec555;border-radius:50%"></i>':'')+'</button>').join(''),5))
 if(count===9||!s.left)doneC(count===9,count+' 块碎片放对了位置。',s.left*12)}
function swapTile(i){let s=C,j=s.sel;if(j==null)s.sel=i;else{if(i!==j){[s.a[i],s.a[j]]=[s.a[j],s.a[i]];s.left--;sound(540)}s.sel=null}puzzleDraw()}
function beatC(){
 let s=beginC(12,'等音符落入底部金线，再按对应的彩色按钮或键盘 A、S、D。共 20 个音符，命中 14 个过关。','background:linear-gradient(#20193b,#4a398a)',{t:0,hit:0,chain:0,max:0,go:false,notes:Array.from({length:20},(_,i)=>({l:Math.floor(Math.random()*3),t:1.9+i*.6+(i%5===3?-.14:0)}))})
 fieldC(seriesC(3,i=>'<div style="position:absolute;left:'+(115+i*188)+'px;top:0;bottom:0;width:180px;background:'+['#fb87ae33','#5de6ff33','#cbf87933'][i]+'"></div>')+'<div style="position:absolute;top:365px;height:6px;width:100%;background:#ffd95c;box-shadow:0 0 22px #ff0"></div><div id="notes"></div>'+actionC(['A','S','D'].map((n,i)=>'<button class="cream big" style="width:174px;background:'+['#ffb5c8','#96eafb','#cfff98'][i]+'" onpointerdown="hitBeat('+i+')">'+n+'</button>').join('')))
 ctrlC(goldC('开始演奏','C.go=true;ctrlC(\'跟上节奏！\')'));statC('准备　0 / 20')
 loopC(dt=>{if(!s.go)return;s.t+=dt;let html=''
 for(let n of s.notes){if(n.done)continue;let delta=n.t-s.t;if(delta<-.19){n.done=true;s.chain=0;continue}
 if(delta<=.035&&!n.sound){n.sound=true;sound([523,659,784][n.l],.12,.043)}if(delta<1.5)html+=markC(205+n.l*188,368-delta*260,'<div style="width:96px;border-radius:26px;color:#362856;text-align:center;background:'+['#ffb5c8','#96eafb','#cfff98'][n.l]+'">♫</div>',39)}
 $('notes').innerHTML=html;statC('命中 '+s.hit+' / 20　连击 '+s.chain)
 if(s.t>13.7)doneC(s.hit>=14,'命中 '+s.hit+' 个音符，最高连击 '+s.max+'。',s.max*6)
 })
}
function hitBeat(k){let s=C;if(!s.go)return;let n=s.notes.find(v=>!v.done&&Math.abs(v.t-s.t)<=.19);if(n&&n.l===k){n.done=true;s.hit++;s.chain++;s.max=Math.max(s.chain,s.max);sound([523,659,784][k],.27,.08)}else{if(n)n.done=true;s.chain=0;sound(170)}}
function brickC(){
 let s=beginC(13,'鼠标或手指在场内左右移动挡板，把小球弹回去。三颗球内击碎全部 18 块彩砖。','background:linear-gradient(#172345,#58439a)',{x:394,y:444,vx:198,vy:-302,p:394,hp:3,go:false,bricks:new Set(Array.from({length:18},(_,i)=>i))})
 $('fieldC').onpointermove=$('fieldC').onpointerdown=e=>s.p=Math.max(92,Math.min(696,pointC(e).x))
 ctrlC(goldC('发球','serveBall()'));brickDraw()
 loopC(dt=>{if(!s.go){if(!s.hold){s.x=s.p;brickDraw()}return}
 for(let sub=0;sub<3;sub++){s.x+=s.vx*dt/3;s.y+=s.vy*dt/3
 if(s.x<13&&s.vx<0||s.x>775&&s.vx>0)s.vx*=-1
 if(s.y<13&&s.vy<0)s.vy*=-1
 if(s.y>=455&&s.y<=478&&s.vy>0&&Math.abs(s.x-s.p)<103){s.vy=-Math.min(440,Math.abs(s.vy)+10);s.vx=(s.x-s.p)*4; if(Math.abs(s.vx)<65)s.vx=s.vx<0?-65:65;sound(340)}
 for(let i of s.bricks){let x=94+(i%6)*120,y=61+Math.floor(i/6)*55
 if(Math.abs(s.x-x)<66&&Math.abs(s.y-y)<33){s.bricks.delete(i);s.vy*=-1;sound(690+i*12);break}}
 if(!s.bricks.size)return doneC(true,'所有星砖都收集到了！',s.hp*35)
 if(s.y>557){s.hp--;if(!s.hp)return doneC(false,'击碎了 '+(18-s.bricks.size)+' 块彩砖。');s.go=false;s.y=444;s.vy=-302;s.vx=198;ctrlC(goldC('再发一球','serveBall()'));break}
 }brickDraw()})
}
function serveBall(){C.go=true;C.hold=false;ctrlC(btn('暂停','C.go=false;C.hold=true;ctrlC(goldC(\'继续\',\'serveBall()\'))'));sound(420)}
function brickDraw(){let s=C;statC('剩 '+s.hp+' 球　彩砖 '+s.bricks.size+' 块')
 if(!$('ballC')||s.count!==s.bricks.size){s.count=s.bricks.size;fieldC([...s.bricks].map(i=>'<div style="position:absolute;top:'+(40+Math.floor(i/6)*55)+'px;left:'+(40+i%6*120)+'px;width:108px;height:42px;background:'+['#ff9b9b','#ffdb71','#8ce7d6'][Math.floor(i/6)]+';border-radius:12px;box-shadow:0 5px #0003;text-align:center;line-height:42px">★</div>').join('')+'<div id="padC" style="width:184px;height:20px;position:absolute;top:470px;background:#f9b558;border-radius:15px;border:3px solid #fff4bc"></div><div id="ballC" style="position:absolute;width:26px;height:26px;border-radius:50%;background:white;box-shadow:0 0 14px #ffff95"></div>')}
 $('padC').style.left=s.p-92+'px';$('ballC').style.left=s.x-13+'px';$('ballC').style.top=s.y-13+'px'}
function knotC(){
 let s=beginC(14,'点选一个线轴，再点另一只交换位置。所有线都互不交叉时过关。红线是有交叉的线。','background:linear-gradient(#a5dded,#fff3bf)',{a:mix([0,1,2,3,4,5,6,7]),left:8,sel:null})
 if(s.a.every((v,i)=>[1,7].includes(Math.abs(v-s.a[(i+1)%8]))))s.a=[0,4,2,6,1,7,3,5]
 knotDraw()
}
function knotDraw(){let s=C,pts=s.a.map(v=>[394+320*Math.cos(v*Math.PI/4),270+210*Math.sin(v*Math.PI/4)]),bad=new Set(),count=0
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){
 let a=s.a[i],b=s.a[(i+1)%8],c=s.a[j],e=s.a[(j+1)%8];if(new Set([a,b,c,e]).size<4)continue
 let between=x=>x>Math.min(a,b)&&x<Math.max(a,b)
 if(between(c)!==between(e)){count++;bad.add(i);bad.add(j)}}
 statC('交叉 '+count+' 处　剩 '+s.left+' 次')
 fieldC('<svg width="788" height="538">'+pts.map(([x,y],i)=>'<line x1="'+x+'" y1="'+y+'" x2="'+pts[(i+1)%8][0]+'" y2="'+pts[(i+1)%8][1]+'" stroke-width="6" stroke="'+(bad.has(i)?'#e55c4a':'#34857b')+'"/>').join('')+'</svg>'+pts.map(([x,y],i)=>'<button class="round '+(s.sel===i?'gold':'cream')+'" style="position:absolute;left:'+(x-27)+'px;top:'+(y-27)+'px" onclick="knotPick('+i+')">🧵</button>').join(''))
 if(!count||!s.left)doneC(!count,'还剩 '+count+' 处交叉。',s.left*10)}
function knotPick(i){let s=C,j=s.sel;if(j==null)s.sel=i;else{if(i!==j){[s.a[i],s.a[j]]=[s.a[j],s.a[i]];s.left--;sound(540)}s.sel=null}knotDraw()}
const farmIds=[0,1,3,8]
function sudokuC(){
 let perm=mix([0,1,2,3]),answer=Array.from({length:16},(_,i)=>perm[(i%4+Math.floor(i/4)*2+Math.floor(i/8))%4])
 let a=answer.slice(),blanks=0
 for(let i of mix(Array.from({length:16},(_,i)=>i))){
 let old=a[i];a[i]=-1
 let q=a.slice(),progress=true
 while(progress){progress=false;for(let j=0;j<16;j++)if(q[j]<0){let can=[0,1,2,3].filter(k=>!q.some((v,l)=>v===k&&sameC(j,l)));if(can.length===1){q[j]=can[0];progress=true}}}
 if(q.includes(-1))a[i]=old;else if(++blanks===10)break}
 beginC(15,'每行、每列、每个四色方块里的四只动物各出现一次。点空格选位置，再点右边的动物。最多填错三次。'.replace('四色方块','2 × 2 方块'),'background:#608753',{answer,a,sel:a.indexOf(-1),life:3})
 ctrlC('<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+farmIds.map((v,i)=>btn(spr(v,74),'farmPick('+i+')','cream compact')).join('')+'</div>');farmDraw()
}
function sameC(i,j){return i%4===j%4||(i>>2)===(j>>2)||(i>>3)===(j>>3)&&Math.floor(i%4/2)===Math.floor(j%4/2)}
function farmDraw(){let s=C;statC('待填 '+s.a.filter(x=>x<0).length+' 格　❤️ × '+s.life)
 fieldC(gridC(4,132,119,s.a.map((k,i)=>cellC(k<0?'·':spr(farmIds[k],98),'C.sel='+i+';farmDraw()',i===s.sel,(k<0?'':'disabled ')+(s.sel===i?'':'style="background:'+(((i>>3)+Math.floor(i%4/2))%2?'#d3eab2':'#ffebbe')+'"'))).join('')))}
function farmPick(k){let s=C;if(s.answer[s.sel]===k){s.a[s.sel]=k;s.sel=s.a.indexOf(-1);sound(680)}else{s.life--;tip('再检查这一行、一列和小方块');sound(170)}farmDraw();if(s.sel<0||!s.life)doneC(s.sel<0,'牧场还剩 '+s.a.filter(v=>v<0).length+' 个空位。',s.life*25)}
const gemsC=['🔴','🟡','🟢','🔵','🟣','⚪']
function codeC(){
 beginC(16,'猜四颗不同颜色的珠子和顺序。每次猜完，绿色数字表示位置正确，橙色表示颜色对但位置错。共 7 次。','background:linear-gradient(#291f4e,#695589)',{secret:mix([0,1,2,3,4,5]).slice(0,4),pick:[],log:[]})
 codeDraw()
}
function codeDraw(){let s=C;statC('剩余 '+(7-s.log.length)+' 次')
 fieldC(gridC(1,670,61,seriesC(7,i=>{let a=s.log[i];return '<div class="row cPad" style="justify-content:space-around"><b>第 '+(i+1)+' 次</b><span style="font-size:29px;min-width:224px">'+(a?a.pick:i===s.log.length?s.pick:[]).map(k=>gemsC[k]).join('　')+'</span>'+(a?'<b style="color:#24754d">对位 '+a.hit+'</b><b style="color:#b65723">错位 '+a.mis+'</b>':'<span>　·　·　·　·　</span>')+'</div>'})))
 ctrlC('<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:9px">'+gemsC.map((g,k)=>btn(g,'chooseGem('+k+')',s.pick.includes(k)?'gold':'cream')).join('')+'</div>'+rowC(btn('撤回','C.pick.pop();codeDraw()')+btn('试密码','tryCode()','gold')))
}
function chooseGem(k){let a=C.pick;if(a.includes(k))a.splice(a.indexOf(k),1);else if(a.length<4)a.push(k);codeDraw()}
function tryCode(){let s=C;if(s.pick.length<4)return tip('选满四种颜色')
 let hit=s.pick.filter((k,i)=>s.secret[i]===k).length,mis=s.pick.filter(k=>s.secret.includes(k)).length-hit
 s.log.push({pick:s.pick,hit,mis});s.pick=[];codeDraw();if(hit===4||s.log.length>=7)doneC(hit===4,'正确顺序是 '+s.secret.map(k=>gemsC[k]).join(' '),(7-s.log.length)*25)}
function fourC(){
 beginC(17,'你先手，点一列落下红棋子。横、竖或斜着连成四颗就赢。记得拦住松鼠的黄棋。','background:#276c8a',{a:Array(42).fill(0),last:-1})
 ctrlC(spr(5,112));drawFour()
}
function fourSlot(col){for(let i=35+col;i>=0;i-=7)if(!C.a[i])return i;return -1}
function lineFour(i,k){return [[0,1],[1,0],[1,1],[1,-1]].some(([r,c])=>{let n=1;for(let sign of [-1,1]){let y=Math.floor(i/7),x=i%7;while(true){x+=sign*c;y+=sign*r;if(x<0||x>6||y<0||y>5||C.a[y*7+x]!==k)break;n++}}return n>=4})}
function drawFour(){let s=C;statC('🔴 你　　🟡 小松鼠');fieldC(gridC(7,85,75,s.a.map((k,i)=>'<button aria-label="第 '+(i%7+1)+' 列" onclick="dropFour('+i%7+')" style="border-radius:50%;background:'+['#164260','#ff5a55','#ffdc4c'][k]+';box-shadow:inset 0 6px 0 #0003,0 3px #fff5;outline:'+(s.last===i?'4px solid white':'none')+'"></button>').join(''),11))}
function dropFour(col){let s=C,i=fourSlot(col);if(i<0)return tip('这列已经满了')
 s.last=i;s.a[i]=1;drawFour();sound(580)
 if(lineFour(i,1))return doneC(true,'红棋抢先连成了四颗！',120)
 let choices=[3,2,4,5,1,0,6].map(fourSlot).filter(v=>v>=0)
 if(!choices.length)return doneC(false,'本局平手。')
 let j=choices.find(j=>lineFour(j,2))??choices.find(j=>lineFour(j,1))??rand(choices.slice(0,4))
 s.last=j;s.a[j]=2;drawFour();if(lineFour(j,2)||!s.a.includes(0))doneC(false,lineFour(j,2)?'黄棋连成了四颗。':'本局平手。')}
function scaleC(){
 beginC(18,'9 个苹果里有一个更重。点苹果切换左盘、右盘和桌面。两盘数量要相同，最多称两次，再选出重苹果。','background:linear-gradient(#614131,#ad7747)',{heavy:Math.floor(Math.random()*9),a:Array(9).fill(0),log:[],guess:false})
 scaleDraw()
}
function scaleDraw(){let s=C;statC('剩余称重 '+(2-s.log.length)+' 次')
 fieldC(gridC(3,177,145,s.a.map((v,i)=>cellC('<b>'+(i+1)+'</b>'+object(14,66)+'<small>'+['桌面','左盘','右盘'][v]+'</small>','scalePick('+i+')',v===1,v===2?'style="background:#ace2ed"':'')).join(''),15))
 ctrlC(s.log.map(n=>'<div class="small">'+n+'</div>').join('')+(s.guess?'<b>请点你认为最重的苹果</b>'+btn('返回称重','C.guess=false;scaleDraw()'):rowC(btn('称一下','weighC()','mint')+btn('选答案','C.guess=true;scaleDraw()','gold'))))}
function scalePick(i){let s=C;if(s.guess)return doneC(s.heavy===i,'重苹果是 '+(s.heavy+1)+' 号。',(2-s.log.length)*35+40);s.a[i]=(s.a[i]+1)%3;scaleDraw()}
function weighC(){let s=C;if(s.log.length>=2)return tip('称重机会用完啦，请选答案');let get=v=>s.a.map((k,i)=>k===v?i+1:0).filter(Boolean),a=get(1),b=get(2);if(!a.length||a.length!==b.length)return tip('两盘要放同样多的苹果')
 s.log.push(a.join('、')+' '+['＝','＞','＜'][s.a[s.heavy]]+' '+b.join('、')+'　'+['一样重','左盘重','右盘重'][s.a[s.heavy]]);s.a.fill(0);s.guess=s.log.length===2;scaleDraw();sound(550)}
function diceC(){
 beginC(19,'和白兔轮流掷骰，先攒满 35 分获胜。每次掷到 2 至 6 可继续或收分。掷出 1 就丢掉本轮未收的分数，轮到对方。','background:linear-gradient(#18504a,#439c73)',{me:0,bot:0,round:0,face:0,turn:0,log:'你先掷骰子'})
 diceDraw()
}
function diceDraw(){let s=C;statC('我方 '+s.me+' 分　白兔 '+s.bot+' 分')
 fieldC(bannerC(s.log)+markC(151,235,head(131))+markC(634,235,spr(0,152))+markC(394,230,'<div class="cPad" style="width:155px;text-align:center;font-size:110px;line-height:130px">'+(s.face?'⚀⚁⚂⚃⚄⚅'[s.face-1]:'🎲')+'</div>')+markC(394,404,'<div class="cream" style="white-space:nowrap">'+(s.turn?'白兔':'你')+'本轮暂存 '+s.round+' 分</div>'))
 ctrlC(s.turn?'白兔思考中…':rowC(btn('掷骰子','rollC(false)','gold')+btn('收分','rollC(true)')))}
function rollC(bank,cpu=false){let s=C;if(!!s.turn!==cpu)return
 let name=cpu?'白兔':'你'
 if(bank){if(!s.round)return tip('先掷一次骰子');s[cpu?'bot':'me']+=s.round;s.log=name+'收下 '+s.round+' 分';s.round=0;s.turn=1-s.turn}
 else{s.face=1+Math.floor(Math.random()*6);s.log=name+'掷出 '+s.face;if(s.face===1){s.log+='，本轮清零';s.round=0;s.turn=1-s.turn}else s.round+=s.face}
 sound(250+s.face*60);diceDraw()
 if(s.me>=35||s.bot>=35)return doneC(s.me>=35,'你 '+s.me+' 分，白兔 '+s.bot+' 分。',45)
 if(s.turn)setTimeout(()=>{if(C===s&&mode==='miniC')rollC(s.round>=11||s.bot+s.round>=35,true)},710)}
addEventListener('keydown',e=>{
 if(mode!=='miniC'||e.repeat||over.innerHTML)return
 let k=e.key.toLowerCase()
 if(C.i===7&&['arrowup','arrowdown'].includes(k)){e.preventDefault();moveRun(k==='arrowup'?-1:1)}
 if(C.i===12&&['a','s','d'].includes(k)){e.preventDefault();hitBeat(['a','s','d'].indexOf(k))}
 if(C.i===5&&e.code==='Space'){e.preventDefault();catchC()}
})

let spring
const spinPipe=m=>((m<<1)&15)|(m>>3)
function springGame(level=1){
 const cols=level+4,rows=5,N=cols*rows
 let path,links,goal
 for(let attempt=0;attempt<100;attempt++){
  path=[cols*2];goal=cols*3-1
  function search(i){
   if(i===goal)return path.length>=cols+4&&path.length<=cols*3
   if(path.length>=cols*3)return false
   for(let j of mix([i-1,i+1,i-cols,i+cols])){
    if(j<0||j>=N||Math.abs(i%cols-j%cols)>1||path.includes(j))continue
    path.push(j);if(search(j))return true;path.pop()
   }return false
  }
  if(search(path[0]))break
 }
 let dirs=[-cols,1,cols,-1]
 links=Array.from({length:N},()=>rand([3,5,6,9,10,12]))
 for(let n=0;n<path.length;n++){
  let i=path[n]
  links[i]=(n?1<<dirs.indexOf(path[n-1]-i):8)|(n===path.length-1?2:1<<dirs.indexOf(path[n+1]-i))
 }
 let board,steps
 do{
  board=links.map(m=>{let t=Math.floor(Math.random()*4);while(t--)m=spinPipe(m);return m})
  steps=path.reduce((v,i)=>{let m=board[i];while(m!==links[i]){v++;m=spinPipe(m)}return v},0)
 }while(steps<6)
 spring={level,cols,N,dirs,path,links,goal,board,original:board.slice(),limit:steps+5-level,left:steps+5-level,hist:[]}
 side('spring','山泉花园 · 第 '+level+' 段',1,'<span class="cream" id="waterLeft"></span>');showSpring()
}
function waterReach(s){
 let flow=new Set(s.board[s.path[0]]&8?[s.path[0]]:[])
 for(let i of flow)s.dirs.forEach((delta,k)=>{
  let j=i+delta
  if(j>=0&&j<s.N&&Math.abs(i%s.cols-j%s.cols)<=1&&(s.board[i]&(1<<k))&&(s.board[j]&(1<<((k+2)%4))))flow.add(j)
 })
 return flow
}
function turnWater(i){
 if(mode!=='spring'||over.innerHTML)return
 let s=spring;s.hist.push(i);s.board[i]=spinPipe(s.board[i]);s.left--;sound(510,.09);showSpring()
}
function waterUndo(reset=false){
 let s=spring;if(reset){s.hist=[];s.board=s.original.slice();s.left=s.limit}
 else if(s.hist.length){let i=s.hist.pop();s.board[i]=spinPipe(spinPipe(spinPipe(s.board[i])));s.left++}
 closePop();showSpring()
}
function showSpring(){
 let s=spring,w=waterReach(s),win=w.has(s.goal)&&(s.board[s.goal]&2)
 $('waterLeft').textContent='还可旋转 '+s.left+' 次'
 let edges=['50 0','100 50','50 100','0 50']
 $('stagebox').innerHTML=pos(65+(7-s.cols)*50,130,'<div style="position:relative;padding:12px;border:4px solid #ffe3aa;border-radius:24px;background:#654129;display:grid;grid-template-columns:repeat('+s.cols+',100px)"><div class="abs" style="top:238px;left:-53px;font-size:47px">💧</div>'+s.board.map((m,i)=>{
 let line='M'+edges.filter((_,k)=>m&(1<<k)).join(' Q50 50 ')
 if(m===5||m===10)line=line.replace(' Q50 50 ',' L')
 return '<button class="pipe" aria-label="转动第 '+(i+1)+' 块" style="height:100px;background:'+(w.has(i)?'#d9eba1':'#efcf95')+';border-radius:8px;box-shadow:inset 0 0 0 2px #9e673b77" onclick="turnWater('+i+')"><svg width="100" height="100" viewBox="0 0 100 100"><path d="'+line+'" stroke="#855535" stroke-width="39" fill="none"/><path d="'+line+'" stroke="'+(w.has(i)?'#24b5e3':'#ba8852')+'" stroke-width="31" fill="none"/><path d="'+line+'" stroke="'+(w.has(i)?'#aef7ff':'#dcb077')+'" stroke-width="5" stroke-dasharray="11 9" fill="none"/></svg></button>'
 }).join('')+'<div class="abs" style="top:230px;right:-53px;font-size:46px">'+(win?'🌻':'🌱')+'</div></div>')+pos(858,142,'<div class="shopCard col" style="width:360px;padding:25px">'+object(8,116,15)+'<h2>让花田喝到水</h2><p class="small">点水渠，顺时针旋转 90°。<br>从左边的水滴接到右边的幼苗，<br>蓝色表示已经通水。</p><div class="row">'+btn('撤一步','waterUndo()')+btn('重来','waterUndo(true)')+'</div>'+btn('换个布局','springGame('+s.level+')','mint')+'</div>')
 if(win)resultMini('花田开花啦！','水流经过 '+w.size+' 块水渠，还剩 '+s.left+' 步。',100+50*s.level+s.left*5,s.level===3?5:-1,'springGame('+(s.level%3+1)+')',s.level===3?'再来一轮':'挑战下一段')
 else if(!s.left)pop('<h2>还差一点就通水了</h2><div class="row">'+btn('撤一步','waterUndo()')+btn('重新铺设','waterUndo(true)','gold')+'</div>',500,()=>waterUndo())
}

function supplies(){
 pop('<h2>出发前的补给</h2>'+object(6,112)+'<p>金币 '+d.coins+'　·　下局额外面包 '+d.gift+' / 100</p>'+btn('用 15 金币换 50 面包','buy()','gold'),520,arcade)
}
function buy(){if(d.gift>50)return tip('背包最多装 100 个面包，先去守一关吧');if(d.coins<15)return tip('金币不足，去经营小店赚一些吧');d.coins-=15;d.gift+=50;save();supplies()}
function mix(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function resultMini(title,words,points,prize,again,action='再玩一次'){
 mode='miniEnd';d.score+=points;if(prize>=0)d.bag[prize]++;save();chord(523,659,784)
 pop('<h2>'+title+'</h2><div class="small">'+words+'</div><div class="cream">积分 +'+points+(prize>=0?'　'+prizes[prize][0]+' × 1':'')+'</div><div class="row">'+btn('小游戏','arcade()')+btn(action,again,'gold')+'</div>',630,arcade)
}
const foods=['草莓','蜂蜜','巧克力','蓝莓','黄油','花生']
let cook
function shop(){
 side('shop','松果烘焙坊',0,'<div class="cream" id="revenues"></div>')
 cook={q:0,perfect:0,earned:0,pick:[],baking:false,orders:Array.from({length:3},(_,i)=>({guest:Math.floor(Math.random()*40),recipe:mix([0,1,2,3,4,5]).slice(0,i===0?2:3),dessert:i%2+6}))};counter()
}
function counter(){
 let c=cook,o=c.orders[c.q]
 $('revenues').textContent='订单 '+(c.q+1)+' / 3　·　金币 '+d.coins
 $('stagebox').innerHTML=pos(60,182,spr(o.guest,245),'float')+
 pos(298,115,'<div class="shopCard col" style="width:418px"><h3>'+A[o.guest][0]+'的'+(o.dessert===6?'牛角包':'小蛋糕')+'</h3><div class="row">'+o.recipe.map(i=>'<div>'+object(i,74)+'<br>'+foods[i]+'</div>').join('')+'</div><div class="badge">'+(c.q===0?'配齐两种材料':'请按从左到右的顺序配料')+'</div></div>')+
 pos(792,122,'<div class="wood col" style="width:394px"><h3>今日营业</h3><span class="small">完美出炉 '+c.perfect+' 次　收入 '+c.earned+' 金币</span><div class="row">'+c.orders.map((a,i)=>'<span style="opacity:'+(i<=c.q?1:.54)+'">'+(i<c.q?object(a.dessert,75):spr(a.guest,75))+'</span>').join('')+'</div></div>')+
 '<div class="abs row" style="top:383px;width:100%"><div class="shopCard row" style="min-width:455px;height:103px"><b>料理盘</b>'+o.recipe.map((_,j)=>c.pick[j]===undefined?'<div class="round cream" style="opacity:.6">'+(j+1)+'</div>':object(c.pick[j],64)).join('')+btn('撤回','undoFood()','cream compact')+'</div><div id="heat" class="row">'+btn('放入烤箱','bake()','gold big')+'</div></div>'+
 '<div class="wood row abs" style="bottom:33px;left:117px;width:1046px;height:156px;gap:27px">'+foods.map((a,i)=>btn(object(i,80)+'<br>'+a,'takeFood('+i+')','dish '+(c.pick.includes(i)?'on':''))).join('')+'</div>'
}
function takeFood(i){let c=cook;if(c.baking)return;if(c.pick.includes(i))return tip('这份食材已经放进去了');if(c.pick.length>=c.orders[c.q].recipe.length)return tip('盘子满了，可以撤回');c.pick.push(i);counter()}
function undoFood(){if(!cook.baking){cook.pick.pop();counter()}}
function bake(){
 let c=cook;if(c.baking)return;let order=c.orders[c.q].recipe
 if(!order.every((a,i)=>c.q?c.pick[i]===a:c.pick.includes(a)))return tip(c.q?'按订单顺序配料，点撤回可重选':'看看订单，还要哪些食材？')
 c.baking=true;c.since=performance.now();c.width=[.34,.25,.18][c.q];c.center=.33+Math.random()*.4
 $('heat').innerHTML='<div class="col shopCard" style="padding:10px 20px"><div class="small">指针进入绿色时出炉</div><div style="position:relative;border-radius:9px;background:#db8051;width:285px;height:20px"><div style="position:absolute;background:#8bd541;height:100%;left:'+100*(c.center-c.width/2)+'%;width:'+100*c.width+'%"></div><i id="needle" style="position:absolute;top:-5px;width:7px;height:30px;background:white;border:2px solid #70391c"></i></div></div>'+btn('出炉！','serve()','gold big')
 function move(t){if(mode!=='shop'||cook!==c||!c.baking)return;c.at=(1-Math.cos((t-c.since)*(.0027+.00048*c.q)))/2;$('needle').style.left=c.at*98+'%';requestAnimationFrame(move)}move(c.since)
}
function serve(){
 let c=cook;if(!c.baking)return;c.baking=false
 let good=Math.abs(c.at-c.center)<=c.width/2,pay=good?20+5*c.q:7
 c.perfect+=Number(good);c.earned+=pay;d.coins+=pay;d.orders++;c.q++;c.pick=[];save()
 if(c.q===3)return resultMini('今天的订单都完成啦','完美出炉 '+c.perfect+' 次，赚到 '+c.earned+' 金币。',80+c.perfect*60,c.perfect>=2?4:0,'shop()','再开一天')
 counter();tip((good?'完美出炉！':'出炉啦！')+'金币 +'+pay);chord(620,760)
}
let trail
function rescue(){
 side('rescue','溪谷救援队',1,'<div id="movesLeft" class="cream"></div>')
 // Generate two connected banks with a single locked crossing.
 let walls,keys,pet,bridge,path
 const route=(a,b)=>{
 let queue=[[a]],seen=new Set([a]);while(queue.length){let p=queue.shift(),last=p.at(-1);if(last===b)return p
 for(let n of [last-1,last+1,last-8,last+8])if(n>=0&&n<48&&adj(n,last)&&!walls.has(n)&&!seen.has(n)){seen.add(n);queue.push([...p,n])}}
 }
 for(let tries=0;;tries++){
 bridge=rand([11,19,27,35]);keys=rand([1,2,9,16,18]);pet=rand([5,6,7,12,14,20])
 walls=new Set([3,11,19,27,35,43].filter(i=>i!==bridge));if(tries<60)for(let k=0;k<11;k++){let i=Math.floor(Math.random()*48);if(![40,keys,pet,bridge,47].includes(i))walls.add(i)}
 let a=route(40,keys),c=route(keys,pet),e=route(pet,47)
 if(a&&c&&e){path=[...a,...c.slice(1),...e.slice(1)];break}
 }
 trail={walls,bridge,keys,pet,path,friend:rand([0,3,4,5,6,7,8,9,10,14]),history:[],p:40,key:false,got:false,left:path.length+1,best:path.length-1};trailView()
}
function adj(i,j){return Math.abs(i%8-j%8)+Math.abs(Math.floor(i/8)-Math.floor(j/8))===1}
function trailView(){
 let t=trail
 $('movesLeft').textContent='剩余 '+t.left+' 步'
 $('stagebox').innerHTML=pos(44,112,'<div class="pathBox">'+Array.from({length:48},(_,i)=>{
 let water=i%8===3,kind=water?'river':t.walls.has(i)?'woods':'',ok=adj(t.p,i)&&!t.walls.has(i)&&(t.key||i!==t.bridge)
 let item=i===t.p?head(70):i===t.bridge?object(10,70)+(t.key?'':'<span style="position:absolute;right:0">🔒</span>'):water?'〰':t.walls.has(i)?object(8,80):i===t.keys&&!t.key?object(9,70):i===t.pet&&!t.got?spr(t.friend,82):i===47?object(11,81):t.history.some(v=>v.p===i)?'🐾':ok?'·':''
 return btn(item,'walk('+i+')','trail '+kind+(ok?' can':''))
 }).join('')+'</div>')+pos(899,117,'<div class="shopCard col" style="width:334px;gap:14px;padding:22px 10px">'+spr(t.friend,121)+'<h3>带'+A[t.friend][0]+'安全回家</h3><div class="small">点相邻的黄色格子，或用方向键</div><div class="col" style="align-items:start"><div>'+(t.key?'✅':'①')+' 找钥匙，打开木桥</div><div>'+(t.got?'✅':'②')+' 过河接伙伴</div><div>③ 一起回到红顶小屋</div></div><div class="badge">最佳路线 '+t.best+' 步</div><div class="row">'+btn('退一步','undoWalk()','cream compact')+btn('换地图','rescue()','cream compact')+'</div></div>')
}
function walk(i){
 let t=trail;if(mode!=='rescue'||i<0||i>=48||!adj(i,t.p)||t.walls.has(i))return
 if(i===t.bridge&&!t.key)return tip('先取到金钥匙才能过桥')
 t.history.push({p:t.p,key:t.key,got:t.got});t.p=i;t.left--
 if(i===t.keys&&!t.key){t.key=true;chord(523,784)}
 if(i===t.pet&&!t.got){t.got=true;chord(540,680,800)}
 if(t.got&&i===47){d.saved++;d.rescued.push(t.friend);d.gift=Math.min(100,d.gift+30);return resultMini('伙伴安全到家！',A[t.friend][0]+'可以入住你的新家啦！<br>走了 '+t.history.length+' 步，下一关备用面包共 '+d.gift+' 个。',t.left>=2?260:170,5,'rescue()','下一次救援')}
 trailView();if(!t.left)pop('<h2>天色晚了</h2><p>试试从上一步换条路。</p>'+btn('退一步','undoWalk()','gold')+btn('换地图','rescue()'),440,undoWalk)
}
function undoWalk(){closePop();let t=trail;if(t.history.length){Object.assign(t,t.history.pop());t.left++;trailView()}}
let mem
function memory(){
 side('memory','星空翻翻乐',2,'<div id="turns" class="cream"></div>')
 let deck=mix(Array.from({length:40},(_,i)=>i)).slice(0,8)
 mem={deck:mix([...deck,...deck]),revealed:[],done:new Set(),turns:20,lock:false};memView()
}
function memView(){
 let m=mem;$('turns').textContent='剩 '+m.turns+' 次　·　'+m.done.size/2+' / 8 对'
 $('stagebox').innerHTML=pos(339,100,'<div style="display:grid;grid-template-columns:repeat(4,127px);gap:15px">'+m.deck.map((k,i)=>{let open=m.done.has(i)||m.revealed.includes(i);return btn(open?spr(k,103):object(12,60),'flip('+i+')','tinycard '+(open?'open ':'')+(m.done.has(i)?'done':''))}).join('')+'</div>')+pos(941,235,'<div class="shopCard col" style="width:253px">'+object(12,80)+'<h3>找出相同的伙伴</h3><p class="small">每次翻开两张，配成一对就能留在星空里。</p>'+btn('重新洗牌','memory()','gold')+'</div>')
}
function flip(i){
 let m=mem;if(m.lock||m.done.has(i)||m.revealed.includes(i))return
 m.revealed.push(i);memView();if(m.revealed.length<2)return
 let [a,c]=m.revealed;m.turns--;m.lock=true
 setTimeout(()=>{if(mode!=='memory'||mem!==m)return
 if(m.deck[a]===m.deck[c]){m.done.add(a);m.done.add(c);chord(659,880)}
 m.lock=false;m.revealed=[];memView()
 if(m.done.size===16)resultMini('星空点亮啦','用 '+(20-m.turns)+' 次翻牌找齐 8 对伙伴。',160+m.turns*10,1,'memory()')
 else if(!m.turns)resultMini('今晚找到了 '+m.done.size/2+' 对','再来一局，试着记住卡片的位置。',m.done.size*3,-1,'memory()')
 },650)
}
let fruit
function orchard(){
 side('orchard','丰收果园',3,'<div id="fruitScore" class="cream"></div>')
 fruit={a:Array.from({length:48},()=>rand([0,3,14,15])),moves:14,score:0};fruitView()
}
function fruitView(){
 let f=fruit;$('fruitScore').textContent='剩 '+f.moves+' 步　·　已采 '+f.score+' / 52'
 if(!f.a.some((v,i)=>i<47&&adj(i,i+1)&&v===f.a[i+1]))f.a[1]=f.a[0]
 $('stagebox').innerHTML=pos(55,106,'<div class="pathBox">'+f.a.map((v,i)=>btn(object(v,75),'collectFruit('+i+')','trail')).join('')+'</div>')+pos(914,169,'<div class="shopCard col" style="width:309px;gap:18px">'+object(13,144)+'<h2>一起来采果子</h2><p class="small">点击成片相连的同类水果，<br>一次至少采两颗。<br>用 14 步采满 52 颗。</p><div class="bar" style="width:240px"><div style="width:'+Math.min(100,f.score/52*100)+'%"></div></div>'+btn('重新种植','orchard()')+'</div>')
}
function collectFruit(i){
 let f=fruit,set=new Set([i]);for(let k of set)for(let n of [k+1,k-1,k+8,k-8])if(n>=0&&n<48&&adj(k,n)&&f.a[k]===f.a[n])set.add(n)
 if(set.size<2)return tip('找两颗以上连在一起的同类水果')
 for(let col=0;col<8;col++){let ar=[];for(let k=col;k<48;k+=8)if(!set.has(k))ar.push(f.a[k]);while(ar.length<6)ar.unshift(rand([0,3,14,15]));ar.forEach((v,j)=>f.a[col+j*8]=v)}
 f.moves--;f.score+=set.size;chord(560,630+set.size*20);fruitView()
 if(!f.moves||f.score>=52)d.fruits+=Math.floor(f.score/10);if(!f.moves||f.score>=52)resultMini(f.score>=52?'大丰收！':'果园打烊了','一共采了 '+f.score+' 颗水果，带回 '+Math.floor(f.score/10)+' 篮，可以回家喂动物。',f.score*3,f.score>=52?3:-1,'orchard()')
}

const furniture='红顶小屋 蘑菇屋 星光城堡 风车 樱花树 苹果树 长椅 秋千 花丛 路灯 喷泉 荷花池 花篱笆 集市摊位 下午茶桌 野餐垫 蓝湾别墅 森林树屋 玻璃花房 云中塔 红拱桥 许愿井 石灯笼 花门 薰衣草 橙子树 翠竹 雪松 泳池 凉亭 帐篷 小鸭池 蔷薇床 翡翠沙发 橡木书柜 雕花衣柜 壁炉 水晶灯 花纹地毯 钢琴 龟背竹 花瓶餐桌 蜂蜜椅 写字台 落地钟 玩具熊 水族箱 皇冠宝座 草莓椅 梳妆台 白木斗柜 床头柜 蓝冰箱 洗菜台 烤炉 甜品柜 爪印窝 猫爬架 小鱼毯 宠物碗 木马 星星帐篷 小火车 画架'.split(' ')
const costs=[1800,2400,4800,750,320,290,180,310,90,150,650,470,110,650,350,220,3300,2700,3000,4200,340,420,210,380,120,280,240,200,600,520,310,480,650,460,420,530,580,220,260,900,130,350,210,370,410,150,540,1200,250,420,320,160,390,330,440,360,190,350,140,80,220,290,190,240]
let yPage=0,pickY=-1,moving=-1,inside=-1,tour=false,walker=65,travel=0
const house=k=>[0,1,2,16,17,18,19].includes(k),piece=(k,n)=>object(k%16,n,[15,20,21,23][Math.floor(k/16)])
const floorY=()=>inside<0?d.garden:d.rooms[inside].floor
const entryY=()=>isTall?8:inside<0?12:10
const freshRoom=()=>({phase:0,tint:0,floor:Array(40).fill(-1),guests:[]})
function yard(lot=-1,walkMode=false){
 if(lot>=0&&d.rooms[lot]?.phase!==3)return
 inside=lot;travel++;tour=walkMode;moving=pickY=-1;yPage=0;walker=inside<0?65:35
 side('yard',inside<0?'我的家园':furniture[d.garden[inside]],4,'<span id="myPts" class="cream compact"></span>'+btn('四处走走','toggleTour()','gold compact'),inside<0?'home()':'yard()')
 if(inside>=0){back.style.cssText='background-image:url('+imgs[22].src+');background-size:100% 100%;filter:hue-rotate('+d.rooms[inside].tint*.38+'deg)';main.querySelector('.sideHeader button').textContent='‹ 回院子'}
 displayYard()
}
function toggleTour(){tour=!tour;pickY=moving=-1;displayYard()}
function displayYard(){
 travel++;let room=inside>=0,board=floorY(),nc=entryY(),ww=isTall?100:room?110:94,hh=isTall?(room?100:game.classList.contains("short-portrait")?60:74):room?84:68,top=(room?198:137)+(tour?65:0),x0=640-ww*nc/2
 $('myPts').textContent='积分 '+d.score
 main.querySelector('.sideHeader .gold').textContent=tour?'继续布置':'四处走走'
 let tiles=board.map((k,i)=>{
 let h=!room&&d.rooms[i],build=h&&h.phase<3
 let item=k<0?'':build?'<span style="display:block;background:repeating-linear-gradient(0deg,#ae7547 0 8px,#8c5434 8px 10px);border:3px solid #704725;border-radius:9px;color:white;font-size:16px;padding:5px 0">'+(h.phase===1?'🧱 地基':'🪵 墙体')+'<br>'+h.phase+' / 3</span>':'<span style="position:absolute;inset:0;display:block;pointer-events:none;filter:hue-rotate('+(h?h.tint:0)+'deg)">'+piece(k,room?94:house(k)?93:76)+'</span>'
 return '<button aria-label="'+(k<0?'空地 '+(i+1):furniture[k]+(build?' 施工中':''))+'" class="plot" style="margin:2px;'+(tour?'border:0;background:none;':'')+(moving===i?'background:#ffdf76;':'')+'" onclick="put('+i+')">'+item+'</button>'
 }).join('')
 let hint=tour?'点击地面走动'+(room?'':'，点建好的房子进屋'):moving>=0?'点空地移动，或收回仓库':pickY>=0?furniture[pickY]+' · '+(d.stock[pickY]?'从仓库取出':house(pickY)?'点空地分三步盖房':'点空地购买'):(room?'先选家具，再点地板摆放':'选建筑或装饰，再点空地。点房子续建或进屋')
 let actions=moving>=0?btn('收回仓库','storePiece()','cream compact')+btn('取消','moving=-1;displayYard()','cream compact'):room?btn('入住动物','guestList()','mint compact')+btn('喂水果 × '+d.fruits,'feedPets()','cream compact'):btn('移动房屋','relocate()','cream compact')
 let goods=Array.from({length:8},(_,j)=>{let k=(room?32:0)+yPage*8+j;return btn(piece(k,67)+'<br>'+furniture[k]+'<small>'+(d.stock[k]?'仓库 × '+d.stock[k]:costs[k]+' 积分')+'</small>','pickY=pickY==='+k+'?-1:'+k+';moving=-1;displayYard()','dish '+(pickY===k?'on':''))}).join('')
 let shelves='<div class="abs wood row shelf">'+btn('‹','flipYard(-1)','round cream')+goods+btn('›','flipYard(1)','round cream')+'</div>'
 let guests=room?d.rooms[inside].guests.map((k,j)=>'<div class="friend" style="left:'+(10+24*j)+'%;bottom:'+(3+18*(j%3))+'%;animation-delay:-'+j*1.9+'s">'+spr(k,80)+'</div>').join(''):''
 $('stagebox').innerHTML='<div class="abs row" style="top:83px;width:100%"><span class="notice">'+hint+'</span>'+actions+'</div><div id="yardTiles" class="abs '+(room?'inside':'outside')+'" style="display:grid;grid-template-columns:repeat('+nc+','+ww+'px);grid-auto-rows:'+hh+'px;left:'+x0+'px;top:'+top+'px">'+tiles+guests+'<div id="walker" style="left:'+((walker%nc+.5)*ww)+'px;top:'+((Math.floor(walker/nc)+.9)*hh)+'px"><div class="foot"></div><div class="bodyY"></div><div class="headY">'+head(49)+'</div></div></div>'+(tour?'':'<div class="abs badge" style="right:37px;top:84px">'+(room?['起居','陈设','厨卫','游乐']:['住宅','花园','庭院','户外'])[yPage]+' '+(yPage+1)+' / 4</div>'+shelves)
}
function walkTo(i){
 let w=$('walker'),el=$('yardTiles').children[i],t=++travel
 w.classList.add('walking');w.style.left=(el.offsetLeft+el.offsetWidth/2)+'px';w.style.top=(el.offsetTop+el.offsetHeight-5)+'px';walker=i
 setTimeout(()=>{if(t!==travel||mode!=='yard'||!w.isConnected)return;w.classList.remove('walking');if(inside<0&&d.rooms[i]?.phase===3)yard(i)},640)
}
function relocate(){
 let list=d.garden.map((k,i)=>house(k)?i:-1).filter(i=>i>=0)
 if(!list.length)return tip('盖好地基后，就能移动房子了')
 pop('<h2>选择要移动的房子</h2><div class="row" style="flex-wrap:wrap;overflow:auto;max-height:425px">'+list.map(i=>btn(piece(d.garden[i],72)+'<br>第 '+(Math.floor(i/entryY())+1)+' 行 '+(i%entryY()+1)+' 列','closePop();tour=false;moving='+i+';pickY=-1;displayYard()','cream compact')).join('')+'</div>',820)
}
function flipYard(v){yPage=(yPage+v+4)%4;moving=pickY=-1;displayYard()}
function storePiece(){
 if(moving<0)return
 let a=floorY(),k=a[moving]
 if(house(k)){if(d.rooms[moving].phase!==3)return tip('施工中可移动，完工后才能收回');d.storedRooms.push({k,h:d.rooms[moving]});delete d.rooms[moving]}
 d.stock[k]++;a[moving]=-1;moving=-1;save();displayYard()
}
function put(i){
 let board=floorY(),k=board[i]
 if(house(k)&&d.rooms[i]?.phase<3&&moving<0)return buildHouse(i,k)
 if(tour)return walkTo(i)
 if(moving>=0){
 if(i===moving){moving=-1;displayYard();return}
 if(k!==-1)return tip('请选择空地')
 if(house(board[moving])){d.rooms[i]=d.rooms[moving];delete d.rooms[moving]}
 board[i]=board[moving];board[moving]=-1;moving=-1;save();displayYard();return}
 if(house(k))return walkTo(i)
 if(k>=0){moving=i;pickY=-1;displayYard();return}
 if(pickY<0)return walkTo(i)
 k=pickY;if((inside<0)!==(k<32))return
 if(d.stock[k]){d.stock[k]--;if(house(k)){let j=d.storedRooms.findIndex(s=>s.k===k);d.rooms[i]=d.storedRooms.splice(j,1)[0].h}board[i]=k;pickY=-1;save();displayYard();return}
 if(house(k))return buildHouse(i,k)
 if(d.score<costs[k])return tip('还差 '+(costs[k]-d.score)+' 积分，闯关或卖出奖品可以赚取积分')
 pop(piece(k,141)+'<h2>'+furniture[k]+'</h2><p>花费 '+costs[k]+' 积分　·　剩余 '+(d.score-costs[k])+' 分</p><div class="row">'+btn('取消','closePop()')+btn('购买并放置','purchase('+i+','+k+')','gold')+'</div>',570)
}
function payY(n){d.score-=n;d.spent+=n;pickY=-1;closePop();save();displayYard();chord(523,659,880)}
function purchase(i,k){if(floorY()[i]!==-1||d.score<costs[k]||house(k)||(inside<0)!==(k<32))return;floorY()[i]=k;payY(costs[k])}
function buildHouse(i,k,tint=0){
 let phase=d.rooms[i]?.phase||0,price=costs[k]/3,steps=['打地基','砌墙体','装屋顶']
 let options=phase===2?'<div class="row">'+[0,80,225].map((v,n)=>btn(['原色','青柠','绣球蓝'][n],'buildHouse('+i+','+k+','+v+')',v===tint?'mint':'cream')).join('')+'</div>':''
 pop('<div style="filter:hue-rotate('+tint+'deg)">'+piece(k,145)+'</div><h2>'+furniture[k]+' · '+(phase+1)+' / 3</h2><div class="row">'+steps.map((v,n)=>'<span class="badge" style="opacity:'+(n<=phase?1:.5)+'">'+(n<phase?'✓ ':'')+v+'</span>').join('')+'</div>'+options+'<p class="small">总价 '+costs[k]+' 分，分三次支付。建好后点房子进屋买家具。<br>当前积分 '+d.score+(d.score<price?'，还差 '+(price-d.score)+' 分':'')+'</p><div class="row">'+btn('稍后再建','closePop()')+btn(steps[phase]+' · '+price+' 分','buildStep('+i+','+k+','+phase+','+tint+')','gold')+'</div>',655)
}
function buildStep(i,k,phase,tint){
 if(inside>=0||!house(k)||phase>2||(d.rooms[i]?.phase||0)!==phase||d.garden[i]!==(-1)&&d.garden[i]!==k)return
 if(d.score<costs[k]/3)return tip('积分不够，可以先去闯关赚积分')
 d.garden[i]=k;let h=d.rooms[i]??=freshRoom();h.phase++;h.tint=tint;payY(costs[k]/3)
 tip(h.phase===3?'小家建好了，点击房子进屋吧！':'已保存施工进度，点工地继续')
}
function guestList(){
 let h=d.rooms[inside],all=[...Object.values(d.rooms),...d.storedRooms.map(s=>s.h)]
 let ids=[...new Set(d.rescued)]
 pop('<h2>邀请救回的动物</h2><p class="small">本屋已入住 '+h.guests.length+' / 4　·　点已入住的伙伴可让它回森林。</p><div class="row" style="flex-wrap:wrap">'+(ids.length?ids.map(i=>{let left=d.rescued.filter(k=>k===i).length-all.filter(a=>a.guests.includes(i)).length;return btn(spr(i,80)+'<br>'+A[i][0]+'<br>'+(h.guests.includes(i)?'已入住':left?'邀请':'住在别处'),'inviteY('+i+')',h.guests.includes(i)?'mint compact':'cream compact')}).join(''):'去森林救援，带一只小动物回家吧。')+'</div><div class="row">'+btn('森林救援','rescue()')+btn('完成','closePop()','gold')+'</div>',825)
}
function inviteY(k){
 let h=d.rooms[inside],g=h.guests
 if(g.includes(k))g.splice(g.indexOf(k),1)
 else if(g.length>=4)return tip('这间屋子已住满')
 else if([...Object.values(d.rooms),...d.storedRooms.map(s=>s.h)].filter(a=>a.guests.includes(k)).length<d.rescued.filter(v=>v===k).length)g.push(k)
 else return tip('这个伙伴已住在另一栋房子')
 save();displayYard();guestList()
}
function feedPets(){
 if(!d.rooms[inside].guests.length)return tip('先邀请救回的小动物入住')
 if(!d.fruits)return pop('<h2>果篮空了</h2><p>去丰收果园采摘，每采 10 颗可带回一篮。</p>'+btn('去果园','orchard()','gold'))
 d.fruits--;save();displayYard();document.querySelectorAll('.friend').forEach(el=>{el.insertAdjacentHTML('beforeend','<b class="love">🍎 💗</b>');el.querySelector('.sprite').animate([{transform:'translateY(0)'},{transform:'translateY(-25px)'},{transform:'translateY(0)'}],{duration:450,iterations:3})});chord(500,660,840)
}
const eerieMap={1:1,3:1,7:2,9:2,13:3,17:1,32:1,33:2,34:2,35:3,52:1,53:2,54:3}
const fright=()=>eerieMap[d.map]||0
const tracks=['跟随场景','风车节拍','薄雾夜行','星海摇篮','丛林派对','云端漫步','极光快车']
let songs=[],songIndex=-1
const player=new Audio()
player.volume=.5;player.onended=()=>pickSong((songIndex+1)%songs.length,false)
function musicSync(){
 if(songIndex>=0&&d.bgm&&!document.hidden&&(!(mode==='fight'&&b?.paused)||$('jukebox')))player.play().catch(()=>{tip('此音频暂时无法播放，请换一首')})
 else player.pause()
}
function pickSong(i,show=true){
 if(!songs[i])return
 songIndex=i;player.src=songs[i].url;d.bgm=true;save();if(show||$('jukebox'))audioPanel();musicSync()
}
function localTracks(){
 let f=document.createElement('input');f.type='file';f.accept='audio/*';f.multiple=true
 f.onchange=()=>{if(!f.files.length)return;player.pause();songs.forEach(s=>URL.revokeObjectURL(s.url));songs=Array.from(f.files,file=>({name:file.name,url:URL.createObjectURL(file)}));pickSong(0)}
 f.click()
}
function chooseTrack(i){songIndex=-1;player.pause();d.track=i;d.bgm=true;save();audioPanel();clearTimeout(beatTimer);beat=0;beatTimer=null;song()}
function audioPanel(){
 pop('<h2 id="jukebox">音乐盒</h2><div class="row">'+btn('背景音乐　'+(d.bgm?'开':'关'),'switchAudio(1)',d.bgm?'mint':'cream')+btn('游戏音效　'+(!d.mute?'开':'关'),'switchAudio(0)',!d.mute?'mint':'cream')+'</div><div class="small">点曲名试听并选用</div><div class="row" style="flex-wrap:wrap;max-width:550px">'+tracks.map((n,i)=>btn((d.track===i&&songIndex<0?'♫ ':'')+n,'chooseTrack('+i+')',d.track===i&&songIndex<0?'gold compact':'cream compact')).join('')+'</div><div id="playlist" class="col" style="max-height:130px;overflow:auto;justify-content:start;width:100%"></div><p class="small">本地歌曲只在本次打开期间播放，不会上传。</p><div class="row">'+btn('选择本地音乐','localTracks()')+btn('完成','dismiss()','gold')+'</div>',665,mode==='fight'?()=>{hud();resume();musicSync()}:home)
 songs.forEach((s,i)=>{let el=document.createElement('button');el.textContent=(i===songIndex?'♫ ':'')+s.name;el.className=(i===songIndex?'mint':'cream')+' compact';el.style.cssText='max-width:95%;overflow:hidden;text-overflow:ellipsis;flex-shrink:0';el.onclick=()=>pickSong(i);$('playlist').append(el)})
 musicSync()
}
function switchAudio(m){if(m)d.bgm=!d.bgm;else d.mute=!d.mute;save();audioPanel()}
document.addEventListener('visibilitychange',musicSync)
let beatTimer=null,beat=0
function song(){
 try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{return}
 if(beatTimer)return
 function note(hz,sec,vol,type='sine',fall=false){
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(hz,t);if(fall)o.frequency.exponentialRampToValueAtTime(hz*.29,t+sec);o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+sec);o.start(t);o.stop(t+sec+.01)
 }
 function play(){
 let dark=(mode==='fight'||mode==='home')?fright():0,bar=Math.floor(beat/8)%4,step=beat%8
 if(songIndex>=0){if(mode==='fight'&&b?.paused&&!$('jukebox'))player.pause();else if(player.paused&&!player.error&&d.bgm&&!document.hidden)musicSync()}
 if(d.bgm&&songIndex<0&&!(mode==='miniC'&&C?.i===12&&C.go)&&!document.hidden&&(!(mode==='fight'&&b?.paused)||$('jukebox'))){
 if(d.track>=3){
 const track=d.track-3,root=[[196,164.81,130.81,146.83],[146.83,164.81,196,220],[130.81,164.81,174.61,196],[110,146.83,130.81,164.81]][track][bar]
 let melody=[[1,1.5,2,2.5,0,2,1.5,0],[2,0,1.5,2,2.5,0,3,2.5],[1,1.25,1.5,2,2.25,1.5,0,1.25],[2,3,0,4,3,2.5,2,1.5]][track][step]
 if(melody)note(root*melody*1.5,track%2?.19:.52,.032,track===3?'triangle':'sine')
 if(step%4===0)note(root/2,.6,.045,'triangle')
 if(track%2&&step%2===0)note(158,.13,.07,'sine',true)
 if(track%2&&step%2===1)note(2900,.05,.009,'triangle',true)
 }else{
 if(d.track)dark=d.track===2
 let base=(dark?[110,103.83,87.31,82.41]:[130.81,98,110,87.31])[bar]
 if(step%2===0)note(158,.17,.083,'sine',true)
 if([0,3,4,6].includes(step))note(base*(step===3?1.5:1),.21,.044,'triangle')
 if(step%2===1)note(3500,.042,.008,'triangle',true)
 if(step===2||step===6)note(407,.086,.033,'triangle',true)
 let motif=dark?[1,0,1.5,0,1.189,1.06,0,.75]:[[1,1.25,1.5,0,2,1.5,1.25,0],[1.5,0,1.25,1,1.5,2,0,1.25],[1,1.189,1.5,2,0,1.5,1.189,1],[1,0,1.25,1.5,2,2.25,2,0]][bar]
 if(motif[step])note(base*(dark?2:4)*motif[step],.25,.024)
 }
 }
 beat++;beatTimer=setTimeout(play,[mode==='fight'?225:258,235,280,365,202,310,176][d.track])
 }play()
}
document.addEventListener('pointerdown',song,{passive:true})
function haze(t){
 let n=fright()
 if(!n)return
 ctx.save();let g=ctx.createRadialGradient(640,340,75,640,340,675);g.addColorStop(0,'rgba(17,11,49,'+(.05*n)+')');g.addColorStop(1,'rgba(6,3,24,'+(.19*n+.1)+')');ctx.fillStyle=g;ctx.fillRect(0,0,1280,720)
 for(let j=0;j<n*5;j++){
 let x=((j*253+t*(14+j%4*7))%1970)-340,y=150+(j*131)%410+Math.sin(t+j)*16
 ctx.save();ctx.translate(x,y);ctx.scale(1,.21);let f=ctx.createRadialGradient(0,0,0,0,0,340);f.addColorStop(0,'rgba(207,232,255,.18)');f.addColorStop(1,'rgba(170,205,245,0)');ctx.fillStyle=f;ctx.fillRect(-350,-350,700,700);ctx.restore()
 }
 if(n>=2)for(let j=0;j<n*2;j++){let x=195+j*171,y=98+Math.sin(j*4)*26;ctx.fillStyle='rgba(255,139,99,'+Math.max(0,.7*Math.sin(t*1.45+j))+')';for(let z of [0,15]){ctx.beginPath();ctx.ellipse(x+z,y,4,2.4,z?-.45:.45,0,Math.PI*2);ctx.fill()}}
 if(n===3){ctx.fillStyle='#100c20bb';for(let i=0;i<5;i++){let x=1290-(t*65+180*i)%1520,y=160+Math.sin(t+i)*44,flap=Math.sin(7*t+i)*12;ctx.beginPath();ctx.moveTo(x-26,y+flap);ctx.lineTo(x,y+5);ctx.lineTo(x+26,y+flap);ctx.lineTo(x,y-4);ctx.fill()}}
 ctx.restore()
}

addEventListener('keydown',e=>{
if(e.key==='Escape'&&mode==='miniC'&&!over.innerHTML){arcade();return}
if(mode==='rescue'&&!over.innerHTML&&e.key.startsWith('Arrow')){e.preventDefault();walk(trail.p+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8})[e.key]);return}
if(e.key==='Escape'&&!over.innerHTML&&!['home','fight','result'].includes(mode)){home();return}
if(e.key==='Escape'&&mode==='fight'&&b.planning&&!over.innerHTML){aimFoe();return}
if(e.key==='Escape'){if(over.innerHTML)dismiss();else if(mode==='fight')pause()}
if(mode==='fight'&&e.code==='Space'){e.preventDefault();if(!b.paused)pause();else if(modalReturn===resume)resume()}
if(mode==='fight'&&!b.paused&&d.team[e.key-1]!==undefined)selectPet(d.team[e.key-1])
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='fight'&&!b.paused)pause()})
home();if(location.hash==='#arcade')arcade(1);else if(!d.ready)team(true,true);else save()
