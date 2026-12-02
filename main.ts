import*as f from'fs'
let[,,I='/input',O='/output']=process.argv,S,D,[H,J,K,M,Q,P,Z]=['#VALUE!','#N/A','#REF!','#NUM!','#DIV/0!','#NAME?','#CIRC!'].map(e=>({e})),
e=v=>v?.e,t=v=>(typeof v)[0],n=x=>isFinite(x)?x:M,
N=(v,m)=>t(v)=='s'?(m=/^\s*([+-]?(\d+\.?\d*|\.\d+))\s*(%?)\s*$/.exec(v))?m[1]/(m[3]?100:1):H:e(v)?v:+v,
T=v=>t(v)=='n'?''+ +v.toPrecision(15):t(v)=='b'?v?'TRUE':'FALSE':v??'',
B=(v,u)=>t(v)=='s'?(u=v.toUpperCase())=='TRUE'||(u=='FALSE'?!1:H):t(v)=='n'?v!=0:v,
z={n:0,s:'',b:!1,o:!1},k=v=>'nsb'.indexOf(t(v)),
o=(a,b,x,y)=>(a??=z[t(b)],b??=z[t(a)],x=k(a),y=k(b),x-y||(x==1?(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0:a-b)),
L=(v,l,q,f=-1,j=-1,c)=>{for(let x of l)if(j++,t(x)==t(v))if(c=o(x,v),!q){if(!c)return j}else if(c>0)break;else f=j;return f},
C=(c,r,x=S[c*1e3+r])=>x?'v'in x?x.v:x.v=X(x.f)??0:null,
G=([,c,r,d,h],l=[])=>{for(;r<=h;r++)for(let j=c;j<=d;j++)l.push(C(j,r));return l},
U=g=>(a,l=[])=>{for(let x of a)for(let y of x[0]=='g'?G(x):[N(X(x))]){if(e(y))return y;t(y)=='n'&&l.push(y)}return g(...l)},
s=(...a)=>a.reduce((p,x)=>p+x,0),
Y=i=>([a])=>e(a=N(X(a)))?a:(a=Math.floor(a))<61|a>2958465?M:+new Date(a*864e5-22091616e5).toISOString().substr(i,i?2:4),
F={SUM:U(s),AVERAGE:U((...a)=>s(...a)/a.length),MIN:U(Math.min),MAX:U(Math.max),
COUNT:(a,c=0)=>{for(let x of a)if(x[0]=='g')for(let y of G(x))c+=t(y)=='n';else c+=t(x=X(x))=='s'?!e(N(x)):t(x)<'o';return c},
IF:([a,b,c])=>e(a=B(X(a)))?a:X(a?b:c),
VLOOKUP:([a,b,c,d],j)=>(c=X(c))>b[3]-b[1]+1?K:(j=L(X(a),G([,b[1],b[2],b[1],b[4]]),!d||X(d)))<0?J:C(b[1]+c-1,b[2]+j),
INDEX:([b,r,c])=>e(r=X(r))?r:(c=c?X(c):1,r<1?H:r>b[4]-b[2]+1||c>b[3]-b[1]+1?K:C(b[1]+c-1,b[2]+r-1)),
MATCH:([a,b,c])=>(a=L(X(a),G(b),c?X(c):1))<0?J:a+1,
CONCAT:(a,r='')=>{for(let x of a)for(let y of x[0]=='g'?G(x):[X(x)])if(e(y=T(y)))return y;else r+=y;return r},
LEFT:([a,b])=>e(a=T(X(a)))?a:a.slice(0,X(b)),
RIGHT:([a,b])=>e(a=T(X(a)))?a:a.slice(-(b?X(b):1)),
LEN:([a])=>e(a=T(X(a)))?a:a.length,
DATE:([y,m,d])=>(y=X(y))<1900?M:(Date.UTC(y,X(m)-1,X(d))+22091616e5)/864e5,
YEAR:Y(0),MONTH:Y(5),DAY:Y(8)},
X=([q,a,b,c])=>q=='n'?a:q=='g'?C(a,b):q=='m'?e(a=N(X(a)))?a:a/b:q=='f'?F[a]?F[a](b):P:W(a,X(b),X(c)),
W=(q,x,y,c=/[<=>]/.test(q))=>(q=='&'?(x=T(x),y=T(y)):c||(x=N(x),y=N(y)),e(x)?x:e(y)?y:c?q.includes((c=o(x,y))<0?'<':c?'>':'='):q=='&'?x+y:q=='/'&&!y?Q:q=='^'&&!x&&!y?M:n(q=='+'?x+y:q=='-'?x-y:q=='*'?x*y:q=='/'?x/y:x**y)),
l=q=>['<>=<=>=','&','+-','*/','^'].findIndex(g=>g.includes(q))+1,
p=s=>{let w=[...s.matchAll(/([\d.]+)|"([^"]*)"|(\$?[A-Z]\$?\d+(:\$?[A-Z]\$?\d+)?)|(\w+)|(<>|[<>]=|.)/g)],i=0,h=v=>w[i]?.[6]==v,
a=([,n,s,r,,f]=w[i++],A=[])=>{if(n||s!=null)return['n',n?+n:s];if(r){let[p,q=p]=r.replace(/\$/g,'').split(':');D.push(r=['g',p.charCodeAt(),+p.slice(1),q.charCodeAt(),+q.slice(1)]);return r}if(f){if(!h('('))return['n',f=='TRUE'];do i++,A.push(c());while(h(','));i++;return['f',f,A]}return A=c(),i++,A},
u=()=>h('-')?(i++,['m',u(),-1]):a(),
m=(x=u())=>h('%')?(i++,['m',x,100]):x,
c=(q=1,x=m(),y,z)=>{while((z=l(y=w[i]?.[6]))>=q)i++,x=['b',y,x,c(z+1)];return x};return c()}
for(let i of f.readdirSync(I)){S={};let R=[],r='';
for(let q of(f.readFileSync(I+'/'+i+'/workbook.txt')+'').split('\n'))if(q){let[a,s]=q.split('\t'),c=a.charCodeAt(),w=+a.slice(1),x=S[c*1e3+w]={a,c,r:w};
if(s[0]=='='){R.push(x);D=x.d=[];try{x.f=p(s.slice(1))}catch{x.v=0}}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s!='FALSE'&&(isNaN(s)?s:+s)}
for(let x of R)x.d=R.filter(g=>x.d.some(([,c,r,d,h])=>g.c>=c&&g.c<=d&&g.r>=r&&g.r<=h));
for(let x of R){let s=new Set(x.d);for(let g of s)for(let y of g.d)s.add(y);s.has(x)&&(x.v=Z)}
for(let x of R){let y;try{y=C(x.c,x.r)}catch{y=0}r+=x.a+'\t'+(e(y)||(t(y)=='b'?T(y):JSON.stringify(y)))+'\n'}
f.mkdirSync(i=O+'/'+i);f.writeFileSync(i+'/values.txt',r)}
