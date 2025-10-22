"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

// -------------------- Cloudinary Upload Helper --------------------
const uploadImageToCloudinary = async (file) => {
  const CLOUD_NAME = "dcodr4vfd";
  const UPLOAD_PRESET = "7ai-Upload";

  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: form }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Upload failed");
  return data.secure_url;
};

// -------------------- HeroForm Component --------------------
const HeroForm = () => {
  const { createHero, getHero, updateHero, deleteHero } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    heroimg: "",
    title: "",
    description: "",
    buttons: { btnname: "", btnLink: "" },
    icons: [{ iconimg: "", iconDescription: "" }],
  });

  const [mode, setMode] = useState(""); // "create" or "update"
  const [showForm, setShowForm] = useState(false);
  const [heroData, setHeroData] = useState([]); // all hero entries
  const [loading, setLoading] = useState(false);
  const myRef = useRef(false);

  // -------------------- Initial fetch (run once) --------------------
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getHero();
        setHeroData(res || []);
        toast.success("Hero data fetched successfully!");
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch hero data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reload helper (used after create/update/delete)
  const reloadData = async () => {
    setLoading(true);
    try {
      const res = await getHero();
      setHeroData(res || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to reload hero data");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Upload handler (Cloudinary) --------------------
  // type: "heroimg" or "icon"
  const handleUpload = async (file, type, index = null) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);

      if (type === "heroimg") {
        setFormData((prev) => ({ ...prev, heroimg: url }));
      } else if (type === "icon") {
        setFormData((prev) => {
          const icons = Array.isArray(prev.icons) ? [...prev.icons] : [];
          // ensure index exists
          while (icons.length <= index)
            icons.push({ iconimg: "", iconDescription: "" });
          icons[index] = { ...icons[index], iconimg: url };
          return { ...prev, icons };
        });
      }

      toast.success("Image uploaded and URL set.");
    } catch (err) {
      console.error(err);
      toast.error("Image upload failed.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Create / Update / Delete --------------------
  const createHandler = async () => {
    setLoading(true);
    try {
      await createHero(formData);
      toast.success("Hero created successfully!");
      setShowForm(false);
      // reset form
      setFormData({
        heroimg: "",
        title: "",
        description: "",
        buttons: { btnname: "", btnLink: "" },
        icons: [{ iconimg: "", iconDescription: "" }],
      });
      await reloadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to create Hero.");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async () => {
    if (!formData?._id) return toast.error("No Hero selected to update!");
    setLoading(true);
    try {
      // Note: your AppContext originally used updateHero(formData, id)
      // If your AppContext expects (id, formData), change the call accordingly.
      await updateHero(formData, formData._id);
      toast.success("Hero updated successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update Hero.");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async () => {
    if (!formData?._id) return toast.error("No Hero selected!");
    if (!confirm("Are you sure you want to delete this Hero?")) return;
    setLoading(true);
    try {
      await deleteHero(formData._id);
      toast.success("Hero deleted successfully!");
      // reset
      setFormData({
        heroimg: "",
        title: "",
        description: "",
        buttons: { btnname: "", btnLink: "" },
        icons: [{ iconimg: "", iconDescription: "" }],
      });
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete Hero.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Icons helpers --------------------
  const addIcon = () => {
    setFormData((prev) => ({
      ...prev,
      icons: [...(prev.icons || []), { iconimg: "", iconDescription: "" }],
    }));
  };

  const removeIcon = (index) => {
    setFormData((prev) => {
      const icons = (prev.icons || []).filter((_, i) => i !== index);
      return { ...prev, icons };
    });
  };

  // -------------------- Loading spinner UI --------------------
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500" />
      </div>
    );
  }

  // -------------------- Render --------------------
  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Hero</h1>

        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                heroimg: "",
                title: "",
                description: "",
                buttons: { btnname: "", btnLink: "" },
                icons: [{ iconimg: "", iconDescription: "" }],
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              if (!heroData || !heroData[0]) {
                toast.error("No Hero data!");
                return;
              }
              setMode("update");
              // pick first item to edit (same pattern as you used earlier)
              setFormData(heroData[0]);
              setShowForm(true);
            }}
          >
            Update
          </button>

          {mode === "update" && (
            <button
              onClick={deleteHandler}
              className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl"
          >
            {/* Hero Image: Upload button + URL field (stacked) + Preview */}
            <div className="flex flex-col gap-2">
              <label className="text-white font-medium">Hero Image</label>

              {/* Upload button */}
              <div className="flex  gap-4 items-center">
                <label className="inline-block w-32">
                  <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                    Upload File
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(e.target.files[0], "heroimg")}
                    className="hidden"
                  />
                </label>

                {/* URL field (editable) */}
                <input
                  type="text"
                  value={formData.heroimg || ""}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, heroimg: e.target.value }))
                  }
                  placeholder="Image URL will appear here..."
                  className="w-full p-2 border border-gray-300 rounded-lg"
                />
              </div>

              {/* Preview */}
              {formData.heroimg ? (
                <img
                  src={formData.heroimg}
                  alt="Hero Preview"
                  className="w-40 h-40 object-cover border rounded mt-2"
                />
              ) : (
                <div className="text-gray-300 mt-1">No preview</div>
              )}
            </div>

            {/* Title */}
            <div className="flex flex-col gap-2">
              <label className="text-white font-medium">Title</label>
              <input
                type="text"
                placeholder="Hero Title"
                value={formData.title || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, title: e.target.value }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2">
              <label className="text-white font-medium">Description</label>
              <textarea
                placeholder="Hero Description"
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Button fields */}
            <div className="flex flex-col gap-2">
              <label className="text-white font-medium">Button</label>
              <input
                type="text"
                placeholder="Button Name"
                value={(formData.buttons && formData.buttons.btnname) || ""}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    buttons: { ...(p.buttons || {}), btnname: e.target.value },
                  }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
              <input
                type="text"
                placeholder="Button Link"
                value={(formData.buttons && formData.buttons.btnLink) || ""}
                onChange={(e) =>
                  setFormData((p) => ({
                    ...p,
                    buttons: { ...(p.buttons || {}), btnLink: e.target.value },
                  }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Icons: each icon block has Upload button + URL field + Preview + Description */}
            <div>
              <label className="text-white font-medium mb-2 block">Icons</label>

              {(formData.icons || []).map((icon, index) => (
                <div
                  key={index}
                  className="mb-4 p-3 border rounded-lg border-gray-700"
                >
                  {/* Upload Button */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2 items-center">
                      <label className="inline-block w-35">
                        <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                          Upload Icon
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleUpload(e.target.files[0], "icon", index)
                          }
                          className="hidden"
                        />
                      </label>

                      {/* URL field */}
                      <input
                        type="text"
                        value={icon.iconimg || ""}
                        onChange={(e) =>
                          setFormData((p) => {
                            const icons = [...(p.icons || [])];
                            icons[index] = {
                              ...(icons[index] || {}),
                              iconimg: e.target.value,
                            };
                            return { ...p, icons };
                          })
                        }
                        placeholder="Icon image URL"
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    {/* Preview */}
                    {icon.iconimg ? (
                      <img
                        src={icon.iconimg}
                        alt={`Icon ${index} Preview`}
                        className="w-20 h-20 object-cover border rounded mt-2"
                      />
                    ) : (
                      <div className="text-gray-300 mt-1">No preview</div>
                    )}

                    {/* Description */}
                    <input
                      type="text"
                      placeholder="Icon Description"
                      value={icon.iconDescription || ""}
                      onChange={(e) =>
                        setFormData((p) => {
                          const icons = [...(p.icons || [])];
                          icons[index] = {
                            ...(icons[index] || {}),
                            iconDescription: e.target.value,
                          };
                          return { ...p, icons };
                        })
                      }
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                  </div>

                  {/* Controls */}
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={addIcon}
                      className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                    >
                      +
                    </button>
                    {(formData.icons || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeIcon(index)}
                        className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Submit + Close */}
            <div className="flex gap-3 mt-5">
              <button
                type="button"
                onClick={mode === "create" ? createHandler : updateHandler}
                className="bg-white text-gray-800 font-bold w-32 py-2 px-5 rounded-xl"
              >
                {mode === "create" ? "Create" : "Update"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-500 text-white font-bold w-32 py-2 px-5 rounded-xl"
              >
                Close
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default HeroForm;
