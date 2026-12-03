'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Camera, ChevronLeft, ChevronRight, ImagePlus, MessagesSquare, Plus, Send, X } from 'lucide-react';
import { useLanguage } from '../LanguageProvider';
import PhotoPicker from './PhotoPicker';
import './share.css';

type Post = { id: string; author_name: string; title: string; body: string; hashtags: string[]; images: string[]; created_at: string };
type Lightbox = { post: Post; index: number };
const pageSize = 10;
const bucket = 'jipoon-share';
const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const imageUrl = (path: string) => `${baseUrl}/storage/v1/object/public/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`;
const copy = {
  th: { title: 'มาแชร์กัน', subtitle: 'แชร์ทริคและความทรงจำสำหรับประเทศญี่ปุ่น', description: 'เรื่องราวดี ๆ ระหว่างทาง ภาพประทับใจ และเคล็ดลับที่อยากส่งต่อให้เพื่อนเที่ยวญี่ปุ่น', posts: 'เรื่องเล่าจากนักเดินทาง', empty: 'ยังไม่มีเรื่องเล่าในตอนนี้ มาเป็นคนแรกที่แบ่งปันเรื่องราวของคุณ', unavailable: 'ยังไม่สามารถโหลดโพสต์ได้ กรุณาลองใหม่อีกครั้ง', page: 'หน้า', create: 'สร้างโพสต์', author: 'ชื่อผู้โพสต์', postTitle: 'หัวข้อ', body: 'เรื่องราวหรือทริค', hashtags: 'แฮชแท็ก', hashtagsHint: 'คั่นแต่ละแท็กด้วยช่องว่าง สูงสุด 8 แท็ก', photos: 'รูปภาพ', photoHint: 'เลือกรูป 1–10 รูป รองรับ JPG, PNG, WebP ขนาดไม่เกิน 5 MB ต่อรูป', publish: 'แชร์เรื่องราว', publishing: 'กำลังอัปโหลดและบันทึก...', cancel: 'ยกเลิก', close: 'ปิด', error: 'บันทึกโพสต์ไม่สำเร็จ กรุณาลองอีกครั้ง', setup: 'ระบบโพสต์ยังไม่พร้อม กรุณาติดตั้งฐานข้อมูลสำหรับหน้าแชร์ก่อน', invalidPhoto: 'เลือกรูป JPG, PNG หรือ WebP ไม่เกิน 10 รูป และไม่เกิน 5 MB ต่อรูป', invalidText: 'กรุณากรอกชื่อ หัวข้อ และเรื่องราวอย่างน้อย 20 ตัวอักษร', morePhotos: 'ดูรูปทั้งหมด', previous: 'ก่อนหน้า', next: 'ถัดไป' },
  en: { title: 'Share stories', subtitle: 'Share tips and memories from Japan', description: 'Travel moments, favorite photos, and useful tips for fellow Japan travelers.', posts: 'Stories from travelers', empty: 'No stories yet. Be the first to share yours.', unavailable: 'Could not load posts. Please try again.', page: 'Page', create: 'Create post', author: 'Your name', postTitle: 'Title', body: 'Your story or tip', hashtags: 'Hashtags', hashtagsHint: 'Separate tags with spaces, up to 8', photos: 'Photos', photoHint: 'Choose 1–10 JPG, PNG, or WebP images, up to 5 MB each', publish: 'Share story', publishing: 'Uploading and saving...', cancel: 'Cancel', close: 'Close', error: 'Could not save your post. Please try again.', setup: 'Posting is not ready yet. Set up the sharing database first.', invalidPhoto: 'Choose up to 10 JPG, PNG, or WebP images, 5 MB or less each', invalidText: 'Enter your name, title, and a story of at least 20 characters', morePhotos: 'View all photos', previous: 'Previous', next: 'Next' },
  ja: { title: 'みんなでシェア', subtitle: '日本の旅のコツと思い出をシェア', description: '旅の思い出や写真、おすすめのコツをみんなに届けましょう。', posts: '旅人の投稿', empty: 'まだ投稿がありません。最初の思い出を共有しましょう。', unavailable: '投稿を読み込めませんでした。もう一度お試しください。', page: 'ページ', create: '投稿する', author: '投稿者名', postTitle: 'タイトル', body: '思い出や旅のコツ', hashtags: 'ハッシュタグ', hashtagsHint: 'スペースで区切って最大8個', photos: '写真', photoHint: 'JPG・PNG・WebPを1～10枚、1枚5 MB以下', publish: '投稿する', publishing: 'アップロード中...', cancel: 'キャンセル', close: '閉じる', error: '投稿を保存できませんでした。もう一度お試しください。', setup: '投稿機能の準備がまだできていません。データベースを設定してください。', invalidPhoto: 'JPG・PNG・WebPを10枚まで、1枚5 MB以下で選んでください', invalidText: '名前、タイトル、20文字以上の本文を入力してください', morePhotos: '写真をすべて見る', previous: '前へ', next: '次へ' },
} as const;

