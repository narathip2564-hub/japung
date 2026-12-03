'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, MoreVertical, Plus, Share2, Smartphone, X } from 'lucide-react';
import type { Language } from './i18n';
import './install-guide.css';

type Platform = 'ios' | 'android';
const copy = {
  th: { trigger: 'วิธีติดตั้ง', title: 'ติดตั้ง jipoon ไว้หน้าโฮม', intro: 'เปิดใช้ได้ทันทีจากไอคอนบนหน้าจอ เลือกระบบของคุณแล้วทำตามภาพทีละขั้น', ios: ['เปิดลิงก์ใน Safari', 'แตะปุ่มแชร์ด้านล่าง', 'เลือก “เพิ่มไปยังหน้าจอโฮม”', 'แตะ “เพิ่ม” แล้วเปิดจากหน้าโฮม'], android: ['เปิดลิงก์ใน Chrome', 'แตะเมนูจุดสามจุด', 'เลือก “ติดตั้งแอป” หรือ “เพิ่มไปยังหน้าจอหลัก”', 'ยืนยัน แล้วเปิดจากหน้าโฮม'], line: 'หากเปิดลิงก์จาก LINE หรือแอปโซเชียล ให้ใช้เมนูของแอปเลือกเปิดในเบราว์เซอร์ก่อน', close: 'ปิดวิธีติดตั้ง', step: 'ขั้นที่' },
  en: { trigger: 'Install guide', title: 'Add jipoon to your home screen', intro: 'Open jipoon from an icon on your device. Follow the pictures for your platform.', ios: ['Open the link in Safari', 'Tap the Share button below', 'Choose “Add to Home Screen”', 'Tap “Add”, then open it from your home screen'], android: ['Open the link in Chrome', 'Tap the three-dot menu', 'Choose “Install app” or “Add to Home screen”', 'Confirm, then open it from your home screen'], line: 'If you opened the link in LINE or another social app, use its menu to open the link in your browser first.', close: 'Close install guide', step: 'Step' },
  ja: { trigger: 'インストール方法', title: 'jipoonをホーム画面に追加', intro: 'ホーム画面のアイコンからすぐに開けます。お使いの端末を選び、画像に沿って操作してください。', ios: ['Safariでリンクを開く', '画面下部の共有ボタンをタップ', '「ホーム画面に追加」を選択', '「追加」をタップしてホーム画面から開く'], android: ['Chromeでリンクを開く', '右上の3点メニューをタップ', '「アプリをインストール」または「ホーム画面に追加」を選択', '確認してホーム画面から開く'], line: 'LINEなどのアプリ内で開いた場合は、アプリのメニューからブラウザで開いてください。', close: 'インストール方法を閉じる', step: 'ステップ' },
} as const;

