import { useState, useEffect } from 'react';
import {useSearchParams} from "react-router";

interface sortOption {
    value: string;
    label: string;
}

interface TableToolbarProps {
    sortOptions: sortOption[];
    defaultSort: string;
    searchPlaceholder?: string;
}

export function TableToolbar({sortOptions, defaultSort, searchPlaceholder = "Search..."}: TableToolbarProps) {
    const [searchParams, setSearchParams] = useSearchParams();
    const currentSort = searchParams.get("sort") || defaultSort;
    const currentQuery = searchParams.get("q") || "";
    const [selectedSort, setSelectedSort] = useState(currentSort);
    const [searchInput, setSearchInput] = useState(currentQuery);

    useEffect(() => {
        setSelectedSort(currentSort);
    }, [currentSort]);

    useEffect(() => {
        setSearchInput(currentQuery);
    }, [currentQuery]);

    const handleSortApply = () => {
        setSearchParams((prevParams) => {
            const next = new URLSearchParams(prevParams);
            next.set("sort", selectedSort);
            return next;
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchParams((prevParams) => {
            const next = new URLSearchParams(prevParams);
            if (searchInput.trim()) {
                next.set("q", searchInput.trim());
            } else {
                next.delete("q");
            }
            return next;
        });
    };

    return (
        <div className="toolbar">
            <div className="toolbar-group">
                <label htmlFor="sort-select">Sort by:</label>
                <select
                    id="sort-select"
                    value={selectedSort}
                    onChange={(e) => setSelectedSort(e.target.value)}>
                        {sortOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                </select>
                <button type="button" onClick={handleSortApply}>Sort</button>
            </div>
            <form className="toolbar-group" onSubmit={handleSearchSubmit}>
                <label htmlFor="search-input">Search:</label>
                <input
                    id="search-input"
                    type="text"
                    placeholder={searchPlaceholder}
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                />
                <button type="submit">Search</button>
            </form>
        </div>
    );
}
