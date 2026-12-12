import { ChannelType } from "@/types/channel";

const iconStyles: Record<ChannelType, string> = {
  whatsapp: "bg-[#25D366]",
  website: "bg-sky-600",
  email: "bg-slate-700",
  messenger: "bg-[#0878F8]",
  instagram: "bg-[#C13584]",
  telegram: "bg-[#229ED9]",
  sms: "bg-emerald-600",
  viber: "bg-[#7360F2]",
  slack: "bg-[#4A154B]",
  discord: "bg-[#5865F2]",
};

export default function ChannelIcon({
  type,
  size = "md",
}: {
  type: ChannelType;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-7 w-7" : "h-9 w-9";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl text-white ${sizeClass} ${iconStyles[type]}`}
      aria-hidden="true"
    >
      <svg className={size === "lg" ? "h-7 w-7" : "h-5 w-5"} viewBox="0 0 24 24" fill="none">
        {type === "whatsapp" && (
          <>
            <path d="M20 11.7a8 8 0 01-11.8 7L4 20l1.3-4A8 8 0 1120 11.7z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 7.8c.2-.5.4-.5.7-.5h.4c.2 0 .4.1.5.4l.7 1.7c.1.3 0 .5-.2.7l-.5.6c-.2.2-.1.4.1.7.5.8 1.1 1.4 1.9 1.8.3.2.5.2.7-.1l.7-1c.2-.2.4-.3.7-.2l1.7.8c.3.1.5.3.5.5 0 .7-.3 1.4-.8 1.8-.5.4-1.2.6-2.1.4-1.1-.2-2.5-.8-3.8-2.1-1.1-1.1-1.8-2.4-2.1-3.4-.2-.7-.1-1.4.2-1.9z" fill="currentColor" />
          </>
        )}
        {type === "website" && (
          <>
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
            <path d="M4.5 12h15M12 4c2 2.2 3 4.9 3 8s-1 5.8-3 8c-2-2.2-3-4.9-3-8s1-5.8 3-8z" stroke="currentColor" strokeWidth="1.8" />
          </>
        )}
        {type === "email" && (
          <>
            <rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M5 8l7 5.5L19 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {type === "messenger" && (
          <>
            <path d="M12 3.5c-5.2 0-9 3.5-9 8.2 0 2.7 1.3 5 3.4 6.5v3l3.1-1.7c.8.2 1.6.3 2.5.3 5.2 0 9-3.5 9-8.1S17.2 3.5 12 3.5z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M7.2 14.3l3.1-3.4 2.5 2.5 3.9-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {type === "instagram" && (
          <>
            <rect x="4" y="4" width="16" height="16" rx="5" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="17" cy="7.2" r="1" fill="currentColor" />
          </>
        )}
        {type === "telegram" && (
          <path d="M20.5 4.5L17 19.8c-.2 1-1 1.2-1.8.7l-4.1-3-2 1.9c-.2.2-.4.4-.8.4l.3-4.1 7.5-6.8c.3-.3-.1-.5-.5-.2L6.2 14.1l-4-1.3c-.9-.3-.9-.9.2-1.3l16.7-6.4c.8-.3 1.6.2 1.4.4z" fill="currentColor" />
        )}
        {type === "sms" && (
          <>
            <path d="M4 5h16v11H9l-4 3v-3H4V5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M8 9h8M8 12h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {type === "viber" && (
          <>
            <path d="M8 4.5l2 4-1.5 1.5c1 2.5 3 4.5 5.5 5.5l1.5-1.5 4 2v2.5c0 1-1 1.8-2 1.5C10 19 5 14 4 6.5 3.8 5.5 4.5 4.5 5.5 4.5H8z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M14 7c1.5.5 2.5 1.5 3 3M14 4c3 .7 5.3 3 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </>
        )}
        {type === "slack" && (
          <>
            <rect x="4" y="9" width="7" height="3" rx="1.5" fill="currentColor" />
            <rect x="13" y="12" width="7" height="3" rx="1.5" fill="currentColor" />
            <rect x="9" y="4" width="3" height="7" rx="1.5" fill="currentColor" />
            <rect x="12" y="13" width="3" height="7" rx="1.5" fill="currentColor" />
          </>
        )}
        {type === "discord" && (
          <>
            <path d="M7 7c3-1.5 7-1.5 10 0 1.5 2.5 2 5 1.5 8-1.5 1-3 1.8-4.5 2l-1-1.3c1.7-.5 2.8-1.2 3.7-2.2-1.5.7-3 1.1-4.7 1.1s-3.2-.4-4.7-1.1c.9 1 2 1.7 3.7 2.2l-1 1.3c-1.5-.2-3-.9-4.5-2C5 12 5.5 9.5 7 7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="9.5" cy="12" r="1" fill="currentColor" />
            <circle cx="14.5" cy="12" r="1" fill="currentColor" />
          </>
        )}
      </svg>
    </span>
  );
}
