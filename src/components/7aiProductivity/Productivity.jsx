"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "../../appContext/AppContext";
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

// -------------------- ProductivityForm Component --------------------
const ProductivityForm = () => {
  const {
    createProducticity,
    updateProductivity,
    deleteProductivity,
    getProductivity,
  } = useContext(AppContext);

  // keep same shape as your original code but use URL strings for images
  const [formData, setFormData] = useState({
    img: "", // NOTE: changed to URL string (was null/file before)
    icon: [{ img: "", desc: "" }], // icon.img is URL string
    title: "",
    buttons: [{ btnname: "", btnLink: "" }],
  });

  const [mode, setMode] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [productivityData, setProductivityData] = useState([]);
  const [loading, setLoading] = useState(false);

  const myRef = useRef(false);

  // -------------------- Initial load (once) --------------------
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getProductivity();
        setProductivityData(res || []);
        // populate form with first item if exists (like your old behavior)
        if (res && res[0]) {
          setFormData({
            img: res[0].img || "",
            icon:
              Array.isArray(res[0].icon) && res[0].icon.length
                ? res[0].icon.map((ic) => ({
                    img: ic.img || "",
                    desc: ic.desc || "",
                  }))
                : [{ img: "", desc: "" }],
            title: res[0].title || "",
            buttons:
              Array.isArray(res[0].buttons) && res[0].buttons.length
                ? res[0].buttons.map((b) => ({
                    btnname: b.btnname || "",
                    btnLink: b.btnLink || "",
                  }))
                : [{ btnname: "", btnLink: "" }],
            _id: res[0]._id,
          });
        }
        toast.success("Productivity data fetched successfully!");
      } catch (err) {
        console.error("fetchProductivity error:", err);
        toast.error("Failed to fetch Productivity data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reload helper
  const reloadData = async () => {
    setLoading(true);
    try {
      const res = await getProductivity();
      setProductivityData(res || []);
      if (res && res[0]) {
        setFormData({
          img: res[0].img || "",
          icon:
            Array.isArray(res[0].icon) && res[0].icon.length
              ? res[0].icon.map((ic) => ({
                  img: ic.img || "",
                  desc: ic.desc || "",
                }))
              : [{ img: "", desc: "" }],
          title: res[0].title || "",
          buttons:
            Array.isArray(res[0].buttons) && res[0].buttons.length
              ? res[0].buttons.map((b) => ({
                  btnname: b.btnname || "",
                  btnLink: b.btnLink || "",
                }))
              : [{ btnname: "", btnLink: "" }],
          _id: res[0]._id,
        });
      }
    } catch (err) {
      console.error("reloadProductivity error:", err);
      toast.error("Failed to reload Productivity data");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Upload handlers --------------------
  // Handles main image upload or icon upload
  const handleUpload = async (file, field, index = null) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);

      if (field === "img") {
        setFormData((prev) => ({ ...prev, img: url }));
      } else if (field === "icon") {
        setFormData((prev) => {
          const icons = Array.isArray(prev.icon) ? [...prev.icon] : [];
          while (icons.length <= index) icons.push({ img: "", desc: "" });
          icons[index] = { ...icons[index], img: url };
          return { ...prev, icon: icons };
        });
      }

      toast.success("Image uploaded and URL set");
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      toast.error("Image upload failed");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- CRUD handlers --------------------
  const createHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // createProducticity expects form object like your backend
      await createProducticity(formData);
      toast.success("Productivity created successfully!");
      setShowForm(false);
      // reset to defaults
      setFormData({
        img: "",
        icon: [{ img: "", desc: "" }],
        title: "",
        buttons: [{ btnname: "", btnLink: "" }],
      });
      await reloadData();
    } catch (err) {
      console.error("createProducticity error:", err);
      toast.error("Failed to create Productivity");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async (e) => {
    e.preventDefault();
    if (!formData?._id) {
      toast.error("No Productivity selected for update!");
      return;
    }
    setLoading(true);
    try {
      // updateProductivity(formData, id) — match your AppContext signature
      await updateProductivity(formData, formData._id);
      toast.success("Productivity updated successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("updateProductivity error:", err);
      toast.error("Failed to update Productivity");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async (e) => {
    e.preventDefault();
    if (!formData?._id) {
      toast.error("No Productivity selected for delete!");
      return;
    }
    if (!confirm("Delete this Productivity?")) return;
    setLoading(true);
    try {
      await deleteProductivity(formData._id);
      toast.success("Productivity deleted successfully!");
      setShowForm(false);
      setFormData({
        img: "",
        icon: [{ img: "", desc: "" }],
        title: "",
        buttons: [{ btnname: "", btnLink: "" }],
      });
      await reloadData();
    } catch (err) {
      console.error("deleteProductivity error:", err);
      toast.error("Failed to delete Productivity");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- add/remove helpers --------------------
  const addIcon = () => {
    setFormData((prev) => ({
      ...prev,
      icon: [...(prev.icon || []), { img: "", desc: "" }],
    }));
  };

  const removeIcon = (index) => {
    setFormData((prev) => {
      const icons = (prev.icon || []).filter((_, i) => i !== index);
      return { ...prev, icon: icons };
    });
  };

  const addButton = () => {
    setFormData((prev) => ({
      ...prev,
      buttons: [...(prev.buttons || []), { btnname: "", btnLink: "" }],
    }));
  };

  const removeButton = (index) => {
    setFormData((prev) => {
      const buttons = (prev.buttons || []).filter((_, i) => i !== index);
      return { ...prev, buttons };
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

  // -------------------- Render UI (keeps original structure, adds URL fields + previews) --------------------
  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Productivity</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                img: "",
                icon: [{ img: "", desc: "" }],
                title: "",
                buttons: [{ btnname: "", btnLink: "" }],
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              // when update is clicked, if we have data, populate form with first item
              if (!productivityData || !productivityData[0]) {
                toast.error("No productivity data!");
                return;
              }
              setMode("update");
              const item = productivityData[0];
              setFormData({
                img: item.img || "",
                icon:
                  Array.isArray(item.icon) && item.icon.length
                    ? item.icon.map((ic) => ({
                        img: ic.img || "",
                        desc: ic.desc || "",
                      }))
                    : [{ img: "", desc: "" }],
                title: item.title || "",
                buttons:
                  Array.isArray(item.buttons) && item.buttons.length
                    ? item.buttons.map((b) => ({
                        btnname: b.btnname || "",
                        btnLink: b.btnLink || "",
                      }))
                    : [{ btnname: "", btnLink: "" }],
                _id: item._id,
              });
              setShowForm(true);
            }}
          >
            Update
          </button>

          <button
            type="button"
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
            onClick={deleteHandler}
          >
            Delete
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            {/* Main Image (Upload button + URL field + preview) */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Main Image</h1>

              <div className="flex gap-4 items-center">
                <label className="inline-block w-32">
                  <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                    Upload File
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(e.target.files[0], "img")}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  placeholder="Image URL will appear here..."
                  value={formData.img || ""}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, img: e.target.value }))
                  }
                  className="flex-1 p-2 border border-gray-300 rounded-lg"
                />
              </div>

              {formData.img ? (
                <img
                  src={formData.img}
                  alt="Preview"
                  className="w-40 h-40 mt-2 object-cover border rounded"
                />
              ) : (
                <div className="text-gray-300 mt-1">No preview</div>
              )}
            </div>

            {/* Title */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Title</h1>
              <input
                type="text"
                placeholder="Title"
                value={formData.title || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, title: e.target.value }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Icons */}
            <div>
              <h1 className="text-white mb-3">Icons</h1>
              {(formData.icon || []).map((icon, index) => (
                <div
                  key={index}
                  className="mb-4 p-3 border rounded-lg border-gray-700"
                >
                  <div className="flex gap-3 items-center">
                    <label className="inline-block w-32">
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

                    <input
                      type="text"
                      placeholder="Icon URL"
                      value={icon.img || ""}
                      onChange={(e) =>
                        setFormData((p) => {
                          const icons = [...(p.icon || [])];
                          icons[index] = {
                            ...(icons[index] || {}),
                            img: e.target.value,
                          };
                          return { ...p, icon: icons };
                        })
                      }
                      className="flex-1 p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  {icon.img ? (
                    <img
                      src={icon.img}
                      alt={`icon-${index}`}
                      className="w-20 h-20 object-cover border rounded mt-2"
                    />
                  ) : (
                    <div className="text-gray-300 mt-1">No preview</div>
                  )}

                  <input
                    type="text"
                    placeholder="Icon Description"
                    value={icon.desc || ""}
                    onChange={(e) =>
                      setFormData((p) => {
                        const icons = [...(p.icon || [])];
                        icons[index] = {
                          ...(icons[index] || {}),
                          desc: e.target.value,
                        };
                        return { ...p, icon: icons };
                      })
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600 mt-2"
                  />

                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={addIcon}
                      className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                    >
                      +
                    </button>

                    {(formData.icon || []).length > 1 && (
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

            {/* Buttons */}
            <div>
              <h1 className="text-white mb-3">Buttons</h1>
              {(formData.buttons || []).map((btn, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="text"
                    placeholder="Button Name"
                    value={btn.btnname || ""}
                    onChange={(e) =>
                      setFormData((p) => {
                        const buttons = [...(p.buttons || [])];
                        buttons[index] = {
                          ...(buttons[index] || {}),
                          btnname: e.target.value,
                        };
                        return { ...p, buttons };
                      })
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Button Link"
                    value={btn.btnLink || ""}
                    onChange={(e) =>
                      setFormData((p) => {
                        const buttons = [...(p.buttons || [])];
                        buttons[index] = {
                          ...(buttons[index] || {}),
                          btnLink: e.target.value,
                        };
                        return { ...p, buttons };
                      })
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />

                  <button
                    type="button"
                    onClick={addButton}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>

                  {(formData.buttons || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeButton(index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Submit + Close */}
            <div className="flex gap-3">
              <button
                type="submit"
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

export default ProductivityForm;
