export  interface userModel {
    first_name: string;
    last_name: string;
    phone_number: string;
    email: string;
    accountType: 'user' | 'admin' | 'super_admin';
    isActive: boolean;
    id: string;
    permission: string;
    image?: string;
    reference_link: string;
    isUserVerified: boolean;
    isEmailSent: boolean;
    isEmailVerified: boolean;
    created: Date;
    isPhoneVerified: boolean;
    isReferredby: string;
    businessCert?: string;
    merdcert?: string;
    addressEvident?: string;
    identityEvident?: string;
    dob: Date;
    country: string;
    password:string
    hasnotification?:string
    state: string;
    istagSelected:boolean
    age:number
    tags:string[]
}

export interface Notification {
  id: string; // Unique identifier for the notification
  meg_id: string; // Message ID (assumed to be unique as well)
  timestamp: any; // Firestore timestamp
  serviceId: string; // ID of the related service
  message: string; // Notification message
  sender_id: string; // Sender's user ID
  sender_name: string; // Full name of the sender
  Reciverid: string; // Receiver's user ID
  isRead: boolean; // Indicates if the notification has been read
  type: string; // Type of notification (e.g., "message")
}
export interface ServiceItem {
  category: string; // e.g., "Accommodation and Housing"
  condition: string; // e.g., "old"
  coverImage: string[]; // Array of image URLs
  content:string[]
  created: any; // Timestamp, e.g., "November 22, 2024 at 6:59:05 AM UTC+1"
  debited: {
    loveCoin: number; // e.g., 100
    naira: number; // e.g., 1063.64391
    usd: number; // e.g., 0.7000000000000001
  };
  channel_name:string,
      channel_id:string
  delivery: string; // e.g., "this all djd"
  description: string; // HTML content in string format
  educationRequirements: string; // e.g., ""
  isActive: boolean; // e.g., true
  isAdminApproved: boolean; // e.g., true
  is_blocked: boolean; // e.g., false
  jobContract: string; // e.g., ""
  price: number; // e.g., 100
  promoted: boolean; // e.g., true
  selectedCountry: string; // e.g., "dkmdkd"
  sellerEmail: string; // e.g., "tjis"
  sellerName: string; // e.g., "this xkmx"
  sellerPhone: string; // e.g., "10034562345"
  state: string; // e.g., "Federacija Bosna i Hercegovina"
  title: string; // e.g., "this "
  type: string; // e.g., "image"
  user_id:string
  id:string
}
export interface CountryType {
  id: string;
  name: string;
  shortName: string;
  capital: string;
  continent: string;
  currency: string;
  emoji: string;
  emojiU: string;
  languages: string[];
  native: string;
  phone: string;
}
export interface userwalletModel {
    id:string
    wallet:number
    bonus:number
    created:Date
    PendingBalance:string
    commision:number
    usd:number
    coin:number

}
export interface userLogModel {
    action: string;
    action_type: string;
    process_id: string;
    changes: string;
    created?: Date;
    userid: string;
    type: string;
}

export interface Category {
    id:string,
    name: string,
    isAcive:boolean,
    image:string,
    createAt:any,
    introduction:String
    intro?:string
}

export interface blogCategory {
  id:string,
  name: string,
  createAt:any,

}


export interface MessageDetails {
  Reciverid: string;
  channel: string;
  id: string;
  intaitor_id: string;
  isRead: boolean;
  message: string;
  sender_id: string;
  sender_name: string;
  serviceId: string;
  timestamp: string; // Timestamp as a string
}


 export interface ContentDetails {
    approvedBy: string;
    category: string;
    content: string;
    createdAt: any;
    id: string;
    image: string[];
    isApproved: boolean;
    keywords: string[];
    likes: number;
    publishedBy: string;
    reference: string;
    title: string;
    userId: string;
    channel:channel
    views: number;
    impressionCount:number
  }

export interface Tage {
    id:string,
    name: string,
    createAt:any,
  
}
export interface subCategory {
    id:string,
    name: string,
    isAcive:boolean,
    image:string,
    createAt:any,
    categoryID:string,
}

export interface VisibilityProps {
    setValues: (values: VisibilityValues) => void;
    route: (number: number) => void;
    handleUpload:()=>void
    type:string
    isloading:boolean
    selectedCategory:string
  }
  
  export interface contentuploadResponse {
    responseMessage:string,
    handleRoute:()=>void
    responseStatus:boolean
    type:string
  }

  
export interface channel {
  created: any
  id: string
  describe:string
  logo:string
  isActive:boolean
  subscribers:number
  name:string
  subscribed:number,
  banner:string
  channel_Link:string
  watappLink:string
  websiteLink:string
  telegramLink:string
  InstergranLink:string
  facebookLink:string
  count:number
  content_Lead:string
  contentLead_type:string
  deactivated:any
}
  


