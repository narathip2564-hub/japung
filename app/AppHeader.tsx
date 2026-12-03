'use client';
import { BedDouble, Calculator, CalendarDays, MapPinned, MessagesSquare } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './LanguageProvider';
import { translate, type Language } from './i18n';
import InstallGuide from './InstallGuide';
export default function AppHeader() { const {language,changeLanguage}=useLanguage(); const pathname=usePathname(); const active=pathname?.startsWith('/share')?'share':pathname?.startsWith('/trip')?'trip':pathname?.startsWith('/hotels')?'hotels':pathname?.startsWith('/places')?'places':'converter'; const t=(text:string)=>translate(language,text); const shareLabel=language==='th'?'มาแชร์กัน':language==='ja'?'思い出をシェア':'Share stories'; if(pathname==='/viinpanel'||pathname?.startsWith('/viinpanel/'))return null; return <>
    <header className="header"><div className="header-inner">
      <Link href="/" className="brand" aria-label={t("jipoon Travel หน้าหลัก")}><img src="/jipoon-logo.svg" alt="" width="54" height="50"/><span>jipoon<span className="brand-travel">TRAVEL</span></span></Link>
      <nav className="main-nav" data-active={active}><Link href="/" className="nav-link" aria-current={active==='converter'?'page':undefined}><Calculator size={18}/> {t("แปลงสกุลเงิน")}</Link><Link href="/places" className="nav-link" aria-current={active==='places'?'page':undefined}><MapPinned size={18}/>{language === 'th' ? 'แนะนำที่เที่ยว' : language === 'en' ? 'Places to visit' : 'おすすめ観光スポット'}</Link><Link href="/hotels" className="nav-link" aria-current={active==='hotels'?'page':undefined}><BedDouble size={18}/>{language === 'th' ? 'แนะนำที่พัก' : language === 'en' ? 'Where to stay' : 'おすすめの宿泊先'}</Link><Link href="/trip" className="nav-link" aria-current={active==='trip'?'page':undefined}><CalendarDays size={18}/>{language === 'th' ? 'จัดทริป' : language === 'en' ? 'Plan a trip' : '旅を計画'}</Link><Link href="/share" className="nav-link nav-share" aria-current={active==='share'?'page':undefined}><MessagesSquare size={18}/>{shareLabel}</Link><span className="nav-indicator" aria-hidden="true"/></nav>
      <InstallGuide language={language}/>
      <Link href="/share" className="mobile-share-link" aria-current={active==='share'?'page':undefined}><MessagesSquare size={17}/>{shareLabel}</Link>
      <div className="language-picker" role="group" aria-label={t('ภาษา')}>
        {([{ code: 'th', label: 'ไทย', short: 'TH' }, { code: 'en', label: 'English', short: 'EN' }, { code: 'ja', label: '日本語', short: 'JP' }] as const).map(({ code, label, short }) => (
          <button key={code} type="button" lang={code} aria-label={label} title={label} aria-pressed={language === code} onClick={() => changeLanguage(code)}>{short}</button>
        ))}
      </div>
    </div></header>
</>; }
