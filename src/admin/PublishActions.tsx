import type { FormEvent } from 'react';
import { Spinner } from '../components/Spinner';

/** Which button submitted the form: true = publish (or stay live), false = save as a draft. */
export function wantsPublish(e: FormEvent) {
  const by = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
  return by?.value === 'publish';
}

/**
 * Dialog footer for things that can be drafted or published.
 * New or draft: Cancel · Save draft · Publish. Live: Cancel · Unpublish · Save (stays live).
 */
export function PublishActions({ live, busy, onClose }: { live: boolean; busy: 'draft' | 'publish' | null; onClose: () => void }) {
  const spin = (label: string) => <><Spinner label={label} /> {label}</>;
  return (
    <div className="dialog-actions grid grid-cols-2 gap-2 sm:flex sm:justify-end">
      <button type="button" className="btn btn-outline col-span-2 order-last sm:order-none" onClick={onClose}>Cancel</button>
      <button type="submit" name="action" value="draft" className="btn btn-outline" disabled={!!busy}>
        {busy === 'draft' ? spin('Saving') : live ? 'Unpublish' : 'Save draft'}
      </button>
      <button type="submit" name="action" value="publish" className="btn btn-primary" disabled={!!busy}>
        {busy === 'publish' ? spin(live ? 'Saving' : 'Publishing') : live ? 'Save' : 'Publish'}
      </button>
    </div>
  );
}
