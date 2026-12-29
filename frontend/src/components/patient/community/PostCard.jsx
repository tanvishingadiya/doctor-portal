import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import heart_icon from '../../../assets/icons/patient/heart_icon.svg';
import save_icon from '../../../assets/icons/patient/save_icon.svg';
import thumb_icon from '../../../assets/icons/patient/thumb_icon.svg';
import view_icon from '../../../assets/icons/patient/purple_view_icon.svg';
import profileIcon from '../../../assets/images/doctor/patient_avatar.png';
import { AuthorHeader, InteractionButton } from './CommunityUI';
import { resolveCommunityUrl, toggleReaction } from '../../../services/patient/communityservice';

const PostCard = ({ post, children, afterFooter, viewTo, isDiscussion = false, showAction = true, className = '', headerClassName = '' }) => {
  const navigate = useNavigate();
  const reactions = post.userReactions || {};
  const [counts, setCounts] = useState({
    like: Number(post.likesCount ?? post.likes ?? 0),
    upvote: Number(post.upvotesCount ?? post.upvotes ?? 0),
    save: Number(post.savesCount ?? post.saves ?? 0),
  });
  const [active, setActive] = useState({ like: Boolean(reactions.liked), upvote: Boolean(reactions.upvoted), save: Boolean(reactions.saved) });
  const [reactionError, setReactionError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleReaction = async (type) => {
    if (busy) return;
    setBusy(true);
    setReactionError('');
    try {
      const result = await toggleReaction({ target_type: 'post', target_id: post.id, reaction_type: type });
      setActive((current) => ({ ...current, [type]: result.data.active }));
      setCounts((current) => ({ ...current, [type]: result.data.count }));
    } catch (error) {
      setReactionError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const author = post.author_name || post.author || 'Community member';
  const time = post.created_at ? new Date(post.created_at).toLocaleString() : post.time || '';
  const content = post.body ?? post.content ?? '';
  const image = resolveCommunityUrl(post.image_url || post.image);
  const commentsCount = Number(post.commentsCount ?? post.views ?? 0);
  const title = post.title;

  return (
    <article className={`bg-white rounded-[10px] border border-lilac-murmur p-[14px] flex flex-col gap-[20px] ${className}`}>
      {!children && isDiscussion && title && <h3 className="font-poppins font-medium text-[clamp(18px,4vw,20px)] text-black mb-1">{title}</h3>}
      <AuthorHeader avatar={profileIcon} author={author} time={time} tag={post.category_name || post.tag} tagType={post.tagType || 'discussion'} className={headerClassName} />
      {children ? <div>{children}</div> : <>
        <div className="mt-1">
          {!isDiscussion && title && <h3 className="font-lato text-[clamp(14px,2vw,16px)] mb-2 text-dim-grey">{title}</h3>}
          {image && <img src={image} alt={title || 'Post image'} className="max-h-80 max-w-full rounded-[8px] object-cover mb-[12px]" loading="lazy" />}
          <p className="leading-relaxed font-lato text-[clamp(16px,5vw,20px)] text-dim-grey whitespace-pre-wrap">{content}</p>
        </div>
        {showAction && <div className="flex justify-end"><button type="button" onClick={() => navigate(viewTo || `/patient/community/post/${post.id}`)} className="font-lato text-[12px] text-white bg-azul rounded py-[6px] px-[10px]">View Post</button></div>}
      </>}
      <footer className="flex justify-between items-center border-t border-lilac-murmur pt-3.5 mt-1 text-dim-grey text-[12px] font-medium">
        <InteractionButton icon={heart_icon} label="Like post" count={counts.like} onClick={() => handleReaction('like')} hoverClass={active.like ? 'text-red-600' : ''} />
        <div className="flex items-center gap-4">
          <InteractionButton icon={thumb_icon} label="Upvote post" count={counts.upvote} onClick={() => handleReaction('upvote')} hoverClass={active.upvote ? 'text-azul' : ''} />
          <Link to={viewTo || `/patient/community/post/${post.id}`} aria-label="View comments" className="flex items-center gap-1.5"><img src={view_icon} alt="" className="w-4 h-4" /><span>{commentsCount}</span></Link>
          <InteractionButton icon={save_icon} label="Save post" count={counts.save} onClick={() => handleReaction('save')} hoverClass={active.save ? 'text-azul' : ''} />
        </div>
      </footer>
      {reactionError && <p role="alert" className="text-xs text-red-600">{reactionError}</p>}
      {afterFooter}
    </article>
  );
};

export default PostCard;
