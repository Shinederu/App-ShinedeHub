import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { syncMeta } from '@/site/meta';

export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => syncMeta(pathname), [pathname]);
  return null;
}
