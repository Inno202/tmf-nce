import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { NewsPost as Post } from '../lib/types';
import { formatDate } from '../lib/data';
import { RichText } from '../lib/text';
import { useTitle } from '../lib/useTitle';
import NotFound from './NotFound';

export default function NewsPost() {
  const { id = '' } = useParams();
  const [post, setPost] = useState<Post | null | undefined>(undefined);
  useEffect(() => {
    getDoc(doc(db, 'news', id)).then(s => setPost(s.exists() && s.data().published ? ({ id: s.id, ...s.data() } as Post) : null)).catch(() => setPost(null));
  }, [id]);
  useTitle(post?.title || 'News');
  if (post === null) return <NotFound />;
  return (
    <article className="container-page py-12 md:py-16">
      <Link to="/news" className="btn btn-outline btn-sm"><ArrowLeft size={16} aria-hidden="true" /> All news</Link>
      {!post ? (
        <div className="mt-10 max-w-3xl"><div className="skeleton h-14" /><div className="skeleton h-72 mt-8" /></div>
      ) : (
        <div className="max-w-3xl mx-auto mt-10">
          <p className="num text-ink-soft">{formatDate(post.date)}</p>
          <h1 className="display text-4xl sm:text-6xl mt-3">{post.title}</h1>
          {post.image && <div className="frame aspect-[16/9] mt-10"><img src={post.image} alt="" className="w-full h-full object-cover" /></div>}
          <RichText text={post.body || post.summary} className="prose-tmf mt-10 text-lg" />
        </div>
      )}
    </article>
  );
}
