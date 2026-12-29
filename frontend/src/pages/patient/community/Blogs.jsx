// ---------------------------------All imports-------------------------------------//
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { blogsData } from '../../../data/patient/blogsData';
import patientAvatar from '../../../assets/images/doctor/patient_avatar.png';
import {
  BackButton,
  SearchBar,
  ViewAllLink,
} from '../../../components/patient/community/CommunityUI';

// Page component that lists community blogs with a search bar
const Blogs = () => {
  // Used to navigate to the blog detail page
  const navigate = useNavigate();

  // Stores the current search input text
  const [searchQuery, setSearchQuery] = useState('');

  // Filters blogs by matching the search query against title or description
  const filteredBlogs = blogsData.filter(
    (blog) =>
      blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      blog.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Stores the first blog's ID so only the first card navigates to the detail page
  const firstBlogId = blogsData[0]?.id;

  return (
    <section className="w-[100%] h-[100%] p-[24px] bg-white font-lato">
      {/* Top back navigation */}
      <BackButton />

      {/* Search bar to filter blogs */}
      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Search Blogs"
        variant="box"
        className="w-[100%] mb-[32px]"
      />

      {/* Main blog list container */}
      <div className="bg-cloud-break rounded-[16px] py-[20px] px-[10px] flex flex-col gap-[30px]">
        {/* Section header */}
        <div className="flex justify-between items-center px-[10px]">
          <h2 className="font-poppins text-[clamp(18px,2vw,20px)] font-medium text-black">
            Blog
          </h2>

          <ViewAllLink to="" />
        </div>

        {/* Responsive 2-column grid of blog cards */}
        <div className="grid grid-cols-1 1280:grid-cols-2 gap-x-[70px] gap-y-[30px]">
          {filteredBlogs.map((blog) => {
            // Checks if the current card is the first blog
            const isFirstBlog = blog.id === firstBlogId;

            return (
              <article
                key={blog.id}
                className="bg-white rounded-[16px] border-[1px] border-white overflow-hidden flex flex-col"
              >
                {/* Blog thumbnail image */}
                <div className="w-[100%] h-[220px]">
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="w-[100%] h-[100%] object-cover"
                    loading="lazy"
                  />
                </div>

                {/* Blog card content */}
                <div className="flex flex-col flex-1 gap-[12px] p-[20px]">
                  <h3 className="font-poppins font-medium text-black text-[clamp(18px,3vw,20px)]">
                    {blog.title}
                  </h3>
                  <p className="font-poppins font-normal text-[clamp(16px,3vw,20px)] text-cursed-grey leading-relaxed flex-1">
                    {blog.description}
                  </p>

                  {/* Author info */}
                  <div className="flex items-center gap-[24px] pt-[12px]">
                    <div className="w-[36px] h-[36px] rounded-full overflow-hidden shrink-0">
                      <img
                        src={patientAvatar}
                        alt={blog.author}
                        className="w-[100%] h-[100%] object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-poppins font-medium text-black text-[clamp(14px,2vw,18px)]">
                        {blog.author}
                      </h4>
                      <time className="block font-lato font-medium text-[clamp(10px,1.5vw,12px)] text-black">
                        {blog.date}
                      </time>
                    </div>
                  </div>

                  {/* Read More action: clickable only for the first blog */}
                  <div className="flex justify-end pt-[12px]">
                    {isFirstBlog ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/patient/community/blog/${blog.id}`)}
                        className="w-full max-w-[332px] flex items-center justify-center font-poppins font-medium gap-[10px] py-[10px] px-[20px] rounded-[10px] border border-azul text-azul text-[clamp(16px,2vw,20px)] cursor-pointer"
                      >
                        {blog.actionText}
                      </button>
                    ) : (
                      <div className="w-full max-w-[332px] flex items-center justify-center font-poppins font-medium gap-[10px] py-[10px] px-[20px] rounded-[10px] border border-azul text-azul text-[clamp(16px,2vw,20px)] select-none">
                        {blog.actionText}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Blogs;
