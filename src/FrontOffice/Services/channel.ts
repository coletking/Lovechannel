import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "./getUser";
import { channel, ContentDetails, contentPayload, fetchBlogFilter, fetchFilter, Tage, VideoData } from "../../Types/userInterface";
interface FileWithURL {
  file: File;
  url: string;
}
// export const getContent = async (filer: string, page: string) => {
//   const apiUrl = `${baseURL}v1/channel/all/content?page=${page}&filter=${filer}`;
//   const response = await axios.get(apiUrl);
//   return response.data.contents as VideoData[];
// };

export const getChannal = async (userid: string) => {
  const token = await getCookies()
  const apiUrl = `${baseURL}v1/channel/profile/${userid}`;
  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.userDoc
  ;
};


export const CreateTransaction = async (data:{}) => {

  const token = await getCookies()
  const apiUrl = `${baseURL}v1/transaction`;
  const response = await axios.post(apiUrl, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data
  ;
};


export const CreateChannel = async (data:{}) => {

  const token = await getCookies()
  const apiUrl = `${baseURL}v1/channel/new/channel`;
  const response = await axios.post(apiUrl, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data
  ;
};


export const getTransaction = async (data:{}) => {

  const token = await getCookies()
  const apiUrl = `${baseURL}v1/transaction`;
  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data
  ;
};

export const getUserWallet = async (userid: string) => {
  const token =  getCookies()
  const apiUrl = `${baseURL}v1/user/wallet/${userid}`;
  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data
  ;
};

export const getContentnews = async (userid: string, channel_Id:string) => {
  const token = getCookies(); // Assuming getCookies is a function that returns the token
  const apiUrl = `${baseURL}v1/channel/get-content`;

  const response = await axios.post(
    apiUrl,
    { user: userid,
      channel_Id
     }, // Payload
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

export const getBlog = async (userid: string, channel_Id:string) => {
  const token = getCookies(); // Assuming getCookies is a function that returns the token
  const apiUrl = `${baseURL}v1/blog/post`;

  const response = await axios.post(
    apiUrl,
    { user: userid,
      channel_Id
     }, // Payload
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};



export const getAppealById = async (id: string, channel_Id:string) => {
  const token = getCookies(); // Assuming getCookies is a function that returns the token
  const apiUrl = `${baseURL}v1/channel/appeal/${id}`;

  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${getCookies()}`,
    },
  });
  return response.data;
};


export const getRecentContent = async (category: string) => {
  const apiUrl = `${baseURL}v1/blog/recent/post?category=${category}`;
  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${getCookies()}`,
    },
  });

  return response.data;
};

export const getRelatedContent = async (category: string) => {
  const apiUrl = `${baseURL}v1/blog/related/post?category=${category}`;
  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${getCookies()}`,
    },
  });

  return response.data;
};


// export const getAllContent = async (filer: string, page: number) => {
//   const apiUrl = `${baseURL}v1/channel/content/types?page=${page}&filter=${filer}`;
//   const response = await axios.get(apiUrl, {
//     headers: {
//       Authorization: `Bearer ${getCookies()}`,
//     },
//   });
//   return response.data;
// };

export const getAllContentByTag = async (tag: string, page: number,) => {
  const apiUrl = `${baseURL}v1/channel/content/tags/${tag}?page=${page}`;
  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${getCookies()}`,
    },
  });

  return response.data;
};
export const getTags = async() => {
  const apiUrl = `${baseURL}v1/tag/`;
  const response = await axios.get(apiUrl);
  return response.data.data as Tage;
};

export const fetchPaginatedBlogContents = async (
  page: number = 1,
  limit: number = 30,
  category?: string
): Promise<ContentDetails[]> => {
  const response = await axios.get(`${baseURL}v1/blog/all/post`, {
    params: {
      page,
      limit,
      category
    },
    headers: {
      Authorization: `Bearer ${getCookies()}`, // You might want to call getCookies() here
    },
  });

  const contents = response.data.contents;
  return contents as ContentDetails[];
};

export const fetchPaginatedContents = async (
  page: number = 1,
  limit: number = 30,
  category?: string,
  subcategory?: string
): Promise<VideoData[]> => {
  const response = await axios.get(`${baseURL}v1/channel/all/content`, {
    params: {
      page,
      limit,
      category,
      subcategory
    },
    headers: {
      Authorization: `Bearer ${getCookies()}`, // Ensure you call getCookies() properly here
    },
  });

  const contents = response.data.contents;
  return contents as VideoData[];
};

