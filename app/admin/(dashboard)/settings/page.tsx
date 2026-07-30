"use client";

import React, { useEffect, useState, Suspense } from "react";
import {
  getAdminSettings,
  saveSettings,
  saveHomepageConfig,
  saveSocialLinks,
  uploadImage,
  saveContactConfig,
  saveLocation,
  deleteLocation,
  getAboutPageConfig,
  saveAboutPageConfig,
} from "@/lib/actions/admin";
import {
  Settings,
  Home,
  Share2,
  Save,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  Trash2,
  Edit2,
  ShieldCheck,
  Sparkles,
  FileText,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

function AdminSettingsContent() {
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") || "general";

  const [activeTab, setActiveTab] = useState<string>(defaultTab);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Server Data States
  const [settings, setSettings] = useState<any>({});
  const [homepage, setHomepage] = useState<any>({});
  const [socialLinks, setSocialLinks] = useState<any>({});
  const [aboutConfig, setAboutConfig] = useState<any>({});
  const [uploadingAboutImage, setUploadingAboutImage] = useState<string | null>(null);


  const [contact, setContact] = useState<any>({});
  const [locations, setLocations] = useState<any[]>([]);
  const [showLocationForm, setShowLocationForm] = useState(false);
  const [editingLocation, setEditingLocation] = useState<any | null>(null);
  const [locationForm, setLocationForm] = useState({
    name: "",
    address: "",
    deliveryRadius: 10,
    active: true,
  });

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingHomepageImageIndex, setUploadingHomepageImageIndex] = useState<number | null>(null);
  const [uploadingBlock1Image, setUploadingBlock1Image] = useState(false);
  const [uploadingBlock2Image, setUploadingBlock2Image] = useState(false);

  const handleStoryBlock1ImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    setUploadingBlock1Image(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          setHomepage((prev: any) => ({
            ...prev,
            storySection: {
              ...(prev?.storySection || {}),
              block1: {
                ...(prev?.storySection?.block1 || {}),
                image: res.url,
              },
            },
          }));
        } else {
          alert(res.error || "Failed to upload image");
        }
        setUploadingBlock1Image(false);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload image");
      setUploadingBlock1Image(false);
    }
  };

  const handleStoryBlock2ImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    setUploadingBlock2Image(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          setHomepage((prev: any) => ({
            ...prev,
            storySection: {
              ...(prev?.storySection || {}),
              block2: {
                ...(prev?.storySection?.block2 || {}),
                image: res.url,
              },
            },
          }));
        } else {
          alert(res.error || "Failed to upload image");
        }
        setUploadingBlock2Image(false);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload image");
      setUploadingBlock2Image(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

    setUploadingLogo(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          setSettings((prev: any) => ({ ...prev, logo: res.url }));
        } else {
          alert(res.error || "Failed to upload logo");
        }
        setUploadingLogo(false);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload logo");
      setUploadingLogo(false);
    }
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

    setUploadingFavicon(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          setSettings((prev: any) => ({ ...prev, favicon: res.url }));
        } else {
          alert(res.error || "Failed to upload favicon");
        }
        setUploadingFavicon(false);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload favicon");
      setUploadingFavicon(false);
    }
  };

  const handleHomepageImageUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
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

    setUploadingHomepageImageIndex(index);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          setHomepage((prev: any) => {
            const currentImages = Array.isArray(prev.socialGallery?.images) ? [...prev.socialGallery.images] : [];
            currentImages[index] = res.url;
            return {
              ...prev,
              socialGallery: {
                ...(prev.socialGallery || {}),
                images: currentImages,
              },
            };
          });
        } else {
          alert(res.error || "Failed to upload homepage image");
        }
        setUploadingHomepageImageIndex(null);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload homepage image");
      setUploadingHomepageImageIndex(null);
    }
  };

  // Load all settings configs
  const loadSettingsData = async () => {
    setLoading(true);
    try {
      const [res, aboutRes] = await Promise.all([
        getAdminSettings(),
        getAboutPageConfig(),
      ]);
      if (res.success) {
        setSettings(res.settings || {});
        setHomepage(res.homepage || {});
        setSocialLinks(res.socialLinks || {});
        setContact(res.contact || {});
        setLocations(res.locations || []);
      } else {
        setErrorMsg(res.error || "Failed to load settings data");
      }
      if (aboutRes.success) {
        setAboutConfig(aboutRes.about || {});
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to fetch settings database");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await saveAboutPageConfig(aboutConfig);
      if (res.success) {
        setAboutConfig(res.about);
        setSuccessMsg("About Page content updated successfully!");
      } else {
        setErrorMsg(res.error || "Failed to update About page settings");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving About page configurations");
    } finally {
      setSaving(false);
    }
  };

  const handleAboutImageUpload = async (fieldPath: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, WEBP, SVG, etc.).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      alert("Please upload an image smaller than 15MB.");
      return;
    }

    setUploadingAboutImage(fieldPath);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        
        // Update state immediately with base64 for instant preview
        if (fieldPath.includes(".")) {
          const [parent, child] = fieldPath.split(".");
          setAboutConfig((prev: any) => ({
            ...prev,
            [parent]: {
              ...(prev[parent] || {}),
              [child]: base64,
            },
          }));
        } else {
          setAboutConfig((prev: any) => ({ ...prev, [fieldPath]: base64 }));
        }

        // Upload to server/Cloudinary for persistent URL
        const res = await uploadImage(base64);
        if (res.success && res.url) {
          if (fieldPath.includes(".")) {
            const [parent, child] = fieldPath.split(".");
            setAboutConfig((prev: any) => ({
              ...prev,
              [parent]: {
                ...(prev[parent] || {}),
                [child]: res.url,
              },
            }));
          } else {
            setAboutConfig((prev: any) => ({ ...prev, [fieldPath]: res.url }));
          }
        }
        setUploadingAboutImage(null);
      };
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to upload image");
      setUploadingAboutImage(null);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await saveContactConfig(contact);
      if (res.success) {
        setContact(res.contact);
        setSuccessMsg("Contact configurations saved successfully!");
      } else {
        setErrorMsg(res.error || "Failed to update contact settings");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving contact configurations");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await saveLocation({
        ...locationForm,
        _id: editingLocation?._id,
      });
      if (res.success) {
        if (editingLocation) {
          setLocations((prev) =>
            prev.map((loc) => (loc._id === res.location._id ? res.location : loc))
          );
          setSuccessMsg("Location updated successfully!");
        } else {
          setLocations((prev) => [res.location, ...prev]);
          setSuccessMsg("New location added successfully!");
        }
        setShowLocationForm(false);
        setEditingLocation(null);
        setLocationForm({ name: "", address: "", deliveryRadius: 10, active: true });
      } else {
        setErrorMsg(res.error || "Failed to save location");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving location");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLocation = async (id: string) => {
    if (!confirm("Are you sure you want to delete this location?")) return;
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await deleteLocation(id);
      if (res.success) {
        setLocations((prev) => prev.filter((loc) => loc._id !== id));
        setSuccessMsg("Location deleted successfully!");
      } else {
        setErrorMsg(res.error || "Failed to delete location");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error deleting location");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    loadSettingsData();
  }, []);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await saveSettings(settings);
      if (res.success) {
        setSettings(res.settings);
        setSuccessMsg("General settings updated successfully!");
      } else {
        setErrorMsg(res.error || "Failed to update settings");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving general settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveHomepage = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await saveHomepageConfig(homepage);
      if (res.success) {
        setHomepage(res.homepage);
        setSuccessMsg("Homepage configurations saved successfully!");
      } else {
        setErrorMsg(res.error || "Failed to update homepage settings");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving homepage configurations");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const res = await saveSocialLinks(socialLinks);
      if (res.success) {
        setSocialLinks(res.socialLinks);
        setSuccessMsg("Social media links updated successfully!");
      } else {
        setErrorMsg(res.error || "Failed to update social links");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving social links");
    } finally {
      setSaving(false);
    }
  };



  if (loading) {
    return (
      <div className="flex h-[calc(100vh-10rem)] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin h-8 w-8 mx-auto text-gold-primary" />
          <p className="mt-3 text-sm text-gray-500 font-medium">Opening configuration decks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alert Banners */}
      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-lg flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle size={16} />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg flex items-center gap-2 animate-in fade-in duration-200">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs list */}
      <div className="flex border-b border-gray-200 overflow-x-auto gap-2">
        <button
          onClick={() => {
            setActiveTab("general");
            setSuccessMsg("");
            setErrorMsg("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "general"
              ? "border-gold-primary text-royal-purple"
              : "border-transparent text-gray-500 hover:text-royal-purple hover:border-gray-300"
          }`}
        >
          <Settings size={16} />
          General Settings
        </button>
        <button
          onClick={() => {
            setActiveTab("homepage");
            setSuccessMsg("");
            setErrorMsg("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "homepage"
              ? "border-gold-primary text-royal-purple"
              : "border-transparent text-gray-500 hover:text-royal-purple hover:border-gray-300"
          }`}
        >
          <Home size={16} />
          Homepage Content
        </button>
        <button
          onClick={() => {
            setActiveTab("about");
            setSuccessMsg("");
            setErrorMsg("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "about"
              ? "border-gold-primary text-royal-purple"
              : "border-transparent text-gray-500 hover:text-royal-purple hover:border-gray-300"
          }`}
        >
          <FileText size={16} />
          About Page Content
        </button>
        <button
          onClick={() => {
            setActiveTab("social");
            setSuccessMsg("");
            setErrorMsg("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "social"
              ? "border-gold-primary text-royal-purple"
              : "border-transparent text-gray-500 hover:text-royal-purple hover:border-gray-300"
          }`}
        >
          <Share2 size={16} />
          Social Connections
        </button>
        <button
          onClick={() => {
            setActiveTab("policies");
            setSuccessMsg("");
            setErrorMsg("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "policies"
              ? "border-gold-primary text-royal-purple"
              : "border-transparent text-gray-500 hover:text-royal-purple hover:border-gray-300"
          }`}
        >
          <ShieldCheck size={16} />
          Legal & Policies
        </button>
        <button
          onClick={() => {
            setActiveTab("contact");
            setSuccessMsg("");
            setErrorMsg("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 font-bold text-sm border-b-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === "contact"
              ? "border-gold-primary text-royal-purple"
              : "border-transparent text-gray-500 hover:text-royal-purple hover:border-gray-300"
          }`}
        >
          <MapPin size={16} />
          Contact & Locations
        </button>
      </div>

      {/* GENERAL SETTINGS PANEL */}
      {activeTab === "general" && (
        <form onSubmit={handleSaveGeneral} className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-royal-purple title-serif">General Settings</h3>
            <p className="text-xs text-gray-500 mt-1">Configure your branding details, tax parameters, and WhatsApp ordering flow.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Restaurant Brand Name
              </label>
              <input
                type="text"
                required
                value={settings.restaurantName || ""}
                onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Order Phone (WhatsApp Number - Include Country Code)
              </label>
              <input
                type="text"
                required
                value={settings.whatsAppNumber || ""}
                onChange={(e) => setSettings({ ...settings, whatsAppNumber: e.target.value })}
                placeholder="e.g. 919876543210"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                GST / Tax registration Number
              </label>
              <input
                type="text"
                value={settings.gstNumber || ""}
                onChange={(e) => setSettings({ ...settings, gstNumber: e.target.value })}
                placeholder="GSTIN Number"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Order Prefix
              </label>
              <input
                type="text"
                required
                value={settings.orderPrefix || ""}
                onChange={(e) => setSettings({ ...settings, orderPrefix: e.target.value })}
                placeholder="e.g. MHD-"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-gray-100 pt-5">
            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                value={settings.currency || ""}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Tax Percentage (%)
              </label>
              <input
                type="number"
                required
                value={settings.taxes ?? 5}
                onChange={(e) => setSettings({ ...settings, taxes: Number(e.target.value) })}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Delivery Charges (₹)
              </label>
              <input
                type="number"
                required
                value={settings.deliveryCharges ?? 40}
                onChange={(e) => setSettings({ ...settings, deliveryCharges: Number(e.target.value) })}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Min Order Value (₹)
              </label>
              <input
                type="number"
                required
                value={settings.minimumOrder ?? 200}
                onChange={(e) => setSettings({ ...settings, minimumOrder: Number(e.target.value) })}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-5">
            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Logo Image (PNG or JPG format)
              </label>
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-2">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  disabled={uploadingLogo}
                  onChange={handleLogoUpload}
                  className="block w-full text-xs text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-xs file:font-semibold
                    file:bg-royal-purple/10 file:text-royal-purple
                    hover:file:bg-royal-purple/20 cursor-pointer"
                />
                {uploadingLogo && (
                  <span className="text-xs text-gold-primary animate-pulse font-medium">
                    Uploading...
                  </span>
                )}
              </div>
              <input
                type="text"
                value={settings.logo || ""}
                onChange={(e) => setSettings({ ...settings, logo: e.target.value })}
                placeholder="Or paste Logo URL"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                Favicon Image (PNG or JPG format)
              </label>
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center mb-2">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  disabled={uploadingFavicon}
                  onChange={handleFaviconUpload}
                  className="block w-full text-xs text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-xs file:font-semibold
                    file:bg-royal-purple/10 file:text-royal-purple
                    hover:file:bg-royal-purple/20 cursor-pointer"
                />
                {uploadingFavicon && (
                  <span className="text-xs text-gold-primary animate-pulse font-medium">
                    Uploading...
                  </span>
                )}
              </div>
              <input
                type="text"
                value={settings.favicon || ""}
                onChange={(e) => setSettings({ ...settings, favicon: e.target.value })}
                placeholder="Or paste Favicon URL"
                className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
              Footer Description text
            </label>
            <textarea
              required
              rows={3}
              value={settings.footerText || ""}
              onChange={(e) => setSettings({ ...settings, footerText: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-royal text-sm flex items-center gap-2 cursor-pointer"
            >
              {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
              {saving ? "Saving General settings..." : "Save Configuration"}
            </button>
          </div>
        </form>
      )}

      {/* HOMEPAGE LAYOUT CONTENT PANEL */}
      {activeTab === "homepage" && (
        <form onSubmit={handleSaveHomepage} className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-royal-purple title-serif">Homepage Editor</h3>
              <p className="text-xs text-gray-500 mt-1">Configure layout copy, titles and visible sections for the customer homepage.</p>
            </div>
          </div>

          {/* Section Visibility Toggles */}
          {homepage.visibleSections && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <span className="block text-xs font-bold text-royal-purple uppercase tracking-wider">
                Visible Sections Visibility
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.keys(homepage.visibleSections).map((secKey) => (
                  <button
                    type="button"
                    key={secKey}
                    onClick={() => {
                      const updatedVis = {
                        ...homepage.visibleSections,
                        [secKey]: !homepage.visibleSections[secKey],
                      };
                      setHomepage({ ...homepage, visibleSections: updatedVis });
                    }}
                    className={`p-2 border rounded-lg flex items-center justify-between text-xs font-semibold transition-all cursor-pointer ${
                      homepage.visibleSections[secKey]
                        ? "bg-white text-royal-purple border-gold-primary shadow-sm"
                        : "bg-gray-150 text-gray-400 border-gray-200"
                    }`}
                  >
                    <span className="capitalize">{secKey.replace(/Section/g, "")}</span>
                    {homepage.visibleSections[secKey] ? (
                      <Eye size={14} className="text-gold-primary" />
                    ) : (
                      <EyeOff size={14} />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Hero Section settings */}
          {homepage.hero && (
            <div className="border border-gray-100 rounded-xl p-5 space-y-4">
              <h4 className="font-bold text-royal-purple text-sm border-b border-gray-100 pb-2 uppercase tracking-wide">
                Hero Section banner
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Hero Title
                  </label>
                  <input
                    type="text"
                    required
                    value={homepage.hero.title || ""}
                    onChange={(e) => {
                      const hero = { ...homepage.hero, title: e.target.value };
                      setHomepage({ ...homepage, hero });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Hero Subtitle
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={homepage.hero.subtitle || ""}
                    onChange={(e) => {
                      const hero = { ...homepage.hero, subtitle: e.target.value };
                      setHomepage({ ...homepage, hero });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Button Text
                  </label>
                  <input
                    type="text"
                    required
                    value={homepage.hero.buttonText || ""}
                    onChange={(e) => {
                      const hero = { ...homepage.hero, buttonText: e.target.value };
                      setHomepage({ ...homepage, hero });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Button Link
                  </label>
                  <input
                    type="text"
                    required
                    value={homepage.hero.buttonLink || ""}
                    onChange={(e) => {
                      const hero = { ...homepage.hero, buttonLink: e.target.value };
                      setHomepage({ ...homepage, hero });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Our Story Section Configuration */}
          <div className="border border-gold-primary/20 rounded-xl p-5 space-y-6 bg-amber-50/20">
            <div className="flex items-center justify-between border-b border-gold-primary/20 pb-3">
              <div>
                <h4 className="font-bold text-royal-purple text-sm uppercase tracking-wide flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold-primary" />
                  Our Story Section ("Flavours of Magadh")
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">Manage the brand story copy, quote, and images displayed on the homepage.</p>
              </div>
            </div>

            {/* Header & Subtitle */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Badge Tag</label>
                <input
                  type="text"
                  value={homepage.storySection?.badge || "Our Roots"}
                  onChange={(e) => {
                    setHomepage((prev: any) => ({
                      ...prev,
                      storySection: { ...(prev.storySection || {}), badge: e.target.value },
                    }));
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Main Story Title</label>
                <input
                  type="text"
                  value={homepage.storySection?.mainTitle || "Flavours of Magadh"}
                  onChange={(e) => {
                    setHomepage((prev: any) => ({
                      ...prev,
                      storySection: { ...(prev.storySection || {}), mainTitle: e.target.value },
                    }));
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Subtitle Line</label>
                <input
                  type="text"
                  value={homepage.storySection?.subtitle || "A Taste of Home, A Story of the Heart"}
                  onChange={(e) => {
                    setHomepage((prev: any) => ({
                      ...prev,
                      storySection: { ...(prev.storySection || {}), subtitle: e.target.value },
                    }));
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary italic"
                />
              </div>
            </div>

            {/* Story Block 1 */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <h5 className="font-bold text-xs uppercase tracking-wider text-royal-purple">Story Block 1 (A Longing for the Authentic)</h5>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Block 1 Title</label>
                    <input
                      type="text"
                      value={homepage.storySection?.block1?.title || "A Longing for the Authentic"}
                      onChange={(e) => {
                        setHomepage((prev: any) => ({
                          ...prev,
                          storySection: {
                            ...(prev.storySection || {}),
                            block1: { ...(prev.storySection?.block1 || {}), title: e.target.value },
                          },
                        }));
                      }}
                      className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary font-medium"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Paragraphs</label>
                      <button
                        type="button"
                        onClick={() => {
                          const currentParas = homepage.storySection?.block1?.paragraphs || [];
                          setHomepage((prev: any) => ({
                            ...prev,
                            storySection: {
                              ...(prev.storySection || {}),
                              block1: {
                                ...(prev.storySection?.block1 || {}),
                                paragraphs: [...currentParas, ""],
                              },
                            },
                          }));
                        }}
                        className="text-xs text-gold-primary hover:underline font-semibold flex items-center gap-1"
                      >
                        + Add Paragraph
                      </button>
                    </div>
                    {(homepage.storySection?.block1?.paragraphs || []).map((para: string, idx: number) => (
                      <div key={idx} className="flex gap-2 mb-2">
                        <textarea
                          rows={3}
                          value={para}
                          onChange={(e) => {
                            const updatedParas = [...(homepage.storySection?.block1?.paragraphs || [])];
                            updatedParas[idx] = e.target.value;
                            setHomepage((prev: any) => ({
                              ...prev,
                              storySection: {
                                ...(prev.storySection || {}),
                                block1: { ...(prev.storySection?.block1 || {}), paragraphs: updatedParas },
                              },
                            }));
                          }}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                          placeholder={`Paragraph ${idx + 1}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updatedParas = (homepage.storySection?.block1?.paragraphs || []).filter((_: any, i: number) => i !== idx);
                            setHomepage((prev: any) => ({
                              ...prev,
                              storySection: {
                                ...(prev.storySection || {}),
                                block1: { ...(prev.storySection?.block1 || {}), paragraphs: updatedParas },
                              },
                            }));
                          }}
                          className="text-red-500 hover:text-red-700 p-1 self-start"
                          title="Remove paragraph"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Block 1 Image (Mutton Champaran)</label>
                  <div className="h-48 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden relative flex items-center justify-center">
                    {homepage.storySection?.block1?.image ? (
                      <img src={homepage.storySection.block1.image} alt="Block 1" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-xs text-gray-400">No image uploaded</span>
                    )}
                    {uploadingBlock1Image && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-semibold">
                        Uploading...
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    disabled={uploadingBlock1Image}
                    onChange={handleStoryBlock1ImageUpload}
                    className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-royal-purple/10 file:text-royal-purple hover:file:bg-royal-purple/20 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Story Block 2 */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b pb-2">
                <h5 className="font-bold text-xs uppercase tracking-wider text-royal-purple">Story Block 2 (Father / Deepak Gupta & Mission)</h5>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 space-y-3 order-2 lg:order-1">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Block 2 Image (Chef / Founder Image)</label>
                  <div className="h-48 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden relative flex items-center justify-center">
                    {homepage.storySection?.block2?.image ? (
                      <img src={homepage.storySection.block2.image} alt="Block 2" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-xs text-gray-400">No image uploaded</span>
                    )}
                    {uploadingBlock2Image && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-semibold">
                        Uploading...
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg"
                    disabled={uploadingBlock2Image}
                    onChange={handleStoryBlock2ImageUpload}
                    className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-royal-purple/10 file:text-royal-purple hover:file:bg-royal-purple/20 cursor-pointer"
                  />
                </div>

                <div className="lg:col-span-7 space-y-4 order-1 lg:order-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Quote</label>
                      <input
                        type="text"
                        value={homepage.storySection?.block2?.quote || "Achha khana pehchanna bhi ek kala hai"}
                        onChange={(e) => {
                          setHomepage((prev: any) => ({
                            ...prev,
                            storySection: {
                              ...(prev.storySection || {}),
                              block2: { ...(prev.storySection?.block2 || {}), quote: e.target.value },
                            },
                          }));
                        }}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary italic"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Quote Author</label>
                      <input
                        type="text"
                        value={homepage.storySection?.block2?.quoteAuthor || "Mr. Deepak Gupta"}
                        onChange={(e) => {
                          setHomepage((prev: any) => ({
                            ...prev,
                            storySection: {
                              ...(prev.storySection || {}),
                              block2: { ...(prev.storySection?.block2 || {}), quoteAuthor: e.target.value },
                            },
                          }));
                        }}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Paragraphs</label>
                      <button
                        type="button"
                        onClick={() => {
                          const currentParas = homepage.storySection?.block2?.paragraphs || [];
                          setHomepage((prev: any) => ({
                            ...prev,
                            storySection: {
                              ...(prev.storySection || {}),
                              block2: {
                                ...(prev.storySection?.block2 || {}),
                                paragraphs: [...currentParas, ""],
                              },
                            },
                          }));
                        }}
                        className="text-xs text-gold-primary hover:underline font-semibold flex items-center gap-1"
                      >
                        + Add Paragraph
                      </button>
                    </div>
                    {(homepage.storySection?.block2?.paragraphs || []).map((para: string, idx: number) => (
                      <div key={idx} className="flex gap-2 mb-2">
                        <textarea
                          rows={3}
                          value={para}
                          onChange={(e) => {
                            const updatedParas = [...(homepage.storySection?.block2?.paragraphs || [])];
                            updatedParas[idx] = e.target.value;
                            setHomepage((prev: any) => ({
                              ...prev,
                              storySection: {
                                ...(prev.storySection || {}),
                                block2: { ...(prev.storySection?.block2 || {}), paragraphs: updatedParas },
                              },
                            }));
                          }}
                          className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                          placeholder={`Paragraph ${idx + 1}`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updatedParas = (homepage.storySection?.block2?.paragraphs || []).filter((_: any, i: number) => i !== idx);
                            setHomepage((prev: any) => ({
                              ...prev,
                              storySection: {
                                ...(prev.storySection || {}),
                                block2: { ...(prev.storySection?.block2 || {}), paragraphs: updatedParas },
                              },
                            }));
                          }}
                          className="text-red-500 hover:text-red-700 p-1 self-start"
                          title="Remove paragraph"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mission Section */}
          {homepage.mission && (
            <div className="border border-gray-100 rounded-xl p-5 space-y-4">
              <h4 className="font-bold text-royal-purple text-sm border-b border-gray-100 pb-2 uppercase tracking-wide">
                Mission Statement
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Mission Header Title
                  </label>
                  <input
                    type="text"
                    required
                    value={homepage.mission.title || ""}
                    onChange={(e) => {
                      const mission = { ...homepage.mission, title: e.target.value };
                      setHomepage({ ...homepage, mission });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Mission Tagline Subtitle
                  </label>
                  <input
                    type="text"
                    required
                    value={homepage.mission.subtitle || ""}
                    onChange={(e) => {
                      const mission = { ...homepage.mission, subtitle: e.target.value };
                      setHomepage({ ...homepage, mission });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Chef section content */}
          {homepage.chefSection && (
            <div className="border border-gray-100 rounded-xl p-5 space-y-4">
              <h4 className="font-bold text-royal-purple text-sm border-b border-gray-100 pb-2 uppercase tracking-wide">
                Chef Section configuration
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Chef Section Title
                  </label>
                  <input
                    type="text"
                    required
                    value={homepage.chefSection.title || ""}
                    onChange={(e) => {
                      const chefSection = { ...homepage.chefSection, title: e.target.value };
                      setHomepage({ ...homepage, chefSection });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Chef Badge Label
                  </label>
                  <input
                    type="text"
                    required
                    value={homepage.chefSection.badge || ""}
                    onChange={(e) => {
                      const chefSection = { ...homepage.chefSection, badge: e.target.value };
                      setHomepage({ ...homepage, chefSection });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Chef Description / History Copy
                  </label>
                  <textarea
                    rows={3}
                    value={homepage.chefSection.description || ""}
                    onChange={(e) => {
                      const chefSection = { ...homepage.chefSection, description: e.target.value };
                      setHomepage({ ...homepage, chefSection });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {homepage.socialGallery && (
            <div className="border border-gray-100 rounded-xl p-5 space-y-4">
              <h4 className="font-bold text-royal-purple text-sm border-b border-gray-100 pb-2 uppercase tracking-wide">
                Instagram Collage Images
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Section Title
                  </label>
                  <input
                    type="text"
                    value={homepage.socialGallery.title || ""}
                    onChange={(e) => {
                      const socialGallery = { ...homepage.socialGallery, title: e.target.value };
                      setHomepage({ ...homepage, socialGallery });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Follow Link
                  </label>
                  <input
                    type="text"
                    value={homepage.socialGallery.followLink || ""}
                    onChange={(e) => {
                      const socialGallery = { ...homepage.socialGallery, followLink: e.target.value };
                      setHomepage({ ...homepage, socialGallery });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Follow Label
                  </label>
                  <input
                    type="text"
                    value={homepage.socialGallery.followLabel || ""}
                    onChange={(e) => {
                      const socialGallery = { ...homepage.socialGallery, followLabel: e.target.value };
                      setHomepage({ ...homepage, socialGallery });
                    }}
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 5 }).map((_, index) => {
                  const imageUrl = homepage.socialGallery.images?.[index] || "";
                  return (
                    <div key={index} className="rounded-xl border border-gray-200 p-3 bg-gray-50 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-royal-purple uppercase tracking-wider">Image {index + 1}</span>
                        {uploadingHomepageImageIndex === index && (
                          <span className="text-xs text-gold-primary animate-pulse font-medium">Uploading...</span>
                        )}
                      </div>
                      <div className="aspect-[4/3] rounded-lg bg-white border border-gray-200 overflow-hidden flex items-center justify-center">
                        {imageUrl ? (
                          <img src={imageUrl} alt={`Homepage gallery ${index + 1}`} className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-xs text-gray-400">No image selected</span>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/png, image/jpeg, image/jpg"
                        disabled={uploadingHomepageImageIndex === index}
                        onChange={(e) => handleHomepageImageUpload(index, e)}
                        className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-royal-purple/10 file:text-royal-purple hover:file:bg-royal-purple/20 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={imageUrl}
                        onChange={(e) => {
                          const images = [...(homepage.socialGallery.images || [])];
                          images[index] = e.target.value;
                          const socialGallery = { ...homepage.socialGallery, images };
                          setHomepage({ ...homepage, socialGallery });
                        }}
                        placeholder="Or paste image URL"
                        className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-royal text-sm flex items-center gap-2 cursor-pointer"
            >
              {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
              {saving ? "Saving Homepage configs..." : "Save Page Content"}
            </button>
          </div>
        </form>
      )}

      {/* ABOUT PAGE CONTENT PANEL */}
      {activeTab === "about" && (
        <form onSubmit={handleSaveAbout} className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-royal-purple title-serif">About Page Editor</h3>
              <p className="text-xs text-gray-500 mt-1">Full administrative control over titles, imagery, quality badges, narratives, founder quotes, and CTA copy on the About page.</p>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="btn-royal text-xs flex items-center gap-2 cursor-pointer py-2 px-4"
            >
              {saving ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
              {saving ? "Saving..." : "Save About Page"}
            </button>
          </div>

          {/* 1. Hero & Title Section */}
          <div className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <h4 className="font-bold text-royal-purple text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
              1. Hero Title & Kitchen Artwork
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Main Page Heading
                </label>
                <input
                  type="text"
                  value={aboutConfig.heading || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, heading: e.target.value })}
                  placeholder="e.g. Delicacies Just Like Home"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Kitchen Artwork Image (PNG / JPG / WEBP / SVG)
                </label>
                <div className="flex gap-3 items-center mb-2">
                  {aboutConfig.cookingIllustration && (
                    <div className="w-12 h-12 rounded-lg border border-gold-primary/40 overflow-hidden bg-gray-900 shrink-0 relative">
                      <img
                        src={aboutConfig.cookingIllustration}
                        alt="Kitchen Artwork Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAboutImageUpload("cookingIllustration", e)}
                      className="block w-full text-xs text-gray-500 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-royal-purple/10 file:text-royal-purple cursor-pointer"
                    />
                    {uploadingAboutImage === "cookingIllustration" && (
                      <span className="text-[11px] text-gold-primary animate-pulse font-medium">Uploading image...</span>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={aboutConfig.cookingIllustration || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, cookingIllustration: e.target.value })}
                  placeholder="Image URL or Base64"
                  className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-gold-primary font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Sub-heading Quote Text
                </label>
                <textarea
                  rows={2}
                  value={aboutConfig.subHeading || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, subHeading: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                />
              </div>
            </div>
          </div>

          {/* 2. Promise Badges */}
          <div className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <h4 className="font-bold text-royal-purple text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
              2. Kitchen Promise Badges & Hero Caption
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Badge 1 */}
              <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
                <span className="text-[10px] font-bold text-gold-primary uppercase">Badge 1</span>
                <input
                  type="text"
                  value={aboutConfig.badge1Title || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, badge1Title: e.target.value })}
                  placeholder="Title (e.g. NO PALM OIL)"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
                <input
                  type="text"
                  value={aboutConfig.badge1Sub || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, badge1Sub: e.target.value })}
                  placeholder="Subtitle"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
              </div>
              {/* Badge 2 */}
              <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
                <span className="text-[10px] font-bold text-gold-primary uppercase">Badge 2</span>
                <input
                  type="text"
                  value={aboutConfig.badge2Title || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, badge2Title: e.target.value })}
                  placeholder="Title (e.g. NO MAIDA)"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
                <input
                  type="text"
                  value={aboutConfig.badge2Sub || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, badge2Sub: e.target.value })}
                  placeholder="Subtitle"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
              </div>
              {/* Badge 3 */}
              <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
                <span className="text-[10px] font-bold text-gold-primary uppercase">Badge 3</span>
                <input
                  type="text"
                  value={aboutConfig.badge3Title || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, badge3Title: e.target.value })}
                  placeholder="Title (e.g. NO PRESERVATIVES)"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
                <input
                  type="text"
                  value={aboutConfig.badge3Sub || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, badge3Sub: e.target.value })}
                  placeholder="Subtitle"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-royal-purple mb-1">
                Hero Bottom Caption
              </label>
              <textarea
                rows={2}
                value={aboutConfig.captionText || ""}
                onChange={(e) => setAboutConfig({ ...aboutConfig, captionText: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>
          </div>

          {/* 3. Clay Pot Dum Cooking Banner Showcase */}
          <div className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <h4 className="font-bold text-royal-purple text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
              3. Slow Cooked Handi Dum Showcase Banner
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Banner Section Title
                </label>
                <input
                  type="text"
                  value={aboutConfig.bannerTitle || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, bannerTitle: e.target.value })}
                  placeholder="e.g. Clay Pot Dum Cooking – to go back in time"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Overlay Badge Subtitle
                </label>
                <input
                  type="text"
                  value={aboutConfig.bannerSubTitle || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, bannerSubTitle: e.target.value })}
                  placeholder="e.g. Sealed with Wheat Dough & Slow Woodfire"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Banner Image (PNG / JPG / WEBP / SVG)
                </label>
                <div className="flex gap-3 items-center mb-2">
                  {aboutConfig.bannerImage && (
                    <div className="w-24 h-12 rounded-lg border border-gold-primary/40 overflow-hidden bg-gray-900 shrink-0 relative">
                      <img
                        src={aboutConfig.bannerImage}
                        alt="Banner Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleAboutImageUpload("bannerImage", e)}
                      className="block w-full text-xs text-gray-500 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-royal-purple/10 file:text-royal-purple cursor-pointer"
                    />
                    {uploadingAboutImage === "bannerImage" && (
                      <span className="text-[11px] text-gold-primary animate-pulse font-medium">Uploading banner...</span>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  value={aboutConfig.bannerImage || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, bannerImage: e.target.value })}
                  placeholder="Banner Image URL or Base64"
                  className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-xs font-mono"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Narrative Text Below Banner
                </label>
                <textarea
                  rows={2}
                  value={aboutConfig.bannerNarrative || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, bannerNarrative: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 4. Why We Do This */}
          <div className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <h4 className="font-bold text-royal-purple text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
              4. "Why We Do This" Section
            </h4>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={aboutConfig.whyWeDoThisTitle || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, whyWeDoThisTitle: e.target.value })}
                  placeholder="e.g. Why We Do This"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Heartfelt Narrative
                </label>
                <textarea
                  rows={3}
                  value={aboutConfig.whyWeDoThisContent || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, whyWeDoThisContent: e.target.value })}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 5. Mission & Vision */}
          <div className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <h4 className="font-bold text-royal-purple text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
              5. Mission & Vision Cards
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
                <span className="text-[10px] font-bold text-gold-primary uppercase">Our Mission</span>
                <input
                  type="text"
                  value={aboutConfig.mission?.title || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, mission: { ...(aboutConfig.mission || {}), title: e.target.value } })}
                  placeholder="Mission Title"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
                <textarea
                  rows={2}
                  value={aboutConfig.mission?.description || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, mission: { ...(aboutConfig.mission || {}), description: e.target.value } })}
                  placeholder="Mission Description"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
              </div>

              <div className="p-3 bg-white rounded-lg border border-gray-200 space-y-2">
                <span className="text-[10px] font-bold text-gold-primary uppercase">Royal Vision</span>
                <input
                  type="text"
                  value={aboutConfig.vision?.title || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, vision: { ...(aboutConfig.vision || {}), title: e.target.value } })}
                  placeholder="Vision Title"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
                <textarea
                  rows={2}
                  value={aboutConfig.vision?.description || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, vision: { ...(aboutConfig.vision || {}), description: e.target.value } })}
                  placeholder="Vision Description"
                  className="w-full bg-gray-50 border border-gray-200 rounded py-1 px-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* 6. Founder Spotlight */}
          <div className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <h4 className="font-bold text-royal-purple text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
              6. Founder & Patron Spotlight
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Founder Name
                </label>
                <input
                  type="text"
                  value={aboutConfig.founder?.name || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, founder: { ...(aboutConfig.founder || {}), name: e.target.value } })}
                  placeholder="e.g. Maharaj Kumar"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Founder Role
                </label>
                <input
                  type="text"
                  value={aboutConfig.founder?.role || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, founder: { ...(aboutConfig.founder || {}), role: e.target.value } })}
                  placeholder="e.g. Founder & Master Patron"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Founder Photo (PNG / JPG)
                </label>
                <div className="flex gap-2 items-center mb-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleAboutImageUpload("founder.photo", e)}
                    className="block w-full text-xs text-gray-500 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-royal-purple/10 file:text-royal-purple cursor-pointer"
                  />
                  {uploadingAboutImage === "founder.photo" && (
                    <span className="text-xs text-gold-primary animate-pulse font-medium">Uploading...</span>
                  )}
                </div>
                <input
                  type="text"
                  value={aboutConfig.founder?.photo || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, founder: { ...(aboutConfig.founder || {}), photo: e.target.value } })}
                  placeholder="Photo URL"
                  className="w-full bg-white border border-gray-200 rounded-lg py-1.5 px-3 text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Founder Quote
                </label>
                <textarea
                  rows={2}
                  value={aboutConfig.founder?.quote || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, founder: { ...(aboutConfig.founder || {}), quote: e.target.value } })}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Founder Bio
                </label>
                <textarea
                  rows={2}
                  value={aboutConfig.founder?.bio || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, founder: { ...(aboutConfig.founder || {}), bio: e.target.value } })}
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
            </div>
          </div>

          {/* 7. Call To Action Banner */}
          <div className="border border-gray-100 rounded-xl p-5 space-y-4 bg-gray-50/50">
            <h4 className="font-bold text-royal-purple text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
              7. Bottom Call To Action (CTA)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  CTA Title
                </label>
                <input
                  type="text"
                  value={aboutConfig.cta?.title || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, cta: { ...(aboutConfig.cta || {}), title: e.target.value } })}
                  placeholder="e.g. Experience Royal Flavours Today"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  CTA Subtitle
                </label>
                <input
                  type="text"
                  value={aboutConfig.cta?.subtitle || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, cta: { ...(aboutConfig.cta || {}), subtitle: e.target.value } })}
                  placeholder="Subtitle"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Button Text
                </label>
                <input
                  type="text"
                  value={aboutConfig.cta?.buttonText || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, cta: { ...(aboutConfig.cta || {}), buttonText: e.target.value } })}
                  placeholder="e.g. Explore Menu"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple mb-1">
                  Button Link
                </label>
                <input
                  type="text"
                  value={aboutConfig.cta?.buttonLink || ""}
                  onChange={(e) => setAboutConfig({ ...aboutConfig, cta: { ...(aboutConfig.cta || {}), buttonLink: e.target.value } })}
                  placeholder="e.g. /menu"
                  className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-royal text-sm flex items-center gap-2 cursor-pointer"
            >
              {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
              {saving ? "Saving About Settings..." : "Save About Page Content"}
            </button>
          </div>
        </form>
      )}

      {/* SOCIAL CONNECTIONS PANEL */}
      {activeTab === "social" && (
        <form onSubmit={handleSaveSocial} className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-royal-purple title-serif">Social Link Connections</h3>
            <p className="text-xs text-gray-500 mt-1">Provide redirection urls for restaurant social media profiles and channels.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Instagram */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  Instagram URL
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showInstagram ?? true}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showInstagram: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.instagram || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            {/* Facebook */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  Facebook URL
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showFacebook ?? true}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showFacebook: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.facebook || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            {/* WhatsApp */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  WhatsApp Chat Link
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showWhatsapp ?? true}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showWhatsapp: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.whatsapp || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, whatsapp: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            {/* YouTube */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  YouTube Channel URL
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showYoutube ?? false}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showYoutube: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.youtube || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            {/* Twitter */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  Twitter / X URL
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showTwitter ?? false}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showTwitter: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.twitter || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            {/* LinkedIn */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  LinkedIn Page
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showLinkedIn ?? false}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showLinkedIn: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.linkedIn || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, linkedIn: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            {/* Threads */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  Threads URL
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showThreads ?? false}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showThreads: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.threads || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, threads: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>

            {/* Pinterest */}
            <div className="space-y-2 border border-gray-150 p-4 rounded-xl bg-gray-50/50">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                  Pinterest URL
                </label>
                <label className="flex items-center gap-1.5 text-xs text-royal-purple cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={socialLinks.showPinterest ?? false}
                    onChange={(e) => setSocialLinks({ ...socialLinks, showPinterest: e.target.checked })}
                    className="rounded border-gray-300 text-gold-primary focus:ring-gold-primary h-3.5 w-3.5 cursor-pointer"
                  />
                  <span>Display on Footer</span>
                </label>
              </div>
              <input
                type="text"
                value={socialLinks.pinterest || ""}
                onChange={(e) => setSocialLinks({ ...socialLinks, pinterest: e.target.value })}
                className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-royal text-sm flex items-center gap-2 cursor-pointer"
            >
              {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
              {saving ? "Saving channels..." : "Save Connections"}
            </button>
          </div>
        </form>
      )}

      {/* LEGAL & POLICIES PANEL */}
      {activeTab === "policies" && (
        <form onSubmit={handleSaveGeneral} className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-royal-purple title-serif">Privacy Policy & Terms Settings</h3>
            <p className="text-xs text-gray-500 mt-1">Manage public Legal Policies and Terms & Conditions displayed to visitors and customers.</p>
          </div>

          <div className="space-y-6">
            {/* Privacy Policy */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                Privacy Policy Content
              </label>
              <p className="text-xs text-gray-400">This content is dynamically rendered on the public /privacy page.</p>
              <textarea
                rows={7}
                value={settings.privacyPolicy || ""}
                onChange={(e) => setSettings({ ...settings, privacyPolicy: e.target.value })}
                placeholder="Enter privacy policy text..."
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary leading-relaxed"
              />
            </div>

            {/* Terms & Conditions */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider">
                Terms & Conditions Content
              </label>
              <p className="text-xs text-gray-400">This content is dynamically rendered on the public /terms page.</p>
              <textarea
                rows={7}
                value={settings.termsAndConditions || ""}
                onChange={(e) => setSettings({ ...settings, termsAndConditions: e.target.value })}
                placeholder="Enter terms and conditions text..."
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary leading-relaxed"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-royal text-sm flex items-center gap-2 cursor-pointer"
            >
              {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
              {saving ? "Saving policies..." : "Save Policies"}
            </button>
          </div>
        </form>
      )}

      {/* CONTACT & LOCATIONS PANEL */}
      {activeTab === "contact" && (
        <div className="space-y-6">
          {/* General Contact Config Form */}
          <form onSubmit={handleSaveContact} className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-royal-purple title-serif">Contact Information</h3>
              <p className="text-xs text-gray-500 mt-1">Configure your main contact number, email, address, and embedded maps.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  General Phone
                </label>
                <input
                  type="text"
                  required
                  value={contact.phone || ""}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  required
                  value={contact.whatsApp || ""}
                  onChange={(e) => setContact({ ...contact, whatsApp: e.target.value })}
                  placeholder="e.g. 919876543210"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  General Email Address
                </label>
                <input
                  type="email"
                  required
                  value={contact.email || ""}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  placeholder="concierge@flavours-mahadev.com"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  Google Maps Embed URL
                </label>
                <input
                  type="text"
                  required
                  value={contact.googleMapUrl || ""}
                  onChange={(e) => setContact({ ...contact, googleMapUrl: e.target.value })}
                  placeholder="Google maps iframe src URL"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
                <p className="text-[11px] text-gray-500 mt-1">Supports Google Maps place link, share URL, full iframe code, or direct embed link.</p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  Store Display Address
                </label>
                <textarea
                  required
                  rows={2}
                  value={contact.address || ""}
                  onChange={(e) => setContact({ ...contact, address: e.target.value })}
                  placeholder="Plot No. 42, Civil Lines, Varanasi"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary focus:bg-white"
                />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-5">
              <span className="block text-xs font-bold text-royal-purple uppercase tracking-wider mb-3">
                Working Hours
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Weekdays</label>
                  <input
                    type="text"
                    required
                    value={contact.workingHours?.weekdays || ""}
                    onChange={(e) =>
                      setContact({
                        ...contact,
                        workingHours: { ...(contact.workingHours || {}), weekdays: e.target.value },
                      })
                    }
                    placeholder="11:00 AM - 11:00 PM"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Saturdays</label>
                  <input
                    type="text"
                    required
                    value={contact.workingHours?.saturday || ""}
                    onChange={(e) =>
                      setContact({
                        ...contact,
                        workingHours: { ...(contact.workingHours || {}), saturday: e.target.value },
                      })
                    }
                    placeholder="12:00 PM - 12:00 AM"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Sundays</label>
                  <input
                    type="text"
                    required
                    value={contact.workingHours?.sunday || ""}
                    onChange={(e) =>
                      setContact({
                        ...contact,
                        workingHours: { ...(contact.workingHours || {}), sunday: e.target.value },
                      })
                    }
                    placeholder="12:00 PM - 10:00 PM"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-5">
              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  Emergency hotline
                </label>
                <input
                  type="text"
                  value={contact.emergencyNumber || ""}
                  onChange={(e) => setContact({ ...contact, emergencyNumber: e.target.value })}
                  placeholder="+91 98765 43211"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-purple uppercase tracking-wider mb-1.5">
                  Customer Care
                </label>
                <input
                  type="text"
                  value={contact.customerCare || ""}
                  onChange={(e) => setContact({ ...contact, customerCare: e.target.value })}
                  placeholder="+91 98765 43212"
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="btn-royal text-sm flex items-center gap-2 cursor-pointer"
              >
                {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                {saving ? "Saving Contact settings..." : "Save Contact Info"}
              </button>
            </div>
          </form>

          {/* STORE LOCATIONS LIST SECTION */}
          <div className="bg-white rounded-xl border border-gray-150 p-6 shadow-sm space-y-6">
            <div className="border-b border-gray-100 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-royal-purple title-serif">Store Locations</h3>
                <p className="text-xs text-gray-500 mt-1">Manage delivery locations, addresses, and delivery radius coverages.</p>
              </div>

              {!showLocationForm && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLocation(null);
                    setLocationForm({ name: "", address: "", deliveryRadius: 10, active: true });
                    setShowLocationForm(true);
                  }}
                  className="btn-gold text-xs flex items-center gap-1.5 py-2 px-4 cursor-pointer"
                >
                  <Plus size={14} /> Add New Location
                </button>
              )}
            </div>

            {/* LOCATION ADD/EDIT FORM */}
            {showLocationForm && (
              <form onSubmit={handleSaveLocation} className="bg-gray-50 border border-gray-200 p-5 rounded-xl space-y-4 animate-in slide-in-from-top duration-200">
                <h4 className="text-xs font-bold text-royal-purple uppercase tracking-wider border-b border-gray-200 pb-2">
                  {editingLocation ? "Edit Store Location" : "Create New Store Location"}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Location Name</label>
                    <input
                      type="text"
                      required
                      value={locationForm.name}
                      onChange={(e) => setLocationForm({ ...locationForm, name: e.target.value })}
                      placeholder="e.g. Varanasi Central"
                      className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Delivery Radius (km)</label>
                    <input
                      type="number"
                      required
                      value={locationForm.deliveryRadius}
                      onChange={(e) => setLocationForm({ ...locationForm, deliveryRadius: Number(e.target.value) })}
                      placeholder="e.g. 10"
                      className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Active Status</label>
                    <select
                      value={locationForm.active ? "true" : "false"}
                      onChange={(e) => setLocationForm({ ...locationForm, active: e.target.value === "true" })}
                      className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary cursor-pointer"
                    >
                      <option value="true">Active & Visible</option>
                      <option value="false">Inactive / Hidden</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Full Location Address</label>
                  <input
                    type="text"
                    required
                    value={locationForm.address}
                    onChange={(e) => setLocationForm({ ...locationForm, address: e.target.value })}
                    placeholder="Plot No. 42, Civil Lines, Varanasi"
                    className="w-full bg-white border border-gray-200 rounded-lg py-2 px-3 text-sm focus:outline-none focus:ring-1 focus:ring-gold-primary"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowLocationForm(false);
                      setEditingLocation(null);
                    }}
                    className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-royal-purple cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-royal text-xs flex items-center gap-1.5 py-2 px-4 cursor-pointer"
                  >
                    {saving ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
                    {editingLocation ? "Update Location" : "Save Location"}
                  </button>
                </div>
              </form>
            )}

            {/* LOCATIONS LIST TABLE */}
            <div className="overflow-x-auto border border-gray-150 rounded-xl">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50 text-royal-purple font-semibold">
                  <tr>
                    <th className="px-6 py-3 text-left tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left tracking-wider">Address</th>
                    <th className="px-6 py-3 text-left tracking-wider">Delivery Radius</th>
                    <th className="px-6 py-3 text-center tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-150 text-gray-700">
                  {locations.length > 0 ? (
                    locations.map((loc) => (
                      <tr key={loc._id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4 font-bold text-royal-purple">{loc.name}</td>
                        <td className="px-6 py-4">{loc.address}</td>
                        <td className="px-6 py-4 font-medium text-gray-500">{loc.deliveryRadius} km</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                            loc.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                          }`}>
                            {loc.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLocation(loc);
                              setLocationForm({
                                name: loc.name,
                                address: loc.address,
                                deliveryRadius: loc.deliveryRadius || 10,
                                active: loc.active ?? true,
                              });
                              setShowLocationForm(true);
                            }}
                            className="text-gold-primary hover:text-gold-primary/80 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Edit2 size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLocation(loc._id)}
                            className="text-red-600 hover:text-red-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                        No store locations defined yet. Click "Add New Location" above to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100vh-10rem)] items-center justify-center">
          <div className="text-center">
            <RefreshCw className="animate-spin h-8 w-8 mx-auto text-gold-primary" />
            <p className="mt-3 text-sm text-gray-500 font-medium">Loading settings...</p>
          </div>
        </div>
      }
    >
      <AdminSettingsContent />
    </Suspense>
  );
}
