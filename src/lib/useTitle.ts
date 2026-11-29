import { useEffect } from 'react';
const SITE = 'TMF-NCE';
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE}` : 'Tiro Mpane Foundation National Choral Eisteddfod';
  }, [title]);
}
