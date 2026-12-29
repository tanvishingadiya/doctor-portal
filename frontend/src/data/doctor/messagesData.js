
import shakshiPhoto from "../../assets/images/doctor/patient_avatar.png";


// Sample patient conversations displayed in the Messages sidebar.
export const conversations = [
  {
    id: 1,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: true,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 0,
    isPatient: true,
  },
  {
    id: 2,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: false,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 0,
    isPatient: true,
  },
  {
    id: 10,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: true,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 1,
    isPatient: true,
    isOpenable: false,
  },
  {
    id: 3,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: false,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 0,
    isPatient: true,
    isOpenable: false,
  },
  {
    id: 4,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: true,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 0,
    isPatient: true,
    isOpenable: false,
  },
  
  {
    id: 6,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: true,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 0,
    isPatient: true,
    isOpenable: false,
  },
  {
    id: 7,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: false,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 0,
    isPatient: true,
    isOpenable: false,
  },
  {
    id: 9,
    name: "Shakshi Soni",
    avatar: shakshiPhoto,
    online: false,
    lastMessage: "I have a rash on my back.",
    time: "3:14 pm",
    unreadCount: 0,
    isPatient: true,
    isOpenable: false,
  },
];



// Store messages separately for each conversation.
export const messagesByConversation = {


  1: [
    {
      id: 101,
      sender: "patient",
      type: "text",
      text: "Hello, I have a rash on my back please check it out... Also the ointment helped but.........",
      time: "3:04 pm",
    },
    {
      id: 102,
      sender: "doctor",
      type: "text",
      text: "Could you please share a picture and more details about the rash.. how long has it been present and other stuff",
      time: "3:14 pm",
      read: true,
    },
    {
      id: 103,
      sender: "patient",
      type: "image",
      fileName: "rash-photo.jpg",
      time: "3:20 pm",
    },
    {
      id: 104,
      sender: "patient",
      type: "text",
      text: "yes, sure it has been persistent since last night and it started itching this morning.",
      time: "3:20 pm",
    },
    {
      id: 105,
      sender: "doctor",
      type: "audio",
      duration: "0:02",
      time: "3:14 pm",
      read: true,

      // These numbers control the height of each audio waveform bar.
      waveformBars: [
        8, 14, 20, 12, 24, 16, 10, 22, 18, 8,
        15, 25, 12, 20, 9, 17, 23, 13, 7, 19,
        11, 24, 15, 8, 21, 13, 18, 10, 25, 16,
      ],
    },
    {
      id: 106,
      sender: "patient",
      type: "text",
      text: "Hello, can you review these reports and let me know if everythings alright,... Thank you",
      time: "3:20 pm",
      dateLabel: "Today",
    },
    {
      id: 107,
      sender: "patient",
      type: "file",
      fileName: "Blood_Report.pdf",
      fileSize: "1.2 MB • PDF",
      time: "3:20 pm",
    },
  ],

  2: [],


};
