import { useEffect } from "react";
import { ExternalLink, Github, MessageSquare, Send, Sparkles, X } from "lucide-react";

interface CreditsModalProps {
  open: boolean;
  onClose: () => void;
}

const CONTRIBUTORS = [
  {
    name: "Ayaka",
    role: "Original idea & creator",
    url: "https://github.com/theoriginalayaka",
    avatar: "https://avatars.githubusercontent.com/theoriginalayaka",
  },
  {
    name: "Modder4869",
    role: "Cropped images & code help",
    url: "https://github.com/modder4869",
    avatar: "https://avatars.githubusercontent.com/modder4869",
  },
  {
    name: "u/SherenPlaysGames",
    role: "Original Project Sekai stamps",
    url: "https://www.reddit.com/r/ProjectSekai/comments/x1h4v1/after_an_ungodly_amount_of_time_i_finally_made/",
    avatar:
      "https://styles.redditmedia.com/t5_mygft/styles/profileIcon_n1kman41j5891.jpg",
  },
  {
    name: "Troverld / auto-sekai-retriever",
    role: "Expanded Project Sekai blank stamps",
    url: "https://github.com/Troverld/auto-sekai-retriever",
    avatar: "https://avatars.githubusercontent.com/Troverld",
  },
  {
    name: "Contributors",
    role: "Community code contributions",
    url: "https://github.com/TheOriginalAyaka/sekai-stickers/graphs/contributors",
    avatar: "https://avatars.githubusercontent.com/u/583231",
  },
];

export default function CreditsModal({ open, onClose }: CreditsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credits-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-modal w-full max-w-lg rounded-3xl overflow-hidden flex flex-col max-h-[88dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--glass-border)]">
          <div className="flex items-center gap-2">
            <Sparkles
              className="w-5 h-5"
              style={{ color: "var(--accent-text)" }}
            />
            <h2 id="credits-modal-title" className="text-lg font-semibold">
              Credits &amp; Links
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close credits dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
              Maintained by
            </h3>
            <div
              className="p-3.5 rounded-2xl border"
              style={{
                backgroundColor: "rgba(var(--accent-rgb), 0.1)",
                borderColor: "rgba(var(--accent-rgb), 0.35)",
              }}
            >
              <div className="flex items-center gap-3">
                <img
                  src="https://avatars.githubusercontent.com/BedrockDigger"
                  alt="BedrockDigger"
                  className="w-12 h-12 rounded-full object-cover bg-black/20 shrink-0 ring-2"
                  style={{
                    // @ts-expect-error Tailwind ring color custom property
                    "--tw-ring-color": "rgba(var(--accent-rgb), 0.55)",
                  }}
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm sm:text-base font-semibold truncate">
                      BedrockDigger
                    </p>
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
                      style={{
                        backgroundColor: "var(--accent-solid)",
                        color: "var(--accent-on-solid)",
                      }}
                    >
                      Maintainer
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Modernized UI, expanded stamp library &amp; active maintenance
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                <a
                  href="https://github.com/BedrockDigger"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <Github className="w-3.5 h-3.5 shrink-0" />
                  <span>GitHub: @BedrockDigger</span>
                </a>
                <a
                  href="https://x.com/er1caceae"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 shrink-0 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>X: @er1caceae</span>
                </a>
                <a
                  href="https://t.me/BedrockDigger"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span>Telegram: @BedrockDigger</span>
                </a>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
              Made possible by
            </h3>
            <ul className="space-y-2">
              {CONTRIBUTORS.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2.5 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
                  >
                    <img
                      src={item.avatar}
                      alt={item.name}
                      className="w-10 h-10 rounded-full object-cover bg-black/20 shrink-0"
                      loading="lazy"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold truncate">{item.name}</p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">
                        {item.role}
                      </p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
              Source &amp; Community
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href="https://github.com/BedrockDigger/sekai-stickers"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
              >
                <Github className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">GitHub Fork</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    BedrockDigger/sekai-stickers
                  </p>
                </div>
              </a>

              <a
                href="https://github.com/TheOriginalAyaka/sekai-stickers"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
              >
                <Github className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Original Repo</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    TheOriginalAyaka
                  </p>
                </div>
              </a>

              <a
                href="https://erica.moe/@er1kaceae"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
              >
                <Sparkles className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Tweaked by</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    @er1kaceae@erica.moe
                  </p>
                </div>
              </a>

              <a
                href="http://link.ayaka.one/stbot"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl border border-[var(--glass-border)] bg-[var(--surface-muted)] hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
              >
                <MessageSquare className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold">Discord Bot</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">
                    Sekai Stickers Bot
                  </p>
                </div>
              </a>
            </div>
          </section>

          <div className="pt-2 border-t border-[var(--glass-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <div className="flex items-center gap-3">
              <a
                href="/bot-tos.html"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Bot Terms
              </a>
              <a
                href="/bot-privacy.html"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Bot Privacy
              </a>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 rounded-xl font-semibold cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--accent-solid)",
                color: "var(--accent-on-solid)",
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
