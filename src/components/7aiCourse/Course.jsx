"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

// Cloudinary helper (uses same cloud/preset you confirmed)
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

const CourseForm = () => {
  const { getCourse, createCourse, updateCourse, deleteCourse } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    course: [{ img: "", title: "", desc: "" }], // img is URL string
  });

  const [mode, setMode] = useState(""); // "create" | "update"
  const [showForm, setShowForm] = useState(false);
  const [courseData, setCourseData] = useState([]); // fetched raw data array
  const [loading, setLoading] = useState(false);
  const myRef = useRef(false);

  // Initial load once
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getCourse();
        setCourseData(res || []);
        if (res && res[0]) {
          const item = res[0];
          // normalize course items to ensure img is string
          const normalizedCourse =
            Array.isArray(item.course) && item.course.length
              ? item.course.map((c) => ({
                  img: c?.img || "",
                  title: c?.title || "",
                  desc: c?.desc || "",
                }))
              : [{ img: "", title: "", desc: "" }];

          setFormData({
            course: normalizedCourse,
            _id: item._id,
          });
        }
        toast.success("Course data fetched successfully!");
      } catch (err) {
        console.error("getCourse error:", err);
        toast.error("Failed to fetch course data");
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
      const res = await getCourse();
      setCourseData(res || []);
      if (res && res[0]) {
        const item = res[0];
        const normalizedCourse =
          Array.isArray(item.course) && item.course.length
            ? item.course.map((c) => ({
                img: c?.img || "",
                title: c?.title || "",
                desc: c?.desc || "",
              }))
            : [{ img: "", title: "", desc: "" }];

        setFormData({
          course: normalizedCourse,
          _id: item._id,
        });
      } else {
        setFormData({ course: [{ img: "", title: "", desc: "" }] });
      }
    } catch (err) {
      console.error("reload getCourse error:", err);
      toast.error("Failed to reload course data");
    } finally {
      setLoading(false);
    }
  };

  // Upload handler: uploads file to Cloudinary and sets the course[index].img to URL
  const handleUpload = async (file, index) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);
      setFormData((prev) => {
        const course = Array.isArray(prev.course) ? [...prev.course] : [];
        while (course.length <= index)
          course.push({ img: "", title: "", desc: "" });
        course[index] = { ...(course[index] || {}), img: url };
        return { ...prev, course };
      });
      toast.success("Image uploaded and URL set");
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      toast.error("Image upload failed");
    } finally {
      setLoading(false);
    }
  };

  // Create handler
  const createHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createCourse(formData);
      toast.success("Course created successfully!");
      setShowForm(false);
      // reset
      setFormData({ course: [{ img: "", title: "", desc: "" }] });
      await reloadData();
    } catch (err) {
      console.error("createCourse error:", err);
      toast.error("Failed to create course");
    } finally {
      setLoading(false);
    }
  };

  // Update handler — try both common signatures (id,data) and (data,id)
  const updateHandler = async (e) => {
    e.preventDefault();
    const id = formData?._id || (courseData && courseData[0]?._id);
    if (!id) {
      toast.error("No ID provided for update!");
      return;
    }
    setLoading(true);
    try {
      // Try common server signature: updateCourse(id, data)
      try {
        await updateCourse(id, formData);
      } catch (err) {
        // If it fails, try the other signature: updateCourse(data, id)
        console.warn(
          "updateCourse(id,data) failed, trying updateCourse(data,id)...",
          err
        );
        await updateCourse(formData, id);
      }
      toast.success("Course updated successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("updateCourse error:", err);
      toast.error("Failed to update course");
    } finally {
      setLoading(false);
    }
  };

  // Delete handler
  const deleteHandler = async (e) => {
    e.preventDefault();
    const id = (courseData && courseData[0]?._id) || formData?._id;
    if (!id) {
      toast.error("No ID provided for delete!");
      return;
    }
    if (!confirm("Delete this Course?")) return;
    setLoading(true);
    try {
      await deleteCourse(id);
      toast.success("Course deleted successfully!");
      setCourseData([]);
      setFormData({ course: [{ img: "", title: "", desc: "" }] });
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("deleteCourse error:", err);
      toast.error("Failed to delete course");
    } finally {
      setLoading(false);
    }
  };

  // Add/Remove course item helpers
  const addCourseItem = () => {
    setFormData((prev) => ({
      ...prev,
      course: [...(prev.course || []), { img: "", title: "", desc: "" }],
    }));
  };

  const removeCourseItem = (index) => {
    setFormData((prev) => {
      const course = (prev.course || []).filter((_, i) => i !== index);
      return { ...prev, course };
    });
  };

  // If loading show spinner (consistent with your other forms)
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500" />
      </div>
    );
  }

  // Render
  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Course</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({ course: [{ img: "", title: "", desc: "" }] });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={async () => {
              setMode("update");
              // ensure courseData is loaded, otherwise reload
              if (!courseData || !courseData[0]) {
                await reloadData();
              }
              if (!courseData || !courseData[0]) {
                toast.error("No course data!");
                return;
              }
              const item = courseData[0];
              const normalizedCourse =
                Array.isArray(item.course) && item.course.length
                  ? item.course.map((c) => ({
                      img: c?.img || "",
                      title: c?.title || "",
                      desc: c?.desc || "",
                    }))
                  : [{ img: "", title: "", desc: "" }];
              setFormData({ course: normalizedCourse, _id: item._id });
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
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            {(formData.course || []).map((item, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 border-b border-gray-600 pb-3"
              >
                {/* Course Image: Upload + URL field */}
                <div className="flex flex-col gap-2">
                  <h1 className="text-white">Course Image</h1>
                  <div className="flex gap-4 items-center">
                    <label className="inline-block w-32">
                      <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                        Upload File
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUpload(file, index);
                        }}
                      />
                    </label>

                    <input
                      type="text"
                      placeholder="Image URL will appear here..."
                      value={item.img || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => {
                          const course = [...(prev.course || [])];
                          course[index] = {
                            ...(course[index] || {}),
                            img: val,
                          };
                          return { ...prev, course };
                        });
                      }}
                      className="flex-1 p-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  {item.img ? (
                    <img
                      src={item.img}
                      alt={`course-${index}`}
                      className="w-40 h-40 mt-2 object-cover border rounded"
                    />
                  ) : (
                    <div className="text-gray-300 mt-1">No preview</div>
                  )}
                </div>

                {/* Course Title */}
                <div className="flex flex-col gap-2">
                  <h1 className="text-white">Title</h1>
                  <input
                    type="text"
                    placeholder="Course Title"
                    value={item.title || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const course = [...(prev.course || [])];
                        course[index] = {
                          ...(course[index] || {}),
                          title: val,
                        };
                        return { ...prev, course };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Course Description */}
                <div className="flex flex-col gap-2">
                  <h1 className="text-white">Description</h1>
                  <textarea
                    placeholder="Course Description"
                    value={item.desc || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData((prev) => {
                        const course = [...(prev.course || [])];
                        course[index] = { ...(course[index] || {}), desc: val };
                        return { ...prev, course };
                      });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                </div>

                {/* Add / Remove Buttons */}
                <div className="flex gap-2 mt-2">
                  <button
                    type="button"
                    onClick={addCourseItem}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>
                  {(formData.course || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeCourseItem(index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Submit + Close */}
            <div className="flex gap-3 mt-5">
              <button
                type="submit"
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

export default CourseForm;
