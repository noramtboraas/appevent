import { useState, useEffect } from "react";
import { db } from "../config/firebase";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { Timestamp } from "firebase/firestore"; // Single import

interface Comment {
  userId: string;
  text: string;
  timestamp: Timestamp;
}

const useEventComments = (eventId: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState<boolean>(false);

  useEffect(() => {
    if (!eventId) return;

    const fetchComments = async () => {
      setLoading(true);
      try {
        const eventRef = doc(db, "events", eventId);
        const eventSnap = await getDoc(eventRef);

        if (!eventSnap.exists()) {
          setError("Event not found");
          setLoading(false);
          return;
        }

        const eventData = eventSnap.data();
        setComments(eventData?.comments || []);
      } catch (error) {
        setError("Failed to load comments");
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [eventId]);

  const deleteComment = async (commentText: string, userId: string) => {
    try {
      const updatedComments = comments.filter(
        (comment) => !(comment.text === commentText && comment.userId === userId)
      );
      const eventRef = doc(db, "events", eventId);
      await updateDoc(eventRef, { comments: updatedComments });
      setComments(updatedComments);
    } catch (error) {
      setError("Failed to delete comment");
    }
  };

  const addComment = async (userId: string, text: string) => {
    if (!eventId || !userId || !text) return;

    setAdding(true);
    try {
      const eventRef = doc(db, "events", eventId);

      const newComment: Comment = {
        
        userId,
        text,
        timestamp: Timestamp.now(), // Use Firestore Timestamp correctly
      };

      await updateDoc(eventRef, {
        comments: arrayUnion(newComment),
      });

      setComments((prev) => [...prev, newComment]); // Optimistically update state
    } catch (err) {
      console.error("Failed to add comment", err);
    } finally {
      setAdding(false);
    }
  };

  return { comments, loading, error, addComment, adding, deleteComment };
};

export default useEventComments;
