import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PostCard from '../../../components/patient/community/PostCard';
import AddPostForm from '../../../components/patient/community/AddPostForm';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import { getMyPosts } from '../../../services/patient/communityservice';

const AddPost = () => {
  const [myPosts, setMyPosts] = useState([]);
  const [error, setError] = useState('');
  const refreshMyPosts = useCallback(() => {
    getMyPosts().then((result) => setMyPosts(result.data || [])).catch((err) => setError(err.message));
  }, []);

  useEffect(() => { refreshMyPosts(); }, [refreshMyPosts]);

  return (
    <section className="w-[100%] py-[30px] px-[10px] 1024:px-[20px] bg-white">
      <div className="pb-[20px]"><BackButton /></div>
      <div className="bg-cloud-break rounded-[16px] py-[20px] px-[10px]">
        <h2 className="font-poppins font-medium text-black pb-[17px]">Add Post</h2>
        <AddPostForm onCreated={refreshMyPosts} />
        <div className="pt-[30px]">
          <h2 className="font-poppins font-medium text-black pb-[16px]">My Posts</h2>
          {error && <p role="alert" className="text-red-600">{error}</p>}
          {!myPosts.length && !error && <p className="text-dim-grey">You have not posted yet.</p>}
          <div className="flex flex-col gap-[16px]">
            {myPosts.map((post) => <PostCard key={post.id} post={post} showAction={false} afterFooter={<Link className="text-azul" to={`/patient/community/my-post/${post.id}`}>Manage post</Link>} />)}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AddPost;
