import * as React from "react";
import { MdPerson, MdAdd } from "react-icons/md";
import { CustomUser } from "../types/customUser";
import { X } from "lucide-react";

type PopupListProps = {
  users: CustomUser[];
  onClose: () => void;
  buttonText?: string;
  onClickUser: (user: CustomUser) => void;
};

/**
 * PopupUserList component displays a list of users in a popup modal.
 *
 * @component
 * @param {PopupListProps} props - The properties for the PopupUserList component.
 * @param {CustomUser[]} props.users - An array of user objects to be displayed.
 * @param {() => void} props.onClose - Function to be called when the close button is clicked.
 * @param {string} [props.buttonText] - Optional text to be displayed on the button for each user.
 * @param {(user: CustomUser) => void} props.onClickUser - Function to be called when a user is clicked.
 *
 * @returns {JSX.Element} The rendered PopupUserList component.
 */
const PopupUserList: React.FC<PopupListProps> = ({
  users,
  onClose,
  onClickUser,
}) => {
  return (
    <div className="w-1/2 mx-auto p-4 bg-white shadow-md rounded-lg relative">
      <button
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
        onClick={onClose}
        data-testid="close-popup"
      >
        <X size={24} />
      </button>
      <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">
        User List
      </h2>
      <ul className="max-h-96 overflow-y-auto space-y-6 p-2">
        {users.map((user, index) => (
          <li
            key={index}
            className="p-4 border rounded-lg shadow-sm bg-gray-50"
          >
            <p className="text-gray-800 text-xl flex items-center relative">
              <MdPerson className="mr-2 text-gray-600 text-lg" />
              {user.name || "Unknown User"}

              {/* Button aligned to the right */}
              <button
                onClick={() => onClickUser(user)}
                className="w-12 h-12 p-3 rounded-full bg-blue-500 hover:bg-blue-700 text-white ml-auto flex items-center justify-center"
                data-testid="add-user"
              >
                <MdAdd className="text-xl" />
              </button>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PopupUserList;
