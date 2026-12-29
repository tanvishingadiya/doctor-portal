import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import { deletePost, getPost, resolveCommunityUrl, updatePost } from '../../../services/patient/communityservice';

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getPost(id).then(({ data }) => { setPost(data); setTitle(data.title || ''); setBody(data.body || ''); }).catch((err) => setError(err.message));
  }, [id]);

  const save = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await updatePost(id, { title, body, ...(removeImage ? { remove_image: true } : {}) }, image);
      navigate(`/patient/community/my-post/${id}`);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try { await deletePost(id); navigate('/patient/community/post/new'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  if (error && !post) return <section className="p-6"><BackButton /><p role="alert" className="text-red-600">{error}</p></section>;
  if (!post) return <section className="p-6">Loading post…</section>;

  return <section className="w-full px-4 py-5"><BackButton /><h1 className="mb-4 text-xl font-medium">Edit Post</h1>
    {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
    <form onSubmit={save} className="space-y-4 rounded-xl bg-cloud-break p-4">
      <label className="block">Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} className="mt-2 w-full rounded border p-3" /></label>
      <label className="block">Body<textarea required value={body} onChange={(event) => setBody(event.target.value)} rows={6} className="mt-2 w-full rounded border p-3" /></label>
      {post.image_url && !removeImage && <div><img src={resolveCommunityUrl(post.image_url)} alt="Current post" className="max-h-64 max-w-full object-contain" /><button type="button" onClick={() => setRemoveImage(true)} className="mt-2 text-sm text-red-600">Remove current image</button></div>}
      <label className="block">Replace/add image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => setImage(event.target.files?.[0] || null)} className="mt-2 block" /></label>
      <div className="flex justify-end gap-3"><button type="button" disabled={busy} onClick={remove} className="rounded border border-red-600 px-4 py-2 text-red-600">Delete post</button><button disabled={busy} className="rounded bg-azul px-5 py-2 text-white">{busy ? 'Saving…' : 'Save'}</button></div>
    </form>
  </section>;
};

export default EditPost;
