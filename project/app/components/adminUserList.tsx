"use-client";
import React from "react";
import { MdDelete, MdPerson } from "react-icons/md";
import { useLanguage } from "../context/LanguageContext";
import translations from "../context/translations";

interface BasicListProps<T> {
  items: T[];
  onClickFunction: (item: T) => void;
  renderItem: (item: T) => React.ReactNode;
  buttonText?: string;
}

/**
 *
 * BasicList component displays a list of items with a delete button.
 *
 * @component BasicList
 * @param param0 - The properties for the BasicList component.
 * @returns The rendered BasicList component.
 */
const BasicList = <T,>({
  items,
  onClickFunction,
  renderItem,
}: BasicListProps<T>) => {
  const { language } = useLanguage();
  return (
    <div className="w-full">
      {items.length > 0 ? (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex justify-between items-center bg-gray-100 p-2 rounded-md"
            >
              {/* Left side: Icon and item */}
              <div className="flex items-center">
                <MdPerson className="mr-2 text-gray-600 text-lg" />
                <span className="block text-gray-700">{renderItem(item)}</span>
              </div>

              {/* Right side: Button */}
              <button
                onClick={() => onClickFunction(item)}
                className="p-3 rounded-full bg-red-500 hover:bg-red-700 text-white ml-2"
                data-testid="delete-user"
              >
                <MdDelete className="text-xl" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">{translations[language].noAdmins}</p>
      )}
    </div>
  );
};

export default BasicList;
