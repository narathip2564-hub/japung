'use client';
import { Calculator, Heart } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './LanguageProvider';
import { translate, type Language } from './i18n';
export default function AppHeader() { const {language,changeLanguage}=useLanguage(); const pathname=usePathname(); const active=pathname?.startsWith('/places')?'places':'converter'; const t=(text:string)=>translate(language,text); return <>
    <header className="header"><div className="header-inner">
      <Link href="/" className="brand" aria-label={t("Japung Travel หน้าหลัก")}><img src="/logo.svg" alt="" width="54" height="50"/><span>japung<span className="brand-travel">TRAVEL</span></span></Link>
      <nav className="main-nav" data-active={active}><Link href="/" className="nav-link" aria-current={active==='converter'?'page':undefined}><Calculator size={18}/> {t("แปลงสกุลเงิน")}</Link><Link href="/places" className="nav-link" aria-current={active==='places'?'page':undefined}>{language === 'th' ? 'แนะนำสถานที่เที่ยว' : language === 'en' ? 'Places to visit' : 'おすすめ観光スポット'}</Link><span className="nav-indicator" aria-hidden="true"/></nav>
      <span className="header-note">{t("เพื่อนตัวเล็ก ในทริปใหญ่ของคุณ")} <Heart size={15}/></span>
      <div className="language-picker" role="group" aria-label={t('ภาษา')}>
        {([{ code: 'th', label: 'ไทย', short: 'TH' }, { code: 'en', label: 'English', short: 'EN' }, { code: 'ja', label: '日本語', short: 'JP' }] as const).map(({ code, label, short }) => (
          <button key={code} type="button" lang={code} aria-label={label} title={label} aria-pressed={language === code} onClick={() => changeLanguage(code)}>{short}</button>
        ))}
      </div>
    </div></header>
</>; }
