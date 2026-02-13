export default function CategoryTabs({
  categories,
  selectedCategory,
  onSelect,
}) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      <button
        onClick={() => onSelect(null)}
        className={`px-4 py-2 rounded-full text-sm ${
          selectedCategory === null
            ? "bg-black text-white"
            : "bg-gray-200"
        }`}
      >
        All
      </button>

      {categories.map(cat => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${
            selectedCategory === cat.id
              ? "bg-black text-white"
              : "bg-gray-200"
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
