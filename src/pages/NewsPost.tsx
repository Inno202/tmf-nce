import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { NewsPost as Post } from '../lib/types';
import { formatDate } from '../lib/data';
import { img, resolveImg } from '../content/photos';
import { starterNewsPost } from '../content/useStarter';
import { RichText } from '../lib/text';
import { useTitle } from '../lib/useTitle';
import { lightbox } from '../services/lightbox';
import NotFound from './NotFound';

export default function NewsPost() {
  const { id = '' } = useParams();
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  useEffect(() => {
    let done = false;
    const fallback = () => { if (!done) setPost(starterNewsPost(id)); };
    getDoc(doc(db, 'news', id))
      .then(s => { done = true; setPost(s.exists() && s.data().published ? ({ id: s.id, ...s.data() } as Post) : starterNewsPost(id)); })
      .catch(fallback);
    const t = setTimeout(fallback, 4000); // offline: show the starter post if there is one
    return () => clearTimeout(t);
  }, [id]);
  useTitle(post?.title || 'News');
  if (post === null) return <NotFound />;
  return (
    <article className="container-page py-10 md:py-16">
      <Link to="/news" className="text-link">All news</Link>
      {!post ? (
        <div className="mt-8 max-w-3xl"><div className="skeleton h-14" /><div className="skeleton h-72 mt-8" /></div>
      ) : (
        <div className="max-w-3xl mx-auto mt-6">
          <p className="num text-ink-soft">{formatDate(post.date)}</p>
          <h1 className="display text-[2rem] sm:text-[2.75rem] mt-2">{post.title}</h1>
          {post.image && (
            <button type="button" className="block w-full mt-8 rounded-3xl overflow-hidden bg-sand" onClick={() => lightbox.open([{ src: resolveImg(post.image), alt: post.title }])} aria-label="Open the picture full screen">
              <img {...img(post.image, '(min-width: 768px) 768px, 100vw')} alt="" className="w-full h-auto" />
            </button>
          )}
          <RichText text={post.body || post.summary} className="prose-tmf mt-8 text-lg" />
        </div>
      )}
    </article>
  );
}
