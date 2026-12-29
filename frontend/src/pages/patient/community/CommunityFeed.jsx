import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import search_icon from '../../../assets/icons/general/search.svg';
import Button from '../../../components/common/Button';
import PostCard from '../../../components/patient/community/PostCard';
import CommunityFilters from '../../../components/patient/community/CommunityFilters';
import { getCategories, getFeed } from '../../../services/patient/communityservice';

const CommunityFeed = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories()
      .then((result) => setCategories(result.data || []))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const category = categories.find((item) => item.name === activeFilter);
      getFeed({
        category: category ? category.slug || category.id : undefined,
        search: search.trim() || undefined,
      })
        .then((result) => {
          setPosts(result.data || []);
          setError('');
        })
        .catch((err) => setError(err.message));
    }, 250);
    return () => clearTimeout(timer);
  }, [activeFilter, search, categories]);

  const filters = ['All', ...categories.map((category) => category.name)];

  return (
    <section className="w-[100%] px-[10px] 1920:px-[20px] py-[30px]">
      <div className="flex justify-end gap-[8px] 420:gap-[10px] 1024:gap-[14px] mb-[24px]">
        <button type="button" onClick={() => navigate('/patient/community/featured-groups')} className="font-lato text-azul p-[10px] border border-bellflower-blue rounded-[10px] bg-white">Featured Groups</button>
        <button type="button" onClick={() => navigate('/patient/community/blogs')} className="font-lato text-azul p-[10px] border border-bellflower-blue rounded-[10px] bg-white">Blogs</button>
      </div>
      <div className="flex flex-col 1280:flex-row justify-between items-start 1280:items-center gap-[16px] pb-[28px]">
        <CommunityFilters filters={filters} activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        <div className="flex items-center gap-[10px] w-full 1280:flex-1 1280:max-w-[420px] min-w-0 p-[14px] bg-white rounded-[14px] border border-bellflower-blue">
          <img src={search_icon} alt="" className="w-[20px] h-[20px] shrink-0" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search posts, articles, or discussions..." className="font-lato w-full bg-transparent focus:outline-none text-dim-grey" />
        </div>
      </div>
      <div className="bg-cloud-break rounded-[16px] p-[16px]">
        <div className="flex justify-between items-center mb-5 px-1">
          <h2 className="font-poppins font-medium text-black">Community Feed</h2>
          <Button shine onClick={() => navigate('/patient/community/post/new')}>Add Post</Button>
        </div>
        {error && <p role="alert" className="text-red-600 mb-3">{error}</p>}
        {posts.length === 0 && !error && <p className="p-4 text-dim-grey">No posts found.</p>}
        <div className="grid grid-cols-1 1024:grid-cols-2 gap-5 items-start">
          {[posts.filter((_, index) => index % 2 === 0), posts.filter((_, index) => index % 2 === 1)].map((column, index) => (
            <div key={index} className="flex flex-col gap-5">
              {column.map((post) => <PostCard key={post.id} post={post} viewTo={`/patient/community/post/${post.id}`} />)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CommunityFeed;
