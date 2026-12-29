// ---------------------------------All imports-------------------------------------//
import profileIcon from '../../assets/images/doctor/patient_avatar.png';
import heartBlogImg from '../../assets/images/patient/heart.png';

// Static data for the full blog detail page, including author info, article sections, and engagement counts
export const blogDetailData = {
  author: 'Aman Joshi',
  avatar: profileIcon,
  time: '5 min ago',
  tag: 'Patient Story',
  tagType: 'story',
  title: '5 Simple Habits for a Healthy Heart ❤️',
  introContent:
    'Over the past 30 days, I focused on small daily changes that really made a big difference in my life. Every morning, I made it a habit to walk for at least 30 minutes, which really helped me feel more energetic throughout the day.',
  image: heartBlogImg,
  summaryContent:
    "Maintaining a healthy heart doesn't require drastic changes. Small, consistent habits in your daily routine can make a big difference over time. By focusing on simple lifestyle improvements, you can reduce the risk of heart disease and improve your overall well-being.",
  // Main content sections rendered inside the blog article
  sections: [
    {
      heading: 'Stay Active',
      body: 'Regular physical activity helps strengthen your heart and improve blood circulation. Aim for at least 30 minutes of moderate exercise like walking, jogging, or cycling most days of the week.',
    },
    {
      heading: 'Eat a Balanced Diet',
      body: 'Include more fruits, vegetables, whole grains, and lean proteins in your meals. Reduce intake of processed foods, sugar, and unhealthy fats to keep your heart healthy.',
    },
    {
      heading: 'Conclusion',
      body: 'By adopting these simple habits, you can take control of your heart health and lead a more active and fulfilling life. Start small, stay consistent, and your heart will thank you.',
    },
  ],
  likes: 18,
  upvotes: 18,
  commentsCount: 5,
  saves: 54,
};