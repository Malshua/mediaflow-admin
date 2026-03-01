"use client";

import React, { useState, useCallback } from "react";
import { FiEdit3, FiX, FiPlus, FiTrash2 } from "react-icons/fi";

/* ─────────────────────────────────────────────────
   Shared sub-components for editable media plan sections
   ───────────────────────────────────────────────── */

/** Wraps a section card and adds a pencil-toggle for edit mode */
export function EditableSectionCard({
  title,
  icon,
  isEditing,
  onToggleEdit,
  children,
  editChildren,
}: {
  title: string;
  icon: React.ReactNode;
  isEditing: boolean;
  onToggleEdit: () => void;
  children: React.ReactNode;
  editChildren: React.ReactNode;
}) {
  return (
    <div className="bg-background/50 border rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold flex items-center gap-2">
          {icon} {title}
        </h3>
        <button
          type="button"
          onClick={onToggleEdit}
          className={`p-1.5 rounded-lg transition text-sm ${
            isEditing
              ? "bg-red-100 text-red-600 hover:bg-red-200"
              : "bg-muted text-muted-foreground hover:bg-accent"
          }`}
          title={isEditing ? "Cancel editing" : "Edit this section"}
        >
          {isEditing ? <FiX size={16} /> : <FiEdit3 size={16} />}
        </button>
      </div>
      {isEditing ? editChildren : children}
    </div>
  );
}

/* ─── Form inputs ─── */

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-primary">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-primary">{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
      />
    </div>
  );
}

export function NumberInput({
  label,
  value,
  onChange,
  min,
  max,
  suffix,
}: {
  label: string;
  value: number | string;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-primary">
        {label} {suffix && <span className="text-muted-foreground">({suffix})</span>}
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        className="w-full px-3 py-2 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
    </div>
  );
}

/* ─── Editable string list (pain points, tactics, etc.) ─── */

export function EditableStringList({
  label,
  items,
  onChange,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const addItem = () => onChange([...items, ""]);
  const removeItem = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const updateItem = (idx: number, val: string) =>
    onChange(items.map((item, i) => (i === idx ? val : item)));

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-primary">{label}</label>
      {items.map((item, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input
            type="text"
            value={item}
            onChange={(e) => updateItem(i, e.target.value)}
            className="flex-1 px-3 py-1.5 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button
            type="button"
            onClick={() => removeItem(i)}
            className="p-1 text-red-500 hover:bg-red-50 rounded"
          >
            <FiTrash2 size={14} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addItem}
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1"
      >
        <FiPlus size={12} /> Add item
      </button>
    </div>
  );
}

/* ─── Generic array-of-objects editor ─── */

export function ArrayItemCard({
  index,
  onRemove,
  children,
}: {
  index: number;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative border rounded-lg p-4 space-y-3 bg-background/30">
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-2 right-2 p-1 text-red-500 hover:bg-red-50 rounded"
        title="Remove"
      >
        <FiTrash2 size={14} />
      </button>
      {children}
    </div>
  );
}

export function AddItemButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-primary border border-dashed border-primary/40 rounded-lg hover:bg-primary/5 transition"
    >
      <FiPlus size={14} /> {label}
    </button>
  );
}

/* ─── Hook for managing per-section edit state ─── */

export function useEditState<T>(initialData: T) {
  const [draft, setDraft] = useState<T>(initialData);
  const [isEditing, setIsEditing] = useState(false);

  const startEdit = useCallback(() => {
    setDraft(initialData);
    setIsEditing(true);
  }, [initialData]);

  const cancelEdit = useCallback(() => {
    setDraft(initialData);
    setIsEditing(false);
  }, [initialData]);

  const toggleEdit = useCallback(() => {
    if (isEditing) {
      cancelEdit();
    } else {
      startEdit();
    }
  }, [isEditing, cancelEdit, startEdit]);

  return { draft, setDraft, isEditing, toggleEdit, cancelEdit };
}
