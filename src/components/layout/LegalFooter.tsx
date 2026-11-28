import React from 'react';
import { useTrainerStore } from '../../store/trainerStore';
import { vi } from '../../i18n/vi';
import { en } from '../../i18n/en';
import { ShieldCheck, X } from 'lucide-react';

export const LegalFooter: React.FC = () => {
  const { locale, legalModalOpen, setLegalModalOpen } = useTrainerStore();
  const dict = locale === 'vi' ? vi : en;

  return (
    <>
      <footer
        className="mt-10 border-t py-4 px-4 text-xs"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p className="opacity-85">{dict.legal.footerDisclaimer}</p>
          <button
            type="button"
            onClick={() => setLegalModalOpen(true)}
            className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-semibold text-orange-400 hover:underline shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {dict.legal.legalLink}
          </button>
        </div>
      </footer>

      {legalModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setLegalModalOpen(false)}
        >
          <div
            className="max-w-xl w-full rounded-2xl border p-6 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto"
            style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-strong)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-orange-500" />
                {dict.legal.modalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm leading-relaxed opacity-90">
              <p>
                <strong>1. Non-Affiliation / Không liên kết nhãn hiệu:</strong>{' '}
                SciCalc-Trainer là dự án giáo dục mã nguồn mở độc lập 100% (clean-room), không liên kết, không được tài trợ hay đại diện cho CASIO Computer Co., Ltd. hay bất kỳ nhà sản xuất phần cứng máy tính cầm tay nào.
              </p>
              <p>
                <strong>2. Clean-Room & Open-Source Licenses:</strong>{' '}
                Toàn bộ giao diện và lõi tính toán được xây dựng độc lập trên các thư viện mã nguồn mở giấy phép MIT / Apache-2.0 / ISC (`mathjs`, `decimal.js`, `fraction.js`, `jstat`, `katex`, `zustand`, `lucide-react`). Không chứa bất kỳ ROM, firmware, font hay hình ảnh độc quyền nào.
              </p>
              <p>
                <strong>3. Educational Use & Limitation of Liability (MIT "AS IS"):</strong>{' '}
                Phần mềm được cung cấp nguyên trạng ("AS IS") không kèm bảo đảm nào cho mục đích luyện tập giáo dục. Tác giả và cộng tác viên không chịu bất kỳ trách nhiệm pháp lý hay thiệt hại nào phát sinh từ sai số số học, kết quả thi cử hoặc việc sử dụng/tái phân phối phần mềm.
              </p>
              <p>
                <strong>4. Original Problem Bank:</strong>{' '}
                Toàn bộ bài tập mẫu được biên soạn độc lập theo khung kiến thức công khai THPT & Đại học, không sao chép nguyên văn từ sách thương mại hay khóa học trả phí.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setLegalModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-orange-500 text-white text-xs font-semibold cursor-pointer"
              >
                {dict.legal.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
