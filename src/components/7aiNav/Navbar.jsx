"use client";

import { AppContext } from "@/appContext/AppContext";
import { X } from "lucide-react";
import React, { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

// -------------------- Cloudinary Upload Helper --------------------
const uploadImageToCloudinary = async (file) => {
  const CLOUD_NAME = "dcodr4vfd";
  const UPLOAD_PRESET = "7ai-Upload";

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: formData }
  );

  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "Upload failed");
  return data.secure_url;
};

// -------------------- Navbar Component --------------------
const Navbar = () => {
  const { createaiNavbar, getaiNavbar, updateaiNavbar, deleteNavbar } =
    useContext(AppContext);

  const [formData, setFormData] = useState({
    logo: "",
    menu: [{ name: "", link: "" }],
    button: { btnname: "", btnLink: "" },
  });

  const [showForm, setShowForm] = useState(false);
  const [mode, setMode] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  const myRef = useRef(false);

  // -------------------- Fetch Navbar Data --------------------
  useEffect(() => {
    const loadData = async () => {
      if (myRef.current) return;
      myRef.current = true;
      setLoading(true);
      try {
        const res = await getaiNavbar();
        setData(res || []);
        toast.success("Navbar data fetched successfully!");
      } catch (error) {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const reloadData = async () => {
    setLoading(true);
    try {
      const res = await getaiNavbar();
      setData(res || []);
    } catch (error) {
      toast.error("Failed to reload data");
    } finally {
      setLoading(false);
    }
  };

  // -------------------- Handlers --------------------
  const createHandler = async () => {
    setLoading(true);
    try {
      await createaiNavbar(formData);
      toast.success("Navbar created successfully!");
      setShowForm(false);
      reloadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to create navbar!");
    } finally {
      setLoading(false);
    }
  };

  const updateHandler = async () => {
    if (!formData?._id) return toast.error("No navbar selected to update!");
    setLoading(true);
    try {
      await updateaiNavbar(formData._id, formData);
      toast.success("Navbar updated successfully!");
      setShowForm(false);
      reloadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update navbar!");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async () => {
    if (!formData?._id) return toast.error("No navbar selected to delete!");
    if (!confirm("Are you sure you want to delete this navbar?")) return;

    setLoading(true);
    try {
      await deleteNavbar(formData._id);
      toast.success("Navbar deleted successfully!");
      setFormData({
        logo: "",
        menu: [{ name: "", link: "" }],
        button: { btnname: "", btnLink: "" },
      });
      setShowForm(false);
      reloadData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete navbar!");
    } finally {
      setLoading(false);
    }
  };

  const addLinkHandler = () => {
    setFormData({
      ...formData,
      menu: [...(formData.menu || []), { name: "", link: "" }],
    });
  };

  const removeLinkHandler = (index) => {
    const updatedMenu = (formData.menu || []).filter((_, i) => i !== index);
    setFormData({ ...formData, menu: updatedMenu });
  };

  // -------------------- Render --------------------
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Navbar</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setFormData({
                logo: "",
                menu: [{ name: "", link: "" }],
                button: { btnname: "", btnLink: "" },
              });
              setShowForm(true);
            }}
          >
            Create
          </button>

          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              if (!data || !data[0]) return toast.error("No navbar data!");
              setMode("update");
              setFormData(data[0]);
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

      {/* Form Section */}
      {showForm && (
        <div className="bg-gray-800 text-white py-10 px-5 rounded-xl">
          <form className="w-full flex flex-col gap-5 border border-gray-600 p-5 rounded-xl">
            {/* Logo Upload */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Logo Image
              </label>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                  Upload File
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      try {
                        setLoading(true);
                        const url = await uploadImageToCloudinary(file);
                        setFormData((prev) => ({ ...prev, logo: url }));
                        toast.success("Logo uploaded!");
                      } catch (err) {
                        toast.error("Failed to upload logo");
                        console.error(err);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    className="hidden"
                  />
                </label>

                <input
                  type="text"
                  name="logo"
                  value={formData?.logo || ""}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, logo: e.target.value }))
                  }
                  placeholder="Image URL will appear here..."
                  className="flex-1 p-2 border border-gray-300 rounded-lg"
                />
              </div>

              {formData?.logo && (
                <img
                  src={formData.logo}
                  alt="Logo Preview"
                  className="w-24 h-24 mt-2 object-cover border rounded"
                />
              )}
            </div>

            {/* Nav Links */}
            <div>
              <h1 className="text-white mb-3">Nav Links</h1>
              {(formData.menu || []).map((item, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="text"
                    placeholder="Name"
                    value={item.name || ""}
                    onChange={(e) => {
                      const updated = [...(formData.menu || [])];
                      updated[index].name = e.target.value;
                      setFormData({ ...formData, menu: updated });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Link"
                    value={item.link || ""}
                    onChange={(e) => {
                      const updated = [...(formData.menu || [])];
                      updated[index].link = e.target.value;
                      setFormData({ ...formData, menu: updated });
                    }}
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />

                  <button
                    type="button"
                    onClick={addLinkHandler}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>

                  {(formData.menu || []).length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLinkHandler(index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Button Name & Link */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Button Name</h1>
              <input
                type="text"
                placeholder="Sign Up"
                value={formData?.button?.btnname || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    button: { ...formData.button, btnname: e.target.value },
                  })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="text-white">Button Link</h1>
              <input
                type="text"
                placeholder="https://example.com"
                value={formData?.button?.btnLink || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    button: { ...formData.button, btnLink: e.target.value },
                  })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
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

export default Navbar;
