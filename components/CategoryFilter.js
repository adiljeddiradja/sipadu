'use client';

import './CategoryFilter.css';

const categories = [
    { id: 'all', name: 'Semua Kategori', icon: '📚', slug: null },
    { id: 1, name: 'Panduan Umum', icon: '📖', slug: 'panduan-umum' },
    { id: 2, name: 'SOP', icon: '📋', slug: 'sop' },
    { id: 3, name: 'Tata Naskah', icon: '📝', slug: 'tata-naskah' },
    { id: 4, name: 'Peraturan dan Undang-Undang', icon: '⚖️', slug: 'peraturan-undang-undang' }
];

export default function CategoryFilter({ selectedCategory, onCategoryChange, counts }) {
    return (
        <div className="category-filter">
            {categories.map((category) => (
                <button
                    key={category.id}
                    onClick={() => onCategoryChange(category.id === 'all' ? null : category.id)}
                    className={`category-btn ${selectedCategory === (category.id === 'all' ? null : category.id) ? 'active' : ''}`}
                >
                    <span className="category-icon">{category.icon}</span>
                    <span className="category-name">{category.name}</span>
                    {counts && counts[category.id] !== undefined && (
                        <span className="category-count">{counts[category.id]}</span>
                    )}
                </button>
            ))}
        </div>
    );
}
