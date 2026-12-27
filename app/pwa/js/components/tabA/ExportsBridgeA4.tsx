import {
  Copy,
  Download,
  FileJson,
  Mail,
  Printer,
  ShoppingCart,
} from 'lucide-react';
import { useState } from 'react';
import type { LangCode } from '../../types/shell';
import type {
  FridgeItem,
  ShoppingListItem,
  TabABudgetSummary,
} from '../../types/fridge';
import {
  buildFormattedTextSummary,
  buildStockCSV,
  triggerFileDownload,
} from '../../core/fridgeUtils';
import { TAB_A_I18N } from '../../core/tabAI18n';

interface ExportsBridgeA4Props {
  lang: LangCode;
  stock: FridgeItem[];
  missingItems: ShoppingListItem[];
  budget: TabABudgetSummary;
  onSendMissingToP2: () => number;
  onOpenP2: () => void;
}

export function ExportsBridgeA4({
  lang,
  stock,
  missingItems,
  budget,
  onSendMissingToP2,
  onOpenP2,
}: ExportsBridgeA4Props) {
  const t = TAB_A_I18N[lang];
  const a4 = t.a4;
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSendToP2 = () => {
    const count = onSendMissingToP2();
    setFeedback(count > 0 ? a4.sentSuccess(count) : a4.noMissing);
  };

  const handleExportCsv = () => {
    const csv = buildStockCSV(stock, budget);
    triggerFileDownload(csv, 'kitchencraft_fridge_budget.csv', 'text/csv;charset=utf-8;');
    setFeedback(a4.downloaded);
  };

  const handlePrintPdf = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const handleCopyText = async () => {
    const text = buildFormattedTextSummary(stock, missingItems, budget, lang);
    try {
      await navigator.clipboard.writeText(text);
      setFeedback(a4.copied);
    } catch {
      // Fallback copy method for restricted iframes
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setFeedback(a4.copied);
      } catch {
        setFeedback(text.slice(0, 80) + '…');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleExportJson = () => {
    const payload = {
      app: 'KitchenCraft_v3.1',
      exportedAt: new Date().toISOString(),
      currency: budget.currency,
      servings: budget.servings,
      stock,
      missingIngredients: missingItems,
      budgetSummary: budget,
    };
    triggerFileDownload(
      JSON.stringify(payload, null, 2),
      'kitchencraft_backup.json',
      'application/json;charset=utf-8;'
    );
    setFeedback(a4.downloaded);
  };

  const emailSubject = encodeURIComponent('KitchenCraft_v3.1 — Fridge & Budget Summary');
  const emailBody = encodeURIComponent(
    buildFormattedTextSummary(stock, missingItems, budget, lang)
  );
  const mailtoHref = `mailto:?subject=${emailSubject}&body=${emailBody}`;

  return (
    <section
      id="section-a4"
      aria-labelledby="a4-title"
      className="kc-craft-frame scroll-mt-20 rounded-3xl"
    >
      {/* Bounded Master_Style craft header strip */}
      <div className="kc-craft-header-strip flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="kc-clay-icon h-11 w-11" aria-hidden="true">
            <Download className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="kc-craft-badge rounded-md px-2 py-0.5 tabular-nums">{t.sectionCodes.a4}</span>
              <span style={{ color: 'var(--kc-text-muted)' }}>
                {a4.missingCount(missingItems.length)}
              </span>
            </div>
            <h2
              id="a4-title"
              className="kc-title-dominant mt-1.5 text-xl font-bold tracking-tight sm:text-2xl"
            >
              {a4.title}
            </h2>
            <p className="kc-subtitle-dominant mt-1 max-w-2xl text-sm">
              {a4.subtitle}
            </p>
          </div>
        </div>

        <div className="kc-no-print flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleSendToP2}
            className="kc-btn-b2-primary kc-focus-ring min-h-[44px] px-4 py-2 text-sm"
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={2} />
            <span>{a4.sendToP2}</span>
          </button>

          <button
            type="button"
            onClick={onOpenP2}
            className="kc-btn-b2 kc-focus-ring min-h-[44px] px-4 py-2 text-sm"
          >
            <span>{a4.openP2}</span>
          </button>
        </div>
      </div>

      {/* Clean untextured content body */}
      <div className="p-5 sm:p-7">
        {/* Missing Ingredients Preview */}
        <div>
          <h3 className="kc-title-dominant text-sm font-bold">
            {a4.missingPreview}
          </h3>
          {missingItems.length === 0 ? (
            <p className="kc-surface-inset mt-2 rounded-2xl p-4 text-sm" style={{ color: 'var(--kc-text-muted)' }}>
              {a4.noMissing}
            </p>
          ) : (
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {missingItems.slice(0, 12).map((item) => (
                <li
                  key={item.id}
                  className="kc-surface-inset flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm"
                >
                  <span className="truncate font-medium" style={{ color: 'var(--kc-text)' }}>
                    {item.name}
                  </span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums" style={{ color: 'var(--kc-accent)' }}>
                    {item.quantity} {item.unit}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Multi-Format Export & Email Bar */}
        <div className="kc-no-print mt-7 border-t pt-6" style={{ borderColor: 'var(--kc-border)' }}>
          <h3 className="kc-title-dominant text-sm font-bold">
            {a4.exportsLabel}
          </h3>

          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <Download className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
              <span>{a4.exportCsv}</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <Printer className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
              <span>{a4.exportPdf}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyText()}
              className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <Copy className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
              <span>{a4.exportText}</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs"
            >
              <FileJson className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
              <span>{a4.exportJson}</span>
            </button>

            <a
              href={mailtoHref}
              className="kc-btn-b2 kc-focus-ring min-h-[42px] px-4 text-xs no-underline"
            >
              <Mail className="h-4 w-4" style={{ color: 'var(--kc-accent)' }} />
              <span>{a4.exportEmail}</span>
            </a>
          </div>

          {feedback && (
            <p className="mt-3 text-xs font-semibold" style={{ color: 'var(--kc-accent)' }} role="status">
              {feedback}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
