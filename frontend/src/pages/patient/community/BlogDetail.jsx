// ---------------------------------All imports-------------------------------------//
import { blogDetailData as blog } from '../../../data/patient/blogDetailData';
import { BackButton } from '../../../components/patient/community/CommunityUI';
import PostCard from '../../../components/patient/community/PostCard';

// Page component that displays the full content of a selected blog article
const BlogDetail = () => {
  return (
    <section className="w-full h-full px-[20px] pt-[30px] bg-white">
      {/* Top back navigation */}
      <BackButton />

      {/* Outer blog detail container */}
      <div className="bg-cloud-break rounded-[16px] px-[10px] py-[20px] gap-[17px]">
        {/* Reuses PostCard for the shared author header and static interaction footer */}
        <PostCard
          post={blog}
          className="rounded-[16px] p-[20px] font-lato border-none"
          headerClassName="px-[21px] py-[15px] gap-[10px] border-b border-rainy-grey"
        >
          {/* Blog title and intro paragraph */}
          <h1 className="font-poppins font-medium text-[clamp(18px,2vw,24px)] text-black pb-[32px]">
            {blog.title}
          </h1>
          <p className="font-poppins font-normal text-[clamp(14px,1.5vw,16px)] text-cursed-grey leading-relaxed pb-[32px]">
            {blog.introContent}
          </p>

          {/* Featured blog banner image */}
          {blog.image && (
            <div className="w-full h-[200px] 640:h-[300px] 1024:h-[430px] rounded-t-[14px] overflow-hidden mb-[32px]">
              <img
                src={blog.image}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Summary paragraph below the banner */}
          <p className="font-poppins font-normal text-[clamp(14px,1.5vw,16px)] text-cursed-grey leading-relaxed pb-[32px]">
            {blog.summaryContent}
          </p>

          {/* Article body sections */}
          <div className="flex flex-col pb-[32px] gap-[20px]">
            {blog.sections.map((section, index) => (
              <div key={index}>
                <h2 className="font-poppins font-medium text-[clamp(16px,2vw,20px)] text-black pb-[10px]">
                  {section.heading}
                </h2>
                <p className="font-poppins font-normal text-[clamp(14px,1.5vw,16px)] text-cursed-grey leading-relaxed">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </PostCard>
      </div>
    </section>
  );
};

export default BlogDetail;