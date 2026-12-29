// ---------------------------------All imports-------------------------------------//
import teen_kids from '../../assets/images/patient/teen_kids.png';
import lungHealth from '../../assets/images/patient/lung_health.png';
import mensHealth from '../../assets/images/patient/men_health.png';
import physicalTherapy from '../../assets/images/patient/physical_therapy.png';
import profileIcon from '../../assets/images/doctor/patient_avatar.png';

// List of featured community groups displayed in the Featured Groups grid
export const featuredGroupsData = [
  {
    id: 1,
    title: 'Kids & Teens',
    description: 'Support for parents and caregivers to manage child health, nutrition, and development.',
    members: '12.5K Members',
    image: teen_kids,
  },
  {
    id: 2,
    title: 'Lung Health',
    description: 'A community for asthma, COPD, and respiratory care with expert tips and support.',
    members: '8.3K Members',
    image: lungHealth,
  },
  {
    id: 3,
    title: "Men's Health",
    description: 'Focus on fitness, mental health, nutrition, and preventive care for men.',
    members: '10.1K Members',
    image: mensHealth,
  },
  {
    id: 4,
    title: 'Physical Therapy',
    description: 'Recovery guidance, exercises, and tips for pain relief and mobility improvement.',
    members: '6.8K Members',
    image: physicalTherapy,
  },
];

// List of trending community discussions shown below the featured groups
export const trendingDiscussionsData = [
  {
    id: 101,
    title: 'How to manage asthma triggers during seasonal changes?',
    author: 'Aman Joshi',
    avatar: profileIcon,
    time: '5 min ago',
    tag: 'Lung Health',
    tagType: 'topic',
    content: "I've been having trouble managing my asthma due to weather changes. What strategies help reduce flare-ups?",
    likes: 18,
    views: 5,
    saves: 54,
    actionText: 'Join Discussion →',
  },
  {
    id: 102,
    title: 'Best exercises for lower back pain relief?',
    author: 'Aman Joshi',
    avatar: profileIcon,
    time: '5 min ago',
    tag: 'Lung Health',
    tagType: 'topic',
    content: 'Looking for simple daily exercises to reduce lower back pain. Any suggestions from experience?',
    likes: 18,
    views: 5,
    saves: 54,
    actionText: 'Join Discussion →',
  },
  {
    id: 103,
    title: 'Healthy screen time habits for kids?',
    author: 'Aman Joshi',
    avatar: profileIcon,
    time: '5 min ago',
    tag: 'Lung Health',
    tagType: 'topic',
    content: 'How do you balance screen time and outdoor activities for children? Any practical tips?',
    likes: 18,
    views: 5,
    saves: 54,
    actionText: 'Join Discussion →',
  },
  {
    id: 104,
    title: 'Starting a fitness routine after 40 - tips?',
    author: 'Aman Joshi',
    avatar: profileIcon,
    time: '5 min ago',
    tag: 'Lung Health',
    tagType: 'topic',
    content: 'I want to get back into fitness but not sure where to start. What worked for you?',
    likes: 18,
    views: 5,
    saves: 54,
    actionText: 'Join Discussion →',
  },
];