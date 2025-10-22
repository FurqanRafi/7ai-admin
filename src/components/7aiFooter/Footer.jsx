"use client";

import React, { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { AppContext } from "@/appContext/AppContext";
import { toast } from "react-toastify";

const FooterForm = () => {
  const { getFooter, createFooter, updateFooter, deleteFooter } =
    useContext(AppContext);
  const [formData, setFormData] = useState({
    logo: null,
    desc: "",
    Social: [{ icon: null, link: "" }],
    contact: [{ icon: null, text: "", link: "" }],
    links: [{ title: "", links: "" }],
    sideLinks: [{ title: "", link: "" }],
  });

  const [mode, setMode] = useState(""); // create or update
  const [showForm, setShowForm] = useState(false);
  const [footerData, setFooterData] = useState([]);
  const [selectedFooter, setSelectedFooter] = useState(null);
  const [loading, setLoading] = useState(false);

  const Ref = useRef(false);

  useEffect(() => {
    const loadData = async () => {
      if (Ref.current) return;
      Ref.current = true;
      setLoading(true);
      try {
        const data = await getFooter();
        toast.success("Footer Data fetched successfully!");
        setFooterData(data);
      } catch (error) {
        toast.error("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-5 border-red-500"></div>
      </div>
    );
  }

  const updateHandler = async () => {
    if (!selectedFooter || !selectedFooter._id) {
      toast.error("Please select a footer before updating!");
      return;
    }
    try {
      setLoading(true);
      const response = await updateFooter(selectedFooter._id, formData);
      toast.success("Footer updated successfully!");

      // ✅ Replace updated item only, not push new
      setFooterData((prev) =>
        prev.map((item) => (item._id === selectedFooter._id ? response : item))
      );

      setShowForm(false);
    } catch (error) {
      toast.error("Failed to update footer");
    } finally {
      setLoading(false);
    }
  };

  const createHandler = async () => {
    try {
      setLoading(true);
      const response = await createFooter(formData);
      toast.success("Footer created successfully!");
      setShowForm(false);
      setFooterData((prev) => [...prev, response]);
      console.log(response);
    } catch (error) {
      console.error("Failed to create footer:", error);
      toast.error("Failed to create footer");
    } finally {
      setLoading(false);
    }
  };

  const deleteHandler = async () => {
    if (!selectedFooter || !selectedFooter._id) {
      toast.error("Please select a footer before deleting!");
      return;
    }

    try {
      setLoading(true);
      await deleteFooter(selectedFooter._id);

      // ✅ Correctly remove deleted footer
      setFooterData((prev) =>
        prev.filter((item) => item._id !== selectedFooter._id)
      );

      setSelectedFooter(null);
      setShowForm(false);
      setFormData({
        logo: null,
        desc: "",
        Social: [{ icon: null, link: "" }],
        contact: [{ icon: null, text: "", link: "" }],
        links: [{ title: "", links: "" }],
        sideLinks: [{ title: "", link: "" }],
      });

      toast.success("Footer deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete footer");
    } finally {
      setLoading(false);
    }
  };

  // Generic handlers for dynamic arrays
  const addItem = (field) => {
    setFormData({
      ...formData,
      [field]: [
        ...formData[field],
        Object.fromEntries(
          Object.keys(formData[field][0]).map((k) => [
            k,
            k.includes("icon") || k.includes("logo") ? null : "",
          ])
        ),
      ],
    });
  };

  const removeItem = (field, index) => {
    const updated = formData[field].filter((_, i) => i !== index);
    setFormData({ ...formData, [field]: updated });
  };

  const handleChange = (field, index, key, value) => {
    const updated = [...formData[field]];
    updated[index][key] = value;
    setFormData({ ...formData, [field]: updated });
  };

  return (
    <div className="py-2 px-5 rounded-xl flex flex-col gap-5 overflow-y-auto h-[calc(100vh-26px)]">
      {/* Header Buttons */}
      <div className="bg-gray-800 text-white py-4 px-5 rounded-xl flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Footer</h1>
        <div className="flex gap-2">
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("create");
              setShowForm(true);
              setFormData({
                logo: null,
                desc: "",
                Social: [{ icon: null, link: "" }],
                contact: [{ icon: null, text: "", link: "" }],
                links: [{ title: "", links: "" }],
                sideLinks: [{ title: "", link: "" }],
              });
            }}
          >
            Create
          </button>
          <button
            className="bg-white text-gray-800 font-bold w-32 py-2 px-2 rounded-xl"
            onClick={() => {
              setMode("update");
              setShowForm(true);
              if (footerData && footerData[0]) {
                setSelectedFooter(footerData[0]); // you can later allow selecting
                setFormData(footerData[0]); // ✅ Make sure form loads correct data
              }
            }}
          >
            Update
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              deleteHandler();
            }}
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
            {/* Logo */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Logo</h1>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setFormData({ ...formData, logo: e.target.files[0] })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-2">
              <h1 className="text-white">Description</h1>
              <textarea
                placeholder="Footer Description"
                value={formData.desc}
                onChange={(e) =>
                  setFormData({ ...formData, desc: e.target.value })
                }
                className="w-full rounded-2xl border py-2 px-3 border-gray-600"
              />
            </div>

            {/* Social */}
            <div>
              <h1 className="text-white mb-3">Social</h1>
              {formData.Social.map((item, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleChange("Social", index, "icon", e.target.files[0])
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Link"
                    value={item.link}
                    onChange={(e) =>
                      handleChange("Social", index, "link", e.target.value)
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => addItem("Social")}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>
                  {formData.Social.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem("Social", index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Contact */}
            <div>
              <h1 className="text-white mb-3">Contact</h1>
              {formData.contact.map((item, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleChange("contact", index, "icon", e.target.files[0])
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Text"
                    value={item.text}
                    onChange={(e) =>
                      handleChange("contact", index, "text", e.target.value)
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Link"
                    value={item.link}
                    onChange={(e) =>
                      handleChange("contact", index, "link", e.target.value)
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => addItem("contact")}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>
                  {formData.contact.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem("contact", index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Links */}
            <div>
              <h1 className="text-white mb-3">Links</h1>
              {formData.links.map((item, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="text"
                    placeholder="Title"
                    value={item.title}
                    onChange={(e) =>
                      handleChange("links", index, "title", e.target.value)
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Link"
                    value={item.links}
                    onChange={(e) =>
                      handleChange("links", index, "links", e.target.value)
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => addItem("links")}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>
                  {formData.links.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem("links", index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Side Links */}
            <div>
              <h1 className="text-white mb-3">Side Links</h1>
              {formData.sideLinks.map((item, index) => (
                <div key={index} className="flex gap-3 items-center mb-3">
                  <input
                    type="text"
                    placeholder="Title"
                    value={item.title}
                    onChange={(e) =>
                      handleChange("sideLinks", index, "title", e.target.value)
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <input
                    type="text"
                    placeholder="Link"
                    value={item.link}
                    onChange={(e) =>
                      handleChange("sideLinks", index, "link", e.target.value)
                    }
                    className="w-full rounded-2xl border py-2 px-3 border-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => addItem("sideLinks")}
                    className="bg-white text-gray-800 font-bold py-2 px-3 rounded-xl"
                  >
                    +
                  </button>
                  {formData.sideLinks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem("sideLinks", index)}
                      className="bg-red-500 text-white font-bold py-2 px-3 rounded-full"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Submit + Close */}
            <div className="flex gap-3 mt-5">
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

export default FooterForm;
