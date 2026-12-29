// ---------------------------------All imports-------------------------------------//
import profileIcon from '../../assets/images/doctor/patient_avatar.png';
import juiceImg from '../../assets/images/patient/juice_img.png';

// Static data for PostDetail, MyPostDetail, and EditPost pages
export const postDetailData = {
  id: 1,
  author: 'Aman Joshi',
  avatar: profileIcon,
  time: '5 min ago',
  tag: 'Patient Story',
  tagType: 'story',
  title: 'How I improved my lifestyle in 30 days 💪',
  contentTop:
    'Over the past 30 days, I focused on small daily changes that really made a big difference in my life. Every morning, I made it a habit to walk for at least 30 minutes, which really helped me feel more energetic throughout the day.',
  image: juiceImg,
  contentBottom:
    'I also switched to eating healthier, adding more vegetables and fruits to my meals while reducing junk food. These small changes helped me lose weight and feel more positive overall! 💪',
  likes: 18,
  upvotes: 18,
  commentsCount: 5,
  saves: 54,
  // Comments displayed below the post on the PostDetail page
  comments: [
    {
      id: 101,
      author: 'Aman Joshi',
      avatar: profileIcon,
      time: '5 min ago',
      content: "That's amazing, Aman! Small changes really do add up. Thanks for sharing your journey!",
      likes: 18,
      upvotes: 18,
      replies: 5,
    },
  ],
};