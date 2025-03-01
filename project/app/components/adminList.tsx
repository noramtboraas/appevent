import React from "react";

interface AdminListProps {
  admins: string[];
  removeAdmin: (name: string) => void;
}

const AdminList: React.FC<AdminListProps> = ({ admins, removeAdmin }) => {
  return (
    <div className="w-full">
      <h2 className="text-xl font-semibold mb-2">Current admins</h2>
      {admins.length > 0 ? (
        <ul className="space-y-2">
          {admins.map((admin) => (
            <li
              key={admin}
              className="flex justify-between items-center bg-gray-100 p-2 rounded-md"
            >
              {admin}
              <button
                onClick={() => removeAdmin(admin)}
                className="bg-red-500 text-white px-3 py-1 rounded-md"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">No admins yet.</p>
      )}
    </div>
  );
};

export default AdminList;
