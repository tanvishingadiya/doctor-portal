import { useEffect, useState } from 'react';
import { createPost, getCategories } from '../../../services/patient/communityservice';

const AddPostForm = ({ onCreated }) => {
  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getCategories().then((result) => setCategories(result.data || [])).catch((error) => setMessage(error.message));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const values = { title, body, category_id: categoryId || undefined };
      await createPost(values, image);
      setTitle('');
      setBody('');
      setCategoryId('');
      setImage(null);
      event.target.reset();
      setMessage('Post shared.');
      onCreated?.();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-[10px] border border-lilac-murmur py-[20px] px-[20px] space-y-4">
      <label className="block font-poppins text-black">Post title
        <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={255} className="mt-2 w-full rounded-[12px] border border-lavender-mist bg-ghost-white py-3 px-4" />
      </label>
      <label className="block font-poppins text-black">Category
        <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="mt-2 w-full rounded-[12px] border border-lavender-mist bg-white py-3 px-4">
          <option value="">No category</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label className="block font-poppins text-black">What would you like to share?
        <textarea required rows={5} value={body} onChange={(event) => setBody(event.target.value)} className="mt-2 w-full resize-y rounded-[12px] border border-lavender-mist bg-ghost-white py-3 px-4" />
      </label>
      <label className="block font-poppins text-black">Image (optional)
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => setImage(event.target.files?.[0] || null)} className="mt-2 block w-full" />
      </label>
      {message && <p role="status" className="text-sm text-dim-grey">{message}</p>}
      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="rounded-[10px] bg-azul px-5 py-2.5 text-white disabled:opacity-50">{busy ? 'Sharing…' : 'Share'}</button>
      </div>
    </form>
  );
};

export default AddPostForm;
