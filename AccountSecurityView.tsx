import React, { useEffect, useState } from 'react';
import { Camera, FileImage, MonitorSmartphone, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { LanguageCode } from '../../types';
import { formatDateTime, statusLabelPt } from '../../lib/format';
import { PWAInstallButton } from '../BrandMark';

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
  } = useApp();

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [dateOfBirth, setDateOfBirth] = useState(profile?.dateOfBirth || '');
  const [country, setCountry] = useState(profile?.country || 'Angola');
  const [twoFactor, setTwoFactor] = useState(Boolean(profile?.twoFactorEnabled));
  const [preferredLang, setPreferredLang] = useState<LanguageCode>(profile?.preferredLang || 'pt');

  const [kycFullName, setKycFullName] = useState(profile?.fullName || '');
  const [kycDob, setKycDob] = useState(profile?.dateOfBirth || '');
  const [kycCountry, setKycCountry] = useState(profile?.country || 'Angola');
  const [docType, setDocType] = useState(profile?.kycDocumentType || 'Bilhete de Identidade (BI)');
  const [docNumber, setDocNumber] = useState(profile?.kycDocumentNumber || '');

  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);

  const [frontPreview, setFrontPreview] = useState<string>('');
  const [backPreview, setBackPreview] = useState<string>('');
  const [selfiePreview, setSelfiePreview] = useState<string>('');

  const [selfieConfirmed, setSelfieConfirmed] = useState(Boolean(profile?.kycSelfieConfirmed));
  const [saving, setSaving] = useState(false);
  const [submittingKyc, setSubmittingKyc] = useState(false);
  const [kycError, setKycError] = useState<string | null>(null);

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
      setSelfieConfirmed(Boolean(profile.kycSelfieConfirmed));
    }
  }, [profile]);

  const handleFileChange = (
    file: File | undefined,
    setFile: React.Dispatch<React.SetStateAction<File | null>>,
    setPreview: React.Dispatch<React.SetStateAction<string>>,
  ) => {
    if (!file) return;
    setFile(file);
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreview(url);
    } else {
      setPreview('');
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
    setKycError(null);

    if (!frontFile || !backFile || !selfieFile) {
      setKycError('Por favor, anexe as 3 fotografias obrigatórias: frente, verso e selfie a mostrar o documento.');
      return;
    }

    setSubmittingKyc(true);
    try {
      await submitKyc({
        fullName: kycFullName,
        dateOfBirth: kycDob,
        country: kycCountry,
        docType,
        docNumber,
        docFileName: `${frontFile.name} | ${backFile.name} | ${selfieFile.name}`,
        frontFile,
        backFile,
        selfieFile,
        selfieConfirmed: true,
      } as Parameters<typeof submitKyc>[0]);
    } finally {
      setSubmittingKyc(false);
    }
  };

  const kycState = profile?.kycStatus || 'unverified';

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-6">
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
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                Alternar para tema {theme === 'dark' ? 'claro' : 'escuro'}
              </button>
              <PWAInstallButton label="Instalar MONEY PAY" />
            </div>
          </form>
        </section>
                <section className="rounded-xl bg-white dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h2 className="font-display text-base font-semibold text-[#0A192F] dark:text-white">
                Verificação de identidade (KYC / AML)
              </h2>
            </div>
            <span
              className={`text-xs font-semibold ${
                kycState === 'verified'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : kycState === 'rejected'
                  ? 'text-red-500'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              Estado: {statusLabelPt(kycState)}
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-2">
            A aprovação do KYC desbloqueia o Cartão Digital MONEY PAY e limites completos de operação.
          </p>

          {kycError && (
            <div className="mt-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400">
              {kycError}
            </div>
          )}

          <form onSubmit={(e) => void handleKyc(e)} className="mt-4 grid sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 mb-1">Nome completo</label>
              <input
                required
                type="text"
                value={kycFullName}
                onChange={(e) => setKycFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">Data de nascimento</label>
              <input
                required
                type="date"
                value={kycDob}
                onChange={(e) => setKycDob(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">País de residência</label>
              <input
                required
                type="text"
                value={kycCountry}
                onChange={(e) => setKycCountry(e.target.value)}
                placeholder="Ex: Angola, Portugal, Brasil..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">Tipo de documento</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm"
              >
                <option>Bilhete de Identidade (BI)</option>
                <option>Passaporte</option>
                <option>Cartão de Cidadão</option>
                <option>Título de Residência</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">Número do documento</label>
              <input
                required
                type="text"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                placeholder="Ex: 001234567LA012"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#07111F] text-sm font-mono"
              />
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#07111F] space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0A192F] dark:text-white">
                <FileImage className="w-4 h-4 text-emerald-600" />
                1. Fotografia frontal do documento *
              </label>
              <input
                required
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e.target.files?.[0], setFrontFile, setFrontPreview)}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-slate-800 file:text-xs file:font-semibold file:text-[#0A192F] dark:file:text-white"
              />
              {frontPreview && (
                <img
                  src={frontPreview}
                  alt="Frente do documento"
                  className="mt-2 h-28 w-auto rounded-lg border border-slate-300 dark:border-slate-700 object-cover"
                />
              )}
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#07111F] space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0A192F] dark:text-white">
                <FileImage className="w-4 h-4 text-emerald-600" />
                2. Fotografia traseira (verso) do documento *
              </label>
              <input
                required
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e.target.files?.[0], setBackFile, setBackPreview)}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-slate-800 file:text-xs file:font-semibold file:text-[#0A192F] dark:file:text-white"
              />
              {backPreview && (
                <img
                  src={backPreview}
                  alt="Verso do documento"
                  className="mt-2 h-28 w-auto rounded-lg border border-slate-300 dark:border-slate-700 object-cover"
                />
              )}
            </div>

            <div className="sm:col-span-2 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#07111F] space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#0A192F] dark:text-white">
                <Camera className="w-4 h-4 text-emerald-600" />
                3. Selfie do titular a segurar e mostrar o documento *
              </label>
              <p className="text-[11px] text-slate-500">
                O seu rosto e os dados principais do documento devem estar nítidos e bem iluminados.
              </p>
              <input
                required
                type="file"
                accept="image/*"
                capture="user"
                onChange={(e) => handleFileChange(e.target.files?.[0], setSelfieFile, setSelfiePreview)}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-slate-200 dark:file:bg-slate-800 file:text-xs file:font-semibold file:text-[#0A192F] dark:file:text-white"
              />
              {selfiePreview && (
                <img
                  src={selfiePreview}
                  alt="Selfie com documento"
                  className="mt-2 h-28 w-auto rounded-lg border border-slate-300 dark:border-slate-700 object-cover"
                />
              )}
            </div>

            <label className="sm:col-span-2 flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-[#07111F] border border-slate-200 dark:border-slate-800 cursor-pointer text-xs">
              <input
                required
                type="checkbox"
                checked={selfieConfirmed}
                onChange={(e) => setSelfieConfirmed(e.target.checked)}
                className="mt-0.5 accent-emerald-600"
              />
              <span className="text-slate-600 dark:text-slate-300">
                Declaro que os documentos enviados são autênticos, pertencem a mim e as imagens estão legíveis.
              </span>
            </label>

            <button
              type="submit"
              disabled={submittingKyc}
              className="sm:col-span-2 py-2.5 rounded-lg bg-[#0A192F] dark:bg-emerald-600 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {submittingKyc ? 'A enviar documentos...' : 'Submeter verificação KYC'}
            </button>
          </form>
        </section>
      </div>

      <div className="lg:col-span-5">
        <section className="rounded-xl bg-white dark:bg-[#0A192F] border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center gap-2 mb-4">
            <MonitorSmartphone className="w-4 h-4 text-emerald-600" />
            <h2 className="font-display text-base font-semibold text-[#0A192F] dark:text-white">
              Dispositivos e sessões ativas
            </h2>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {sessions.length === 0 ? (
              <p className="text-xs text-slate-500">Nenhuma sessão adicional registada.</p>
            ) : (
              sessions.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#0A192F] dark:text-white">
                      {s.device} · {s.browser}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDateTime(s.lastActiveAt || s.createdAt)} · {s.environment}
                    </p>
                  </div>
                  <button
                    onClick={() => void revokeSession(s.id)}
                    aria-label="Encerrar sessão"
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
