import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="አፑን ይጫኑ"
        title="አፑን ስልክዎ ላይ ይጫኑ"
        className="h-8 px-2.5 rounded-full flex items-center gap-1 border bg-[#E5B94C]/92 border-[#F3D680] text-[#072930] text-[11px] font-extrabold hover:brightness-105 transition-all cursor-pointer shrink-0 shadow-xs"
      >
        <Download className="w-3.5 h-3.5 stroke-[2.3]" />
        <span className="hidden sm:inline whitespace-nowrap">ይጫኑ</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="አፑን በ iPhone ላይ ይጫኑ"
          title="አፑን iPhone ላይ ይጫኑ"
          className="h-8 px-2.5 rounded-full flex items-center gap-1 border bg-white/10 border-[#E5B94C]/40 text-[#F3DFA2] hover:bg-white/20 text-[11px] font-bold transition-all cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.2]" />
          <span className="hidden sm:inline whitespace-nowrap">ይጫኑ</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="አፑን iPhone ላይ መጫኛ መመሪያ"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#072930]/60 backdrop-blur-sm p-3 sm:p-4"
          >
            <div className="bg-[#E7F5F9]/95 backdrop-blur-2xl w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-[#C89D3C]/45 p-5 fade-in">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="text-sm font-extrabold text-[#072930]">
                  አፑን iPhone / iPad ላይ ይጫኑ
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="ዝጋ"
                  className="w-7 h-7 rounded-full bg-white/80 text-[#072930] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-xs text-[#072930]/85 space-y-2 leading-relaxed">
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#093A44] text-[#F3D680] text-[10px] font-extrabold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="inline-flex items-center gap-1 flex-wrap">
                    በ Safari ታችኛው አሞሌ ላይ <strong>Share</strong>
                    <Share className="w-3.5 h-3.5 inline text-[#0D5560]" /> የሚለውን ይጫኑ።
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#093A44] text-[#F3D680] text-[10px] font-extrabold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    ወደ ታች ሸብልለው <strong>Add to Home Screen</strong> የሚለውን ይምረጡ።
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full py-2.5 rounded-xl bg-[#093A44] text-[#F3D680] text-xs font-extrabold cursor-pointer"
              >
                ገባኝ
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
