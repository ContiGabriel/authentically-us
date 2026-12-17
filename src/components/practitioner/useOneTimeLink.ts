import { useEffect, useState } from 'react';

export const useOneTimeLink = (flow: 'invite' | 'recovery') => {
  const [link, setLink] = useState(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const key =
      flow === 'invite'
        ? 'invite'
        : params.has('reset-authenticator')
          ? 'reset-authenticator'
          : 'reset';
    const token = params.get(key);
    return token ? { key, token } : null;
  });

  useEffect(() => {
    if (!link) return;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, '', pathname + search);
    const clearOnBack = () => setLink(null);
    const clearOnRestore = (event: PageTransitionEvent) => {
      if (event.persisted) clearOnBack();
    };
    window.addEventListener('popstate', clearOnBack);
    window.addEventListener('pageshow', clearOnRestore);
    return () => {
      window.removeEventListener('popstate', clearOnBack);
      window.removeEventListener('pageshow', clearOnRestore);
    };
  }, [link]);

  return [link, () => setLink(null)] as const;
};