export interface VideoData {
  contentType:string
  acceptTerms: boolean;
  channel_Id: string;
  name?:string
  channelImage?:string
  contentID?:string
  category?:string
  views:number
  channelpaload?:{
    channelName: string,
    channelLogo: string[],
  }
  channel?:{
    channelName: string,
    channelLogo: string | string,
  } // Assuming a generic map, replace `any` with a more specific type if known
  channelLogo: string[];
  channelName: string;
  coin: number;
  created: Date; // Timestamps should ideally be parsed into Date objects
  description: string;
  disableComments: boolean;
  dislike: number;
  id: string;
  impression: number;
  isApproved: boolean;
  isDelete: boolean;
  keywords: string[];
  like: number;
  selectedCategory: string;
  selectedTags: string[];
  thumbnails: string[];
  thumbnail: string[];
  title: string;
  type: string;
  userid: string;
  video: string | string[];
  visibility: string;
  view:number
}

  export interface VisibilityValues {
    visibility: 'private' | 'public';
    scheduleDate: string;
    scheduleTime: string;
    isPaidVideo: boolean;
    loveCoin: string;
    usd: string;
  }

  export interface rate {
    id:string
    rate:number,
    usd:number
    ng:number
    AdsMaxDay:number
    ads:number
  }

  export interface  subscribers {
    channelName: string;
    channel_Id: string;
    contentTitle: string;
    content_id: string;
    id: string;
    name: string;
    subscribedAt: any
    image:string
    userId: string;
  }

  export interface  saved_history {

    savedVideo:VideoData | VideoData[]
    histroy:VideoData | VideoData[]
  }


  export interface giftdata {
    map(arg0: (gift: any) => import("react/jsx-runtime").JSX.Element): import("react").ReactNode;
    id:string
    amount:number,
    description:string
    imageUrl:string
    name:string
  }

  export interface fetchFilter {
    recentContents:VideoData[],
    impressionContents: VideoData[],
    userSpecificContents: VideoData[],
    documents: VideoData[],
    audios: VideoData[],
    videos:VideoData[],
    filteredByType:VideoData[],
    activities?:VideoData[]
  }



  export interface fetchBlogFilter {
    recentContents:ContentDetails[],
    impressionContents: ContentDetails[],
    userSpecificContents: ContentDetails[],
    documents: ContentDetails[],
    audios: ContentDetails[],
    videos:ContentDetails[],
    filteredByType:ContentDetails[],
    activities?:ContentDetails[]
  }

  export interface countPayload {
    totalApprovedContents: number,
    documentCount:number
    audioCount:number
    videoCount:number
    activityCount:number
  }

  export interface Content {
    acceptTerms: boolean;
    channel_Id: string;
    channelpaload: Record<string, any>; // Assuming a generic map, replace `any` with a more specific type if known
    channelLogo: string[];
    channelName: string;
    coin: number;
    created: Date; // Timestamps should ideally be parsed into Date objects
    description: string;
    disableComments: boolean;
    dislike: number;
    id: string;
    impression: number;
    isApprove: boolean;
    isDelete: boolean;
    keywords: string[];
    like: number;
    selectedCategory: string;
    selectedTags: string[];
    thumbnails: string[];
    title: string;
    type: string;
    userid: string;
    video: string[];
    visibility: string;
  }
  
  export interface contentPayload{
    contents:Content,
    documentContents:VideoData[]
    audioContents:VideoData[]
    videoContents:VideoData[]
    activityContents:VideoData[]
    nextPageToken:VideoData[]
} 


export interface Appeal {
  appealText: string; // "this all"
  channel:channel
  createdAt: Date; // Timestamp in your case, converted to Date
  id: string; // "9dxXP3vxLUomBVrjjY1R"
  imageUrl: string; // "https://storage.googleapis.com/..."
  isClosed: boolean; // false
  status: string; // "Under Review"
  subject: string; // "this"
  userId: string; // "YZ34G9yun5uOqj5ZxooV"
}


export interface WalletInfo {
  pendingBalance: number;
  bonus: number;
  coin: number;
  commission: number;
  created: string; // Timestamp in string format (can be Date type if working with actual Date objects)
  id: string;
  usd: number;
  wallet: number;
}


export interface Transaction {
  channel_id: string; // "YZ34G9yun5uOqj5ZxooV"
  closeDate: Date; // Timestamp for October 16, 2024 at 5:34:35 PM UTC+1
  created: Date; // Timestamp for October 16, 2024 at 2:59:01 PM UTC+1
  customer: string; // "julius kingsley"
  ha_red: string; // "1729087126774"
  id: string; // "0fwTQRjCketh59afF1em"
  isClosed: boolean; // true
  loveCoin: number; // 142.86
  nairaAmount: number; // 1519.4913
  preBal: number; // 0
  provder: string; // "paystack"
  transaction_status: string; // "credited"
  type: string; // "wallet funding"
  usd_amount: number; // 1
  user_id: string; // "YZ34G9yun5uOqj5ZxooV"
}


 export interface ContactForm {
  id:string
  email: string;       // User's email address
  fullName: string;    // User's full name
  isRead: boolean;     // Whether the message has been read
  message: string;     // The message content
  phoneNumber: string; // User's phone number
  created: Date;     // Timestamp of the message creation
}

export interface advert {

  content: string[]; // Array of URLs (strings)
  created: Date; // Timestamp
  customer: string;
  days: number;
  description: string;
  endDate: string; // ISO date string
  fileType: string;
  id: string;
  isClosed: boolean;
  loveCoin: number;
  nairaAmount: number;
  provder: string; // Possibly a typo for "provider"
  startDate: string; // ISO date string
  status: string;
  title: string;
  type: string;
  usd_amount: number;
  user_id: string;
  impressions:number
  clicks:number
}


export interface reportData{
  content_id:string
  createdAt:any
  id:string
  isClosed:boolean
  newMessage:string
  status:"Under Review" | "Closed" | "Accepted" | "Rejected"
  type:"content" | "blog" | "e-market"
  userId:string
}