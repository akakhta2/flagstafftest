import {
  forwardRef,
  useState,
  useRef,
  useEffect,
} from "react";

import clsx from "clsx";

import SelectedItemCloseIcon from "../../assets/images/svgs/selected-item-close.svg";
import CloseIcon from "../../assets/images/svgs/close.svg";
import Chevron from "../../assets/images/svgs/chevron.svg";
import { SelectItem } from "../../shared";

type SelectValue = string | number | (string | number)[];

interface FloatingLabelSelectProps {
  label: string;
  name: string;
  className?: string;
  error?: string;
  options: SelectItem[];
  value?: SelectValue;
  onChange?: (value: string | number | (string | number)[]) => void;
  searchable?: boolean;
  labelBackground?: string;
  multiple?: boolean;
}

export const FloatingLabelSelect = forwardRef<
  HTMLDivElement,
  FloatingLabelSelectProps
>(
  (
    {
      label,
      name,
      className = "",
      error,
      options,
      value,
      onChange,
      searchable = false,
      labelBackground = '#f4f4f4',
      multiple = false,
    },
    ref
  ) => {
    const [open, setOpen] = useState(false);

    const getInitialSelected = (
      multiple: boolean,
      options: { label: string; value: string | number; }[],
      value?: string | number | (string | number)[]
    ): { label: string; value: string | number; }[] => {
      if (multiple) {
        return options.filter((opt) =>
          (value as (string | number)[])?.includes(opt.value)
        );
      }

      const found = options.find((opt) => opt.value === value);
      return found ? [found] : [];
    };

    const [selected, setSelected] = useState<
      { label: string; value: string | number; }[]
    >(() => getInitialSelected(multiple, options, value));

    const [search, setSearch] = useState("");
    const wrapperRef = useRef<HTMLDivElement | null>(null);

    const filteredOptions = searchable
      ? options.filter((opt) =>
        opt.label.toLowerCase().includes(search.toLowerCase())
      )
      : options;

    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (
          wrapperRef.current &&
          !wrapperRef.current.contains(e.target as Node)
        ) {
          setOpen(false);
          setSearch("");
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
      const updated = getInitialSelected(multiple, options, value);
      setSelected(updated);
    }, [value, options, multiple]);

    // ---- clear for multiple select ----
    const handleClearMultiple = (val?: string | number) => {
      const updated = selected?.filter((s) => s.value !== val) || [];
      setSelected(updated);
      onChange?.(updated.map((s) => s.value));
    };

    const handleSelect = (opt: { label: string; value: string | number; }) => {
      if (multiple) {
        const exists = selected?.some((s) => s.value === opt.value);
        const updated = exists
          ? selected?.filter((s) => s.value !== opt.value) || []
          : [...(selected || []), opt];

        setSelected(updated);
        onChange?.(updated.map((s) => s.value));
      } else {
        setSelected([opt]);
        onChange?.(opt.value);
        setOpen(false);
      }
      setSearch("");
    };

    const handleClearAll = (e: React.MouseEvent) => {
      e.stopPropagation();
      setSelected([]);
      if (multiple) {
        onChange?.([]);
      } else {
        onChange?.("");
      }
    };

    const hasValue = selected && selected.length > 0;

    return (
      <div className="relative w-full" ref={wrapperRef}>
        {/* hidden input(s) for form submission */}
        {multiple
          ? selected?.map((s, i) => (
            <input
              key={String(s.value)}
              type="hidden"
              name={name}
              value={s.value}
            />
          ))
          : <input type="hidden" name={name} value={selected?.[0]?.value ?? ""} />
        }

        {/* input wrapper */}
        <div
          ref={ref as any}
          role="button"
          tabIndex={0}
          className={clsx(
            "relative w-full text-left transition-all bg-transparent border border-[#545BD13B] hover:border hover:border-[#3C4194] focus:border-2 focus:border-[#3C4194]",
            "rounded-md min-h-[56px] flex items-center cursor-pointer flex-wrap gap-1 px-3 pt-4 pb-2 pr-10",
            className
          )}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen((prev) => !prev);
            }
          }}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          {hasValue && (
            <>
              {multiple ? (
                selected.map((s) => (
                  <span
                    key={s.value}
                    className="bg-[#545BD11A] text-[#000000DE] rounded-full px-3 py-[3px] flex items-center gap-1 text-xs"
                  >
                    {s.label}
                    <button
                      type="button"
                      className="focus:outline-none"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClearMultiple(s.value);
                      }}
                    >
                      <img src={SelectedItemCloseIcon} alt={`remove ${s.label}`} />
                    </button>
                  </span>
                ))
              ) : (
                <span>{selected[0].label}</span>
              )}
            </>
          )}
          {/* floating label */}
          <span
            style={{ backgroundColor: labelBackground }}
            className={clsx(
              "absolute left-2 text-sm transition-all pointer-events-none px-1",
              hasValue || open
                ? "-top-[7px] text-xs text-[#00000099]"
                : "top-4 text-base text-gray-400"
            )}
          >
            {label}
          </span>

          {/* right side icon */}
          <span className="absolute inset-y-0 right-7 flex items-center">
            {hasValue && (
              <button type="button" onClick={handleClearAll}
                className="text-gray-500 hover:text-gray-700 focus:outline-none">
                <img
                  src={CloseIcon}
                  alt="close-icon"

                />
              </button>
            )}
          </span>
          <span className="absolute inset-y-0 right-3 flex items-center">
            <img
              src={Chevron}
              alt="chevron"
              className={clsx(
                "transition-transform duration-200",
                open ? "rotate-180" : "rotate-0"
              )}
            />
          </span>
        </div>

        {/* dropdown */}
        {open && (
          <div className="absolute z-10 w-full bg-white border border-[#545BD13B] rounded-md shadow-xl mt-1">
            {searchable && (
              <div className="p-2 border-b border-gray-200">
                <input
                  type="text"
                  aria-label="Search options"
                  placeholder="Search..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-[#3C4194]"
                />
              </div>
            )}

            <ul className="max-h-48 overflow-y-auto" role="listbox">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((opt) => {
                  const isSelected = selected?.some((s) => s.value === opt.value);
                  return (
                    <li
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <button
                        type="button"
                        className={clsx(
                          "w-full text-left px-3 py-2 hover:bg-gray-100 cursor-pointer",
                          isSelected && "bg-gray-100 font-medium"
                        )}
                        onClick={() => handleSelect(opt)}
                      >
                        {opt.label}
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="px-3 py-2 text-gray-400 text-sm">
                  No results found
                </li>
              )}
            </ul>
          </div>
        )}

        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    );
  }
);
