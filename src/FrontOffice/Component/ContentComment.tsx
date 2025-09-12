import React, { useEffect, useState } from "react";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { channel, userModel, VideoData } from "../../Types/userInterface";
import moment from "moment";

import { useAuth } from "../Services/AuthContext";
import axios from "axios";
import { baseURL } from "../../firebase";
import { getCookies } from "../Services/getUser";
import UserAvatar from "./UserAvater";
import CommentAvatar from "./CommentAvater";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import Spinner from "../Spinner";

interface Props {
  channel: channel;
  content: VideoData;
  content_id: string;
}

const CommentSection = ({ channel, content, content_id }: Props) => {
  const [comments, setComments] = useState<any[]>([]);
  const [comment, setComment] = useState<string>("");
  const [reply, setReply] = useState<string>("");
  const [showEmojiPicker, setShowEmojiPicker] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [replyingToComment, setReplyingToComment] = useState<string | null>(
    null
  );
  const [editingReply, setEditingReply] = useState<{
    commentId: string;
    replyId: string;
    newReply: string;
  } | null>(null);
  const [showReplies, setShowReplies] = useState<Set<string>>(new Set());
  const [replySet, setReplyset] = useState<[]>([]);
  const [isLoadingReply, setLoadingReply] = useState(false);
  const { user } = useAuth();

  // const fetchComments = async () => {
  //   setLoading(true);
  //   try {
  //     const response = await axios.get(
  //       `${baseURL}v1/channel/content/${content_id}/comments`,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${getCookies()}`,
  //         },
  //       }
  //     );

  //     const commentsWithReplies = await Promise.all(
  //       response.data.map(async (comment: any) => {

  //         const repliesResponse = await axios.get(
  //           `${baseURL}v1/channel/content/${content_id}/comments/${comment.id}/replies`,
  //           {
  //             headers: {
  //               Authorization: `Bearer ${getCookies()}`,
  //             },
  //           }
  //         );
  //         return {
  //           ...comment,
  //           replies: repliesResponse.data,
  //         };
  //       })
  //     );

  //     setComments(commentsWithReplies);
  //   } catch (error) {
  //     console.error("Error fetching comments:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const fetchComments = async () => {
  //   setLoading(true);
  //   try {
  //     const response = await axios.get(
  //       `${baseURL}v1/channel/content/${content_id}/comments`,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${getCookies()}`,
  //         },
  //       }
  //     );
  //     setComments(response.data);
  //   } catch (error) {
  //     console.error("Error fetching comments:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const fetchComments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${baseURL}v1/channel/content/${content_id}/comments`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      setComments(response.data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleAddComment = async () => {
    if (comment.trim()) {
      setLoading(true);
      try {
        await axios.post(
          `${baseURL}v1/channel/content/${content.id}/comments`,
          {
            userId: user?.id,
            comment,
          },
          {
            headers: {
              Authorization: `Bearer ${getCookies()}`,
            },
          }
        );
        fetchComments();
        setComment("");
      } catch (error) {
        console.error("Error adding comment:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditComment = async (commentId: string) => {
    setLoading(true);
    try {
      await axios.put(
        `${baseURL}v1/channel/content/${content.id}/comments/${commentId}`,
        {
          comment: comment,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      fetchComments();
      setEditingComment(null);
    } catch (error) {
      console.error("Error editing comment:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddReply = async (commentId: string, reply: string) => {
    setLoading(true);
    try {
      await axios.post(
        `${baseURL}v1/channel/content/${content.id}/comments/${commentId}/replies`,
        {
          userId: user?.id,
          reply,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      fetchComments();
      setReply("");
      setEditingComment(null);
      setReplyingToComment(null);
    } catch (error) {
      console.error("Error adding reply:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditReply = async (
    commentId: string,
    replyId: string,
    newReply: string
  ) => {
    setLoading(true);
    try {
      await axios.put(
        `${baseURL}v1/channel/content/${content.id}/comments/${commentId}/replies/${replyId}`,
        {
          reply: newReply,
        },
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      fetchReplies(commentId);
      setEditingReply(null);
    } catch (error) {
      console.error("Error editing reply:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    setLoading(true);
    try {
      await axios.delete(
        `${baseURL}v1/channel/content/${content.id}/comments/${commentId}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      fetchComments();
    } catch (error) {
      console.error("Error deleting comment:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReply = async (commentId: string, replyId: string) => {
    setLoading(true);
    try {
      await axios.delete(
        `${baseURL}v1/channel/content/${content.id}/comments/${commentId}/replies/${replyId}`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );
      fetchReplies(commentId);
    } catch (error) {
      console.error("Error deleting reply:", error);
    } finally {
      setLoading(false);
    }
  };

  const startEditingReply = (
    commentId: string,
    replyId: string,
    currentReply: string
  ) => {
    setEditingReply({ commentId, replyId, newReply: currentReply });
  };

  const handleEdit = (commentId: string) => {
    if (editingComment) {
      setEditingComment(null);
      return;
    }
    setEditingComment(commentId);
    setReplyingToComment(null);
    setEditingReply(null);
  };

  const handleReply = (commentId: string) => {
    if (replyingToComment) {
      setReplyingToComment(null);
      return;
    }
    setReplyingToComment(commentId);
    setEditingComment(null);
  };

  const toggleReplies = async (commentId: string) => {
    setReplyingToComment(null);
    setEditingComment(null);
    setEditingReply(null);
    setShowReplies((prev: Set<string>) => {
      const newSet: Set<string> = new Set();
      if (!prev.has(commentId)) {
        newSet.add(commentId);
        fetchReplies(commentId); // Fetch replies when toggled on
      }
      return newSet;
    });
  };

  const fetchReplies = async (commentId: string) => {
   
    try {
      setLoadingReply(true);
      const response = await axios.get(
        `${baseURL}v1/channel/content/${content_id}/comments/${commentId}/replies`,
        {
          headers: {
            Authorization: `Bearer ${getCookies()}`,
          },
        }
      );

      setReplyset(response.data);
    } catch (error) {
      console.error("Error fetching replies:", error);
    } finally {
      setLoadingReply(false);
    }
  };

  return (
    <div className="md:p-4 p-1">
      {content && (
        <>
          <div className="mb-4 p-4 bg-slate-200 rounded-lg gap-2">
            <div className="flex text-primary-light items-center gap-4 font-extrabold pb-2">
              <p>{content.created ? moment(content.created).fromNow() : ""}</p>
              <p>{content?.view ? content?.view : 0} View</p>
            </div>
            <p>{content.description}</p>
          </div>
          <div className="mb-4 flex items-center">
            <div className="mr-2 md:mr-4">
              <UserAvatar userdata={user as userModel} />
            </div>
            <textarea
              className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="Add a Comment"
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                !e.shiftKey &&
                (e.preventDefault(), handleAddComment())
              }
              rows={2}
            />
            <button
              className="ml-1 md:ml-2 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              😀
            </button>
            {showEmojiPicker && (
              <div className="absolute mt-12">
                <Picker
                  data={data}
                  onEmojiSelect={(emoji: { native: string }) =>
                    setComment(comment + emoji.native)
                  }
                />
              </div>
            )}
          </div>
          <div>
            {comments.length <= 0 ? (
              <div className="h-[30vh] flex justify-center items-center">
                No comments
              </div>
            ) : (
              <div className="max-h-[70vh] overflow-hidden overflow-y-auto">
                {comments.map((comment) => (
                  <div key={comment.id} className="mb-4 flex items-start">
                    <div className="mr-4">
                      <CommentAvatar
                        name={comment.name}
                        image={comment.image}
                      />
                    </div>
                    <div className="flex-1 w-full ">
                      <div className="text-sm text-gray-700">
                        <strong>{comment.name}</strong>{" "}
                        <span>{moment(comment.created).fromNow()}</span>
                      </div>
                      <p className="text-black">{comment.comment}</p>
                      {editingComment === comment.id && (
                        <textarea
                          className="w-full border p-2 rounded-lg"
                          onChange={(e) => setComment(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === "Enter" &&
                            !e.shiftKey &&
                            (e.preventDefault(), handleEditComment(comment.id))
                          }
                          rows={2}
                        />
                      )}

                      <div className="gap-4 w-full flex text-[0.8rem]">
                        <button onClick={() => handleEdit(comment.id)}>
                          Edit
                        </button>
                        <button onClick={() => handleReply(comment.id)}>
                          Reply
                        </button>
                        <button onClick={() => handleDeleteComment(comment.id)}>
                          Delete
                        </button>
                      </div>

                      <button
                        className="text-[0.8rem] underline px-3 py-1 rounded-lg text-black flex items-center"
                        onClick={() => toggleReplies(comment.id)}
                      >
                        {showReplies.has(comment.id) ? (
                          <>
                            Repliers <FaChevronUp className="ml-1" />
                          </>
                        ) : (
                          <>
                            Repliers <FaChevronDown className="ml-1" />
                          </>
                        )}
                      </button>

                      {replyingToComment === comment.id && (
                        <div className="mb-4 flex items-center">
                          <div className="mr-2 md:mr-4">
                            <UserAvatar userdata={user as userModel} />
                          </div>
                          <textarea
                            className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                            placeholder="Add a Reply"
                            onChange={(e) => setReply(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" &&
                              !e.shiftKey &&
                              (e.preventDefault(),
                              handleAddReply(comment.id, reply))
                            }
                            rows={2}
                          />
                        </div>
                      )}
                      {showReplies.has(comment.id) && (
                        <div className="ml-6">
                          {isLoadingReply ? (
                            <div className="flex justify-center items-center">
                              <Spinner />{" "}
                              {/* Replace with your spinner component */}
                            </div>
                          ) : (
                            
                            replySet.map((reply: any) => (
                              <div key={reply.replyId} className="mt-2">
                                <div className="text-sm text-gray-700">
                                  <strong>{reply.name}</strong>{" "}
                                  <span>{moment(reply.created).fromNow()}</span>
                                </div>
                                {editingReply &&
                                editingReply.commentId === comment.id &&
                                editingReply.replyId === reply.replyId ? (
                                  <textarea
                                    className="w-full border p-2 rounded-lg"
                                    onChange={(e) =>
                                      setEditingReply({
                                        ...editingReply,
                                        newReply: e.target.value,
                                      })
                                    }
                                    onKeyDown={(e) =>
                                      e.key === "Enter" &&
                                      !e.shiftKey &&
                                      (e.preventDefault(),
                                      handleEditReply(
                                        comment.id,
                                        reply.replyId,
                                        editingReply.newReply
                                      ))
                                    }
                                    rows={2}
                                  />
                                ) : (
                                  <p className="text-black">{reply.reply}</p>
                                )}
                                <div className="gap-4 w-full flex">
                                  <button
                                    className="text-[0.8rem]"
                                    onClick={() =>
                                      startEditingReply(
                                        comment.id,
                                        reply.replyId,
                                        reply.reply
                                      )
                                    }
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="text-[0.8rem]"
                                    onClick={() =>
                                      handleDeleteReply(
                                        comment.id,
                                        reply.replyId
                                      )
                                    }
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CommentSection;
