"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

/**
 * PromoteForm
 * - Cloudinary upload helper
 * - load initial data once (useRef pattern)
 * - create / update / delete with reload
 * - upload button + URL input + preview for each icon item
 * - toast notifications + loading spinner
 *
 * NOTE: updatePromote and update signature used here is: updatePromote(id, data)
 * If your AppContext expects (data, id) change the call accordingly.
 */

// -------------------- Cloudinary Upload Helper --------------------
const uploadImageToCloudinary = async (file) => {
  const CLOUD_NAME = "dcodr4vfd"; // your cloud name
  const UPLOAD_PRESET = "7ai-Upload"; // your preset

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

// -------------------- PromoteForm Component --------------------
const PromoteForm = () => {
  const { getPromote, createPromote, updatePromote, deletePromote } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    icon: [{ img: "", title: "" }], // store URLs (string) for previews & API
  });

  const [promoteData, setPromoteData] = useState([]); // raw backend array
  const [mode, setMode] = useState(""); // "create" | "update"
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const myRef = useRef(false);

  // Load initial data once (same pattern as other forms)
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getPromote();
        setPromoteData(res || []);
        if (res && res[0]) {
          const item = res[0];
          setFormData({
            icon:
              Array.isArray(item.icon) && item.icon.length
                ? item.icon.map((it) => ({
                    img: it?.img || "",
                    title: it?.title || "",
                  }))
                : [{ img: "", title: "" }],
            _id: item._id,
          });
        }
        toast.success("Promote data fetched successfully!");
      } catch (err) {
        console.error("getPromote error:", err);
        toast.error("Failed to fetch promote data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reload helper used after create/update/delete
  const reloadData = async () => {
    setLoading(true);
    try {
      const res = await getPromote();
      setPromoteData(res || []);
      if (res && res[0]) {
        const item = res[0];
        setFormData({
          icon:
            Array.isArray(item.icon) && item.icon.length
              ? item.icon.map((it) => ({
                  img: it?.img || "",
                  title: it?.title || "",
                }))
              : [{ img: "", title: "" }],
          _id: item._id,
        });
      } else {
        setFormData({ icon: [{ img: "", title: "" }] });
      }
    } catch (err) {
      console.error("reload getPromote error:", err);
      toast.error("Failed to reload promote data");
    } finally {
      setLoading(false);
    }
  };

  // Upload helper: uploads file to Cloudinary and sets URL into correct icon index
  const handleUpload = async (file, index) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setFormData((prev) => {
        const icons = Array.isArray(prev.icon) ? [...prev.icon] : [];
        while (icons.length <= index) icons.push({ img: "", title: "" });
        icons[index] = { ...icons[index], img: url };
        return { ...prev, icon: icons };
      });
      toast.success("Image uploaded and URL set.");
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      toast.error("Image upload failed.");
    } finally {
      setLoading(false);
    }
  };

  // Create
  const createHandler = async () => {
    setLoading(true);
    try {
      await createPromote(formData);
      toast.success("Promote created successfully!");
      setShowForm(false);
      setFormData({ icon: [{ img: "", title: "" }] });
      await reloadData();
    } catch (err) {
      console.error("createPromote error:", err);
      toast.error("Failed to create promote entry");
    } finally {
      setLoading(false);
    }
  };

  // Update - expects updatePromote(id, data)
  const updateHandler = async () => {
    const id = formData?._id || (promoteData && promoteData[0]?._id);
    if (!id) {
      toast.error("No Promote ID available for update!");
      return;
    }
    setLoading(true);
    try {
      await updatePromote(id, formData);
      toast.success("Promote updated successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("updatePromote error:", err);
      toast.error("Failed to update promote entry");
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const deleteHandler = async () => {
    const id = (promoteData && promoteData[0]?._id) || formData?._id;
    if (!id) {
      toast.error("No Promote ID available to delete!");
      return;
    }
    if (!confirm("Are you sure you want to delete this promote entry?")) return;
    setLoading(true);
    try {
      await deletePromote(id);
      toast.success("Promote deleted successfully!");
      setShowForm(false);
      setFormData({ icon: [{ img: "", title: "" }] });
      await reloadData();
    } catch (err) {
      console.error("deletePromote error:", err);
      toast.error("Failed to delete promote entry");
    } finally {
      setLoading(false);
    }
  };

  // Add / Remove icon items
  const addIcon = () => {
    setFormData((prev) => ({
      ...prev,
      icon: [...(prev.icon || []), { img: "", title: "" }],
    }));
  };

  const removeIcon = (index) => {
    setFormData((prev) => {
      const icons = (prev.icon || []).filter((_, i) => i !== index);
      return { ...prev, icon: icons.length ? icons : [{ img: "", title: "" }] };
    });
  };

  // loading spinner overlay (full screen) like other forms
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500" />
      </div>
    );
  }

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Promote</h1>

        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({ icon: [{ img: "", title: "" }] });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={async () => {
              // ensure promoteData is present
              if (!promoteData || !promoteData[0]) {
                await reloadData();
                if (!promoteData || !promoteData[0]) {
                  toast.error("No promote data!");
                  return;
                }
              }
              const item = promoteData[0];
              setMode("update");
              setFormData({
                icon:
                  Array.isArray(item.icon) && item.icon.length
                    ? item.icon.map((it) => ({
                        img: it?.img || "",
                        title: it?.title || "",
                      }))
                    : [{ img: "", title: "" }],
                _id: item._id,
              });
              setShowForm(true);
            }}
          >
            Update
          </button>

          <button
            onClick={deleteHandler}
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl"
          >
            <div>
              <h1 className="text-white mb-3">Icons</h1>

              {(formData.icon || []).map((item, idx) => (
                <div
                  key={idx}
                  className="mb-4 p-3 border rounded-lg border-gray-700"
                >
                  {/* Upload + URL */}
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2 items-center">
                      <label className="inline-block w-32">
                        <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                          Upload Icon
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleUpload(e.target.files?.[0], idx)
                          }
                        />
                      </label>

                      <input
                        type="text"
                        placeholder="Icon image URL"
                        value={item.img || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData((prev) => {
                            const icons = [...(prev.icon || [])];
                            icons[idx] = { ...(icons[idx] || {}), img: val };
                            return { ...prev, icon: icons };
                          });
                        }}
                        className="flex-1 p-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    {/* Preview */}
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={`icon-${idx}`}
                        className="w-20 h-20 object-cover border rounded mt-2"
                      />
                    ) : (
                      <div className="text-gray-300 mt-1">No preview</div>
                    )}

                    {/* Title */}
                    <input
                      type="text"
                      placeholder="Icon Title"
                      value={item.title || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => {
                          const icons = [...(prev.icon || [])];
                          icons[idx] = { ...(icons[idx] || {}), title: val };
                          return { ...prev, icon: icons };
                        });
                      }}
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
                    {(formData.icon || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeIcon(idx)}
                        className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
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

export default PromoteForm;
