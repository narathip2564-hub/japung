'use client';
import {useState} from 'react';
import '../share/share.css';
import {ShieldCheck, LogOut, Check, X, Inbox, ArrowUpRight} from 'lucide-react';
import Link from 'next/link';
import './panel.css';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
type Post={id:string;title:string;body:string;author_name:string;images:string[]};
export default function Panel(){
 const [token,setToken]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[posts,setPosts]=useState<Post[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const headers=(access:string)=>({apikey:key,Authorization:`Bearer ${access}`,'Content-Type':'application/json'});
 async function load(access:string){const r=await fetch(`${url}/rest/v1/jipoon_share_posts?status=eq.pending&order=created_at.desc`,{headers:headers(access)});if(!r.ok)throw Error('โหลดโพสต์ไม่ได้ กรุณาตรวจว่ารัน SQL ระบบอนุมัติครบแล้ว');setPosts(await r.json())}
 async function login(e:React.FormEvent){
 e.preventDefault();setBusy(true);setError('');
 try{
 if(!url||!key)throw Error('ยังไม่ได้ตั้งค่าเชื่อมต่อ Supabase');
 const r=await fetch(`${url}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({email:email.trim(),password})});
 const session=await r.json();
 if(!r.ok){const code=session.error_code||session.code;throw Error(code==='email_not_confirmed'?'บัญชีนี้ยังไม่ได้ยืนยันอีเมล กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ':code==='invalid_credentials'?'อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาใช้บัญชีที่สร้างใน Supabase Authentication':r.status===429?'ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่':'Supabase Auth ไม่อนุญาตให้เข้าสู่ระบบ ('+r.status+')');}
 const check=await fetch(`${url}/rest/v1/rpc/is_viin_admin`,{method:'POST',headers:headers(session.access_token),body:'{}'});
 if(!check.ok)throw Error('เข้าสู่ระบบได้แล้ว แต่ตรวจสิทธิ์ไม่ได้ กรุณารัน SQL ระบบอนุมัติให้ครบ');
 if(await check.json()!==true)throw Error('อีเมลและรหัสผ่านถูกต้อง แต่บัญชีนี้ยังไม่มีสิทธิ์แอดมิน กรุณาเพิ่ม User UID ในตาราง viin_admins');
 await load(session.access_token);setToken(session.access_token);setPassword('');
 }catch(error){setError(error instanceof TypeError?'เชื่อมต่อ Supabase ไม่สำเร็จ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่':error instanceof Error?error.message:'เข้าสู่ระบบไม่สำเร็จ')}finally{setBusy(false)}
 }
 async function review(id:string,status:string){setBusy(true);setError('');try{const r=await fetch(`${url}/rest/v1/jipoon_share_posts?id=eq.${id}`,{method:'PATCH',headers:headers(token),body:JSON.stringify({status})});if(!r.ok)throw Error();await load(token)}catch{setError('ดำเนินการไม่สำเร็จ กรุณาเข้าสู่ระบบใหม่')}finally{setBusy(false)}}
 return <main className="viin-page"><div className="viin-top"><Link href="/viinpanel" className="viin-brand"><span><ShieldCheck size={23}/></span>viin<span className="viin-brand-sub">PANEL</span></Link><Link href="/share" className="viin-site">ดูหน้าเว็บไซต์ <ArrowUpRight size={16}/></Link></div>{!token?<section className="viin-login"><div className="viin-login-icon"><ShieldCheck size={32}/></div><span className="viin-kicker">JIPOON ADMIN SPACE</span><h1>ยินดีต้อนรับกลับมา</h1><p>เข้าสู่ระบบเพื่อดูแลเรื่องเล่าและความทรงจำ</p>{error&&<p className="viin-error" role="alert">{error}</p>}<form onSubmit={login}><label>อีเมลแอดมิน<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>รหัสผ่าน<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="viin-primary" disabled={busy}>{busy?'กำลังเข้าสู่ระบบ…':'เข้าสู่ระบบ'}</button></form></section>:<><div className="viin-heading"><div><span className="viin-kicker">CONTENT REVIEW</span><h1>ดูแลเรื่องเล่าของชุมชน</h1><p>ตรวจข้อความและรูปภาพก่อนเผยแพร่บนหน้า มาแชร์กัน</p></div><button className="viin-logout" onClick={()=>{setToken('');setPosts([])}}><LogOut size={16}/>ออกจากระบบ</button></div><div className="viin-stat"><span><Inbox size={23}/></span><div><strong>{posts.length}</strong><p>โพสต์รออนุมัติ</p></div><small>รอการตรวจสอบจากคุณ</small></div>{error&&<p className="viin-error" role="alert">{error}</p>}{!posts.length&&<div className="viin-empty"><Check size={30}/><h2>ตรวจครบแล้ว</h2><p>เมื่อมีเรื่องเล่าใหม่ จะปรากฏในรายการนี้</p></div>}<div className="viin-posts">{posts.map(p=><article className="viin-card" key={p.id}><div className="viin-post-meta"><span className="viin-avatar">{p.author_name.slice(0,1)}</span><strong>{p.author_name}</strong><span className="viin-pending">รออนุมัติ</span></div><h2>{p.title}</h2><p className="share-body">{p.body}</p><div className="share-photos">{p.images.map(path=><a key={path} href={`${url}/storage/v1/object/public/jipoon-share/${path}`} target="_blank" rel="noreferrer"><img src={`${url}/storage/v1/object/public/jipoon-share/${path}`} alt={p.title}/></a>)}</div><div className="viin-actions"><button className="viin-reject" disabled={busy} onClick={()=>review(p.id,'rejected')}><X size={17}/>ไม่อนุมัติ</button><button className="viin-primary" disabled={busy} onClick={()=>review(p.id,'approved')}><Check size={17}/>อนุมัติเผยแพร่</button></div></article>)}</div></>}</main>
}
