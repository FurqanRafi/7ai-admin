"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

// -------------------- Cloudinary Upload Helper --------------------
const uploadImageToCloudinary = async (file) => {
  if (!file) throw new Error("No file provided");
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

// -------------------- Component --------------------
const TestimonialForm = () => {
  const {
    getTestimonial,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial,
  } = useContext(AppContext);

  const [formData, setFormData] = useState({
    testimonial: [{ desc: "", name: "", position: "", img: "" }],
    _id: undefined,
  });

  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(""); // "create" or "update"
  const [showForm, setShowForm] = useState(false);
  const myRef = useRef(false);

  // -------------------- Helper: Load / Reload Data --------------------
  const loadTestimonials = async (showToast = false) => {
    setLoading(true);
    try {
      const res = await getTestimonial();
      const arr = res || [];
      if (arr && arr[0]) {
        const doc = arr[0];
        setFormData({
          testimonial:
            Array.isArray(doc.testimonial) && doc.testimonial.length
              ? doc.testimonial.map((t) => ({
                  desc: t?.desc || "",
                  name: t?.name || "",
                  position: t?.position || "",
                  img: t?.img || "",
                  _id: t?._id || t?.id,
                }))
              : [{ desc: "", name: "", position: "", img: "" }],
          _id: doc._id || doc.id,
        });
      } else {
        setFormData({
          testimonial: [{ desc: "", name: "", position: "", img: "" }],
          _id: undefined,
        });
      }

      if (showToast) toast.success("Testimonial data fetched successfully!");
    } catch (err) {
      console.error("getTestimonial error:", err);
      toast.error("Failed to fetch testimonial data");
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial data once (show toast only first time)
  useEffect(() => {
    if (!myRef.current) {
      myRef.current = true;
      loadTestimonials(true);
    }
  }, []);

  // -------------------- Upload Image --------------------
  const handleUpload = async (file, index) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setFormData((prev) => {
        const arr = [...(prev.testimonial || [])];
        arr[index] = { ...(arr[index] || {}), img: url };
        return { ...prev, testimonial: arr };
      });
      toast.success("Image uploaded successfully!");
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      toast.error("Image upload failed.");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- CRUD Handlers --------------------

  const createHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        testimonial: (formData.testimonial || []).map(
          ({ _id, ...keep }) => keep
        ),
      };
      await createTestimonial(payload);
      toast.success("Testimonial created successfully!");
      setShowForm(false);
      await loadTestimonials(false);
    } catch (err) {
      console.error("createTestimonial error:", err);
      toast.error("Failed to create testimonial");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async (e) => {
    e.preventDefault();
    const docId = formData._id || formData.id;

    if (!docId) {
      toast.error("No testimonial document selected to update!");
      console.error("❌ No document ID found:", formData);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        testimonial: (formData.testimonial || []).map(
          ({ _id, ...rest }) => rest
        ),
      };
      console.log("🟢 Updating doc:", docId, "Payload:", payload);

      await updateTestimonial(docId, payload);

      toast.success("Testimonial updated successfully!");
      setShowForm(false);
      await loadTestimonials(false);
    } catch (err) {
      console.error("updateTestimonial error:", err);
      toast.error("Failed to update testimonial");
    } finally {
      setLoading(false);
    }
  };

  const deleteRow = async (index) => {
    const row = formData.testimonial[index];
    if (!row) return;

    if (row._id) {
      if (!confirm("Are you sure you want to delete this testimonial entry?"))
        return;
      setLoading(true);
      try {
        await deleteTestimonial(row._id);
        toast.success("Row deleted successfully!");
        await loadTestimonials(false);
      } catch (err) {
        console.error("deleteTestimonial row error:", err);
        toast.error("Failed to delete row.");
      } finally {
        setLoading(false);
      }
    } else {
      setFormData((prev) => {
        const newArr = prev.testimonial.filter((_, i) => i !== index);
        return {
          ...prev,
          testimonial: newArr.length
            ? newArr
            : [{ desc: "", name: "", position: "", img: "" }],
        };
      });
      toast.success("Row removed locally.");
    }
  };

  const deleteDocument = async () => {
    const docId = formData._id || formData.id;
    if (!docId) {
      toast.error("No document selected to delete!");
      return;
    }
    if (!confirm("Are you sure you want to delete the whole document?")) return;
    setLoading(true);
    try {
      await deleteTestimonial(docId);
      toast.success("Testimonial document deleted!");
      setShowForm(false);
      setFormData({
        testimonial: [{ desc: "", name: "", position: "", img: "" }],
        _id: undefined,
      });
      await loadTestimonials(false);
    } catch (err) {
      console.error("deleteDocument error:", err);
      toast.error("Failed to delete document");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- UI Rendering --------------------

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-4 border-red-500" />
      </div>
    );
  }

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Testimonials</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                testimonial: [{ desc: "", name: "", position: "", img: "" }],
                _id: undefined,
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={async () => {
              setMode("update");
              if (!formData._id) {
                await loadTestimonials(false);
                if (!formData._id) {
                  toast.error("No testimonial document to update!");
                  return;
                }
              }
              setShowForm(true);
            }}
          >
            Update
          </button>

          <button
            className="bg-red-500 text-white font-bold w-32 py-2 px-2 rounded-xl"
            onClick={deleteDocument}
          >
            Delete
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            {(formData.testimonial || []).map((item, index) => (
              <div key={index} className="border-b border-gray-600 pb-3 mb-3">
                {/* Description */}
                <div className="flex flex-col gap-2">
                  <label>Description</label>
                  <textarea
                    placeholder="Testimonial"
                    value={item.desc || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.testimonial || [])];
                        arr[index] = { ...(arr[index] || {}), desc: val };
                        return { ...prev, testimonial: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Name */}
                <div className="flex flex-col gap-2 mt-2">
                  <label>Name</label>
                  <input
                    type="text"
                    placeholder="Name"
                    value={item.name || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.testimonial || [])];
                        arr[index] = { ...(arr[index] || {}), name: val };
                        return { ...prev, testimonial: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Position */}
                <div className="flex flex-col gap-2 mt-2">
                  <label>Position</label>
                  <input
                    type="text"
                    placeholder="Position"
                    value={item.position || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const arr = [...(prev.testimonial || [])];
                        arr[index] = { ...(arr[index] || {}), position: val };
                        return { ...prev, testimonial: arr };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Image Upload */}
                <div className="flex flex-col gap-2 mt-2">
                  <label>Image</label>
                  <div className="flex gap-4 items-center">
                    <label className="inline-block w-32">
                      <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        Upload File
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleUpload(e.target.files?.[0], index)
                        }
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="Image URL..."
                      value={item.img || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => {
                          const arr = [...(prev.testimonial || [])];
                          arr[index] = { ...(arr[index] || {}), img: val };
                          return { ...prev, testimonial: arr };
                        });
                      }}
                      className="flex-1 p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  {item.img ? (
                    <img
                      src={item.img}
                      alt={`preview-${index}`}
                      className="w-32 h-32 object-cover border rounded mt-2"
                    />
                  ) : (
                    <div className="text-gray-300 mt-1">No preview</div>
                  )}
                </div>

                {/* Row Controls */}
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        testimonial: [
                          ...(prev.testimonial || []),
                          { desc: "", name: "", position: "", img: "" },
                        ],
                      }))
                    }
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteRow(index)}
                    className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            ))}

            {/* Actions */}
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

export default TestimonialForm;