export const filterAndSortContents = async (contents: VideoData[], userTags: string[] = [], selectedType: string | null = null) => {
  const recentContents = [...contents].sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
  const impressionContents = [...contents].sort((a, b) => b.impression - a.impression);

  const userSpecificContents = contents.filter(content => 
    content.selectedTags && content.selectedTags.some(tag => userTags.includes(tag))
  );

  const filteredByType = selectedType 
    ? contents.filter(content => content.type === selectedType) 
    : contents;

  return {
    recentContents: recentContents.slice(0, 30),
    impressionContents: impressionContents.slice(0, 30),
    userSpecificContents: userSpecificContents.slice(0, 30),
    filteredByType: filteredByType.slice(0, 30),
  };
};

export const filterAndSortBlogContents = async (contents: ContentDetails[], userTags: string[] = [], selectedType: string | null = null) => {
  const recentContents = [...contents].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const impressionContents = [...contents].sort((a, b) => b.impressionCount - a.impressionCount);

  const userSpecificContents = contents.filter(content => 
    content.keywords && content.keywords.some(tag => userTags.includes(tag))
  );

  const filteredByType = selectedType 
    ? contents.filter(content => content.category === selectedType) 
    : contents;

  return {
    recentContents: recentContents.slice(0, 30),
    impressionContents: impressionContents.slice(0, 30),
    userSpecificContents: userSpecificContents.slice(0, 30),
    filteredByType: filteredByType.slice(0, 30),
  };
};

export const filterAndSortContentsByImpressions = async (values: VideoData[], userTags: string[] = []) => {
  const contents = [...values].sort((a, b) => b.impression - a.impression);
  const recentContents = [...contents].sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
  const userSpecificContents = contents.filter(content => 
    content.selectedTags && content.selectedTags.some(tag => userTags.includes(tag))
  );
  const documents = contents.filter(content => content.type === 'Document');
  const audios = contents.filter(content => content.type === 'Audio');
  const videos = contents.filter(content => content.type === 'Video');
  return {
    recentContents: recentContents.slice(0, 30),
    impressionContents: contents.slice(0, 30),
    userSpecificContents: userSpecificContents.slice(0, 30),
    documents: documents.slice(0, 30),
    audios: audios.slice(0, 30),
    videos: videos.slice(0, 30)
  };
};


export const loadAndProcessContents = async (page: number, limit: number, userTags: string[], category:string, subcategory: string | null) => {
  const contents = await fetchPaginatedContents(page, limit,category, subcategory as string);
  const a = await filterAndSortContents(contents, userTags)
  return a as fetchFilter;
};

export const loadAndProcessBlogContents = async (page: number, limit: number, userTags: string[], category:string, subcategory: string | null) => {
  const contents = await fetchPaginatedBlogContents(page, limit,category);
  const a = await filterAndSortBlogContents(contents, userTags)
  return a as fetchBlogFilter;
};


export const loadAndProcessContentsTags = async (page: number, limit: number, userTags: string[], selectedType: string | null) => {
  const contents = await fetchPaginatedContents(page, limit);
  const a = await filterAndSortContents(contents, userTags, selectedType)
  return a as fetchFilter;
};


export const loadAndProcessContentsTypes = async (page: number, limit: number, userTags: string[], selectedType: string | null) => {
  const contents = await fetchPaginatedContents(page, limit);
  const a = await filterAndSortContentsType(contents, userTags, selectedType)
  return a as fetchFilter;
};

export const filterAndSortContentsType = async (value: VideoData[], userTags: string[] = [], type: string | null = null) => {
  const contents = value.filter(content => content.type === type);
  const recentContents = [...contents].sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
  const impressionContents = [...contents].sort((a, b) => b.impression - a.impression);
  const userSpecificContents = contents.filter(content => 
    content.selectedTags && content.selectedTags.some(tag => userTags.includes(tag))
  );
  return {
    recentContents: recentContents.slice(0, 30),
    impressionContents: impressionContents.slice(0, 30),
    userSpecificContents: userSpecificContents.slice(0, 30),
  };
};

const fetchFileFromURL = async (url: string): Promise<File> => {
  const response = await fetch(url);
  const blob = await response.blob();
  // Optionally use a dynamic file name based on the URL or response
  return new File([blob], 'fetched-file', { type: blob.type });
};

export const getFileURLs = async (inputs: Array<FileWithURL | string>): Promise<string[]> => {
  // Map each input to a promise that resolves to a base64 string
  const promises = inputs.map(async (input) => {
    let file: File;

    if (typeof input === 'string') {
      // If the input is a URL, fetch the file
      file = await fetchFileFromURL(input);
    } else {
      // If the input is a FileWithURL object, use the file directly
      file = input.file;
    }

    // Convert the file to a base64 string
    return convertToBase64(file);
  });

  // Wait for all promises to resolve and return the array of base64 strings
  return Promise.all(promises);
};

export const convertToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};