export default function SharePage() {
  const { language } = useLanguage();
  const t = copy[language];
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [composer, setComposer] = useState(false);
  const [thanks,setThanks]=useState(false);
  useEffect(()=>{if(!thanks)return;const timer=setTimeout(()=>setThanks(false),3000);return()=>clearTimeout(timer)},[thanks]);
  const [lightbox, setLightbox] = useState<Lightbox | null>(null);
  const [author, setAuthor] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tags, setTags] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const previews = useMemo(() => files.map(file => URL.createObjectURL(file)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);
  useEffect(() => { document.title = `${t.title} — jipoon Travel`; document.documentElement.lang = language; }, [language, t.title]);
  useEffect(() => {
    if (!composer && !lightbox) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) { setComposer(false); setLightbox(null); }
      if (lightbox && event.key === 'ArrowRight') setLightbox(value => value && ({ ...value, index: (value.index + 1) % value.post.images.length }));
      if (lightbox && event.key === 'ArrowLeft') setLightbox(value => value && ({ ...value, index: (value.index - 1 + value.post.images.length) % value.post.images.length }));
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey); };
  }, [composer, lightbox, submitting]);
  const loadPosts = useCallback(async (nextPage: number) => {
    if (!baseUrl || !publicKey) { setLoadError(true); setLoading(false); return; }
    setLoading(true); setLoadError(false);
    try {
      const offset = (nextPage - 1) * pageSize;
      const response = await fetch(`${baseUrl}/rest/v1/jipoon_share_posts?select=id,author_name,title,body,hashtags,images,created_at&order=created_at.desc,id.desc&limit=${pageSize}&offset=${offset}`, { headers: { apikey: publicKey, Authorization: `Bearer ${publicKey}`, Prefer: 'count=exact' } });
      if (!response.ok) throw new Error('load');
      const rows = await response.json() as Post[];
      const count = Number(response.headers.get('content-range')?.split('/')[1]);
      setPosts(rows);
      setTotal(Number.isFinite(count) ? count : rows.length);
    } catch { setLoadError(true); setPosts([]); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void loadPosts(page); }, [page, loadPosts]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const locale = language === 'th' ? 'th-TH' : language === 'ja' ? 'ja-JP' : 'en-US';
  const publish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setFormError('');
    if (author.trim().length < 2 || title.trim().length < 3 || body.trim().length < 20) { setFormError(t.invalidText); return; }
    if (files.length < 1 || files.length > 10 || files.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)) { setFormError(t.invalidPhoto); return; }
    if (!baseUrl || !publicKey) { setFormError(t.setup); return; }
    setSubmitting(true);
    try {
      const folder = crypto.randomUUID().toLowerCase();
      const paths: string[] = [];
      for (const file of files) {
        const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
        const path = `${folder}/${crypto.randomUUID().toLowerCase()}.${extension}`;
        console.log('Uploading to path:', path);
        const response = await fetch(`${baseUrl}/storage/v1/object/${bucket}/${path}`, { method: 'POST', headers: { apikey: publicKey, Authorization: `Bearer ${publicKey}`, 'Content-Type': file.type, 'x-upsert': 'false' }, body: file });
        if (!response.ok) throw new Error('upload');
        paths.push(path);
      }
      console.log('All uploaded paths:', paths);
      const hashtags = Array.from(new Set(tags.split(/[\s,]+/).map(value => value.replace(/^#/, '').trim()).filter(Boolean))).slice(0, 8);
      const payload = { author_name: author.trim(), title: title.trim(), body: body.trim(), hashtags, images: paths };
      console.log('Sending post payload:', payload);
      const response = await fetch(`${baseUrl}/rest/v1/jipoon_share_posts`, { method: 'POST', headers: { apikey: publicKey, Authorization: `Bearer ${publicKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(payload) });
      if (!response.ok) {
        const errorData = await response.text();
        console.error('Post failed:', response.status, errorData);
        throw new Error('post');
      }
      setThanks(true); setComposer(false); setAuthor(''); setTitle(''); setBody(''); setTags(''); setFiles([]);
      setPage(1); await loadPosts(1);
    } catch { setFormError(t.error); }
    finally { setSubmitting(false); }
  };
  return <main className="share-page">{thanks && createPortal(<div className="share-overlay"><section className="share-compose" role="status">ขอบคุณที่แชร์เรื่องราว รอแอดมินดำเนินการอนุมัติ</section></div>,document.body)}
    <section className="share-hero"><div><span className="share-eyebrow"><MessagesSquare size={17}/> JIPOON STORIES</span><h1>{t.title}</h1><h2>{t.subtitle}</h2><p>{t.description}</p></div><div className="share-hero-art" aria-hidden="true"><span>✿</span><div className="share-sun"/><div className="share-fuji"/><div className="share-note"><Camera size={28}/><span>JAPAN</span></div></div></section>
    <section className="share-feed" aria-label={t.posts}><div className="share-feed-heading"><div><span className="share-eyebrow">JAPAN MEMORIES</span><h2>{t.posts}</h2></div><span>{total} {language === 'th' ? 'โพสต์' : language === 'ja' ? '件' : 'posts'}</span></div>
      {loading && <div className="share-state" role="status"><span className="share-loading"/>{language === 'th' ? 'กำลังโหลดเรื่องเล่า...' : language === 'ja' ? '読み込み中...' : 'Loading stories...'}</div>}
      {!loading && loadError && <div className="share-state"><MessagesSquare size={32}/><p>{t.unavailable}</p></div>}
      {!loading && !loadError && posts.length === 0 && <div className="share-state"><ImagePlus size={38}/><p>{t.empty}</p></div>}
      {!loading && posts.map(post => <article className="share-card" key={post.id}><div className="share-card-meta"><span className="share-avatar">{post.author_name.slice(0, 1).toUpperCase()}</span><strong>{post.author_name}</strong><span className="share-date"><CalendarDays size={14}/><time dateTime={post.created_at}>{new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(post.created_at))}</time></span></div><h3>{post.title}</h3><p className="share-body">{post.body}</p><div className={`share-photos ${post.images.length === 1 ? 'single' : ''}`}>{post.images.slice(0, 6).map((path, index) => <button type="button" key={path} onClick={() => setLightbox({ post, index })} aria-label={`${t.morePhotos} ${index + 1}`}><img src={imageUrl(path)} alt={`${post.title} ${index + 1}`} loading="lazy"/>{index === 5 && post.images.length > 6 && <span className="share-more-photos">+{post.images.length - 6}</span>}</button>)}</div>{post.hashtags.length > 0 && <div className="share-tags">{post.hashtags.map(tag => <span key={tag}>#{tag}</span>)}</div>}</article>)}
      {!loading && !loadError && pageCount > 1 && <nav className="share-pagination" aria-label={t.page}><button type="button" disabled={page === 1} onClick={() => setPage(value => value - 1)} aria-label={t.previous}><ArrowLeft size={17}/></button>{Array.from({ length: pageCount }, (_, index) => <button type="button" key={index} aria-current={page === index + 1 ? 'page' : undefined} onClick={() => setPage(index + 1)}>{index + 1}</button>)}<button type="button" disabled={page === pageCount} onClick={() => setPage(value => value + 1)} aria-label={t.next}><ArrowRight size={17}/></button></nav>}
      <div className="share-create-row"><button type="button" onClick={() => { setFormError(''); setComposer(true); }}><Plus size={19}/>{t.create}</button></div>
    </section>
    {composer && typeof document !== 'undefined' && createPortal(<div className="share-overlay" onMouseDown={event => { if (event.target === event.currentTarget && !submitting) setComposer(false); }}><section className="share-compose" role="dialog" aria-modal="true" aria-label={t.create}><div className="share-dialog-heading"><div><span className="share-eyebrow"><ImagePlus size={15}/> JIPOON STORIES</span><h2>{t.create}</h2></div><button type="button" aria-label={t.close} disabled={submitting} onClick={() => setComposer(false)}><X size={21}/></button></div><form onSubmit={publish}><label>{t.author}<input value={author} onChange={event => setAuthor(event.target.value)} maxLength={40} required/></label><label>{t.postTitle}<input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} required/></label><label>{t.body}<textarea value={body} onChange={event => setBody(event.target.value)} maxLength={5000} rows={6} required/></label><label>{t.hashtags}<input value={tags} onChange={event => setTags(event.target.value)} placeholder="#Tokyo #Japan"/><small>{t.hashtagsHint}</small></label><PhotoPicker language={language} label={t.photos} hint={t.photoHint} files={files} onChange={selected => { setFiles(selected); setFormError(''); }}/>{previews.length > 0 && <div className="share-previews">{previews.map((src, index) => <img key={src} src={src} alt={`${t.photos} ${index + 1}`}/>)}</div>}{formError && <p className="share-form-error" role="alert">{formError}</p>}<div className="share-form-actions"><button type="button" onClick={() => setComposer(false)} disabled={submitting}>{t.cancel}</button><button type="submit" disabled={submitting}><Send size={17}/>{submitting ? t.publishing : t.publish}</button></div></form></section></div>, document.body)}
    {lightbox && typeof document !== 'undefined' && createPortal(<div className="share-overlay" onMouseDown={event => { if (event.target === event.currentTarget) setLightbox(null); }}><section className="share-lightbox" role="dialog" aria-modal="true" aria-label={lightbox.post.title}><div className="share-lightbox-top"><strong>{lightbox.post.title}</strong><span>{lightbox.index + 1} / {lightbox.post.images.length}</span><button type="button" aria-label={t.close} onClick={() => setLightbox(null)}><X size={21}/></button></div><div className="share-lightbox-stage"><button type="button" aria-label={t.previous} onClick={() => setLightbox(value => value && ({ ...value, index: (value.index - 1 + value.post.images.length) % value.post.images.length }))}><ChevronLeft size={26}/></button><img src={imageUrl(lightbox.post.images[lightbox.index])} alt={`${lightbox.post.title} ${lightbox.index + 1}`}/><button type="button" aria-label={t.next} onClick={() => setLightbox(value => value && ({ ...value, index: (value.index + 1) % value.post.images.length }))}><ChevronRight size={26}/></button></div><div className="share-lightbox-thumbs">{lightbox.post.images.map((path, index) => <button type="button" key={path} aria-current={index === lightbox.index ? 'true' : undefined} onClick={() => setLightbox(value => value && ({ ...value, index }))}><img src={imageUrl(path)} alt={`${lightbox.post.title} ${index + 1}`}/></button>)}</div></section></div>, document.body)}
  </main>;
}
