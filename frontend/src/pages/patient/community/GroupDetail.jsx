import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PostCard from '../../../components/patient/community/PostCard';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import { getGroup, resolveCommunityUrl, toggleGroupMembership } from '../../../services/patient/communityservice';

const GroupDetail = () => {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [error, setError] = useState('');

  const refresh = useCallback(() => getGroup(id).then((result) => setGroup(result.data)).catch((err) => setError(err.message)), [id]);
  useEffect(() => { refresh(); }, [refresh]);

  const toggle = async (action) => {
    try {
      const wasJoined = Boolean(group.isJoined);
      const { data } = await toggleGroupMembership(id, action);
      setGroup((current) => ({
        ...current,
        isJoined: data.is_joined ?? data.isJoined ?? current.isJoined,
        isFollowing: data.is_following ?? data.isFollowing ?? current.isFollowing,
        membersCount: action === 'join' && (data.is_joined ?? data.isJoined) !== undefined
          ? Math.max(0, Number(current.membersCount || 0) + ((data.is_joined ?? data.isJoined) ? (wasJoined ? 0 : 1) : (wasJoined ? -1 : 0)))
          : current.membersCount,
      }));
      setError('');
    } catch (err) { setError(err.message); }
  };

  if (error && !group) return <section className="p-6"><BackButton /><p role="alert" className="text-red-600">{error}</p></section>;
  if (!group) return <section className="p-6">Loading group…</section>;

  let bullets = group.bullets || [];
  if (typeof bullets === 'string') { try { bullets = JSON.parse(bullets); } catch { bullets = [bullets]; } }

  return <section className="w-full p-5 bg-white">
    <BackButton />
    {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
    <div className="rounded-2xl bg-cloud-break p-4">
      <div className="rounded-2xl bg-white p-5">
        <div className="flex flex-col gap-4 768:flex-row 768:items-center 768:justify-between">
          <h1 className="font-poppins text-2xl font-medium">{group.title}</h1>
          <div className="flex gap-3">
            <button onClick={() => toggle('join')} className="rounded border border-azul px-4 py-2 text-azul">{group.isJoined ? 'Joined' : 'Join Group'}</button>
            <button onClick={() => toggle('follow')} className="rounded bg-azul px-4 py-2 text-white">{group.isFollowing ? 'Following' : 'Follow'}</button>
          </div>
        </div>
        <p className="my-4 text-dim-grey">{group.subtitle}</p>
        {group.image_url && <img src={resolveCommunityUrl(group.image_url)} alt={group.title} className="mb-5 max-h-[400px] w-full rounded-2xl object-cover" />}
        <h2 className="mb-2 font-medium">About this group</h2>
        <p className="text-dim-grey">{group.about}</p>
        {!!bullets.length && <ul className="mt-3 list-inside list-disc text-dim-grey">{bullets.map((bullet, index) => <li key={index}>{bullet}</li>)}</ul>}
        <p className="mt-4 text-sm text-liberty-green">{group.membersCount || 0} members</p>
      </div>
      <section className="mt-5 rounded-2xl bg-cloud-break p-4">
        <h2 className="mb-4 font-poppins text-xl">Discussions</h2>
        {!group.discussions?.length && <p className="text-dim-grey">No discussions yet.</p>}
        <div className="flex flex-col gap-4">{(group.discussions || []).map((post) => <PostCard key={post.id} post={post} isDiscussion viewTo={`/patient/community/post/${post.id}`} />)}</div>
      </section>
    </div>
  </section>;
};

export default GroupDetail;
