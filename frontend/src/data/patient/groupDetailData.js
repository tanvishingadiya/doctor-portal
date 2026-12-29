// ---------------------------------All imports-------------------------------------//
import lungHealthImg from '../../assets/images/patient/lung_health.png';
import profileIcon from '../../assets/images/doctor/patient_avatar.png';

// Static data for the Group Detail page, including group info, engagement counts, and discussions
export const groupDetailData = {
  title: 'Lung Health',
  subtitle: 'Support and guidance for better respiratory health.',
  subtitle2: 'About This Group',
  image: lungHealthImg,
  about: 'A community for patients and caregivers to share experiences, ask questions, and get support related to lung health.',
  bullets: [
    'Expert advice and resources',
    'Supportive community discussions',
    'Tips for asthma, COPD, and breathing health',
  ],
  likes: 18,
  upvotes: 18,
  commentsCount: 5,
  saves: 54,
  // Discussions rendered in the Discussions Section of the group page
  discussions: [
    {
      id: 101,
      title: 'Tips to improve lung capacity?',
      author: 'Aman Joshi',
      avatar: profileIcon,
      time: '5 min ago',
      tag: 'Lung Health',
      tagType: 'topic',
      content: 'I want to improve my breathing and stamina. Any exercises or routines that helped you?',
      likes: 18,
      views: 5,
      saves: 54,
      actionText: 'Join Discussion →',
    },
    {
      id: 102,
      title: 'Managing COPD flare-ups at home',
      author: 'Aman Joshi',
      avatar: profileIcon,
      time: '5 min ago',
      tag: 'Lung Health',
      tagType: 'topic',
      content: 'What are the best ways to manage sudden breathing issues at home?',
      likes: 18,
      views: 5,
      saves: 54,
      actionText: 'Join Discussion →',
    },
    {
      id: 103,
      title: 'Best breathing exercises for asthma?',
      author: 'Aman Joshi',
      avatar: profileIcon,
      time: '5 min ago',
      tag: 'Lung Health',
      tagType: 'topic',
      content: 'Looking for daily breathing exercises that help control asthma symptoms.',
      likes: 18,
      views: 5,
      saves: 54,
      actionText: 'Join Discussion →',
    },
  ],
};