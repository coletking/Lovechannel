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
    state: string;
    istagSelected?:boolean
    tags:string[]
}

export interface userwalletModel {
    id:string
    wallet:number
    bonus:number
    bank:string
    created:Date
    PendingBalance:string
    commision:number
    AccountName_Nomba:string
    AccountNumber_Nomba:string
    AccountNumber_providus: string,
    AccountName_providus: string,
}


export interface ServiceItem {
  category: string; // e.g., "Accommodation and Housing"
  condition: string; // e.g., "old"
  coverImage: string[]; // Array of image URLs
  created: Date; // Timestamp, e.g., "November 22, 2024 at 6:59:05 AM UTC+1"
  debited: {
    loveCoin: number; // e.g., 100
    naira: number; // e.g., 1063.64391
    usd: number; // e.g., 0.7000000000000001
  };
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
}

export interface userLogModel {
    action: string;
    action_type: string;
    process_id: string;
    changes: string;
    created?: any;
    userid: string;
    type: string;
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
    watappLink:string
    websiteLink:string
    telegramLink:string
    InstergranLink:string
    facebookLink:string
    channel_Link:string
    isOnAppeal:boolean
    count:number
    deactivated:any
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
  export interface WalletInfo {
    pendingBalance: number;
    bonus: number;
    coin: number;
    commission: number;
    created: string; // Timestamp in string format (can be Date type if working with actual Date objects)
    id: string;
    usd: number;
    wallet: number;
    PendingBalance:number
    PendingloveCoin:number
    Pendingusd:number
    ng:number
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
    created: Date; // Timestamp, e.g., "November 22, 2024 at 6:59:05 AM UTC+1"
    debited: {
      loveCoin: number; // e.g., 100
      naira: number; // e.g., 1063.64391
      usd: number; // e.g., 0.7000000000000001
    };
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
    Pendingusd:number,
    PendingloveCoin:number,
    PendingBalance:number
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
    isApproved:boolean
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
    isReported?:boolean
  }

  export interface contentPayload{
      contents:Content,
      totalApprovedContents:Content,
      document:Content
      audio:Content
      video:Content
      activity:Content
      nextPageToken:Content
  } 