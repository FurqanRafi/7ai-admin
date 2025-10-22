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

// -------------------- WhatForm Component --------------------
const WhatForm = () => {
  const { getWhat, createWhat, updateWhat, deleteWhat } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    mainImg: "",
    what: [{ img: "", title: "", desc: "" }],
  });

  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(""); // "create" | "update"
  const [showForm, setShowForm] = useState(false);
  const [whatData, setWhatData] = useState([]);
  const hasFetched = useRef(false);

  // -------------------- Fetch Data --------------------
  const loadData = async () => {
    setLoading(true);
    try {
      const res = await getWhat();
      const arr = res || [];
      setWhatData(arr);

      if (arr[0]) {
        const doc = arr[0];
        setFormData({
          mainImg: doc.mainImg || "",
          what:
            Array.isArray(doc.what) && doc.what.length
              ? doc.what.map((w) => ({
                  img: w?.img || "",
                  title: w?.title || "",
                  desc: w?.desc || "",
                }))
              : [{ img: "", title: "", desc: "" }],
          _id: doc._id,
        });
      } else {
        setFormData({
          mainImg: "",
          what: [{ img: "", title: "", desc: "" }],
        });
      }

      toast.success("What data fetched successfully!");
    } catch (err) {
      console.error("getWhat error:", err);
      toast.error("Failed to fetch What data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    loadData();
  }, []);

  // -------------------- Upload Handler --------------------
  const handleUpload = async (file, type, index = null) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);

      if (type === "mainImg") {
        setFormData((prev) => ({ ...prev, mainImg: url }));
      } else if (type === "itemImg") {
        setFormData((prev) => {
          const arr = [...(prev.what || [])];
          arr[index] = { ...(arr[index] || {}), img: url };
          return { ...prev, what: arr };
        });
      }

      toast.success("Image uploaded successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Image upload failed");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- CRUD Handlers --------------------
  const createHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createWhat(formData);
      toast.success("What section created successfully!");
      setShowForm(false);
      setFormData({ mainImg: "", what: [{ img: "", title: "", desc: "" }] });
      await loadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to create What section");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async (e) => {
    e.preventDefault();
    const id = formData?._id || whatData?.[0]?._id;
    if (!id) return toast.error("No ID for update");

    setLoading(true);
    try {
      await updateWhat(id, formData);
      toast.success("What section updated successfully!");
      setShowForm(false);
      await loadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update What section");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async () => {
    const id = whatData?.[0]?._id || formData?._id;
    if (!id) return toast.error("No ID for delete");
    if (!confirm("Are you sure you want to delete this What section?")) return;

    setLoading(true);
    try {
      await deleteWhat(id);
      toast.success("What section deleted successfully!");
      setShowForm(false);
      setFormData({ mainImg: "", what: [{ img: "", title: "", desc: "" }] });
      await loadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete What section");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Add / Remove Items --------------------
  const addWhatItem = () => {
    setFormData((prev) => ({
      ...prev,
      what: [...(prev.what || []), { img: "", title: "", desc: "" }],
    }));
  };

  const removeWhatItem = (index) => {
    setFormData((prev) => {
      const newArr = (prev.what || []).filter((_, i) => i !== index);
      return {
        ...prev,
        what: newArr.length ? newArr : [{ img: "", title: "", desc: "" }],
      };
    });
  };

  // -------------------- Loader --------------------
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-4 border-red-500" />
      </div>
    );
  }

  // -------------------- Render --------------------
  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">What Section</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                mainImg: "",
                what: [{ img: "", title: "", desc: "" }],
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={async () => {
              if (!whatData || !whatData[0]) {
                await loadData();
                if (!whatData || !whatData[0]) {
                  toast.error("No What data found!");
                  return;
                }
              }
              const doc = whatData[0];
              setMode("update");
              setFormData({
                mainImg: doc.mainImg || "",
                what:
                  Array.isArray(doc.what) && doc.what.length
                    ? doc.what.map((w) => ({
                        img: w?.img || "",
                        title: w?.title || "",
                        desc: w?.desc || "",
                      }))
                    : [{ img: "", title: "", desc: "" }],
                _id: doc._id,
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
            {/* What Items */}
            <div>
              <label className="text-white font-medium mb-2 block">
                What Items
              </label>

              {(formData.what || []).map((w, idx) => (
                <div
                  key={idx}
                  className="mb-4 p-3 border rounded-lg border-gray-700"
                >
                  {/* Upload Image */}
                  <div className="flex items-center mb-3">
                    <label className="inline-block w-36">
                      <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        Upload Image
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUpload(e.target.files?.[0], "itemImg", idx)
                        }
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="Image URL"
                      value={w.img || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => {
                          const arr = [...(prev.what || [])];
                          arr[idx] = { ...(arr[idx] || {}), img: val };
                          return { ...prev, what: arr };
                        });
                      }}
                      className="flex-1 p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  {w.img ? (
                    <img
                      src={w.img}
                      alt={`what-${idx}`}
                      className="w-24 h-24 object-cover mt-2 border rounded"
                    />
                  ) : (
                    <div className="text-gray-300 mt-1">No preview</div>
                  )}

                  <input
                    type="text"
                    placeholder="Title"
                    value={w.title || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.what || [])];
                        arr[idx] = { ...(arr[idx] || {}), title: val };
                        return { ...prev, what: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600 mt-2"
                  />

                  <textarea
                    placeholder="Description"
                    value={w.desc || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.what || [])];
                        arr[idx] = { ...(arr[idx] || {}), desc: val };
                        return { ...prev, what: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600 mt-2"
                  />

                  {/* Add / Remove */}
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={addWhatItem}
                      className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                    >
                      +
                    </button>
                    {(formData.what || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeWhatItem(idx)}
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

export default WhatForm;
