const $=id=>document.getElementById(id)
const bg=$('sky').getContext('2d'), fx=$('show').getContext('2d')
const colors=['#ff759e','#ffcf68','#70edff','#ca91ff']
const rand=Math.random, tau=2*Math.PI
let w,h,size
function resize(){
  w=innerWidth; h=innerHeight; size=Math.min(w,h)
  for(const c of [bg,fx]){
    const d=Math.min(devicePixelRatio,2)
    c.canvas.width=w*d; c.canvas.height=h*d
    c.canvas.style.width=w+'px'; c.canvas.style.height=h+'px'
    c.scale(d,d)
  }
  for(let i=0;i<w*h/2400;i++){
    const x=rand()*w,y=rand()*h,r=rand()<.09?4:1
    bg.fillStyle=rand()<.5?'#ffffff99':'#ffda93'
    bg.fillRect(x-r,y,2*r,1.5); bg.fillRect(x,y-r,1.5,2*r)
  }
  for(let layer=0;layer<2;layer++){
    for(let x=0;x<w;){
      const width=20+rand()*46
      const top=h*(1-(.04+rand()*.12)*(1-layer*.42))
      bg.fillStyle=layer?'#100d30':'#30205a'
      bg.fillRect(x,top,width+1,h)
      bg.fillRect(x+8,top-9,7,10)
      for(let a=x+5;a<x+width-6;a+=10)
        for(let y=top+7;y<h;y+=13)if(rand()<.34){
          bg.fillStyle=rand()<.5?'#ffcc75':'#9567ce'
          bg.fillRect(a,y,4,6)
        }
      x+=width
    }
  }
}
resize()
addEventListener('resize',resize)
const rocket=new Image(), pilot=document.querySelector('.pilot')
function drawPilot(x,y,r){
  if(!pilot.naturalWidth)return
  fx.save()
  fx.beginPath()
  fx.arc(x,y,r,0,tau)
  fx.clip()
  fx.drawImage(pilot,x-r*.98,y-r*.85,r*2.55,r*2.55)
  fx.restore()
}
rocket.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(document.querySelector('svg').outerHTML)
let audio,enabled=true
$('sound').onclick=()=>{
  enabled=!enabled
  $('sound').textContent=enabled?'♪  Sound on':'♪  Sound off'
  $('sound').setAttribute('aria-pressed',enabled)
  if(audio) enabled?audio.resume():audio.suspend()
}
function effect(from,to,duration){
  if(!audio||!enabled)return
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.frequency.value=from
  o.frequency.exponentialRampToValueAtTime(to,t+duration)
  g.gain.value=.16
  g.gain.exponentialRampToValueAtTime(.001,t+duration)
  o.connect(g).connect(audio.destination)
  o.start();o.stop(t+duration)
}
const jokes=[
  'Sir, ang one month nga ChatGPT… apil sa deployment?',
  'Ni-work sa akong laptop. Sa langit pud diay!',
  'Sir, gi-center na nako ang div. Ikaw ra diay ang sulod.',
  'Isa ra ka bug, Sir. Di na ka kabalik sa Yuta.'
]
let start=null,round=0,last=-1,next=0,bursts=[]
$('launch').onclick=()=>{
  if(enabled && window.AudioContext){
    audio??=new AudioContext()
    audio.resume()
  }
  $('launch').disabled=true
  $('review').hidden=true
  document.body.classList.add('busy')
  start=performance.now(); last=-1
}
function burst(time,x,y,color,radius=.17){
  bursts.push({time,x,y,color,radius,rays:Array.from({length:48},()=>.52+rand()*.48)})
}
function frame(now){
  fx.clearRect(0,0,w,h)
  if(now>=next){
    const n=Math.floor(next/700)
    burst(now,n%2?.86:.14,.17+rand()*.28,colors[n%4])
    next=now+700
  }
  if(start!==null){
    const t=(now-start)/1000,step=Math.min(3,Math.floor(t/.65))
    if(last<step){
      $('count').textContent=step===3?'':3-step
      effect(step===3?190:500+step*140,step===3?1600:320,step===3?1:.17)
      last=step
    }
    if(t>=1.95 && t<3){
      const u=(t-1.95)/1.05,r=size*.32
      const y=h*(1.12-.68*u*u)
      fx.fillStyle='#ffbe57'
      for(let i=0;i<70;i++)fx.fillRect(w/2+(rand()-.5)*r*.16,y+r*(.34+rand()),3,4)
      if(rocket.naturalWidth)fx.drawImage(rocket,w/2-r*.41,y-r/2,r*.82,r)
      drawPilot(w/2,y-r*.09,r*.15)
    }
    if(t>=3){
      if(last===3){
        effect(230,28,.9)
        colors.forEach((c,i)=>burst(now+i*180,i%2?.77:.23,i<2?.3:.58,c))
        last=4
      }
      if(last===4){
        burst(now,.5,.44,'#ffdc63',.42)
        burst(now+95,.5,.44,'#ff598a',.34)
        burst(now+205,.5,.44,'#7ffbff',.26)
        last=5
      }
      const u=Math.min(1,(t-3)/1.55)
      fx.globalAlpha=Math.max(0,1-u**5)
      for(let i=0;i<10;i++){
        const angle=tau*i/10+u*.6
        const distance=size*.41*(1-(1-u)**3)
        drawPilot(w/2+Math.cos(angle)*distance,h*.44+Math.sin(angle)*distance+size*.23*u*u,size*.042*u**.35)
      }
      fx.globalAlpha=1
    }
    if(t>=4.55){
      document.body.classList.add('done')
      $('review').hidden=false
      start=null
      $('joke').textContent=jokes[round++%jokes.length]
      $('launch').textContent='Usab pa! ↗'
      $('launch').disabled=false
      document.body.classList.remove('busy')
    }
  }
  bursts=bursts.filter(b=>now-b.time<1750)
  fx.lineCap='round'
  for(const b of bursts){
    const u=(now-b.time)/1750
    if(u<0)continue
    fx.strokeStyle=b.color;fx.lineWidth=b.radius>.2?3:2
    b.rays.forEach((length,i)=>{
      const a=i*tau/48,R=size*b.radius*length
      for(let j=0;j<5;j++){
        const v=Math.max(0,u-j*.045)
        fx.globalAlpha=(1-u)*(1-j*.18)
        fx.beginPath()
        for(const k of [v,Math.max(0,v-.033)]){
          const r=R*(1-Math.pow(1-k,4))
          fx.lineTo(w*b.x+Math.cos(a)*r,h*b.y+Math.sin(a)*r+size*.09*k*k)
        }
        fx.stroke()
      }
    })
  }
  fx.globalAlpha=1
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

