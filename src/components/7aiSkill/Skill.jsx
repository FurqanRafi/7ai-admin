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

// -------------------- SkillForm Component --------------------
const SkillForm = () => {
  const { createSkill, updateSkill, deleteSkill, getSkill } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    img: "", // main image URL
    skill: [{ icon: "", title: "", desc: "" }],
  });

  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(""); // "create" | "update"
  const [showForm, setShowForm] = useState(false);
  const [skillData, setSkillData] = useState([]); // raw data from backend
  const myRef = useRef(false);

  // Load initial data once
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getSkill();
        setSkillData(res || []);
        if (res && res[0]) {
          const item = res[0];
          setFormData({
            img: item.img || "",
            // ensure skill array format matches schema
            skill:
              Array.isArray(item.skill) && item.skill.length
                ? item.skill.map((s) => ({
                    icon: s?.icon || "",
                    title: s?.title || "",
                    desc: s?.desc || "",
                  }))
                : [{ icon: "", title: "", desc: "" }],
            _id: item._id,
          });
        }
        toast.success("Skill data fetched successfully!");
      } catch (err) {
        console.error("getSkill error:", err);
        toast.error("Failed to fetch skill data");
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
      const res = await getSkill();
      setSkillData(res || []);
      if (res && res[0]) {
        const item = res[0];
        setFormData({
          img: item.img || "",
          skill:
            Array.isArray(item.skill) && item.skill.length
              ? item.skill.map((s) => ({
                  icon: s?.icon || "",
                  title: s?.title || "",
                  desc: s?.desc || "",
                }))
              : [{ icon: "", title: "", desc: "" }],
          _id: item._id,
        });
      } else {
        setFormData({ img: "", skill: [{ icon: "", title: "", desc: "" }] });
      }
    } catch (err) {
      console.error("reload getSkill error:", err);
      toast.error("Failed to reload skill data");
    } finally {
      setLoading(false);
    }
  };

  // Upload handler for main img or skill icon
  // type: "img" (main) or "icon" (skill icon)
  const handleUpload = async (file, type, index = null) => {
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImageToCloudinary(file);

      if (type === "img") {
        setFormData((prev) => ({ ...prev, img: url }));
      } else if (type === "icon") {
        setFormData((prev) => {
          const skillArr = Array.isArray(prev.skill) ? [...prev.skill] : [];
          while (skillArr.length <= index)
            skillArr.push({ icon: "", title: "", desc: "" });
          skillArr[index] = { ...skillArr[index], icon: url };
          return { ...prev, skill: skillArr };
        });
      }

      toast.success("Image uploaded and URL set.");
    } catch (err) {
      console.error("Cloudinary upload error:", err);
      toast.error("Image upload failed.");
    } finally {
      setLoading(false);
    }
  };

  // Create
  const createHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createSkill(formData);
      toast.success("Skill created successfully!");
      setShowForm(false);
      setFormData({ img: "", skill: [{ icon: "", title: "", desc: "" }] });
      await reloadData();
    } catch (err) {
      console.error("createSkill error:", err);
      toast.error("Failed to create skill");
    } finally {
      setLoading(false);
    }
  };

  // Update (calls updateSkill(id, data) per your AppContext)
  const updateHandler = async (e) => {
    e.preventDefault();
    const id = formData?._id || (skillData && skillData[0]?._id);
    if (!id) {
      toast.error("No Skill ID available for update!");
      return;
    }
    setLoading(true);
    try {
      await updateSkill(id, formData);
      toast.success("Skill updated successfully!");
      setShowForm(false);
      await reloadData();
    } catch (err) {
      console.error("updateSkill error:", err);
      toast.error("Failed to update skill");
    } finally {
      setLoading(false);
    }
  };

  // Delete
  const deleteHandler = async () => {
    const id = (skillData && skillData[0]?._id) || formData?._id;
    if (!id) {
      toast.error("No Skill ID available for delete!");
      return;
    }
    if (!confirm("Are you sure you want to delete this skill entry?")) return;
    setLoading(true);
    try {
      await deleteSkill(id);
      toast.success("Skill deleted successfully!");
      setShowForm(false);
      setFormData({ img: "", skill: [{ icon: "", title: "", desc: "" }] });
      await reloadData();
    } catch (err) {
      console.error("deleteSkill error:", err);
      toast.error("Failed to delete skill");
    } finally {
      setLoading(false);
    }
  };

  // Add / Remove skill item
  const addSkillItem = () => {
    setFormData((prev) => ({
      ...prev,
      skill: [...(prev.skill || []), { icon: "", title: "", desc: "" }],
    }));
  };

  const removeSkillItem = (index) => {
    setFormData((prev) => {
      const newArr = (prev.skill || []).filter((_, i) => i !== index);
      return {
        ...prev,
        skill: newArr.length ? newArr : [{ icon: "", title: "", desc: "" }],
      };
    });
  };

  // Loading full-screen spinner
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
      {/* Header */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Skill</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                img: "",
                skill: [{ icon: "", title: "", desc: "" }],
              });
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={async () => {
              // ensure we have data
              if (!skillData || !skillData[0]) {
                await reloadData();
                if (!skillData || !skillData[0]) {
                  toast.error("No skill data!");
                  return;
                }
              }
              const item = skillData[0];
              setMode("update");
              setFormData({
                img: item.img || "",
                skill:
                  Array.isArray(item.skill) && item.skill.length
                    ? item.skill.map((s) => ({
                        icon: s?.icon || "",
                        title: s?.title || "",
                        desc: s?.desc || "",
                      }))
                    : [{ icon: "", title: "", desc: "" }],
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
            {/* Main Image */}
            <div className="flex flex-col gap-2">
              <label className="text-white font-medium">Main Image</label>

              <div className="flex gap-4 items-center">
                <label className="inline-block w-32">
                  <span className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                    Upload File
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files?.[0], "img")}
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
                  alt="Main preview"
                  className="w-40 h-40 mt-2 object-cover border rounded"
                />
              ) : (
                <div className="text-gray-300 mt-1">No preview</div>
              )}
            </div>

            {/* Skill items */}
            <div>
              <label className="text-white font-medium mb-2 block">
                Skills
              </label>

              {(formData.skill || []).map((s, idx) => (
                <div
                  key={idx}
                  className="mb-4 p-3 border rounded-lg border-gray-700"
                >
                  {/* icon upload + url */}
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
                            handleUpload(e.target.files?.[0], "icon", idx)
                          }
                        />
                      </label>

                      <input
                        type="text"
                        placeholder="Icon image URL"
                        value={s.icon || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData((prev) => {
                            const arr = [...(prev.skill || [])];
                            arr[idx] = { ...(arr[idx] || {}), icon: val };
                            return { ...prev, skill: arr };
                          });
                        }}
                        className="flex-1 p-2 border border-gray-300 rounded-lg"
                      />
                    </div>

                    {s.icon ? (
                      <img
                        src={s.icon}
                        alt={`icon-${idx}`}
                        className="w-20 h-20 object-cover border rounded mt-2"
                      />
                    ) : (
                      <div className="text-gray-300 mt-1">No preview</div>
                    )}

                    <input
                      type="text"
                      placeholder="Title"
                      value={s.title || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => {
                          const arr = [...(prev.skill || [])];
                          arr[idx] = { ...(arr[idx] || {}), title: val };
                          return { ...prev, skill: arr };
                        });
                      }}
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />

                    <textarea
                      placeholder="Description"
                      value={s.desc || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData((prev) => {
                          const arr = [...(prev.skill || [])];
                          arr[idx] = { ...(arr[idx] || {}), desc: val };
                          return { ...prev, skill: arr };
                        });
                      }}
                      className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                    />
                  </div>

                  {/* controls */}
                  <div className="flex gap-2 mt-3">
                    <button
                      type="button"
                      onClick={addSkillItem}
                      className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                    >
                      +
                    </button>
                    {(formData.skill || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSkillItem(idx)}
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
                disabled={loading}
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

export default SkillForm;
