import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import PostCard from '../../../components/patient/community/PostCard';
import { deletePost, getPost, resolveCommunityUrl } from '../../../services/patient/communityservice';

const MyPostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getPost(id).then((result) => setPost(result.data)).catch((err) => setError(err.message));
  }, [id]);

  const remove = async () => {
    setBusy(true);
    try { await deletePost(id); navigate('/patient/community/post/new'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (error && !post) return <section className="p-6"><BackButton /><p role="alert" className="text-red-600">{error}</p></section>;
  if (!post) return <section className="p-6">Loading post…</section>;

  return <section className="w-full px-4 py-5"><BackButton />{error && <p role="alert" className="text-red-600">{error}</p>}
    <PostCard post={post} showAction={false}>
      <h1 className="mb-4 text-xl font-semibold">{post.title}</h1><p className="whitespace-pre-wrap">{post.body}</p>
      {post.image_url && <img src={resolveCommunityUrl(post.image_url)} alt={post.title || 'Post image'} className="mt-4 max-h-96 max-w-full object-contain" />}
    </PostCard>
    <div className="mt-4 flex justify-center gap-3">
      <button onClick={() => navigate(`/patient/community/my-post/edit/${id}`)} className="rounded border border-azul px-5 py-2 text-azul">Edit</button>
      <button disabled={busy} onClick={remove} className="rounded border border-red-600 px-5 py-2 text-red-600">{busy ? 'Deleting…' : 'Delete'}</button>
    </div>
  </section>;
};

export default MyPostDetail;
