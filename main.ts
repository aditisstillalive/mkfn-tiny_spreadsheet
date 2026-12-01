// Tiny spreadsheet: evaluates each workbook's formulas (make.fun's subset, SPEC.md) into values.txt.
// Values: number|string|boolean|null(blank)|{e:code}. Nodes: [n,v] literal, [g,c1,r1,c2,r2] reference/range,
// [m,a,-1|100] sign/percent, [f,NAME,args], [b,op,a,b]. Cells: S[col*1e3+row] = {ref,c,r, v value | f formula, d deps}.
import*as fs from'fs'
let[,,I='/input',O='/output']=process.argv,S,D,E=c=>({e:c}),er=v=>v?.e,ty=v=>(typeof v)[0],V='#VALUE!',NA='#N/A',
fin=x=>isFinite(x)?x:E('#NUM!'),
// coercions to number, text and boolean
N=(v,m)=>ty(v)=='s'?(m=/^\s*([+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v))?m[1]/(m[4]?100:1):E(V):er(v)?v:+v,
T=v=>ty(v)=='n'?''+ +v.toPrecision(15):ty(v)=='b'?v?'TRUE':'FALSE':v??'',
B=(v,u)=>v===null?!1:ty(v)=='s'?(u=v.toUpperCase())=='TRUE'||(u=='FALSE'?!1:E(V)):ty(v)=='n'?v!=0:v,
// comparison order: number < text < boolean; blank takes the other side's type; text case-folded
Z={n:0,s:'',b:!1,o:!1},rk=v=>'nsb'.indexOf(ty(v)),
ord=(a,b,x,y)=>(a===null&&(a=Z[ty(b)]),b===null&&(b=Z[ty(a)]),x=rk(a),y=rk(b),
  x-y||(x==1?(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0:a-b)),
// MATCH/VLOOKUP: 0-based position of v among cells of its type; t falsy exact, else last one at or below v
look=(v,L,t,f=-1,k=-1,o)=>{for(let x of L)if(k++,ty(x)==ty(v))if(o=ord(x,v),!t){if(!o)return k}else if(o>0)break;else f=k;return f},
cv=(c,r,x=S[c*1e3+r])=>x?'v'in x?x.v:x.v=ev(x.f)??0:null,
cells=([,c,r,d,e],o=[])=>{for(;r<=e;r++)for(let j=c;j<=d;j++)o.push(cv(j,r));return o},
// SUM/AVERAGE/MIN/MAX: numbers of a reference (its first error is the value), a value argument coerced
num=f=>(A,o=[])=>{for(let a of A)for(let v of a[0]=='g'?cells(a):[N(ev(a))]){if(er(v))return v;ty(v)=='n'&&o.push(v)}return f(o)},
sum=A=>A.reduce((s,x)=>s+x,0),
DAYS=22091616e5,
date=k=>([a])=>+new Date(ev(a)*864e5-DAYS).toISOString().substr(k,k?2:4),
FN={SUM:num(sum),AVERAGE:num(A=>sum(A)/A.length),MIN:num(A=>Math.min(...A)),MAX:num(A=>Math.max(...A)),
  COUNT:(A,n=0)=>{for(let a of A)if(a[0]=='g')for(let v of cells(a))n+=ty(v)=='n';else n+=ty(a=ev(a))=='s'?!er(N(a)):ty(a)<'o';return n},
  IF:([a,b,c])=>er(a=B(ev(a)))?a:ev(a?b:c),
  VLOOKUP:([a,b,c,d],k)=>(c=ev(c))>b[3]-b[1]+1?E('#REF!'):(k=look(ev(a),cells([,b[1],b[2],b[1],b[4]]),!d||ev(d)))<0?E(NA):cv(b[1]+c-1,b[2]+k),
  INDEX:([b,r,c])=>er(r=ev(r))?r:(c=c?ev(c):1,r<1?E(V):r>b[4]-b[2]+1||c>b[3]-b[1]+1?E('#REF!'):cv(b[1]+c-1,b[2]+r-1)),
  MATCH:([a,b,c])=>(a=look(ev(a),cells(b),c?ev(c):1))<0?E(NA):a+1,
  CONCAT:(A,s='')=>{for(let a of A)for(let v of a[0]=='g'?cells(a):[ev(a)])if(er(v=T(v)))return v;else s+=v;return s},
  LEFT:([a,b])=>er(a=T(ev(a)))?a:a.slice(0,ev(b)),
  RIGHT:([a,b])=>er(a=T(ev(a)))?a:a.slice(-(b?ev(b):1)),
  LEN:([a])=>er(a=T(ev(a)))?a:a.length,
  DATE:([y,m,d])=>(y=ev(y))<1900?E('#NUM!'):(Date.UTC(y,ev(m)-1,ev(d))+DAYS)/864e5,
  YEAR:date(0),MONTH:date(5),DAY:date(8)},
// evaluation, left to right: the first error met is the value
ev=([k,a,b,c])=>k=='n'?a:k=='g'?cv(a,b):k=='m'?er(a=N(ev(a)))?a:a/b:k=='f'?FN[a]?FN[a](b):E('#NAME?'):bin(a,ev(b),ev(c)),
bin=(o,x,y,c=/[<=>]/.test(o))=>(o=='&'?(x=T(x),y=T(y)):c||(x=N(x),y=N(y)),er(x)?x:er(y)?y:
  c?o.includes((c=ord(x,y))<0?'<':c?'>':'='):o=='&'?x+y:o=='/'&&!y?E('#DIV/0!'):o=='^'&&!x&&!y?E('#NUM!'):
  fin(o=='+'?x+y:o=='-'?x-y:o=='*'?x*y:o=='/'?x/y:x**y)),
// parser: precedence climbing over comparison < & < +- < */ < ^, then postfix %, prefix -, primary
lv=o=>['<>=<=>=','&','+-','*/','^'].findIndex(g=>g.includes(o))+1,
parse=s=>{
  let t=[...s.matchAll(/([\d.]+)|"([^"]*)"|(\$?[A-Z]\$?\d+(:\$?[A-Z]\$?\d+)?)|(\w+)|(<>|[<>]=|.)/g)],i=0,is=v=>t[i]?.[6]==v,
  P=([,n,s,r,,w]=t[i++],A=[])=>{
    if(n)return['n',+n];
    if(s!=null)return['n',s];
    if(r){let[p,q=p]=r.replace(/\$/g,'').split(':');D.push(r=['g',p.charCodeAt(),+p.slice(1),q.charCodeAt(),+q.slice(1)]);return r}
    if(w){if(!is('('))return['n',w=='TRUE'];do i++,A.push(C());while(is(','));i++;return['f',w,A]}
    return A=C(),i++,A},
  U=()=>is('-')?(i++,['m',U(),-1]):P(),
  Q=(a=U())=>is('%')?(i++,['m',a,100]):a,
  C=(p=1,a=Q(),o,q)=>{while((q=lv(o=t[i]?.[6]))>=p)i++,a=['b',o,a,C(q+1)];return a};
  return C()};
for(const id of fs.readdirSync(I)){
  S={};let F=[],out='';
  for(const l of fs.readFileSync(`${I}/${id}/workbook.txt`,'utf8').split('\n'))if(l){
    let[ref,s]=l.split('\t'),c=ref.charCodeAt(),r=+ref.slice(1),x=S[c*1e3+r]={ref,c,r};
    if(s[0]=='=')D=x.d=[],x.f=parse(s.slice(1)),F.push(x);
    else x.v=s[0]=="'"?s.slice(1):s=='TRUE'||s!='FALSE'&&(isNaN(s)?s:+s)}
  // static reference graph: a formula cell that reaches itself is #CIRC!
  for(const f of F)f.d=F.filter(g=>f.d.some(([,c,r,d,e])=>g.c>=c&&g.c<=d&&g.r>=r&&g.r<=e));
  for(const f of F){let s=new Set(f.d);for(const g of s)for(const h of g.d)s.add(h);s.has(f)&&(f.v=E('#CIRC!'))}
  for(const f of F){let v=cv(f.c,f.r);out+=f.ref+'\t'+(er(v)||(ty(v)=='s'?JSON.stringify(v):ty(v)=='b'?T(v):v))+'\n'}
  fs.mkdirSync(O+'/'+id);fs.writeFileSync(`${O}/${id}/values.txt`,out)}
