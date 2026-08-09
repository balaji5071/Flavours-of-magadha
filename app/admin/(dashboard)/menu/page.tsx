"use client";

import React, { useEffect, useState, Suspense } from "react";
import {
  getMenuData,
  saveCategory,
  deleteCategory,
  saveMenuItem,
  deleteMenuItem,
  uploadImage,
} from "@/lib/actions/admin";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Flame,
  Check,
  X,
  PlusCircle,
  MinusCircle,
  HelpCircle,
  DollarSign,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

function AdminMenuContent() {
  const searchParams = useSearchParams();
  const shouldOpenNewItem = searchParams.get("new") === "item";

  const [activeTab, setActiveTab] = useState<"items" | "categories">("items");
  const [categories, setCategories] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Modals state
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<any | null>(null);

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  // Category Form state
  const [catForm, setCatForm] = useState({
    name: "",
    slug: "",
    order: 0,
    isEnabled: true,
    icon: "Utensils",
    image: "",
  });
  const [uploadingCategoryImage, setUploadingCategoryImage] = useState(false);

  // Menu Item Form state
  const [itemForm, setItemForm] = useState<any>({
    name: "",
    slug: "",
    description: "",
    price: 0,
    offerPrice: "",
    category: "",
    preparationTime: 15,
    ingredientsText: "",
    calories: 0,
    protein: 0,
    imageText: "",
    vegNonVeg: "veg",
    bestSeller: false,
    chefRecommendation: false,
    available: true,
    spiceLevels: [1, 2, 3], // Mild, Medium, Hot
    customizations: [],
    variants: [],
  });

  const [newCustName, setNewCustName] = useState("");
  const [newCustPrice, setNewCustPrice] = useState("");
  const [newVarName, setNewVarName] = useState("");
  const [newVarPrice, setNewVarPrice] = useState("");
  const [newVarOfferPrice, setNewVarOfferPrice] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "image/png" && file.type !== "image/jpeg" && file.type !== "image/jpg") {
      alert("Please upload only PNG or JPG images.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Please upload an image smaller than 5MB.");
      return;
    }
    setUploadingCategoryImage(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          setCatForm((prev) => ({ ...prev, image: res.url as string }));
        } else {
          alert(res.error || "Failed to upload category image");
        }
        setUploadingCategoryImage(false);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload category image");
      setUploadingCategoryImage(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "image/png" && file.type !== "image/jpeg" && file.type !== "image/jpg") {
      alert("Please upload only PNG or JPG images.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please upload an image smaller than 5MB.");
      return;
    }

    setUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          setItemForm((prev: any) => {
            const current = prev.imageText ? prev.imageText.trim() : "";
            const updated = current ? `${current}, ${res.url}` : res.url;
            return { ...prev, imageText: updated };
          });
        } else {
          alert(res.error || "Failed to upload image");
        }
        setUploadingImage(false);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload image");
      setUploadingImage(false);
    }
  };

  const loadMenu = async () => {
    setLoading(true);
    try {
      const res = await getMenuData();
      if (res.success && res.categories && res.menuItems) {
        setCategories(res.categories);
        setMenuItems(res.menuItems);

        // Pre-select category in item form if categories exist
        if (res.categories.length > 0) {
          setItemForm((prev: any) => ({ ...prev, category: res.categories[0]._id }));
        }
      }
    } catch (err) {
      console.error("Failed to load menu", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenu();
  }, []);

  useEffect(() => {
    if (shouldOpenNewItem && !loading) {
      handleOpenItemModal();
    }
  }, [shouldOpenNewItem, loading]);

  // Open Category Modal for create/edit
  const handleOpenCategoryModal = (cat: any = null) => {
    if (cat) {
      setSelectedCategory(cat);
      setCatForm({
        name: cat.name,
        slug: cat.slug,
        order: cat.order,
        isEnabled: cat.isEnabled,
        icon: cat.icon || "Utensils",
        image: cat.image || "",
      });
    } else {
      setSelectedCategory(null);
      setCatForm({
        name: "",
        slug: "",
        order: categories.length + 1,
        isEnabled: true,
        icon: "Utensils",
        image: "",
      });
    }
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...(selectedCategory ? { _id: selectedCategory._id } : {}),
        ...catForm,
      };
      const res = await saveCategory(payload);
      if (res.success) {
        setCategoryModalOpen(false);
        loadMenu();
      } else {
        alert(res.error || "Failed to save category");
      }
    } catch (err: any) {
      alert(err.message || "Something went wrong saving category");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    try {
      const res = await deleteCategory(id);
      if (res.success) {
        loadMenu();
      } else {
        alert(res.error || "Failed to delete category");
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete category");
    }
  };

  // Open Item Modal for create/edit
  const handleOpenItemModal = (item: any = null) => {
    if (item) {
      setSelectedItem(item);
      setItemForm({
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: item.price,
        offerPrice: item.offerPrice || "",
        category: typeof item.category === "object" ? item.category._id : item.category,
        preparationTime: item.preparationTime || 15,
        ingredientsText: (item.ingredients || []).join(", "),
        calories: item.nutrition?.calories || 0,
        protein: item.nutrition?.protein || 0,
        imageText: (item.images || []).join(", "),
        vegNonVeg: item.vegNonVeg || "veg",
        bestSeller: item.bestSeller || false,
        chefRecommendation: item.chefRecommendation || false,
        available: item.available !== undefined ? item.available : true,
        spiceLevels: Array.isArray(item.spiceLevels) ? item.spiceLevels : [],
        customizations: item.customizations || [],
        variants: item.variants || [],
        portionSize: item.portionSize || "",
        serves: item.serves || 1,
      });
    } else {
      setSelectedItem(null);
      setItemForm({
        name: "",
        slug: "",
        description: "",
        price: "",
        offerPrice: "",
        category: categories[0]?._id || "",
        preparationTime: 15,
        ingredientsText: "",
        calories: "",
        protein: "",
        imageText: "",
        vegNonVeg: "veg",
        bestSeller: false,
        chefRecommendation: false,
        available: true,
        spiceLevels: [],
        customizations: [],
        variants: [],
        portionSize: "",
        serves: 1,
      });
    }
    setNewVarName("");
    setNewVarPrice("");
    setNewVarOfferPrice("");
    setItemModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.category) {
      alert("Please select a category first.");
      return;
    }
    setSaving(true);
    try {
      const payload: any = {
        ...(selectedItem ? { _id: selectedItem._id } : {}),
        name: itemForm.name,
        slug: itemForm.slug || itemForm.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: itemForm.description,
        price: Number(itemForm.price),
        offerPrice: itemForm.offerPrice ? Number(itemForm.offerPrice) : undefined,
        category: itemForm.category,
        preparationTime: Number(itemForm.preparationTime),
        portionSize: itemForm.portionSize,
        serves: Number(itemForm.serves || 1),
        ingredients: itemForm.ingredientsText
          ? itemForm.ingredientsText.split(",").map((s: string) => s.trim()).filter(Boolean)
          : [],
        nutrition: {
          calories: Number(itemForm.calories || 0),
          protein: Number(itemForm.protein || 0),
        },
        images: itemForm.imageText
          ? itemForm.imageText.split(",").map((s: string) => s.trim()).filter(Boolean)
          : [],
        vegNonVeg: itemForm.vegNonVeg,
        bestSeller: itemForm.bestSeller,
        chefRecommendation: itemForm.chefRecommendation,
        available: itemForm.available,
        spiceLevels: itemForm.spiceLevels,
        customizations: itemForm.customizations,
        variants: itemForm.variants || [],
      };

      const res = await saveMenuItem(payload);
      if (res.success) {
        setItemModalOpen(false);
        loadMenu();
      } else {
        alert(res.error || "Failed to save menu item");
      }
    } catch (err: any) {
      alert(err.message || "Failed to save item");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    try {
      const res = await deleteMenuItem(id);
      if (res.success) {
        loadMenu();
      } else {
        alert(res.error || "Failed to delete menu item");
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete item");
    }
  };

  // Add Variant to Form
  const addVariant = () => {
    if (!newVarName || !newVarPrice) return;
    setItemForm((prev: any) => ({
      ...prev,
      variants: [
        ...(prev.variants || []),
        {
          name: newVarName,
          price: Number(newVarPrice),
          offerPrice: newVarOfferPrice ? Number(newVarOfferPrice) : undefined,
          available: true,
        },
      ],
    }));
    setNewVarName("");
    setNewVarPrice("");
    setNewVarOfferPrice("");
  };

  // Remove Variant from Form
  const removeVariant = (idx: number) => {
    setItemForm((prev: any) => ({
      ...prev,
      variants: (prev.variants || []).filter((_: any, i: number) => i !== idx),
    }));
  };

  // Add Customization to Form
  const addCustomization = () => {
    if (!newCustName || !newCustPrice) return;
    setItemForm((prev: any) => ({
      ...prev,
      customizations: [
        ...prev.customizations,
        { name: newCustName, price: Number(newCustPrice), required: false },
      ],
    }));
    setNewCustName("");
    setNewCustPrice("");
  };

  // Remove Customization from Form
  const removeCustomization = (idx: number) => {
    setItemForm((prev: any) => ({
      ...prev,
      customizations: prev.customizations.filter((_: any, i: number) => i !== idx),
    }));
  };

  // Toggle Spice Level selection
  const toggleSpiceLevel = (level: number) => {
    setItemForm((prev: any) => {
      const levels = prev.spiceLevels.includes(level)
        ? prev.spiceLevels.filter((l: number) => l !== level)
        : [...prev.spiceLevels, level].sort();
      return { ...prev, spiceLevels: levels };
    });
  };

  // Auto-generate slug from name
  const handleNameChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "") // remove non-word characters
      .replace(/[\s_-]+/g, "-") // replace spaces and double lines with single -
      .replace(/^-+|-+$/g, ""); // trim leading/trailing dashes

    setItemForm((prev: any) => ({ ...prev, name: val, slug }));
  };

  const handleCatNameChange = (val: string) => {
    const slug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    setCatForm((prev) => ({ ...prev, name: val, slug }));
  };

  // Search & filter logic
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());

    const catId = typeof item.category === "object" ? item.category?._id : item.category;
    const matchesCategory = categoryFilter === "all" || catId === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-10rem)] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin h-8 w-8 mx-auto text-gold-primary" />
          <p className="mt-3 text-sm text-gray-500 font-medium">Loading recipe vault...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tabs & Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-200 pb-4">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("items")}
            className={`px-4 py-2 text-sm font-bold rounded-lg border transition-all cursor-pointer ${
              activeTab === "items"
                ? "bg-royal-purple text-white border-royal-purple"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            Menu Items ({menuItems.length})
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`px-4 py-2 text-sm font-bold rounded-lg border transition-all cursor-pointer ${
              activeTab === "categories"
                ? "bg-royal-purple text-white border-royal-purple"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            }`}
          >
            Categories ({categories.length})
          </button>
        </div>

        <button
          onClick={() => {
            if (activeTab === "items") {
              handleOpenItemModal();
            } else {
              handleOpenCategoryModal();
            }
          }}
          className="btn-royal flex items-center gap-2 text-sm cursor-pointer"
        >
          <Plus size={16} />
          {activeTab === "items" ? "Add Menu Item" : "Add Category"}
        </button>
      </div>

      {/* SEARCH AND FILTERS FOR MENU ITEMS */}
      {activeTab === "items" && (
        <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl border border-gray-150 shadow-sm">
          <div className="flex-1 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search dishes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 pl-9 pr-4 text-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white transition-all"
            />
          </div>

          <div className="sm:w-48">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-medium text-royal-purple focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* MENU ITEMS TAB VIEW */}
      {activeTab === "items" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => {
              const itemCategory = typeof item.category === "object" ? item.category : categories.find((c) => c._id === item.category);
              return (
                <div
                  key={item._id}
                  className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  {/* Dish Image */}
                  <div className="h-48 w-full bg-gray-100 relative">
                    {item.images && item.images[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-1 bg-royal-purple/5">
                        <ImageIcon size={40} />
                        <span className="text-[10px] uppercase font-bold tracking-wider">No image configured</span>
                      </div>
                    )}
                    {/* Veg indicator badge */}
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm p-1.5 rounded-lg shadow-sm border border-gray-100 flex items-center">
                      <span className={item.vegNonVeg === "veg" ? "veg-indicator" : "nonveg-indicator"}>
                        <span className={item.vegNonVeg === "veg" ? "veg-indicator-dot" : "nonveg-indicator-dot"} />
                      </span>
                    </div>

                    {/* Price Tag */}
                    <div className="absolute bottom-3 right-3 bg-royal-purple text-white px-3 py-1.5 rounded-lg shadow-md font-bold text-sm border border-gold-accent/20">
                      ₹{item.price.toLocaleString()}
                      {item.offerPrice && (
                        <span className="text-[10px] text-gray-300 line-through ml-1.5 block text-right font-normal">
                          ₹{item.offerPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5 flex-1 flex flex-col gap-3.5">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] uppercase font-bold text-gold-primary tracking-wider">
                          {itemCategory?.name || "Uncategorized"}
                        </span>
                        {item.bestSeller && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                            Bestseller
                          </span>
                        )}
                        {item.chefRecommendation && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-0.5">
                            <Flame size={8} /> Chef's Choice
                          </span>
                        )}
                        {item.variants && item.variants.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase bg-purple-100 text-purple-800 border border-purple-200">
                            {item.variants.length} Variants ({item.variants.map((v: any) => v.name).join(", ")})
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-royal-purple mt-1 line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-1.5 leading-relaxed">{item.description}</p>
                    </div>

                    <div className="flex justify-between items-center text-xs text-gray-400 mt-auto pt-3 border-t border-gray-100">
                      <span>Prep: {item.preparationTime} mins</span>
                      <span className={item.available ? "text-green-600 font-bold" : "text-red-500 font-bold"}>
                        {item.available ? "Available" : "Sold Out"}
                      </span>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="bg-gray-50/80 border-t border-gray-100 px-5 py-3.5 flex justify-end gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenItemModal(item)}
                      className="p-2 text-royal-purple hover:bg-gold-primary/10 rounded-lg hover:text-gold-primary transition-all cursor-pointer border border-gray-200/50 bg-white"
                      title="Edit Dish"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer border border-gray-200/50 bg-white"
                      title="Delete Dish"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-16 text-center text-gray-400 bg-white rounded-xl border border-gray-100 shadow-sm space-y-2">
              <ImageIcon size={48} className="mx-auto text-gray-200" />
              <p className="font-semibold text-sm">No dishes listed</p>
              <p className="text-xs">Try changing search query or category filters.</p>
            </div>
          )}
        </div>
      )}

      {/* CATEGORIES TAB VIEW */}
      {activeTab === "categories" && (
        <div className="bg-white rounded-xl border border-gray-150 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold text-xs uppercase tracking-wider bg-gray-50">
                <th className="px-6 py-4">Sort Order</th>
                <th className="px-6 py-4">Image</th>
                <th className="px-6 py-4">Category Name</th>
                <th className="px-6 py-4">Slug</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-gray-50/20">
                    <td className="px-6 py-4 font-bold text-gray-500">{cat.order}</td>
                    <td className="px-6 py-4">
                      <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-gold-primary/30 bg-gray-100 flex items-center justify-center">
                        {(cat as any).image ? (
                          <img
                            src={(cat as any).image}
                            alt={cat.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ImageIcon size={20} className="text-gray-300" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-royal-purple">{cat.name}</td>
                    <td className="px-6 py-4 text-xs text-gray-400">{cat.slug}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                          cat.isEnabled
                            ? "bg-green-50 text-green-700 border-green-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {cat.isEnabled ? "ENABLED" : "DISABLED"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenCategoryModal(cat)}
                        className="inline-flex p-1.5 border border-gray-200 rounded-lg hover:bg-gold-primary/10 text-royal-purple hover:text-gold-primary transition-all cursor-pointer bg-white"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat._id)}
                        className="inline-flex p-1.5 border border-gray-200 rounded-lg hover:bg-red-50 text-red-500 transition-all cursor-pointer bg-white"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400">
                    No categories configured. Click Add Category to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CATEGORY FORM MODAL */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl border border-gray-150 w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-royal-purple text-white px-6 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gold-accent title-serif text-lg">
                {selectedCategory ? "Edit Category" : "Add New Category"}
              </h3>
              <button
                onClick={() => setCategoryModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  Category Name
                </label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => handleCatNameChange(e.target.value)}
                  placeholder="e.g. Biryani"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  Category Slug
                </label>
                <input
                  type="text"
                  required
                  value={catForm.slug}
                  onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                  placeholder="e.g. biryani"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    required
                    value={catForm.order}
                    onChange={(e) => setCatForm({ ...catForm, order: Number(e.target.value) })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                    Icon Name
                  </label>
                  <input
                    type="text"
                    required
                    value={catForm.icon}
                    onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                    placeholder="Utensils"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>
              </div>

              {/* Category Image Upload */}
              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  Category Thumbnail Image
                </label>
                <div className="flex items-start gap-4">
                  {/* Image Preview */}
                  <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-gold-primary/30 bg-gray-100 flex items-center justify-center shrink-0">
                    {catForm.image ? (
                      <img src={catForm.image} alt="preview" className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon size={28} className="text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/jpg"
                      disabled={uploadingCategoryImage}
                      onChange={handleCategoryImageUpload}
                      className="block w-full text-xs text-gray-500
                        file:mr-3 file:py-2 file:px-3
                        file:rounded-lg file:border-0
                        file:text-xs file:font-semibold
                        file:bg-royal-purple/10 file:text-royal-purple
                        hover:file:bg-royal-purple/20 cursor-pointer"
                    />
                    {uploadingCategoryImage && (
                      <span className="text-xs text-gold-primary animate-pulse font-medium">Uploading...</span>
                    )}
                    <input
                      type="text"
                      value={catForm.image}
                      onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                      placeholder="Or paste image URL"
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isEnabled"
                  checked={catForm.isEnabled}
                  onChange={(e) => setCatForm({ ...catForm, isEnabled: e.target.checked })}
                  className="h-4 w-4 border-gray-300 rounded text-gold-primary focus:ring-gold-primary cursor-pointer"
                />
                <label htmlFor="isEnabled" className="text-sm font-semibold text-gray-700 cursor-pointer">
                  Enable Category (Show in customer menu)
                </label>
              </div>

              <div className="pt-4 border-t border-gray-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingCategoryImage}
                  className="btn-royal text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MENU ITEM FORM MODAL */}
      {itemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-gray-150 w-full max-w-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
            <div className="bg-royal-purple text-white px-6 py-4 flex justify-between items-center">
              <h3 className="font-bold text-gold-accent title-serif text-lg">
                {selectedItem ? "Edit Menu Dish" : "Create New Menu Dish"}
              </h3>
              <button
                onClick={() => setItemModalOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Dish Name
                  </label>
                  <input
                    type="text"
                    required
                    value={itemForm.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Shahi Awadhi Dum Biryani"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>

                {/* Slug */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={itemForm.slug}
                    onChange={(e) => setItemForm({ ...itemForm, slug: e.target.value })}
                    placeholder="shahi-awadhi-dum-biryani"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={itemForm.category}
                    required
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Base Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                    placeholder="e.g. 549"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>

                {/* Offer Price */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Offer Price (Optional)
                  </label>
                  <input
                    type="number"
                    value={itemForm.offerPrice}
                    onChange={(e) => setItemForm({ ...itemForm, offerPrice: e.target.value })}
                    placeholder="e.g. 499"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>
              </div>

              {/* Serving Capacity */}
              <div className="border-t border-gray-100 pt-3">
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Serves (Number of People)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={itemForm.serves || 1}
                    onChange={(e) => setItemForm({ ...itemForm, serves: e.target.value })}
                    placeholder="e.g. 1, 2, 4"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  placeholder="Describe the royal history, taste, and cooking methodology of this dish..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gray-100 pt-3">
                {/* Veg / Non-Veg */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Dietary Classification
                  </label>
                  <div className="flex gap-4 mt-1.5">
                    <label className="flex items-center gap-1.5 text-sm font-semibold cursor-pointer">
                      <input
                        type="radio"
                        value="veg"
                        checked={itemForm.vegNonVeg === "veg"}
                        onChange={() => setItemForm({ ...itemForm, vegNonVeg: "veg" })}
                        className="text-gold-primary focus:ring-gold-primary"
                      />
                      <span className="veg-indicator"><span className="veg-indicator-dot" /></span>
                      Veg
                    </label>
                    <label className="flex items-center gap-1.5 text-sm font-semibold cursor-pointer">
                      <input
                        type="radio"
                        value="non-veg"
                        checked={itemForm.vegNonVeg === "non-veg"}
                        onChange={() => setItemForm({ ...itemForm, vegNonVeg: "non-veg" })}
                        className="text-gold-primary focus:ring-gold-primary"
                      />
                      <span className="nonveg-indicator"><span className="nonveg-indicator-dot" /></span>
                      Non-Veg
                    </label>
                  </div>
                </div>

                {/* Prep Time */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Preparation Time (Minutes)
                  </label>
                  <input
                    type="number"
                    required
                    value={itemForm.preparationTime}
                    onChange={(e) => setItemForm({ ...itemForm, preparationTime: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>

                {/* Available checkbox */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Instock Status
                  </label>
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="checkbox"
                      id="available"
                      checked={itemForm.available}
                      onChange={(e) => setItemForm({ ...itemForm, available: e.target.checked })}
                      className="h-4 w-4 border-gray-300 rounded text-gold-primary focus:ring-gold-primary cursor-pointer"
                    />
                    <label htmlFor="available" className="text-sm font-semibold text-gray-700 cursor-pointer">
                      Dish Available for Ordering
                    </label>
                  </div>
                </div>
              </div>

              {/* Bestseller & Chef recommendation checkboxes */}
              <div className="flex gap-6 border-t border-gray-100 pt-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="bestSeller"
                    checked={itemForm.bestSeller}
                    onChange={(e) => setItemForm({ ...itemForm, bestSeller: e.target.checked })}
                    className="h-4 w-4 border-gray-300 rounded text-gold-primary focus:ring-gold-primary cursor-pointer"
                  />
                  <label htmlFor="bestSeller" className="text-sm font-semibold text-gray-700 cursor-pointer">
                    Mark as Bestseller
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="chefRecommendation"
                    checked={itemForm.chefRecommendation}
                    onChange={(e) => setItemForm({ ...itemForm, chefRecommendation: e.target.checked })}
                    className="h-4 w-4 border-gray-300 rounded text-gold-primary focus:ring-gold-primary cursor-pointer"
                  />
                  <label htmlFor="chefRecommendation" className="text-sm font-semibold text-gray-700 cursor-pointer">
                    Chef's Recommendation
                  </label>
                </div>
              </div>

              {/* Spice Levels */}
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                    Spice Levels Allowed
                  </label>
                  <button
                    type="button"
                    onClick={() => setItemForm({ ...itemForm, spiceLevels: itemForm.spiceLevels.length > 0 ? [] : [1, 2, 3] })}
                    className="text-[11px] font-bold text-royal-purple hover:underline cursor-pointer"
                  >
                    {itemForm.spiceLevels.length > 0 ? "Clear All (No Spice / Sweets)" : "Select All Levels"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-3">
                  {[1, 2, 3].map((lvl) => {
                    const label = lvl === 1 ? "Mild" : lvl === 2 ? "Medium" : "Hot";
                    const isSelected = itemForm.spiceLevels.includes(lvl);
                    return (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => toggleSpiceLevel(lvl)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-red-50 text-red-800 border-red-200"
                            : "bg-gray-50 text-gray-400 border-gray-200"
                        }`}
                      >
                        Level {lvl} ({label})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nutrition & Ingredients */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 pt-3">
                {/* Ingredients */}
                <div>
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                    Ingredients (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={itemForm.ingredientsText}
                    onChange={(e) => setItemForm({ ...itemForm, ingredientsText: e.target.value })}
                    placeholder="Saffron, Basmati Rice, Rose Water, Cardamom"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                  />
                </div>

                {/* Nutrition details */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                      Calories (kcal)
                    </label>
                    <input
                      type="number"
                      value={itemForm.calories}
                      onChange={(e) => setItemForm({ ...itemForm, calories: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1">
                      Protein (g)
                    </label>
                    <input
                      type="number"
                      value={itemForm.protein}
                      onChange={(e) => setItemForm({ ...itemForm, protein: e.target.value })}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Images */}
              <div className="border-t border-gray-100 pt-3 space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                    Dish Images (PNG or JPG format)
                  </label>
                  <span className="text-[11px] font-medium text-gray-500">
                    Recommended: <strong className="text-royal-purple">800×600 px</strong> or <strong className="text-royal-purple">1:1 Square (800×800 px)</strong>, Max <strong className="text-royal-purple">5 MB</strong>
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    disabled={uploadingImage}
                    onChange={handleImageUpload}
                    className="block w-full text-xs text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-xs file:font-semibold
                      file:bg-royal-purple/10 file:text-royal-purple
                      hover:file:bg-royal-purple/20 cursor-pointer"
                  />
                  {uploadingImage && (
                    <span className="text-xs text-gold-primary animate-pulse font-medium">
                      Uploading image...
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={itemForm.imageText}
                  onChange={(e) => setItemForm({ ...itemForm, imageText: e.target.value })}
                  placeholder="Or paste Cloudinary Image URLs (Comma Separated)"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white" 
                />
              </div>   

              {/* Portion / Size Variants Sub-form */}
              <div className="border-t border-gray-100 pt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                    Portion / Size Variants (Admin Controlled Pricing & Visibility)
                  </label>
                  <span className="text-[10px] text-gray-400 font-normal">
                    e.g. Half, Full, 250g, 500g, 1 kg, Small, Large
                  </span>
                </div>
                
                {/* Variants List */}
                {itemForm.variants && itemForm.variants.length > 0 && (
                  <div className="space-y-2 max-w-xl">
                    {itemForm.variants.map((v: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center bg-purple-50/50 px-3 py-2 rounded-lg border border-purple-100 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-royal-purple">{v.name}</span>
                          {v.offerPrice ? (
                            <span className="text-xs text-green-700 bg-green-50 font-semibold px-2 py-0.5 rounded border border-green-200">
                              ₹{v.price} <span className="line-through text-gray-400 text-[10px] ml-1">₹{v.offerPrice}</span>
                            </span>
                          ) : (
                            <span className="text-xs text-royal-purple font-semibold bg-white px-2 py-0.5 rounded border border-purple-200">
                              ₹{v.price}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeVariant(idx)}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                          title="Remove variant"
                        >
                          <MinusCircle size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new variant controls */}
                <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
                  <input
                    type="text"
                    placeholder="Variant / Size Name (e.g. Half / 500g)"
                    value={newVarName}
                    onChange={(e) => setNewVarName(e.target.value)}
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                  <input
                    type="number"
                    placeholder="Price ₹ (e.g. 180)"
                    value={newVarPrice}
                    onChange={(e) => setNewVarPrice(e.target.value)}
                    className="w-28 bg-gray-50 border border-gray-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                  <input
                    type="number"
                    placeholder="Offer Price ₹ (Optional)"
                    value={newVarOfferPrice}
                    onChange={(e) => setNewVarOfferPrice(e.target.value)}
                    className="w-32 bg-gray-50 border border-gray-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                  <button
                    type="button"
                    onClick={addVariant}
                    className="bg-royal-purple text-gold-accent hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 shrink-0"
                  >
                    <PlusCircle size={14} /> Add Variant
                  </button>
                </div>
              </div>

              {/* Customizations Sub-form */}
              <div className="border-t border-gray-100 pt-3 space-y-3">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  Dish Customizations / Add-ons
                </label>
                
                {/* Customizations List */}
                {itemForm.customizations.length > 0 && (
                  <div className="space-y-2 max-w-xl">
                    {itemForm.customizations.map((cust: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200 text-sm">
                        <span className="font-semibold text-royal-purple">{cust.name}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-gray-600 font-medium">₹{cust.price}</span>
                          <button
                            type="button"
                            onClick={() => removeCustomization(idx)}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <MinusCircle size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add new customization controls */}
                <div className="flex gap-3 max-w-xl">
                  <input
                    type="text"
                    placeholder="Add-on Name (e.g. Extra Gravy)"
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                  <input
                    type="number"
                    placeholder="Price (e.g. 50)"
                    value={newCustPrice}
                    onChange={(e) => setNewCustPrice(e.target.value)}
                    className="w-24 bg-gray-50 border border-gray-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                  <button
                    type="button"
                    onClick={addCustomization}
                    className="bg-royal-purple text-gold-accent hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <PlusCircle size={14} /> Add Addon
                  </button>
                </div>
              </div>

              {/* Form buttons */}
              <div className="pt-4 border-t border-gray-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-royal text-sm flex items-center gap-1.5 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Dish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminMenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-10rem)] items-center justify-center">
          <div className="text-center">
            <RefreshCw className="animate-spin h-8 w-8 mx-auto text-gold-primary" />
            <p className="mt-3 text-sm text-gray-500 font-medium">Loading recipe vault...</p>
          </div>
        </div>
      }
    >
      <AdminMenuContent />
    </Suspense>
  );
}
