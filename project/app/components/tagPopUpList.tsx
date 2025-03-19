import * as React from "react";
import { useState } from "react";
import { X, Check } from "lucide-react";
import translations from "../context/translations";
import { useLanguage } from "../context/LanguageContext";

const TagPopUpList: React.FC<{
  tags: string[];
  selectedTags: string[];
  toggleTag: (tag: string) => void;
  onClose: () => void;
}> = ({ tags, selectedTags, toggleTag, onClose }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const {language} = useLanguage();

  // Filter tags based on search query
  const filteredTags = tags.filter((tag) =>
    tag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-1/2 max-w-lg p-4 bg-white shadow-md rounded-lg relative">
      {/* Close button */}
      <button
        className="absolute top-5 left-4 text-gray-500 hover:text-gray-700"
        onClick={onClose}
      >
        <X size={24} />
      </button>

      <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">
        {translations[language].selecttags}
      </h2>

      {/* Searchbar */}
      <input
        type="text"
        placeholder={translations[language].searchtag}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full p-2 border rounded-lg text-gray-700 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* List of tags */}
      <div className="max-h-80 overflow-y-auto pr-4">
        <ul className="flex flex-wrap gap-2">
          {filteredTags.length > 0 ? (
            filteredTags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <li
                  key={tag}
                  className={`px-4 py-2 rounded-full cursor-pointer border text-lg font-medium transition-colors ${
                    isSelected
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  onClick={() => toggleTag(tag)}
                >
                   {translations[language].interestsList.find((i) => i.id === tag)?.label || "Not found"} {isSelected && <Check className="inline ml-1" size={16} />}
                </li>
              );
            })
          ) : (
            <p className="text-gray-600 text-lg text-center">{translations[language].notags}</p>
          )}
        </ul>
      </div>
    </div>
  );
};

export default TagPopUpList;