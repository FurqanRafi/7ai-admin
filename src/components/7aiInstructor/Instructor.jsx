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

// -------------------- InstructorForm Component --------------------
const InstructorForm = () => {
  const {
    createInstructor,
    updateInstructor,
    deleteInstructor,
    getinstructor,
  } = useContext(AppContext);

  const [formData, setFormData] = useState({
    uptitle: "",
    title: "",
    description: "",
    img: "", // store image URL (string)
    btnname: "",
    btnLink: "",
  });

  const [mode, setMode] = useState(""); // "create" or "update"
  const [showForm, setShowForm] = useState(false);
  const [instructorData, setInstructorData] = useState([]);
  const [loading, setLoading] = useState(false);
  const myRef = useRef(false);

  // -------------------- Load initial data once --------------------
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getinstructor();
        setInstructorData(res || []);
        // if data exists, populate form with first item (same behavior as before)
        if (res && res[0]) {
          const item = res[0];
          setFormData({
            uptitle: item.uptitle || "",
            title: item.title || "",
            description: item.description || "",
            img: item.img || "",
            btnname: item.btnname || "",
            btnLink: item.btnLink || "",
            _id: item._id,
          });
        }
        toast.success("Instructor data fetched successfully!");
      } catch (err) {
        console.error("getinstructor error:", err);
        toast.error("Failed to fetch instructor data");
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
      const res = await getinstructor();
      setInstructorData(res || []);
      if (res && res[0]) {
        const item = res[0];
        setFormData({
          uptitle: item.uptitle || "",
          title: item.title || "",
          description: item.description || "",
          img: item.img || "",
          btnname: item.btnname || "",
          btnLink: item.btnLink || "",
          _id: item._id,
        });
      } else {
        // clear if no data
        setFormData({
          uptitle: "",
          title: "",
          description: "",
          img: "",
          btnname: "",
          btnLink: "",
        });
      }
    } catch (err) {
      console.error("reload getinstructor error:", err);
      toast.error("Failed to reload instructor data");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Upload handler --------------------
  const handleUpload = async (file) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setFormData((prev) => ({ ...prev, img: url }));
      toast.success("Image uploaded and URL set");
    } catch (err) {
      console.error("uploadImage error:", err);
      toast.error("Image upload failed");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Create / Update / Delete handlers --------------------
  const createHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createInstructor(formData);
      toast.success("Instructor created successfully!");
      setShowForm(false);
      // reset form
      setFormData({
        uptitle: "",
        title: "",
        description: "",
        img: "",
        btnname: "",
        btnLink: "",
      });
      await reloadData();
    } catch (err) {
      console.error("createInstructor error:", err);
      toast.error("Failed to create instructor");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async (e) => {
    e.preventDefault();
    if (!formData?._id) {
      toast.error("No Instructor selected for update!");
      return;
    }
    setLoading(true);
    try {
      // NOTE: If your AppContext expects (id, formData) instead, swap the args:
      // await updateInstructor(formData._id, formData);
      await updateInstructor(formData, formData._id);
      toast.success("Instructor updated successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("updateInstructor error:", err);
      toast.error("Failed to update instructor");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async (e) => {
    e.preventDefault();
    if (!formData?._id) {
      toast.error("No Instructor selected!");
      return;
    }
    if (!confirm("Are you sure you want to delete this Instructor?")) return;
    setLoading(true);
    try {
      await deleteInstructor(formData._id);
      toast.success("Instructor deleted successfully!");
      setShowForm(false);
      setFormData({
        uptitle: "",
        title: "",
        description: "",
        img: "",
        btnname: "",
        btnLink: "",
      });
      await reloadData();
    } catch (err) {
      console.error("deleteInstructor error:", err);
      toast.error("Failed to delete instructor");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Render loading spinner --------------------
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500" />
      </div>
    );
  }

  // -------------------- Render UI --------------------
  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons (Delete stays on top) */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Instructor</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                uptitle: "",
                title: "",
                description: "",
                img: "",
                btnname: "",
                btnLink: "",
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={async () => {
              // populate form with first saved item (same as before)
              if (!instructorData || !instructorData[0]) {
                // try reload once
                await reloadData();
                if (!instructorData || !instructorData[0]) {
                  toast.error("No instructor data!");
                  return;
                }
              }
              setMode("update");
              // set form with first item
              const item = (instructorData && instructorData[0]) || formData;
              setFormData({
                uptitle: item.uptitle || "",
                title: item.title || "",
                description: item.description || "",
                img: item.img || "",
                btnname: item.btnname || "",
                btnLink: item.btnLink || "",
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
            {/* Up Title */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Up Title</h1>
              <input
                type="text"
                placeholder="Up Title"
                value={formData.uptitle || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, uptitle: e.target.value }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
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

            {/* Description */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Description</h1>
              <textarea
                placeholder="Description"
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Image Upload: Upload button + URL input (stacked) + preview */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Image</h1>

              <div className="flex gap-4 items-center">
                <label className="inline-block w-32">
                  <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                    Upload File
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(e.target.files[0])}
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

            {/* Button Name */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Button Name</h1>
              <input
                type="text"
                placeholder="Button Name"
                value={formData.btnname || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, btnname: e.target.value }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Button Link */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Button Link</h1>
              <input
                type="text"
                placeholder="Button Link"
                value={formData.btnLink || ""}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, btnLink: e.target.value }))
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Submit + Close */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={mode === "create" ? createHandler : updateHandler}
                disabled={loading}
                className={`bg-white text-gray-800 font-bold w-32 py-2 px-5 rounded-xl ${
                  loading ? "opacity-60 cursor-not-allowed" : ""
                }`}
              >
                {loading
                  ? mode === "create"
                    ? "Creating..."
                    : "Updating..."
                  : mode === "create"
                  ? "Create"
                  : "Update"}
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

export default InstructorForm;
