import { useEffect, useRef, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronRight, X } from 'lucide-react';
import { Logo } from './Brand';
import { useBackToClose } from './useBackToClose';

/**
 * The phone menu: a slim panel that slides in from the right over a dimmed page.
 * It is a modal <dialog>, so focus stays inside and Escape closes it. The phone's Back
 * button closes it too. Links inside replace the menu's history entry, so Back from the
 * new page returns to the page the menu was opened on (as on the BAI site).
 */
export function Drawer({ open, onClose, label, children, foot }: { open: boolean; onClose: () => void; label: string; children: ReactNode; foot?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useBackToClose(open, onClose);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia('(min-width: 1024px)');
    const onChange = () => { if (wide.matches) onClose(); };
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, [open, onClose]);

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-label={label}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
        else if ((e.target as HTMLElement).closest('a')) setTimeout(onClose, 0);
      }}
    >
      {open && (
        <div className="flex flex-col min-h-full px-5">
          <div className="flex items-center justify-between min-h-[4.5rem] border-b border-line">
            <Logo className="h-12 w-auto" />
            <button type="button" className="icon-btn bg-sand text-ink" onClick={onClose} aria-label="Close menu">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav className="py-3" aria-label={label}>
            <ul>{children}</ul>
          </nav>
          {foot && <div className="mt-auto py-5 border-t border-line grid gap-2.5">{foot}</div>}
        </div>
      )}
    </dialog>
  );
}

export function DrawerLink({ to, end, children }: { to: string; end?: boolean; children: ReactNode }) {
  return (
    <li>
      <NavLink
        to={to}
        end={end}
        replace
        className={({ isActive }) => `flex items-center justify-between min-h-12 px-3 my-0.5 rounded-xl font-display font-medium transition-colors ${isActive ? 'bg-red/[0.07] text-red-deep font-semibold' : 'text-ink hover:bg-sand'}`}
      >
        {children}
        <ChevronRight size={16} className="opacity-60" aria-hidden="true" />
      </NavLink>
    </li>
  );
}
