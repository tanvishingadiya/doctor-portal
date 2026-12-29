import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import heart_icon from '../../../assets/icons/patient/heart_icon.svg';
import thumb_icon from '../../../assets/icons/patient/thumb_icon.svg';
import save_icon from '../../../assets/icons/patient/save_icon.svg';
import { BackButton, InteractionButton } from '../../../components/patient/community/CommunityUI';
import PostCard from '../../../components/patient/community/PostCard';
import { addComment, deleteComment, getPost, getPostComments, resolveCommunityUrl, toggleReaction } from '../../../services/patient/communityservice';

const PostDetail = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [postResult, commentsResult] = await Promise.all([getPost(id), getPostComments(id)]);
      setPost(postResult.data);
      setComments(commentsResult.data || []);
      setError('');
    } catch (err) { setError(err.message); }
  }, [id]);

  useEffect(() => {
    let active = true;
    Promise.all([getPost(id), getPostComments(id)])
      .then(([postResult, commentsResult]) => {
        if (!active) return;
        setPost(postResult.data);
        setComments(commentsResult.data || []);
      })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [id]);

  const submitComment = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    setBusy(true);
    try {
      await addComment(id, { body: commentText }, attachment);
      setCommentText(''); setAttachment(null); event.target.reset(); await refresh();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const reactToComment = async (comment, reactionType) => {
    try {
      const result = await toggleReaction({ target_type: 'comment', target_id: comment.id, reaction_type: reactionType });
      const key = reactionType === 'like' ? 'likesCount' : reactionType === 'upvote' ? 'upvotesCount' : 'savesCount';
      const reactionKey = reactionType === 'like' ? 'liked' : reactionType === 'upvote' ? 'upvoted' : 'saved';
      setComments((current) => current.map((item) => item.id === comment.id ? { ...item, [key]: result.data.count, userReactions: { ...item.userReactions, [reactionKey]: result.data.active } } : item));
    } catch (err) { setError(err.message); }
  };

  const removeComment = async (commentId) => {
    try { await deleteComment(commentId); await refresh(); }
    catch (err) { setError(err.message); }
  };

  if (error && !post) return <section className="p-6"><BackButton /><p role="alert" className="text-red-600">{error}</p></section>;
  if (!post) return <section className="p-6">Loading post…</section>;

  return (
    <section className="w-full px-[10px] 1024:px-[20px] py-[20px]">
      <BackButton />
      {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
      <div className="bg-cloud-break rounded-[16px] p-[10px] 1024:p-[20px]">
        <PostCard key={post.id} post={post} showAction={false}>
          <div className="space-y-5">
            <h1 className="font-poppins text-xl font-medium text-black">{post.title}</h1>
            <p className="whitespace-pre-wrap text-dim-grey">{post.body}</p>
            {post.image_url && <img src={resolveCommunityUrl(post.image_url)} alt={post.title || 'Post image'} className="max-h-[500px] max-w-full rounded-lg object-contain" />}
          </div>
        </PostCard>
        <section className="mt-5 rounded-lg bg-white p-4">
          <h2 className="mb-4 font-poppins text-lg">{comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}</h2>
          <div className="space-y-4">
            {comments.map((comment) => <article key={comment.id} className="rounded-lg border border-lilac-murmur p-4">
              <p className="font-medium text-black">{comment.author_name || 'Community member'}</p>
              <p className="my-3 whitespace-pre-wrap text-dim-grey">{comment.body}</p>
              {comment.attachment_url && <a className="text-azul underline" href={resolveCommunityUrl(comment.attachment_url)} target="_blank" rel="noreferrer">View attachment</a>}
              <div className="mt-3 flex items-center gap-5 border-t pt-3">
                <InteractionButton icon={heart_icon} label="Like comment" count={comment.likesCount || 0} onClick={() => reactToComment(comment, 'like')} />
                <InteractionButton icon={thumb_icon} label="Upvote comment" count={comment.upvotesCount || 0} onClick={() => reactToComment(comment, 'upvote')} />
                <InteractionButton icon={save_icon} label="Save comment" count={comment.savesCount || 0} onClick={() => reactToComment(comment, 'save')} />
                <button type="button" onClick={() => removeComment(comment.id)} className="ml-auto text-sm text-red-600">Delete</button>
              </div>
            </article>)}
          </div>
          <form onSubmit={submitComment} className="mt-5 flex flex-col gap-3">
            <textarea required value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Write a comment" className="w-full rounded border p-3" />
            <input type="file" accept="image/*,audio/*,.pdf,.doc,.docx" onChange={(event) => setAttachment(event.target.files?.[0] || null)} />
            <button disabled={busy} className="self-end rounded bg-azul px-5 py-2 text-white disabled:opacity-50">{busy ? 'Sending…' : 'Comment'}</button>
          </form>
        </section>
      </div>
    </section>
  );
};

export default PostDetail;
