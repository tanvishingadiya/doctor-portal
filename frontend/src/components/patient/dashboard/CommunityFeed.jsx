import { useState } from "react";
import { useNavigate } from "react-router-dom";

import arrowRightIcon from "../../../assets/icons/patient/blue_view_right.svg";
import likeFilledIcon from "../../../assets/icons/patient/heart_icon.svg";
import likeOutlineIcon from "../../../assets/icons/patient/thumb_icon.svg";
import commentIcon from "../../../assets/icons/patient/comment_icon.svg";
import bookmarkIcon from "../../../assets/icons/patient/save_icon.svg";
import avatarImage from "../../../assets/images/doctor/patient_avatar.png";
import healthyDrinkImage from "../../../assets/images/patient/post_img.png";

// Connects the imageKey from the dummy data to the imported post image
const postImages = {
  healthyDrink: healthyDrinkImage,
};

//  One post card 
const PostCard = ({ post }) => {
  // Has the user liked / saved this post?
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);


  const postImage = post.imageKey ? postImages[post.imageKey] : null;

  return (
    // White post card
    <article className="flex min-w-0 flex-col gap-[20px] rounded-[10px] border border-lilac-murmur bg-white p-[14px]">
      {/* User row: avatar + name + time */}
      <div className="flex items-center gap-3 @min-[701px]/dashboard:gap-[24px]">
        <img
          src={avatarImage}
          alt={post.userName}
          className="h-[50px] w-[50px] rounded-full object-cover"
        />
        <div className="flex flex-col gap-[4px]">
          <p className="font-Poppins text-[18px] font-medium leading-[27px] text-black">
            {post.userName}
          </p>
          {/* Time */}
          <p className="font-Lato text-[12px] font-medium leading-[14px] text-black">
            {post.time}
          </p>
        </div>
      </div>

      {/*  Post content: optional image + text */}
      <div className="flex min-w-0 flex-col gap-[10px] @min-[701px]/dashboard:flex-row">
        {/* Image only renders when the post has one */}
        {postImage && (
          <img
            src={postImage}
            alt="Post"
            className="h-[100px] w-[100px] shrink-0 rounded-[8px] object-cover"
          />
        )}
        <p className="min-w-0 font-Lato text-[16px] font-normal leading-[19px] text-dim-grey">
          {post.text}
        </p>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t-[0.2px] border-rainy-grey py-[4px]">
        {/* Left: red heart + reaction count */}
        <div className="flex items-center gap-[6px]">
          <img src={likeFilledIcon} alt="Reactions" className="h-[18px] w-[18px]" />
          <span className="font-Lato text-[14px] font-normal leading-[17px] text-dim-grey">
            {post.reactions}
          </span>
        </div>

        {/* Right: like, comment, bookmark  */}
        <div className="flex items-center gap-2 @min-[701px]/dashboard:gap-[12px]">
          {/* Like button: count goes up by 1 when liked */}
          <button
            type="button"
            onClick={() => setIsLiked((prev) => !prev)}
            className="flex items-center gap-[6px]"
          >
            <img src={likeOutlineIcon} alt="Like" className="h-[18px] w-[18px]" />
            <span className="font-Lato text-[14px] font-normal leading-[17px] text-dim-grey">
              {isLiked ? post.likes + 1 : post.likes}
            </span>
          </button>

          {/* Comment count  */}
          <button type="button" className="flex items-center gap-[6px]">
            <img src={commentIcon} alt="Comments" className="h-[18px] w-[18px]" />
            <span className="font-Lato text-[14px] font-normal leading-[17px] text-dim-grey">
              {post.comments}
            </span>
          </button>

          {/* Bookmark button */}
          <button
            type="button"
            onClick={() => setIsSaved((prev) => !prev)}
            className="flex items-center gap-[6px]"
          >
            <img src={bookmarkIcon} alt="Save" className="h-[18px] w-[18px]" />
            <span className="font-Lato text-[14px] font-normal leading-[17px] text-dim-grey">
              {isSaved ? post.saves + 1 : post.saves}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};

// Only "posts" comes from dummy data.
// The heading and "View all" are fixed text, so they are written directly here.
const CommunityFeed = ({ posts }) => {
  const navigate = useNavigate();

  return (
    // Outer card
    <section className="flex w-full min-w-0 flex-col gap-[20px] rounded-[16px] bg-cloud-break p-[20px]">
      {/* Header row: heading on the left, "View all >" on the right */}
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        {/* Heading: fixed text */}
        <h2 className="font-Poppins text-[20px] font-bold leading-[30px] text-black">
          Community Feed
        </h2>

        {/* View all: fixed text */}
        <button
          type="button"
          className="flex items-center gap-[4px]"
          onClick={() => navigate("/patient/community")}
        >
          <span className="font-Lato text-[20px] font-semibold leading-[24px] text-azul">
            View all
          </span>
          <img src={arrowRightIcon} alt="" className="h-[20px] w-[17px]" />
        </button>
      </div>

      {/* Posts: one PostCard per item in the dummy data */}
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  );
};

export default CommunityFeed;