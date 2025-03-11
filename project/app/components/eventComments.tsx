import { useState } from "react";
import useEventComments from "../hooks/useEventComments";
import { Timestamp } from "firebase/firestore"; // Ensure correct import
import { MdDelete } from "react-icons/md";
import { MdVerifiedUser } from "react-icons/md";
import { MdBorderColor } from "react-icons/md";
import useAuth from "../hooks/useAuth";



interface EventCommentsProps {
  eventId: string;
  eventOwnerId: string;
}

const EventComments: React.FC<EventCommentsProps> = ({ eventId, eventOwnerId }) => {
  const { comments, loading, error, addComment, adding, deleteComment } = useEventComments(eventId);
  const [newComment, setNewComment] = useState("");
  const { user } = useAuth();
  const { users } = useAuth();



  // Handle adding a comment
  const handleSubmit = async () => {
    if (newComment.trim() && user) {
      await addComment(user.uid, newComment);
      setNewComment(""); // Clear input after submission
    }
  };

  const getUserNameById = (uid: string) => {
    const user = users.find((user) => user.uid === uid);
    return user ? user.name : "Unknown";
  };

  const getAdminById = (uid: string) => {
    const user = users.find((user) => user.uid === uid);
    return user ? user.isAdmin : false;
  };

  // Handle deleting a comment
  const handleDeleteComment = async (commentText: string) => {
    if (user) {
      await deleteComment(commentText, user.uid);
    }
  };

  // Format the timestamp for displaying
  const formatTime = (timestamp: Timestamp) => {
    const date = timestamp.toDate();
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
  };

  // Handle Enter key press for submitting comment
  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Prevent default behavior of Enter key (e.g., new line)
      handleSubmit(); // Submit comment when Enter is pressed
    }
  };

  // UI: Loading state or errors
  if (loading) return <p>Loading comments...</p>;
  if (error) return <p>{error}</p>;

  return (
<div className="p-4 bg-white  border-t border-gray-200">
<h3 className="text-lg font-semibold mb-4">Comments</h3>

      {/* Display comments */}
      {comments.length === 0 ? (
        <p>No comments yet.</p>
      ) : (
        <ul className="space-y-2">
          {comments.map((comment, index) => (
  <li
    key={index}
    className={`p-4 rounded-md border border-t-gray-200 border-b-gray-200 border-r-gray-200 flex items-start justify-between space-y-2 ${
      
        (console.log(`comment.userId: ${String(comment.userId) === String(user?.uid)}, user.uid: ${String(comment.userId) === String(user?.uid)}`), String(comment.userId) === String(user?.uid)) ? "border-l-4 border-blue-500" : 
        (console.log(`comment.userId: ${comment.userId}, user.uid: ${user?.uid}`), String(comment.userId) === String(user?.uid)) ? "border-l-4 border-black-500" : ""

    }`}
  >
    <div className="flex flex-col space-y-1 w-full">
      {/* Name and status at the top left */}
      <div className="flex justify-between items-center">
        <p className="font-semibold">

            {/*logic for determining badges and names:*/}
            {getUserNameById(comment.userId) || "Anonymous"} 
            {comment.userId === eventOwnerId && (
                <span className="ml-2 inline-block px-2 py-1 text-xs font-medium text-gray-700 bg-gray-200 rounded-md">
                <MdBorderColor />
                </span>
                

            )}
            {getAdminById(comment.userId) && (
                <span className="ml-2 inline-block px-2 py-1 text-xs font-medium text-gray-700 bg-gray-300 rounded-md">
                    <MdVerifiedUser/>
                </span>
            )}
        </p>
      </div>

      {/* Comment text */}
      <p className="text-sm text-gray-700">{comment.text}</p>

      {/* Comment timestamp */}
      <p className="text-xs text-gray-500">{formatTime(comment.timestamp)}</p>
    </div>

    {/* Delete button */}
    {comment.userId === user?.uid && (
     
      <button
      onClick={() => handleDeleteComment(comment.text)}
      className="p-2 rounded-full bg-red-500 hover:bg-red-700 text-white ml-2"
      data-testid="delete-event"
    >
      <MdDelete className="text-s" />
    </button>
    )}
  </li>
))}

        </ul>
      )}

      {/* Input field for adding new comments */}
      {user ? (
        <div className="mt-4">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={handleKeyDown} // Listen for Enter key press
            placeholder="Add a comment..."
            className="w-full p-2 border rounded-md"
            rows={3} // Optional: gives the textarea a bit more height

          />
          <button
            onClick={handleSubmit}
            disabled={adding}
            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
          >
            {adding ? "Adding..." : "Submit"}
          </button>
        </div>
      ) : (
        <p className="text-gray-500 mt-2">Log in to add a comment.</p>
      )}
    </div>
    
  );
};

export default EventComments;
