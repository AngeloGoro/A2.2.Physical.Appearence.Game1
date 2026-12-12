import React, { useEffect } from 'react';
import { X, Ruler, User, Scissors, Eye } from 'lucide-react';

interface VocabGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VocabGuideModal: React.FC<VocabGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vocab-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 md:p-8 text-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 mb-6">
          <div>
            <h2
              id="vocab-guide-title"
              className="text-2xl font-bold tracking-tight text-[#161B33]"
            >
              Detective Field Guide: Physical Appearance
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Use these exact A2.2 vocabulary rules and adjective order to
              identify every suspect.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 1. Height */}
          <section className="rounded-xl bg-[#F4F6FB] border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-[#3B5BDB] font-semibold mb-2">
              <Ruler className="w-4 h-4" />
              <h3>1. Height (Use &ldquo;is&rdquo;)</h3>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Compare the top of the suspect&rsquo;s head to the ruler wall:
            </p>
            <ul className="space-y-1.5 text-sm">
              <li className="flex justify-between">
                <span className="font-semibold text-[#161B33]">tall</span>
                <span className="font-mono text-xs text-slate-600">
                  over 1.75m
                </span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold text-[#161B33]">
                  medium height
                </span>
                <span className="font-mono text-xs text-slate-600">
                  1.65m – 1.75m
                </span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold text-[#161B33]">short</span>
                <span className="font-mono text-xs text-slate-600">
                  under 1.65m
                </span>
              </li>
            </ul>
          </section>

          {/* 2. Weight & Build */}
          <section className="rounded-xl bg-[#F4F6FB] border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-[#3B5BDB] font-semibold mb-2">
              <User className="w-4 h-4" />
              <h3>2. Weight &amp; Build (Use &ldquo;is&rdquo;)</h3>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Example: &ldquo;He <strong>is</strong> medium height and{' '}
              <strong>fit</strong>.&rdquo;
            </p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
              <span>
                <strong className="text-[#161B33]">slim</strong> · lean
              </span>
              <span>
                <strong className="text-[#161B33]">overweight</strong> · heavy
              </span>
              <span>
                <strong className="text-[#161B33]">thin</strong> · narrow
              </span>
              <span>
                <strong className="text-[#161B33]">fit</strong> · athletic
              </span>
              <span>
                <strong className="text-[#161B33]">skinny</strong> · very thin
              </span>
              <span>
                <strong className="text-[#161B33]">curvy</strong> · hourglass
              </span>
              <span className="col-span-2">
                <strong className="text-[#161B33]">petite</strong> · small and
                short (under 1.65m)
              </span>
            </div>
          </section>

          {/* 3. Hair */}
          <section className="rounded-xl bg-[#F4F6FB] border border-slate-200 p-4 md:col-span-2">
            <div className="flex items-center gap-2 text-[#3B5BDB] font-semibold mb-2">
              <Scissors className="w-4 h-4" />
              <h3>
                3. Hair (Strict Order: Length + Shape + Color)
              </h3>
            </div>
            <p className="text-sm text-slate-700 mb-3">
              Always use <strong>has</strong> +{' '}
              <span className="underline decoration-[#3B5BDB] decoration-2 underline-offset-4">
                Length
              </span>{' '}
              +{' '}
              <span className="underline decoration-[#FF5A36] decoration-2 underline-offset-4">
                Shape
              </span>{' '}
              +{' '}
              <span className="underline decoration-[#0CA678] decoration-2 underline-offset-4">
                Color
              </span>{' '}
              + <em>hair</em>. Example: &ldquo;She <strong>has</strong> long
              curly blonde hair.&rdquo;
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="bg-white rounded-lg border border-slate-200 p-3">
                <div className="text-xs font-semibold text-[#3B5BDB] mb-1">
                  1. Length
                </div>
                <div>long · medium-length · short</div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-3">
                <div className="text-xs font-semibold text-[#FF5A36] mb-1">
                  2. Shape
                </div>
                <div>straight · wavy · curly</div>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 p-3">
                <div className="text-xs font-semibold text-[#0CA678] mb-1">
                  3. Color
                </div>
                <div>black · brown · blonde · red/ginger · gray</div>
              </div>
            </div>
          </section>

          {/* 4. Additional Features */}
          <section className="rounded-xl bg-[#F4F6FB] border border-slate-200 p-4 md:col-span-2">
            <div className="flex items-center gap-2 text-[#3B5BDB] font-semibold mb-2">
              <Eye className="w-4 h-4" />
              <h3>4. Additional Features (Exact Verbs)</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-sm">
              <div className="bg-white rounded-lg border border-slate-200 px-3 py-2">
                <strong>is wearing</strong> glasses
              </div>
              <div className="bg-white rounded-lg border border-slate-200 px-3 py-2">
                <strong>has</strong> a beard <span className="text-slate-500">(chin &amp; jaw)</span>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 px-3 py-2">
                <strong>has</strong> a moustache <span className="text-slate-500">(upper lip)</span>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 px-3 py-2">
                <strong>has</strong> wrinkles <span className="text-slate-500">(face lines)</span>
              </div>
              <div className="bg-white rounded-lg border border-slate-200 px-3 py-2">
                <strong>has</strong> freckles <span className="text-slate-500">(nose &amp; cheek dots)</span>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#161B33] text-white font-semibold text-sm hover:bg-[#252D52] transition-colors cursor-pointer"
          >
            Back to Case
          </button>
        </div>
      </div>
    </div>
  );
};
