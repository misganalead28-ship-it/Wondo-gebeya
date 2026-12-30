import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="አፑን ስልክዎ ላይ ይጫኑ"
        title="አፑን ስልክዎ ላይ ይጫኑ"
        className="h-7 sm:h-8 px-2 sm:px-2.5 rounded-full flex items-center gap-1 border bg-[#E5B94C]/95 border-[#F3D680] text-[#072930] text-[10.5px] sm:text-[11px] font-extrabold hover:brightness-105 active:scale-[0.97] transition-all cursor-pointer shrink-0 shadow-xs"
      >
        <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.4]" />
        <span className="whitespace-nowrap">ጫን</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="አፑን ስልክዎ ላይ መጫኛ መመሪያ"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#072930]/60 backdrop-blur-sm p-3 sm:p-4"
        >
          <div className="bg-[#E7F5F9]/95 backdrop-blur-2xl w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl border border-[#C89D3C]/50 p-5 fade-in">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#093A44] text-[#F3D680] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-extrabold text-[#072930]">
                  አፑን ስልክዎ ላይ ይጫኑ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="ዝጋ"
                className="w-7 h-7 rounded-full bg-white/80 text-[#072930] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-xs text-[#072930]/85 space-y-2.5 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#093A44] text-[#F3D680] text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span className="inline-flex items-center gap-1 flex-wrap">
                    በ Safari ታችኛው አሞሌ ላይ <strong>Share</strong>
                    <Share className="w-3.5 h-3.5 inline text-[#0D5560]" /> የሚለውን ይጫኑ።
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#093A44] text-[#F3D680] text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    ወደ ታች ሸብልለው <strong>Add to Home Screen</strong> የሚለውን ይምረጡ።
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="text-xs text-[#072930]/85 space-y-2.5 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#093A44] text-[#F3D680] text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span className="inline-flex items-center gap-1 flex-wrap">
                    በ Chrome ላይኛው ቀኝ ጥግ ያለውን <strong>ሶስት ነጥብ</strong>
                    <MoreVertical className="w-3.5 h-3.5 inline text-[#0D5560]" /> ይጫኑ።
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#093A44] text-[#F3D680] text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    <strong>Install app</strong> ወይም <strong>Add to Home screen</strong> የሚለውን ይምረጡ።
                  </span>
                </li>
                <li className="bg-white/65 border border-[#0D5560]/15 rounded-xl p-2.5 text-[11px] text-[#072930]/78">
                  ማሳሰቢያ፡ አፑን በራሱ Chrome መስኮት (HTTPS) ሲከፍቱ የመጫኛ ምልክቱ ወዲያውኑ ይመጣል።
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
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
