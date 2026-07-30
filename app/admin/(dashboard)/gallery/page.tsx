"use client";

import React, { useState, useEffect } from "react";
import {
  Film,
  Image as ImageIcon,
  Plus,
  Trash2,
  Edit,
  AlertCircle,
  CheckCircle,
  Loader2,
  Play,
  X,
  Utensils,
} from "lucide-react";
import { getGalleryItems, saveGalleryItem, deleteGalleryItem } from "@/lib/actions/admin";

interface IGalleryMedia {
  _id: string;
  title: string;
  type: "video" | "image";
  url: string;
  thumbnail?: string;
  category: "reels" | "dishes" | "kitchen" | "ambiance";
  description?: string;
  dishSlug?: string;
  order: number;
  likesCount?: number;
  viewsCount?: number;
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<IGalleryMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IGalleryMedia | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"video" | "image">("video");
  const [url, setUrl] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [category, setCategory] = useState<"reels" | "dishes" | "kitchen" | "ambiance">("reels");
  const [description, setDescription] = useState("");
  const [dishSlug, setDishSlug] = useState("");
  const [order, setOrder] = useState(0);

  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const MAX_VIDEO_SIZE = 20 * 1024 * 1024; // 20 MB

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getGalleryItems();
      if (res.success && res.items) {
        setItems(res.items);
      } else {
        setErrorMsg(res.error || "Failed to load gallery items.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Open modal for Create or Edit
  const handleOpenModal = (item?: IGalleryMedia) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setFileError(null);
    setSelectedFile(null);
    setFileBase64(null);

    if (item) {
      setEditingItem(item);
      setTitle(item.title);
      setType(item.type);
      setUrl(item.url || "");
      setThumbnail(item.thumbnail || "");
      setCategory(item.category);
      setDescription(item.description || "");
      setDishSlug(item.dishSlug || "");
      setOrder(item.order || 0);
    } else {
      setEditingItem(null);
      setTitle("");
      setType("video");
      setUrl("");
      setThumbnail("");
      setCategory("reels");
      setDescription("");
      setDishSlug("");
      setOrder(items.length + 1);
    }
    setIsModalOpen(true);
  };

  // Handle File Selection with 20MB Video Size Validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);

    if (!file) {
      setSelectedFile(null);
      setFileBase64(null);
      return;
    }

    // 20MB validation for video files
    if (type === "video" || file.type.startsWith("video/")) {
      if (file.size > MAX_VIDEO_SIZE) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
        setFileError(`Video size (${sizeMb}MB) exceeds maximum limit of 20MB.`);
        e.target.value = "";
        setSelectedFile(null);
        setFileBase64(null);
        return;
      }
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setFileBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!title.trim()) {
      setErrorMsg("Title is required.");
      return;
    }

    if (!url.trim() && !fileBase64 && !editingItem) {
      setErrorMsg("Please upload a file or enter a media URL.");
      return;
    }

    // Final client-side check on video size
    if (type === "video" && selectedFile && selectedFile.size > MAX_VIDEO_SIZE) {
      setErrorMsg("Video file size must be under 20MB.");
      return;
    }

