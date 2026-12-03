'use client';

import { ImagePlus } from 'lucide-react';
import type { Language } from '../i18n';

export default function PhotoPicker({ language, label, hint, files, onChange }: {
  language: Language;
  label: string;
  hint: string;
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const choose = language === 'th' ? 'เลือกรูปภาพ' : language === 'ja' ? '写真を選ぶ' : 'Choose photos';
  const selected = language === 'th' ? `${files.length} รูปที่เลือก` : language === 'ja' ? `${files.length}枚選択` : `${files.length} selected`;
  return <div className="share-upload">
    <span className="share-upload-title">{label}</span>
    <label className="share-upload-control">
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => onChange(Array.from(event.target.files || []))}/>
      <span className="share-upload-icon"><ImagePlus size={21}/></span>
      <span className="share-upload-copy"><strong>{choose}</strong><small>{files.length ? selected : hint}</small></span>
      <span className="share-upload-plus" aria-hidden="true">+</span>
    </label>
  </div>;
}
