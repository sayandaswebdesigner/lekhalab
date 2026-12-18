import { useState } from 'react';
import { Check, Copy, Printer, Share2 } from 'lucide-react';
import { trackEvent } from '../engines/analytics.ts';

interface WorkingNoteActionsProps {
  workingNoteText: string;
  shareTitle: string;
}

export function WorkingNoteActions({ workingNoteText, shareTitle }: WorkingNoteActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(workingNoteText);
      setCopied(true);
      trackEvent('copy_working_note', { tool: shareTitle });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const area = document.createElement('textarea');
      area.value = workingNoteText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleWhatsAppShare = () => {
    trackEvent('whatsapp_share', { tool: shareTitle });
    const msg = `${shareTitle}\n\n${workingNoteText}\n\nCalculated free on LekhaLab`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="actions-bar">
      <button type="button" className="btn-primary" onClick={handleCopy}>
        {copied ? <Check size={15} /> : <Copy size={15} />}
        {copied ? 'Copied Working Note!' : 'Copy Working Note'}
      </button>
      <button
        type="button"
        className="btn-secondary"
        onClick={() => {
          trackEvent('print_working_note', { tool: shareTitle });
          window.print();
        }}
      >
        <Printer size={15} />
        Print / Save PDF
      </button>
      <button type="button" className="btn-secondary" onClick={handleWhatsAppShare}>
        <Share2 size={15} />
        Share to WhatsApp
      </button>
    </div>
  );
}
