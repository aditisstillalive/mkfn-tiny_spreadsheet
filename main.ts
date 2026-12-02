f=require('fs')
E=c=>({e:c,[Symbol.toPrimitive](){throw c}})
Z=E('#CIRC!')
X=c=>{throw c}
U=v=>(v+'').toUpperCase()
T=v=>v===!!v?U(v):v?.toFixed?+v.toPrecision(15)+'':v
N=a=>(a=a.flat(2)).includes(Z)?[Z]:a.filter(x=>x?.e||x?.toFixed)
S=a=>N(a).reduce((s,x)=>s+x,0)
K=v=>v.toLowerCase?.()??v
Q=([x,o,y])=>o.includes((x=K(x()??0))<(y=K(y()))?'<':x>y?'>':x==y?'=':typeof x<typeof y?'<':'>')
L=(v,t,x,k=t.map(r=>r[0]))=>(x=x==0?k.indexOf(v):k.filter(y=>y<=v).length-1)<0?X('#N/A'):x
Y=i=>s=>+new Date((s-25569)*864e5).toJSON().split(/\D/)[i]
F={SUM:(...a)=>S(a),AVERAGE:(...a)=>S(a)/N(a).length,MIN:(...a)=>Math.min(...N(a)),MAX:(...a)=>Math.max(...N(a)),COUNT:(...a)=>a.flat(2).filter(x=>x?.toFixed).length,VLOOKUP:(v,t,c,x)=>c>t[0].length?X('#REF!'):t[L(v,t,x)][c-1],INDEX:(t,r,c=1)=>r<1?X('#VALUE!'):t[r-1]?.[c-1]??X('#REF!'),MATCH:(v,t,x)=>L(v,t,x)+1,CONCAT:(...a)=>a.flat(2).map(T).join(''),LEFT:(s,n)=>s.slice(0,n),RIGHT:(s,n=1)=>s.slice(-n),LEN:s=>T(s).length,DATE:(y,m,d)=>y<1900?X('#NUM!'):Date.UTC(y,m-1,d)/864e5+25569,YEAR:Y(0),MONTH:Y(1),DAY:Y(2)}
for(k in F)F[k]=(g=>(...a)=>g(...a.map(f=>f())))(F[k])
F.IF=(...a)=>a.at((c=4 in a?Q(a):a[0]())!='FALSE'&&c?-2:-1)()
F.R=([s],[a,r,b,q]=s.match(/[A-Z]|\d+/g),m=[])=>{for(;r<=+q;r++)m.push([...'ABCDEFGHIJKLMNOP'].filter(c=>c>=a&c<=b).map(c=>C(c+r)));return m}
F.TRUE=1
F.FALSE=0
P=new Proxy(F,{has:_=>1,get:(o,k)=>k in o?o[k]:C(k)})
C=k=>V[k]??(G[k]&&(V[k]=Z,V[k]=W(G[k])))
W=(s,v)=>{try{v=Function('with(P)return[()=>'+s.replace(/[\w$]+:[\w$]+|"(\d+)(%?)"|^0\^|TRUE&|--|(?<=\w)\(|[$%^&,]|[<>=]+/g,(m,n,p)=>n?n+(p&&'/100'):{$:'','%':'/100','^':'**','&':'+','--':'+','0^':'0/','TRUE&':'"TRUE"+','(':'(()=>',',':',()=>'}[m]??(m[3]?'R`'+m+'`':',"'+m+'",()=>'))+']')();v=1 in v?Q(v):v[0]();v?.toFixed&&!isFinite(v)&&X(/\^/.test(s)?'#NUM!':/\//.test(s)?'#DIV/0!':'#VALUE!')}catch(x){v=E(x.big?x:'#NAME?')}return v}
for(i of f.readdirSync('/input')){V={};G={};o='';for(l of(f.readFileSync(`/input/${i}/workbook.txt`)+'').split('\n'))if(l){[k,s]=l.split('\t');s[0]=='='?G[k]=s.slice(1):V[k]=s[0]=="'"?s.slice(1):s=='TRUE'||s!='FALSE'&&(isNaN(s)?s:+s)}for(k in G)v=C(k),o+=k+'\t'+(v.e||(v.big?JSON.stringify(v):U(v)))+'\n';f.mkdirSync(i='/output/'+i);f.writeFileSync(i+'/values.txt',o)}
