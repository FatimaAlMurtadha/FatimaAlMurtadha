import { Dialog } from "@base-ui/react/dialog";
import { type MouseEvent, useRef, useState } from "react";
import type { SectionId } from "../../app/sections";
import { EMAIL_ADDRESS } from "../../content/profile";
import { useMessages } from "../../i18n/useLanguage";
import { createMailtoUrl } from "../../lib/mailto";
import { SectionNavList } from "./SectionNavList";
import "../ui/ControlButton.css";
import "./MobileNav.css";

/**
 * Slide-in navigation for small screens, built on Base UI Dialog
 * (focus trap, Escape to close, scroll lock, focus return, inert background).
 */
export function MobileNav({ activeSection }: { activeSection: SectionId | null }) {
  const messages = useMessages();
  const [isOpen, setIsOpen] = useState(false);
  // Section chosen from the menu, scrolled to once the dialog has fully closed.
  // It is cleared when the menu next opens (not after scrolling), because
  // Base UI may consult `finalFocus` after `onOpenChangeComplete` has run.
  const pendingSectionRef = useRef<SectionId | null>(null);

  function handleOpenChange(open: boolean) {
    if (open) pendingSectionRef.current = null;
    setIsOpen(open);
  }

  function handleNavigate(sectionId: SectionId, event: MouseEvent<HTMLAnchorElement>) {
    // The dialog locks page scrolling while open, so jumping to the anchor
    // now could be undone when the lock is released. Close first, then scroll.
    const opensElsewhere =
      event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (opensElsewhere) return; // let the browser open a new tab/window as usual
    event.preventDefault();
    pendingSectionRef.current = sectionId;
    setIsOpen(false);
  }

  function handleOpenChangeComplete(open: boolean) {
    const sectionId = pendingSectionRef.current;
    if (open || sectionId === null) return;

    const section = document.getElementById(sectionId);
    if (section === null) return;
    window.history.pushState(null, "", `#${sectionId}`);
    section.scrollIntoView(); // smooth or instant per CSS scroll-behavior / reduced motion
    section.focus({ preventScroll: true });
  }

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
    >
      <Dialog.Trigger
        className="control-button control-button--icon mobile-nav__trigger"
        aria-label={messages.header.openMenu}
      >
        <span className="mobile-nav__hamburger" aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="mobile-nav__backdrop" />
        <Dialog.Popup
          className="mobile-nav__panel"
          // When closing via a menu link, focus goes to the chosen section instead of the trigger.
          finalFocus={() => pendingSectionRef.current === null}
        >
          <div className="mobile-nav__top">
            <Dialog.Title className="mobile-nav__title">{messages.header.menuTitle}</Dialog.Title>
            <Dialog.Close
              className="control-button control-button--icon"
              aria-label={messages.header.closeMenu}
            >
              <span aria-hidden="true">×</span>
            </Dialog.Close>
          </div>
          <nav aria-label={messages.header.mainNavigation}>
            <SectionNavList
              className="mobile-nav__list"
              activeSection={activeSection}
              onNavigate={handleNavigate}
            />
          </nav>
          <div className="mobile-nav__footer">
            <p>{messages.header.menuFooterText}</p>
            <a href={createMailtoUrl(EMAIL_ADDRESS)}>{EMAIL_ADDRESS}</a>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
