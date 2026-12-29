import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackButton, SearchBar } from '../../../components/patient/community/CommunityUI';
import { getGroups, resolveCommunityUrl, toggleGroupMembership } from '../../../services/patient/communityservice';

const FeaturedGroups = () => {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => getGroups({ search: search.trim() || undefined }).then((result) => setGroups(result.data || [])).catch((err) => setError(err.message)), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const follow = async (group) => {
    try {
      const { data } = await toggleGroupMembership(group.id, 'follow');
      setGroups((current) => current.map((item) => item.id === group.id ? { ...item, isFollowing: data.is_following ?? data.isFollowing } : item));
    } catch (err) { setError(err.message); }
  };

  return <section className="w-full p-5 1024:p-6 bg-white">
    <BackButton />
    <SearchBar placeholder="Search Group" variant="box" className="w-full mb-6" value={search} readOnly={false} onChange={(event) => setSearch(event.target.value)} />
    {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
    <div className="bg-cloud-break rounded-2xl p-4">
      <h2 className="mb-4 font-poppins text-xl font-medium">Featured Groups</h2>
      {!groups.length && !error && <p className="text-dim-grey">No groups found.</p>}
      <div className="grid grid-cols-1 1024:grid-cols-2 gap-5">
        {groups.map((group) => <article key={group.id} className="rounded-xl border border-lilac-murmur bg-white p-4">
          {group.image_url && <img src={resolveCommunityUrl(group.image_url)} alt={group.title} className="mb-3 h-48 w-full rounded-lg object-cover" />}
          <h3 className="font-poppins text-lg font-medium">{group.title}</h3>
          <p className="my-2 text-dim-grey">{group.subtitle || group.about}</p>
          <p className="mb-3 text-sm text-liberty-green">{group.membersCount || 0} members</p>
          <div className="flex gap-3">
            <button onClick={() => navigate(`/patient/community/groupDetail/${group.id}`)} className="flex-1 rounded border border-azul px-3 py-2 text-azul">View Group</button>
            <button onClick={() => follow(group)} className="flex-1 rounded bg-azul px-3 py-2 text-white">{group.isFollowing ? 'Following' : 'Follow'}</button>
          </div>
        </article>)}
      </div>
    </div>
  </section>;
};

export default FeaturedGroups;
