import React, { useEffect, useState } from 'react';
import { CheckCircle2, MonitorSmartphone, ShieldCheck, Trash2 } from 'lucide-react';
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { useApp } from '../../contexts/AppContext';
import { db } from '../../lib/firebase';
import { LanguageCode } from '../../types';
import { formatDateTime, statusLabelPt } from '../../lib/format';
import { PWAInstallButton } from '../BrandMark';

async function compressImageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(event.target?.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      };
      img.onerror = () => reject(new Error('Falha ao ler imagem'));
      img.src = String(event.target?.result || '');
    };
    reader.onerror = () => reject(new Error('Falha ao abrir ficheiro'));
    reader.readAsDataURL(file);
  });
}

export const AccountSecurityView: React.FC = () => {
  const {
    profile,
    user,
    sessions,
    theme,
    toggleTheme,
    updateAccountProfile,
    submitKyc,
    revokeSession,
    pushToast,
  } = useApp();

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [dateOfBirth, setDateOfBirth] = useState(profile?.dateOfBirth || '');
  const [country, setCountry] = useState(profile?.country || 'Angola');
  const [twoFactor, setTwoFactor] = useState(Boolean(profile?.twoFactorEnabled));
  const [preferredLang, setPreferredLang] = useState<LanguageCode>(profile?.preferredLang || 'pt');

  // KYC form
  const [kycFullName, setKycFullName] = useState(profile?.fullName || '');
  const [kycDob, setKycDob] = useState(profile?.dateOfBirth || '');
  const [kycCountry, setKycCountry] = useState(profile?.country || 'Angola');
  const [docType, setDocType] = useState(profile?.kycDocumentType || 'Bilhete de Identidade (BI)');
  const [docNumber, setDocNumber] = useState(profile?.kycDocumentNumber || '');
  const [frontPreview, setFrontPreview] = useState<string>('');
  const [backPreview, setBackPreview] = useState<string>('');
  const [selfiePreview, setSelfiePreview] = useState<string>('');
  const [selfieConfirmed, setSelfieConfirmed] = useState(Boolean(profile?.kycSelfieConfirmed));
  const [saving, setSaving] = useState(false);
  const [submittingKyc, setSubmittingKyc] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
      setDateOfBirth(profile.dateOfBirth || '');
      setCountry(profile.country || 'Angola');
      setTwoFactor(profile.twoFactorEnabled);
      setPreferredLang(profile.preferredLang);
      setKycFullName(profile.fullName);
      if (profile.dateOfBirth) setKycDob(profile.dateOfBirth);
      if (profile.country) setKycCountry(profile.country);
      if (profile.kycDocumentType) setDocType(profile.kycDocumentType);
      if (profile.kycDocumentNumber) setDocNumber(profile.kycDocumentNumber);
      const raw = profile as unknown as Record<string, string>;
      if (raw.kycFrontImage) setFrontPreview(raw.kycFrontImage);
      if (raw.kycBackImage) setBackPreview(raw.kycBackImage);
      if (raw.kycSelfieImage) setSelfiePreview(raw.kycSelfieImage);
      setSelfieConfirmed(Boolean(profile.kycSelfieConfirmed));
    }
  }, [profile]);

  const handlePhotoSelect = async (
    file: File | undefined,
    setter: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    if (!file) return;
    try {
      const base64 = await compressImageToBase64(file);
      setter(base64);
    } catch {
      pushToast({
        type: 'error',
        title: 'Erro na imagem',
        description: 'Não foi possível processar esta fotografia. Tenta outra imagem.',
      });
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAccountProfile({
        fullName,
        phone,
        dateOfBirth,
        country,
        twoFactorEnabled: twoFactor,
        preferredLang,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!frontPreview || !backPreview || !selfiePreview) {
      pushToast({
        type: 'warning',
        title: 'Fotografias obrigatórias',
        description: 'Carrega a frente do documento, o verso e a selfie antes de submeter.',
      });
      return;
    }
    setSubmittingKyc(true);
    try {
      if (user?.uid) {
        await updateDoc(doc(db, 'users', user.uid), {
          kycFrontImage: frontPreview,
          kycBackImage: backPreview,
          kycSelfieImage: selfiePreview,
          updatedAt: serverTimestamp(),
        });
      }
      await submitKyc({
        fullName: kycFullName,
        dateOfBirth: kycDob,
        country: kycCountry,
        docType,
        docNumber,
        docFileName: 'frente_verso_selfie_anexados.jpg',
        selfieConfirmed: true,
      });
    } finally {
      setSubmittingKyc(false);
    }
  };

  const kycState = profile?.kycStatus || 'unverified';

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-6">
        {/* Profile Settings */}
        <section className="rounded-xl bg-white dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800 p-6">
          <h1 className="font-display text-lg font-bold text-[#0A192F] dark:text-white">
            Perfil pessoal e preferências
          </h1>
          <form onSubmit={(e) => void handleSaveProfile(e)} className="mt-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Nome completo
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Telefone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+244 9XX XXX XXX"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Email (verificado: {user?.emailVerified ? 'Sim' : 'Não'})
                </label>
                <input
                  disabled
                  type="email"
                  value={profile?.email || user?.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#050C17] text-sm text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Idioma padrão
                </label>
                <select
                  value={preferredLang}
                  onChange={(e) => setPreferredLang(e.target.value as LanguageCode)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm"
                >
                  <option value="pt">Português</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-lg bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={twoFactor}
                onChange={(e) => setTwoFactor(e.target.checked)}
                className="mt-1 accent-emerald-600"
              />
              <div>
                <p className="text-sm font-medium text-[#0A192F] dark:text-white">
                  Autenticação de dois fatores (2FA)
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ativa a sinalização de segurança reforçada na conta. Para TOTP/SMS em produção, configura o provedor MFA na Consola Firebase.
                </p>
              </div>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-lg bg-[#0A192F] dark:bg-emerald-600 text-white text-sm font-semibold hover:opacity-90 transition"
              >
                {saving ? 'A guardar...' : 'Guardar alterações'}
              </button>
              <button
                type="button"
                onClick={toggleTheme}