function StepPicture({ platform, step }: { platform: Platform; step: number }) {
  const ios = platform === 'ios';
  return <svg className="install-step-picture" viewBox="0 0 240 150" role="img" aria-label={`${ios ? 'iOS' : 'Android'} step ${step + 1}`}>
    <rect width="240" height="150" rx="18" fill={ios ? '#eef7ff' : '#f0faf5'} />
    <circle cx="26" cy="25" r="10" fill="#fff" opacity=".8"/><circle cx="215" cy="121" r="17" fill="#fff" opacity=".7"/>
    <rect x="78" y="7" width="84" height="137" rx="15" fill="#263f56"/><rect x="82" y="11" width="76" height="129" rx="11" fill="#fff"/>
    <rect x="105" y="13" width="30" height="4" rx="2" fill="#263f56"/>
    {step === 0 && <><rect x="87" y="28" width="66" height="13" rx="6" fill="#e8f3fa"/><rect x="93" y="34" width="36" height="2" rx="1" fill="#80a5bd"/><circle cx="120" cy="80" r="21" fill={ios ? '#d8edff' : '#e0f4e6'}/><path d={ios ? 'M120 63l-8 22 21-11z' : 'M120 61a19 19 0 1 0 0 38 19 19 0 0 0 0-38z'} fill={ios ? '#288ad0' : '#52ab68'}/><rect x="91" y="115" width="58" height="7" rx="4" fill="#e8f3fa"/></>}
    {step === 1 && <><rect x="89" y="29" width="62" height="65" rx="7" fill="#e8f3fa"/><rect x="94" y="37" width="50" height="4" rx="2" fill="#b7d4e5"/><rect x="94" y="48" width="43" height="4" rx="2" fill="#b7d4e5"/><rect x="90" y="105" width="60" height="25" rx="7" fill={ios ? '#d8edff' : '#e0f4e6'}/>{ios ? <><path d="M120 121V107m-6 6 6-6 6 6" fill="none" stroke="#2684cb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><path d="M112 118v7h16v-7" fill="none" stroke="#2684cb" strokeWidth="2"/></> : <><circle cx="120" cy="111" r="2.3" fill="#28845b"/><circle cx="120" cy="118" r="2.3" fill="#28845b"/><circle cx="120" cy="125" r="2.3" fill="#28845b"/></>}</>}
    {step === 2 && <><rect x="87" y="28" width="66" height="102" rx="8" fill="#f5f9fc"/><rect x="93" y="37" width="54" height="8" rx="4" fill="#e1edf4"/><rect x="92" y="61" width="56" height="27" rx="6" fill={ios ? '#d8edff' : '#e0f4e6'}/><rect x="98" y="69" width="12" height="12" rx="3" fill={ios ? '#278bd1' : '#52ad69'}/><path d="M104 72v6m-3-3h6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/><rect x="115" y="70" width="28" height="3" rx="1.5" fill="#779bb2"/><rect x="115" y="76" width="23" height="3" rx="1.5" fill="#aec7d5"/><rect x="93" y="99" width="47" height="4" rx="2" fill="#d5e6ef"/></>}
    {step === 3 && <><rect x="88" y="31" width="64" height="58" rx="7" fill="#f5f9fc"/><rect x="94" y="39" width="52" height="4" rx="2" fill="#c4dce9"/><rect x="96" y="53" width="48" height="23" rx="7" fill={ios ? '#d8edff' : '#e0f4e6'}/><rect x="105" y="101" width="30" height="30" rx="8" fill="#2684cb"/><text x="120" y="123" textAnchor="middle" fontSize="21" fontWeight="900" fill="white">j</text><path d="M176 44l8 8 15-17" fill="none" stroke="#62b693" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></>}
    <path d="M51 76h18m-6-6 6 6-6 6" fill="none" stroke={ios ? '#6faed5' : '#73bd91'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export default function InstallGuide({ language }: { language: Language }) {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>('ios');
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const c = copy[language];
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', onKeyDown); triggerRef.current?.focus(); };
  }, [open]);
  return <>
    <button ref={triggerRef} type="button" className="install-guide-trigger" onClick={() => { setPlatform('ios'); setOpen(true); }} aria-haspopup="dialog"><Smartphone size={17}/><span>{c.trigger}</span></button>
    {mounted && open && createPortal(<div className="install-guide-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="install-guide-dialog" role="dialog" aria-modal="true" aria-labelledby="install-guide-title" aria-describedby="install-guide-intro">
        <div className="install-guide-heading"><div className="install-guide-mark"><img src="/app-icon-192.png" width="42" height="42" alt=""/></div><div><h2 id="install-guide-title">{c.title}</h2><p id="install-guide-intro">{c.intro}</p></div><button ref={closeRef} type="button" className="install-guide-close" aria-label={c.close} onClick={() => setOpen(false)}><X size={21}/></button></div>
        <div className="install-guide-tabs" role="tablist" aria-label="Platform"><button type="button" role="tab" aria-selected={platform === 'ios'} onClick={() => setPlatform('ios')}>iOS · iPhone / iPad</button><button type="button" role="tab" aria-selected={platform === 'android'} onClick={() => setPlatform('android')}>Android</button></div>
        <div className="install-guide-note"><MoreVertical size={18}/><span>{c.line}</span></div>
        <div className="install-guide-steps" role="tabpanel">{c[platform].map((instruction, index) => <div className="install-guide-step" key={`${platform}-${index}`}><StepPicture platform={platform} step={index}/><div className="install-guide-step-text"><span>{c.step} {index + 1}</span><p>{instruction}</p></div></div>)}</div>
        <div className="install-guide-footer"><Check size={17}/><span>jipoon Travel</span><span className="install-guide-footer-icons"><Share2 size={15}/><Plus size={15}/></span></div>
      </section>
    </div>, document.body)}
  </>;
}
