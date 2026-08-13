import { useLocation } from "react-router";
import { Link } from "wasp/client/router";
import convokeLogo from "../../assets/convoke-official-logo.svg";
import {
  assignmentsStorageKey,
  feedbackStorageKey,
  fieldCapturesStorageKey,
  fieldContentGapsStorageKey,
  mslIosStorageKey,
  mslInteractionsStorageKey,
  objectivesStorageKey,
} from "../../conferences/demoStorage";
import { Icon } from "./Icon";

export function Header() {
  const { pathname } = useLocation();
  const conferenceId = pathname.match(/^\/conferences\/([^/]+)/)?.[1];

  if (/^\/conferences\/[^/]+\/msl\/?$/.test(pathname)) {
    return null;
  }

  return (
    <header className="bg-ink-950 sticky top-0 z-10 text-white">
      <div className="flex h-14 w-full items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <img
            src={convokeLogo}
            alt="Convoke"
            className="h-[22px] w-auto brightness-0 invert"
          />
          <span className="h-5 w-px bg-white/20" />
          <span className="text-sm font-semibold text-white">
            Field Signal
          </span>
          <span className="hidden text-sm text-white/45 md:inline">
            Congress planning
          </span>
          <span className="ml-2 rounded-full border border-white/15 bg-white/7 px-2.5 py-1 text-[11px] font-medium text-white/75">
            Northstar Oncology · fictional demo company
          </span>
        </Link>

        <div className="flex w-56 justify-end">
          {conferenceId && (
            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem(
                  objectivesStorageKey(conferenceId),
                );
                window.localStorage.removeItem(feedbackStorageKey(conferenceId));
                window.localStorage.removeItem(
                  assignmentsStorageKey(conferenceId),
                );
                window.localStorage.removeItem(
                  mslInteractionsStorageKey(conferenceId),
                );
                window.localStorage.removeItem(
                  fieldCapturesStorageKey(conferenceId),
                );
                window.localStorage.removeItem(
                  fieldContentGapsStorageKey(conferenceId),
                );
                window.localStorage.removeItem(mslIosStorageKey(conferenceId));
                window.location.hash = "objectives";
                window.location.reload();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white"
              title="Clear accepted objectives and start a fresh chat"
            >
              <Icon name="close" className="size-3.5" />
              Restart demo
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
