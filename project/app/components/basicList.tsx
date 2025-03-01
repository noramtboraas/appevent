import React from "react";
import { CustomUser } from "../types/customUser";

/**
 * BasicList Component
 * 
 * Renders a list of items with a button for each item.
 * 
 * Props:
 * - items: Array of items to display.
 * - onClickFunction: Function called with item when button is clicked.
 * - renderItem: Function to render each item.
 * - buttonText: Optional button text.
 */

interface BasicListProps<T> {
  items: T[];
  onClickFunction: (item: T) => void;
  renderItem: (item: T) => React.ReactNode;
  buttonText?: string;
}

const BasicList = <T,>({ items, onClickFunction, renderItem, buttonText }: BasicListProps<T>) =>  {
  return (
    <div className="w-full">
      <h2 className="text-xl font-semibold mb-2">Current admins</h2>
      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex 
              justify-between items-center bg-gray-100 p-2 rounded-md"
            >
               <span>{renderItem(item)}</span>
              <button
                onClick={() => onClickFunction(item)}
                className="bg-red-500 text-white px-3 py-1 rounded-md"
              >
                {buttonText}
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

export default BasicList;
