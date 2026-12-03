'use client';

import { useEffect, useState } from 'react';
import { conversionLabel, locales, translate, type Language } from './i18n';
import { useLanguage } from './LanguageProvider';
import { ArrowDownUp, Check, ChevronDown, Copy, Heart, Info, RefreshCw, Wallet, X } from 'lucide-react';

type Rate = { rate: number; date: string };
const amounts = [100, 500, 1000, 3000, 5000, 10000];

export default function Home() {
  const { language } = useLanguage();
  const t = (text: string) => translate(language, text);
  const money = (n: number, digits = 2) => n.toLocaleString(locales[language], { minimumFractionDigits: digits, maximumFractionDigits: digits });
  useEffect(() => { document.title = 'jipoon Travel — ' + translate(language, 'เพื่อนเที่ยวญี่ปุ่นของคุณ'); }, [language]);

  const [amount, setAmount] = useState('1000');
  const [live, setLive] = useState<Rate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reverse, setReverse] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  async function refresh(silent = false) {
    if (!silent) setLoading(true); setError('');
    try {
      const res = await fetch('https://api.frankfurter.dev/v2/rates?base=JPY&quotes=THB', { signal: AbortSignal.timeout(10000) });
      if (!res.ok) throw new Error('fetch');
      const data = await res.json();
      const row = data.find((r: { base: string; quote: string }) => r.base === 'JPY' && r.quote === 'THB');
      if (!row || !Number.isFinite(row.rate) || row.rate <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(row.date)) throw new Error('data');
      setLive({ rate: row.rate, date: row.date });
    } catch { setError('โหลดเรทไม่สำเร็จ ลองอีกครั้ง'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); const timer = window.setInterval(() => void refresh(true), 60 * 60 * 1000); return () => window.clearInterval(timer); }, []);
  const rate = live?.rate;
  const validRate = typeof rate === 'number' && Number.isFinite(rate) && rate > 0 && rate <= 100;
  const numeric = Number(amount);
  const validAmount = amount !== '' && Number.isFinite(numeric) && numeric >= 0 && numeric <= 1000000000;
  const result = validRate && validAmount ? (reverse ? numeric / rate! : numeric * rate!) : null;
  const unit = t(reverse ? 'เยน' : 'บาท');
  async function copy() {
    if (result === null) return;
    try { await navigator.clipboard.writeText(`${money(numeric)} ${t(reverse ? 'บาท' : 'เยน')} ≈ ${money(result)} ${unit}`); setCopied(true); setCopyError(''); setTimeout(() => setCopied(false), 2000); }
    catch { setCopyError('คัดลอกไม่ได้ กรุณาเลือกข้อความผลลัพธ์เพื่อคัดลอก'); }
  }

  return <>

    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow"><span/> {t("YOUR LITTLE JAPAN BUDDY")}</span><h1>{t("เที่ยวญี่ปุ่นให้สนุก")}<br/>{t("เรื่องเงินเยน")} <span>{t("ให้เราช่วย!")}</span></h1><p>{t("เห็นราคาเยน ก็รู้ราคาไทย")}<br className="mobile-break"/> {t("คำนวณง่าย ช้อปสบายใจตลอดทริป")}</p></div>
        <div className="hero-art"><img src="/japan.svg" alt={t("น้องข้าวปั้นเที่ยวภูเขาฟูจิ พร้อมถุงช้อปปิ้งและเสาโทริอิ")}/><span className="hello">こんにちは! <span>{t("เที่ยวให้สนุกนะ")}</span></span></div>
      </section>

      <div className="workspace">
        <section className="converter card" id="converter" aria-labelledby="converter-title">
          <div className="section-heading"><div className="heading-icon"><ArrowDownUp size={22}/></div><div><h2 id="converter-title">{t("แปลงเงินก่อนช้อป")}</h2><p>{t("เยนเท่าไหร่ เป็นบาทเท่าไหร่กันนะ?")}</p></div><span className="small-tag">{t("かんたん ง่ายนิดเดียว")}</span></div>
          <div className="rate-bar"><div><span className={`status-dot `}/>{validRate ? <>1 JPY <span className="equals">=</span> <strong>{money(rate!, 4)} THB</strong></> : <span>{t(loading ? 'กำลังโหลดอัตราแลกเปลี่ยน…' : 'ยังไม่มีอัตราแลกเปลี่ยน')}</span>}</div><button className="icon-button" onClick={() => void refresh()} disabled={loading} aria-label={t("อัปเดตอัตราแลกเปลี่ยน")}><RefreshCw size={16} className={loading ? 'spin' : ''}/></button></div>
          <div className="rate-meta">{live ? `${t('เรทอ้างอิงวันที่')} ${new Date(live.date + 'T00:00:00').toLocaleDateString(locales[language], { day: 'numeric', month: 'short', year: 'numeric' })} · Frankfurter` : t('เรทอ้างอิงจาก Frankfurter')}</div>
          {error && <p className="error" role="status">{t(error)}{live && t(' · แสดงเรทที่โหลดสำเร็จครั้งล่าสุด')}</p>}
          <label className="input-label" htmlFor="amount">{t(reverse ? 'จำนวนเงินบาท' : 'จำนวนเงินเยน')}</label>
          <div className="money-input"><div className="currency"><span className={`flag ${reverse ? 'th' : 'jp'}`}/><span>{reverse ? 'THB' : 'JPY'}<small>{t(reverse ? 'บาทไทย' : 'เยนญี่ปุ่น')}</small></span></div><input id="amount" type="text" inputMode="decimal" autoComplete="off" value={amount} placeholder="0" onChange={e => { const value = e.target.value.replace(/,/g, ''); if (/^\d*\.?\d{0,2}$/.test(value) && value.length <= 13) setAmount(value); }} aria-describedby="amount-hint"/><button className="clear" onClick={() => setAmount('')} aria-label={t("ล้างจำนวนเงิน")}><X size={17}/></button></div>
          <p id="amount-hint" className="error">{amount !== '' && !validAmount ? t('กรุณากรอกจำนวนเงินไม่เกิน 1,000,000,000') : ''}</p>
          <div className="presets">{[500, 1000, 3000, 5000, 10000].map(n => <button key={n} className={amount === String(n) ? 'selected' : ''} onClick={() => setAmount(String(n))}>{reverse ? '฿' : '¥'}{money(n, 0)}</button>)}</div>
          <div className="swap-row"><span/><button onClick={() => { setReverse(!reverse); setCopied(false); }} aria-label={t("สลับสกุลเงิน")}><ArrowDownUp size={17}/></button><span/></div>
          <div className="result"><div className="result-top"><span>{t(reverse ? 'คิดเป็นเงินเยนประมาณ' : 'คิดเป็นเงินบาทประมาณ')}</span><span className={`flag ${reverse ? 'jp' : 'th'}`}/><b>{reverse ? 'JPY' : 'THB'}</b></div><div className="result-number" aria-live="polite"><span>{result === null ? '—' : money(result)}</span><small>{unit}</small></div><div className="result-bottom"><span>{result !== null ? `${reverse ? '฿' : '¥'}${money(numeric)} ≈ ${reverse ? '¥' : '฿'}${money(result)}` : t('กรอกจำนวนเงินและเลือกเรทเพื่อเริ่มคำนวณ')}</span><button onClick={copy} disabled={result === null} aria-label={t("คัดลอกผลลัพธ์")}>{copied ? <Check size={16}/> : <Copy size={16}/>} {t(copied ? 'คัดลอกแล้ว' : 'คัดลอก')}</button></div></div>
          {copyError && <p className="error" role="status">{t(copyError)}</p>}
          <p className="disclaimer"><Info size={15}/> {t("เรทอ้างอิงอาจต่างจากธนาคารหรือบัตร และยังไม่รวมค่าธรรมเนียม")}</p>
        </section>

        <aside className="side-column"><section className="quick card"><div className="side-title"><span className="icon-soft"><Wallet size={20}/></span><h2>{t("เทียบราคาแบบไว ๆ")}</h2></div><p className="section-subtitle">{t("เซฟไว้ในใจ เวลาเดินช้อป")}</p><div className="table-head"><span>{t("เยนญี่ปุ่น")} (JPY)</span><span>{t("บาทไทย")} (THB)</span></div><div className="price-table">{amounts.map(n => <button key={n} onClick={() => { setReverse(false); setAmount(String(n)); document.getElementById('converter')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} aria-label={conversionLabel(language, n)}><span><span className="yen">¥</span> {money(n, 0)}</span><strong>{validRate ? money(n * rate!) : '—'}<span className="baht"> ฿</span></strong></button>)}</div><p className="table-note">{t("แตะจำนวนเงินเพื่อคำนวณได้เลย")}</p></section>
        <div className="ad-grid">{[1, 2].map(n => <section className="ad-box" key={n} aria-label={t("พื้นที่โฆษณา")}><span>{t("พื้นที่โฆษณา")}</span><span className="ad-contact">{t("สนใจลงโฆษณาติดต่อ")}</span><a href="tel:0882288944">088-228-8944</a></section>)}</div></aside>
      </div>
      <div className="bottom-note"><img src="/jipoon-logo.svg" width="37" height="35" alt=""/><p>{t("ให้ทุกเยนเป็นความสุขของทริป")} <span>{t("Have a lovely trip! ♡")}</span></p></div>
    </main>
    <footer><div><span>© {new Date().getFullYear()} jipoon Travel</span><span>{t("Made with")} <Heart size={13}/> {t("for your Japan adventures")}</span><a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">{t("ข้อมูลอัตราแลกเปลี่ยน: Frankfurter")}</a></div></footer>
  </>;
}

