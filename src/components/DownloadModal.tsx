import React, { useState } from 'react';
import {
  X,
  Download,
  Smartphone,
  Github,
  Terminal,
  Check,
  Copy,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadProjectZip } from '../utils/zipExporter';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({ isOpen, onClose }) => {
  const { language, showToast } = useApp();
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [zipStatus, setZipStatus] = useState<string>('');
  const [copiedCmd, setCopiedCmd] = useState(false);

  if (!isOpen) return null;

  const repoName = 'chandansony242-stack/land-convertor_apk';
  const gitCommands = [
    `git remote add origin https://github.com/${repoName}.git`,
    `git add .`,
    `git commit -m "Nepal Land Converter & Valuation Android App"`,
    `git push -u origin main`,
  ].join('\n');

  const handleDownloadZip = async () => {
    try {
      setDownloadingZip(true);
      await downloadProjectZip((msg) => setZipStatus(msg));
      showToast('Project ZIP downloaded successfully!', 'success');
    } catch {
      showToast('Failed to download ZIP file', 'info');
    } finally {
      setDownloadingZip(false);
      setZipStatus('');
    }
  };

  const handleCopyGitCommands = async () => {
    try {
      await navigator.clipboard.writeText(gitCommands);
      setCopiedCmd(true);
      showToast('Git commands copied to clipboard!', 'success');
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-800/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#DC143C] to-[#003893] text-white flex items-center justify-center shadow-xs">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                {language === 'ne' ? 'एप तथा एपीके डाउनलोड गर्नुहोस्' : 'Download & Install App / APK'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {repoName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Method 1: Instant Android Install (Recommended) */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40 dark:from-emerald-950/20 dark:via-slate-850 dark:to-slate-900 border border-emerald-200 dark:border-emerald-800/40 space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400">
              <Smartphone className="w-4 h-4 stroke-[2.2]" />
              <span className="font-bold text-xs uppercase tracking-wider">
                Method 1: Instant Install on Android (PWA / WebAPK)
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
              You can install this app directly on your Android phone right now without needing to compile anything:
            </p>
            <div className="p-2.5 rounded-xl bg-emerald-100/60 dark:bg-emerald-950/40 text-slate-800 dark:text-slate-200 text-[11px] space-y-1">
              <p className="font-semibold">In Google Chrome on your Android phone:</p>
              <ol className="list-decimal list-inside space-y-0.5 text-[10px] text-slate-600 dark:text-slate-300">
                <li>Tap the <strong>three dots menu (⋮)</strong> at the top right</li>
                <li>Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong></li>
                <li>The app installs with its official icon and works <strong>100% offline</strong>!</li>
              </ol>
            </div>
          </div>

          {/* Method 2: Download Full Project ZIP */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#003893] dark:text-blue-400">
                <Download className="w-4 h-4" />
                <span className="font-bold text-xs uppercase tracking-wider">
                  Method 2: Download Full Project (.ZIP)
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">React + Vite + Android</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Download all source code, conversion algorithms, Capacitor Android configuration, and the GitHub Action workflow in a single `.zip` file:
            </p>
            <button
              onClick={handleDownloadZip}
              disabled={downloadingZip}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-[#003893] to-[#09419c] hover:brightness-105 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>{downloadingZip ? (zipStatus || 'Preparing ZIP...') : 'Download Project ZIP'}</span>
            </button>
          </div>

          {/* Method 3: GitHub Actions Automated APK Builder */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#DC143C] dark:text-red-400">
                <Github className="w-4 h-4" />
                <span className="font-bold text-xs uppercase tracking-wider">
                  Method 3: Build APK on GitHub Actions
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Automated APK</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              We have included an automated GitHub Action workflow (`.github/workflows/build-apk.yml`). Push to your repository:
            </p>
            
            <div className="relative">
              <pre className="p-3 rounded-xl bg-slate-900 text-slate-200 font-mono text-[10px] overflow-x-auto leading-relaxed">
                {gitCommands}
              </pre>
              <button
                onClick={handleCopyGitCommands}
                className="absolute top-2 right-2 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] flex items-center gap-1 transition-colors"
              >
                {copiedCmd ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCmd ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <p className="text-[10px] text-slate-500">
              After pushing, go to your repository on GitHub &gt; <strong>Actions</strong> tab &gt; download the generated <strong>`Nepal-Land-Converter-APK`</strong> artifact!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>100% Offline & Open Source</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
