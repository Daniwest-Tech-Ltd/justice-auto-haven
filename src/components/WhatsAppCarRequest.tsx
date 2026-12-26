interface WhatsAppCarRequestProps {
  searchTerm?: string;
  compact?: boolean;
}

export const WhatsAppCarRequest = ({ searchTerm, compact = false }: WhatsAppCarRequestProps) => {
  const queryText = searchTerm?.trim()
    ? `Hello Justice Ultimate Automobiles, I didn't find the car I was looking for ("${searchTerm.trim()}"). Could you help me source it?`
    : "Hello Justice Ultimate Automobiles, I didn't find the car I wanted on the website. Could you help me find one?";

  const whatsappUrl = `https://wa.me/254701460110?text=${encodeURIComponent(queryText)}`;

  const IconButton = (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat on WhatsApp"
      aria-label="Contact us on WhatsApp"
      className="inline-flex items-center justify-center h-7 w-7 rounded-full overflow-hidden shadow-sm ring-1 ring-emerald-500/40 hover:scale-110 active:scale-95 transition-transform align-middle shrink-0"
    >
      <img
        src="/images/wicon.jfif"
        alt="WhatsApp"
        className="h-full w-full object-cover"
      />
    </a>
  );

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 font-medium">
        <span>Didn&apos;t find the car you wanted? Contact us directly on WhatsApp</span>
        {IconButton}
      </div>
    );
  }

  return (
    <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-center sm:text-left">
      <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
        Didn&apos;t find the car you wanted? Contact us directly on WhatsApp
      </span>
      {IconButton}
    </div>
  );
};

export default WhatsAppCarRequest;