export const loadAndProcessChannelContent = async (page: number, limit: number, userTags: string[], userID: string) => {
  const contents = await fetchPaginatedContents(page, limit);
  const a = await filterAndSortContentsByChannel(contents, userTags, userID)
  return a as fetchFilter;
};
export const filterAndSortContentsByChannel =  async(values: VideoData[], userTags: string[] = [], userID:string) => {
  const channelContent = values.filter((e)=>e.userid ===userID)
  const contents = [...channelContent].sort((a, b) => b.impression - a.impression);
  const recentContents = [...contents].sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime());
  const userSpecificContents = contents.filter(content => 
    content.selectedTags && content.selectedTags.some(tag => userTags.includes(tag))
  );
  const documents = contents.filter(content => content.type === 'Document');
  const audios = contents.filter(content => content.type === 'Audio');
  const videos = contents.filter(content => content.type === 'Videos');
  const activities = contents.filter(content => content.type === 'Activities');
  return {
    recentContents: recentContents,
    impressionContents: contents,
    userSpecificContents: userSpecificContents,
    documents: documents,
    audios: audios,
    videos: videos,
    activities:activities
  };
};


export const subscribersformatNumber = (num?: number): string => {
  if (num === undefined || num === null) {
    return '0'; // Return '0 views' if num is undefined or null
  }

  if (num < 1000) {
    return `${num}`; // Display the number followed by "views"
  } else if (num < 1_000_000) {
    return `${Math.floor(num / 1_000)}k`; // Display in thousands
  } else {
    return `${(num / 1_000_000).toFixed(1)}m`; // Display in millions
  }
};

export const followersformatNumber = (num?: number): string => {
  if (num === undefined || num === null) {
    return '0 Followers'; // Return '0 views' if num is undefined or null
  }

  if (num < 1000) {
    return `${num} Followers`; // Display the number followed by "views"
  } else if (num < 1_000_000) {
    return `${Math.floor(num / 1_000)}k Followers`; // Display in thousands
  } else {
    return `${(num / 1_000_000).toFixed(1)}m Followers`; // Display in millions
  }
};

export const getChannelContentCount = async(userid?:string)=>{
  const token = await getCookies()
  const apiUrl = `${baseURL}v1/channel/content/count?userId=${userid}`;
  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}






export const getBlogPost = async (userId?: string, pageToken?: string, category?:string) => {
  const token = await getCookies();
  let apiUrl = `${baseURL}v1/blog/all/post?user_id=${userId}`;
  if (pageToken) {
    apiUrl += `&pageToken=${pageToken}`;
  }

  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};


export const getChannelContent = async (userId?: string, pageToken?: string) => {
  const token = await getCookies();
  let apiUrl = `${baseURL}v1/channel/content?userId=${userId}`;

  if (pageToken) {
    apiUrl += `&pageToken=${pageToken}`;
  }

  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};


export const getNificiation = async (userId?: string, pageToken?: string) => {
  const token = await getCookies();
  let apiUrl = `${baseURL}v1/emarket/notifications?userId=${userId}`;

  if (pageToken) {
    apiUrl += `&pageToken=${pageToken}`;
  }

  const response = await axios.get(apiUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};


export const formatNumber = (num:any) => {
  const n = new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 2,
  });

  return n.format(num);
}

export const formatNumbermarket = (num:any) => {
  const n = new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 3,
  });

  return n.format(num); 
}
export const getCategoryByID = async(id:string) =>{
 const apiUrl = `${baseURL}v1/category/${id}`
 const response = await axios.get(apiUrl)
 return response
}

export const getReportByID = async (reportId: string, channelId: string) => {
  try {
    const response = await axios.get(`${baseURL}v1/channel/get/report/${reportId}/${channelId}`, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching report by ID:", error);
    throw error;
  }
};


export const getEmarketByID = async (service_id: string,) => {
  try {
    const response = await axios.get(baseURL + `v1/emarket/${service_id}`, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching report by ID:", error);
    throw error;
  }
};

export const getBlogByID = async (service_id: string,) => {
  try {
    const response = await axios.get(baseURL + `v1/emarket/${service_id}`, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching report by ID:", error);
    throw error;
  }
};


export const getContentByID = async (service_id: string,) => {
  try {
    const response = await axios.get(baseURL + `v1/channel/show_content_id/${service_id}`, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching report by ID:", error);
    throw error;
  }
};


export const getBlogById = async (service_id: string,) => {
  try {
    const response = await axios.get(baseURL + `v1/channel/show_content_id/${service_id}`, {
      headers: {
        Authorization: `Bearer ${getCookies()}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching report by ID:", error);
    throw error;
  }
};








// const deleteSavedContent = async () => {
//   try {
//     const response = await axios.delete(`/delete-saved/${videoId}`);
//     console.log(response.data);
//   } catch (error) {
//     console.error('Error deleting saved content:', error);
//   }
// };

// // Delete a video from history
// const deleteHistoryContent = async () => {
//   try {
//     const response = await axios.delete(`/delete-history/${videoId}`);
//     console.log(response.data);
//   } catch (error) {
//     console.error('Error deleting history content:', error);
//   }
// };