    setSaving(true);
    try {
      const res = await saveGalleryItem({
        _id: editingItem?._id,
        title: title.trim(),
        type,
        url: url.trim(),
        thumbnail: thumbnail.trim(),
        category,
        description: description.trim(),
        dishSlug: dishSlug.trim(),
        order,
        fileBase64: fileBase64 || undefined,
        fileSizeBytes: selectedFile?.size,
      });

      if (res.success) {
        setSuccessMsg(editingItem ? "Media updated successfully!" : "Media added successfully!");
        setIsModalOpen(false);
        await loadData();
      } else {
        setErrorMsg(res.error || "Failed to save media item.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete Item
  const handleDelete = async (id: string, itemTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${itemTitle}"?`)) return;

    setSaving(true);
    try {
      const res = await deleteGalleryItem(id);
      if (res.success) {
        setSuccessMsg("Item deleted successfully!");
        await loadData();
      } else {
        setErrorMsg(res.error || "Failed to delete item.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to delete item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      {/* HEADER ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-royal-purple/10 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-gold-primary text-xs font-bold uppercase tracking-wider">
            <Film size={16} />
            <span>Visual Experience & Media</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-royal-purple mt-1">
            Reels & Gallery Management
          </h1>
          <p className="text-xs text-text-muted mt-0.5">
            Manage high-definition food photos and short culinary video reels displayed on the public gallery.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light px-5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer border border-gold-primary/20"
        >
          <Plus size={16} />
          <span>Add Media / Reel</span>
        </button>
      </div>

      {/* MESSAGES */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-medium flex items-center gap-2">
          <CheckCircle size={16} className="shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ITEMS LIST */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-royal-purple/10">
          <Loader2 className="animate-spin h-8 w-8 mx-auto text-gold-primary mb-2" />
          <p className="text-xs text-text-muted">Loading gallery media...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-royal-purple/10 space-y-3">
          <Film size={40} className="mx-auto text-royal-purple/20 stroke-[1.5]" />
          <h3 className="font-serif text-base font-bold text-royal-purple">No Media Uploaded Yet</h3>
          <p className="text-xs text-text-muted max-w-sm mx-auto">
            Upload your first culinary video reel (under 20MB) or royal photo to engage your customers.
          </p>
          <button
            onClick={() => handleOpenModal()}
            className="bg-gold-primary text-royal-purple font-bold text-xs px-4 py-2 rounded-xl"
          >
            Upload Media
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl overflow-hidden border border-royal-purple/10 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Media Preview Box */}
              <div className="relative aspect-video w-full bg-black/90 flex items-center justify-center overflow-hidden">
                {item.type === "video" ? (
                  <video
                    src={item.url}
                    poster={item.thumbnail}
                    controls={false}
                    muted
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Type & Category Badges */}
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-white/20">
                    {item.type === "video" ? (
                      <>
                        <Film size={10} className="text-gold-accent" /> Reel
                      </>
                    ) : (
                      <>
                        <ImageIcon size={10} className="text-gold-accent" /> Photo
                      </>
                    )}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-royal-purple/80 text-gold-accent text-[10px] font-bold uppercase tracking-wider">
                    {item.category}
                  </span>
                </div>

                {/* Video Play Overlay */}
                {item.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="h-10 w-10 rounded-full bg-black/60 text-gold-accent flex items-center justify-center border border-gold-accent/40">
                      <Play size={16} className="ml-0.5 fill-gold-accent" />
                    </div>
                  </div>
                )}
              </div>

              {/* Card Details */}
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between text-left">
                <div>
                  <h3 className="font-serif text-sm font-bold text-royal-purple truncate">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-[11px] text-text-muted line-clamp-2 mt-0.5 font-light">
                      {item.description}
                    </p>
                  )}
                  {item.dishSlug && (
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      <Utensils size={10} /> Dish: {item.dishSlug}
                    </span>
                  )}
                </div>

                {/* Actions Row */}
                <div className="pt-3 border-t border-royal-purple/5 flex items-center justify-between">
                  <span className="text-[10px] text-text-muted font-bold">
                    Order: #{item.order}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="p-1.5 rounded-lg bg-gray-100 text-royal-purple hover:bg-royal-purple hover:text-white transition-colors cursor-pointer"
                      title="Edit Item"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id, item.title)}
                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                      title="Delete Item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-royal-purple/10 space-y-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200 text-left">
            <div className="flex items-center justify-between border-b border-royal-purple/10 pb-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-royal-purple">
                  {editingItem ? "Edit Media / Reel" : "Add New Media / Reel"}
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  Upload short culinary videos (max 20MB) or photos.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="h-8 w-8 rounded-full bg-gray-100 text-text-muted flex items-center justify-center hover:bg-gray-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* TYPE SELECTOR */}
              <div>
                <label className="block text-xs font-bold text-royal-purple mb-1.5 uppercase tracking-wider">
                  Media Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setType("video")}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      type === "video"
                        ? "bg-royal-purple text-gold-accent border-royal-purple shadow-sm"
                        : "bg-gray-50 text-text-muted border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <Film size={16} /> Short Reel (Video)
                  </button>

                  <button
                    type="button"
                    onClick={() => setType("image")}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      type === "image"
                        ? "bg-royal-purple text-gold-accent border-royal-purple shadow-sm"
                        : "bg-gray-50 text-text-muted border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    <ImageIcon size={16} /> Food Photo (Image)
                  </button>
                </div>
              </div>

              {/* TITLE */}
              <div>
                <label className="block text-xs font-bold text-royal-purple mb-1 uppercase tracking-wider">
                  Title / Headline *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Sizzling Royal Dum Biryani Release"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-royal-purple"
                  required
                />
              </div>

              {/* FILE UPLOAD WITH 20MB LIMIT FOR VIDEO */}
              <div className="bg-cream-bg/40 p-4 rounded-2xl border border-royal-purple/10 space-y-3">
                <label className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                  Upload {type === "video" ? "Video File (Max 20MB)" : "Image File"}
                </label>
                <input
                  type="file"
                  accept={type === "video" ? "video/*" : "image/*"}
                  onChange={handleFileChange}
                  className="block w-full text-xs text-text-muted file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-royal-purple file:text-gold-accent hover:file:bg-royal-purple-light cursor-pointer"
                />

                {type === "video" && (
                  <p className="text-[11px] text-amber-800 font-medium flex items-center gap-1">
                    <AlertCircle size={12} className="shrink-0" />
                    <span>Video file size limit: <strong>20 MB max</strong>. Formats: MP4, WebM.</span>
                  </p>
                )}

                {fileError && (
                  <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200 flex items-center gap-1.5">
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{fileError}</span>
                  </p>
                )}

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-gray-200" />
                  <span className="flex-shrink mx-2 text-[10px] uppercase text-text-muted font-bold">OR ENTER URL</span>
                  <div className="flex-grow border-t border-gray-200" />
                </div>

                <div>
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder={
                      type === "video"
                        ? "https://example.com/video-reel.mp4"
                        : "https://example.com/photo.jpg"
                    }
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-royal-purple"
                  />
                </div>
              </div>

              {/* THUMBNAIL (For videos) */}
              {type === "video" && (
                <div>
                  <label className="block text-xs font-bold text-royal-purple mb-1 uppercase tracking-wider">
                    Thumbnail Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    placeholder="https://example.com/thumbnail.jpg"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-royal-purple"
                  />
                </div>
              )}

              {/* CATEGORY & DISH SLUG */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-royal-purple mb-1 uppercase tracking-wider">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-royal-purple bg-white"
                  >
                    <option value="reels">Culinary Reels 🎬</option>
                    <option value="dishes">Royal Dishes 📸</option>
                    <option value="kitchen">Kitchen Behind-The-Scenes</option>
                    <option value="ambiance">Royal Ambiance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-royal-purple mb-1 uppercase tracking-wider">
                    Linked Dish Slug (Optional)
                  </label>
                  <input
                    type="text"
                    value={dishSlug}
                    onChange={(e) => setDishSlug(e.target.value)}
                    placeholder="e.g. handi-biryani"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-royal-purple"
                  />
                </div>
              </div>

              {/* DESCRIPTION & ORDER */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-royal-purple mb-1 uppercase tracking-wider">
                    Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short engaging subtitle..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-royal-purple"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-royal-purple mb-1 uppercase tracking-wider">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={order}
                    onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-royal-purple"
                  />
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-text-muted hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !!fileError}
                  className="bg-royal-purple text-gold-accent hover:bg-royal-purple-light px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle size={14} /> {editingItem ? "Update Media" : "Publish Media"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
