// self-check of the signing logic and the page handler with fake req/res
process.env.INVITE_SECRET='test-secret-123'; process.env.ADMIN_PORTAL_KEY='portal-KEY-xyz';
process.chdir('d:/wedding_resvp/client-site-satyabrat-anindita');
const assert=require('assert');
const L=require(process.cwd()+'/api/_lib.js'), page=require(process.cwd()+'/api/page.js'), inv=require(process.cwd()+'/api/invite.js');
const run=(h,q,extra={})=>new Promise(r=>{const res={headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v},end(b){r({code:this.statusCode,body:String(b)})}};h({query:q,headers:{},...extra},res)});
(async()=>{
 const a=L.signInvite('Mr.  Rahul Das'); const seg=a.slug+'-'+a.code;
 assert.equal(a.slug,'Mr.-Rahul-Das'); assert.equal(L.verifySegment(seg),'Mr. Rahul Das');
 assert.equal(L.verifySegment('Mr.-Rahul-Dass-'+a.code),null,'name tamper');
 assert.equal(L.verifySegment('mr.-Rahul-Das-'+a.code),null,'case tamper');
 const c2=a.code.slice(0,9)+(a.code[9]==='a'?'b':'a'); assert.equal(L.verifySegment(a.slug+'-'+c2),null,'code tamper');
 const b=L.signInvite('সুমিত দত্ত'); assert.equal(L.verifySegment(encodeURIComponent(b.slug+'-'+b.code)),'সুমিত দত্ত');
 assert.equal(L.signInvite('   '),null);
 assert.equal(L.signInvite('Mr. Rahul Das').code,L.signInvite('Mr. Rahul Das').code,'same name, same link');
 assert.equal(L.signInvite('Sen & Family').slug,'Sen-and-Family');
 let r=await run(page,{seg}); assert.equal(r.code,200); assert(r.body.includes('<meta name="invitee" content="Mr. Rahul Das">'));
 r=await run(page,{seg:'Hacker-'+a.code}); assert.equal(r.code,404);
 r=await run(page,{seg:'random'}); assert.equal(r.code,404);
 r=await run(page,{seg:'portal-KEY-xyz'}); assert.equal(r.code,200); assert(!r.body.includes('__TOKEN__'));
 const tok=/const TOKEN = '([^']+)'/.exec(r.body)[1];
 r=await run(inv,{}, {method:'POST',headers:{'x-admin-token':tok},body:{name:'<script>x</script> Anu'}}); const d=JSON.parse(r.body);
 assert(d.ok && !d.path.includes('<')); console.log('generated', d.path, d.name);
 r=await run(page,{seg:decodeURIComponent(d.path.slice(1))}); assert.equal(r.code,200);
 r=await run(inv,{}, {method:'POST',headers:{'x-admin-token':'bad'},body:{name:'x'}}); assert.equal(r.code,401);
 console.log('all checks passed', seg);
})();
